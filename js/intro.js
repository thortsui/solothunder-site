/* 進站：整面石牆被閃電劈開。點一下或按任意鍵跳過；要不要播由 index.html 開頭那段決定 */
(()=>{
'use strict';
const root=document.documentElement,gate=document.querySelector('.gate');
let finish;window.introDone=new Promise(r=>finish=r);
if(!root.classList.contains('intro')){finish();return}
const{flash,prog,jag,part,glow,trace,fit,makeDebris,drawDebris}=FX,DURATION=1.4;
let raf=0,over=false;
function end(){if(over)return;over=true;cancelAnimationFrame(raf);removeEventListener('keydown',end,true);removeEventListener('resize',end);root.classList.remove('intro');gate.remove();finish()}
gate.addEventListener('click',end);addEventListener('keydown',end,true);addEventListener('resize',end);
function play(){
  if(over)return;
  try{
    const w=innerWidth,h=innerHeight,c=w/2,s=Math.min(w*.05,46),[L,R]=gate.querySelectorAll('i'),canvas=gate.querySelector('canvas');
    const line=jag([[c+s*.8,-10],[c-s,h*.19],[c+s*.8,h*.4],[c-s,h*.62],[c+s*.5,h*.82],[c-s*.4,h+10]],13,.2,5);
    const near=y=>line.reduce((a,p)=>Math.abs(p[1]-y)<Math.abs(a[1]-y)?p:a),b=Math.min(w*.26,260);
    const side=[[-1,.19],[1,.4],[-1,.62],[1,.82]].map(([d,y],i)=>({d,l:jag([near(h*y),[near(h*y)[0]+d*b*.5,h*(y+.05)],[near(h*y)[0]+d*b,h*(y+.02+i%2*.06)]],20+i)}));
    const poly=(d)=>'polygon('+[[d<0?-20:w+20,-10],...line,[d<0?-20:w+20,h+10]].map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join()+')';
    const debris=makeDebris(line,60,9);gate.classList.add('cut');L.style.clipPath=poly(-1);R.style.clipPath=poly(1);
    const start=performance.now();flash();
    const frame=now=>{
      if(over)return;
      const t=Math.max(0,(now-start)/1000);if(t>=DURATION)return end();
      const p=prog(t,.34,1.36),ease=p<.5?4*p*p*p:1-(-2*p+2)**3/2,m=ease*(c+s*2+20),hot=1-prog(t,.9,1.36),g=fit(canvas,w,h);
      L.style.transform=`translateX(${-m}px)`;R.style.transform=`translateX(${m}px)`;
      for(const d of[-1,1]){
        if(m>0){trace(g,line,d*(m-5),4);g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#070605';g.stroke()}
        for(const x of side)if(x.d===d){const q=part(x.l,prog(t,.12,.3));trace(g,q,d*m);g.lineWidth=5;g.strokeStyle='#120a03';g.stroke();glow(g,q,1.8,hot*.85,d*m)}
        if(t>.18)glow(g,line,3,hot*.8,d*m);
      }
      if(t<.45)glow(g,part(line,prog(t,.03,.17)),6,1-prog(t,.22,.45));
      drawDebris(g,debris,t-.2);
      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);
  }catch(e){end()}
}
/* 等石頭圖好了再開始；網路慢最多等 0.8 秒 */
const img=new Image;img.src='assets/decor/stone.webp';
Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,800))]).then(play);
})();
