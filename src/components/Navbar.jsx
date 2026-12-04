import { useEffect, useRef } from 'react'
import { Menu, X, Images, Brush, Backpack, Compass, UserRound } from 'lucide-react'

const pages = [
  ['/', '我的畫廊', Images], ['/studio', '像素畫室', Brush], ['/backpack', '畫稿背包', Backpack],
  ['/explore', '探索畫廊', Compass], ['/settings', '個人設定', UserRound],
]

export default function Navbar({ route, navigate, user, profile, onSignIn, onSignOut, authLoading }) {
  const drawer = useRef(null)
  useEffect(() => { drawer.current.close() }, [route])
  return <header className="px-4 pt-4">
    <button className="secondary" aria-label="開啟導覽選單" onClick={() => drawer.current.showModal()}><Menu size={22}/></button>
    <dialog ref={drawer} className="drawer" aria-label="導覽選單" onClick={e => {
      if (e.target === drawer.current && e.clientX >= drawer.current.getBoundingClientRect().right) drawer.current.close()
    }}>
      <div className="flex items-center justify-between"><strong>像素畫廊</strong>
        <button aria-label="關閉選單" className="secondary" onClick={() => drawer.current.close()}><X size={18}/></button>
      </div>
      <nav className="my-6 grid gap-1">
        {pages.map(([path, name, Icon]) => <button key={path} aria-current={path === route ? 'page' : undefined}
          className="nav-page" onClick={() => { drawer.current.close(); navigate(path) }}><Icon size={18}/>{name}</button>)}
      </nav>
      <div className="flex items-center justify-between border-t border-slate-700 pt-4">
        <span className="truncate">{profile?.display_name}</span>
        <button disabled={authLoading} className="secondary" onClick={() => { drawer.current.close(); user ? onSignOut() : onSignIn() }}>
          {user ? '登出' : 'Google 登入'}
        </button>
      </div>
    </dialog>
  </header>
}
