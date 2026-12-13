import { useEffect, useState } from 'react'
import PixelStudio from './PixelStudio'
import { TreeTopper } from './ChristmasTree'
import { loadTreeStar, saveChristmasPreference } from '../utils/christmasPreferences'

export default function TreeStarSettings({ ownerId, onChanged, onPreviewChange }) {
  const [choice, setChoice] = useState(() => loadTreeStar(ownerId))
  const [draft, setDraft] = useState(null)
  const [drawing, setDrawing] = useState(false)
  const [message, setMessage] = useState('')
  const previewPixels = draft || (choice.custom ? choice.pixels : null)

  useEffect(() => {
    onPreviewChange?.(previewPixels)
  }, [onPreviewChange, previewPixels])

  function save(next) {
    if (!saveChristmasPreference('star:' + ownerId, next)) {
      setMessage('無法儲存，請確認瀏覽器允許儲存資料。')
      return
    }
    setChoice(next)
    setDraft(null)
    setMessage('已儲存我的星星')
    onChanged?.()
  }

  return (
    <section className={onPreviewChange ? 'border-t border-slate-700 pt-4' : 'mt-4'} aria-labelledby="my-star-heading">
      <div className={onPreviewChange ? 'grid grid-cols-[minmax(0,1fr)_4rem] items-center gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]' :
        'mx-auto grid max-w-2xl grid-cols-1 gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6'}>
        <div className="grid min-w-0 gap-3">
          {onPreviewChange
            ? <h3 id="my-star-heading" className="font-bold">我的星星</h3>
            : <h2 id="my-star-heading" className="font-bold">我的星星</h2>}
          {!onPreviewChange && <div className="tree-star-preview" aria-label="我的星星預覽">
            <TreeTopper pixels={previewPixels} />
          </div>}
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
        {onPreviewChange && <div className="tree-star-preview justify-self-center" role="img" aria-label="預設星星圖案">
          <TreeTopper />
        </div>}
      </div>
      {drawing && <PixelStudio avatarMode embeddedSaveLabel="預覽星星"
        initialPixels={draft || choice.pixels}
        onSaveArtwork={({ pixels }) => { setDraft(pixels); setDrawing(false) }} />}
    </section>
  )
}
