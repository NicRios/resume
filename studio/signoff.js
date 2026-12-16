;(() => {
  const footer = document.getElementById('contact');
  if (!footer?.classList.contains('signoff')) return;
  const objects = [...footer.querySelectorAll('.sf-object')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lines = footer.querySelector('#sf-lines');
  // The contours trade places across the spine, like repeated traces of a waveform.
  const paths=[];
  for(let n=0;n<30;n++){
    const t=n/29;
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M0 '+(88-63*t)+' C42 '+(84-76*t)+' '+(14+82*t)+' '+(-18+158*t)+' '+(57+85*t)+' '+(16+84*t)+' S160 '+(110-99*t)+' 200 '+(42+46*t));
    paths.push(path);
  }
  lines.replaceChildren(...paths);
  function open(selected,latched=false){
    for(const item of objects){
      const yes=item===selected;
      item.classList.toggle('sf-active',yes);
      item.classList.toggle('sf-latched',yes&&latched);
      item.querySelector('button.sf-piece')?.setAttribute('aria-pressed',String(yes&&latched));
    }
  }
  for(const item of objects){
    const button=item.querySelector('.sf-piece');
    const detail=item.querySelector('.sf-leaf,.sf-extra');
    button.setAttribute('aria-description',[...detail.children].slice(1).map(line=>line.innerText.trim()).join('. '));
    let hand=null,swiped=false;
    const active=()=>item.classList.contains('sf-latched');
    button.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse'&&!footer.querySelector('.sf-latched'))open(item);
    });
    button.addEventListener('pointermove',e=>{
      if(reduce.matches||e.pointerType!=='mouse')return;
      const rect=button.getBoundingClientRect();
      item.style.setProperty('--ry',((e.clientX-rect.left)/rect.width-.5)*15+'deg');
      item.style.setProperty('--rx',(.5-(e.clientY-rect.top)/rect.height)*12+'deg');
    });
    button.addEventListener('pointerleave',()=>{
      item.style.removeProperty('--rx');
      item.style.removeProperty('--ry');
      if(!active()&&item.classList.contains('sf-active'))open(null);
    });
    if(button.hasAttribute('download')){
      button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))open(item)});
      button.addEventListener('blur',()=>{if(item.classList.contains('sf-active'))open(null)});
      continue;
    }
    button.addEventListener('click',e=>{
      if(swiped&&e.detail){swiped=false;return}
      open(active()?null:item,true);
    });
    button.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      swiped=false;
      hand={id:e.pointerId,x:e.clientX,y:e.clientY};
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointerup',e=>{
      if(hand?.id!==e.pointerId)return;
      const dx=Math.abs(e.clientX-hand.x),dy=Math.abs(e.clientY-hand.y);
      hand=null;
      if(dx>26&&dx>dy){swiped=true;open(active()?null:item,true)}
    });
    button.addEventListener('pointercancel',()=>{hand=null;swiped=false});
    button.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&item.classList.contains('sf-active')){
        e.stopPropagation();
        open(null);
      }
    });
  }
  if('IntersectionObserver' in window){
    const arrival = new IntersectionObserver(entries=>{
      if(!entries[0].isIntersecting)return;
      arrival.disconnect();
      if(reduce.matches||!objects[0].animate)return;
      objects.forEach((item,i)=>item.animate([
        {transform:'translateY(27%) rotate('+(i?-13:15)+'deg)',opacity:0},
        {transform:'translateY(0) rotate(0deg)',opacity:1}
      ],{duration:740,delay:i*90,easing:'cubic-bezier(.17,.83,.2,1)',fill:'backwards'}));
    },{threshold:.08});
    arrival.observe(footer.querySelector('.sf-desk'));
  }
})();
