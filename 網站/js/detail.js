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

/* 叉叉：黑邊、金色漸層（像金礦石有深有淺）、上緣一道亮光；外面的黑曜石圓片是 style.css 的 .x-btn。
   漸層的 id 不能重複，所以介紹頁和分享視窗各給一個名字 */
const cross=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="x-gold-${id}" gradientUnits="userSpaceOnUse" x1="4" y1="3" x2="19" y2="21"><stop stop-color="#fff3b0"/><stop offset=".22" stop-color="#f2b93a"/><stop offset=".4" stop-color="#a8691a"/><stop offset=".55" stop-color="#ffdc78"/><stop offset=".75" stop-color="#d08f25"/><stop offset="1" stop-color="#7d4a0c"/></linearGradient></defs><path d="M5 5l14 14M19 5L5 19" stroke="#0b0600" stroke-width="6.4"/><path d="M5 5l14 14M19 5L5 19" stroke="url(#x-gold-${id})" stroke-width="4.2"/><path d="M4.7 4l6.2 6.2M19.3 4l-6.2 6.2" stroke="#fffbe0b3" stroke-width=".8"/></svg>`;

/* ---- 分享 ---- 按下去就複製遊戲的網址，同時跳出 QR Code 視窗 */
/* IG 這類 App 內建的瀏覽器可能不給用 clipboard，就改用舊方法。視窗開著時外面的東西不能聚焦，輸入框要放在視窗裡 */
function oldCopy(text){
  const t=make('textarea'),was=document.activeElement;t.value=text;t.readOnly=true;t.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
  dlg.append(t);let ok=false;
  try{t.focus({preventScroll:true});t.setSelectionRange(0,text.length);ok=document.execCommand('copy')}catch(e){}
  t.remove();if(was)was.focus({preventScroll:true});return ok;
}
let qrReady=null;
const loadQR=()=>qrReady||=new Promise((ok,no)=>{const s=make('script');s.src='js/qr.js';s.onload=ok;s.onerror=()=>{qrReady=null;s.remove();no()};document.head.append(s)});

const dlg=make('dialog','share-box'),root=document.documentElement;
const title=make('h2'),shut=make('button','x-btn'),code=make('canvas'),pic=make('div','share-qr',code),scan=make('p','share-scan'),link=make('p','share-url'),state=make('p','share-state');
title.id='t-share';title.tabIndex=-1;title.autofocus=true;dlg.setAttribute('aria-labelledby','t-share');shut.type='button';shut.title='關閉';shut.setAttribute('aria-label','關閉');shut.innerHTML=cross('share');
code.setAttribute('role','img');state.setAttribute('role','status');
dlg.append(make('div','share-in',title,pic,scan,link,state,shut));document.body.append(dlg);
let from=null,url='',openAt=0,leaving=false,downOut=false,turn=0; // from＝按下的分享按鈕，null 就是視窗沒開

/* 橫的矮畫面排成左右兩欄（和 style.css 的 share-box 用同一個條件），QR Code 才夠大 */
const wide=matchMedia('(orientation:landscape) and (max-height:560px)');
function paint(){
  const room=wide.matches?Math.min(288,innerHeight-52,innerWidth*.46):Math.min(288,innerWidth-56,innerHeight-280);
  loadQR().then(()=>{if(!from)return;drawQR(code,url,room);code.hidden=false;scan.textContent='掃描就能玩'})
    .catch(()=>{if(!from)return;code.hidden=true;scan.textContent='QR Code 沒有載入，請用下面的網址'});
}
/* 多放一筆瀏覽紀錄，手機的返回鍵才會先關視窗、不會離開介紹頁。不帶 inside，site.js 的叉叉才不會把它當成首頁的下一頁 */
const push=()=>history.pushState({share:true},'');
function openShare(g,btn){
  if(from)return;
  from=btn;url=new URL(g.url,location.href).href;const n=++turn,cut=url.lastIndexOf('/',url.length-2)+1; // 網址太長時從倉庫名前面換行
  const copied=navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject(); // 要在視窗打開前先送出
  title.textContent=g.name||'遊戲';link.replaceChildren(url.slice(0,cut),make('wbr'),make('span','',url.slice(cut)));state.textContent='';code.hidden=true;scan.textContent='掃描就能玩';code.setAttribute('aria-label',`《${g.name}》的 QR Code`);
  const bar=innerWidth-root.clientWidth;root.style.overflow='hidden';if(bar)root.style.paddingRight=bar+'px'; // 背景不能捲；補上捲軸的寬度，版面才不會跳
  dlg.showModal();title.focus({preventScroll:true});openAt=performance.now();downOut=false;
  if(!leaving)push();
  paint();
  copied.then(()=>true,()=>n===turn&&from?oldCopy(url):false).then(ok=>{if(n===turn&&from)state.textContent=ok?'已複製連結':'沒辦法自動複製，請長按網址複製'});
}
/* back＝要不要把多放的那一筆紀錄退掉；按返回鍵或換頁造成的關閉就不用 */
function closeShare(back){
  if(!from)return;
  const btn=from;from=null;if(dlg.open)dlg.close();
  root.style.overflow=root.style.paddingRight='';
  if(back&&history.state&&history.state.share){leaving=true;history.back()}
  if(btn.isConnected)btn.focus({preventScroll:true});
}
/* 剛打開 0.5 秒內的點擊不算，連點兩下才不會馬上關掉 */
const early=()=>performance.now()-openAt<500;
shut.onclick=()=>{if(!early())closeShare(true)};
dlg.addEventListener('pointerdown',e=>{downOut=e.target===dlg});
dlg.addEventListener('click',e=>{if(e.target===dlg&&downOut&&!early())closeShare(true)}); // 視窗外面；從裡面拖曳選字到外面不算
dlg.addEventListener('touchmove',e=>{if(e.target===dlg)e.preventDefault()},{passive:false});
dlg.addEventListener('cancel',e=>{e.preventDefault();closeShare(true)}); // Esc
dlg.addEventListener('close',()=>{if(!dlg.open)closeShare(true)});
addEventListener('popstate',()=>{if(leaving){leaving=false;if(from)push();return}closeShare(false)}); // leaving：剛關掉又馬上再打開，補回那一筆
addEventListener('hashchange',()=>{leaving=false;closeShare(false)});
addEventListener('resize',()=>{if(from)paint()});wide.addEventListener('change',()=>{if(from)paint()}); // 轉向時 resize 可能比 wide 早到

function share(g){
  const btn=make('button','obsidian share-btn','分享遊戲');btn.type='button';btn.setAttribute('aria-haspopup','dialog');btn.onclick=()=>openShare(g,btn);
  loadQR().catch(()=>{});return make('div','share',btn);
}

window.renderGame=g=>{
  const back=make('a','x-btn detail-back');back.href='#games';back.title='回到遊戲列表';back.setAttribute('aria-label','回到遊戲列表');back.innerHTML=cross('back');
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
