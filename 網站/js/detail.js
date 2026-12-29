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

window.renderGame=g=>{
  const back=make('a','obsidian detail-back','回到遊戲列表');back.href='#games';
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
  panel.replaceChildren(...kids);paintStats();
};
})();
