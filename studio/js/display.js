window.studioDisplay=K=>{
 const {T,scene,group,box,mesh,mat,canvas,hot,cyl,ao}=K;
 const g=group(scene),frame=mat(0x151419,.36,.27),steel=mat(0x6a6767,.32,.76);
 box(g,frame,1.172,.675,.034,0,1.313,-.2,.013);
 box(g,frame,.805,.419,.066,0,1.31,-.226,.031);
 box(g,steel,.079,.413,.054,0,1.025,-.254,.005);
 box(g,steel,.424,.021,.247,0,.811,-.237,.009);
 box(g,frame,.427,.006,.246,0,.804,-.237,.002);
 const pin=new T.MeshBasicMaterial({color:0xf36d3f});
 box(g,pin,.009,.002,.002,.551,.984,-.182);
 ao(g,0,.8006,-.26,.688,.444,.65);
 const logo=canvas(1536,864,(c,w,h)=>{
  const p=c.createLinearGradient(0,0,w,h);p.addColorStop(0,'#130509');p.addColorStop(.28,'#340405');p.addColorStop(.7,'#a91e0c');p.addColorStop(1,'#120203');
  c.fillStyle=p;c.fillRect(0,0,w,h)
 });
 const ctx=logo.image.getContext('2d'),W=1536,H=864;
 let updated=-100;
 function label(t,progress=0){
  if(!progress && Math.abs(t-updated)<.06)return;
  updated=t;
  const g=ctx.createLinearGradient(130,20,1250,864);
  g.addColorStop(0,'#1a0608');g.addColorStop(.37,'#410606');g.addColorStop(.86,'#bc2007');g.addColorStop(1,'#540a06');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(1236+102*Math.sin(.43*t),760+192*Math.cos(.31*t));
  ctx.scale(1.43,.76);ctx.rotate(-.42);
  let f=ctx.createRadialGradient(0,0,0,0,0,1040);
  f.addColorStop(0,'#160304');f.addColorStop(.29,'#2c0503');f.addColorStop(.32,'#681208');f.addColorStop(.432,'#f5360d');f.addColorStop(.457,'#ff6332');f.addColorStop(.5,'#dc2909');f.addColorStop(.612,'#8f1206');f.addColorStop(1,'#61070700');
  ctx.fillStyle=f;ctx.fillRect(-1100,-1100,2200,2200);
  for(let j=0;j<73;j++){ctx.strokeStyle='rgba(255,165,103,'+(.10+Math.sin(j*.87+t*.36)*.079)+')';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(0,0,200+j*9,0,Math.PI*2);ctx.stroke()}
  ctx.restore();
  // Fold the name in camera time. The N and R stay opaque until the header takes over.
  const compress=Math.max(0,Math.min(1,(progress-.1)/.51));
  const q=compress*compress*(3-2*compress);
  ctx.save();ctx.globalAlpha=1-q;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffe8cf';ctx.font='660 43px "Inter Tight",sans-serif';
  ctx.letterSpacing='9px';ctx.fillText('W E L C O M E',W*.5,143);ctx.letterSpacing='-8px';
  ctx.font='400 286px Anton, sans-serif';ctx.shadowColor='#ffbd8538';ctx.shadowBlur=30;
  if(q===0)ctx.fillText('NICK RIOS',W*.5,410);
  else if(progress<=.7){
   ctx.textAlign='left';
   const name='NICK RIOS',left=(W-ctx.measureText(name).width)*.5;
   for(const i of [8,7,6,3,2,1,0,5]){
    const hero=i===0||i===5;
    const x=left+ctx.measureText(name.slice(0,i)).width;
    ctx.save();
    ctx.globalAlpha=hero?1:1-q;
    ctx.translate(x*(1-q)+q*(i>=5?W*.5:W*.5-133),410+((i%2?1:-1)*Math.sin(q*Math.PI)*22));
    ctx.transform(hero?1:1-q,0,-q*.105,1,0,0);
    ctx.fillText(name[i],0,0);ctx.restore()
   }
  }
  ctx.textAlign='center';ctx.shadowBlur=0;
  ctx.font='585 57px "Inter Tight",sans-serif';ctx.letterSpacing='0px';ctx.fillText('Enter portfolio',W*.5-20,712);
  const x=972+6*Math.sin(2*t);ctx.lineWidth=4;ctx.strokeStyle='#ffe8cf';ctx.beginPath();ctx.moveTo(x-15,725);ctx.lineTo(x+13,697);ctx.moveTo(x-13,697);ctx.lineTo(x+13,697);ctx.lineTo(x+13,723);ctx.stroke();
  ctx.restore();logo.needsUpdate=true
 }
 label(0);
 const screen=mesh(g,new T.MeshBasicMaterial({map:logo,toneMapped:false}),new T.PlaneGeometry(1.14,.64125),0,1.315,-.182);
 screen.castShadow=screen.receiveShadow=false;
 hot(g,'monitor');
 return {screen,label}
};
