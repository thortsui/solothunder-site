# Solo Thunder 個人首頁

## 🎮 立即遊玩

### 👉 **[https://solothunder.com/](https://solothunder.com/)** 👈

電腦或手機的瀏覽器打開就能看。

solothunder.com 的首頁，分頁有 Games／3D／Maker。網站放在 Cloudflare，每支遊戲在 `solothunder.com/<倉庫>/`；原本的 GitHub Pages 連結也還能玩。

- 預覽：用瀏覽器打開 `網站/index.html`
- 加遊戲、改名稱、放封面：只改 `網站/js/games.js`
- 首頁只放「已經發過影片」的遊戲；測試中的放在 `待上架/`（不會發布到首頁），發片後再搬過去
- 輪播順序：最近發片的 3 支，接著是影片觀看加按讚最高的 2 支，重複的只放一次
- 改社群連結：`網站/js/social.js`
- 上線方式：推上 `main`，Cloudflare 內建的自動部署（Workers Builds）就會更新網站，約 1～2 分鐘，不用 Claude 也不用下指令
- 遊戲更新：遊戲倉庫推送或合併時，GitHub 會通知 Cloudflare，自動同步到 `solothunder.com/<倉庫>/`。新倉庫公開並開好 GitHub Pages 後，執行一次 `node 同步/connect.mjs` 接上通知
- 只有 `網站/js/games.js` 列出的遊戲會發布；沒列的在官網打不開（404），原本的 GitHub 連結不受影響
- 備用的同步：`gh workflow run sync.yml -R thortsui/solothunder-site`
- 封面一律用該遊戲「加入主畫面的圖示」圖案製作；`待上架/covers/` 裡的舊封面還是遊戲截圖，上架時要重做
- 加入主畫面：同步時會把每支遊戲 manifest 的 `id` 改成 `/<倉庫>/`，手機才會當成不同的 App（只改發布的那份）
- 備援：GitHub Pages 的 `gh-pages` 還留著首頁的一份（只有首頁；切回去時，搬過來的遊戲要改連 `thortsui.github.io`）。Cloudflare 出問題時，把 DNS 那 5 筆改回 DNS only（灰雲）就會切回去；要更新備援：`git push -f origin $(git subtree split --prefix 網站 main):gh-pages`
- 設計稿和選版截圖只留在電腦，沒有上傳

## 修改紀錄（由 Claude 協助修改）

- 2026-12-29：依使用者五關選擇合成首頁（熔岩裂石、大舞台、斷角石板分頁、金色電弧封面框、閃電劈開換封面、石牆劈開進站、頂部雷帶）。封面和名稱先留空格。尚未上線，沒有線上連結可確認。
- 2026-12-29：全站石頭紋理縮小變細；拿掉沒選的兩種閃電；連按換封面不會連續閃。首次載入約 370KB。尚未上線。
- 2026-12-29：頂列右邊加上 YouTube、Instagram、Threads 圖示（網址在 `網站/js/social.js`）。尚未上線。
- 2026-12-29：全站石頭換成「碎裂玄武岩＋黑曜石」，格子牆背景加上慢慢流動的石縫金光；分類按鈕改成選中拋光黃金、未選黑曜石。首次載入約 514KB。尚未上線。
- 2026-12-29：正式上線到 solothunder.com（GitHub Pages＋Cloudflare DNS，強制 HTTPS）。已確認 https://solothunder.com/ 能開，http 和 www 會自動轉過去；原本的遊戲抽查冰淇淋店、象棋都能開。遊戲格還是空格。
- 2026-12-29：放上 11 支遊戲的封面、名稱、分類（動作、多人連線、鏡頭體感、棋類學習）和搜尋別名，輪播放前 5 支，新增「單腳跳過街」；分享預覽圖換成新石材。11 個遊戲連結都確認能開。首次載入約 1.1MB。
- 2026-12-29：新增 `同步/` 和 `.github/workflows/sync.yml`，準備改放 Cloudflare：公開而且有開 GitHub Pages 的倉庫更新後會自動同步到 `solothunder.com/<倉庫>/`；已發過影片的四支列在 `同步/stay-on-github.json`，留在原網址。本機測過，還沒啟用（等 Cloudflare 金鑰）。
- 2026-12-29：正式改由 Cloudflare 提供（DNS 改成橘雲、開啟自動轉 https），啟用自動同步。7 支還沒發影片的遊戲改連 `solothunder.com/<倉庫>/`，都確認能開，內容和原網址相同；四支發過影片的留在原網址。
- 2026-12-29：其餘 4 支（手出法隨、上課摸魚、移動聖誕樹、黏土冰淇淋店）也放到 `solothunder.com/<倉庫>/`，舊的 GitHub 連結保留。修正多支遊戲放在同一網域時，手機會當成同一個 App 的問題。11 個新網址都確認能開。
- 2026-12-29：首頁只留發過影片的 4 支（黏土冰淇淋店、移動聖誕樹、上課摸魚、手出法隨），其餘 7 支移到 `待上架/`；輪播改成最新 3 支加熱門 2 支（去掉重複後是 4 支），補上移動聖誕樹的輪播圖，重做分享預覽圖。4 個連結都確認能開。
- 2026-12-29：自動同步改用 Cloudflare 內建功能，11 個遊戲倉庫都接上推送通知；4 支遊戲的封面、輪播圖和分享圖改用主畫面圖示的圖案；沒發過影片的 7 支從官網移除，直接打網址也打不開（GitHub 連結還在）。首頁和 4 支遊戲的連結上線後確認能開。
