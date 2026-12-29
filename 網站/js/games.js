/* 遊戲資料都在這裡改，存檔後網頁就會更新。

   name      名稱。空著時畫面顯示空格
   url       點下去要開的網址
   cover     格子牆封面（4:3，建議寬 640），例如 ART+'chess.webp'（圖上不要有名稱，網頁會自己疊字）
   wide      輪播用橫圖（建議 1920x900）；空著就用 cover
   tall      輪播用直圖，手機直拿時用（建議 900x1100）；空著就用 wide
   category  分類代號，對應下面 CATEGORIES 的 id；可以寫多個：['action','party']
   keywords  搜尋別名，用空白隔開
   carousel  true＝放進最上面的輪播（取前 5 個）

   只放「已經發過影片」的遊戲；還在測試的放在 待上架/games.js，發片後再搬過來。
   輪播順序：最近發片的 3 支，接著是影片觀看加按讚最高的 2 支；重複的只放一次。
   （2026-12-29 排名：冰淇淋店、上課摸魚、移動聖誕樹、手出法隨）

   有網址，而且名稱或封面至少填一個，那一格才可以點。 */
window.CATEGORIES=[
  {id:'all',name:'全部'},
  {id:'action',name:'動作'},
  {id:'party',name:'多人連線'},
  {id:'camera',name:'鏡頭體感'},     // 用手機或電腦鏡頭玩
];

// 每支遊戲都是 solothunder.com/<倉庫名>/，會自動同步；沒列在這裡的遊戲不會發布
const HERE='https://solothunder.com/',ART='assets/covers/';
window.GAMES=[
  {name:'黏土冰淇淋店',url:HERE+'Ice-cream-game/',
   cover:ART+'ice-cream.webp',wide:ART+'ice-cream-wide.webp',tall:ART+'ice-cream-tall.webp',
   category:['party'],carousel:true,
   keywords:'冰淇淋店 冰淇淋 黏土 刨冰 霜淇淋 開店 ice cream clay shop'},
  {name:'移動聖誕樹',url:HERE+'Chistmax-tree-dash/',
   cover:ART+'christmas-tree.webp',wide:ART+'christmas-tree-wide.webp',tall:ART+'christmas-tree-tall.webp',
   category:['action'],carousel:true,
   keywords:'聖誕節 耶誕樹 聖誕老人 christmas chistmax christmax xmas tree dash'},
  {name:'上課摸魚',url:HERE+'Teacher-fight-game/',
   cover:ART+'teacher-fight.webp',wide:ART+'teacher-fight-wide.webp',tall:ART+'teacher-fight-tall.webp',
   category:['action'],carousel:true,
   keywords:'老師 教室 學校 打老師 摸魚 teacher fight game school'},
  {name:'手出法隨',url:HERE+'Hand-have-sword/',
   cover:ART+'magic-hands.webp',wide:ART+'magic-hands-wide.webp',tall:ART+'magic-hands-tall.webp',
   category:['camera','action','party'],carousel:true,
   keywords:'符文劍 魔法 手勢 結印 光劍 森林 hand have sword rune sword magic MR AR VR'},
];

window.isLive=g=>!!(g.url&&(g.name||g.cover));
