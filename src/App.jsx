import { useCallback, useEffect, useState } from 'react'
import BackpackView from './components/BackpackView'
import ExploreView from './components/ExploreView'
import GalleryView from './components/GalleryView'
import Navbar from './components/Navbar'
import PixelStudio from './components/PixelStudio'
import {
  deleteArtwork,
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
  const [authLoading, setAuthLoading] = useState(true)
  const [myArtworks, setMyArtworks] = useState([])
  const [artworksLoading, setArtworksLoading] = useState(false)
  const [editingArtwork, setEditingArtwork] = useState(null)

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

    async function syncUser(sessionUser) {
      if (!mounted) return
      setUser(sessionUser || null)
      if (!sessionUser) {
        setProfile(null)
        setMyArtworks([])
        setAuthLoading(false)
        return
      }
      try {
        const prof = await ensureProfile(sessionUser)
        if (mounted) setProfile(prof)
        setArtworksLoading(true)
        const arts = await fetchMyArtworks(sessionUser.id)
        if (mounted) setMyArtworks(arts)
      } catch (err) {
        console.error('同步使用者資料失敗:', err)
      } finally {
        if (mounted) {
          setArtworksLoading(false)
          setAuthLoading(false)
        }
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      syncUser(data.session?.user ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user ?? null)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleSignIn = async () => {
    if (!supabase) return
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

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar
        route={route}
        navigate={navigate}
        user={user}
        profile={profile}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        authLoading={authLoading}
      />

      <main className="flex-1">
        {galleryMatch ? (
          <GalleryView
            slug={decodeURIComponent(galleryMatch[1])}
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
            onGoToExplore={() => navigate('/')}
            onRequireLogin={handleSignIn}
          />
        ) : (
          <ExploreView
            user={user}
            profile={profile}
            navigate={navigate}
            onRequireLogin={handleSignIn}
          />
        )}
      </main>

      <footer className="border-t border-slate-900 py-5 text-center text-xs text-slate-500">
        像素畫廊 — 16×16 點陣創作與跨畫廊交換牆
      </footer>
    </div>
  )
}
