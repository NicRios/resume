;(()=>{
 const root=document.querySelector('#skills'),grid=root.querySelector('#nrStickers');
 const hint=root.querySelector('#sp-instructions'),status=root.querySelector('.sp-feedback');
 const cells=grid.querySelectorAll('.sp-cell');
 const design={
  cloud:{accent:'#284efb',tilt:-7,angle:5,d:'M11 11H164V26H181V5H274V32H299V96H288V171H10V122H18V96H8Z',
   lines:[[24,69,134,57,'CLOUD'],[25,116,245,45,'ARCHITECTURE'],[25,158,249,44,'+ DEPLOYMENT']],icon:[186,-3,82]},
  ai:{accent:'#8153ff',tilt:8,angle:-4,d:'M15 18H111V9H246V27H282V79H307V151H265V167H14V123H5V71H15Z',
   lines:[[27,102,79,89,'AI'],[26,154,251,52,'ENGINEERING']],icon:[133,-2,109]},
  data:{accent:'#00986e',tilt:-9,angle:6,d:'M13 12H177V22H225A76 69 0 0 1 225 160H146V171H15V108H24V81H13Z',
   lines:[[28,84,145,68,'DATA'],[34,153,130,68,'/ ETL']],icon:[169,27,131]},
  integrations:{accent:'#f23b1b',tilt:5,angle:-7,d:'M11 65H41V41H79V25H233V41H264V65H308V141H251V159H61V141H11Z',
   lines:[[29,128,255,58,'INTEGRATIONS']],icon:[101,-9,108],turn:24},
  solutions:{accent:'#ff7b20',tilt:-8,angle:4,d:'M11 17H204V30H293V79H306V147H227V167H18V124H6V77H11Z',
   lines:[[21,77,184,57,'SOLUTIONS'],[26,144,255,60,'ENGINEERING']],icon:[206,1,88]},
  reliability:{accent:'#d5ed39',tilt:10,angle:-4,d:'M8 62H24V21H193V38H220V8H281V29H308V112H289V158H154V170H20V121H8Z',
   lines:[[31,84,162,61,'TESTING'],[27,145,247,57,'+ RELIABILITY']],icon:[204,4,90]}
 };
 const directions='Tap a sticker or outline, or drag it up.';
 hint.textContent=directions;
 let drag=null;
 function sticker(key){
  const {d,lines,icon:[x,y,w],turn=0}=design[key];
  const id='paper-'+key;
  return `<label class="sp-slot" for="sticker-${key}" aria-hidden="true"><svg viewBox="0 0 320 180">
   <path d="${d}"/><text x="156" y="109" text-anchor="middle">DROP HERE</text></svg></label>
   <button class="sp-piece" id="sticker-${key}" type="button" aria-pressed="false"><svg class="sp-paper" viewBox="0 0 320 180" aria-hidden="true">
   <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".6">
    <stop stop-color="#fffefa"/><stop offset=".29" stop-color="#edece8"/><stop offset=".34" stop-color="#fcfcf9"/>
    <stop offset=".68" stop-color="#f5f4ee"/><stop offset="1" stop-color="#e6e4dd"/>
   </linearGradient>
   <linearGradient id="${id}-fold" x1="0" y1="0" x2=".85" y2=".96">
    <stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".44" stop-color="#fff" stop-opacity=".17"/>
    <stop offset=".46" stop-color="#000" stop-opacity=".06"/><stop offset=".54" stop-color="#fff" stop-opacity=".24"/>
    <stop offset=".65" stop-color="#fff" stop-opacity="0"/>
   </linearGradient></defs>
   <path d="${d}" stroke="#cbc9c3" transform="translate(0 2)" stroke-width="12"/>
   <path d="${d}" stroke="#f7f6f1" stroke-width="11" fill="url(#${id})"/>
   <path d="${d}" stroke="#151614" stroke-opacity=".55" stroke-width="1.3" fill="none"/>
   ${lines.map(([x,y,width,size,text])=>`<text x="${x}" y="${y}" font-size="${size}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${text}</text>`).join('')}
   <image href="studio/objects/skills/${key}.webp" x="${x}" y="${y}" width="${w}" height="${w}" transform="rotate(${turn} ${x+w/2} ${y+w/2})"/>
   <path d="${d}" fill="url(#${id}-fold)"/>
   </svg></button>`
 }
 const watch=new IntersectionObserver(changes=>changes.forEach(e=>e.target.classList.toggle('sp-visible',e.isIntersecting)));
 for(const cell of cells){
  const key=cell.dataset.key,name=cell.textContent;
  const {accent,tilt,angle}=design[key];
  cell.style.cssText='--accent:'+accent+';--tilt:'+tilt+'deg;--angle:'+angle+'deg';
  cell.innerHTML='<div class="sp-fill" aria-hidden="true"><svg class="sp-art" viewBox="0 0 500 500">'+window.nrSkillArt[key]+'</svg></div>'+sticker(key);
  const btn=cell.querySelector('.sp-piece'),slot=cell.querySelector('.sp-slot');
  btn.setAttribute('aria-label',name);
  btn.setAttribute('aria-description',cell.dataset.tools);
  const card={cell,btn,name};
  watch.observe(cell);
  slot.onpointerdown=()=>{if(!drag)card.suppress=false};
  btn.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||drag)return;
   card.suppress=false;
   if(cell.classList.contains('filled'))return;
   const rect=btn.getBoundingClientRect();
   const target=slot.getBoundingClientRect();
   btn.setPointerCapture(e.pointerId);
   drag={card,id:e.pointerId,x:e.clientX,y:e.clientY,width:cell.offsetWidth,
    touch:e.pointerType==='touch',target,
    goalX:target.x+target.width/2-rect.x-rect.width/2,
    goalY:target.y+target.height/2-rect.y-rect.height/2};
   cell.classList.add('held')
  };
  function track(e){
   if(drag?.id!==e.pointerId||drag.card!==card)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<(drag.touch?12:9))return;
   drag.moved=true;
   // Attract the paper toward the outline as it overlaps, without chasing its own transform.
   const {target,goalX,goalY}=drag;
   const rx=goalX-dx,ry=goalY-dy;
   const distance=Math.max(Math.abs(rx)/(target.width*.66),Math.abs(ry)/(target.height*.92));
   const pull=Math.max(0,Math.min(1,(1-distance)*1.25));
   btn.style.transform='translate3d('+(dx+rx*pull)+'px,'+(dy+ry*pull)+'px,0)';
   drag.hit=distance<1;
   cell.classList.toggle('hot',drag.hit)
  }
  btn.onpointermove=track;
  btn.onpointerup=e=>{
   if(drag?.id!==e.pointerId||drag.card!==card)return;
   track(e);
   const {moved,hit,touch}=drag;
   // A small finger movement can cancel the browser's synthesized click.
   endDrag(moved||touch);
   if(moved?hit:touch)place(card,true)
  };
  btn.onpointercancel=btn.onlostpointercapture=e=>{if(drag?.id===e.pointerId)endDrag()};
  btn.onclick=e=>{
   if(e.detail&&card.suppress)return;
   place(card,!cell.classList.contains('filled'))
  }
 }
 function endDrag(suppress=true){
  if(!drag)return;
  const {card,id}=drag;drag=null;
  const {btn,cell}=card;
  // Ignore any trailing click until a fresh pointerdown. Keyboard clicks have detail 0.
  card.suppress=suppress;
  cell.classList.remove('held','hot');btn.style.transform='';
  if(btn.hasPointerCapture(id))btn.releasePointerCapture(id)
 }
 function place({cell,btn,name},on){
  cell.classList.toggle('filled',on);
  btn.setAttribute('aria-pressed',String(on));
  const count=grid.querySelectorAll('.filled').length;
  status.textContent=name+(on?' placed. ':' lifted. ')+count+' of '+cells.length+' filled.';
  hint.textContent=count===cells.length?'Tap a sticker to lift it.':directions
 }
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&drag){e.preventDefault();e.stopPropagation();endDrag()}
 },true);
 window.addEventListener('blur',()=>endDrag());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag()});
 window.addEventListener('resize',()=>{
  // The phone toolbar changes viewport height without resizing these square cells.
  if(drag&&drag.card.cell.offsetWidth!==drag.width)endDrag()
 });
})();
