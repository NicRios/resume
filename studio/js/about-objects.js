// The About stills use one shared WebGL canvas, only while a model is in motion.
(()=>{
'use strict';
const shots={
 deck:[[.34,.16,-.12],[.27,.84,1.2],26,.61],
 moto:[[0,-.1,.24],[.47,.18,1.17],27,.92],
 mask:[[0,-.12,.15],[.68,.62,1.22],27,.83],
 board:[[0,0,0],[.65,-.65,1.18],26,.85]
};
function studio(T){
 const r=new T.WebGLRenderer({alpha:true,antialias:true});
 const canvas=r.domElement;
 canvas.setAttribute('aria-hidden','true');
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 r.toneMapping=T.ACESFilmicToneMapping;
 const stage=new T.Scene(),box=new T.Scene(),models=new Map();
 // Same strip lights, reflections and lens positions as the original product shots.
 box.background=new T.Color(0x101018);
 function panel(pos,w,h,color,power){
  const m=new T.MeshBasicMaterial({color,side:T.DoubleSide});
  m.color.multiplyScalar(power);
  const p=new T.Mesh(new T.PlaneGeometry(w,h),m);
  p.position.set(...pos);p.lookAt(0,0,0);box.add(p)
 }
 panel([-2,2,1.5],1,4.5,0xfff0dd,7);
 panel([1.45,2,-1.75],4,2.4,0xfff8f1,9);
 panel([2.6,-.48,1],.4,5,0xf6f6ff,6);
 panel([-.72,-1.5,-1.8],2.6,.23,0xedf855,9);
 panel([-2,-.31,-1.1],.55,5,0xff4814,12);
 panel([0,3,.25],2,.32,0xfff0df,8);
 panel([2.5,.1,-.8],.18,4,0xffecd9,8);
 const pm=new T.PMREMGenerator(r);
 stage.environment=pm.fromScene(box,.01,.1,15).texture;
 pm.dispose();
 box.children.forEach(p=>{p.geometry.dispose();p.material.dispose()});
 function key(pos,color,intensity,shadow=false){
  const light=new T.DirectionalLight(color,intensity);
  light.position.set(...pos);stage.add(light);
  if(shadow){
   light.castShadow=true;light.shadow.mapSize.set(1024,1024);
   Object.assign(light.shadow.camera,{left:-.85,right:.85,top:.85,bottom:-.85,near:.1,far:9});
   light.shadow.bias=-.00014;light.shadow.normalBias=.0018;
  }
 }
 key([-2,2.5,1.7],0xfff4e5,2.7,true);
 key([2,.5,1],0xc8e3ff,.91);
 key([.73,.9,-1.4],0xe6f95d,3.5);
 key([-1.7,-.7,-1.0],0xff4914,2.25);
 function build(name){
  const [angles,direction,fov,exposure]=shots[name];
  const kit=studioKit(new T.Scene(),T);
  const model=({deck:()=>nrStereo(kit,true),moto:()=>nrShelf(kit,true),
    board:()=>nrCircuitBoard(kit),mask:()=>nrDiveMask(kit)})[name]();
  const prop=model.object||model.deck||model.bike;
  model.animate(0);
  if(name==='moto'||name==='deck'){
   prop.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material=o.material.clone(),hex=m.color.getHex();
    if(m.metalness>.2)m.roughness=Math.max(.17,m.roughness*.70);
    if(name==='moto'){
     if(hex===0x1c2123){m.color.set(0xd7230b);m.metalness=.48;m.roughness=.23}
     if(hex===0x6e3621)m.color.set(0x1b1616);
     if(hex===0xc3aa86)m.color.set(0xd9cbaf);
    }else{
     if(hex===0xb2a598)m.color.set(0x9b9b9b);
     if(m.emissiveMap){m.roughness=.49;m.metalness=.28;m.envMapIntensity=.2;m.color.set(0xffa89a)}
     else if(m.metalness>.2)m.envMapIntensity=.93;
    }
   })
  }
  const rig=new T.Group(),v=new T.Vector3(),bounds=new T.Box3();
  prop.position.set(0,0,0);prop.rotation.set(...angles,'ZXY');rig.add(prop);
  bounds.setFromObject(rig,true);
  prop.position.sub(bounds.getCenter(v));rig.scale.setScalar(1/bounds.getSize(v).length());
  rig.updateMatrixWorld(true);
  const camera=new T.PerspectiveCamera(fov,1,.02,9);
  camera.position.set(...direction).normalize().multiplyScalar(2.55);
  camera.lookAt(0,0,0);camera.updateMatrixWorld();
  // Frame once at rest. The fixed margin accommodates the record flip and bubbles.
  bounds.makeEmpty();
  rig.traverseVisible(o=>{
   if(!o.isMesh)return;
   const a=o.geometry.getAttribute('position');
   for(let i=0;i<a.count;i++)bounds.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).project(camera));
  });
  const s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
  const pad=Math.max(s.x,s.y)*1.064*.043;
  const w=s.x+pad,h=s.y+pad;
  return {rig,exposure,camera,animate:model.animate,frame(size,margin){
   const units=size/Math.max(w,h),width=Math.round(w*units*margin),height=Math.round(h*units*margin);
   camera.setViewOffset(units*2,units*2,units*(1+c.x)-width/2,units*(1-c.y)-height/2,width,height);
   r.setSize(width,height,false)
  }}
 }
 let active;
 function position(name,size,margin=1.44){
  if(active)stage.remove(active.rig);
  if(!models.has(name))models.set(name,build(name));
  active=models.get(name);
  stage.add(active.rig);active.frame(size,margin);r.toneMappingExposure=active.exposure;
 }
 function render(time){active.animate(time);r.render(stage,active.camera)}
 return {canvas,position,render}
}
const items=document.querySelectorAll('#about [data-model]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let shared,current,frame,tap,playingTap=false,failed=false;
function rest(){
 tap=null;playingTap=false;cancelAnimationFrame(frame);
 current?.classList.remove('moving');current=null
}
function start(item,once=false){
 if(reduce.matches||failed||document.hidden||current===item)return;
 rest();
 try{
  if(!shared)shared=studio(THREE);
  const size=Math.max(item.clientWidth,item.clientHeight)*Math.min(2,devicePixelRatio*1.24);
  shared.position(item.dataset.model,Math.min(960,size));
  item.append(shared.canvas);
  shared.render(0);
  current=item;playingTap=once;item.classList.add('moving');
  // Give the record time to flip, drop the needle and complete a full turn.
  const duration=item.dataset.model==='deck'?3.11:2.4;
  const startTime=performance.now();
  const draw=now=>{
   if(item!==current)return;
   const elapsed=Math.max(0,now-startTime)/1000;
   if(once&&elapsed>=duration){rest();return}
   shared.render(elapsed);
   frame=requestAnimationFrame(draw)
  };
  frame=requestAnimationFrame(draw)
 }catch(error){
  failed=true;rest();
  console.warn('Using stills for the About objects.',error)
 }
}
const visibility=new IntersectionObserver(entries=>{
 for(const e of entries)if(!e.isIntersecting&&e.target===current)rest()
});
for(const item of items){
 visibility.observe(item);
 item.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')start(item)});
 item.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')tap=e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 });
 item.addEventListener('pointermove',e=>{
  if(tap?.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)tap=null
 });
 item.addEventListener('pointerup',e=>{
  if(tap?.id!==e.pointerId)return;
  const {x,y}=tap;tap=null;
  if(Math.hypot(e.clientX-x,e.clientY-y)<=10)start(item,true)
 });
 // Touch sends pointerleave immediately after a tap. Only hover ends on leave.
 const leave=e=>{
  if(tap?.id===e.pointerId)tap=null;
  if(e.pointerType!=='touch'&&current===item)rest()
 };
 item.addEventListener('pointercancel',leave);
 item.addEventListener('pointerleave',leave);
}
document.querySelector('#page').addEventListener('scroll',()=>{
 tap=null;
 if(playingTap)rest()
},{passive:true});
reduce.addEventListener('change',rest);
document.addEventListener('visibilitychange',rest);
window.addEventListener('blur',rest);
})();
