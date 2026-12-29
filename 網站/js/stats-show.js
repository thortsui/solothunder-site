/* 把 stats.js 收到的數字畫出來：輪播下面的官網數字，和介紹頁那支遊戲的數字。
   還沒收到、或後端連不上時不顯示，位置先留著，版面才不會跳 */
(()=>{
'use strict';
const bar=document.querySelector('.numbers'),num=n=>Number(n).toLocaleString('en-US');let data=null;
function fill(e,parts){e.classList.toggle('on',!!parts);
  if(parts)e.replaceChildren(...parts.map(([a,n,b])=>{const s=document.createElement('span'),v=document.createElement('b');v.textContent=num(n);s.append(a,v,b);return s}))}
window.paintStats=()=>{
  fill(bar,data&&[['官網開啟 ',data.opens,' 次'],['目前在線 ',data.online,' 人']]);
  const p=document.querySelector('.plays'),g=p&&data&&data.games[p.dataset.game];
  if(p)fill(p,g&&[['開啟 ',g.opens,' 次'],['',g.playing,' 人正在玩']]);
};
addEventListener('st-stats',e=>{data=e.detail;paintStats()});
})();
