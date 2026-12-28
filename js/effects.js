/* 閃電、裂線、碎石的共用工具，和封面的金色電弧外框 */
window.FX=(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const prog=(t,a,b)=>clamp((t-a)/(b-a));
const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* 把幾個轉折點變成鋸齒裂線 */
function jag(points,seed,amp=.24,levels=4){
  const r=random(seed);let line=points;
  for(let i=0,k=amp;i<levels;i++,k*=.95){
    const next=[line[0]];
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],o=(r()-.5)*2*k*(i?1:.4),t=.4+r()*.2;
      next.push([a[0]+(b[0]-a[0])*t-(b[1]-a[1])*o,a[1]+(b[1]-a[1])*t+(b[0]-a[0])*o],b);
    }
    line=next;
  }
  return line;
}
/* 線的前 f（0～1）段 */
function part(line,f){
  if(f>=1)return line;
  const len=line.map((p,i)=>i?Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]):0);
  let d=len.reduce((a,b)=>a+b,0)*f;const out=[line[0]];
  for(let i=1;i<line.length&&d>0;i++){const t=Math.min(1,d/(len[i]||1e-6)),a=line[i-1],b=line[i];out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);d-=len[i]}
  return out;
}
function trace(g,line,dx=0,dy=0,close=false){g.beginPath();line.forEach((p,i)=>i?g.lineTo(p[0]+dx,p[1]+dy):g.moveTo(p[0]+dx,p[1]+dy));if(close)g.closePath()}
const LAYERS=[[9,'255,140,25',.07],[5.5,'255,155,35',.13],[3,'255,180,60',.3],[1.4,'255,205,95',.75],[.6,'255,246,215',1]];
function glow(g,line,width,alpha,dx=0,dy=0,close=false){
  if(alpha<=.01||line.length<2)return;
  g.save();g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';trace(g,line,dx,dy,close);
  for(const[k,c,o]of LAYERS){g.lineWidth=width*k;g.strokeStyle=`rgba(${c},${o*alpha})`;g.stroke()}
  g.restore();
}
/* 全頁閃光限流：任何 1 秒內最多 3 次。要閃之前先問，回傳 false 就改用不閃的做法 */
const flashes=[];
function flash(){const t=performance.now();while(flashes.length&&t-flashes[0]>=1000)flashes.shift();return flashes.length<3&&!!flashes.push(t)}
/* 畫布大小對齊元素，回傳可用 CSS 像素作畫的 context */
function fit(canvas,w,h){
  const d=Math.min(devicePixelRatio||1,2),W=Math.round(w*d),H=Math.round(h*d);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return g;
}
/* 碎石 */
const chunks=new Image;chunks.src='assets/chunks.webp';
/* 裂面：沿裂線描一圈石頭斷面；dx、dy 跟著石塊移動 */
const face=new Image;face.src='assets/decor/top.webp';let facePattern=null;
function rim(g,line,w,dx=0,dy=0){
  if(!face.complete||!face.naturalWidth)return;
  facePattern=facePattern||g.createPattern(face,'repeat');facePattern.setTransform(new DOMMatrix([.5,0,0,.5,dx,dy]));
  g.save();g.lineJoin='round';trace(g,line,dx,dy);g.lineWidth=w+3;g.strokeStyle='#050506';g.stroke();g.lineWidth=w;g.strokeStyle=facePattern;g.stroke();g.strokeStyle='#8fa0b433';g.stroke();g.restore();
}
function makeDebris(line,count,seed,force=1){
  const r=random(seed);
  return Array.from({length:count},(_,i)=>{const p=line[Math.floor(r()*line.length)];
    return{t:r()*.12,life:.55+r()*.25,x:p[0],y:p[1],vx:(r()-.5)*560*force,vy:-240*r()*force,a:r()*6,w:(r()-.5)*14,k:i%8,s:4+r()**2*9}});
}
function drawDebris(g,list,t){
  if(!chunks.complete||!chunks.naturalWidth)return;
  for(const d of list){const u=t-d.t;if(u<0||u>d.life)continue;
    g.save();g.globalAlpha=clamp((d.life-u)/.18);g.translate(d.x+d.vx*u,d.y+d.vy*u+750*u*u);g.rotate(d.a+d.w*u);g.drawImage(chunks,d.k*128,0,128,128,-d.s,-d.s,d.s*2,d.s*2);g.restore()}
}

