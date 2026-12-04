import { useEffect, useRef } from 'react'
import { GRID_SIZE } from '../constants/palette'

/**
 * 無損顯示 16x16 像素陣列的 Canvas 元件
 */
export default function PixelPreview({ pixels, size = 128, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE)
    ctx.imageSmoothingEnabled = false

    if (!Array.isArray(pixels)) return
    for (let i = 0; i < pixels.length; i++) {
      const color = pixels[i]
      if (!color) continue
      const x = i % GRID_SIZE
      const y = Math.floor(i / GRID_SIZE)
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }
  }, [pixels])

  return (
    <canvas
      ref={canvasRef}
      width={GRID_SIZE}
      height={GRID_SIZE}
      style={{ width: size, height: size }}
      className={`pixelated block ${className}`}
    />
  )
}
