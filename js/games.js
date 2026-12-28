/* 遊戲資料都在這裡改，存檔後網頁就會更新。

   name      名稱。空著時畫面顯示空格
   url       點下去要開的網址
   cover     格子牆封面（4:3，建議寬 640），例如 'assets/covers/sword.webp'
   wide      輪播用橫圖（建議 1920x900）；空著就用 cover
   tall      輪播用直圖，手機直拿時用（建議 900x1100）；空著就用 wide
   category  分類代號，對應下面 CATEGORIES 的 id；可以寫多個：['magic','ar']
   keywords  搜尋別名，用空白隔開
   carousel  true＝放進最上面的輪播（取前 5 個）

   有網址，而且名稱或封面至少填一個，那一格才可以點。 */
window.CATEGORIES=[
  {id:'all',name:'全部'},
  {id:'',name:'分類待定'},          // 還沒填 category 的遊戲
  // {id:'magic',name:'魔法'},
];

const SITE='https://thortsui.github.io/';
window.GAMES=[
  {name:'',url:SITE+'Hand-have-sword/',          cover:'',wide:'',tall:'',category:'',keywords:'',carousel:true},
  {name:'',url:SITE+'Hand-made-fire-game/',      cover:'',wide:'',tall:'',category:'',keywords:'',carousel:true},
  {name:'',url:SITE+'Sheep-New-Year-game/',      cover:'',wide:'',tall:'',category:'',keywords:'',carousel:true},
  {name:'',url:SITE+'Mobile-shooting-game/',     cover:'',wide:'',tall:'',category:'',keywords:'',carousel:true},
  {name:'',url:SITE+'chess/',                    cover:'',wide:'',tall:'',category:'',keywords:'',carousel:true},
  {name:'',url:SITE+'Chistmax-tree-dash/',       cover:'',wide:'',tall:'',category:'',keywords:'',carousel:false},
  {name:'',url:SITE+'Every-Thing-Is-Magic-Wand/',cover:'',wide:'',tall:'',category:'',keywords:'',carousel:false},
  {name:'',url:SITE+'Teacher-fight-game/',       cover:'',wide:'',tall:'',category:'',keywords:'',carousel:false},
  {name:'',url:SITE+'Ice-cream-game/',           cover:'',wide:'',tall:'',category:'',keywords:'',carousel:false},
  {name:'',url:SITE+'words-memorized-game/',     cover:'',wide:'',tall:'',category:'',keywords:'',carousel:false},
];

window.isLive=g=>!!(g.url&&(g.name||g.cover));
