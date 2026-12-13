import { TOTAL_PIXELS } from '../constants/palette'

export const DEFAULT_TREE_COLORS = { leaves: '#2b9153', trunk: '#a76543' }
const hexColor = /^#[0-9a-f]{6}$/i

export function loadTreeColors(ownerId) {
  const saved = readChristmasPreference('colors:' + ownerId, {})
  return {
    leaves: typeof saved?.leaves === 'string' && hexColor.test(saved?.leaves) ? saved.leaves.toLowerCase() : DEFAULT_TREE_COLORS.leaves,
    trunk: typeof saved?.trunk === 'string' && hexColor.test(saved?.trunk) ? saved.trunk.toLowerCase() : DEFAULT_TREE_COLORS.trunk,
  }
}

export function readChristmasPreference(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('pixel-gallery-christmas:' + key)) ?? fallback
  } catch {
    return fallback
  }
}

export function saveChristmasPreference(key, value) {
  try {
    localStorage.setItem('pixel-gallery-christmas:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadTreeStar(ownerId) {
  const saved = readChristmasPreference('star:' + ownerId, {})
  const pixels = Array.isArray(saved?.pixels) && saved.pixels.length === TOTAL_PIXELS
    ? saved.pixels : null
  return { custom: Boolean(pixels && saved.custom), pixels }
}
