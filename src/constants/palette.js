export const GRID_SIZE = 32
export const TOTAL_PIXELS = GRID_SIZE * GRID_SIZE

/**
 * 32 色固定復古像素色盤（涵蓋黑白灰階、大地色、紅橙黃、綠、藍紫與膚色）
 */
export const RETRO_PALETTE_32 = [
  '#0f172a', '#334155', '#64748b', '#94a3b8', '#cbd5e1', '#f8fafc', '#451a03', '#78350f',
  '#b45309', '#d97706', '#f59e0b', '#fde047', '#fef08a', '#fed7aa', '#fca5a5', '#ef4444',
  '#b91c1c', '#9d174d', '#ec4899', '#f472b6', '#c084fc', '#7e22ce', '#312e81', '#2563eb',
  '#38bdf8', '#7dd3fc', '#0d9488', '#10b981', '#4ade80', '#15803d', '#14532d', '#84cc16',
]

export function createEmptyPixels() {
  return Array(TOTAL_PIXELS).fill(null)
}

export function pixelSide(pixels) {
  return pixels?.length === 256 ? 16 : GRID_SIZE
}

export function editorPixels(pixels) {
  if (pixels?.length === TOTAL_PIXELS) return pixels
  if (pixels?.length !== 256) return createEmptyPixels()
  return Array.from({ length: TOTAL_PIXELS }, (_, index) => {
    const x = Math.floor((index % GRID_SIZE) / 2)
    const y = Math.floor(index / GRID_SIZE / 2)
    return pixels[y * 16 + x]
  })
}
