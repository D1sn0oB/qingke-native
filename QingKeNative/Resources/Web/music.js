var track=-1;
const qkSound=(()=>{
// 每四小节一个乐句。首数字为低音级数，其后是八分音符网格，- 延音，. 留白。
const songs=[
 ['窗边慢板','毡音钢琴',60,72,'piano','02132432',
  '13-5-6-5- 32-3-5--- 61-3-5-32 42---1-.- 46-5-3-1- 33-2-.-5- 22-4-3-2- 55---.-2- 13-5-6-5- 37-5-3--- 68-7-6-5- 46---3-.- 24-6-5-4- 13-5-3--- 52-3-5-72 11-----..'],
 ['午后手记','尼龙拨弦',62,88,'nylon','0-231-32',
  '15--3.235 66-5-3-.- 41-3.5-6- 52---.35- 36-5.3-2- 61-3-6--- 24--3.212 55---.-.- 18--7.565 63-5-6-.- 46-8.6-5- 35---.32- 24-6.4-3- 52-5-7--- 18--5.321 11---....'],
 ['潮汐','弦乐长音',58,58,'pad','0---2---',
  '65---3--- 46-----5- 13---2-1- 52------- 64-3---5- 46---8--- 37-----5- 52---..3- 46---5-6- 18-----7- 65---3--- 26---4--- 43-1----- 52---5--- 13------- 11-----..'],
 ['纸船圆舞','八音盒',59,82,'box','0-23-2',
  '13-5-8- 57--52- 61-3-6- 35---.. 46-54-3 13--51- 22-4-6- 55---.. 18-75-3 57--52- 66-53-1 33---.. 44-6-8- 57--52- 13-2-1- 11---..'],
 ['竹影','箫与筝',57,65,'flute','01-32--1',
  '21--2-3-- 65---6-5- 13-2-1--- 56-----.. 25--6-8-- 66-5----- 43---2-1- 52---.12- 23--5-6-- 68---9-8- 16-5-3--- 52-----.. 43--2-1-- 15---3-2- 61------- 66-----..'],
 ['星河夜航','暖电琴',61,68,'ep','0-1324',
  '43--56- 18---5- 37--53- 65---.. 46-3-1- 13--25- 22-4-6- 55---.. 48--65- 19---8- 37--53- 66---.. 24-3-2- 55--32- 13-5-1- 11---..']
];
const nature=['下雨','溪水','海浪','林风'];
const timbre={ // 起音、保持比例、泛音
 piano:[.019,.24,1,.35,.16,.065,.024],nylon:[.012,.16,1,.47,.08,.11,.045],
 pad:[.59,.79,1,.27,.19,.08,.047,.02],box:[.015,.13,1,.08,.022,.105],
 flute:[.14,.73,1,.11,.16,.025],ep:[.046,.38,1,.12,.28,.02,.06],bass:[.06,.32,1,.38,.09]
};
let c,noise,waves={},timer,ready=false,away=false,lastActive=-Infinity;
const bus=[null,null,null], keys=['vol','natureVol'], wanted=[-1,-1];
const volume=j=>Number.isFinite(s[keys[j]])?Math.max(0,Math.min(1,s[keys[j]])):(j?.38:.5);
const selected=()=>wanted[0]>=0||wanted[1]>=0;
const expired=()=>s.run&&!s.run.left&&s.run.end<=Date.now();
// ui.js 后加载。仅用户选择和停止改变意图；课程、音量和意图使用同一次存档。
function load(){
 if(ready)return true;
 if(typeof s==='undefined')return false;
 ready=true;
 const mix=s.audioMix;
 if(mix&&!expired()&&mix.lesson===(s.run?.t??null)){
  [songs,nature].forEach((list,j)=>{
   const i=mix.parts?.[j];if(Number.isInteger(i)&&i>=0&&i<list.length)wanted[j]=i;
  });
 }
 return true;
}
function remember(){
 if(selected())s.audioMix={parts:wanted.slice(),lesson:s.run?.t??null};else delete s.audioMix;
 try{save()}catch{}
}
let clock=0,misses=0,retried=false,needsTap=false,interrupted=false,position=0;
function resume(){
 if(!c||c.state==='closed')return;
 // WKWebView 的 resume 可能永不 settle，不能阻塞上课或把旧 Promise 链到新上下文。
 try{if(c.state!=='running')c.resume()?.catch(()=>{})}catch{}
 try{
  const src=c.createBufferSource();src.buffer=c.createBuffer(1,1,c.sampleRate);
  src.connect(c.destination);src.onended=()=>src.disconnect();src.start();
 }catch{}
}
function dispose(){
 const old=c;if(!old)return;
 old.onstatechange=null;
 const b=bus[0];
 if(b&&b.i===wanted[0]){
  // 扣除预排但尚未响起的拍子，不把后台的墙钟时间补进乐谱。
  position=Math.max(0,b.k-Math.ceil((b.next-old.currentTime)*songs[b.i][3]/30));
 }
 for(let j=0;j<3;j++)cut(j,true);
 c=null;waves={};noise=null;
 try{old.close()?.catch(()=>{})}catch{}
}
function connect(){
 const ctx=c=new (window.AudioContext||window.webkitAudioContext)();
 interrupted=false;
 ctx.onstatechange=()=>{
  if(ctx!==c||document.hidden||!selected())return;
  if(ctx.state!=='running'&&!interrupted){
   interrupted=true;
   if(!needsTap)resume();
  }
  sync();
 };
 resume();
}
function attach(){
 wanted.forEach((i,j)=>{
  if(i<0||bus[j]?.i===i)return;
  const b=channel(j,i);
  if(j)ambience(b);else{b.k=position;arrange(b)}
 });
}
function play(fresh=false,retry=false){
 if(expired()){stop();return false}
 retried=retry;misses=0;needsTap=false;
 try{
  if(fresh||c?.state==='closed')dispose();
  if(!c)connect();else if(c.state!=='running')resume();
  attach();clock=c.currentTime;
 }catch{
  dispose();needsTap=selected();
  if(!needsTap)try{toast('当前设备无法播放声音')}catch{}
 }
 sync();return !!c;
}
function unlock(){
 try{return load()&&play(needsTap||interrupted)}catch{return false}
}
// 两轨共用唯一时钟巡检和旋律排程。state 为 running 也可能停表，自动重建限一次。
function pulse(){
 if(!selected())return;
 if(expired()){stop();return}
 if(document.hidden){
  if(c?.state==='running'&&!needsTap)step();
  return;
 }
 const now=c?.currentTime,running=c?.state==='running';
 if(running&&now>clock){
  if(interrupted&&!retried)return play(true,true);
  clock=now;misses=0;interrupted=retried=false;
  if(needsTap){needsTap=false;sync()}
  step();return;
 }
 if(needsTap)return;
 if(!misses&&!running&&!interrupted){interrupted=true;resume()}
 if(c?.state!=='closed'&&++misses<3)return;
 if(!retried)return play(true,true);
 needsTap=true;sync();
}
function active(force=false){
 try{
  if(!load()||document.hidden)return;
  const now=Date.now(),refresh=away||(force&&now-lastActive>1500);
  away=false;
  if(expired()){stop();return}
  if(!selected()){
   if(c&&s.run&&s.bell&&c.state!=='running')resume();
   return;
  }
  // 前台旧图即使走时也可能无声。合并原生、visibility、pageshow、focus 的同一轮通知。
  if(!refresh&&(c||needsTap))return;
  lastActive=now;play(refresh);
 }catch{}
}
function background(){
 away=true;
 if(ready&&selected())remember();
}
window.qkAudioActive=()=>active(true);
document.addEventListener('visibilitychange',()=>document.hidden?background():active(true));
window.addEventListener('pagehide',()=>{background();dispose()});
window.addEventListener('pageshow',e=>active(e.persisted));
window.addEventListener('focus',()=>active(true));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>active());
else setTimeout(()=>active(),0);
function channel(j,i){
 const out=c.createGain();out.connect(c.destination);
 out.gain.value=j===2?1:volume(j);
 return bus[j]={i,out,live:new Set(),next:c.currentTime+.032,k:0};
}
function start(b,o,t,d,offset){
 b.live.add(o);o.onended=()=>{
  b.live.delete(o);o.disconnect();
  if(b===bus[2]&&!b.live.size){b.out.disconnect();bus[2]=null}
 };
 if(offset==null)o.start(t);else o.start(t,offset);
 if(d)o.stop(t+d);
}
function cut(j,hard=false){
 const b=bus[j];if(!b)return;
 bus[j]=null;
 const disconnect=()=>{try{b.out.disconnect()}catch{}};
 let end=0;
 if(!hard&&c.state==='running'&&!needsTap&&!interrupted)try{
  const now=c.currentTime,g=b.out.gain;
  g.cancelScheduledValues(now);g.setTargetAtTime(0,now,.012);end=now+.07;
 }catch{}
 if(end)setTimeout(disconnect,90);else disconnect();
 for(const o of b.live)try{o.stop(end)}catch{}
}
function stop(){
 ready=true;wanted.fill(-1);position=0;
 cut(0);cut(1);cut(2);needsTap=false;
 remember();sync();
}
function note(b,key,m,t,d,v){
 const [a,h,...partials]=timbre[key],o=c.createOscillator(),g=c.createGain();
 if(!waves[key])waves[key]=c.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]));
 o.setPeriodicWave(waves[key]);o.frequency.value=440*2**((m-69)/12);
 if(key==='flute'){
  o.detune.setValueAtTime(-11,t);o.detune.linearRampToValueAtTime(2,t+.17);
  o.detune.linearRampToValueAtTime(-4,t+d);
 }
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
 g.gain.exponentialRampToValueAtTime(v*h,t+a+(d-a)*(h>.5?.66:.34));
 g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(b.input||b.out);start(b,o,t,d+.01);
}
function ring(end){
 try{
  if(end&&selected())stop();
  if(!end&&selected())remember(); // 课前已选的两轨转入本节课，即使铃声关闭也要保存。
  cut(2);if(!s.bell)return;
  if(!c||c.state==='closed'){dispose();connect();attach()}
  else if(c.state!=='running')resume();
  const b=channel(2,0);
  (end?[72,67,69,64]:[64,67,69,72]).forEach((m,i)=>note(b,'box',m,b.next+i*.36,2.15,.15));
 }catch{cut(2,true)}
}
// 按音频时钟预排，后台恢复时不补播错过的拍子。
function step(){
 const b=bus[0];if(!b)return;
 const [,,root,bpm,key,pattern]=songs[b.i],size=pattern.length,beat=30/bpm;
 const pitch=n=>root+12*Math.floor(n/7)+[0,2,4,5,7,9,11][(n%7+7)%7];
 const now=c.currentTime;
 if(b.next<now)b.next=now+.025;
 while(b.next<now+1.3){
  const t=b.next,p=b.k%size,bar=Math.floor(b.k/size),line=b.score[bar%16];
  const bass=+line[0]-1-(+line[0]>=4?14:7),late=bar%16>=8;
  const v=(late?1:.9)*(bar%4===3?.86:1),sustain=key==='pad';
  if(+line[p+1]){
   let len=1;while(line[p+len+1]==='-')len++;
   const d=beat*len+(sustain?2.1:key==='flute'?.38:1.18);
   note(b,key,pitch(+line[p+1]-1),t,d,(sustain?.099:.13)*v*(p?.92:1));
  }
  if(pattern[p]!=='-'){
   const n=pitch(bass+[0,4,7,9,11][pattern[p]]);
   const instrument=['piano','nylon','pad','ep','nylon','ep'][b.i];
   note(b,!p&&!sustain?'bass':instrument,n,t+.014,!p?size*beat+1:sustain?3.9:1.85,(!p?.091:.055)*v);
  }
  // 第二段铺入内声部，隔轮在乐句尾做回应。
  if(!p&&(sustain||late))note(b,'pad',pitch(bass+9),t,size*beat+1.4,(sustain?.053:.026)*v);
  if(bar%32>=16&&bar%4===3&&p===size-2)note(b,'ep',pitch(bass+11),t,2.3,.044);
  b.next+=beat;b.k++;
 }
}
function arrange(b){
 b.score=songs[b.i][6].split(' ');
 const tone=b.input=c.createBiquadFilter(),echo=c.createDelay(),wet=c.createGain();
 tone.frequency.value=2350;tone.Q.value=-3;tone.connect(b.out);
 echo.delayTime.value=22.5/songs[b.i][3];wet.gain.value=.115;
 tone.connect(echo);echo.connect(wet);wet.connect(b.out);step();
}
// 共用白噪底材。不同频段独立起伏，水滴写入短循环，不逐滴创建音频节点。
function ambience(b){
 const rate=22050,t=c.currentTime;
 if(!noise){
  noise=c.createBuffer(1,rate*4,rate);
  const x=noise.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
 }
 const fade=c.createGain();fade.connect(b.out);fade.gain.value=0;fade.gain.setTargetAtTime(1,t,.21);
 function loop(buf,rateScale,dest){
  const src=c.createBufferSource();src.buffer=buf;src.loop=true;src.playbackRate.value=rateScale;
  src.connect(dest);start(b,src,c.currentTime,0,Math.random()*buf.duration);
 }
 function layer(hz,q,level,speed,depth,rateScale){
  const f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),a=c.createGain();
  f.type='bandpass';f.frequency.value=hz;f.Q.value=q;g.gain.value=level;
  a.gain.value=level*depth;lfo.frequency.value=speed;lfo.connect(a);a.connect(g.gain);
  f.connect(g);g.connect(fade);loop(noise,rateScale,f);start(b,lfo,c.currentTime);
 }
 switch(b.i){
  case 0:layer(490,.65,.26,.072,.15,.81);layer(1950,.8,.122,.108,.14,1);break;
  case 1:layer(400,1,.28,.31,.22,.75);layer(1210,1,.186,.72,.21,.89);break;
  case 2:layer(175,.67,.53,.105,.76,.82);layer(880,.56,.16,.109,.9,.68);layer(1700,.92,.064,.139,.9,.95);return;
  case 3:layer(220,1.1,.54,.064,.54,.67);layer(630,1.8,.22,.107,.51,.88);layer(1760,1.2,.075,.178,.67,1);return;
 }
 const rain=b.i===0,drops=c.createBuffer(1,rate*7,rate),x=drops.getChannelData(0);
 for(let i=0;i<(rain?520:210);i++){
  const pos=Math.floor(Math.random()*x.length),f=rain?660+Math.random()*1280:290+Math.random()*840;
  const len=Math.floor(rate*(.4+Math.random())*(rain?.042:.112)),v=(rain?.038:.055)*Math.random()**2;
  let phase=0;
  for(let n=0;n<len;n++){
   const r=n/len;phase+=6.283*f/rate*(1+r*(rain?.06:.53));
   x[(n+pos)%x.length]+=v*Math.min(1,r*24)*(1-r)**4*(rain?.34*Math.sin(phase)+Math.random()-.5:Math.sin(phase));
  }
 }
 const soft=c.createBiquadFilter();soft.frequency.value=2400;soft.Q.value=-4;soft.connect(fade);loop(drops,1,soft);
}
function select(j,i){
 if(!j)position=0;
 wanted[j]=i===wanted[j]?-1:i;
 remember();cut(j);
 if(wanted[j]>=0)unlock();else sync();
}
const icons=['M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.6 3.6 0 0 1 1 7M7 17l-1 3m6-4-1 4m6-3-1 3','M6 3c16 5-12 9 1 17M13 3c16 5-12 9 1 17','M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0','M3 8h9a3 3 0 1 0-3-3M2 12h16a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3'];
const eq='<i class="aq-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></i>';
function group(j,title){
 const vol=Math.round(volume(j)*100);
 return `<div class="aq-group" role="group" aria-label="${title}">
 <div class="aq-head"><b>${title}</b>${icon('M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12')}
 <input type="range" aria-label="${title}音量" min="0" max="100" value="${vol}" data-vol="${j}"><small>${vol}%</small>
 <button data-off="${j}" aria-label="停止${title}">停止</button></div>
 <div class="aq-grid aq-${j}">${(j?nature:songs).map((a,i)=>`<button data-part="${j}" data-id="${i}" aria-pressed="false"><span>${icon(j?icons[i]:'M7 5v14l11-7Z')}${eq}</span>${j?a:`<span>${a[0]}<small>${a[1]}</small></span>`}</button>`).join('')}</div></div>`;
}
const tap=document.createElement('button');
tap.type='button';tap.id='aq-resume';tap.className='glass';tap.textContent='轻点恢复声音';
tap.onclick=()=>{if(selected())unlock()};
function sync(){
 window.qkSetRain?.(wanted[1]===0);
 track=wanted[0]>=0?wanted[0]:wanted[1]>=0?songs.length+wanted[1]:-1;
 if(track<0){clearInterval(timer);timer=null;needsTap=false}
 else if(timer==null)timer=setInterval(pulse,350);
 if(needsTap){if(!tap.isConnected)document.body.append(tap)}else tap.remove();
 const el=document.getElementById('aq-mix');if(!el)return;
 el.querySelectorAll('[data-part]').forEach(a=>a.setAttribute('aria-pressed',String(wanted[a.dataset.part]===+a.dataset.id)));
 el.querySelectorAll('[data-off]').forEach(a=>a.disabled=wanted[a.dataset.off]<0);
 el.querySelector('[data-all]').disabled=track<0;
 const playing=track>=0&&!needsTap&&c?.state==='running';el.classList.toggle('aq-playing',playing);
 const names=[songs[wanted[0]]?.[0],nature[wanted[1]]].filter(Boolean);
 el.querySelector('[role=status]').textContent=track<0?'旋律可与环境音叠加':!playing?'轻点恢复声音':names.join(' ＋ ');
}
function open(){
 load();
 modal('课堂声音',`<div id="aq-mix"><div class="aq-now">${eq}<span role="status"></span><button data-all>全部停止</button></div>
 ${group(0,'轻音乐')}${group(1,'环境音')}
 <label>${icon('M3 17c3-3 2-5 2-7a7 7 0 0 1 14 0c0 2-1 4 2 7zM10 20q2 3 4 0')}上下课铃声<input type="checkbox" role="switch" ${s.bell?'checked':''}></label></div>`);
 const el=document.getElementById('aq-mix');
 el.onclick=e=>{
  const a=e.target.closest('button');
  if(!a){if(selected()&&(needsTap||c?.state!=='running'))unlock();return}
  const {all,off,part,id}=a.dataset;
  if(all!=null)stop();else if(off!=null)select(+off,-1);else select(+part,+id);
 };
 el.oninput=({target:a})=>{
  if(a.type!=='range')return;
  const j=+a.dataset.vol,v=+a.value/100;
  s[keys[j]]=v;a.nextElementSibling.textContent=a.value+'%';
  if(bus[j])bus[j].out.gain.setTargetAtTime(v,c.currentTime,.022);
 };
 el.onchange=({target:a})=>{
  if(a.type==='checkbox'){
   s.bell=a.checked;if(s.bell){if(unlock())ring(false)}else cut(2);
  }
  save();
 };
 sync();
}
const style=document.createElement('link');style.rel='stylesheet';style.href='audio.css';document.head.append(style);
return {open,unlock,stop,ring};
})();
function audioOn(){return qkSound.unlock()}
function music(){qkSound.open()}
function bell(end){qkSound.ring(end)}
function stopMusic(){qkSound.stop()}
