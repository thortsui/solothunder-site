/* 分頁、分類、搜尋、格子牆 */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const grid=$('.grid'),cats=$('.cats'),note=$('.note'),hero=$('.hero'),title=$('#wall-title'),form=$('.find'),input=$('.find input'),openBtn=$('.find-btn');
const SHADES=[24,34,19,29,40,22],norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
let cat='all';

/* 格子 */
const card=(g,i)=>{
  const li=document.createElement('li'),live=isLive(g),el=document.createElement(live?'a':'div');el.className='card';if(live)el.href=pageOf(g);
  if(g.cover){const m=new Image;m.loading='lazy';m.alt=g.name?'':'遊戲封面';m.src=g.cover;el.append(m)}
  else{el.classList.add('blank');el.style.setProperty('--l',SHADES[i%SHADES.length]+'%')}
  if(g.name){const b=document.createElement('b');b.textContent=g.name;el.append(b)}
  else if(!g.cover)el.insertAdjacentHTML('beforeend','<span class="blank-name"></span><span class="sr">遊戲待放</span>');
  if(g.season)el.append(seasonTag(g));
  li.append(el);grid.append(li);
  return{li,name:g.name,text:norm(g.name+(g.keywords||'')),early:!!g.early,cats:[].concat(g.category||'')};
},cards=GAMES.map(card);
FX.watchCards(grid);

/* 分類 */
const addCat=c=>{const b=document.createElement('button');b.type='button';b.textContent=c.name;b.setAttribute('aria-pressed',c.id===cat);
  b.onclick=()=>{pick(c.id);shine(b);update()};b.dataset.cat=c.id;
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&b.ariaPressed==='true')shine(b)};b.onanimationend=()=>b.classList.remove('shine');cats.append(b);return b};
CATEGORIES.forEach(addCat);
function pick(id){cat=id;[...cats.children].forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===id))}
/* 金色按鈕掃過一道高光，只掃一次 */
function shine(b){b.style.setProperty('--w',b.offsetWidth+'px');b.classList.remove('shine');void b.offsetWidth;b.classList.add('shine')}

/* 優先體驗：密碼對了才加上「搶先體驗」分類和卡片；同一次造訪記住。這些遊戲不進「全部」、一般搜尋和輪播 */
const earlyBtn=$('.early-btn'),earlyForm=$('#early-form'),code=$('#early-code'),wrong=$('#early-msg');let earlyCat=null;
function unlock(){if(earlyCat)return;try{sessionStorage.setItem('st-early','1')}catch(e){}cards.push(...EARLY.map(card));earlyCat=addCat(EARLY_CATEGORY);earlyBtn.removeAttribute('aria-expanded')}
function ask(open){earlyForm.hidden=!open;earlyBtn.hidden=open;earlyBtn.setAttribute('aria-expanded',open);code.value=wrong.textContent='';if(open)code.focus();else earlyBtn.focus()}
function goEarly(){if(input.value){input.value='';look(false)}pick('early');update();shine(earlyCat);earlyCat.focus({preventScroll:true});$('.wall').scrollIntoView({block:'start',behavior:FX.reduced.matches?'auto':'smooth'})}
earlyBtn.onclick=()=>earlyCat?goEarly():ask(true);
$('.early-no').onclick=()=>ask(false);
code.oninput=()=>wrong.textContent='';
earlyForm.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();ask(false)}});
earlyForm.addEventListener('submit',e=>{e.preventDefault();
  if(norm(code.value)!==EARLY_CODE){code.value='';wrong.textContent='密碼不對';code.focus();return}
  earlyForm.hidden=true;earlyBtn.hidden=false;unlock();goEarly()});
try{if(sessionStorage.getItem('st-early'))unlock()}catch(e){}

/* 搜尋：只有填了名稱的遊戲篩得到；全部都還沒填時照常顯示格子，只放一句說明 */
function update(){
  const q=norm(input.value),named=cards.some(c=>c.name),searching=!!q&&named;let n=0;
  for(const c of cards){const ok=(cat==='all'?!c.early:c.cats.includes(cat))&&(!searching||(c.name&&c.text.includes(q)));c.li.hidden=!ok;if(ok)n++}
  hero.hidden=searching||!HERO.length;
  title.textContent=searching?'搜尋結果':'全部遊戲';
  const msg=q&&!named?'遊戲名稱還沒放上來，放好後就能搜尋。':searching?(n?`找到 ${n} 款`:`沒有符合「${input.value.trim()}」的遊戲`):n?'':'這個分類還沒有遊戲';
  note.textContent=msg;note.classList.toggle('on',!!msg);
}
input.addEventListener('input',()=>{if(tab()!=='games')location.hash='games';update()});
form.addEventListener('submit',e=>{e.preventDefault();input.blur();$('.wall').scrollIntoView({block:'nearest',behavior:FX.reduced.matches?'auto':'smooth'})});
function look(open){form.classList.toggle('open',open);openBtn.setAttribute('aria-expanded',open);openBtn.setAttribute('aria-label',open?'關閉搜尋':'搜尋遊戲')}
function toggle(open){look(open);if(open)input.focus();else if(input.value){input.value='';update()}}
openBtn.onclick=()=>toggle(!form.classList.contains('open'));
input.addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.preventDefault();input.value='';update();if(form.classList.contains('open')){toggle(false);openBtn.focus()}});

