import { useEffect, useRef, useState } from 'react'
import { Menu, X, Images, Brush, Backpack, Compass, UserRound, Copy, Check } from 'lucide-react'

const pages = [
  ['/', '我的畫廊', Images], ['/studio', '像素畫室', Brush], ['/backpack', '畫稿背包', Backpack],
  ['/explore', '探索畫廊', Compass], ['/settings', '個人設定', UserRound],
]

export default function Navbar({ gallerySlotRef, route, navigate, user, profile, onSignIn, onSignOut, authLoading }) {
  const drawer = useRef(null)
  const copyTimer = useRef(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    drawer.current.close()
    setCopied(false)
    return () => window.clearTimeout(copyTimer.current)
  }, [route, profile?.gallery_slug])

  async function copyMyGallery() {
    const url = new URL(window.location.href)
    url.hash = '/gallery/' + encodeURIComponent(profile.gallery_slug)
    try {
      await navigator.clipboard.writeText(url.href)
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('複製我的畫廊連結', url.href)
    }
  }

  return <header className="px-4 pt-4">
    <button className="secondary" aria-label="開啟導覽選單" onClick={() => drawer.current.showModal()}><Menu size={22}/></button>
    <dialog ref={drawer} className="drawer" aria-label="導覽選單" onClick={e => {
      if (e.target === drawer.current && e.clientX >= drawer.current.getBoundingClientRect().right) drawer.current.close()
    }}>
      <div className="flex items-center justify-between"><strong>像素畫廊</strong>
        <button aria-label="關閉選單" className="secondary" onClick={() => drawer.current.close()}><X size={18}/></button>
      </div>
      <div ref={gallerySlotRef} />
      <nav className="my-6 grid gap-1">
        {pages.map(([path, name, Icon]) => {
          const showCopy = path === '/' && user && profile?.gallery_slug
          return (
            <div key={path} className="relative">
              <button type="button" aria-current={path === route ? 'page' : undefined}
                className={showCopy ? 'nav-page nav-page-with-copy w-full text-left' : 'nav-page w-full text-left'}
                onClick={() => { drawer.current.close(); navigate(path) }}>
                <Icon size={18} className="shrink-0" />{name}
              </button>
              {showCopy && (
                <button type="button" className="nav-copy-link"
                  aria-label="複製我的畫廊連結" onClick={copyMyGallery}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span aria-live="polite">{copied ? '已複製' : '複製連結'}</span>
                </button>
              )}
            </div>
          )
        })}
      </nav>
      <details className="mb-4 rounded-lg bg-slate-800 px-3 py-2 text-sm">
        <summary className="cursor-pointer">交換規則</summary>
        <p className="mt-2 leading-relaxed text-slate-300">自己的畫廊展示朋友送來的作品。從畫稿背包選一幅畫，就能掛到朋友的牆上，原稿也會留在背包。</p>
      </details>
      <div className="flex items-center justify-end border-t border-slate-700 pt-4">
        <button disabled={authLoading} className="secondary" onClick={() => { drawer.current.close(); user ? onSignOut() : onSignIn() }}>
          {user ? '登出' : 'Google 登入'}
        </button>
      </div>
    </dialog>
  </header>
}
