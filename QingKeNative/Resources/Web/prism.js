/* 轻量玻璃：场景只低频采样一次；静态折射 5fps，拖动时只重绘指尖下的控件。 */
(()=>{
'use strict';
const stage=document.getElementById('stage');
if(!stage)return;
const list=()=>[...document.querySelectorAll('header button.glass,header #aiSetup,#prep button,#actions button.glass,#slots,nav.glass')];
const scratch=document.createElement('canvas'),scratchCtx=scratch.getContext('2d',{willReadFrequently:true});
const layers=new WeakMap();let pixels=null,sx=0,sy=0,active=null,raf=0,lastCapture=0,lastFull=0;
const clamp=(n,m)=>Math.min(m,Math.max(0,n));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function capture(){
 if(!stage.width||!stage.height||document.hidden||!scratchCtx)return;
 if(performance.now()-lastCapture<190)return;lastCapture=performance.now();
 const w=340,h=Math.round(340*innerHeight/innerWidth);
 try{
  if(scratch.width!==w||scratch.height!==h){scratch.width=w;scratch.height=h}
  scratchCtx.globalCompositeOperation='copy';scratchCtx.drawImage(stage,0,0,w,h);
  const data=scratchCtx.getImageData(0,0,w,h).data;let ok=false;for(let i=1;i<data.length;i+=76){if(data[i]>10){ok=true;break}}
  if(!ok)return;pixels=data;sx=w/innerWidth;sy=h/innerHeight;full();
 }catch{pixels=null;clear()}
}
function eligible(el){return el.matches('header button,#actions button,#prep button,#slots,nav.glass')}
function paint(el){if(!eligible(el))return;
 if(!pixels)return;
 const rect=el.getBoundingClientRect(),W=rect.width,H=rect.height;
 if(W<3||H<3||rect.bottom<0||rect.top>innerHeight)return;
 const isActive=active?.el===el,isStart=el.classList.contains('start'),isNav=el.matches('nav');
 const density=isNav?.19:isActive?.32:.24,w=Math.round(W*density),h=Math.round(H*density);
 if(w<2||h<2||w*h>38000)return;
 let layer=layers.get(el);
 if(!layer){const c=document.createElement('canvas'),g=c.getContext('2d');if(!g)return;c.className='prism-pixels';c.setAttribute('aria-hidden','true');layers.set(el,layer={c,g})}
 const {c,g}=layer;if(c.parentNode!==el)el.prepend(c);
 if(c.width!==w||c.height!==h||!layer.frame){c.width=w;c.height=h;layer.frame=g.createImageData(w,h)}
 const dest=layer.frame.data,sw=scratch.width,sh=scratch.height;
 const r=Math.min(H/2,W/2,radius(el)),rim=Math.min(r*.84,22);
 const px=isActive?clamp(active.x-rect.left,0,W):-9999,py=isActive?clamp(active.y-rect.top,0,H):-9999;
 for(let j=0;j<h;j++){
  const y=(j+.5)*H/h,ny=y-clamp(y-r,H-2*r)-r;
  for(let i=0;i<w;i++){
   const x=(i+.5)*W/w,nx=x-clamp(x-r,W-2*r)-r,d=Math.sqrt(nx*nx+ny*ny),edge=r-d,a=(j*w+i)*4;
   if(edge<0){dest[a+3]=0;continue}
   const t=clamp(1-edge/rim,0,1),bend=t*t*(1.55-.77*t);
   const dx=x-px,dy=y-py,q=clamp(1-(dx*dx+dy*dy)/4300,0,1),focus=q*q;
   const u=clamp(rect.left+x-nx*bend-dx*focus*.72,0,innerWidth-1)*sx;
   const v=clamp(rect.top+y-ny*bend-dy*focus*.72,0,innerHeight-1)*sy;
   const b=4*((v|0)*sw+(u|0));
   const gain=isStart?.98:.88+.21*t;
   dest[a]=clamp(pixels[b]*gain,0,255);dest[a+1]=clamp(pixels[b+1]*gain,0,255);dest[a+2]=clamp(pixels[b+2]*gain,0,255);
   dest[a+3]=Math.min(255,isStart?65*t+45*focus*t:38+125*bend+47*focus);
  }
 }
 g.putImageData(layer.frame,0,0);
}
function radius(el){return el.matches('#slots,nav,.glass:not(button)')?Math.min(el.getBoundingClientRect().height/2,34):26}
function clear(){for(const c of document.querySelectorAll('canvas.prism-pixels')){layers.delete(c.parentNode);c.remove()}active=null}
function full(){const t=performance.now();if(t-lastFull<140)return;lastFull=t;for(const el of list()){try{paint(el)}catch{}}}
function frame(){raf=0;if(!active)return;paint(active.el);raf=requestAnimationFrame(frame)}
function move(e){
 if(!active||e.pointerId!==active.id)return;active.x=e.clientX;active.y=e.clientY;
 active.el.style.setProperty('--pr-x',e.clientX-active.rect.left+'px');active.el.style.setProperty('--pr-y',e.clientY-active.rect.top+'px');
 if(!raf)raf=requestAnimationFrame(frame);
}
function release(e){if(!active||(e.pointerId!=null&&e.pointerId!==active.id))return;const el=active.el;el.classList.remove('wet');el.style.removeProperty('--pr-x');el.style.removeProperty('--pr-y');active=null;if(raf)cancelAnimationFrame(raf);raf=0;try{paint(el)}catch{}}
const p={capture:true,passive:true};
addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;const el=e.target.closest?.('header button,#actions button,#prep button,#slots,nav.glass,dialog button');if(!el)return;release({});const glass=el.matches('button')?el:el.closest('#slots,nav.glass')||el;active={el:glass,id:e.pointerId,x:e.clientX,y:e.clientY,rect:glass.getBoundingClientRect()};glass.classList.add('wet');move(e)},p);
addEventListener('pointermove',move,p);
for(const t of ['pointerup','pointercancel','lostpointercapture','blur'])addEventListener(t,release,p);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release({});else lastCapture=0});
setInterval(()=>{if(pixels)full()},210);

window.prismFrame=capture;window.prismReload=full;
})();