/* 分頁：用網址切換，上一頁自然就能用。
   #games／#3d／#author，作者的分類是 #author/daily 這種，遊戲介紹頁是 #game/<倉庫名>；舊的 #maker 等於 #author */
const NAMES={games:'遊戲','3d':'3D',author:'遊戲作者'},home=document.title,main=$('#main');
const views=$$('[data-view]'),talkGo=$('.talk-go');let shown=null,opener=null,freshAt=-1e9,timer=0,visit=0;
/* t＝哪個畫面，v＝作者分類或遊戲代號（小寫），g＝遊戲 */
function route(){
  const[h,v='']=location.hash.slice(1).toLowerCase().split('/');
  if(h==='game'){const g=[...GAMES,...earlyCat?EARLY:[]].find(g=>isLive(g)&&slugOf(g).toLowerCase()===v);return g?{t:'game',v,g}:{t:'games',v:'',lost:true}}
  if(h==='author'||h==='maker')return{t:'author',v:views.some(e=>e.dataset.view===v)?v:''};
  return{t:Object.hasOwn(NAMES,h)?h:'games',v:''};
}
function tab(){return route().t}
function show(){
  const now=route(),{t,v,g}=now,was=shown,moved=!!was&&(was.t!==t||was.v!==v);shown=now;stopTalk();
  if(now.lost)history.replaceState(null,'','#games'); // 沒有這支遊戲就回首頁
  if(t==='game'&&(!was||moved))renderGame(g);
  $$('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==t);
  if(t==='author')views.forEach(e=>e.hidden=e.dataset.view!==v);
  const on=t==='game'?'games':t;$$('[data-tab]').forEach(a=>a.dataset.tab===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const head=t==='game'?$('#t-game'):v&&views.find(e=>e.dataset.view===v).querySelector('h2');
  document.title=t==='games'?home:(head?head.textContent:NAMES[t])+'｜SoloThunder 獨雷';FX.zap(null);
  if(moved)fresh();
  if(t==='games')backHome(was,moved);
  else if(moved){
    scrollTo(0,0);
    /* 剛按的連結會被藏起來，把鍵盤焦點接到新畫面 */
    if(t==='game')head.focus({preventScroll:true});
    else if(t==='author'&&was.t===t)(head||$(`.author-list [href="#author/${was.v}"]`)).focus({preventScroll:true});
  }
  if(v==='talk'&&t==='author')startTalk();
}

/* 離開首頁前，把捲動位置、分類、搜尋記在這一筆瀏覽紀錄裡；按上一頁回來就照樣放回去 */
function keep(){if(shown&&shown.t==='games'){history.scrollRestoration='manual';history.replaceState({y:scrollY,cat,q:input.value},'')}}
function backHome(was,moved){
  const s=history.state;
  if(s&&'y'in s){
    if(cats.querySelector(`[data-cat="${s.cat}"]`))pick(s.cat);
    if(input.value!==s.q){input.value=s.q;look(!!s.q)}
    update();scrollTo(0,s.y);
  }else if(moved)scrollTo(0,0);
  if(moved&&was.t==='game'&&opener&&document.activeElement!==input)opener.focus({preventScroll:true});
}

/* 防誤觸：介紹頁出現後 0.5 秒內不收點擊，連點兩下時第二下才不會按到「開始遊戲」。鍵盤（detail 是 0）照常 */
function fresh(){freshAt=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>freshAt=performance.now()))}
main.addEventListener('click',e=>{if(e.detail&&shown.t==='game'&&performance.now()-freshAt<500){e.preventDefault();e.stopPropagation()}},true);

/* 站內連結 */
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;
  /* 從首頁進來的，「回到遊戲列表」就等於上一頁，位置和分類才會留著 */
  if(a.matches('.detail-back')&&history.state&&history.state.inside){e.preventDefault();history.back();return}
  /* 網址已經是 #author、但畫面還停在說明時（IG 還在載入），再按不會有 hashchange，要自己換畫面 */
  if(a.hash===location.hash){show();return}
  const from=shown.t;keep();
  if(from==='games'&&a.hash.startsWith('#game/')){opener=a;e.preventDefault();history.pushState({inside:true},'',a.hash);show()}
});
addEventListener('pagehide',()=>{keep();stopTalk()});
addEventListener('pageshow',e=>{if(e.persisted)show()});

/* 留言區：先看說明，2 秒後同一個分頁跳到 IG。進站動畫會蓋住說明，等它播完才開始算 */
const TALK_MS=2000;
function stopTalk(){visit++;clearTimeout(timer)}
function startTalk(){const n=visit;Promise.resolve(window.introDone).then(()=>{if(n===visit)timer=setTimeout(goTalk,TALK_MS)})}
/* 先把這一筆紀錄換成 #author，從 IG 按上一頁才不會又被跳走 */
function goTalk(){stopTalk();history.replaceState(null,'','#author');location.href=IG_URL}
talkGo.href=IG_URL;
talkGo.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return stopTalk();e.preventDefault();goTalk()};

$('.skip').onclick=e=>{e.preventDefault();main.focus()}; // 不改網址，才不會換分頁
addEventListener('hashchange',show);update();show();
})();
