import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Copy, ImagePlus, Trash2 } from 'lucide-react'
import {
  fetchProfileBySlug,
  fetchWallItems,
  hangArtworkOnWall,
  removeWallItem,
} from '../services/galleryApi'
import HangArtworkModal from './HangArtworkModal'
import PixelPreview from './PixelPreview'

export default function GalleryView({
  gallerySlot,
  slug,
  user,
  myArtworks,
  onRequireLogin,
  navigate,
}) {
  const [ownerProfile, setOwnerProfile] = useState(null)
  const [wallItems, setWallItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const loadGallery = async () => {
    setLoading(true)
    setError('')
    try {
      const prof = await fetchProfileBySlug(slug)
      if (!prof) {
        setOwnerProfile(null)
        setWallItems([])
        setError('找不到這個專屬畫廊連結，可能網址有誤或尚未建立。')
        return
      }
      setOwnerProfile(prof)
      const items = await fetchWallItems(prof.id)
      setWallItems(items)
    } catch (err) {
      setError(err.message || '載入畫廊失敗，請確認 Supabase 資料表是否已建立。')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGallery()
  }, [slug])

  const isOwnGallery = Boolean(user && ownerProfile && user.id === ownerProfile.id)

  const shareUrl = `${window.location.origin}${window.location.pathname}#/gallery/${slug}`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('請複製這串專屬畫廊連結：', shareUrl)
    }
  }

  const handleConfirmHang = async (artwork, message) => {
    const newItem = await hangArtworkOnWall({
      galleryOwnerId: ownerProfile.id,
      authorId: user.id,
      artwork,
      message,
    })
    setWallItems((prev) => [newItem, ...prev])
  }

  const handleRemoveItem = async (itemId) => {
    if (!window.confirm('確定要從你的畫廊牆移除這幅畫嗎？')) return
    try {
      await removeWallItem(itemId)
      setWallItems((prev) => prev.filter((item) => item.id !== itemId))
    } catch (err) {
      alert(err.message || '移除失敗')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-400">
        正在走進畫廊中...
      </div>
    )
  }

  if (error || !ownerProfile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <p className="mb-4 text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            回到探索畫廊
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {gallerySlot && createPortal(
        <section className="mt-4 border-y border-slate-700 py-4">
          <div className="flex items-center gap-3">
            {ownerProfile.avatar_url ? (
              <img className="h-11 w-11 shrink-0 rounded-xl object-cover" src={ownerProfile.avatar_url} alt="" />
            ) : (
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-700">{ownerProfile.display_name[0]}</span>
            )}
            <div className="min-w-0">
              <h2 className="break-words font-bold">{ownerProfile.display_name} 的像素畫廊</h2>
              <p className="text-xs text-slate-400">{isOwnGallery && '你的畫廊 · '}{wallItems.length} 幅作品</p>
            </div>
          </div>
          <button className="secondary mt-3 flex items-center gap-2 text-sm" onClick={handleCopyLink}>
            {copied ? <Check size={16}/> : <Copy size={16}/>}
            {copied ? '已複製專屬連結' : '複製專屬畫廊連結'}
          </button>
        </section>, gallerySlot)}
      {!isOwnGallery && (
        <button
          type="button"
          onClick={() => {
            if (!user) {
              onRequireLogin()
              return
            }
            setModalOpen(true)
          }}
          className="mb-4 ml-auto flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300"
        >
          <ImagePlus className="h-4 w-4" />
          <span>掛上我的像素畫</span>
        </button>
      )}
      {/* 畫廊牆面格子清單 */}
      {wallItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
          <p className="text-sm font-medium text-slate-300">
            這面畫廊牆目前還空空的，等待第一幅交換畫作掛上來！
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {isOwnGallery
              ? '打開左上角選單，複製畫廊連結邀請朋友來掛畫。'
              : '點擊右上角「掛上我的像素畫」，成為第一位在這面牆留畫的人吧！'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {wallItems.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition hover:border-slate-700"
            >
              {isOwnGallery && (
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  title="從畫廊牆移除"
                  className="absolute right-3 top-3 rounded-lg bg-slate-950/80 p-1.5 text-slate-400 opacity-80 transition hover:bg-rose-500/20 hover:text-rose-400 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}

              <div className="mb-3 flex justify-center rounded-xl border-4 border-slate-800 bg-slate-950 p-4 shadow-inner">
                <div className="checkerboard rounded-md p-1">
                  <PixelPreview pixels={item.pixels} size={128} />
                </div>
              </div>

              <h3 className="truncate text-sm font-bold text-white">{item.title}</h3>
              {item.message && (
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  「{item.message}」
                </p>
              )}

              <div className="mt-auto flex items-center justify-between pt-3 text-[11px] text-slate-400">
                {item.author ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/gallery/${item.author.gallery_slug}`)}
                    className="flex items-center gap-1.5 rounded-full py-0.5 pr-2 text-left transition hover:text-amber-300"
                  >
                    {item.author.avatar_url ? (
                      <img
                        src={item.author.avatar_url}
                        alt={item.author.display_name}
                        className="h-5 w-5 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-700 text-[10px]">
                        {item.author.display_name[0]}
                      </div>
                    )}
                    <span className="max-w-[110px] truncate font-medium">
                      {item.author.display_name}
                    </span>
                  </button>
                ) : (
                  <span>匿名創作者</span>
                )}
                <span>{new Date(item.created_at).toLocaleDateString('zh-TW')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <HangArtworkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        targetOwnerName={ownerProfile.display_name}
        artworks={myArtworks}
        onConfirmHang={handleConfirmHang}
        onGoToStudio={() => navigate('/studio')}
      />
    </div>
  )
}
