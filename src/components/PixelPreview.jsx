import { useEffect, useRef } from 'react'
import { pixelSide } from '../constants/palette'

/**
 * 無損顯示  像素陣列的 Canvas 元件
 */
export default function PixelPreview({ pixels, size = 128, className = '' }) {
  const side = pixelSide(pixels)
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, side, side)
    ctx.imageSmoothingEnabled = false

    if (!Array.isArray(pixels)) return
    for (let i = 0; i < pixels.length; i++) {
      const color = pixels[i]
      if (!color) continue
      const x = i % side
      const y = Math.floor(i / side)
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }
  }, [pixels, side])

  return (
    <canvas
      ref={canvasRef}
      width={side}
      height={side}
      style={{ width: size, height: size }}
      className={`pixelated block ${className}`}
    />
  )
}
