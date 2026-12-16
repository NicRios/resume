// A short, draggable selection. The full gallery lives on projects.html.
;(()=>{
  'use strict';
  const work=document.getElementById('work');
  const page=document.getElementById('page');
  const projects=window.nrCases;
  if(!work || !page || !projects || !window.nrOpen || work.querySelector('.selStage'))return;
  const selection=['gostly','adapter','talkdesk','clearbit','stack','epochs','ws']
    .map(id=>projects.find(p=>p.id===id)).filter(Boolean);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const stage=document.createElement('div');
  stage.className='selStage';
  stage.innerHTML=`
    <h2 id="selTitle">
      <span class="nrHidden">Selected work</span>
      <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <text x="-10" y="288" textLength="1020" lengthAdjust="spacingAndGlyphs">WORK</text>
      </svg>
    </h2>
    <div class="selRow" role="group" aria-label="Featured projects"></div>
    <span class="selPointer" aria-hidden="true"></span>
    <div class="selFoot">
      <a class="selAll" href="projects.html">All ${projects.length} projects <span aria-hidden="true">↗</span></a>
      <div class="selArrows" role="group" aria-label="Browse featured projects">
        <button type="button" aria-label="Previous featured project"><svg viewBox="0 0 36 24" aria-hidden="true"><path d="M2 12H35 M13 1L2 12L13 23"/></svg></button>
        <button type="button" aria-label="Next featured project"><svg viewBox="0 0 36 24" aria-hidden="true"><path d="M1 12H34 M23 1L34 12L23 23"/></svg></button>
      </div>
    </div>`;
  work.classList.add('selEnabled');
  work.append(stage);
  const row=stage.querySelector('.selRow');
  const word=stage.querySelector('#selTitle');
  const pointer=stage.querySelector('.selPointer');
  const arrows=stage.querySelector('.selArrows');
  const [prev,next]=arrows.querySelectorAll('button');
  const behavior=()=>reduced.matches?'instant':'smooth';
  let drag=null, suppress=false, resetClick;
  const tiles=selection.map(p=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='selTile';
    btn.dataset.case=p.id;
    btn.setAttribute('aria-haspopup','dialog');
    btn.setAttribute('aria-label','Open '+p.title+'. '+p.description);
    const image=window.nrCover(p);
    const label=document.createElement('span');
    label.textContent=p.title+' ↗';
    btn.append(image,label);
    row.append(btn);
    btn.addEventListener('click',event=>{
      if(suppress && event.detail)return;
      hide();
      btn.focus({preventScroll:true});
      window.nrOpen(p.id);
    });
    btn.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse'||drag)return;
      if(pointer.textContent!==label.textContent)pointer.textContent=label.textContent;
      const bounds=stage.getBoundingClientRect();
      const inset=pointer.offsetWidth/2+10;
      pointer.style.left=Math.max(inset,Math.min(bounds.width-inset,event.clientX-bounds.left))+'px';
      pointer.style.top=event.clientY-bounds.top+'px';
      pointer.classList.add('selShow');
    });
    btn.addEventListener('pointerleave',hide);
    btn.addEventListener('focus',()=>{
      if(btn.matches(':focus-visible')) center(btn);
    });
    return btn;
  });
  function hide(){pointer.classList.remove('selShow')}
  function center(btn){
    row.scrollTo({left:btn.offsetLeft+(btn.offsetWidth-row.clientWidth)/2,behavior:behavior()});
  }
  row.addEventListener('keydown',e=>{
    const index=tiles.indexOf(e.target);
    if(index<0)return;
    const to={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:tiles.length-1}[e.key];
    if(typeof to!=='number')return;
    e.preventDefault();
    const btn=tiles[Math.max(0,Math.min(tiles.length-1,to))];
    btn.focus({preventScroll:true});
    center(btn);
  });
  function shift(direction){
    const step=tiles[1].offsetLeft-tiles[0].offsetLeft;
    row.scrollBy({left:step*direction,behavior:behavior()});
  }
  prev.onclick=()=>shift(-1);
  next.onclick=()=>shift(1);

  // Touch and trackpad keep native momentum. Mouse dragging takes over only after horizontal movement.
  row.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse' || e.button!==0 || !e.isPrimary)return;
    hide();
    clearTimeout(resetClick);
    suppress=false;
    drag={id:e.pointerId,x:e.clientX,left:row.scrollLeft};
  });
  row.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const diff=e.clientX-drag.x;
    if(!suppress){
      if(Math.abs(diff)<6)return;
      suppress=true;
      row.setPointerCapture(e.pointerId);
      row.classList.add('selDragging');
    }
    row.scrollLeft=drag.left-diff;
  });
  function release(e){
    if(!drag || e.pointerId!==drag.id)return;
    drag=null;
    row.classList.remove('selDragging');
    resetClick=setTimeout(()=>suppress=false,180);
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  row.addEventListener('lostpointercapture',release);

  function update(){
    if(!stage.clientHeight)return;
    const y=stage.getBoundingClientRect().top;
    const dy=y/stage.clientHeight;
    if(Math.abs(dy)>1.2)return;
    const max=row.scrollWidth-row.clientWidth;
    prev.disabled=row.scrollLeft<=1;
    next.disabled=row.scrollLeft>=max-1;
    const dx=max>0?row.scrollLeft/max:0;
    word.style.setProperty('--selPan',reduced.matches?'0vw':(dy*28-dx*10)+'vw');
    row.style.setProperty('--selShift',reduced.matches?'0vw':Math.max(-4,Math.min(4,-dy*7))+'vw');
  }
  row.addEventListener('scroll',()=>{hide();update()},{passive:true});
  window.addEventListener('nrFrame',update);
  reduced.addEventListener('change',update);
  new ResizeObserver(update).observe(stage);
  update();
})();
