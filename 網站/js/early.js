/* 搶先體驗：還沒完成、還沒發過影片的遊戲。首頁最下面「優先體驗」輸入密碼後才看得到。
   密碼寫在網頁裡，懂的人看得到；只是讓人知道這裡不是給一般玩家進的，不要拿來保護真正的祕密。

   加遊戲：照下面的格式加一段，封面放 網站/assets/early/（沒有封面就不寫 cover）。只放公開、而且連結打得開的。
   發片後：把那一段剪到 games.js（不要兩邊都留），然後
     1. 網址的 GIT 改成 HERE（不改就不會發布到官網）
     2. 封面用主畫面圖示的圖案重做，放 網站/assets/covers/，assets/early/ 的舊圖刪掉
     3. 補上 category、carousel 和介紹頁的欄位（說明在 games.js 開頭）

   這個檔案不要用 HERE，也不要搬進 games.js：同步程式會把 games.js 裡 HERE 開頭的都當成已經發布。 */
(()=>{
const GIT='https://thortsui.github.io/',ART='assets/early/';
window.EARLY_CODE='000';
window.EARLY_CATEGORY={id:'early',name:'搶先體驗'};
window.EARLY=[
  {name:'萬物皆魔杖',url:GIT+'Every-Thing-Is-Magic-Wand/',
   cover:ART+'magic-wand.webp',wide:ART+'magic-wand-wide.webp',tall:ART+'magic-wand-tall.webp',
   keywords:'魔杖 魔法 咒語 every thing everything is magic wand spell'},
  {name:'羊年年獸大戰',url:GIT+'Sheep-New-Year-game/',
   cover:ART+'sheep-new-year.webp',wide:ART+'sheep-new-year-wide.webp',tall:ART+'sheep-new-year-tall.webp',
   festival:'lunar-new-year', // 搬到 games.js 後，農曆新年前後 7 天會自動排到最前面
   keywords:'年獸 羊年 過年 新年 鞭炮 沖天炮 sheep new year game nian'},
  {name:'單腳跳過街',url:GIT+'One-foot-hup/',
   cover:ART+'one-foot-hop.webp',
   keywords:'單腳跳 過馬路 過街 one foot hup hop'},
  {name:'鑽木取火',url:GIT+'Hand-made-fire-game/',
   cover:ART+'hand-made-fire.webp',
   keywords:'生火 搓手 木頭 hand made fire game handmade'},
  {name:'單字魂',url:GIT+'words-memorized-game/',
   cover:ART+'word-soul.webp',
   keywords:'背單字 英文 單字 魂系 word soul words memorized game vocabulary english'},
  {name:'對坐象棋',url:GIT+'chess/',
   cover:ART+'chess.webp',
   keywords:'象棋 暗棋 西洋棋 五子棋 圍棋 下棋 chinese chess xiangqi gomoku go'},
  {name:'Phone Gun Fight',url:GIT+'Mobile-shooting-game/',
   cover:ART+'phone-gun-fight.webp',
   keywords:'手機槍戰 AR槍戰 射擊 打槍 mobile moblie shooting game phonegunfight'},
].map(g=>({...g,early:true,category:'early'}));
})();
