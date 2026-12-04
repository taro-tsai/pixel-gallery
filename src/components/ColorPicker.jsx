import { useRef, useState } from 'react'

function fromHex(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16) / 255)
  const v = Math.max(r, g, b)
  const d = v - Math.min(r, g, b)
  let sector = 0
  if (d && v === r) sector = (g - b) / d
  else if (d && v === g) sector = 2 + (b - r) / d
  else if (d) sector = 4 + (r - g) / d
  return { h: (sector * 60 + 360) % 360, s: v ? d / v : 0, v }
}

function toHex({ h, s, v }) {
  const channel = n => {
    const k = (n + h / 60) % 6
    const value = v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))
    return Math.round(value * 255).toString(16).padStart(2, '0')
  }
  return '#' + [5, 3, 1].map(channel).join('')
}

const clamp = value => Math.min(1, Math.max(0, value))

export default function ColorPicker({ color, onApply }) {
  const dialog = useRef(null)
  const [hsv, setHsv] = useState(() => fromHex(color))
  const change = patch => setHsv(previous => ({ ...previous, ...patch }))
  function pick(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    change({ h: 360 * clamp((event.clientX - rect.left) / rect.width),
      s: 1 - clamp((event.clientY - rect.top) / rect.height) })
  }
  return <>
    <button className="secondary mt-3 w-full" onClick={() => {
      setHsv(fromHex(color))
      dialog.current.showModal()
    }}>自選顏色</button>
    <dialog ref={dialog} className="picker" aria-label="自選顏色">
      <h2 className="mb-4 font-bold">自選顏色</h2>
      <div className="flex gap-3">
        <button type="button" className="spectrum" aria-label="色相與飽和度，方向鍵調整"
          style={{ backgroundColor: 'black' }}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pick(e) }}
          onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e) }}
          onKeyDown={e => {
            const delta = { ArrowLeft: [-3,0], ArrowRight: [3,0], ArrowUp: [0,.02], ArrowDown: [0,-.02] }[e.key]
            if (delta) { e.preventDefault(); change({ h: (hsv.h + delta[0] + 360) % 360, s: clamp(hsv.s + delta[1]) }) }
          }}>
          <span className="spectrum-colors" style={{ opacity: hsv.v }} />
          <span className="pick-point" style={{ left: hsv.h / 3.6 + '%', top: (1-hsv.s)*100 + '%' }} />
        </button>
        <input type="range" className="brightness" aria-label="明暗" min="0" max="100"
          style={{ background: 'linear-gradient(to top,black,' + toHex({ ...hsv, v:1 }) + ')' }}
          value={Math.round(hsv.v*100)} onChange={e => change({ v: Number(e.target.value)/100 })}/>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span aria-label="目前選色預覽" className="mr-auto h-9 w-14 rounded border border-white/30" style={{ background: toHex(hsv) }}/>
        <button className="secondary" onClick={() => dialog.current.close()}>取消</button>
        <button className="primary" onClick={() => { onApply(toHex(hsv)); dialog.current.close() }}>套用</button>
      </div>
    </dialog>
  </>
}
