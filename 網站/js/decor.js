/* 頂列下緣的雷帶：電流持續流動，分岔往下伸進大封面上緣。
   亮度平穩、不爆閃，所以不佔 FX.flash 的額度 */
(()=>{
'use strict';
const{reduced,clamp,prog,jag,part}=FX,R=(a,b)=>a+Math.random()*(b-a);
const top=document.querySelector('.top'),page=document.querySelector('.page'),band=document.createElement('canvas');
document.querySelector('.decor-over').append(band);

/* 白芯＋金色外光 */
const LAYERS=[[15,'255,140,25',.045],[7.5,'255,160,40',.11],[3.6,'255,190,80',.26],[1.8,'255,226,150',.65],[.85,'255,255,255',1]];
function stroke(g,l,w,a,from=0){
  if(a<.02||l.length<2)return;
  g.beginPath();l.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));
  for(let i=from;i<LAYERS.length;i++){const[k,c,o]=LAYERS[i];g.lineWidth=w*k;g.strokeStyle=`rgba(${c},${o*a})`;g.stroke()}
}
/* 由粗到細畫一條，末端變尖 */
function taper(g,l,w,a){const n=l.length,s=4;for(let i=0;i<s;i++)stroke(g,l.slice(Math.floor(n*i/s),Math.floor(n*(i+1)/s)+1),w*(1-i/s*.8),a*(1-i/s*.45))}

let W=0,Y=0,small=false,twigs=[];
function measure(){W=page.clientWidth;small=W<=860;Y=top.offsetHeight+7;twigs=Array.from({length:Math.round(9*(small?.5:clamp(W/1440,.7,1.3)))},()=>twig(true))}
const hash=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
/* 折線雜訊：沿 x 有稜有角，隨時間慢慢變形，不會整條跳動 */
function kink(x,t,s){const i=Math.floor(x),f=x-i,k=Math.floor(t),u=t-k,at=j=>hash(j,s+k*7)*(1-u)+hash(j,s+k*7+7)*u;return(at(i)*(1-f)+at(i+1)*f)*2-1}
const wave=(x,t,s)=>kink(x/92-t*.5,t*1.3,s)*.55+kink(x/31-t*1.1,t*2.1,s+1)*.3+kink(x/11,t*3,s+2)*.17;
function strand(t,s,amp){const l=[],n=small?7:9;for(let x=-10;x<=W+n;x+=n)l.push([x,Y+wave(x,t,s)*amp]);return l}
/* 分岔：多數往下，少數往上 */
function twig(first){
  const x=R(0,W),h=Math.random()<.78?R(46,small?90:135):-R(16,34),e=R(-1,1)*Math.abs(h)*.9,seed=()=>Math.random()*1e6|0;
  const l=jag([[0,0],[e*.35,h*.45],[e,h]],seed(),.3,4),m=l[Math.floor(l.length*.45)],d=Math.random()<.5?-1:1;
  return{x,l,b:jag([m,[m[0]+d*Math.abs(h)*.4,m[1]+h*.32]],seed(),.3,3),life:R(1,2),t:first?R(-.3,1):-R(0,.25),w:R(1.3,2.3)};
}
function draw(t,dt){
  const h=small?145:195,d=Math.min(devicePixelRatio||1,small?1.25:1.5),cw=Math.round(W*d),ch=Math.round(h*d),y0=Y-46;
  if(band.width!==cw||band.height!==ch){band.width=cw;band.height=ch;band.style.width=W+'px';band.style.height=h+'px'}
  band.style.top=y0+'px';
  const g=band.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(d,0,0,d,0,-y0*d);g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
  const k=small?.72:1,amp=small?14:21,main=strand(t,3,amp);
  stroke(g,main,2*k,.9);
  stroke(g,strand(t*1.2,40,amp*1.35),.75*k,.62,1);
  stroke(g,strand(t*.8,77,amp*1.6),.5*k,.5,2);
  /* 流動的電流：粗細沿線變化，亮點往兩邊跑 */
  for(let i=0;i<main.length-5;i+=4){const x=main[i][0],p=.5+.5*kink(x/150-t*1.7,t*.6,9),q=Math.max(0,kink(x/70+t*2.3,t,15)),v=p*p+q*.7;if(v>.3)stroke(g,main.slice(i,i+5),(1.3+3.2*v)*k,Math.min(1,v)*.9,1)}
  for(let i=0;i<twigs.length;i++){
    let b=twigs[i];b.t+=dt;if(b.t>b.life)b=twigs[i]=twig(false);if(b.t<0)continue;
    const a=prog(b.t,0,.12)*(1-prog(b.t,b.life*.6,b.life)),y=Y+wave(b.x,t,3)*amp,at=l=>l.map(p=>[p[0]+b.x,p[1]+y]),grow=prog(b.t,0,.2);
    taper(g,part(at(b.l),grow),b.w*k,a*.95);if(grow===1)taper(g,at(b.b),b.w*.6*k,a*.75);
  }
}

/* 進站動畫還在播、分頁在背景、頂列捲離畫面時都停；減少動態時只畫一張靜止的 */
let ready=false,seen=true,last=0,clock=R(0,50),raf=0;
function still(){measure();twigs.forEach((b,i)=>{b.t=b.life*.3;b.x=W*(i+.5)/twigs.length});draw(clock,0)}
function go(){if(!raf&&ready&&seen&&!document.hidden&&!reduced.matches){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(now){
  raf=0;if(!seen||document.hidden||reduced.matches)return;
  raf=requestAnimationFrame(tick);
  const gap=now-last;if(gap<(small?40:30))return; // 約 30fps 就夠，省電
  const dt=Math.min(.06,gap/1000);last=now;clock+=dt;draw(clock,dt);
}
still();
addEventListener('resize',still);
document.addEventListener('visibilitychange',go);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()}).observe(top);
reduced.addEventListener('change',()=>reduced.matches?still():go());
/* 石縫金光：看得到格子牆、分頁在前景時才動（減少動態由 css 關掉） */
const decor=document.querySelector('.decor'),shown=new Set;
const seams=()=>decor.classList.toggle('seams-on',ready&&shown.size>0&&!document.hidden);
const io=new IntersectionObserver(l=>{l.forEach(e=>shown[e.isIntersecting?'add':'delete'](e.target));seams()});
document.querySelectorAll('.wall,.soon,.detail').forEach(e=>io.observe(e));
document.addEventListener('visibilitychange',seams);
Promise.resolve(window.introDone).then(()=>{ready=true;go();seams()});
})();
