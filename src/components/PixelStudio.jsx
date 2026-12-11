import { useEffect, useRef, useState } from 'react'
import {
  Download,
  Eraser,
  Grid,
  PaintBucket,
  Paintbrush,
  Pipette,
  Redo2,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react'
import {
  createEmptyPixels,
  editorPixels,
  GRID_SIZE,
  RETRO_PALETTE_32,
} from '../constants/palette'
import { exportPixelsToPng, floodFill } from '../utils/pixelExport'
import ImageImport from './ImageImport'
import ColorPicker from './ColorPicker'
import PixelPreview from './PixelPreview'

const DRAFT_STORAGE_KEY = 'pixel_gallery_studio_draft_v1'

export default function PixelStudio({
  avatarMode = false,
  embeddedSaveLabel = '套用頭像',
  initialPixels,
  user,
  editingArtwork,
  onClearEditing,
  onSaveArtwork,
  onRequireLogin,
  onSavedNavigateBackpack,
}) {
  const [pixels, setPixels] = useState(() => {
    if (avatarMode) return editorPixels(initialPixels)
    if (editingArtwork?.pixels) return editorPixels(editingArtwork.pixels)
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed.pixels)) {
          return editorPixels(parsed.pixels)
        }
      }
    } catch {
      // ignore localStorage parse error
    }
    return createEmptyPixels()
  })

  const [title, setTitle] = useState(() => {
    if (avatarMode) return ''
    if (editingArtwork?.title) return editingArtwork.title
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY)
      if (saved) return JSON.parse(saved).title || ''
    } catch {
      // ignore
    }
    return ''
  })

  const [selectedColor, setSelectedColor] = useState(RETRO_PALETTE_32[15])
  const [tool, setTool] = useState('pencil') // pencil | eraser | bucket | eyedropper
  const [showGrid, setShowGrid] = useState(true)
  const [history, setHistory] = useState([])
  const [redoStack, setRedoStack] = useState([])
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const isDrawingRef = useRef(false)
  const strokeSnapshotRef = useRef(null)
  const gridRef = useRef(null)

  // 當從畫稿背包載入編輯作品時同步畫布
  useEffect(() => {
    if (editingArtwork) {
      setPixels(editorPixels(editingArtwork.pixels))
      setTitle(editingArtwork.title)
      setHistory([])
      setRedoStack([])
    }
  }, [editingArtwork])

  // 自動暫存草稿到本機，未登入也不會遺失
  useEffect(() => {
    if (!avatarMode && !editingArtwork) {
      try {
        localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ title, pixels })
        )
      } catch {
        // ignore quota error
      }
    }
  }, [pixels, title, editingArtwork, avatarMode])

  const pushHistory = (prevPixels) => {
    setHistory((h) => [...h.slice(-39), prevPixels])
    setRedoStack([])
  }

  const applyCellAction = (index, isInitialClick = false) => {
    if (index < 0 || index >= pixels.length) return

    if (tool === 'eyedropper') {
      const picked = pixels[index]
      if (picked) {
        setSelectedColor(picked)
        setTool('pencil')
      }
      return
    }

    if (tool === 'bucket') {
      if (!isInitialClick) return
      const filled = floodFill(pixels, index, selectedColor)
      if (filled !== pixels) {
        pushHistory(pixels)
        setPixels(filled)
      }
      return
    }

    const nextColor = tool === 'eraser' ? null : selectedColor
    setPixels((curr) => {
      if (curr[index] === nextColor) return curr
      const copy = [...curr]
      copy[index] = nextColor
      return copy
    })
  }

  const getIndexFromPointer = (e) => {
    const el = gridRef.current
    if (!el) return -1
    const rect = el.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * GRID_SIZE)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * GRID_SIZE)
    if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return -1
    return y * GRID_SIZE + x
  }

  const handlePointerDown = (e) => {
    e.preventDefault()
    const idx = getIndexFromPointer(e)
    if (idx === -1) return

    if (tool === 'pencil' || tool === 'eraser') {
      isDrawingRef.current = true
      strokeSnapshotRef.current = [...pixels]
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    applyCellAction(idx, true)
  }

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return
    const idx = getIndexFromPointer(e)
    if (idx !== -1) {
      applyCellAction(idx, false)
    }
  }

  const handlePointerUp = () => {
    if (isDrawingRef.current && strokeSnapshotRef.current) {
      const before = strokeSnapshotRef.current
      const changed = before.some((v, i) => v !== pixels[i])
      if (changed) {
        pushHistory(before)
      }
    }
    isDrawingRef.current = false
    strokeSnapshotRef.current = null
  }

  const handleUndo = () => {
    if (history.length === 0) return
    const prev = history[history.length - 1]
    setRedoStack((r) => [...r, pixels])
    setHistory((h) => h.slice(0, -1))
    setPixels(prev)
  }

  const handleRedo = () => {
    if (redoStack.length === 0) return
    const next = redoStack[redoStack.length - 1]
    setHistory((h) => [...h, pixels])
    setRedoStack((r) => r.slice(0, -1))
    setPixels(next)
  }

  const handleClear = () => {
    const hasAny = pixels.some(Boolean)
    if (!hasAny) return
    if (!window.confirm('確定要清空目前 32×32 畫布嗎？')) return
    pushHistory(pixels)
    setPixels(createEmptyPixels())
  }

  const handleSave = async () => {
    if (!user && !avatarMode) {
      onRequireLogin()
      return
    }
    const hasAny = pixels.some(Boolean)
    if (!hasAny) {
      setFeedback({ type: 'error', text: '畫布還是空的，先畫點東西吧！' })
      return
    }

    setSaving(true)
    setFeedback(null)
    try {
      await onSaveArtwork({
        title: title || '未命名像素畫',
        pixels,
        editingId: editingArtwork?.id || null,
      })
      if (avatarMode) return
      if (!editingArtwork) {
        localStorage.removeItem(DRAFT_STORAGE_KEY)
        setPixels(createEmptyPixels())
        setTitle('')
        setHistory([])
        setRedoStack([])
      }
      setFeedback({
        type: 'success',
        text: editingArtwork
          ? '畫稿已更新！快去別人的畫廊掛上去吧。'
          : '已存入「我的畫稿背包」！去拜訪朋友畫廊即可掛上牆。',
      })
      onClearEditing?.()
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || '儲存失敗，請稍後再試。' })
    } finally {
      setSaving(false)
    }
  }

  const tools = [
    { id: 'pencil', label: '畫筆', icon: Paintbrush },
    { id: 'eraser', label: '橡皮擦', icon: Eraser },
    { id: 'bucket', label: '油漆桶', icon: PaintBucket },
    { id: 'eyedropper', label: '吸管', icon: Pipette },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      {!avatarMode && <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">
            {editingArtwork ? `編輯畫稿：${editingArtwork.title}` : '32×32 像素畫室'}
          </h1>
          <p className="text-sm text-slate-400">
            畫完存入「我的畫稿背包」，就能點進別人的專屬畫廊連結掛上去交換囉！
          </p>
        </div>
        {editingArtwork && (
          <button
            type="button"
            onClick={() => {
              onClearEditing()
              setPixels(createEmptyPixels())
              setTitle('')
            }}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            取消編輯，改畫新圖
          </button>
        )}
      </div>

      }
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* 左側：32x32 畫布與工具列 */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-6">
          {/* 工具列 */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {tools.map((t) => {
                const Icon = t.icon
                const active = tool === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTool(t.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{t.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {!avatarMode && <ImageImport onApply={(nextPixels) => {
                pushHistory(pixels)
                setPixels(nextPixels)
                setFeedback(null)
              }}/>}
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                title="復原"
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 disabled:opacity-35"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                title="重做"
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 disabled:opacity-35"
              >
                <Redo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                title="切換格線"
                className={`rounded-lg p-2 transition ${
                  showGrid
                    ? 'bg-slate-700 text-amber-300'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                title="清空畫布"
                className="rounded-lg bg-slate-800 p-2 text-rose-400 hover:bg-slate-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 32x32 畫布本體 */}
          <div className="flex justify-center">
            <div
              ref={gridRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="checkerboard grid aspect-square w-full max-w-[448px] touch-none select-none grid-cols-32 overflow-hidden rounded-xl border-2 border-slate-700 shadow-2xl"
            >
              {pixels.map((color, idx) => (
                <div
                  key={idx}
                  style={{ backgroundColor: color || 'transparent' }}
                  className={`${
                    showGrid ? 'border-[0.5px] border-slate-600/30' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 右側：32 色盤 + 預覽 + 儲存 */}
        <div className="flex flex-col gap-4">
          {/* 32 色固定色盤 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">32 色復古色盤</span>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>目前顏色</span>
                <span
                  className="inline-block h-5 w-5 rounded border border-white/30"
                  style={{ backgroundColor: selectedColor }}
                />
              </div>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {RETRO_PALETTE_32.map((hex) => {
                const isSelected = selectedColor === hex && tool !== 'eraser'
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      setSelectedColor(hex)
                      if (tool === 'eraser' || tool === 'eyedropper') {
                        setTool('pencil')
                      }
                    }}
                    title={hex}
                    style={{ backgroundColor: hex }}
                    className={`aspect-square w-full rounded-md transition ${
                      isSelected
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                        : 'hover:scale-105'
                    }`}
                  />
                )
              })}
            </div>
            <ColorPicker color={selectedColor} onApply={(color) => {
              setSelectedColor(color)
              if (tool !== 'bucket') setTool('pencil')
            }} />
          </div>

          {/* 即時縮圖預覽 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">即時預覽</span>
              <button
                type="button"
                onClick={() => exportPixelsToPng(pixels, title || 'pixel-art')}
                className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>匯出 PNG</span>
              </button>
            </div>
            <div className="flex items-center justify-around rounded-xl bg-slate-950/80 p-4">
              <div className="flex flex-col items-center gap-1.5">
                <div className="checkerboard rounded-lg border border-slate-700 p-2">
                  <PixelPreview pixels={pixels} size={128} />
                </div>
                <span className="text-[11px] text-slate-400">4× 放大</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="checkerboard rounded-lg border border-slate-700 p-2">
                  <PixelPreview pixels={pixels} size={32} />
                </div>
                <span className="text-[11px] text-slate-400">1:1 原寸</span>
              </div>
            </div>
          </div>

          {/* 作品名稱與存檔 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            {!avatarMode && <><label className="mb-1.5 block text-xs font-medium text-slate-300">
              作品名稱
            </label>
            <input
              type="text"
              maxLength={30}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：勇者史萊姆"
              className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
            </>}
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/15 transition hover:bg-amber-300 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? '儲存中...'
                  : avatarMode ? embeddedSaveLabel : user
                    ? editingArtwork
                      ? '更新畫稿'
                      : '存入我的畫稿背包'
                    : '登入 Google 以儲存畫稿'}
              </span>
            </button>

            {feedback && (
              <div
                className={`mt-3 rounded-lg px-3 py-2 text-xs ${
                  feedback.type === 'success'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                <p>{feedback.text}</p>
                {feedback.type === 'success' && (
                  <button
                    type="button"
                    onClick={onSavedNavigateBackpack}
                    className="mt-1.5 font-semibold underline hover:text-emerald-200"
                  >
                    前往我的畫稿背包 →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
