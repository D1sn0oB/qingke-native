(()=>{
for(const row of [$('nav'),$('#slots')]){
 let drag=null,skip=false;const nav=row.tagName==='NAV';
 const select=x=>{const b=row.getBoundingClientRect();return Math.max(0,Math.min(4,Math.round((x-b.left-6)/(b.width-12)*(5)-.5)))};
 const original=()=>{if(nav){row.classList.remove('show');lens(row,-1)}else{let v=[25,40,45,60].indexOf(s.min);lens(row,v<0?4:v)}};
 row.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;skip=false;drag={rect:row.getBoundingClientRect(),x:e.clientX,y:e.clientY,id:e.pointerId,live:false};if(nav){row.classList.add('show');lens(row,select(e.clientX))}});
 row.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.live&&Math.abs(drag.x-e.clientX)>6){drag.live=true;row.setPointerCapture(e.pointerId);row.classList.add('dragging','show')}if(drag.live){const b=drag.rect,p=(e.clientX-b.left-6)*5/(b.width-12)-.5;
const pos=Math.min(4,Math.max(0,p)),index=Math.round(pos);if(index!==drag.i){lens(row,index);drag.i=index}
row.style.setProperty('--pos',pos+.13*Math.tanh(p-pos));}});
 row.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;let run=drag.live;drag=null;row.classList.remove('dragging');if(run){let i=select(e.clientX),b=row.getBoundingClientRect();lens(row,i);if(e.clientY<b.top-46||e.clientY>b.bottom+46)original();else {if(!nav&&i===4)original();row.querySelectorAll('button')[i].click()}skip=true;setTimeout(()=>skip=false,390)}});
 row.addEventListener('click',e=>{if(skip&&e.isTrusted){e.stopImmediatePropagation();e.preventDefault()}},true);
 row.addEventListener('pointercancel',()=>{drag=null;row.classList.remove('dragging');original()});
}
// WKWebView may forward a second touch as another pointer; do not let it claim the drag.
for(const name of ['pointerdown','pointermove','pointerup'])addEventListener(name,e=>{if(e.pointerType==='touch'&&!e.isPrimary){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}},true);
for(const name of ['gesturechange','gestureend'])addEventListener(name,e=>e.preventDefault(),{passive:false});
addEventListener('touchmove',e=>{if(e.touches.length>1&&!dlg.open&&e.cancelable)e.preventDefault()},{passive:false});
let head=$('.head'),d0=null,dy=0;
head.onpointerdown=e=>{if(!e.isPrimary||e.target.closest('button'))return;d0=e.clientY;dy=0;head.setPointerCapture(e.pointerId)};
head.onpointermove=e=>{if(d0==null)return;dy=Math.max(e.clientY-d0,0);dlg.style.translate=`0 calc(${dlg.matches(".chat,.setup")?"-50%":"0%"} + ${dy*.8}px)`;dlg.style.opacity=1-Math.min(.38,dy/730)};
head.onlostpointercapture=()=>{if(d0==null)return;d0=null;let from=dlg.style.translate;dlg.style.translate='';dlg.style.opacity='';if(dy>94)dlg.close();else if(!reduce)dlg.animate([{translate:from},{translate:dlg.matches('.chat,.setup')?'0 -50%':'0 0'}],{duration:350,easing:'cubic-bezier(.24,1.3,.44,1)'})};
$('#stage').addEventListener('webglcontextlost',()=>{body.classList.add('fallback');room=undefined;toast('三维画面暂停，已切换为静态取景')});
let playing=-2;setInterval(()=>{if(playing===track)return;playing=track;document.querySelectorAll('nav button:first-of-type,#prep button:first-child').forEach(btn=>btn.classList.toggle('sound',playing>=0))},450);
})();