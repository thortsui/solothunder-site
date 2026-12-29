# Solo Thunder 個人首頁

## 🎮 立即遊玩

### 👉 **[https://solothunder.com/](https://solothunder.com/)** 👈

電腦或手機的瀏覽器打開就能看。

solothunder.com 的首頁，分頁有 Games／3D／Maker。點遊戲會開原本的 GitHub Pages 遊戲頁。

- 預覽：用瀏覽器打開 `網站/index.html`
- 加遊戲、改名稱、放封面：只改 `網站/js/games.js`
- 改社群連結：`網站/js/social.js`
- 上線方式：`main` 放全部原始檔，`gh-pages` 只放 `網站/` 的內容，GitHub Pages 讀 `gh-pages`。更新時執行 `git push origin main`，再執行 `git push -f origin $(git subtree split --prefix 網站 main):gh-pages`（`gh-pages` 是自動產生的，不要直接改）
- 設計稿和選版截圖只留在電腦，沒有上傳

## 修改紀錄（由 Claude 協助修改）

- 2026-12-29：依使用者五關選擇合成首頁（熔岩裂石、大舞台、斷角石板分頁、金色電弧封面框、閃電劈開換封面、石牆劈開進站、頂部雷帶）。封面和名稱先留空格。尚未上線，沒有線上連結可確認。
- 2026-12-29：全站石頭紋理縮小變細；拿掉沒選的兩種閃電；連按換封面不會連續閃。首次載入約 370KB。尚未上線。
- 2026-12-29：頂列右邊加上 YouTube、Instagram、Threads 圖示（網址在 `網站/js/social.js`）。尚未上線。
- 2026-12-29：全站石頭換成「碎裂玄武岩＋黑曜石」，格子牆背景加上慢慢流動的石縫金光；分類按鈕改成選中拋光黃金、未選黑曜石。首次載入約 514KB。尚未上線。
- 2026-12-29：正式上線到 solothunder.com（GitHub Pages＋Cloudflare DNS，強制 HTTPS）。已確認 https://solothunder.com/ 能開，http 和 www 會自動轉過去；原本的遊戲抽查冰淇淋店、象棋都能開。遊戲格還是空格。
- 2026-12-29：放上 11 支遊戲的封面、名稱、分類（動作、多人連線、鏡頭體感、棋類學習）和搜尋別名，輪播放前 5 支，新增「單腳跳過街」；分享預覽圖換成新石材。11 個遊戲連結都確認能開。首次載入約 1.1MB。
- 2026-12-29：新增 `同步/` 和 `.github/workflows/sync.yml`，準備改放 Cloudflare：公開而且有開 GitHub Pages 的倉庫更新後會自動同步到 `solothunder.com/<倉庫>/`；已發過影片的四支列在 `同步/stay-on-github.json`，留在原網址。本機測過，還沒啟用（等 Cloudflare 金鑰）。
