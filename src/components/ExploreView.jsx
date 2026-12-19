import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, Paintbrush, Shuffle, Users } from 'lucide-react'
import { fetchExploreProfiles, fetchProfileBySlug } from '../services/galleryApi'
import { getGalleryUrl } from '../utils/galleryLink'

export default function ExploreView({ user, profile, navigate, onRequireLogin }) {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [idQuery, setIdQuery] = useState('')
  const [search, setSearch] = useState(null)
  const activeSearch = useRef(0)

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
  const displayedProfiles = search ? (search.profile ? [search.profile] : []) : profiles

  function handleIdChange(event) {
    activeSearch.current += 1
    setIdQuery(event.target.value)
    setSearch(null)
  }

  function clearSearch() {
    activeSearch.current += 1
    setIdQuery('')
    setSearch(null)
  }

  async function searchById(event) {
    event.preventDefault()
    const slug = idQuery.trim().replace(/^#/, '').trim()
    if (!slug) {
      clearSearch()
      return
    }
    const request = ++activeSearch.current
    setSearch({ loading: true })
    try {
      const profile = await fetchProfileBySlug(slug)
      if (request === activeSearch.current) setSearch({ profile })
    } catch {
      if (request === activeSearch.current) setSearch({ error: '搜尋失敗，請再試一次。' })
    }
  }

  const handleRandomVisit = () => {
    if (otherProfiles.length === 0) return
    const pick = otherProfiles[Math.floor(Math.random() * otherProfiles.length)]
    navigate(`/gallery/${pick.gallery_slug}`)
  }

  const handleCopyMyLink = async () => {
    if (!profile?.gallery_slug) return
    const url = getGalleryUrl(profile.gallery_slug)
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
      <h1 className="mb-4 w-fit rounded-xl bg-slate-900/90 px-3 py-2 font-bold">探索畫廊</h1>
      <div className="mb-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 p-6 sm:p-8">
        <div className="max-w-2xl">
          <form role="search" aria-label="搜尋畫廊" onSubmit={searchById}>
            <label htmlFor="gallery-id-search" className="sr-only">搜尋用戶 ID</label>
            <div className="flex flex-wrap gap-2">
              <input id="gallery-id-search" type="search" value={idQuery} onChange={handleIdChange}
                placeholder="輸入完整 #ID" autoCapitalize="none" spellCheck={false}
                className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm" />
              <button type="submit" className="primary shrink-0" disabled={search?.loading}>搜尋畫廊</button>
              {idQuery && <button type="button" className="secondary shrink-0 max-[380px]:basis-full" onClick={clearSearch}>清除</button>}
            </div>
          </form>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/studio')}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300"
            >
              <Paintbrush className="h-4 w-4" />
              <span>畫新作品</span>
            </button>

            {otherProfiles.length > 0 && (
              <button
                type="button"
                onClick={handleRandomVisit}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                <Shuffle className="h-4 w-4 text-amber-400" />
                <span>隨機逛畫廊</span>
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">畫廊列表</h2>
        </div>
        <span className="text-xs text-slate-400">點進去就能把你的作品掛到對方牆上</span>
      </div>

      {(search ? search.loading : loading) ? (
        <div role="status" className="py-12 text-center text-sm text-slate-300">{search ? '搜尋中…' : '載入畫廊列表中…'}</div>
      ) : (search ? search.error : error) ? (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
          {search ? search.error : error}
        </div>
      ) : displayedProfiles.length === 0 ? (
        <div role="status" className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/70 p-6 text-center text-sm text-slate-300">
          {search ? '找不到這個 ID 的畫廊。' : '目前還沒有任何創作者登入過，快按選單裡的 Google 登入成為第一位吧！'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {displayedProfiles.map((p) => {
            const isMe = p.id === user?.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate(`/gallery/${encodeURIComponent(p.gallery_slug)}`)}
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
