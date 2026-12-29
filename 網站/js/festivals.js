/* 節日表：每個節日前 7 天到後 7 天（含頭尾，台灣日期），有寫 festival 的遊戲會排到輪播第一張和遊戲列表最前面，過了自動恢復。
   兩個節日的期間重疊時，日期比較晚的優先；那個節日沒有遊戲就輪到下一個。

   遊戲怎麼寫：在 games.js 那支遊戲加上 festival:'christmas'（代號用下面的 id；可以寫多個：['new-year','lunar-new-year']）。
   加節日：每年同一天的寫 every:'月-日'；農曆或每年不同天的寫 dates，一年一個。
   農曆日期寫到 2045 年，之後要再往下補。用兩套農曆程式核對過；不要直接用瀏覽器內建的農曆（Intl）算，
   它把 2027、2030 年的春節和元宵算錯一天（新月剛好在半夜，2027 年初一是 2/6）。

   測試：在自己電腦上打開時，網址加 ?date=2026-12-25 可以假裝是那一天（線上無效）。 */
window.FESTIVALS=[
  {id:'new-year',name:'元旦',every:'01-01'},
  {id:'lunar-new-year',name:'農曆新年',dates:[
    '2026-02-17','2027-02-06','2028-01-26','2029-02-13','2030-02-03',
    '2031-01-23','2032-02-11','2033-01-31','2034-02-19','2035-02-08',
    '2036-01-28','2037-02-15','2038-02-04','2039-01-24','2040-02-12',
    '2041-02-01','2042-01-22','2043-02-10','2044-01-30','2045-02-17']},
  {id:'lantern',name:'元宵節',dates:[
    '2026-03-03','2027-02-20','2028-02-09','2029-02-27','2030-02-17',
    '2031-02-06','2032-02-25','2033-02-14','2034-03-05','2035-02-22',
    '2036-02-11','2037-03-01','2038-02-18','2039-02-07','2040-02-26',
    '2041-02-15','2042-02-05','2043-02-24','2044-02-13','2045-03-03']},
  {id:'valentine',name:'情人節',every:'02-14'},
  {id:'dragon-boat',name:'端午節',dates:[
    '2026-06-19','2027-06-09','2028-05-28','2029-06-16','2030-06-05',
    '2031-06-24','2032-06-12','2033-06-01','2034-06-20','2035-06-10',
    '2036-05-30','2037-06-18','2038-06-07','2039-05-27','2040-06-14',
    '2041-06-03','2042-06-22','2043-06-11','2044-05-31','2045-06-19']},
  {id:'qixi',name:'七夕',dates:[
    '2026-08-19','2027-08-08','2028-08-26','2029-08-16','2030-08-05',
    '2031-08-24','2032-08-12','2033-08-01','2034-08-20','2035-08-10',
    '2036-08-28','2037-08-17','2038-08-07','2039-08-26','2040-08-14',
    '2041-08-03','2042-08-22','2043-08-11','2044-07-31','2045-08-19']},
  {id:'mid-autumn',name:'中秋節',dates:[
    '2026-09-25','2027-09-15','2028-10-03','2029-09-22','2030-09-12',
    '2031-10-01','2032-09-19','2033-09-08','2034-09-27','2035-09-16',
    '2036-10-04','2037-09-24','2038-09-13','2039-10-02','2040-09-20',
    '2041-09-10','2042-09-28','2043-09-17','2044-10-05','2045-09-25']},
  {id:'halloween',name:'萬聖節',every:'10-31'},
  {id:'christmas',name:'聖誕節',every:'12-25'},
];

(()=>{
'use strict';
const AROUND=7,DAY=864e5,TAIPEI=8*36e5; // 台灣沒有日光節約時間，固定 +8 小時
/* 現在要推薦的節日，日期晚的排前面 */
window.festivalsAt=(time=Date.now())=>{
  const today=Math.floor((time+TAIPEI)/DAY),year=new Date(today*DAY).getUTCFullYear();
  return FESTIVALS.flatMap(f=>(f.dates||[-1,0,1].map(n=>`${year+n}-${f.every}`)).map(d=>({id:f.id,name:f.name,day:Date.parse(d)/DAY})))
    .filter(f=>Math.abs(f.day-today)<=AROUND).sort((a,b)=>b.day-a.day);
};
function now(){
  const d=(location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))&&new URLSearchParams(location.search).get('date');
  if(!d)return Date.now();
  const t=Date.parse(/T/.test(d)?d:d+'T12:00:00+08:00');return isNaN(t)?Date.now():t;
}
/* 節日的遊戲移到最前面，並記下 g.season（節日名稱）給標籤用；其他遊戲順序不變 */
const first=[];
for(const f of festivalsAt(now()))for(const g of GAMES)if(!first.includes(g)&&[].concat(g.festival||[]).includes(f.id)){g.season=f.name;first.push(g)}
GAMES.sort((a,b)=>(first.indexOf(a)+1||99)-(first.indexOf(b)+1||99));
/* 輪播最多 5 支；節日的遊戲沒寫 carousel 也會進來 */
window.HERO=GAMES.filter(g=>g.season||g.carousel).slice(0,5);
window.seasonTag=g=>{const e=document.createElement('span');e.className='season';e.textContent=g.season;return e};
})();
