# Café Note｜不限時咖啡廳地圖

新版多頁網站（HTML、CSS、images、js 分類），使用 React JSX、Vite、Tailwind CSS、Leaflet、Firebase Firestore。

## 本機啟動

使用 Node.js 24 與 Bun：`bun install --frozen-lockfile`、`bun run dev`。

## GitHub Pages

保留 `.github/workflows/deploy.yml`，Settings → Pages → Source 選 GitHub Actions。將新版根目錄檔案上傳 main 分支即可自動部署。舊版 src 與 public 資料夾可移除（新版不使用）；不需刪除 repository 或現有 workflow。

Vite 會建置五個 HTML 頁面，並複製 images 資料夾到 dist。JS 中的圖片路徑使用 BASE_URL，以適配 GitHub Pages 子路徑。

## Firebase

保留原 Firebase 設定。移除訪客自動硬刪除舊資料的流程，仍保留原本隱藏舊資料的篩選。firestore.rules 須由有權限者另行發布，GitHub Pages 不會更新 Firebase 規則；匿名寫入及按讚仍有濫用風險。

## 驗收

檢查首頁、地圖、準備清單、資訊連結、社群、手機版與重新整理。此版已檢查本機引用路徑，但尚未實際建置或測試遠端資料庫。
