# 像素畫廊 — 系統架構說明

## 1. 技術棧
- **前端**：React 18 + Vite 6 + Tailwind CSS v4 + Lucide React
- **後端與驗證**：Supabase（PostgreSQL + Auth Google OAuth + Row Level Security）
- **部署**：純靜態檔案（相容 GitHub Pages，使用 Hash 路由 `#/`）

## 2. 資料流向

```
[ React 像素畫室 ] ──▶ [ Supabase artworks (本人私密畫稿背包) ]
                              │
                              │ (造訪他人畫廊時挑選送出)
                              ▼
[ 他人畫廊牆面 ] ◀── [ Supabase wall_items (公開展示，owner ≠ author) ]
```

## 3. 資料表設計
1. **`profiles`**：對應 `auth.users`，存放 `display_name`、`avatar_url`、`gallery_slug`。
2. **`artworks`**：使用者私密畫稿，`pixels` 儲存長度 256 的 JSON 陣列（十六進位色碼或 `null`）。僅作者本人可讀寫刪。
3. **`wall_items`**：掛在畫廊牆上的作品快照（複製 `title`、`pixels`、附帶 `message`）。資料庫層級以 `CHECK (gallery_owner_id <> author_id)` 限制不可自畫自掛；任何人可讀，僅本人可掛到他人牆上，僅畫廊主人可移除。
