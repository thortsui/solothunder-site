/* 遊戲介紹頁：把 games.js 的一支遊戲畫進 [data-panel="game"]。什麼時候顯示由 site.js 決定 */
(()=>{
'use strict';
const panel=document.querySelector('[data-panel="game"]');
const make=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e};
const block=(name,...body)=>make('div','',make('h3','',name),...body);

/* 手機才提醒「加入主畫面」；已經從主畫面圖示開啟就不用。iPad 會自稱是 Mac，用觸控點數分辨 */
function device(){
  const n=navigator,ua=n.userAgent;
  if(n.standalone===true||matchMedia('(display-mode:standalone)').matches)return'';
  if(/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&n.maxTouchPoints>1)return'ios';
  return/Android/.test(ua)?'android':'';
}
const STEPS={ios:'用 Safari 打開，按「分享」→「加入主畫面」。',android:'用 Chrome 打開，按右上角選單 →「加到主畫面」或「安裝應用程式」。'};
function homeTip(g){
  const d=device();if(!d||!g.name||g.early)return[]; // 搶先體驗的遊戲還沒確認過圖示和名稱，不提醒
  const as=g.homeName&&g.homeName!==g.name?`主畫面上會顯示「${g.homeName}」`:`主畫面上就會是《${g.name}》`;
  return[make('p','home-tip',`想把《${g.name}》加入主畫面？先按「開始遊戲」，進到遊戲後再加入，${as}。在這一頁加入的會是官網，不是遊戲。${STEPS[d]}`)];
}

/* 分享：直接複製遊戲的網址。IG 這類 App 內建的瀏覽器可能不給用 clipboard，就改用舊方法；都不行就把網址顯示出來讓人長按 */
function oldCopy(text){
  const t=make('textarea'),was=document.activeElement;t.value=text;t.readOnly=true;t.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
  document.body.append(t);let ok=false;
  try{t.focus({preventScroll:true});t.setSelectionRange(0,text.length);ok=document.execCommand('copy')}catch(e){}
  t.remove();if(was)was.focus({preventScroll:true});return ok;
}
function share(g){
  const url=new URL(g.url,location.href).href,btn=make('button','obsidian share-btn','分享遊戲'),said=make('p','sr'),help=make('p','','沒辦法自動複製，請長按下面的網址複製：'),link=make('p','share-url',url);
  btn.type='button';said.setAttribute('role','status');help.hidden=link.hidden=true;let timer=0,turn=0;
  btn.onclick=async()=>{
    const n=++turn;let ok=false;clearTimeout(timer);said.textContent='';
    try{await navigator.clipboard.writeText(url);ok=true}catch(e){}
    if(n!==turn||!btn.isConnected)return; // 又按了一次，或已經換到別的畫面
    ok=ok||oldCopy(url);
    help.hidden=link.hidden=ok;btn.textContent=ok?'已複製連結':'分享遊戲';said.textContent=ok?'已複製連結':help.textContent+url;
    if(ok)timer=setTimeout(()=>{btn.textContent='分享遊戲';said.textContent=''},2000);
    else link.scrollIntoView({block:'nearest'});
  };
  return make('div','share',btn,said,help,link);
}

/* 返回的叉叉：黑邊、金色漸層（像金礦石有深有淺）、上緣一道亮光；外面的黑曜石圓片在 style.css */
const CLOSE=`<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="x-gold" gradientUnits="userSpaceOnUse" x1="4" y1="3" x2="19" y2="21"><stop stop-color="#fff3b0"/><stop offset=".22" stop-color="#f2b93a"/><stop offset=".4" stop-color="#a8691a"/><stop offset=".55" stop-color="#ffdc78"/><stop offset=".75" stop-color="#d08f25"/><stop offset="1" stop-color="#7d4a0c"/></linearGradient></defs><path d="M5 5l14 14M19 5L5 19" stroke="#0b0600" stroke-width="6.4"/><path d="M5 5l14 14M19 5L5 19" stroke="url(#x-gold)" stroke-width="4.2"/><path d="M4.7 4l6.2 6.2M19.3 4l-6.2 6.2" stroke="#fffbe0b3" stroke-width=".8"/></svg>`;

window.renderGame=g=>{
  const back=make('a','detail-back');back.href='#games';back.title='回到遊戲列表';back.setAttribute('aria-label','回到遊戲列表');back.innerHTML=CLOSE;
  const h=make('h2','',g.name||'遊戲');h.id='t-game';h.tabIndex=-1;
  const start=make('a','play-btn','開始遊戲');start.href=g.url;
  const facts=make('div','facts'),kinds=[...CATEGORIES,EARLY_CATEGORY].filter(c=>[].concat(g.category||'').includes(c.id)).map(c=>make('li','',c.name));
  if(g.play)facts.append(block('玩法',make('p','',g.play)));
  if(g.players)facts.append(block('遊玩人數',make('p','',g.players)));
  if(kinds.length)facts.append(block('分類',make('ul','tags',...kinds)));
  /* 開啟次數和正在玩的人數，由 stats-show.js 填；搶先體驗的遊戲不在官網上，沒有統計 */
  const plays=g.early?[]:[make('p','plays')];if(plays[0])plays[0].dataset.game=slugOf(g);
  const kids=[back],src=g.wide||g.cover;
  if(src){const m=new Image,s=make('source');m.alt='';s.media='(max-width:600px)';s.srcset=g.cover||src;m.src=src;kids.push(make('picture','detail-pic',s,m))}
  kids.push(make('div','detail-main',h,...g.early?[make('p','testing','尚未完成，測試中')]:[],start,...plays,facts));
  const dev=[['手機',g.phone],['電腦',g.pc]].filter(x=>x[1]).map(([n,t])=>make('p','',make('b','',n),t)),how=make('div','how');
  if((g.guide||[]).length||dev.length)how.append(block('基礎教學',...(g.guide||[]).length?[make('ol','',...g.guide.map(t=>make('li','',t)))]:[]));
  if(dev.length)how.append(make('div','how-dev',...dev));
  how.append(...homeTip(g));if(how.childNodes.length)kids.push(how);
  if(!g.early)kids.push(share(g)); // 搶先體驗要密碼才看得到，不放分享
  panel.replaceChildren(...kids);paintStats();
};
})();
