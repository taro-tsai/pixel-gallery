import { useState } from 'react'
import { TreeShape } from './ChristmasTree'
import TreeStarSettings from './TreeStarSettings'
import { DEFAULT_TREE_COLORS, loadTreeColors, loadTreeStar, saveChristmasPreference } from '../utils/christmasPreferences'

export default function TreeColorSettings({ ownerId }) {
  const [starPixels, setStarPixels] = useState(() => {
    const star = loadTreeStar(ownerId)
    return star.custom ? star.pixels : null
  })
  const [saved, setSaved] = useState(() => loadTreeColors(ownerId))
  const [draft, setDraft] = useState(saved)
  const [message, setMessage] = useState('')
  const canSave = draft.leaves !== saved.leaves || draft.trunk !== saved.trunk
  const canReset = draft.leaves !== DEFAULT_TREE_COLORS.leaves || draft.trunk !== DEFAULT_TREE_COLORS.trunk

  function change(part, color) {
    setMessage('')
    setDraft(previous => ({ ...previous, [part]: color }))
  }

  function reset() {
    setDraft(DEFAULT_TREE_COLORS)
    setMessage('')
  }

  function save() {
    if (!saveChristmasPreference('colors:' + ownerId, draft)) {
      setMessage('無法儲存，請確認瀏覽器允許儲存資料。')
      return
    }
    setSaved(draft)
    setMessage('已儲存聖誕樹顏色')
  }

  return (
    <section className="mx-auto mt-4 grid max-w-2xl grid-cols-1 gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6"
      aria-labelledby="my-tree-heading">
      <h2 id="my-tree-heading" className="font-bold">我的聖誕樹</h2>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-center">
        <div className="row-start-1 mx-auto w-full max-w-36 rounded-xl bg-slate-950 sm:col-start-2"
          role="img" aria-label="聖誕樹預覽">
          <TreeShape colors={draft} starPixels={starPixels} />
        </div>
        <div className="grid gap-3 sm:col-start-1 sm:row-start-1">
          <h3 className="font-bold">樹身顏色</h3>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm">
              樹葉顏色
              <input type="color" className="h-9 w-10 cursor-pointer" value={draft.leaves}
                onChange={event => change('leaves', event.currentTarget.value)} />
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm">
              樹幹顏色
              <input type="color" className="h-9 w-10 cursor-pointer" value={draft.trunk}
                onChange={event => change('trunk', event.currentTarget.value)} />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="secondary" disabled={!canReset} onClick={reset}>恢復預設色</button>
            <button type="button" className="primary" disabled={!canSave} onClick={save}>儲存顏色</button>
          </div>
          {message && <p role="status" className="text-sm">{message}</p>}
        </div>
      </div>
      <TreeStarSettings ownerId={ownerId} onPreviewChange={setStarPixels} />
    </section>
  )
}
