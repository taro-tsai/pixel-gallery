begin;

alter table public.profiles
  add column if not exists profile_ready boolean not null default false,
  add column if not exists avatar_pixels jsonb check (
    avatar_pixels is null or (jsonb_typeof(avatar_pixels) = 'array' and jsonb_array_length(avatar_pixels) = 1024)
  );

alter table public.artworks drop constraint if exists artworks_pixels_length,
  add constraint artworks_pixels_length check (jsonb_typeof(pixels) = 'array' and jsonb_array_length(pixels) in (256, 1024));
alter table public.wall_items drop constraint if exists wall_items_pixels_length,
  add constraint wall_items_pixels_length check (jsonb_typeof(pixels) = 'array' and jsonb_array_length(pixels) in (256, 1024));

commit;
