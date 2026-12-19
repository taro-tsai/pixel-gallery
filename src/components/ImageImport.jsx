import { useEffect, useMemo, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { GRID_SIZE, RETRO_PALETTE_32 } from '../constants/palette'
import PixelPreview from './PixelPreview'

const formats = ['image/jpeg', 'image/png', 'image/webp']
const palette = RETRO_PALETTE_32.map((hex) => ({
  hex,
  channels: hex.slice(1).match(/../g).map((channel) => parseInt(channel, 16)),
}))
const hexChannel = (value) => value.toString(16).padStart(2, '0')
const center = { x: 0.5, y: 0.5 }

function convertImage(image, left, top, side, retro) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = GRID_SIZE
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, left, top, side, side, 0, 0, GRID_SIZE, GRID_SIZE)
  const { data } = ctx.getImageData(0, 0, GRID_SIZE, GRID_SIZE)
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
    const [r, g, b, alpha] = data.subarray(index * 4, index * 4 + 4)
    if (!alpha) return null
    if (!retro) return '#' + [r, g, b, ...(alpha === 255 ? [] : [alpha])].map(hexChannel).join('')
    let nearest = palette[0].hex
    let best = Infinity
    for (const { hex, channels: [pr, pg, pb] } of palette) {
      const distance = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2
      if (distance < best) {
        nearest = hex
        best = distance
      }
    }
    return nearest + (alpha === 255 ? '' : hexChannel(alpha))
  })
}

export default function ImageImport({ onApply }) {
  const dialog = useRef(null)
  const [file, setFile] = useState(null)
  const [image, setImage] = useState(null)
  const [error, setError] = useState('')
  const [position, setPosition] = useState(center)
  const [zoom, setZoom] = useState(1)
  const [retro, setRetro] = useState(false)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const next = new Image()
    next.src = url
    let active = true
    next.decode().then(() => {
      if (active) setImage(next)
    }).catch(() => {
      if (active) setError('無法讀取這張圖片，請換一個檔案。')
    })
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
  }, [file])

  const width = image?.naturalWidth || 1
  const height = image?.naturalHeight || 1
  const side = Math.min(width, height) / zoom
  const left = (width - side) * position.x
  const top = (height - side) * position.y
  const pixels = useMemo(() => {
    if (!image) return null
    try {
      return convertImage(image, left, top, side, retro)
    } catch {
      return null
    }
  }, [image, left, top, side, retro])

  function selectFile(event) {
    const next = event.target.files[0]
    if (!next) return
    setImage(null)
    setPosition(center)
    setZoom(1)
    const valid = !next.type || formats.includes(next.type)
    setFile(valid ? next : null)
    setError(valid ? '' : '請選擇 JPG、PNG 或 WebP 圖片。')
  }

  function moveCrop(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width * width
    const y = (event.clientY - bounds.top) / bounds.height * height
    const offset = (point, length) => Math.max(0, Math.min(1, (point - side / 2) / (length - side)))
    setPosition({ x: width > side ? offset(x, width) : 0.5, y: height > side ? offset(y, height) : 0.5 })
  }

  return <>
    <button type="button" className="secondary inline-flex items-center gap-1.5" onClick={() => dialog.current.showModal()}>
      <Upload className="h-4 w-4" aria-hidden="true" />
      匯入圖片
    </button>
    <dialog ref={dialog} className="picker max-h-[90dvh] overflow-y-auto" aria-label="匯入圖片">
      <h2 className="mb-3 font-bold">匯入圖片</h2>
      <label className="block text-sm">選擇圖片
        <input type="file" accept=".jpg,.jpeg,.png,.webp" className="mt-1 block w-full" onChange={selectFile}/>
      </label>
      {error && <p role="alert" className="mt-2 text-rose-300">{error}</p>}
      {file && !image && !error && <p role="status" className="mt-2 text-sm">正在讀取圖片…</p>}
      {image && <>
        <p className="my-3 text-sm text-slate-300">拖曳方框或調整滑桿選取範圍。</p>
        <div className="checkerboard relative mx-auto touch-none overflow-hidden rounded"
          style={{ aspectRatio: width / height, width: '100%', maxWidth: Math.min(320, 240 * width / height) }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            moveCrop(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) moveCrop(event)
          }}>
          <img src={image.src} alt="裁切原圖" draggable={false} className="pointer-events-none h-full w-full"/>
          <div className="pointer-events-none absolute border-2 border-white shadow-[0_0_0_999px_#0008]"
            style={{ left: left / width * 100 + '%', top: top / height * 100 + '%',
              width: side / width * 100 + '%', height: side / height * 100 + '%' }}/>
        </div>
        <div className="mt-3 grid gap-2 text-sm">
          <label className="flex justify-between gap-2">放大圖片<input type="range" min="1" max="5" step="0.05" value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}/></label>
          {width > side && <label className="flex justify-between gap-2">水平位置<input type="range" min="0" max="1" step="0.01" value={position.x}
            onChange={(event) => setPosition({ ...position, x: Number(event.target.value) })}/></label>}
          {height > side && <label className="flex justify-between gap-2">垂直位置<input type="range" min="0" max="1" step="0.01" value={position.y}
            onChange={(event) => setPosition({ ...position, y: Number(event.target.value) })}/></label>}
          <label>色彩模式<select className="secondary ml-2" value={retro ? 'retro' : 'original'}
            onChange={(event) => setRetro(event.target.value === 'retro')}>
            <option value="original">保留原圖色彩</option>
            <option value="retro">套用 32 色復古色盤</option>
          </select></label>
          {pixels ? <div className="flex items-center gap-3">
            <div className="checkerboard"><PixelPreview pixels={pixels} size={64}/></div>
            <span>32×32 預覽</span>
          </div> : <p role="alert" className="text-rose-300">無法轉換這張圖片。</p>}
        </div>
      </>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="secondary" onClick={() => dialog.current.close()}>取消</button>
        <button type="button" className="primary" disabled={!pixels} onClick={() => {
          onApply(pixels)
          dialog.current.close()
        }}>套用到畫布</button>
      </div>
    </dialog>
  </>
}
