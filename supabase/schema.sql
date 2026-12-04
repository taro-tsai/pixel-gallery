-- ============================================================
-- 像素畫廊 (Pixel Gallery) — Supabase 資料庫建表與 RLS 安全規則
-- 請將整份腳本貼入 Supabase 後台的 SQL Editor 並點擊 Run 執行
-- ============================================================

-- 1. 使用者公開檔案與專屬畫廊網址識別碼
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '像素創作者',
  avatar_url text,
  profile_ready boolean not null default false,
  avatar_pixels jsonb check (avatar_pixels is null or (jsonb_typeof(avatar_pixels) = 'array' and jsonb_array_length(avatar_pixels) = 1024)),
  gallery_slug text unique not null,
  created_at timestamptz not null default now()
);

-- 2. 個人私密畫稿背包（自己畫的作品，僅本人可見，不可掛在自己畫廊）
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default '未命名像素畫',
  pixels jsonb not null,
  created_at timestamptz not null default now(),
  constraint artworks_pixels_length check (
    jsonb_typeof(pixels) = 'array' and jsonb_array_length(pixels) in (256, 1024)
  )
);

-- 3. 畫廊交換牆（別人掛到某位使用者畫廊的作品）
create table if not exists public.wall_items (
  id uuid primary key default gen_random_uuid(),
  gallery_owner_id uuid not null references public.profiles(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  source_artwork_id uuid references public.artworks(id) on delete set null,
  title text not null default '像素小禮物',
  pixels jsonb not null,
  message text not null default '',
  created_at timestamptz not null default now(),
  -- 核心規則：強制不可把自己的作品掛到自己的畫廊
  constraint no_self_hang check (gallery_owner_id <> author_id),
  constraint wall_items_pixels_length check (
    jsonb_typeof(pixels) = 'array' and jsonb_array_length(pixels) in (256, 1024)
  )
);

-- 索引優化查詢速度
create index if not exists idx_artworks_author on public.artworks(author_id, created_at desc);
create index if not exists idx_wall_items_owner on public.wall_items(gallery_owner_id, created_at desc);
create index if not exists idx_profiles_slug on public.profiles(gallery_slug);

-- 4. 明確授予 Data API 存取權限
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.artworks to authenticated;
grant select on public.wall_items to anon, authenticated;
grant insert, delete on public.wall_items to authenticated;

-- 5. 啟用 Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.artworks enable row level security;
alter table public.wall_items enable row level security;

-- profiles 權限規則
drop policy if exists "任何人皆可查看畫廊主人公開資訊" on public.profiles;
create policy "任何人皆可查看畫廊主人公開資訊"
  on public.profiles for select
  using (true);

drop policy if exists "本人可建立自己的檔案" on public.profiles;
create policy "本人可建立自己的檔案"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "本人可修改自己的檔案" on public.profiles;
create policy "本人可修改自己的檔案"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- artworks 權限規則（私密畫稿背包：僅作者本人可讀寫刪）
drop policy if exists "僅作者本人可查看自己的畫稿" on public.artworks;
create policy "僅作者本人可查看自己的畫稿"
  on public.artworks for select
  to authenticated
  using (auth.uid() = author_id);

drop policy if exists "僅作者本人可新增畫稿" on public.artworks;
create policy "僅作者本人可新增畫稿"
  on public.artworks for insert
  to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "僅作者本人可更新畫稿" on public.artworks;
create policy "僅作者本人可更新畫稿"
  on public.artworks for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "僅作者本人可刪除畫稿" on public.artworks;
create policy "僅作者本人可刪除畫稿"
  on public.artworks for delete
  to authenticated
  using (auth.uid() = author_id);

-- wall_items 權限規則（畫廊交換牆）
drop policy if exists "任何人皆可欣賞畫廊牆面" on public.wall_items;
create policy "任何人皆可欣賞畫廊牆面"
  on public.wall_items for select
  using (true);

drop policy if exists "已登入者可掛畫到別人的畫廊" on public.wall_items;
create policy "已登入者可掛畫到別人的畫廊"
  on public.wall_items for insert
  to authenticated
  with check (
    auth.uid() = author_id
    and gallery_owner_id <> auth.uid()
  );

drop policy if exists "畫廊主人可移除自己牆上的掛畫" on public.wall_items;
create policy "畫廊主人可移除自己牆上的掛畫"
  on public.wall_items for delete
  to authenticated
  using (auth.uid() = gallery_owner_id);

-- 6. 新使用者首次透過 Google 登入時，自動建立公開檔案與專屬 slug
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_name text;
  avatar text;
begin
  base_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    split_part(coalesce(new.email, 'user'), '@', 1),
    '像素創作者'
  );
  avatar := new.raw_user_meta_data->>'avatar_url';

  insert into public.profiles (id, display_name, avatar_url, gallery_slug)
  values (
    new.id,
    base_name,
    avatar,
    left(replace(new.id::text, '-', ''), 10)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
