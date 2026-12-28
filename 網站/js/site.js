/* 分頁、分類、搜尋、格子牆 */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const grid=$('.grid'),cats=$('.cats'),note=$('.note'),hero=$('.hero'),title=$('#wall-title'),form=$('.find'),input=$('.find input'),openBtn=$('.find-btn');
const SHADES=[24,34,19,29,40,22],norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
let cat='all';

/* 格子 */
const cards=GAMES.map((g,i)=>{
  const li=document.createElement('li'),live=isLive(g),el=document.createElement(live?'a':'div');el.className='card';if(live)el.href=g.url;
  if(g.cover){const m=new Image;m.loading='lazy';m.alt=g.name?'':'遊戲封面';m.src=g.cover;el.append(m)}
  else{el.classList.add('blank');el.style.setProperty('--l',SHADES[i%SHADES.length]+'%')}
  if(g.name){const b=document.createElement('b');b.textContent=g.name;el.append(b)}
  else if(!g.cover)el.insertAdjacentHTML('beforeend','<span class="blank-name"></span><span class="sr">遊戲待放</span>');
  li.append(el);grid.append(li);
  return{li,name:g.name,text:norm(g.name+(g.keywords||'')),cats:[].concat(g.category||'')};
});
FX.watchCards(grid);

/* 分類 */
CATEGORIES.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c.name;b.setAttribute('aria-pressed',c.id===cat);
  b.onclick=()=>{cat=c.id;[...cats.children].forEach(x=>x.setAttribute('aria-pressed',x===b));shine(b);update()};
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&b.ariaPressed==='true')shine(b)};b.onanimationend=()=>b.classList.remove('shine');cats.append(b)});
/* 金色按鈕掃過一道高光，只掃一次 */
function shine(b){b.style.setProperty('--w',b.offsetWidth+'px');b.classList.remove('shine');void b.offsetWidth;b.classList.add('shine')}

/* 搜尋：只有填了名稱的遊戲篩得到；全部都還沒填時照常顯示格子，只放一句說明 */
function update(){
  const q=norm(input.value),named=cards.some(c=>c.name),searching=!!q&&named;let n=0;
  for(const c of cards){const ok=(cat==='all'||c.cats.includes(cat))&&(!searching||(c.name&&c.text.includes(q)));c.li.hidden=!ok;if(ok)n++}
  hero.hidden=searching||!GAMES.some(g=>g.carousel);
  title.textContent=searching?'搜尋結果':'全部遊戲';
  const msg=q&&!named?'遊戲名稱還沒放上來，放好後就能搜尋。':searching?(n?`找到 ${n} 款`:`沒有符合「${input.value.trim()}」的遊戲`):n?'':'這個分類還沒有遊戲';
  note.textContent=msg;note.classList.toggle('on',!!msg);
}
input.addEventListener('input',()=>{if(tab()!=='games')location.hash='games';update()});
form.addEventListener('submit',e=>{e.preventDefault();input.blur();$('.wall').scrollIntoView({block:'nearest',behavior:FX.reduced.matches?'auto':'smooth'})});
function toggle(open){form.classList.toggle('open',open);openBtn.setAttribute('aria-expanded',open);openBtn.setAttribute('aria-label',open?'關閉搜尋':'搜尋遊戲');if(open)input.focus();else if(input.value){input.value='';update()}}
openBtn.onclick=()=>toggle(!form.classList.contains('open'));
input.addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.preventDefault();input.value='';update();if(form.classList.contains('open')){toggle(false);openBtn.focus()}});

/* 分頁：用網址 #games／#3d／#maker，上一頁自然就能用 */
const NAMES={games:'遊戲','3d':'3D',maker:'Maker'},home=document.title;
function tab(){const h=location.hash.slice(1).toLowerCase();return h in NAMES?h:'games'}
function show(){
  const t=tab();$$('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==t);
  $$('[data-tab]').forEach(a=>a.dataset.tab===t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.title=t==='games'?home:NAMES[t]+'｜SoloThunder 獨雷';FX.zap(null);
}
$('.skip').onclick=e=>{e.preventDefault();$('#main').focus()}; // 不改網址，才不會換分頁
addEventListener('hashchange',show);show();update();
})();
