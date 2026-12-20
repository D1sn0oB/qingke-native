function makeStudio(){
const T=THREE,stage=document.querySelector('#stage'),r=new T.WebGLRenderer({canvas:stage,antialias:true,powerPreference:'low-power'}),world=new T.Scene(),eye=new T.PerspectiveCamera(64,1,.035,65),cube=new T.BoxGeometry(),raw=new T.PlaneGeometry(),mats={},groups=new Map();
const mat=(color)=>typeof color!='string'?color:mats[color]??(mats[color]=new T.MeshLambertMaterial({color}));
function mesh(g,m,x,y,z){let a=new T.Mesh(g,mat(m));a.position.set(x,y,z);world.add(a);return a}
function slab(x,y,z,w,h,d,c){let m=mat(c);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))}
function print(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshLambertMaterial({map:t})}
let wood=print(1024,512,(g,w,h)=>{g.fillStyle='#be926b';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle=Math.random()<.5?'#ffe2ae21':'#64391220';g.fillRect(Math.random()*1400-400,Math.random()*h,Math.random()*610,.3+Math.random()*1.4)}}),steel='#46484a',rail='#695542',paper='#eee7d5',wall='#dad7cc';
let chalk=print(1536,456,()=>{}),scribe=chalkWriter(chalk);
slab(0,1.95,-.09,10,4,.2,wall);slab(0,3.94,5,10,.1,11,'#e9e7df');slab(4.96,2,5,.15,4,11,wall);slab(0,1.78,.075,6.95,2.09,.11,rail);slab(0,1.78,.14,6.82,1.98,.04,chalk);slab(0,.69,.14,7.1,.065,.2,'#d2c5af');slab(0,.36,.9,2.35,.74,.64,'#81634c');slab(0,.77,.9,2.47,.09,.75,wood);
for(let j=0;j<43;j++)slab(0,-.065,j*.25,10,.12,.248,j%3?'#95765d':'#987b62');
for(let i=0;i<4;i++){let z=1.25+2.5*i;slab(-4.9,.4,z,.15,.8,2.5,wall);slab(-4.9,3.68,z,.15,.5,2.5,wall);slab(-4.89,2,z-1.25,.24,3.6,.24,wall);slab(-4.9,2,z,.09,3.2,.045,rail);slab(-4.9,2.69,z,.09,.042,2.5,rail);slab(-4.8,.81,z,.3,.07,2.5,rail);for(let x of [-2.8,0,2.8]){slab(x,3.55,z,1.88,.09,.28,'#9c9b93');slab(x,3.49,z,1.8,.035,.23,new T.MeshBasicMaterial({color:0xfff7e6}));slab(x,3.75,z,.025,.39,.025,steel)}}
const mood=campus({T,world,mesh,slab,print,mat,wood,rail,paper,wall,steel,groups});
for(let i=0;i<5;i++){slab(4.82,1.25,1+i*2,.08,2.5,1.94,'#8a725e');for(let j=0;j<6;j++){slab(4.56,.23+j*.37,1+i*2,.48,.045,1.94,rail);for(let k=0;k<12;k++){let h=.2+Math.random()*.12;slab(4.6,.25+j*.37+h/2, .19+i*2+k*.148,.33,h,.137,['#a5977e','#877970','#506269','#987268','#545758'][Math.floor(Math.random()*5)])}}}
const page=print(512,680,(g,w,h)=>{g.fillStyle='#fcf6e8';g.fillRect(0,0,w,h);g.fillStyle='#8e999e';for(let y=90;y<h;y+=26)g.fillRect(22,y,463,1);g.font='24px Georgia';g.fillText('CLASS NOTES',24,55)});
const coords=n=>[(n%5-2)*1.72,2.25+Math.floor(n/5)*1.68];
for(let n=0;n<20;n++){
 let [x,z]=coords(n);slab(x,.74,z,1.29,.065,.72,wood);slab(x,.59,z-.27,1.15,.24,.03,rail);slab(x,.415,z+.65,.52,.05,.46,wood);slab(x,.81,z+.88,.52,.21,.04,wood);
 for(let a of [-1,1])for(let b of [-1,1]){slab(x+a*.54,.36,z+b*.25,.037,.72,.037,steel);slab(x+a*.2,b>0?.4:.2,z+.65+b*.19,.027,b>0?.8:.4,.027,steel)}
 for(let a of [-1,1])slab(x+a*.119,.786,z,.236,.024,.316,page);
 slab(x+.27,.784,z,.012,.012,.21,'#283743');slab(x+.27,.784,z-.074,.013,.013,.024,'#d4b481');slab(x-.44,.795,z-.137,.24,.045,.31,n%2?'#8f6051':'#40585b');slab(x-.44,.795,z-.134,.23,.036,.312,paper);
}
for(let [m,arr] of groups){let batch=new T.InstancedMesh(cube,m,arr.length);arr.forEach((a,i)=>batch.setMatrixAt(i,a));batch.castShadow=true;batch.receiveShadow=true;world.add(batch)}
const volume=airLight(T,world);let sky=new T.HemisphereLight(0xfff9ee,0xdce6ee,1.72);world.add(sky);let light=new T.DirectionalLight(0xffe4bc,2.2);light.position.set(-8,4,6);light.target.position.set(0,0,4);world.add(light,light.target);light.castShadow=true;Object.assign(light.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:25});light.shadow.mapSize.set(1536,1536);light.shadow.normalBias=.014;light.shadow.bias=-.00025;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
const baseChildren=world.children.slice();
const places=buildPlaces({T,world});
const classroomCam=[0,2.45,9.35,0,-.19];
let activePlace='classroom', lastBoard=null;
let lastCountdown=-1, boardKey, busy=false, moving=0,rot=0,tilt=0,start=null,now=[0,2.45,9.35,0,-.19];
let curLight=0, rainTimer=0, curSeat=null, planeAnim=0, shadeOn=false;
function render(){eye.position.set(...now.slice(0,3));eye.rotation.set(now[4]+tilt,now[3]+rot,0,'YXZ');r.render(world,eye);window.prismFrame?.();}
function resize(){r.setPixelRatio(Math.min(1.5,devicePixelRatio));r.setSize(innerWidth,innerHeight,false);eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix();render()}resize();addEventListener('resize',resize);
function move(n,duration=1400){start=null;busy=true;let goal;curSeat=n;
 if(activePlace==='classroom'){if(n==null)goal=classroomCam.slice();else{let [x,z]=coords(n);goal=[x,1.23,z+.59,Math.atan2(x,z+2)*.46,-.286]}}
 else{const p=places[activePlace];p.setSeat?.(n);goal=(n!=null&&p.seatCam?p.seatCam(n):p.camera).slice()}
 rot=0;tilt=0;let from=now.slice(),time=performance.now();from[3]=goal[3]+Math.atan2(Math.sin(from[3]+rot-goal[3]),Math.cos(from[3]+rot-goal[3]));from[4]+=tilt;rot=tilt=0;cancelAnimationFrame(moving);function frame(t){let f=duration?Math.max(0,Math.min(1,(t-time)/duration)):1,k=f*f*(3-2*f);now=goal.map((v,i)=>from[i]+(v-from[i])*k);now[1]+=.54*Math.sin(f*Math.PI);render();if(f<1)moving=requestAnimationFrame(frame);else busy=false}frame(time)}
