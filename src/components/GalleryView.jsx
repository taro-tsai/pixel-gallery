import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import {
  fetchProfileBySlug,
  fetchWallItems,
  hangArtworkOnWall,
  removeWallItem,
} from '../services/galleryApi'
import HangArtworkModal from './HangArtworkModal'
import PixelPreview from './PixelPreview'

export default function GalleryView({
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
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const artworkDialog = useRef(null)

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
  const selectedArtwork = wallItems.find(item => item.id === selectedId)

  function openArtwork(id) {
    setSelectedId(id)
    artworkDialog.current.showModal()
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
      artworkDialog.current.close()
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
      {isOwnGallery ? (
        <h1 className="mb-4 w-fit rounded-xl bg-slate-900/90 px-3 py-2 font-bold">我的畫廊</h1>
      ) : (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-slate-900/90 px-3 py-2">
            {ownerProfile.avatar_url ? (
              <img className="pixelated h-9 w-9 shrink-0 rounded-lg object-cover" src={ownerProfile.avatar_url} alt="" />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-700">{ownerProfile.display_name[0]}</span>
            )}
            <h1 className="min-w-0 break-words font-bold">{ownerProfile.display_name}</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!user) {
                onRequireLogin()
                return
              }
              setModalOpen(true)
            }}
            className="ml-auto flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300"
          >
            <ImagePlus className="h-4 w-4" />
            <span>掛上我的像素畫</span>
          </button>
        </div>
      )}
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
        <ul aria-label="作品畫牆" className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {wallItems.map((item) => (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`查看作品「${item.title}」`}
                onClick={() => openArtwork(item.id)}
                className="grid w-full cursor-pointer justify-items-center text-center hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <span className="gallery-frame" aria-hidden="true">
                  <PixelPreview pixels={item.pixels} size="100%" />
                </span>
                <span className="max-w-full break-words text-sm font-bold [text-shadow:0_1px_3px_#020617,0_0_4px_#020617]">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog ref={artworkDialog} onClose={() => setSelectedId(null)}
        aria-labelledby="gallery-artwork-title"
        className="gallery-artwork-dialog rounded-2xl bg-slate-900 p-5 text-slate-100">
        <h2 id="gallery-artwork-title" className="sr-only">{selectedArtwork?.title}</h2>
        <form method="dialog" className="mb-3 flex justify-end">
          <button type="submit" aria-label="關閉作品"
            className="grid size-11 cursor-pointer place-items-center rounded-md border border-slate-500 bg-slate-800 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-amber-300">
            <span className="pixel-close-icon" aria-hidden="true" />
          </button>
        </form>
        {selectedArtwork && (
          <div className="grid gap-3">
            <div className="gallery-frame mx-auto" role="img" aria-label={selectedArtwork.title}>
              <PixelPreview pixels={selectedArtwork.pixels} size="100%" />
            </div>
            <div className="text-sm text-slate-300">
              {selectedArtwork.author ? (
                <button type="button" className="flex min-w-0 items-center gap-2 text-left text-sky-200 underline"
                  onClick={() => {
                    artworkDialog.current.close()
                    navigate(`/gallery/${encodeURIComponent(selectedArtwork.author.gallery_slug)}`)
                  }}>
                  {selectedArtwork.author.avatar_url && <img src={selectedArtwork.author.avatar_url} alt=""
                    className="h-6 w-6 shrink-0 rounded-full object-cover" />}
                  <span className="min-w-0 break-words">{selectedArtwork.author.display_name}</span>
                </button>
              ) : <span>匿名創作者</span>}
            </div>
            {isOwnGallery && (
              <button type="button" onClick={() => handleRemoveItem(selectedArtwork.id)}
                className="flex w-fit items-center gap-2 text-sm text-rose-200 underline">
                <Trash2 size={16} aria-hidden="true" />從畫廊移除
              </button>
            )}
          </div>
        )}
      </dialog>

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
