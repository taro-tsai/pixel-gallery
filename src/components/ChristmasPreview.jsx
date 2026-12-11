import { useState } from 'react'
import ChristmasTree from './ChristmasTree'
import TreeStarSettings from './TreeStarSettings'

const samples = [
  ['像素愛心', '#ffaaa4', ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']],
  ['小星星', '#ffe185', ['0001000', '0011100', '1111111', '0111110', '0011100', '0110110']],
  ['小雪花', '#dbf5ff', ['1001001', '0101010', '0011100', '1111111', '0011100', '0101010', '1001001']],
  ['像素小花', '#f5aed9', ['0011100', '0010100', '0111110', '0011100', '0001000', '0101010', '0011100']],
  ['小月亮', '#fff4bd', ['0011100', '0111000', '1110000', '1110000', '1111001', '0111110', '0011100']],
  ['小菱形', '#e2ccff', ['0001000', '0011100', '0111110', '1111111', '0111110', '0011100', '0001000']],
  ['小貓', '#f9dcaa', ['1100011', '1110111', '1111111', '1011101', '1111111', '0111110']],
  ['小屋', '#f5f0db', ['0001000', '0011100', '0111110', '1111111', '0110110', '0110110']],
].map(([title, color, rows], index) => ({
  id: 'sample-' + index,
  title,
  pixels: Array.from({ length: 256 }, (_, cell) => rows[(cell >> 4) - 4]?.[cell % 16 - 4] === '1' ? color : null),
}))

export default function ChristmasPreview() {
  const [showSettings, setShowSettings] = useState(false)
  const [, refresh] = useState(0)
  return (
    <main className="christmas-background min-h-screen p-3">
      <button type="button" className="secondary" aria-expanded={showSettings}
        onClick={() => setShowSettings(open => !open)}>樹頂星星設定</button>
      <ChristmasTree items={samples} ownerId="preview" showGiftBoxes />
      {showSettings && <TreeStarSettings ownerId="preview" onChanged={() => refresh(count => count + 1)} />}
    </main>
  )
}
