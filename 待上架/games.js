/* 【2026-12-29 起停用】這些遊戲改放在 網站/js/early.js（搶先體驗），以那邊為準，這裡只是舊備份，不要再改。
   還沒發過影片、測試中的遊戲。不會發布到首頁。
   發片後：把那一段貼到 網站/js/games.js 的 GAMES，封面從 待上架/covers/ 搬到 網站/assets/covers/。
   分類 2026-12-29 改成：多人 party、魂系 soul、節日 festival、體感 camera；「動作 action」已移除。
   下面各支還是舊分類，上架時要重新選。
   上架時也要補介紹頁的欄位：play、players、guide、phone、pc（名稱不同時加 homeName），說明在 網站/js/games.js 開頭；內容要照遊戲線上版寫。
   棋類學習分類要再加回 CATEGORIES：{id:'brain',name:'棋類學習'} */
  {name:'萬物皆魔杖',url:HERE+'Every-Thing-Is-Magic-Wand/',
   cover:ART+'magic-wand.webp',wide:ART+'magic-wand-wide.webp',tall:ART+'magic-wand-tall.webp',
   category:['camera'],carousel:true,
   keywords:'魔杖 魔法 咒語 every thing everything is magic wand spell'},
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
