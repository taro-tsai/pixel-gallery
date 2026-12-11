import { useEffect, useMemo, useState } from 'react'
import TreeStarSettings from './TreeStarSettings'
import PixelStudio from './PixelStudio'
import PixelPreview from './PixelPreview'
import { editorPixels } from '../constants/palette'
import { pixelPng } from '../utils/pixelExport'
import { fetchWallItems, updateProfile } from '../services/galleryApi'

const sources = [
  ['google', 'Google 頭像'],
  ['draw', '自己畫頭像'],
  ['backpack', '從畫稿背包挑選'],
  ['wall', '從我的畫廊挑選'],
]

export default function ProfileSettings({ user, profile, artworks, artworksLoading, onSaved }) {
  const [name, setName] = useState(profile.profile_ready ? profile.display_name : '')
  const [pixels, setPixels] = useState(profile.avatar_pixels)
  const [source, setSource] = useState(profile.avatar_pixels ? '' : 'google')
  const [editing, setEditing] = useState('')
  const [candidate, setCandidate] = useState(null)
  const [author, setAuthor] = useState('')
  const [wall, setWall] = useState([])
  const [wallError, setWallError] = useState('')
  const [wallLoading, setWallLoading] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const google = user.user_metadata?.avatar_url || user.user_metadata?.picture || null
  const avatar = useMemo(() => pixels ? pixelPng(pixels) : google, [pixels, google])

  useEffect(() => {
    if (editing !== 'wall') return
    let active = true
    fetchWallItems(user.id).then((items) => {
      if (active) setWall(items)
    }).catch((err) => {
      if (active) setWallError(err.message || '無法載入畫廊作品。')
    }).finally(() => {
      if (active) setWallLoading(false)
    })
    return () => { active = false }
  }, [editing, user.id])

  function choose(next) {
    setError('')
    setCandidate(null)
    if (next === 'wall' && editing !== 'wall') {
      setWallLoading(true)
      setWallError('')
    }
    setEditing(next)
  }

  function apply(nextSource, nextPixels, nextAuthor = '') {
    setSource(nextSource)
    setPixels(nextPixels ? [...editorPixels(nextPixels)] : null)
    setAuthor(nextAuthor)
    setEditing('')
    setCandidate(null)
  }

  async function save() {
    if (!name.trim()) {
      setError('請輸入暱稱')
      return
    }
    setSaving(true)
    setError('')
    try {
      onSaved(await updateProfile(user.id, name.trim(), avatar, pixels))
    } catch (err) {
      setError(err.message || '儲存個人資料失敗。')
    } finally {
      setSaving(false)
    }
  }

  const choosingArt = editing === 'backpack' || editing === 'wall'
  const items = editing === 'wall' ? wall : artworks
  const loading = editing === 'wall' ? wallLoading : artworksLoading

  return (
    <section className="mx-auto max-w-5xl p-4">
      <div className="mx-auto grid max-w-lg gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <h1 className="text-xl font-bold">{profile.profile_ready ? '個人設定' : '設定個人資料'}</h1>
        <label>暱稱
          <input className="mt-1 block w-full rounded-lg bg-slate-950 p-3" value={name}
            maxLength={40} placeholder="畫廊裡怎麼稱呼你？" onChange={(e) => setName(e.target.value)}/>
        </label>
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-medium">頭像</legend>
          <div className="flex items-center gap-3">
            {avatar ? <img src={avatar} alt="頭像預覽" className="pixelated h-14 w-14 rounded-xl object-cover"/> :
              <span className="secondary">{name.trim()[0] || '？'}</span>}
            {author && <span className="text-sm text-slate-300">原作者：{author}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            {sources.map(([value, label]) => <button key={value} type="button" className="secondary text-sm"
              aria-pressed={(editing || source) === value} disabled={saving} onClick={() => choose(value)}>{label}</button>)}
          </div>
        </fieldset>
        {editing === 'google' && <div className="flex items-center gap-3 text-sm">
          {google ? <img src={google} alt="Google 頭像預覽" className="h-14 w-14 rounded-xl object-cover"/> :
            <span>這個 Google 帳號沒有頭像，將顯示暱稱首字。</span>}
          <button type="button" className="secondary shrink-0" onClick={() => apply('google', null)}>套用 Google 頭像</button>
        </div>}
        {choosingArt && <div className="grid gap-3">
          {loading ? <p role="status">載入作品中…</p> : editing === 'wall' && wallError ?
            <p role="alert">{wallError}</p> : items.length === 0 ? <p>這裡目前沒有作品。</p> :
            <div className="grid max-h-60 grid-cols-2 gap-2 overflow-auto sm:grid-cols-3">
              {items.map((item) => <button key={item.id} type="button"
                className="secondary grid min-w-0 justify-items-center gap-1 text-xs" aria-pressed={candidate?.id === item.id}
                onClick={() => setCandidate(item)}>
                <PixelPreview pixels={item.pixels} size={40}/>
                <span className="w-full truncate">{item.title}</span>
                {editing === 'wall' && <span className="w-full truncate">原作者：{item.author?.display_name || '匿名創作者'}</span>}
              </button>)}
            </div>}
          {candidate && <div className="flex flex-wrap items-center gap-3 text-sm">
            <PixelPreview pixels={candidate.pixels} size={64}/>
            <div>
              <p>{candidate.title}</p>
              {editing === 'wall' && <p>原作者：{candidate.author?.display_name || '匿名創作者'}</p>}
            </div>
            <button type="button" className="primary" onClick={() => apply(editing, candidate.pixels,
              editing === 'wall' ? candidate.author?.display_name || '匿名創作者' : '')}>套用頭像</button>
          </div>}
        </div>}
        {editing && <button type="button" className="secondary justify-self-start" onClick={() => choose('')}>取消選擇</button>}
        {error && <p role="alert" className="text-rose-300">{error}</p>}
        <button type="button" className="primary" disabled={Boolean(editing) || saving} onClick={save}>
          {saving ? '儲存中…' : '儲存個人資料'}
        </button>
      </div>
      {editing === 'draw' && <PixelStudio avatarMode user={user} initialPixels={pixels}
        onSaveArtwork={({ pixels: next }) => apply('draw', next)}/>}
      {profile.profile_ready && editing !== 'draw' && <TreeStarSettings ownerId={user.id} />}
    </section>
  )
}
