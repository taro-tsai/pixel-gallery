import { useState } from 'react'
import PixelPreview from './PixelPreview'
import redGift from '../assets/gift-red.png'
import blueGift from '../assets/gift-blue.png'
import greenGift from '../assets/gift-green.png'
import {
  DEFAULT_TREE_COLORS, loadTreeColors, loadTreeStar, readChristmasPreference, saveChristmasPreference,
} from '../utils/christmasPreferences'

const tiers = [
  { y: 73, x: [30, 50, 70] },
  { y: 54, x: [34, 50, 66] },
  { y: 35, x: [41, 59] },
]
const slots = tiers.flatMap(({ x, y }) => x.map(left => ({ left, top: y })))
const wraps = [redGift, blueGift, greenGift]

export function TreeTopper({ pixels }) {
  return pixels
    ? <PixelPreview pixels={pixels} size="100%" className="tree-topper-art" />
    : <span className="tree-default-star" aria-hidden="true" />
}

export function TreeShape({ colors, starPixels, children }) {
  const customLeaves = colors.leaves !== DEFAULT_TREE_COLORS.leaves
  const style = {
    '--tree-trunk': colors.trunk,
    ...(customLeaves && {
      '--tree-leaves': colors.leaves,
      '--tree-bottom': 'color-mix(in srgb, var(--tree-leaves) 78%, #0a1725)',
      '--tree-top': 'color-mix(in srgb, var(--tree-leaves) 86%, white)',
    }),
  }
  return (
    <div className="christmas-tree" style={style}>
      <div className="tree-trunk" aria-hidden="true" />
      <div className="tree-tier tree-bottom" aria-hidden="true" />
      <div className="tree-tier tree-middle" aria-hidden="true" />
      <div className="tree-tier tree-top" aria-hidden="true" />
      <div className="tree-topper"><TreeTopper pixels={starPixels} /></div>
      {children}
    </div>
  )
}

export default function ChristmasTree({ items, ownerId, showGiftBoxes = false, onRemove, onVisitAuthor }) {
  const key = 'opened:' + ownerId
  const [opened, setOpened] = useState(() => {
    const saved = readChristmasPreference(key, [])
    return Array.isArray(saved) ? saved : []
  })
  const [selectedId, setSelectedId] = useState(null)
  const [storageError, setStorageError] = useState(false)
  const star = loadTreeStar(ownerId)
  const colors = loadTreeColors(ownerId)
  const gifts = items.slice(0, slots.length)
  const selected = gifts.find(item => item.id === selectedId)

  function selectGift(item) {
    if (showGiftBoxes && !opened.includes(item.id)) {
      const saved = readChristmasPreference(key, [])
      const next = [...new Set([...opened, ...(Array.isArray(saved) ? saved : []), item.id])]
      setStorageError(!saveChristmasPreference(key, next))
      setOpened(next)
    }
    setSelectedId(item.id)
  }

  return (
    <section className="christmas-gallery" aria-label="聖誕樹">
      <TreeShape colors={colors} starPixels={star.custom ? star.pixels : null}>
        {gifts.map((item, index) => {
          const isOpen = !showGiftBoxes || opened.includes(item.id)
          const { left, top } = slots[index]
          return (
            <button
              key={item.id}
              type="button"
              className={isOpen ? 'tree-present' : 'tree-present tree-present-wrapped'}
              aria-expanded={selectedId === item.id}
              aria-label={isOpen ? `查看作品「${item.title}」` : `拆開第 ${index + 1} 份禮物`}
              onClick={() => selectGift(item)}
              style={{ left: left + '%', top: top + '%' }}
            >
              {isOpen ? <PixelPreview pixels={item.pixels} size="100%" className="tree-topper-art" />
                : <img className="tree-present-box pixelated" src={wraps[index % wraps.length]} alt="" />}
            </button>
          )
        })}
      </TreeShape>
      {selected && <section className="tree-art-details" aria-live="polite">
        <PixelPreview pixels={selected.pixels} size={96} />
        <div className="min-w-0 break-words">
          <h2 className="font-bold">{selected.title}</h2>
          {selected.author && <button type="button" className="underline text-sky-200"
            disabled={!onVisitAuthor} onClick={() => onVisitAuthor(selected.author.gallery_slug)}>
            {selected.author.display_name}
          </button>}
          {selected.message && <p className="text-slate-200">{selected.message}</p>}
          {onRemove && <button type="button" className="mt-1 text-sm text-rose-200 underline"
            onClick={() => onRemove(selected.id)}>從畫廊移除</button>}
        </div>
        <button type="button" className="secondary ml-auto self-start" onClick={() => setSelectedId(null)}>關閉作品</button>
      </section>}
      {storageError && <p role="status" className="tree-storage-error">瀏覽器無法記住拆封狀態。</p>}
    </section>
  )
}
