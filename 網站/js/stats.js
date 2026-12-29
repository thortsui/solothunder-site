/* 報到：讓後端知道有人開了這一頁、還在線上。官網和每支遊戲共用這個檔案，
   遊戲那邊由 同步/sync.mjs 發布時自動加上 <script data-game="倉庫名">，不用改遊戲專案。
   壞掉或連不上時什麼都不做，不能影響遊戲。後端在 同步/stats.js。 */
(()=>{
'use strict';
try{
const tag=document.currentScript,game=tag&&tag.dataset.game||'',page=game?'game/'+game:'site',KEY='st-stats:';
if(!/^https?:$/.test(location.protocol)||!window.WebSocket)return;
const BEAT=40000,FIRST=2000,LONGEST=300000;
let ws=null,again=0,beat=0,fails=0,asked=false;

/* 瀏覽器的隨機代號：同一個人開很多分頁只算一個。不能存的時候，這一頁自己用一個 */
const read=(s,k)=>{try{return window[s].getItem(KEY+k)}catch(e){return null}},write=(s,k,v)=>{try{window[s].setItem(KEY+k,v)}catch(e){}};
let id=read('localStorage','id'),counted=false;
if(!/^[a-z0-9]{16,40}$/.test(id||'')){id=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');write('localStorage','id',id)}

/* 只有官網要收數字；null＝現在沒有數字可以顯示 */
const show=data=>{if(!game)dispatchEvent(new CustomEvent('st-stats',{detail:data}))};

function connect(){
  clearTimeout(again);if(ws||document.hidden)return;
  counted=counted||!!read('sessionStorage','open:'+page); // 同一個分頁重新整理、斷線重連，都不再算一次開啟
  let s;try{s=new WebSocket(`${location.origin.replace(/^http/,'ws')}/_stats/${page}?id=${id}${counted?'':'&new=1'}`)}catch(e){return}
  ws=s;asked=false;
  const slow=setTimeout(()=>lost(s),15000);
  s.onopen=()=>{if(ws!==s)return;clearTimeout(slow);counted=true;write('sessionStorage','open:'+page,'1');
    beat=setInterval(()=>{if(asked)return lost(s);asked=true;try{s.send('ping')}catch(e){lost(s)}},BEAT)};
  s.onmessage=e=>{if(ws!==s)return;if(e.data==='pong'){asked=false;fails=0;return}try{show(JSON.parse(e.data))}catch(x){}};
  s.onclose=()=>{clearTimeout(slow);lost(s)};
}
function drop(){const s=ws;ws=null;clearInterval(beat);clearTimeout(again);if(s)try{s.close()}catch(e){}}
/* 斷線：2、4、8 秒……最長 5 分鐘再試，加一點隨機，大家才不會同時連回來。第二次還連不上就把數字收起來 */
function lost(s){
  if(ws!==s)return;drop();if(document.hidden)return;
  if(++fails>1)show(null);
  again=setTimeout(connect,Math.min(LONGEST,FIRST*2**(fails-1))*(.75+Math.random()/2));
}

/* 切到背景就算離線，回來再連；從上一頁快取回來也一樣 */
document.addEventListener('visibilitychange',()=>document.hidden?drop():connect());
addEventListener('pagehide',drop);
addEventListener('pageshow',e=>{if(e.persisted)connect()});
addEventListener('online',connect);
connect();
}catch(e){}
})();
