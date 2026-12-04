import { useState } from 'react'
import { Paintbrush, Send, X } from 'lucide-react'
import PixelPreview from './PixelPreview'

export default function HangArtworkModal({
  isOpen,
  onClose,
  targetOwnerName,
  artworks,
  onConfirmHang,
  onGoToStudio,
}) {
  const [selectedId, setSelectedId] = useState(null)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const activeId = selectedId || artworks[0]?.id || null
  const selectedArtwork = artworks.find((a) => a.id === activeId)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedArtwork) return
    setSubmitting(true)
    setError('')
    try {
      await onConfirmHang(selectedArtwork, message)
      setMessage('')
      setSelectedId(null)
      onClose()
    } catch (err) {
      setError(err.message || '掛畫失敗，請稍後再試。')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              掛畫到「{targetOwnerName}」的畫廊
            </h2>
            <p className="text-xs text-slate-400">
              從你的畫稿背包挑選一張作品送給對方展示
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {artworks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-8 text-center">
            <p className="mb-3 text-sm text-slate-300">
              你的畫稿背包目前是空的，先去畫一張 16×16 像素圖吧！
            </p>
            <button
              type="button"
              onClick={() => {
                onClose()
                onGoToStudio()
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              <Paintbrush className="h-4 w-4" />
              <span>前往像素畫室</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-4 grid max-h-64 grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4">
              {artworks.map((art) => {
                const isSelected = art.id === activeId
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedId(art.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition ${
                      isSelected
                        ? 'border-amber-400 bg-amber-400/10 ring-1 ring-amber-400'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                    }`}
                  >
                    <div className="checkerboard rounded-lg p-1">
                      <PixelPreview pixels={art.pixels} size={56} />
                    </div>
                    <span className="w-full truncate text-center text-[11px] font-medium text-slate-200">
                      {art.title}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                附上一句留言（選填）
              </label>
              <input
                type="text"
                maxLength={60}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="例如：送你一隻小貓咪，歡迎也來我的畫廊玩！"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {error && (
              <p className="mb-3 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedArtwork}
                className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? '掛上中...' : '確認掛上畫廊'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
