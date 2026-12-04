# 像素畫廊 — 工作邏輯

16×16 像素點陣繪圖與跨畫廊交換平台。
目標：讓使用者透過 Google 帳號登入，在 16×16 像素畫布搭配 32 色復古色盤創作，並透過「專屬畫廊連結」將作品掛到別人的畫廊牆上進行互動交換。
溝通與說明一律使用繁體中文（台灣習慣用語）。

## 核心原則

0. **需求討論與前置對齊機制**：當使用者提出任何想法、意見或修改需求時，**切勿直接動手實作或修改程式碼**。必須先闡述理解、對齊雙方想法，並在事前清楚說明需要使用者提供的資料、授權或前置準備，確認無誤後方可執行。
1. **強制交換規則**：使用者畫出的作品僅存於個人私密「畫稿背包」（`artworks`），**不可掛在自己的畫廊牆上**；自己的畫廊牆（`wall_items`）只展示別人掛過來的作品，藉此鼓勵分享連結與互相交換。
2. **雙層權限防護（Database + RLS）**：
   - 前端僅使用 Supabase `publishable/anon key`，所有資料讀寫皆受 Supabase Row Level Security (RLS) 保護。
   - 資料庫層級強制檢查 `gallery_owner_id <> author_id`，確保本人無法對自己畫廊掛畫。
   - 畫廊主人擁有移除自己牆面上任何掛畫的完整管理權限。
3. **無損像素渲染**：所有像素預覽、畫布與 PNG 匯出皆關閉抗鋸齒（`image-rendering: pixelated` / `imageSmoothingEnabled = false`），確保 16×16 點陣邊緣銳利。
4. **GitHub Pages 相容路由**：採用 Hash 路由（`#/...`），確保部署至靜態網站（如 GitHub Pages）時重新整理不會出現 404。

## 目錄說明

| 路徑 | 內容 | 可否手動修改 |
|---|---|---|
| `GEMINI.md` / `CLAUDE.md` | 本專案核心工作邏輯與規範文檔 | 可 |
| `README.md` | 專案簡介、目錄說明與快速啟動指南 | 可 |
| `docs/requirements.md` | 需求規格與核心互動規則 | 可 |
| `docs/architecture.md` | 系統架構、Supabase 資料表與 RLS 設計 | 可 |
| `supabase/schema.sql` | Supabase 資料庫建表、Trigger 與 RLS 腳本 | 可 |
| `src/constants/palette.js` | 32 色固定復古色盤與畫布常數（16×16） | 可 |
| `src/services/supabase.js` | Supabase 連線初始化與環境變數檢查 | 可 |
| `src/components/` | 像素畫布、調色盤、畫廊牆、掛畫選擇彈窗等元件 | 可 |
| `啟動.bat` | Windows 一鍵啟動本地開發伺服器捷徑 | 否 |

## 操作流程

```bash
# 1. 安裝依賴
npm install

# 2. 本地開發與熱重載
npm run dev

# 3. 正式環境編譯打包（產出至 dist/）
npm run build
```
