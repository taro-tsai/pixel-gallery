import { useEffect, useState } from 'react'
import { ArrowRight, Check, Copy, Paintbrush, Shuffle, Users } from 'lucide-react'
import { fetchExploreProfiles } from '../services/galleryApi'

export default function ExploreView({ user, profile, navigate, onRequireLogin }) {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const list = await fetchExploreProfiles(24)
        if (active) setProfiles(list)
      } catch (err) {
        if (active) {
          setError(
            err.message ||
              '尚未讀取到畫廊資料，請確認已在 Supabase SQL Editor 執行 schema.sql。'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [user?.id])

  const otherProfiles = profiles.filter((p) => p.id !== user?.id)

  const handleRandomVisit = () => {
    if (otherProfiles.length === 0) return
    const pick = otherProfiles[Math.floor(Math.random() * otherProfiles.length)]
    navigate(`/gallery/${pick.gallery_slug}`)
  }

  const handleCopyMyLink = async () => {
    if (!profile?.gallery_slug) return
    const url = `${window.location.origin}${window.location.pathname}#/gallery/${profile.gallery_slug}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('請複製你的專屬畫廊連結：', url)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* 主視覺介紹 */}
      <div className="mb-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 p-6 sm:p-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
            32×32 像素繪圖 × 交換畫廊
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            畫一張像素小畫，掛到別人的牆上吧！
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            在這裡，你畫的作品不能掛在自己的畫廊——必須分享專屬連結給朋友，或是拜訪其他人的畫廊，把你的作品掛到對方牆上互相交換！
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/studio')}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300"
            >
              <Paintbrush className="h-4 w-4" />
              <span>開始畫 32×32 像素畫</span>
            </button>

            {otherProfiles.length > 0 && (
              <button
                type="button"
                onClick={handleRandomVisit}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                <Shuffle className="h-4 w-4 text-amber-400" />
                <span>隨機逛別人的畫廊</span>
              </button>
            )}

            {user && profile?.gallery_slug ? (
              <button
                type="button"
                onClick={handleCopyMyLink}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-300">已複製我的畫廊連結</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>複製我的畫廊連結</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequireLogin}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                登入取得專屬畫廊連結
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 探索其他畫廊 */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">創作者畫廊列表</h2>
        </div>
        <span className="text-xs text-slate-400">點進去就能把你的作品掛到對方牆上</span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">載入畫廊列表中...</div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
          {error}
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          目前還沒有任何創作者登入過，快按選單裡的 Google 登入成為第一位吧！
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {profiles.map((p) => {
            const isMe = p.id === user?.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate(`/gallery/${p.gallery_slug}`)}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left transition hover:border-amber-400/50 hover:bg-slate-900"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {p.avatar_url ? (
                    <img
                      src={p.avatar_url}
                      alt={p.display_name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-amber-300">
                      {p.display_name[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-white">
                        {p.display_name}
                      </span>
                      {isMe && (
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                          我
                        </span>
                      )}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      #{p.gallery_slug}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
