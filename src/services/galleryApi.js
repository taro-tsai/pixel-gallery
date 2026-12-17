import { supabase } from './supabase'

function ensureClient() {
  if (!supabase) {
    throw new Error('尚未設定 Supabase 連線資訊，請確認 .env.local 設定。')
  }
  return supabase
}

export async function deleteOwnAccount(userId) {
  const { error } = await ensureClient().rpc('delete_own_account', { expected_user_id: userId })
  if (error?.code === 'PGRST202') throw new Error('刪除帳號功能尚未啟用。')
  if (error?.code === '42501') throw new Error('登入狀態已變更，請重新登入後再試。')
  if (error) throw new Error('目前無法確認刪除結果。請確認登入狀態後再試。')
}

/**
 * 登入後確保 profiles 表中有自己的公開檔案（若 Trigger 尚未建立則自動補建）
 */
export async function ensureProfile(user) {
  const db = ensureClient()
  const { data: existing, error: fetchErr } = await db
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (fetchErr) throw fetchErr
  if (existing) return existing

  const meta = user.user_metadata || {}
  const displayName =
    meta.full_name || meta.name || user.email?.split('@')[0] || '像素創作者'
  const slug = user.id.replace(/-/g, '').slice(0, 10)

  const { data: created, error: insertErr } = await db
    .from('profiles')
    .upsert(
      {
        id: user.id,
        display_name: displayName,
        avatar_url: meta.avatar_url || null,
        gallery_slug: slug,
      },
      { onConflict: 'id', ignoreDuplicates: true }
    )
    .select('*')
    .maybeSingle()

  if (insertErr) throw insertErr
  if (created) return created
  const { data, error } = await db.from('profiles').select('*').eq('id', user.id).single()
  if (error) throw error
  return data
}

/**
 * 透過專屬網址識別碼（gallery_slug）取得畫廊主人資訊
 */
export async function fetchProfileBySlug(slug) {
  const db = ensureClient()
  const { data, error } = await db
    .from('profiles')
    .select('*')
    .eq('gallery_slug', slug)
    .maybeSingle()

  if (error) throw error
  return data
}

/**
 * 取得其他創作者畫廊列表（方便探索與互相交換）
 */
export async function fetchExploreProfiles(limit = 16) {
  const db = ensureClient()
  const { data, error } = await db
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data || []
}

/**
 * 取得本人私密「畫稿背包」中的所有作品
 */
export async function fetchMyArtworks(userId) {
  const db = ensureClient()
  const { data, error } = await db
    .from('artworks')
    .select('*')
    .eq('author_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * 儲存或更新畫稿到自己的背包
 */
export async function saveArtwork({ userId, title, pixels, editingId = null }) {
  const db = ensureClient()
  const cleanTitle = title.trim() || '未命名像素畫'

  if (editingId) {
    const { data, error } = await db
      .from('artworks')
      .update({ title: cleanTitle, pixels })
      .eq('id', editingId)
      .eq('author_id', userId)
      .select('*')
      .single()

    if (error) throw error
    return data
  }

  const { data, error } = await db
    .from('artworks')
    .insert({
      author_id: userId,
      title: cleanTitle,
      pixels,
    })
    .select('*')
    .single()

  if (error) throw error
  return data
}

/**
 * 刪除自己畫稿背包的作品
 */
export async function deleteArtwork(artworkId) {
  const db = ensureClient()
  const { error } = await db.from('artworks').delete().eq('id', artworkId)
  if (error) throw error
}

/**
 * 取得指定畫廊牆面上的掛畫清單（含送畫者公開資訊）
 */
export async function fetchWallItems(galleryOwnerId) {
  const db = ensureClient()
  const { data, error } = await db
    .from('wall_items')
    .select(`
      *,
      author:profiles!wall_items_author_id_fkey (
        id,
        display_name,
        avatar_url,
        gallery_slug
      )
    `)
    .eq('gallery_owner_id', galleryOwnerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

/**
 * 將自己的畫稿掛到別人的畫廊牆上
 */
export async function hangArtworkOnWall({ galleryOwnerId, authorId, artwork, message = '' }) {
  const db = ensureClient()
  if (galleryOwnerId === authorId) {
    throw new Error('不能把自己的畫掛在自己的畫廊喔！快找其他人的畫廊交換吧。')
  }

  const { data, error } = await db
    .from('wall_items')
    .insert({
      gallery_owner_id: galleryOwnerId,
      author_id: authorId,
      source_artwork_id: artwork.id,
      title: artwork.title,
      pixels: artwork.pixels,
      message: message.trim(),
    })
    .select(`
      *,
      author:profiles!wall_items_author_id_fkey (
        id,
        display_name,
        avatar_url,
        gallery_slug
      )
    `)
    .single()

  if (error) throw error
  return data
}

/**
 * 畫廊主人移除自己牆上的掛畫
 */
export async function removeWallItem(wallItemId) {
  const db = ensureClient()
  const { error } = await db.from('wall_items').delete().eq('id', wallItemId)
  if (error) throw error
}

export async function updateProfile(id, name, avatar, pixels) {
  const { data, error } = await ensureClient().from('profiles')
    .update({ display_name: name, avatar_url: avatar, avatar_pixels: pixels, profile_ready: true })
    .eq('id', id).select('*').single()
  if (error) throw error
  return data
}
