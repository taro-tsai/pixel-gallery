import { GRID_SIZE } from '../constants/palette'

/**
 * 將 16x16 像素陣列無損放大匯出為 PNG 檔案
 */
export function exportPixelsToPng(pixels, title = 'pixel-art', scale = 16) {
  const canvas = document.createElement('canvas')
  canvas.width = GRID_SIZE * scale
  canvas.height = GRID_SIZE * scale
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  for (let i = 0; i < pixels.length; i++) {
    const color = pixels[i]
    if (!color) continue
    const x = (i % GRID_SIZE) * scale
    const y = Math.floor(i / GRID_SIZE) * scale
    ctx.fillStyle = color
    ctx.fillRect(x, y, scale, scale)
  }

  const safeName = (title || 'pixel-art').replace(/[\\/:*?"<>|]/g, '_').trim() || 'pixel-art'
  const link = document.createElement('a')
  link.download = `${safeName}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

/**
 * 油漆桶連通同色填滿演算法 (BFS)
 */
export function floodFill(pixels, startIndex, replacementColor) {
  const targetColor = pixels[startIndex]
  if (targetColor === replacementColor) return pixels

  const next = [...pixels]
  const queue = [startIndex]
  const visited = new Set([startIndex])

  while (queue.length > 0) {
    const idx = queue.shift()
    next[idx] = replacementColor

    const x = idx % GRID_SIZE
    const y = Math.floor(idx / GRID_SIZE)

    const neighbors = []
    if (x > 0) neighbors.push(idx - 1)
    if (x < GRID_SIZE - 1) neighbors.push(idx + 1)
    if (y > 0) neighbors.push(idx - GRID_SIZE)
    if (y < GRID_SIZE - 1) neighbors.push(idx + GRID_SIZE)

    for (const nIdx of neighbors) {
      if (!visited.has(nIdx) && next[nIdx] === targetColor) {
        visited.add(nIdx)
        queue.push(nIdx)
      }
    }
  }

  return next
}
