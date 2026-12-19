const chalkLessons={
 数学:['二次函数 · 顶点式','y = a (x − h)² + k ， a ≠ 0','对称轴 x = h　　顶点 (h, k)'],英语:['Present perfect','have / has + past participle','I have finished my notes.'],语文:['比喻与拟人','比喻：月亮像一只银盘。','拟人：晚风轻轻敲着窗。'],物理:['匀变速直线运动','v = v₀ + at','x = v₀t + ½at²'],化学:['质量守恒 · 配平','2H₂ + O₂  →  2H₂O','反应前后各元素原子个数相等'],阅读:['精读练习','找出关键句，圈出论据。','用一句话概括作者的观点。'],写作:['从场景开始','写下一个细节、一种声音。','让动作代替抽象的形容。'],历史:['时间与证据','梳理事件的起因、经过和影响。','对照史料，区分事实与观点。'],生物:['细胞的基本结构','细胞膜控制物质进出。','细胞核是遗传信息库。'],地理:['经度与地方时','经度每相差 15°，地方时差 1 小时。','东经 105° 为 9 时，东经 120° 为 10 时。'],政治:['材料分析','提炼观点，寻找对应材料。','结合事实说明理由。'],编程:['循环与条件','for (let n = 1; n <= 5; n++)','    console.log(n * n)'],美术:['观察与起稿','先确定比例和轮廓。','找到亮面、灰面和暗面。']};
function boardText(name,min,custom=''){
 const self=/^自习(课)?$/.test(name.trim()),key=Object.keys(chalkLessons).find(k=>name.includes(k));
 return {label:self?'自习':name,time:min+' 分钟',lines:self?[]:(custom.trim()?custom.trim().split(/\n/).filter(Boolean).slice(0,3):chalkLessons[key]||[name+' · 课堂任务','梳理一个核心概念，举例说明。','合上资料，复述本节要点。'])}
}
function chalkWriter(mat){let last='',lastClock=null,want=-1;const c=mat.map.image,g=c.getContext('2d'),w=c.width,h=c.height;
 const base=document.createElement('canvas');base.width=w;base.height=h;const bg=base.getContext('2d');
 function clock(sec){
  if(sec===lastClock)return;lastClock=sec;g.drawImage(base,0,0);
  if(sec>=0){
   const n=Math.max(0,Math.floor(sec)),t=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
   g.fillStyle='#fff6d0a6';g.fillRect(84,330,412,3);
   g.textAlign='left';g.font='500 32px "Kaiti SC","STKaiti","Songti SC",serif';g.fillStyle='#d7ecdf';g.fillText('距下课',84,420);
   g.font='600 78px "DIN Alternate","Helvetica Neue",sans-serif';g.fillStyle='#ffe7a8';g.fillText(t,196,432);
  }
  mat.map.needsUpdate=true;
 }
 const draw=(name,min,custom)=>{let content=boardText(name,min,custom),id=JSON.stringify(content);if(id===last){if(want>=0&&lastClock!==want)clock(want);return}last=id;
 let a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'#416057');a.addColorStop(1,'#203935');g.fillStyle=a;g.fillRect(0,0,w,h);
 function pen(str,x,y,lim,size,color='#f3f3de'){g.font=`500 ${size}px Kaiti SC,STKaiti,Songti SC,serif`;g.fillStyle=color;g.fillText(str,x,y,lim)}
 const {label,time,lines}=content;g.textAlign='left';pen(label,78,144,510,93);pen(time,85,282,455,68,'#ffe7a8');g.fillStyle='#fff6d09c';g.fillRect(84,183,412,4);
 if(lines.length){g.fillRect(595,58,2,345);lines.forEach((t,i)=>pen(t,658,122+i*116,825,i?52:57,i?'#f4f4e5':'#fada9e'))}
 for(let i=0;i<24000;i++){g.fillStyle=i%2?'#ffffff0a':'#20393528';g.fillRect(Math.random()*w,Math.random()*h,Math.random()*10,2)}
 bg.drawImage(c,0,0);lastClock=null;if(want>=0)clock(want);mat.map.needsUpdate=true;
 };
 draw.clock=sec=>{want=sec;clock(sec)};
 return draw;
}
