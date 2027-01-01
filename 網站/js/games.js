/* 遊戲資料都在這裡改，存檔後網頁就會更新。

   name      名稱。空著時畫面顯示空格
   url       點下去要開的網址
   cover     格子牆封面（4:3，建議寬 640），例如 ART+'chess.webp'（圖上不要有名稱，網頁會自己疊字）
   wide      輪播用橫圖（建議 1920x900）；空著就用 cover
   tall      輪播用直圖，手機直拿時用（建議 900x1100）；空著就用 wide
   category  分類代號，對應下面 CATEGORIES 的 id；可以寫多個：['party','camera']
   keywords  搜尋別名，用空白隔開
   carousel  true＝放進最上面的輪播（取前 5 個）
   festival  節日代號（在 festivals.js），例如 'christmas'；節日前後 7 天自動排到最前面。和分類的「節日」是兩回事

   下面是介紹頁（#game/<倉庫名>）的內容，沒填的不會顯示。人數和操作要照遊戲線上版寫，不要猜：
   play      玩法，1～2 句
   players   遊玩人數，例如 '1～6 人'
   guide     基礎教學，3～5 點：['第一點','第二點']
   phone     手機怎麼操作，一句
   pc        電腦怎麼操作，一句
   homeName  加入主畫面後圖示下面的名稱（遊戲 manifest 的 short_name）；和 name 一樣就不用寫

   只放「已經發過影片」的遊戲；還在測試的放在 early.js（搶先體驗），發片後再搬過來。
   輪播順序：最近發片的 3 支，接著是影片觀看加按讚最高的 2 支；重複的只放一次。
   （2027-01-02：最近發片是末班車、上課摸魚、手出法隨；觀看加按讚最高是冰淇淋店、上課摸魚。去掉重複，輪播共 4 支）

   有網址，而且名稱或封面至少填一個，那一格才可以點。 */
window.CATEGORIES=[
  {id:'all',name:'全部'},
  {id:'party',name:'多人'},
  {id:'soul',name:'魂系'},
  {id:'festival',name:'節日'},
  {id:'camera',name:'體感'},     // 用手機或電腦鏡頭玩
];

