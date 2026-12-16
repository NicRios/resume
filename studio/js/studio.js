(()=>{
'use strict';
const $=q=>document.querySelector(q),list=q=>[...document.querySelectorAll(q)], T=THREE;
const studio=$('#studio'),site=$('#site'),page=$('#page'),view=$('#view'),menu=$('#choices'),peek=$('#peek'),label=$('#label'),audio=$('#sound'),slider=$('#clock');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), lerp=(a,b,r)=>a+(b-a)*r, ease=t=>t*t*t*(10-15*t+6*t*t);
let K,renderer,world,props,display,stereo,scene,camera,ray,aim,hover='',focal='',prev=-1,transition=null,mode='room',paused=reduce.matches,lamp=true,photons=1,hour=14.88,angle=0,lastLabel='',lastTime='',saved=null,cache=0;
const narrow=()=>innerWidth/innerHeight<.92;
const mainEye=()=>({yaw:narrow()?.048:.088,pitch:narrow()?.168:.126,dist:3.38,x:0,y:narrow()?1.286:1.36,z:-.185,
 fov:Math.max(36.8,Math.atan((narrow()?2.68:3.65)/(2*3.38*innerWidth/innerHeight))*360/Math.PI)});
let cam=mainEye(),wanted={...cam};
function apply(o){
 let c=Math.cos(o.pitch)*o.dist;
 camera.position.set(o.x+Math.sin(o.yaw)*c,o.y+Math.sin(o.pitch)*o.dist,o.z+Math.cos(o.yaw)*c);
 camera.position.x=clamp(camera.position.x,-3.05,3.05);
 camera.position.y=clamp(camera.position.y,.87,3.28);
 camera.lookAt(o.x,o.y,o.z);camera.fov=o.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function resize(){
 if(!renderer)return;
 const w=innerWidth,h=innerHeight;
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2220000/(w*h))));
 renderer.setSize(w,h,false);camera.aspect=w/h;
 let next=mainEye();cam.fov=wanted.fov=next.fov;
 if(mode==='site')saved=null;
 if(mode==='enter'&&transition){transition.target=heroEye();saved=null}
 if(mode==='exit'&&transition)transition.target=mainEye();
 if(mode==='room'&&focal){clearPeek();transition=null;cam={...next};wanted={...next}}
 apply(cam);cache=0
}
function move(target,ms,cb){
 transition={base:{...cam},target,start:performance.now(),ms:reduce.matches?0:ms,cb};wanted={...target};cache=0
}
// Project the four glass corners into screen space. The live HTML grows out of the display.
const corners=[[-.57,.320625],[.57,.320625],[.57,-.320625],[-.57,-.320625]];
function onGlass(){
 const outline=corners.map(([x,y])=>{
  const p=V(x,y+1.315,-.182).project(camera);
  return ((p.x+1)*50).toFixed(3)+'% '+((1-p.y)*50).toFixed(3)+'%'
 });
 site.style.clipPath='polygon('+outline.join(',')+')'
}
function pointMove(t){
 if(transition){
   let m=transition,u=m.ms?clamp((t-m.start)/m.ms,0,1):1,r=ease(u);
   for(const k in cam)cam[k]=lerp(m.base[k],m.target[k],r);
   if(mode==='enter'||mode==='exit'){
     const reveal=mode==='enter'?r:1-r;
     studio.style.opacity='1';
     site.style.opacity=String(clamp((reveal-.68)/.24,0,1));
     if(reveal>.65){apply(cam);onGlass()}
     if(mode==='enter'){
       m.entrance=reveal;
       if(reveal>.7&&!m.lifted&&m.ms&&!reduce.matches){
         m.lifted=true;
         const p=V(0,1.315,-.182).project(camera),edge=V(.57,1.315,-.182).project(camera);
         window.nrLiftMark((p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2,(edge.x-p.x)*innerWidth);
       }
       if(reveal>.84&&!site.classList.contains('open'))site.classList.add('open');
     }
   }
   if(u>=1){transition=null;m.cb?.()}
 }else{
   for(const k in cam)cam[k]=Math.abs(cam[k]-wanted[k])<.00003?wanted[k]:lerp(cam[k],wanted[k],reduce.matches?1:.19)
 }
 apply(cam)
}
function clockView(){
 const mins=Math.floor(hour*60)%1440;
 if(Number(slider.value)!==mins)slider.value=mins;
 const time=(Math.floor(mins/60)%12||12)+':'+String(mins%60).padStart(2,'0')+(mins<720?' AM':' PM');
 if(lastTime!==time){$('#nowTime').value=time;slider.setAttribute('aria-valuetext',time);lastTime=time}
}
function running(play){
 paused=!play;
 $('#pauseMark').setAttribute('d',paused?'M6 4L16 10 6 16Z':'M7 4v12M13 4v12');
 $('#pauseMark').style.fill=paused?'currentColor':'none';$('#pause').setAttribute('aria-label',paused?'Play time-lapse':'Pause time')
}
function tick(t){
 const dt=prev===-1?0:clamp((t-prev)/1e3,0,.25);prev=t;
 if(mode!=='site'&&renderer&&!document.hidden){
   pointMove(t);
   world.chair.visible=camera.position.z>1.48 && (camera.position.y>1.05 || camera.position.z>2.4);
   if(!paused)hour=(hour+.5*dt)%24;
   clockView();
   if(!audio.paused)angle+=dt*3.49066;
   stereo.spin(angle);
   photons=lerp(photons,+lamp,reduce.matches?1:.2);
   props.lamp(photons);world.light(hour,photons,t*.001,Math.sin(t*.001)*.5+.5);
   if(!reduce.matches)display.label(t/1000,transition?.entrance);
   else if(mode==='exit')display.label(0);
   K.time.value=reduce.matches?0:t/1000;K.show.value=focal?.35:1;
   for(const [key,o] of K.shimmer)o.value=lerp(o.value,+(key===(hover||focal)),.16);
   if(!paused||transition||hover||focal||!audio.paused||cache<8||t-cache>=67||Math.abs(cam.dist-wanted.dist)>.001){
    renderer.render(scene,camera);cache=t
   }
 }
 requestAnimationFrame(tick)
}
const titles={monitor:'Enter portfolio',lamp:'Desk lamp',notebook:'AI field notes',mug:'About Nick',keyboard:'Skills',books:'Reading list',record:'Turntable',headphones:'Headphones',speakers:'Sound system',window:'The coast',moto:'Night ride',albums:'Record shelf',print:'The print',mouse:'Project index'};
const info={
 notebook:['01 / Research','Which model ships?','The fourth epoch got more tokens right. The third had the lowest validation loss. Take a look at the run and choose a checkpoint.','Compare the scores','epochs'],
 books:['02 / Books','On the shelf','I read science fiction and spend a lot of time learning about AI. These three books are here for the worlds their authors built.','About me','bio'],
 mug:['03 / Personal','Off the clock','I’m happiest with my dogs, freediving, fishing or somewhere in the middle of a house set. I’d like to spend a few months learning how to captain a boat.','More about Nick','bio'],
 record:['04 / Sound','Late Swell','A little house music for the room. An original loop at 120 BPM with warm chords and a vinyl crackle.','Play record','audio'],
 albums:['05 / Music','Side B','I’ve spent a lot of nights at shows and festivals, from Outside Lands to Lightning in a Bottle. Make your own eight-step loop.','Make a beat','vinyl'],
 moto:['06 / Experiment','Night ride','I have a soft spot for café racers. Here, a motorcycle rental request becomes a debugging exercise. Can you find where an AI agent lost track of Friday?','Follow the trace','trace'],
 print:['07 / Studio','Working Standard','From an inked monogram to two figures in motion. I explored how a single walking cycle could carry four illustration styles.','See the study','ws'],
 window:['08 / Hawaiʻi','Out on the water','I live in Hawaiʻi. When I can, I spend an afternoon fishing or freediving. Drag the clock below to watch the light change.','Explore Low Tide','tide']
};
function clearPeek(){focal='';peek.hidden=true;studio.classList.remove('focus')}
function reset(){if(mode!=='room')return;clearPeek();unhover();move(mainEye(),870)}
function show(id){
 const story=info[id];if(!story)return;
 focal=id;peek.hidden=false;studio.classList.add('focus');
 const root=K.hotNodes.get(id)[0],bounds=new T.Box3().setFromObject(root);
 const size=bounds.getSize(V()),pt=bounds.getCenter(V());
 const phone=narrow(),ar=innerWidth/innerHeight;
 const fov=phone?56:33;
 let pitch=({record:.73,notebook:.95,books:.50,mug:.44,moto:.12,window:.044,albums:.17,print:.08})[id]||.18;
 let width=Math.max(.47,Math.max(size.x,size.z)*1.52,ar*size.y*1.64);
 if(id==='window'){width=phone?1.65:2.55;pt.set(-1.49,1.8,-.71)}
 let dist=(width/(2*Math.tan(fov*Math.PI/360)*ar))*(phone?.92:1.27);
 if(id==='print'&&!phone)dist=1.52;
 move({x:pt.x-(phone?0:width*.215),y:pt.y-(phone?width*.22:0),z:pt.z,yaw:id==='moto'?-.17:id==='window'?.23:.14,pitch,dist,fov},940);
 const [tag,title,copy,cta,action]=story;
 $('#peek small').textContent=tag;$('#peek h2').textContent=title;$('#peek p').textContent=copy;
 $('#act').textContent=(action==='audio'&&!audio.paused?'Pause record':cta)+' ↗';
 $('#act').onclick=()=>{if(action==='audio')music();else if(action==='bio')bio();else{clearPeek();enter('work',action)}}
}
function action(id){
 if(!id||mode!=='room')return;unhover();
 if(id==='monitor')enter();
 else if(id==='mouse'||id==='keyboard')enter(id==='keyboard'?'skills':'work');
 else if(id==='lamp'){lamp=!lamp;cache=0;feedback(lamp?'Lamp on':'Lamp off')}
 else if(['headphones','speakers'].includes(id))music();
 else if(id===focal)reset();
 else show(id)
}
let hintTimer;
function feedback(txt){
 clearTimeout(hintTimer);$('#hint').textContent=txt;
 hintTimer=setTimeout(()=>$('#hint').textContent='',1600)
}
function pick(x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 const hits=ray.intersectObjects(scene.children,true);
 // Let a tap between the two ear cups land on the headphones.
 const head=K.hotNodes.get('headphones')[0];
 const center=head.localToWorld(V(0,.068,0));
 const gap=ray.ray.distanceToPoint(center);
 if(gap<.075&&hits[0]?.distance>camera.position.distanceTo(center)-.08)return 'headphones';
 for(const hit of hits){
   let o=hit.object;
   if(o.userData.skip||o.isSprite||o.material?.transparent&&o.material?.depthWrite===false)continue;
   while(o&&!o.userData.kind)o=o.parent;
   return o?.userData.kind||''
 }
 return ''
}
function unhover(){hover='';label.hidden=true;view.classList.remove('hovering')}
const point=new Map();let start=null,gap=0;
function separation(){let [a,b]=[...point.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function zoom(z,clientX,clientY){
 const min=1.15,old=wanted.dist;
 wanted.dist=clamp(z,min,4.28);
 const extent=Math.tan(wanted.fov*Math.PI/360)*(old-wanted.dist);
 if(old>wanted.dist){
   wanted.x=clamp(wanted.x+extent*(clientX-innerWidth*.5)*2/innerHeight,-1.54,1.54);
   wanted.y=clamp(wanted.y-extent*(clientY-innerHeight*.5)*2/innerHeight,.89,2.08)
 }else{const a=clamp((wanted.dist-2.4)/1.1,0,1);wanted.x*=1-a;wanted.y=lerp(wanted.y,mainEye().y,a)}
 cache=0
}
view.onpointerdown=e=>{
 if(mode!=='room'||!ray)return;
 view.setPointerCapture(e.pointerId);point.set(e.pointerId,{x:e.clientX,y:e.clientY});unhover();
 if(point.size===2){gap=separation();if(start)start.multi=true;return}
 start={x:e.clientX,y:e.clientY,yaw:cam.yaw,pitch:cam.pitch,drag:false};view.classList.add('dragging');
};
view.onpointermove=e=>{
 if(mode!=='room'||!ray)return;
 const x=e.clientX,y=e.clientY;
 if(point.has(e.pointerId)){
  point.set(e.pointerId,{x,y});
  if(point.size>1){const d=separation();if(gap&&d)zoom(wanted.dist*gap/d,x,y);gap=d;return}
  if(!start||start.multi)return;
  if(Math.hypot(x-start.x,y-start.y)>(e.pointerType==='touch'?10:5))start.drag=true;
  if(start.drag){
   transition=null;cache=0;
   wanted.yaw=clamp(start.yaw-(x-start.x)/innerWidth*1.65,-.84,.84);
   wanted.pitch=clamp(start.pitch+(y-start.y)/innerHeight*.96,-.09,1.06);
   if(narrow()&&!focal)wanted.x=clamp(wanted.yaw*1.08,-1,1)
  }
  return
 }
 if(e.pointerType==='touch'||transition)return;
 const id=pick(x,y);
 if(!id){unhover();return}
 hover=id;view.classList.add('hovering');
 if(id==='monitor'){label.hidden=true;return}
 label.textContent=(id==='lamp'?(lamp?'Switch lamp off':'Switch lamp on'):titles[id])+' ↗';label.hidden=false;
 label.style.left=clamp(x+17,4,innerWidth-label.offsetWidth-8)+'px';label.style.top=clamp(y+18,4,innerHeight-48)+'px'
};
view.onpointerup=e=>{
 const hit=start&&!start.drag&&!start.multi&&point.size===1;
 point.delete(e.pointerId);
 if(!point.size){start=null;view.classList.remove('dragging')}
 if(hit){const id=pick(e.clientX,e.clientY);if(id)action(id);else if(focal)reset()}
};
view.onpointercancel=e=>{point.clear();start=null;view.classList.remove('dragging');unhover()};
view.onpointerleave=unhover;
view.addEventListener('wheel',e=>{if(mode!=='room')return;e.preventDefault();transition=null;unhover();zoom(wanted.dist*Math.exp(clamp(e.deltaY*(e.deltaMode===1?.034:.00165),-.52,.52)),e.clientX,e.clientY)},{passive:false});
function heroEye(){
 const frustum=Math.min(.56/(innerWidth/innerHeight),.31);
 return {yaw:0,pitch:0,x:0,y:1.315,z:-.182,dist:frustum/Math.tan(32*Math.PI/360),fov:32}
}
let byKeyboard=false;
addEventListener('keydown',()=>byKeyboard=true,true);
addEventListener('pointerdown',()=>byKeyboard=false,true);
function enter(dest='top',item=null,direct=false){
 menu.close();if(mode!=='room')return;
 saved=focal?mainEye():{...cam};clearPeek();unhover();mode='enter';
 site.classList.add('arrival');site.hidden=false;site.inert=true;site.classList.remove('open');
 site.style.opacity='0';studio.classList.add('dive');studio.inert=true;

 pageLayout=null;
 page.scrollTop=offset(dest);drawPage();
 const finish=()=>{
  site.style.clipPath='';site.style.opacity=1;studio.hidden=true;
  mode='site';site.classList.remove('arrival');site.inert=false;site.classList.add('open');
  if(byKeyboard)$('#backRoom').focus({preventScroll:true});
  if(item)window.nrOpen(item);
  drawPage()
 };
 if(!renderer||direct)return finish();
 move(heroEye(),1210,finish)
}
function leave(){
 menu.close();if(mode!=='site'||!renderer)return;
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 mode='exit';studio.hidden=false;site.inert=true;site.classList.remove('open');cache=0;
 move(saved||mainEye(),1420,()=>{mode='room';site.hidden=true;site.style.clipPath='';studio.style.opacity='';studio.classList.remove('dive');studio.inert=false;if(byKeyboard)$('#enter').focus({preventScroll:true})})
}
async function music(){
 if(audio.paused){audio.volume=.51;try{await audio.play()}catch{feedback('Audio unavailable');return}}
 else audio.pause();
 const on=!audio.paused;document.body.classList.toggle('sounding',on);
 $('[data-sound] span').textContent=on?'Pause record':'Play record';
 if(focal==='record')$('#act').textContent=(on?'Pause record':'Play record')+' ↗'
}
function panel(name,links,body=''){
 $('#choiceHeading').textContent=name;
 let list=$('#choices section');list.innerHTML=body;
 for(let [s,cb] of links){const b=document.createElement('button');b.innerHTML=s+'<span>↗</span>';b.onclick=()=>{menu.close();cb()};list.appendChild(b)}
 if(!menu.open)menu.showModal()
}
const destinations=['top','work','about','reel','skills','contact','experience','spread','play'];
function offset(id){
 if(id==='spread')return offset('top')+$('#top').offsetHeight-page.clientHeight;
 if(id==='play'){
  const film=document.documentElement.dataset.reel==='film';
  const lead=film||reduce.matches?0:.86;
  return offset('reel')+page.clientHeight*lead
 }
 const section=document.getElementById(id);
 const extra=id==='about'&&!reduce.matches?Math.max(0,section.offsetHeight-innerHeight)*.94:0;
 return section.offsetTop+extra
}
function bio(){go('about')}
function go(id){
 if(!destinations.includes(id))return;
 if(mode==='room')enter(id);
 else if(mode==='site')page.scrollTo({top:offset(id),behavior:reduce.matches?'instant':'smooth'})
}
const {caseID,followHash,rememberPosition}=window.nrProjectHistory(page,project=>{
 if(mode==='room')enter('work',project,true);
 else if(mode==='site')window.nrOpen(project)
},id=>{
 if(!destinations.includes(id))return;
 menu.close();
 if(mode==='room')enter(id,null,true);
 else go(id)
});
function guide(){
 if(mode==='site' && window.nrMenu)return window.nrMenu({menu,go,leave,room:!!renderer});
 const options=mode==='room'?[['Enter portfolio',()=>enter()],['Selected work',()=>enter('work')],['About me',bio],['Model evaluations',()=>show('notebook')],['Record player',()=>show('record')],['Café racer',()=>show('moto')],['The view',()=>show('window')],['Reading list',()=>show('books')],['Mug',()=>show('mug')],['Record shelf',()=>show('albums')],['Art print',()=>show('print')],['Skills',()=>enter('skills')],['Desk lamp',()=>action('lamp')],['Reset view',reset]]:[['Home',()=>go('top')],['Project reel',()=>go('reel')],['Selected work',()=>go('work')],['Skills',()=>go('skills')],['Experience',()=>go('experience')],['About me',bio],['Field notes',()=>location.assign('field-notes.html')],['Resume',()=>$('#experience a[download]').click()],['Contact',()=>go('contact')],['Listening room',leave]];
 if(!renderer)options.pop();
 panel(mode==='room'?'Explore the room':'Menu',options)
}
$('#menu').onclick=$('[data-guide]').onclick=guide;
$('#closeChoice').onclick=()=>menu.close();menu.onclick=e=>{if(e.target===menu&&e.clientX<menu.getBoundingClientRect().left)menu.close()};
list('[data-room]').forEach(el=>el.onclick=bio);
list('[data-sound]').forEach(el=>el.addEventListener('click',music));
list('a[href^="#"]').forEach(el=>el.onclick=e=>{e.preventDefault();go(el.getAttribute('href').slice(1))});
$('#enter').onclick=()=>enter();$('#backRoom').onclick=leave;$('#reset').onclick=reset;$('#closePeek').onclick=reset;
$('#pause').onclick=()=>running(paused);running(!paused);
slider.oninput=()=>{running(false);hour=Number(slider.value)/60;clockView();cache=0};
$('#local').onclick=()=>{const dt=new Date(Date.now()-36000000);running(false);hour=dt.getUTCHours()+dt.getUTCMinutes()/60;clockView();cache=0};
$('#tint').onclick=()=>$('#tint').setAttribute('aria-pressed',String(site.classList.toggle('light')));
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.target===slider)return;
 if(e.key==='Escape'){if(mode==='site')leave();else reset()}
 if(mode!=='room')return;
 if(e.key==='Enter'&&e.target===document.body)enter();
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')wanted.yaw=clamp(wanted.yaw+(e.key==='ArrowRight'?.12:-.12),-.8,.8);
 if(e.key==='+'||e.key==='='||e.key==='-')zoom(wanted.dist*(e.key==='-'?1.17:.85),innerWidth/2,innerHeight/2)
});
// Each section has a different height after a turn. Preserve the reader's
// progress within that section, including when a project is open above it.
// The gallery also inserts a zero-offset dialog and template after Work.
const sections=[...page.querySelectorAll(':scope > section, :scope > footer')];
let pageLayout=null,queued=false;
function trackSection(){
 const width=page.clientWidth,height=page.clientHeight;
 if(!width||!height)return;
 if(!pageLayout||width!==pageLayout.width||height!==pageLayout.height){
  const starts=sections.map(section=>section.offsetTop);
  starts.push(page.scrollHeight);
  const limit=page.scrollHeight-height;
  if(pageLayout){
   const old=pageLayout;
   const i=old.starts.findLastIndex(top=>top<=old.y+1);
   const fraction=clamp((old.y-old.starts[i])/Math.max(1,old.starts[i+1]-old.starts[i]),0,1);
   const next=old.y>=old.limit-1?limit:lerp(starts[i],starts[i+1],fraction);
   if(Math.abs(page.scrollTop-next)>1)page.scrollTop=next;
   rememberPosition();
  }
  pageLayout={width,height,starts,limit};
 }
 pageLayout.y=clamp(page.scrollTop,0,pageLayout.limit)
}
function drawPage(){
 queued=false;
 trackSection();
 const y=page.scrollTop;
 site.classList.toggle('below',y>innerHeight*.68);
 window.dispatchEvent(new CustomEvent('nrFrame',{detail:{scroll:y,h:innerHeight,w:innerWidth}}))
}
function requestPage(){if(!queued&&!site.hidden){queued=true;requestAnimationFrame(drawPage)}}
page.addEventListener('scroll',requestPage,{passive:true});
window.addEventListener('resize',requestPage);
reduce.addEventListener('change',requestPage);
new ResizeObserver(requestPage).observe($('#reel'));
// Local files and local QA hosts must never send analytics.
if(['www.nick-rios.com','nick-rios.com'].includes(location.hostname)){
 const analytics=document.createElement('script');analytics.src='analytics.js';document.head.append(analytics);
}
async function init(){

 try{
  await Promise.all([document.fonts.load('220px Anton'),document.fonts.load('520 20px "Inter Tight"')]);
  renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
  scene=new T.Scene();scene.background=new T.Color(0x18100e);
  camera=new T.PerspectiveCamera(37,1,.028,31);
  ray=new T.Raycaster();
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  K=studioKit(scene,T);world=makeStudio(K,renderer);
  props=nrProps(K);stereo=nrStereo(K);nrShelf(K);display=studioDisplay(K);K.holograms();
  resize();addEventListener('resize',resize);running(!paused);
  tick(performance.now());studio.classList.add('ready');followHash();
 }catch(error){
  console.error(error);renderer=null;studio.classList.add('ready');$('#backRoom').hidden=true;if(caseID())enter('work',caseID(),true);else enter(destinations.includes(location.hash.slice(1))?location.hash.slice(1):'top')
 }
}
init();
})();
