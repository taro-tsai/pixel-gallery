import { useCallback, useEffect, useState } from 'react'
import ProfileSettings from './components/ProfileSettings'
import BackpackView from './components/BackpackView'
import ExploreView from './components/ExploreView'
import GalleryView from './components/GalleryView'
import Navbar from './components/Navbar'
import RulesGuide from './components/RulesGuide'
import PixelStudio from './components/PixelStudio'
import {
  deleteArtwork,
  deleteOwnAccount,
  ensureProfile,
  fetchMyArtworks,
  saveArtwork,
} from './services/galleryApi'
import { isSupabaseConfigured, supabase } from './services/supabase'

function getHashRoute() {
  const hash = window.location.hash.replace(/^#/, '')
  return hash || '/'
}

export default function App() {
  const [route, setRoute] = useState(getHashRoute)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [authLoading, setAuthLoading] = useState(true)
  const [myArtworks, setMyArtworks] = useState([])
  const [artworksLoading, setArtworksLoading] = useState(false)
  const [editingArtwork, setEditingArtwork] = useState(null)
  const [accountNotice, setAccountNotice] = useState('')

  const navigate = useCallback((path) => {
    window.location.hash = path
    setRoute(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const onHashChange = () => setRoute(getHashRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // 監聽 Supabase Google 登入狀態
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }

    let mounted = true

    let activeId
    let generation = 0

    // Leave the auth callback before issuing authenticated database requests.
    function syncUser(sessionUser) {
      const id = sessionUser?.id || null
      if (!mounted || id === activeId) return
      activeId = id
      const current = ++generation
      const active = () => mounted && generation === current
      setUser(sessionUser || null)
      setProfile(null)
      setMyArtworks([])
      setEditingArtwork(null)
      setLoadError('')
      setAuthLoading(Boolean(id))
      setArtworksLoading(Boolean(id))
      if (!id) return
      setTimeout(async () => {
        if (!active()) return
        try {
          const prof = await ensureProfile(sessionUser)
          if (!active()) return
          setProfile(prof)
          setAuthLoading(false)
          const arts = await fetchMyArtworks(id)
          if (active()) setMyArtworks(arts)
        } catch (err) {
          if (active()) setLoadError(err.message || '資料載入失敗')
        } finally {
          if (active()) { setArtworksLoading(false); setAuthLoading(false) }
        }
      }, 0)
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user ?? null)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const target = sessionStorage.getItem('pixel-login-route')
    if (user && target) {
      sessionStorage.removeItem('pixel-login-route')
      if (target.startsWith('/')) navigate(target)
    }
  }, [user, navigate])

  const handleSignIn = async () => {
    if (!supabase) return
    setAccountNotice('')
    if (route.startsWith('/')) sessionStorage.setItem('pixel-login-route', route)
    const redirectTo = `${window.location.origin}${window.location.pathname}`
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    })
    if (error) {
      alert(`Google 登入失敗：${error.message}`)
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  const handleDeleteAccount = async (userId) => {
    await deleteOwnAccount(userId)

    try {
      localStorage.removeItem(`pixel-gallery:profile-bio:${userId}`)
      localStorage.removeItem(`pixel-gallery-christmas:colors:${userId}`)
      localStorage.removeItem(`pixel-gallery-christmas:star:${userId}`)
      sessionStorage.removeItem('pixel-login-route')
    } catch {
      // Browser storage may be unavailable after the server completes deletion.
    }

    let signOutFailed = false
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error) throw error
      if (session?.user.id === userId) {
        const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
        signOutFailed = Boolean(signOutError)
      }
    } catch {
      signOutFailed = true
    }

    setAccountNotice(signOutFailed ? '帳號已刪除。若選單仍顯示登入狀態，請按登出。' : '你的像素畫廊帳號已刪除。')
    navigate('/')
  }

  const handleSaveArtwork = async ({ title, pixels, editingId }) => {
    const saved = await saveArtwork({
      userId: user.id,
      title,
      pixels,
      editingId,
    })
    setMyArtworks((prev) => {
      const exists = prev.some((item) => item.id === saved.id)
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item))
      }
      return [saved, ...prev]
    })
    return saved
  }

  const handleDeleteArtwork = async (artworkId) => {
    await deleteArtwork(artworkId)
    setMyArtworks((prev) => prev.filter((item) => item.id !== artworkId))
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-rose-500/30 bg-slate-900 p-6 text-center">
          <h1 className="mb-2 text-lg font-bold text-white">尚未設定 Supabase</h1>
          <p className="text-sm text-slate-400">
            請確認專案根目錄下已建立 `.env.local` 並填入 `VITE_SUPABASE_URL` 與 `VITE_SUPABASE_ANON_KEY`。
          </p>
        </div>
      </div>
    )
  }

  const galleryMatch = route.match(/^\/gallery\/([^/]+)/)

  const slug = galleryMatch ? decodeURIComponent(galleryMatch[1]) : route === '/' && profile?.gallery_slug
  const settings = user && profile && (!profile.profile_ready || route === '/settings')
  return (
    <div className="gallery-background flex min-h-screen flex-col">
      <Navbar
        route={route}
        navigate={navigate}
        user={user}
        profile={profile}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onDeleteAccount={handleDeleteAccount}
        authLoading={authLoading}
      />

      <main className="flex-1">
        {accountNotice && <p role="status" className="mx-auto mt-4 w-fit rounded-xl bg-slate-900 px-4 py-3 text-sm">{accountNotice}</p>}
        {route === '/guide' ? <RulesGuide /> : authLoading ? <p className="p-8">載入中…</p> : loadError ? (
          <div role="alert" className="p-8">{loadError} <button className="secondary" onClick={() => window.location.reload()}>重試</button></div>
        ) : settings ? (
          <ProfileSettings key={user.id} user={user} profile={profile} artworks={myArtworks} artworksLoading={artworksLoading} onSaved={next => {
            setProfile(next)
            if (route === '/settings') navigate('/')
          }}/>
        ) : slug ? (
          <GalleryView
            key={slug}
            slug={slug}
            user={user}
            myArtworks={myArtworks}
            onRequireLogin={handleSignIn}
            navigate={navigate}
          />
        ) : route.startsWith('/studio') ? (
          <PixelStudio
            user={user}
            editingArtwork={editingArtwork}
            onClearEditing={() => setEditingArtwork(null)}
            onSaveArtwork={handleSaveArtwork}
            onRequireLogin={handleSignIn}
            onSavedNavigateBackpack={() => navigate('/backpack')}
          />
        ) : route.startsWith('/backpack') ? (
          <BackpackView
            user={user}
            artworks={myArtworks}
            loading={artworksLoading}
            onEditInStudio={(art) => {
              setEditingArtwork(art)
              navigate('/studio')
            }}
            onDeleteArtwork={handleDeleteArtwork}
            onGoToStudio={() => {
              setEditingArtwork(null)
              navigate('/studio')
            }}
            onGoToExplore={() => navigate('/explore')}
            onRequireLogin={handleSignIn}
          />
        ) : route === '/explore' ? (
          <ExploreView
            user={user}
            profile={profile}
            navigate={navigate}
            onRequireLogin={handleSignIn}
          />
        ) : (
          <section className="mx-auto max-w-lg p-8 text-center">
            <h1 className="mb-4 text-2xl font-bold">我的畫廊</h1>
            <button className="primary" onClick={handleSignIn}>使用 Google 登入</button>
          </section>
        )}
      </main>


    </div>
  )
}