// 每支遊戲都是 solothunder.com/<倉庫名>/，會自動同步；沒列在這裡的遊戲不會發布
const HERE='https://solothunder.com/',ART='assets/covers/';
window.GAMES=[
  {name:'末班車衝衝衝',url:HERE+'Go-to-MRT-game/',
   cover:ART+'last-train.webp',wide:ART+'last-train-wide.webp',tall:ART+'last-train-tall.webp',
   category:['party','festival'],carousel:true,festival:'new-year',
   keywords:'跨年 元旦 新年 捷運 地鐵 車站 MRT 雨傘 101 煙火 末班車 擠捷運 人潮 last train metro new year go to mrt',
   homeName:'末班車',players:'1～8 人（開房間或自由配對連線，可以加電腦）',
   play:'跨年夜趕末班車：12:10 出發，用收起來的雨傘推開人潮、用力擠過去，01:00 前走進車廂就成功。被圍住就開傘，把附近的人全部彈飛。',
   guide:['先玩「單人模式」：只有你和滿站的路人，一局 100 秒，看你幾秒上車。',
     '雨傘往前戳進人和人的縫裡，撐開就擠過去；往左右揮，把人推開。同一個人被打到第三下就會飛出去。',
     '按「開傘」會把附近的人全部彈飛，其他玩家也會飛，10 秒用一次。',
     '「擠」會往前衝。撞到人會被擋住，這時繼續往前推，人群會慢慢讓開。背後也有人潮湧上來，跟著地上的橘色箭頭走。',
     '和朋友玩：按「開房間」，朋友掃 QR Code 或輸入 6 位數房號，一起搶上車。'],
   phone:'左下搖桿走路，滑動畫面中間轉視角，右邊拖「雨傘」搖桿揮或戳，再按「開傘」「擠」。',
   pc:'WASD 走路，按住滑鼠拖曳轉視角，J 左揮、L 右揮、I 前戳，K 擠，E 開傘，Esc 暫停。'},
  {name:'上課摸魚',url:HERE+'Teacher-fight-game/',
   cover:ART+'teacher-fight.webp',wide:ART+'teacher-fight-wide.webp',tall:ART+'teacher-fight-tall.webp',
   category:['party','soul'],carousel:true,
   keywords:'老師 教室 學校 打老師 摸魚 teacher fight game school 多人 組隊 連線 理組 文組',
   players:'1～8 人（多人模式連線，8 人含電腦同學）',
   play:'趁老師寫黑板時打開抽屜摸魚，被抓到就直接開打。打倒九科老師，隱藏 Boss 才會登場。也能組隊一起打老師：開房間、自由配對，或加電腦同學。',
   guide:['選一位學生，按「開始上課」，再按住「摸魚」。老師轉過來就要放手。',
     '黃光可以擋：金色外圈和白色內圈重疊的瞬間，按「格擋」。',
     '紅光和地上的紅色範圍不能擋，要側閃或離開。',
     '打倒老師會掉鑰匙，撿起來走出教室，去開下一間。',
     '和朋友玩：按「多人模式」開房間，朋友掃 QR Code 或輸入 6 位數房號。選理組或文組，打完整組就過關；隊友倒下，靠近站 3 秒就能救起。'],
   phone:'用畫面上的搖桿移動，再按「輕打」「重打」「格擋」「側閃」。',
   pc:'WASD 移動，滑鼠轉頭，按住 J 摸魚，空白鍵輕打，E 重打，K 格擋，Shift 側閃。'},
  {name:'手出法隨',url:HERE+'Hand-have-sword/',
   cover:ART+'magic-hands.webp',wide:ART+'magic-hands-wide.webp',tall:ART+'magic-hands-tall.webp',
   category:['camera'],carousel:true,
   keywords:'符文劍 魔法 手勢 結印 光劍 森林 hand have sword rune sword magic MR AR VR',
   players:'1～8 人（連線模式合作守牆；也能雙人對戰）',
   play:'用自己的手結印、拔劍，施法打倒魔物。一定要有鏡頭，遊戲會看你的手勢。',
   guide:['先把鏡頭擺好，兩隻手都要入鏡；瀏覽器詢問時，按允許使用相機。',
     '選好畫質後，按「開始遊戲」玩劇情，或按「鏡頭模式」先練手勢。',
     '放火球：食指和中指併攏伸直，停一下，再張開手。拿著火球大力往前甩，就會丟出去。',
     '拔劍：一手握拳，另一手食指和中指併攏，從拳頭往外滑。張開握劍的手就收劍。',
     '和朋友玩：按「連線模式」開房，朋友輸入 4 位數房號。'],
   phone:'把手機立好再開始，兩手才能比手勢。',
   pc:'要有網路攝影機，坐在鏡頭前約一個手臂遠。'},
  {name:'黏土冰淇淋店',url:HERE+'Ice-cream-game/',
   cover:ART+'ice-cream.webp',wide:ART+'ice-cream-wide.webp',tall:ART+'ice-cream-tall.webp',
   category:['party'],carousel:true,
   keywords:'冰淇淋店 冰淇淋 黏土 刨冰 霜淇淋 開店 ice cream clay shop',
   homeName:'冰淇淋店',players:'1～6 人（多人模式連線）',
   play:'開一家黏土冰淇淋店：照客人頭上的圖做給他，收錢解鎖整間店。冰可以一直往上疊，也可以拿來丟人。',
   guide:['先拿甜筒，再按住「互動」挖冰，按越久挖越大。',
     '照客人頭上的圖做好，對準客人按「互動」給他。',
     '空手拿托盤上的錢，放進收銀機，才會解鎖新東西。',
     '和朋友玩：按「多人模式」開房，朋友掃 QR Code 或輸入 6 位數房號。'],
   phone:'左下搖桿走路，滑動畫面轉視角，右下是「互動」和「丟」。',
   pc:'WASD 走路，按住滑鼠拖曳轉視角，E 互動，按住 F 再放開就丟出去。'},
  {name:'移動聖誕樹',url:HERE+'Chistmax-tree-dash/',
   cover:ART+'christmas-tree.webp',wide:ART+'christmas-tree-wide.webp',tall:ART+'christmas-tree-tall.webp',
   category:['festival'],festival:'christmas',
   keywords:'聖誕節 耶誕樹 聖誕老人 christmas chistmax christmax xmas tree dash',
   players:'1 人',
   play:'你是一棵會跑的聖誕樹，在客廳裡躲開聖誕老人、雪人、小精靈和馴鹿雪橇，看你能撐多久。',
   guide:['地上的紅線：跳過去，或走開。',
     '空中的紅框：蹲下來，或走開。',
     '寬的紅線是雪橇，只能走開。',
     '被打到會掉樹葉，樹葉掉光就結束。'],
   phone:'左下搖桿移動，右下是「跳」和「蹲」（蹲要按住），其他地方左右滑可以轉視角。',
   pc:'WASD 移動，空白鍵跳，按住 Shift 蹲，左右拖曳滑鼠轉視角。'},
];

window.isLive=g=>!!(g.url&&(g.name||g.cover));
/* 介紹頁的網址；代號就是遊戲網址最後的倉庫名 */
window.slugOf=g=>g.url.split('/').filter(Boolean).pop();
window.pageOf=g=>'#game/'+slugOf(g);
