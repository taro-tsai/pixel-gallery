import { useMemo, useState } from 'react'
import TreeColorSettings from './TreeColorSettings'
import PixelStudio from './PixelStudio'
import PixelPreview from './PixelPreview'
import { editorPixels } from '../constants/palette'
import { pixelPng } from '../utils/pixelExport'
import { updateProfile } from '../services/galleryApi'

const sources = [
  ['google', 'Google 頭像'],
  ['draw', '自己畫頭像'],
  ['backpack', '從畫稿背包挑選'],
]

function loadBio(key) {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

export default function ProfileSettings({ user, profile, artworks, artworksLoading, onSaved }) {
  const bioKey = 'pixel-gallery:profile-bio:' + user.id
  const [name, setName] = useState(profile.profile_ready ? profile.display_name : '')
  const [bio, setBio] = useState(() => loadBio(bioKey))
  const [pixels, setPixels] = useState(profile.avatar_pixels)
  const [source, setSource] = useState(profile.avatar_pixels ? '' : 'google')
  const [editing, setEditing] = useState('')
  const [candidate, setCandidate] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const google = user.user_metadata?.avatar_url || user.user_metadata?.picture || null
  const avatar = useMemo(() => pixels ? pixelPng(pixels) : google, [pixels, google])
  const galleryId = profile.gallery_slug ? '#' + profile.gallery_slug : ''

  function choose(next) {
    setError('')
    setCandidate(null)
    setEditing(next)
  }

  function apply(nextSource, nextPixels) {
    setSource(nextSource)
    setPixels(nextPixels ? [...editorPixels(nextPixels)] : null)
    setEditing('')
    setCandidate(null)
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(galleryId)
      setCopied(true)
    } catch {
      window.prompt('複製我的畫廊 ID', galleryId)
    }
  }

  async function save(event) {
    event.preventDefault()
    if (editing || saving) return

    const displayName = name.trim()
    if (!displayName) {
      setError('請輸入暱稱')
      return
    }
    setSaving(true)
    setError('')
    try {
      const profileChanged = !profile.profile_ready || displayName !== profile.display_name || pixels !== profile.avatar_pixels
      const next = profileChanged ? await updateProfile(user.id, displayName, avatar, pixels) : profile
      try {
        const introduction = bio.trim()
        if (introduction !== loadBio(bioKey)) {
          if (introduction) localStorage.setItem(bioKey, introduction)
          else localStorage.removeItem(bioKey)
        }
      } catch {
        setError(profileChanged ? '個人資料已儲存，但瀏覽器無法儲存自介。' : '瀏覽器無法儲存自介。')
        return
      }
      onSaved(next)
    } catch (err) {
      setError(err.message || '儲存個人資料失敗。')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mx-auto max-w-5xl p-4">
      <form onSubmit={save} className="mx-auto grid max-w-2xl grid-cols-1 gap-5 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
        <h1 className="text-xl font-bold">{profile.profile_ready ? '個人設定' : '設定個人資料'}</h1>
        <div className="profile-identity">
          {avatar ? <img src={avatar} alt="頭像預覽" className="pixelated aspect-square w-full rounded-xl object-cover" /> :
            <span aria-label="頭像預覽" className="grid aspect-square w-full place-items-center rounded-xl bg-slate-700 text-3xl font-bold">
              {name.trim()[0] || '？'}
            </span>}
          <div className="grid min-w-0 gap-3">
            <label className="grid gap-1">暱稱
              <input className="w-full rounded-lg bg-slate-950 p-2.5" value={name}
                maxLength={40} placeholder="畫廊裡怎麼稱呼你？" onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="grid gap-1">自介
              <textarea className="min-h-18 w-full resize-y rounded-lg bg-slate-950 p-2.5" value={bio}
                maxLength={180} placeholder="寫一句話介紹自己" onChange={(event) => setBio(event.target.value)} />
            </label>
          </div>
        </div>
        <fieldset className="flex min-w-0 flex-wrap gap-2" aria-label="頭像">
          {sources.map(([value, label]) => <button key={value} type="button" className="secondary text-sm"
            aria-pressed={(editing || source) === value} disabled={saving} onClick={() => choose(value)}>{label}</button>)}
        </fieldset>
        {editing === 'google' && <div className="flex flex-wrap items-center gap-3 text-sm">
          {google ? <img src={google} alt="Google 頭像預覽" className="h-14 w-14 rounded-xl object-cover" /> :
            <span>這個 Google 帳號沒有頭像，將顯示暱稱首字。</span>}
          <button type="button" className="secondary" onClick={() => apply('google', null)}>套用 Google 頭像</button>
        </div>}
        {editing === 'backpack' && <div className="grid gap-3">
          {artworksLoading ? <p role="status">載入作品中…</p> : artworks.length === 0 ? <p>這裡目前沒有作品。</p> :
            <div className="grid max-h-60 grid-cols-2 gap-2 overflow-auto sm:grid-cols-3">
              {artworks.map((item) => <button key={item.id} type="button"
                className="secondary grid min-w-0 justify-items-center gap-1 text-xs" aria-pressed={candidate?.id === item.id}
                onClick={() => setCandidate(item)}>
                <PixelPreview pixels={item.pixels} size={40} />
                <span className="w-full truncate">{item.title}</span>
              </button>)}
            </div>}
          {candidate && <div className="flex flex-wrap items-center gap-3 text-sm">
            <PixelPreview pixels={candidate.pixels} size={64} />
            <p>{candidate.title}</p>
            <button type="button" className="primary" onClick={() => apply('backpack', candidate.pixels)}>套用頭像</button>
          </div>}
        </div>}
        {editing && <button type="button" className="secondary justify-self-start" onClick={() => choose('')}>取消選擇</button>}
        {error && <p role="alert" className="text-rose-300">{error}</p>}
        <div>
          {galleryId && <p id="personal-gallery-id" className="mb-1.5 text-sm text-slate-300">我的畫廊 ID</p>}
          <div className="profile-id-row justify-end">
            {galleryId && <div className="profile-id rounded-lg border border-slate-600 bg-slate-950" role="group" aria-labelledby="personal-gallery-id">
              <span title={galleryId} className="profile-id-value select-all px-2 py-1.5 font-mono text-sm text-sky-200">{galleryId}</span>
              <button type="button" className="border-l border-slate-600 text-slate-100" onClick={copyId} aria-live="polite">
                {copied ? '已複製' : '複製'}
              </button>
            </div>}
            <button type="submit" className="primary shrink-0" disabled={Boolean(editing) || saving}>
              {saving ? '儲存中…' : '儲存個人資料'}
            </button>
          </div>
        </div>
      </form>
      {editing === 'draw' && <PixelStudio avatarMode user={user} initialPixels={pixels}
        onSaveArtwork={({ pixels: next }) => apply('draw', next)} />}
      {profile.profile_ready && editing !== 'draw' && <TreeColorSettings ownerId={user.id} />}
    </section>
  )
}