/* ---- 金色電弧：只有一張畫布，跟著目前滑過／聚焦／按住的封面 ---- */
const PAD=18,arc=document.createElement('canvas');arc.className='zap-fx';arc.setAttribute('aria-hidden','true');
let host=null,ring=[],size=[0,0],raf=0,born=0;
function makeRing(w,h,r){
  const o=[],corner=(cx,cy,a)=>{for(let k=0;k<=8;k++){const t=a+k/8*Math.PI/2;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r,Math.cos(t),Math.sin(t)])}},
  side=(x0,y0,x1,y1,nx,ny)=>{const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/4));for(let k=1;k<n;k++)o.push([x0+(x1-x0)*k/n,y0+(y1-y0)*k/n,nx,ny])};
  const x=PAD,y=PAD;corner(x+w-r,y+r,-Math.PI/2);side(x+w,y+r,x+w,y+h-r,1,0);corner(x+w-r,y+h-r,0);side(x+w-r,y+h,x+r,y+h,0,1);corner(x+r,y+h-r,Math.PI/2);side(x,y+h-r,x,y+r,-1,0);corner(x+r,y+r,Math.PI);side(x+r,y,x+w-r,y,0,-1);
  return o;
}
function drawArc(now){
  const w=host.clientWidth,h=host.clientHeight;
  if(w!==size[0]||h!==size[1]){size=[w,h];ring=makeRing(w,h,15)}
  const g=fit(arc,w+PAD*2,h+PAD*2),t=(now-born)/1000,a=reduced.matches?1:clamp(t/.12),n=ring.length;
  const noise=(k,s)=>Math.sin(k*.83+s*9)+Math.sin(k*1.9-s*13)*.7+Math.sin(k*.31+s*5)*.8;
  glow(g,ring.map(p=>[p[0]+p[2]*2,p[1]+p[3]*2]),1.2,.5*a,0,0,true);
  for(const o of[0,.5]){const head=(t*.55+o)%1*n,len=n*.34;
    for(let s=0;s<6;s++){const l=[];for(let k=Math.floor(len*s/6);k<=len*(s+1)/6;k++){const i=((Math.floor(head-k)%n)+n)%n,p=ring[i],m=Math.max(.8,2.8+noise(i,t)*1.6);l.push([p[0]+p[2]*m,p[1]+p[3]*m])}
      glow(g,l,2.5*(1-s/8),a*(1-s/7))}}
}
function loop(now){if(!host)return;drawArc(now);raf=reduced.matches?0:requestAnimationFrame(loop)}
function zap(li){
  if(li===host)return;
  if(host)host.classList.remove('zap');cancelAnimationFrame(raf);host=li;
  if(!li){arc.remove();return}
  li.classList.add('zap');li.append(arc);born=performance.now();loop(born);
}
function watchCards(grid){
  let timer=0;const find=e=>e.target.closest&&e.target.closest('.grid li');
  grid.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')zap(find(e))});
  grid.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')zap(null)});
  grid.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){clearTimeout(timer);zap(find(e))}});
  const off=e=>{if(e.pointerType!=='mouse'){clearTimeout(timer);timer=setTimeout(()=>zap(null),500)}};
  addEventListener('pointerup',off);addEventListener('pointercancel',off);
  grid.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))zap(find(e))});
  grid.addEventListener('focusout',()=>zap(null));
}
return{reduced,flash,clamp,prog,random,jag,part,trace,glow,fit,rim,makeDebris,drawDebris,watchCards,zap};
})();
