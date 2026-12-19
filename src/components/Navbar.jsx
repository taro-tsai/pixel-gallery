import { useEffect, useRef, useState } from 'react'
import { Menu, X, Copy, Check } from 'lucide-react'
import galleryIcon from '../assets/nav-gallery.png'
import studioIcon from '../assets/nav-studio.png'
import backpackIcon from '../assets/nav-backpack.png'
import exploreIcon from '../assets/nav-explore.png'
import settingsIcon from '../assets/nav-settings.png'
import guideIcon from '../assets/gift-red.png'
import { getGalleryUrl } from '../utils/galleryLink'

const pages = [
  ['/', '我的畫廊', galleryIcon], ['/studio', '像素畫室', studioIcon], ['/backpack', '畫稿背包', backpackIcon],
  ['/explore', '探索畫廊', exploreIcon], ['/settings', '個人設定', settingsIcon],
]

const deleteConfirmation = '刪除帳號'

export default function Navbar({ route, navigate, user, profile, onSignIn, onSignOut, onDeleteAccount, authLoading }) {
  const drawer = useRef(null)
  const deleteDialog = useRef(null)
  const copyTimer = useRef(null)
  const [copied, setCopied] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const name = profile?.display_name || user?.user_metadata?.full_name || '我的帳號'
  const avatar = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture
  const accountId = user?.id

  useEffect(() => {
    drawer.current.close()
    setCopied(false)
    return () => window.clearTimeout(copyTimer.current)
  }, [route, profile?.gallery_slug])

  useEffect(() => {
    deleteDialog.current.close()
  }, [accountId])

  async function copyMyGallery() {
    const url = getGalleryUrl(profile.gallery_slug)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('複製我的畫廊連結', url)
    }
  }

  function openDeleteDialog() {
    setConfirmation('')
    setDeleteError('')
    deleteDialog.current.showModal()
  }

  async function confirmDelete(event) {
    event.preventDefault()
    if (!user || deleting || confirmation.trim() !== deleteConfirmation) return
    setDeleting(true)
    setDeleteError('')
    try {
      await onDeleteAccount(user.id)
      deleteDialog.current.close()
      drawer.current.close()
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setDeleting(false)
    }
  }

  return <header className="px-4 pt-4">
    <button className="secondary" aria-label="開啟導覽選單" onClick={() => drawer.current.showModal()}><Menu size={22}/></button>
    <dialog ref={drawer} className="drawer" aria-label="導覽選單" onClick={e => {
      if (e.target === drawer.current && e.clientX >= drawer.current.getBoundingClientRect().right) drawer.current.close()
    }}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-700 pb-4">
        {user ? (
          <div className="flex min-w-0 items-center gap-3">
            {avatar ? <img className="pixelated h-11 w-11 shrink-0 rounded-xl object-cover" src={avatar} alt="頭像" /> :
              <span aria-label="頭像" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-700">{name[0]}</span>}
            <strong className="min-w-0 break-words">{name}</strong>
          </div>
        ) : <strong>像素畫廊</strong>}
        <button aria-label="關閉選單" className="secondary shrink-0" onClick={() => drawer.current.close()}><X size={18}/></button>
      </div>
      <nav className="my-6 grid gap-1">
        {pages.map(([path, name, icon]) => {
          const showCopy = path === '/' && user && profile?.gallery_slug
          return (
            <div key={path} className="relative">
              <button type="button" aria-current={path === route ? 'page' : undefined}
                className={showCopy ? 'nav-page nav-page-with-copy w-full text-left' : 'nav-page w-full text-left'}
                onClick={() => { drawer.current.close(); navigate(path) }}>
                <img src={icon} alt="" className="nav-icon pixelated" />{name}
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
        <button type="button" aria-current={route === '/guide' ? 'page' : undefined}
          className="nav-page w-full text-left"
          onClick={() => { drawer.current.close(); navigate('/guide') }}>
          <img src={guideIcon} alt="" className="nav-icon pixelated" />
          規則指南
        </button>
      </nav>
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 border-t border-slate-700 pt-4">
        {user && <button type="button" onClick={openDeleteDialog}
          className="col-start-1 w-fit justify-self-start text-sm text-rose-300 underline hover:text-rose-100">刪除帳號</button>}<a href="https://docs.google.com/forms/d/e/1FAIpQLSeTqRs6oRmVyZ9atv1ftoUIIGPL3CsDw-0PtUfBoQbJT2W7mQ/viewform?usp=publish-editor" target="_blank" rel="noopener noreferrer" className="col-start-1 w-fit text-sm text-slate-300 underline hover:text-white">意見反饋</a>
        <button disabled={authLoading} className="secondary col-start-2 row-span-2 row-start-1 ml-auto" onClick={() => { drawer.current.close(); user ? onSignOut() : onSignIn() }}>
          {user ? '登出' : 'Google 登入'}
        </button>
      </div>
    </dialog>
    <dialog ref={deleteDialog} aria-labelledby="delete-account-title" aria-describedby="delete-account-impact"
      onCancel={event => { if (deleting) event.preventDefault() }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 sm:p-6">
      <form onSubmit={confirmDelete} className="grid gap-4" aria-busy={deleting}>
        <h2 id="delete-account-title" className="text-lg font-bold">永久刪除帳號</h2>
        <p id="delete-account-impact" className="break-words text-sm leading-relaxed text-slate-200">
          將刪除「{name}」的像素畫廊帳號、畫稿、收到的作品，以及送到其他畫廊的作品。刪除後無法復原。
        </p>
        <label className="grid gap-2 text-sm">
          輸入「刪除帳號」以確認
          <input value={confirmation} onChange={event => setConfirmation(event.target.value)}
            disabled={deleting} autoComplete="off" spellCheck={false}
            className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2" />
        </label>
        {deleteError && <p role="alert" className="text-sm text-rose-300">{deleteError}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="secondary" disabled={deleting} onClick={() => deleteDialog.current.close()}>取消</button>
          <button type="submit" disabled={deleting || confirmation.trim() !== deleteConfirmation}
            className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600">
            {deleting ? '刪除中…' : '永久刪除'}
          </button>
        </div>
      </form>
    </dialog>
  </header>
}
