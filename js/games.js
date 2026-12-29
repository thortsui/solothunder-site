/* 遊戲資料都在這裡改，存檔後網頁就會更新。

   name      名稱。空著時畫面顯示空格
   url       點下去要開的網址
   cover     格子牆封面（4:3，建議寬 640），例如 ART+'chess.webp'（圖上不要有名稱，網頁會自己疊字）
   wide      輪播用橫圖（建議 1920x900）；空著就用 cover
   tall      輪播用直圖，手機直拿時用（建議 900x1100）；空著就用 wide
   category  分類代號，對應下面 CATEGORIES 的 id；可以寫多個：['action','party']
   keywords  搜尋別名，用空白隔開
   carousel  true＝放進最上面的輪播（取前 5 個）

   有網址，而且名稱或封面至少填一個，那一格才可以點。 */
window.CATEGORIES=[
  {id:'all',name:'全部'},
  {id:'action',name:'動作'},
  {id:'party',name:'多人連線'},
  {id:'camera',name:'鏡頭體感'},     // 用手機或電腦鏡頭玩
  {id:'brain',name:'棋類學習'},
];

// 發過影片的遊戲留在 GITHUB；其他的用 HERE（會自動同步，名單在 同步/stay-on-github.json）
const GITHUB='https://thortsui.github.io/',HERE='https://solothunder.com/',ART='assets/covers/';
window.GAMES=[
  {name:'黏土冰淇淋店',url:GITHUB+'Ice-cream-game/',
   cover:ART+'ice-cream.webp',wide:ART+'ice-cream-wide.webp',tall:ART+'ice-cream-tall.webp',
   category:['party'],carousel:true,
   keywords:'冰淇淋店 冰淇淋 黏土 刨冰 霜淇淋 開店 ice cream clay shop'},
  {name:'手出法隨',url:GITHUB+'Hand-have-sword/',
   cover:ART+'magic-hands.webp',wide:ART+'magic-hands-wide.webp',tall:ART+'magic-hands-tall.webp',
   category:['camera','action','party'],carousel:true,
   keywords:'符文劍 魔法 手勢 結印 光劍 森林 hand have sword rune sword magic MR AR VR'},
  {name:'萬物皆魔杖',url:HERE+'Every-Thing-Is-Magic-Wand/',
   cover:ART+'magic-wand.webp',wide:ART+'magic-wand-wide.webp',tall:ART+'magic-wand-tall.webp',
   category:['camera'],carousel:true,
   keywords:'魔杖 魔法 咒語 every thing everything is magic wand spell'},
  {name:'上課摸魚',url:GITHUB+'Teacher-fight-game/',
   cover:ART+'teacher-fight.webp',wide:ART+'teacher-fight-wide.webp',tall:ART+'teacher-fight-tall.webp',
   category:['action'],carousel:true,
   keywords:'老師 教室 學校 打老師 摸魚 teacher fight game school'},
  {name:'羊年年獸大戰',url:HERE+'Sheep-New-Year-game/',
   cover:ART+'sheep-new-year.webp',wide:ART+'sheep-new-year-wide.webp',tall:ART+'sheep-new-year-tall.webp',
   category:['action','party'],carousel:true,
   keywords:'年獸 羊年 過年 新年 鞭炮 沖天炮 sheep new year game nian'},
  {name:'單腳跳過街',url:HERE+'One-foot-hup/',
   cover:ART+'one-foot-hop.webp',wide:'',tall:'',
   category:['action','party'],carousel:false,
   keywords:'單腳跳 過馬路 過街 one foot hup hop'},
  {name:'鑽木取火',url:HERE+'Hand-made-fire-game/',
   cover:ART+'hand-made-fire.webp',wide:'',tall:'',
   category:['camera'],carousel:false,
   keywords:'生火 搓手 木頭 hand made fire game handmade'},
  {name:'移動聖誕樹',url:GITHUB+'Chistmax-tree-dash/',
   cover:ART+'christmas-tree.webp',wide:'',tall:'',
   category:['action'],carousel:false,
   keywords:'聖誕節 耶誕樹 聖誕老人 christmas chistmax christmax xmas tree dash'},
  {name:'單字魂',url:HERE+'words-memorized-game/',
   cover:ART+'word-soul.webp',wide:'',tall:'',
   category:['brain'],carousel:false,
   keywords:'背單字 英文 單字 魂系 word soul words memorized game vocabulary english'},
  {name:'對坐象棋',url:HERE+'chess/',
   cover:ART+'chess.webp',wide:'',tall:'',
   category:['brain','party'],carousel:false,
   keywords:'象棋 暗棋 西洋棋 五子棋 圍棋 下棋 chinese chess xiangqi gomoku go'},
  {name:'Phone Gun Fight',url:HERE+'Mobile-shooting-game/',
   cover:ART+'phone-gun-fight.webp',wide:'',tall:'',
   category:['camera','action','party'],carousel:false,
   keywords:'手機槍戰 AR槍戰 射擊 打槍 mobile moblie shooting game phonegunfight'},
];

window.isLive=g=>!!(g.url&&(g.name||g.cover));
