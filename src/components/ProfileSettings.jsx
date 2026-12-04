import { useMemo, useState } from 'react'
import PixelStudio from './PixelStudio'
import { pixelPng } from '../utils/pixelExport'
import { updateProfile } from '../services/galleryApi'

export default function ProfileSettings({ user, profile, onSaved }) {
  const [name, setName] = useState(profile.profile_ready ? profile.display_name : '')
  const [mode, setMode] = useState(profile.avatar_pixels ? 'draw' : 'google')
  const [pixels, setPixels] = useState(profile.avatar_pixels)
  const [drawing, setDrawing] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const google = user.user_metadata?.avatar_url || user.user_metadata?.picture || null
  const drawnAvatar = useMemo(() => pixels ? pixelPng(pixels) : null, [pixels])
  const avatar = mode === 'google' ? google : drawnAvatar
  async function save() {
    if (!name.trim()) { setError('請輸入暱稱'); return }
    if (mode === 'draw' && !pixels) { setError('請先畫好並套用頭像'); return }
    setSaving(true)
    setError('')
    try {
      onSaved(await updateProfile(user.id, name.trim(), avatar, mode === 'draw' ? pixels : null))
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }
  return <section className="mx-auto max-w-5xl p-4">
    <div className="mx-auto grid max-w-lg gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h1 className="text-xl font-bold">{profile.profile_ready ? '個人設定' : '設定個人資料'}</h1>
      <label>暱稱<input className="mt-1 block w-full rounded-lg bg-slate-950 p-3" value={name}
        maxLength={40} placeholder="畫廊裡怎麼稱呼你？" onChange={e => setName(e.target.value)}/></label>
      <div className="flex flex-wrap items-center gap-3">
        {avatar ? <img src={avatar} alt="頭像預覽" className="pixelated h-14 w-14 rounded-xl object-cover"/> :
          <span className="secondary">{name.trim()[0] || '？'}</span>}
        <button aria-pressed={mode === 'google'} className="secondary" onClick={() => { setMode('google'); setDrawing(false) }}>Google 頭像</button>
        <button aria-pressed={mode === 'draw'} className="secondary" onClick={() => { setMode('draw'); setDrawing(true) }}>自己畫頭像</button>
      </div>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <button className="primary" disabled={drawing || saving} onClick={save}>{saving ? '儲存中…' : '儲存個人資料'}</button>
    </div>
    {drawing && <PixelStudio avatarMode user={user} initialPixels={pixels} onSaveArtwork={({ pixels: next }) => {
      setPixels(next); setDrawing(false); setError('')
    }}/>}
  </section>
}
