import { Download, Edit3, Paintbrush, Trash2 } from 'lucide-react'
import { exportPixelsToPng } from '../utils/pixelExport'
import PixelPreview from './PixelPreview'

export default function BackpackView({
  user,
  artworks,
  loading,
  onEditInStudio,
  onDeleteArtwork,
  onGoToStudio,
  onGoToExplore,
  onRequireLogin,
}) {
  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <h1 className="mb-2 text-lg font-bold text-white">我的畫稿背包</h1>
          <p className="mb-5 text-sm text-slate-400">
            登入 Google 帳號後，你畫好的 16×16 像素作品會保存在這裡，方便隨時拿去掛在朋友的畫廊上！
          </p>
          <button
            type="button"
            onClick={onRequireLogin}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-slate-100"
          >
            使用 Google 登入
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">我的畫稿背包</h1>
          <p className="text-sm text-slate-400">
            這裡的作品屬於你個人私密收藏，造訪別人的畫廊時可以挑選送出去掛牆展示！
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onGoToExplore}
            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            找別人的畫廊掛畫
          </button>
          <button
            type="button"
            onClick={onGoToStudio}
            className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
          >
            <Paintbrush className="h-4 w-4" />
            <span>畫新作品</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">載入畫稿中...</div>
      ) : artworks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
          <p className="mb-3 text-sm text-slate-300">
            你的畫稿背包還是空的！先去畫一張可愛的 16×16 像素畫吧。
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            <Paintbrush className="h-4 w-4" />
            <span>前往像素畫室</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {artworks.map((art) => (
            <div
              key={art.id}
              className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <div className="mb-3 flex justify-center rounded-xl bg-slate-950 p-4">
                <div className="checkerboard rounded-md p-1">
                  <PixelPreview pixels={art.pixels} size={128} />
                </div>
              </div>
              <h3 className="truncate text-sm font-bold text-white">{art.title}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                建立於 {new Date(art.created_at).toLocaleDateString('zh-TW')}
              </p>

              <div className="mt-3 flex items-center gap-1.5 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => onEditInStudio(art)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>編輯</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportPixelsToPng(art.pixels, art.title)}
                  title="匯出 PNG"
                  className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`確定要刪除畫稿「${art.title}」嗎？`)) {
                      onDeleteArtwork(art.id)
                    }
                  }}
                  title="刪除畫稿"
                  className="rounded-lg bg-slate-800 p-1.5 text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
