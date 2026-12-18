;(() => {
'use strict';
const $=s=>document.querySelector(s);
const lab=$('#work'),atlas=$('#atlas'),directory=$('#directory'),titles=$('#titles'),edition=$('#edition');
const caption=$('#caption'),modes=$('#labModes'),dialog=$('#nrCase');
const menu=$('#choices');
const busy=()=>dialog.open||menu.open;
const room=()=>location.assign('index.html');
$('#backRoom').onclick=room;
$('#menu').onclick=()=>{
  stop();hover(null);pending(null);
  window.nrMenu({menu,home:'index.html',leave:room,room:true});
};
$('#closeChoice').onclick=()=>menu.close();
menu.addEventListener('close',resume);
const query=new URL(location.href);
const motion=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(hover: none)');
const archive=window.nrArchive.watch(lab,dialog);
const play=item=>window.nrStudies.handoff(item,archive.play);
const projects=window.nrCases;
const noise=document.createElement('canvas');
noise.width=noise.height=196;
const ctx=noise.getContext('2d'),grain=ctx.createImageData(196,196);
for(let i=0;i<grain.data.length;i+=4){
  const v=Math.random()*255;
  grain.data.set([v,v,v,255],i);
}
ctx.putImageData(grain,0,0);
document.documentElement.style.setProperty('--lab-grain','url('+noise.toDataURL()+')');
const layout=[
  ['find',75,83,275,383,'tape'],
  ['tide',467,58,383,217,'print'],
  ['gostly',967,117,225,400,'type'],
  ['ws',1308,50,367,192,'wide'],
  ['epochs',83,567,400,208,'rack'],
  ['trace',583,400,217,383,'catalog'],
  ['digest',900,633,250,250,'full'],
  ['route',1267,350,383,208,'switches'],
  ['adapter',117,875,217,392,'quote'],
  ['clearbit',433,900,392,208,'wide'],
  ['vinyl',1333,667,225,400,'catalog'],
  ['cpu',969,1004,250,250,'full'],
  ['talkdesk',60,1383,387,214,'wide'],
  ['bench',546,1237,278,376,'full'],
  ['data',940,1370,382,213,'ticket'],
  ['stack',1457,1192,280,381,'full']
];
const W=1860,H=1770;
const strips=[
  [16,21,32,18,-37],[30,16,34,17,-33],[46,1,40,15,23],[69,10,35,16,19],
  [81,6,32,19,64],[91,21,28,17,91],[102,32,39,16,126],[104,48,42,17,157],
  [79,48,51,17,167],[46,51,49,16,134],[34,66,27,15,128],[78,71,42,17,129],[71,72,46,14,134]
];
function pixels(){
  let parts='';
  for(let j=0;j<15;j++)for(let i=0;i<27;i++){
    if((i*17+j*3+i*j*11)%63<11)parts+='<i style="left:'+i/27*100+'%;top:'+j/15*100+'%"></i>';
  }
  return '<span class="pixels">'+parts+'</span>';
}
function artwork(p,kind){
  const art='<span class="nrArt"></span>';
  const top='<span class="edHead"><span><small>Author</small>Nick Rios</span><i></i></span>';
  const foot='<span class="edFoot"><span><small>Project name</small>'+p.title+'</span><span><small>Field</small>'+p.tag+'</span></span>';
  switch(kind){
    case 'tape':return strips.map(([x,y,w,h,a],i)=>'<span class="strip" data-label="'+(i%2?'404 / NOT FOUND':'RETRIEVAL — RANK '+String(i+1).padStart(2,'0'))+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;transform:rotate('+a+'deg)"></span>').join('')+art;
    case 'type':return top+art+'<b>GOSTLY</b>'+foot;
    case 'quote':return top+art+'<b>Which API replies improved after fine-tuning? Which got worse?</b>'+foot;
    case 'print':return top+art+'<strong>At</strong><strong>Low</strong><strong>Tide</strong>';
    case 'catalog':return top+art+'<span class="lines">'+['Night Ride','Two Riders','One Missing Date'].map(t=>'<span>'+t+'</span>').join('')+'</span>'+foot;
    case 'switches':return art+'<strong>CANARY<br>DEPLOYMENT</strong>'+pixels();
    case 'ticket':return art+'<b>500,000</b>'+top+foot;
    default:return top+art+foot;
  }
}
function button(p){
  const el=document.createElement('button');
  el.type='button'; el.dataset.project=p.id;
  el.setAttribute('aria-haspopup','dialog');
  el.setAttribute('aria-label',p.title+' — '+p.tag);
  return el;
}
const pieces=layout.map(([key,x,y,w,h,kind])=>{
  const p=projects.find(pr=>pr.id===key);
  const el=button(p);
  el.className='piece '+kind;
  if(!window.nrStudies.ownsCard(key)){
    el.innerHTML=artwork(p,kind);
    if(key!=='trace'&&key!=='tide')el.querySelector('.nrArt').append(window.nrCover(p,'eager'));
  }
  atlas.append(el);
  window.nrStudies.install(el,key);
  return {el,x,y,w,h};
});
const rows=projects.map(p=>{
  const row=button(p);
  row.innerHTML=p.title+'<small aria-hidden="true"><span>'+p.tag+'</span><span>↗</span></small>';
  titles.append(row);
  return row;
});
let caseOpen=false,indexed,scale,ox=0,oy=0,active=-1,frame,drag=null,over=null,previewTime,blocked=false;
let velocityX=0,velocityY=0,lastTime;
const mod=(x,n)=>((x%n)+n)%n;
function stop(){
  cancelAnimationFrame(frame);
  velocityX=velocityY=0;
}
function allowPreview(){
  return !busy()&&!document.hidden&&!motion.matches&&!navigator.connection?.saveData;
}
function pending(item,ms=120){
  clearTimeout(previewTime);
  if(!allowPreview()||!item){play(null);return}
  previewTime=setTimeout(()=>{if(allowPreview())play(item)},ms);
}
function center(){
  let best,score=Infinity;
  for(const item of pieces){
    const {left,top,right,bottom,width,height}=item.el.getBoundingClientRect();
    const area=(Math.min(innerWidth,right)-Math.max(0,left))*(Math.min(innerHeight,bottom)-Math.max(50,top));
    if(right<0||left>innerWidth||area<.64*width*height)continue;
    const d=Math.hypot((left+width/2-innerWidth/2)*.58,top+height/2-innerHeight/2);
    if(d<score){score=d;best=item.el}
  }
  return best;
}
function resume(){
  if(indexed)pending(edition);
  else if(coarse.matches)pending(center(),1250);
  else pending(over||atlas.querySelector(':focus-visible'));
}
function render(){
  // Wrap only in the off-screen gap. Every project has exactly one focusable copy.
  for(const {el,x,y,w,h} of pieces){
    const left=(mod(x+ox+w,W)-w)*scale;
    const top=(mod(y+oy+h,H)-h)*scale;
    el.style.transform='translate3d('+left+'px,'+top+'px,0)';
  }
}
function resize(){
  const first=scale===undefined;
  const size=Math.max(Math.min(.625,innerWidth/580),innerWidth/1440,innerHeight/(H-412));
  // Give the compact header breathing room on the first row of posters.
  if(first)oy=Math.max(0,(innerWidth<=760?68:60)/size-50);
  if(!first){
    ox+=innerWidth*(1/size-1/scale)/2;
    oy+=innerHeight*(1/size-1/scale)/2;
  }
  scale=size;
  for(const {el,w,h} of pieces){el.style.width=w*scale+'px';el.style.height=h*scale+'px'}
  render();
}
function hover(el,e){
  if(e){
    caption.style.transform='translate3d('+(e.clientX-53)+'px,'+(e.clientY-14)+'px,0)';
  }
  if(el===over)return;
  over=el;
  caption.classList.toggle('on',!!el&&!motion.matches);
  if(el){
    const title=projects.find(p=>p.id===el.dataset.project).title;
    caption.innerHTML=('<span>'+title+'&nbsp; • &nbsp;</span>').repeat(4);
  }
  pending(el);
}
function glide(now){
  const dt=Math.min(38,now-lastTime);
  lastTime=now;
  ox+=velocityX*dt/scale;oy+=velocityY*dt/scale;
  render();
  const decay=Math.exp(-dt/166);
  velocityX*=decay;velocityY*=decay;
  if(Math.hypot(velocityX,velocityY)>.022)frame=requestAnimationFrame(glide);
  else{stop();resume()}
}
function fling(x,y){
  stop();
  if(motion.matches){ox+=x/scale;oy+=y/scale;render();return}
  velocityX=x/166;velocityY=y/166;
  lastTime=performance.now();
  frame=requestAnimationFrame(glide);
}
atlas.addEventListener('wheel',e=>{
  if(e.ctrlKey||busy())return;
  e.preventDefault();
  if(drag)return;
  const factor=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
  let dx=-e.deltaX*factor,dy=-e.deltaY*factor;
  if(e.shiftKey&&!dx){dx=dy;dy=0}
  hover(null);
  fling(dx+velocityX*166,dy+velocityY*166);
},{passive:false});
atlas.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag||!e.isPrimary)return;
  stop();blocked=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false};
});
atlas.addEventListener('pointermove',e=>{
  if(!drag){
    if(e.pointerType==='mouse')hover(e.target.closest('.piece'),e);
    return;
  }
  if(drag.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY,dx=x-drag.x,dy=y-drag.y,t=performance.now();
  if(!drag.moved){
    if(Math.hypot(dx,dy)<6)return;
    drag.moved=true;blocked=true;
    atlas.setPointerCapture(e.pointerId);atlas.classList.add('dragging');hover(null);pending(null);
  }
  const dt=Math.max(8,t-drag.t);
  velocityX=.42*velocityX+.58*dx/dt;velocityY=.42*velocityY+.58*dy/dt;
  ox+=dx/scale;oy+=dy/scale;
  Object.assign(drag,{x,y,t});render();
});
function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const {moved,t}=drag;drag=null;
  atlas.classList.remove('dragging');
  if(!moved)return;
  if(e.type==='pointerup'&&!motion.matches&&performance.now()-t<85){
    const cap=v=>Math.max(-370,Math.min(v*133,370));
    fling(cap(velocityX),cap(velocityY));
  }else{stop();resume()}
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
atlas.addEventListener('pointerleave',()=>hover(null));
atlas.addEventListener('click',e=>{
  const piece=e.target.closest('.piece');
  if(piece&&(!blocked||e.detail===0)){stop();window.nrOpen(piece.dataset.project)}
  blocked=false;
});
atlas.addEventListener('focusin',e=>{
  // Native dialog dismissal restores focus before the close event. Keep that position.
  if(caseOpen||!e.target.matches('.piece:focus-visible'))return;
  stop();
  const r=e.target.getBoundingClientRect();
  if(r.left<8||r.right>innerWidth-8||r.top<54||r.bottom>innerHeight-65)
    fling((innerWidth-r.width)/2-r.left,(innerHeight-r.height)/2-r.top);
  pending(e.target);
});
atlas.addEventListener('focusout',()=>pending(null));
window.addEventListener('keydown',e=>{
  if(busy()||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return;
  if(indexed){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const i=Math.min(rows.length-1,Math.max(0,active+(e.key==='ArrowDown'?1:-1)));
      rows[i].focus({preventScroll:true});select(i);
    }
    return;
  }
  const delta={ArrowUp:[0,250],ArrowDown:[0,-250],ArrowLeft:[300,0],ArrowRight:[-300,0],PageDown:[0,-innerHeight*.68],PageUp:[0,innerHeight*.68]}[e.key];
  if(!delta)return;
  e.preventDefault();hover(null);fling(...delta);
});
function select(i){
  if(i===active)return;
  pending(null);
  rows[active]?.classList.remove('active');
  rows[i].classList.add('active');active=i;
  edition.dataset.project=projects[i].id;
  const art=document.createElement('span');
  art.className='nrArt';
  art.append(window.nrCover(projects[i],'eager'));
  edition.replaceChildren(art);
  if(!motion.matches)art.animate([{opacity:.3,transform:'translateY(9px) scale(.97)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
  pending(edition,180);
}
function nearest(){
  if(!indexed||busy())return;
  const h=rows[0].getBoundingClientRect().height;
  if(h)select(Math.max(0,Math.min(rows.length-1,Math.round(titles.scrollTop/h))));
}
function position(i){
  titles.scrollTop=i*rows[0].getBoundingClientRect().height;
  select(i);
}
titles.addEventListener('scroll',nearest,{passive:true});
titles.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const row=e.target.closest('button');
  if(row)select(rows.indexOf(row));
});
titles.addEventListener('focusin',e=>{
  if(!caseOpen&&e.target.matches('button:focus-visible'))position(rows.indexOf(e.target));
});
titles.addEventListener('click',e=>{
  const row=e.target.closest('button');
  if(row){select(rows.indexOf(row));window.nrOpen(row.dataset.project)}
});
function changeView(list,init=false){
  if(indexed===list)return;
  stop();hover(null);pending(null);
  indexed=list;document.body.classList.toggle('indexMode',list);
  atlas.hidden=list;directory.hidden=!list;
  for(const b of modes.children)b.setAttribute('aria-pressed',String((b.dataset.mode==='index')===list));
  if(!init){
    if(list)query.searchParams.set('view','index');else query.searchParams.delete('view');
    history.replaceState(history.state,'',query.pathname+query.search);
  }
  if(list){
    if(active<0)position(4);
  }else render();
  if(!motion.matches){
    const nodes=list?[directory]:pieces.map(p=>p.el);
    nodes.forEach((n,i)=>n.animate([{opacity:0,translate:'0 21px'},{opacity:1,translate:'0 0'}],{duration:540,delay:i*18,fill:'backwards',easing:'cubic-bezier(.18,.79,.25,1)'}));
  }
  resume();
}
modes.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b)changeView(b.dataset.mode==='index');
});
window.addEventListener('nrProject',()=>{caseOpen=true;stop();hover(null);pending(null)});
window.addEventListener('nrProjectClose',()=>{caseOpen=false;resume()});
document.addEventListener('visibilitychange',resume);
motion.addEventListener('change',()=>{stop();resume()});
window.addEventListener('resize',()=>{resize();if(indexed)position(active);resume()});
resize();changeView(query.searchParams.get('view')==='index',true);
})();
