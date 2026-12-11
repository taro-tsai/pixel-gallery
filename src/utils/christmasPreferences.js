import { TOTAL_PIXELS } from '../constants/palette'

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