let dirty=false;
function queueFrame(){if(dirty)return;dirty=true;requestAnimationFrame(()=>{dirty=false;render()})}
stage.onpointerdown=e=>{
 if(!e.isPrimary||start||busy||e.button!==0)return;
 start={x:e.clientX,y:e.clientY,id:e.pointerId};try{stage.setPointerCapture(e.pointerId)}catch{}
};
stage.onpointermove=e=>{if(!start||e.pointerId!==start.id||busy)return;
 const clamp=(n,m)=>Math.max(-m,Math.min(m,n)),dx=clamp(e.clientX-start.x,95),dy=clamp(e.clientY-start.y,95);start.x=e.clientX;start.y=e.clientY;
 rot+=dx*.0034;tilt=clamp(now[4]+tilt+dy*.0031,1.35)-now[4];queueFrame()
};
function drop(e){if(!e||!start||start.id===e.pointerId)start=null}
for(let evt of ['lostpointercapture','pointercancel','pointerup'])stage.addEventListener(evt,drop);addEventListener('blur',()=>drop());document.addEventListener('visibilitychange',()=>drop());
function animTick(){planeAnim=0;if(activePlace!=='plane')return;places.plane.animate?.(performance.now()/1000);render();planeAnim=requestAnimationFrame(animTick)}
function place(key){
 if(!PLACES[key])key='classroom';
 if(key===activePlace){render();return}
 activePlace=key;
 if(planeAnim){cancelAnimationFrame(planeAnim);planeAnim=0}
 const inClass=key==='classroom';
 for(const o of baseChildren)o.visible=inClass;
 for(const k in places)places[k].group.visible=(k===key);
 boardKey=null;lastCountdown=-1;cancelAnimationFrame(moving);busy=false;start=null;rot=0;tilt=0;
 if(!inClass){places[key].setSeat?.(curSeat);places[key].plane&&0}
 now=(inClass?classroomCam:places[key].camera).slice();
 if(key==='plane'){places.plane.setShade(shadeOn);planeAnim=requestAnimationFrame(animTick)}
 if(lastBoard){ if(inClass)scribe(...lastBoard);else places[key].board(...lastBoard); }
 if(inClass)scribe.clock(lastCountdown);else places[key].countdown(lastCountdown<0?-1:lastCountdown);
 render();
}
return {move,place,shade(on){shadeOn=!!on;try{places.plane.setShade(shadeOn)}catch{}render()},countdown(sec){
 if(activePlace==='classroom'){if(sec===lastCountdown)return;lastCountdown=sec;scribe.clock(sec);render()}
 else{lastCountdown=sec;places[activePlace].countdown(sec);render()}
},board(name,min,msg){
 lastBoard=[name,min,msg];
 if(activePlace==='classroom'){let key=JSON.stringify([name,min,msg]);if(key!==boardKey){boardKey=key;scribe(name,min,msg);scribe.clock(lastCountdown);render()}}
 else{places[activePlace].board(name,min,msg);render()}
},light(i){
 curLight=i;
 if(activePlace==='classroom'){
  mood(i);volume(i);const slope=[[.49,-.18],[.28,.27],[.38,-.29]][i];light.position.set(-8,8*slope[0],4+8*slope[1]);r.shadowMap.needsUpdate=true;
  sky.intensity=[1.55,1.14,.99][i];light.intensity=[2.3,2.8,.67][i];light.color.set([0xffedcf,0xffba73,0xadc8ff][i]);sky.color.set([0xfff9ee,0xffe5c9,0xb3c7e8][i]);
 }else places[activePlace].light(i);
 render();
}}}
window.qkSetRain=on=>{window.qkRain=!!on;if(rainTimer){clearInterval(rainTimer);rainTimer=0}if(window.qkRain&&window.__qkRoom){rainTimer=setInterval(()=>{try{window.__qkRoom.light(curLight)}catch{}},320);try{window.__qkRoom.light(curLight)}catch{}}};
