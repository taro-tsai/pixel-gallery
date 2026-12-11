import { useState } from 'react'
import PixelStudio from './PixelStudio'
import { TreeTopper } from './ChristmasTree'
import { loadTreeStar, saveChristmasPreference } from '../utils/christmasPreferences'

export default function TreeStarSettings({ ownerId, onChanged }) {
  const [choice, setChoice] = useState(() => loadTreeStar(ownerId))
  const [draft, setDraft] = useState(null)
  const [drawing, setDrawing] = useState(false)
  const [message, setMessage] = useState('')

  function save(next) {
    if (!saveChristmasPreference('star:' + ownerId, next)) {
      setMessage('無法儲存，請確認瀏覽器允許儲存資料。')
      return
    }
    setChoice(next)
    setDraft(null)
    setMessage('已儲存樹頂星星')
    onChanged?.()
  }

  return (
    <section className="mx-auto mt-4 max-w-5xl px-4 pb-4" aria-label="聖誕樹設定">
      <div className="mx-auto grid max-w-lg gap-3 rounded-xl bg-slate-900/95 p-4">
        <h2 className="font-bold">樹頂星星</h2>
        <div className="tree-star-preview" aria-label="樹頂星星預覽">
          <TreeTopper pixels={draft || (choice.custom ? choice.pixels : null)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="secondary" aria-pressed={!choice.custom} disabled={drawing}
            onClick={() => save({ ...choice, custom: false })}>使用預設</button>
          <button type="button" className="secondary" aria-pressed={choice.custom} disabled={drawing}
            onClick={() => { setMessage(''); setDrawing(true) }}>自己畫</button>
          {choice.pixels && !choice.custom && !drawing && !draft && <button type="button" className="secondary"
            onClick={() => save({ ...choice, custom: true })}>使用上次自繪</button>}
          {draft && !drawing && <button type="button" className="primary"
            onClick={() => save({ custom: true, pixels: draft })}>儲存星星</button>}
          {(drawing || draft) && <button type="button" className="secondary"
            onClick={() => { setDrawing(false); setDraft(null) }}>取消</button>}
        </div>
        {message && <p role="status" className="text-sm">{message}</p>}
      </div>
      {drawing && <PixelStudio avatarMode embeddedSaveLabel="預覽星星"
        initialPixels={draft || choice.pixels}
        onSaveArtwork={({ pixels }) => { setDraft(pixels); setDrawing(false) }} />}
    </section>
  )
}
