/* 大舞台輪播：閃電劈下，舊封面沿裂線錯開，露出下一張 */
(()=>{
'use strict';
const STAY=6000,DURATION=1.1;
const{flash,prog,jag,part,glow,trace,rim,fit,makeDebris,drawDebris,reduced}=FX;
const hero=document.querySelector('.hero'),box=hero.querySelector('.slides'),fx=hero.querySelector('.hero-fx'),dots=hero.querySelector('.dots'),pause=hero.querySelector('.pause');
const list=HERO,SHADES=[36,56,24,46,66];
if(!list.length){hero.hidden=true;return}

/* 封面用到才下載：loads[i]＝還沒開始下載，ready[i]＝正在下載。先載第一張，之後每次只多載下一張 */
const loads=[],ready=[],load=i=>{if(loads[i])loads[i]();return ready[i]};

const slides=list.map((g,i)=>{
  const live=isLive(g),el=document.createElement(live?'a':'div');el.className='slide';if(live)el.href=pageOf(g);
  const wide=g.wide||g.cover||g.tall,tall=g.tall||wide;
  if(wide){el.classList.add('has-img');const p=document.createElement('picture'),s=document.createElement('source'),m=new Image;s.media='(max-width:600px) and (max-aspect-ratio:1/1)';m.alt=g.name?'':'遊戲封面';m.draggable=false;if(!i)m.fetchPriority='high';p.append(s,m);el.append(p);
    loads[i]=()=>{loads[i]=null;s.srcset=tall;m.src=wide;ready[i]=m.decode().catch(()=>{}).then(()=>{ready[i]=null})}}
  else{el.classList.add('blank');el.style.setProperty('--l',SHADES[i]+'%')}
  const info=document.createElement('span');info.className='slide-info';
  if(g.name){const n=document.createElement('span');n.className='slide-name';n.textContent=g.name;info.append(n)}
  else if(!wide)info.innerHTML='<span class="blank-name"></span><span class="sr">遊戲待放</span>';
  if(g.season)info.prepend(seasonTag(g));
  if(live){const b=document.createElement('span');b.className='slide-go';b.textContent='看介紹';info.append(b)}
  el.append(info);el.setAttribute('aria-roledescription','投影片');if(!live)el.setAttribute('role','group');
  el.setAttribute('aria-label',`${i+1}／${list.length} ${g.name||(live?'遊戲':'遊戲待放')}${g.season?`（${g.season}）`:''}`);el.draggable=false;
  box.append(el);
  const d=document.createElement('button');d.type='button';d.setAttribute('aria-label',`第 ${i+1} 支`);d.onclick=()=>go(i,i<now?-1:1,true);dots.append(d);
  return el;
});
if(slides.length<2)hero.querySelectorAll('.arrow,.hero-bar').forEach(e=>e.hidden=true);

let now=0,cancel=null,seed=1,want=0;
function mark(i){now=i;slides.forEach((s,k)=>{s.classList.toggle('on',k===i);s.inert=k!==i});[...dots.children].forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}
function go(i,dir=1,byUser=false){
  i=(i+slides.length)%slides.length;const id=++want;if(i===now)return;
  const wait=load(i);if(wait){clearTimeout(timer);Promise.race([wait,new Promise(r=>setTimeout(r,2500))]).then(()=>{if(id===want)turn(i,dir,byUser)});return} // 圖還沒好就先等，最多 2.5 秒
  turn(i,dir,byUser);
}
function turn(i,dir,byUser){
  if(cancel)cancel();
  box.setAttribute('aria-live',byUser?'polite':'off');
  const old=slides[now],refocus=document.activeElement===old;
  const bolt=!reduced.matches&&hero.offsetWidth>0&&!document.hidden&&flash();hero.classList.toggle('fade',!bolt); // 連按太快就改成淡入，不再閃
  if(bolt)split(old,dir);
  mark(i);load((i+1)%slides.length);if(refocus)slides[i].focus({preventScroll:true});restart();
}
/* 舊封面複製成左右兩半，各自沿裂線裁切後滑開 */
function split(old,dir){
  const w=hero.offsetWidth,h=hero.offsetHeight,X=v=>(dir>0?v:1-v)*w,k=seed++*31;
  const line=jag([[X(.72),-34],[X(.585),h*.28],[X(.55),h*.52],[X(.4),h*.76],[X(.3),h+34]],k);
  const at=y=>line.reduce((a,p)=>Math.abs(p[1]-y)<Math.abs(a[1]-y)?p:a),r=Math.min(w*.16,h*.4),b1=at(h*.28),b2=at(h*.52);
  const twigs=[jag([b1,[b1[0]+r*.7,b1[1]+h*.12],[b1[0]+r,b1[1]+h*.3]],k+1),jag([b2,[b2[0]-r*.6,b2[1]-h*.08],[b2[0]-r,b2[1]-h*.26]],k+2)];
  const halves=[-1,1].map(d=>{const e=document.createElement('div'),c=old.cloneNode(true),x=d<0?-20:w+20;e.className='half';e.inert=true;e.setAttribute('aria-hidden','true');e.append(c);c.classList.add('on');
    e.style.clipPath='polygon('+[[x,-34],...line,[x,h+34]].map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join()+')';box.append(e);return{d,e,c}});
  const debris=makeDebris(line,32,k+3,.8),start=performance.now(),rise=dir*Math.min(18,h*.03),far=w*.75;let raf=0;
  cancel=()=>{cancelAnimationFrame(raf);halves.forEach(x=>x.e.remove());fit(fx,w,h);cancel=null};
  const frame=t0=>{
    const t=Math.max(0,(t0-start)/1000);if(t>=DURATION){cancel();return}
    const g=fit(fx,w,h),out=1-(1-prog(t,.16,.38))**3,move=prog(t,.38,DURATION)**3*far+out*14,hot=t<.1?0:1-prog(t,.42,1.05);
    for(const{d,e,c}of halves){const dx=d*move,dy=-d*rise*out;e.style.transform=`translate(${dx}px,${dy}px)`;c.style.transform=`scale(${1+2.2*Math.abs(rise)/h*out})`; // 稍微放大，錯開時上下才不會露縫
      
      if(t>.16){rim(g,line,16,dx-d*5,dy+3)}
      glow(g,line,2.4,hot*.8,dx,dy)}
    if(t<.4){const a=1-prog(t,.18,.4);glow(g,part(line,prog(t,0,.11)),4.6,a);twigs.forEach(l=>glow(g,part(l,prog(t,.06,.14)),2.2,a*.8))}
    drawDebris(g,debris,t-.14);raf=requestAnimationFrame(frame);
  };
  frame(start);
}

/* ---- 自動播放：下面任何一項成立就停 ---- */
const hold={user:reduced.matches,hover:false,focus:false,hidden:document.hidden,away:false,intro:true};
let timer=0;
function restart(){clearTimeout(timer);hero.classList.toggle('is-paused',hold.user);pause.setAttribute('aria-label',hold.user?'播放輪播':'暫停輪播');
  if(slides.length>1&&!Object.values(hold).some(Boolean))timer=setTimeout(()=>go(now+1),STAY)}
function set(k,v){if(hold[k]!==v){hold[k]=v;restart()}}
pause.onclick=()=>set('user',!hold.user);
hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')set('hover',true)});
hero.addEventListener('pointerleave',()=>set('hover',false));
hero.addEventListener('focusin',e=>set('focus',e.target.matches(':focus-visible')));
hero.addEventListener('focusout',()=>set('focus',false));
document.addEventListener('visibilitychange',()=>{set('hidden',document.hidden);if(document.hidden&&cancel)cancel()});
new IntersectionObserver(e=>set('away',e[e.length-1].intersectionRatio<.35),{threshold:[0,.35,.7]}).observe(hero);
addEventListener('resize',()=>{if(cancel)cancel()});
hero.querySelector('.prev').onclick=()=>go(now-1,-1,true);
hero.querySelector('.next').onclick=()=>go(now+1,1,true);
hero.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;go(now+d,d,true)}});

/* 手指滑動 */
let down=null,swiped=false;
hero.addEventListener('pointerdown',e=>{swiped=false;down=e.pointerType!=='mouse'&&e.isPrimary?[e.clientX,e.clientY]:null});
addEventListener('pointerup',e=>{if(!down||!e.isPrimary)return;const x=e.clientX-down[0],y=e.clientY-down[1];down=null;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.2){swiped=true;const d=x<0?1:-1;go(now+d,d,true)}});
addEventListener('pointercancel',()=>down=null);
hero.addEventListener('click',e=>{if(swiped){e.preventDefault();e.stopPropagation();swiped=false}},true);

mark(0);load(0);restart();
Promise.resolve(window.introDone).then(()=>{set('intro',false);const next=()=>load(1%slides.length);document.readyState==='complete'?next():addEventListener('load',next,{once:true})});
})();
