function campus({T,world,mesh,slab,print,mat,wood,rail,paper,wall,steel,groups}){
 // Close the room first, including the thin spaces between floorboards.
 slab(0,-.155,5,10.2,.12,10.6,'#604836');slab(0,2,10.32,10.1,4.2,.22,wall);slab(-4.9,2,10.11,.24,4,.48,wall);
 for(let side of [-1,1]){slab(side*4.78,.073,5.1,.09,.15,10.23,rail);slab(side*4.77,3.78,5.1,.14,.12,10.23,paper)}
 for(let z of [.025,10.16]){slab(0,.073,z,9.66,.15,.09,rail);slab(0,3.78,z,9.7,.12,.14,paper)}
 for(let j=0;j<=4;j++)slab(-4.82,2.11,j*2.5,.09,2.62,.14,'#b6aa99');
 for(let j=0;j<4;j++){
  const z=1.25+2.5*j;slab(-4.78,3.45,z,.24,.115,2.47,rail);
  for(let h=0;h<4;h++)slab(-4.765,3.34-h*.064,z,.155,.024,2.32,'#e7dfcf');
  slab(-4.77,.905,z,.065,.12,2.34,'#d6d2c5');slab(-4.77,1.34,z-.075,.052,.2,.034,steel)
 }
 slab(-3.48,1.31,10.13,1.48,2.62,.12,'#584839');slab(-3.48,1.28,10.05,1.31,2.53,.08,wood);slab(-3.48,1.8,10,1.03,1.05,.04,rail);slab(-3.48,1.8,9.975,.948,.96,.036,'#8c9fa4');slab(-3,1.05,9.965,.09,.3,.07,steel);slab(-3.08,1.08,9.88,.22,.045,.06,'#d9ba80');
 // Linen-backed exhibition board with pinned prints on the rear wall.
 slab(.12,1.98,10.15,4.08,1.61,.115,rail);slab(.12,1.98,10.07,3.97,1.51,.08,'#9d8162');
 for(let i=0;i<4;i++){
  const poster=print(268,360,(g,w,h)=>{g.fillStyle='#e7e4d8';g.fillRect(0,0,w,h);g.fillStyle=['#556a68','#867358','#516480','#9c6b51'][i];g.fillRect(18,18,232,239);g.fillStyle='#f3dcab';g.beginPath();g.arc(116+i*11,104,36,0,Math.PI*2);g.fill();for(let n=0;n<5;n++){g.fillStyle=`rgba(18,36,49,${.16+.05*n})`;g.beginPath();g.moveTo(18,257);for(let a=18;a<=250;a++)g.lineTo(a,148+14*n+Math.sin(.03*a+n+i)*29);g.lineTo(250,257);g.fill()}g.fillStyle='#424748';g.font='22px Georgia';g.fillText(['SPRING','SUMMER','AUTUMN','WINTER'][i],20,298);g.fillRect(20,319,156,2)});
  const obj=mesh(new T.BoxGeometry(.77,1.04,.02),poster,1.55-i*.96,2.01,10.01);obj.rotation.y=Math.PI;obj.rotation.z=[.04,-.045,.03,-.02][i];slab(1.55-i*.96,2.48,9.98,.045,.045,.035,'#883b25')
 }
 // Rear storage, brass pulls and clock.
 for(let i=0;i<3;i++) {let x=2.65+i*.64;slab(x,.51,9.98,.625,1.02,.42,wood);slab(x,.84,9.74,.12,.03,.07,steel)}
 slab(3.29,1.04,9.94,2,.06,.53,rail);
 let dial=print(256,256,(g)=>{g.fillStyle='#f1ead8';g.fillRect(0,0,256,256);g.translate(128,128);g.fillStyle='#273739';for(let j=0;j<12;j++){g.fillRect(-3,-116,6,17);g.rotate(Math.PI/6)}let d=new Date();g.rotate(Math.PI/6*(d.getHours()+d.getMinutes()/60));g.fillRect(-6,-66,12,82);g.rotate(Math.PI/30*d.getMinutes()-Math.PI/6*(d.getHours()+d.getMinutes()/60));g.fillRect(-3,-91,6,108)});
 const clock=mesh(new T.CircleGeometry(.31,48),dial,3.35,2.49,10.07);clock.rotation.y=Math.PI;mesh(new T.CircleGeometry(.34,48),rail,3.35,2.49,10.08).rotation.y=Math.PI;
 for(let z of [.95,3.45,5.95,8.45])slab(0,3.872,z,9.8,.08,.028,'#c1beb5');
 for(let i=0;i<3;i++)slab(-2.66+i*.19,.74,.2,.145,.028,.033,['#d9dfde','#ffe190','#e0bbac'][i]);slab(2.72,.76,.185,.32,.086,.113,wood);
 return outdoors(T,world,mesh)
}
function outdoors(T,world,mesh){
 const back=new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false});const dome=mesh(new T.SphereGeometry(54,48,28),back,0,0,5);dome.renderOrder=-2;
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const g=canvas.getContext('2d');back.map=new T.CanvasTexture(canvas);back.map.colorSpace=T.SRGBColorSpace;
 let skyRainSeed=3;
 function sky(i){let gr=g.createLinearGradient(0,235,0,606);gr.addColorStop(0,['#77a1c4','#535581','#111832'][i]);gr.addColorStop(.53,['#b9d4e2','#d89a88','#23365a'][i]);gr.addColorStop(.74,['#fff3d9','#ffd397','#465d7c'][i]);gr.addColorStop(1,['#d5dedc','#ae8d89','#243241'][i]);g.fillStyle=gr;g.fillRect(0,0,2048,1024);
 if(i===2){for(let k=0;k<2200;k++){g.fillStyle=`rgba(235,242,255,${.2+Math.random()*.65})`;g.fillRect(Math.random()*2048,Math.random()*490,Math.random()*1.8+.6,1.45)}}else if(window.qkRain){g.fillStyle='rgba(120,132,146,.55)';for(let b=0;b<26;b++){let x=Math.random()*2048,y=200+Math.random()*170;g.beginPath();for(let q=0;q<16;q++){g.ellipse(x+q*8,y-Math.random()*10,22+Math.random()*24,8+Math.random()*9,0,0,Math.PI*2)}g.fill()}}else{for(let b=0;b<43;b++) {let x=Math.random()*2048,y=260+Math.random()*190;g.fillStyle=i?'#ffd4c32e':'#ffffff32';g.beginPath();for(let q=0;q<15;q++){g.ellipse(x+q*7,y-Math.random()*8,15+Math.random()*18,3+Math.random()*6,0,0,Math.PI*2)}g.fill()}}
 if(window.qkRain){let seed=(skyRainSeed=(skyRainSeed+7919)%99991);const rr=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};g.lineCap='round';for(let k=0;k<520;k++){const x=rr()*2048,y=200+rr()*720,len=16+rr()*30,al=.14+rr()*.30;g.strokeStyle=`rgba(${i===2?'200,214,240':'222,232,242'},${al})`;g.lineWidth=1+rr()*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x-len*.26,y+len);g.stroke()}}
 back.map.needsUpdate=true}
 const sun=mesh(new T.SphereGeometry(1.5,32,22),new T.MeshBasicMaterial(),-35,11,5);
 const haze=document.createElement('canvas');haze.width=haze.height=128;let gg=haze.getContext('2d'),b=gg.createRadialGradient(64,64,2,64,64,63);b.addColorStop(0,'#fff6ce');b.addColorStop(.31,'#ffefba47');b.addColorStop(1,'#ffffff00');gg.fillStyle=b;gg.fillRect(0,0,128,128);let halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(haze),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));world.add(halo);
 const single=new T.BoxGeometry(),flat=(c)=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide}),hill=[flat('#889692'),flat('#6f8274')];
 for(let j=0;j<2;j++){let geo=new T.PlaneGeometry(78,14,145,1);let pos=geo.attributes.position;for(let n=0;n<146;n++){let a=n+j*11;pos.setY(n,6-j*1.9+Math.sin(.16*a)*1.1+Math.cos(.42*a)*.42+Math.random()*.33)}mesh(geo,hill[j],-29+6*j,-1,5).rotation.y=Math.PI/2}
 let arr=new Map();function part(m,x,y,z,w,h,d){if(!arr.has(m))arr.set(m,[]);arr.get(m).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))}
 const fac=flat('#c4b3a0'),floor=flat('#e4ded1'),glass=flat('#7d979f'),lit=flat('#b8cfce'),turf=flat('#9ea585'),road=flat('#c6b8a1');part(turf,-19,-3.07,5,37,.1,84);part(road,-9,-3,5,3,.06,84);
 for(let j=0;j<6;j++){let z=-19+j*9.2,height=[4,3,3,2,4,3][j];let x=-14-j%2*2;part(fac,x,-3+height*.75,z,4,height*1.5,8.5);for(let k=0;k<height;k++){let y=k*1.5-2.25;part(floor,x+2.08,y+.7,z,.4,.13,8.76);for(let n=0;n<9;n++){let zz=z-3.86+n*.965;part((k+n+j*2)%4===0?lit:glass,x+2.012,y,zz,.1,.89,.73);part(floor,x+2.07,y,zz,.05,.9,.033)}}part(fac,x-1,height*1.5-2.51,z+.54,1.8,.95,1.5);part(floor,x-1,height*1.5-2.01,z+.54,2,.09,1.8)}
 for(let [m,a] of arr){let inst=new T.InstancedMesh(single,m,a.length);a.forEach((q,i)=>inst.setMatrixAt(i,q));world.add(inst)}
 return i=>{sky(i);sun.position.set(-34,[14,8,12][i],[4,-1,10][i]);sun.scale.setScalar([.78,.98,.63][i]);sun.material.color.set(['#fff9dc','#fff0b7','#f4f8ff'][i]);halo.position.copy(sun.position);halo.scale.setScalar([16,21,9][i]);halo.material.color.set(['#fff1ce','#ffb76e','#bbe0ff'][i]);[...hill,fac,floor,glass,lit,turf,road].forEach((m,n)=>m.color.set([['#9fadb0','#748d83','#cfc1a8','#ece4d9','#7897a2','#a0c5cd','#8c9c78','#d4c1ad'],['#aa8587','#74686b','#b98466','#f4c696','#786273','#ffda96','#726655','#c18d68'],['#304361','#28334b','#2a3346','#485267','#1f293b','#ffd490','#192737','#404757']][i][n]))}
}
