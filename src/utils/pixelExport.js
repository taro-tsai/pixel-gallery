import { pixelSide } from '../constants/palette'

/**
 * 將 像素陣列無損放大匯出為 PNG 檔案
 */
export function pixelPng(pixels, scale = 1) {
  const side = pixelSide(pixels)
  const canvas = document.createElement('canvas')
  canvas.width = side * scale
  canvas.height = side * scale
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  for (let i = 0; i < pixels.length; i++) {
    const color = pixels[i]
    if (!color) continue
    const x = (i % side) * scale
    const y = Math.floor(i / side) * scale
    ctx.fillStyle = color
    ctx.fillRect(x, y, scale, scale)
  }

  return canvas.toDataURL('image/png')
}

export function exportPixelsToPng(pixels, title = 'pixel-art', scale = 16) {
  const safeName = (title || 'pixel-art').replace(/[\\/:*?"<>|]/g, '_').trim() || 'pixel-art'
  const link = document.createElement('a')
  link.download = `${safeName}.png`
  link.href = pixelPng(pixels, scale)
  link.click()
}

/**
 * 油漆桶連通同色填滿演算法 (BFS)
 */
export function floodFill(pixels, startIndex, replacementColor) {
  const side = pixelSide(pixels)
  const targetColor = pixels[startIndex]
  if (targetColor === replacementColor) return pixels

  const next = [...pixels]
  const queue = [startIndex]
  const visited = new Set([startIndex])

  while (queue.length > 0) {
    const idx = queue.shift()
    next[idx] = replacementColor

    const x = idx % side
    const y = Math.floor(idx / side)

    const neighbors = []
    if (x > 0) neighbors.push(idx - 1)
    if (x < side - 1) neighbors.push(idx + 1)
    if (y > 0) neighbors.push(idx - side)
    if (y < side - 1) neighbors.push(idx + side)

    for (const nIdx of neighbors) {
      if (!visited.has(nIdx) && next[nIdx] === targetColor) {
        visited.add(nIdx)
        queue.push(nIdx)
      }
    }
  }

  return next
}
