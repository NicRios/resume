// Each edition has one owner. The Lab and the open sheet never play at the same time.
;(()=>{
  'use strict';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=v=>Math.min(1,Math.max(0,v));
  const smooth=v=>(v=clamp(v),v*v*(3-2*v));
  const prints=new Map();
  const names={
    epochs:'Checkpoint 03',trace:'Night ride',digest:'Same again',
    stack:'Temporary worlds',vinyl:'Side B',tide:'Low tide'
  };
  const more={
    epochs:'Four exposures of a runner reassemble as you scroll.',
    trace:'Move across the night ride to split the image into coloured pixels.',
    digest:'Change gravity to send the same set of dice tumbling again.',
    stack:'Three droplets merge and split in front of three test environments.',
    vinyl:'Geometric print with eight moving tiles for an eight-step loop.',
    tide:'Move over the print to change the shape of the window onto the water.'
  };
  const fragments=[
    [ 1, 5,5, 9],[31, 0,4, 8],[50, 5, 9,16],[89,14,10,18],
    [20,18,13,25],[-3,33,7,12],[78,32,13,25],[11,54,16,30],
    [34,66,15,27],[66,68,11,22],[85,61, 9,19],[55,80, 4, 9]
  ];
  function track(host,{detail,reduced}){
    host.classList.add('trackArt');
    const panel=host.closest('dialog');
    host.innerHTML='<span class="race-title">Checkpoint 03</span><span class="end-mark">Checkpoint</span><span class="end-mark">03</span>';
    const title=host.firstChild;
    const tiles=fragments.map(([x,y,w,h],i)=>{
      const col=i%4,row=Math.floor(i/4);
      const tile=document.createElement('span');
      const pic=new Image();
      pic.alt='';pic.src='studio/gallery/pace.webp';pic.draggable=false;
      pic.style.left=(-100*col)+'%';pic.style.top=(-100*row)+'%';
      tile.append(pic);tile.className='race-slice';host.append(tile);
      tile.style.left=(11+col*19.5)+'%';tile.style.top=(9+row*27.33)+'%';
      return {tile,dx:(x+w/2-11-(col+.5)*19.5)/19.5,dy:(y+h/2-9-(row+.5)*27.33)/27.33,sx:w/19.5,sy:h/27.33};
    });
    function draw(progress){
      title.style.opacity=1-smooth(progress*3.5);
      host.style.setProperty('--finish',smooth((progress-.61)*3));
      tiles.forEach(({tile,dx,dy,sx,sy},i)=>{
        const f=1-smooth((progress-.014*((i*5)%12))/.83);
        tile.style.transform='translate('+(dx*f*100)+'%,'+(dy*f*100)+'%) scale('+(1+f*(sx-1))+','+(1+f*(sy-1))+')';
      });
    }
    let active=false,frame,start;
    function scroll(){
      if(!active)return;
      // Tie the cut to the amount of the sheet actually travelled, including reverse scroll.
      draw(clamp(panel.scrollTop/Math.max(110,host.clientHeight*.72)));
    }
    function tick(t){
      if(!active)return;
      const f=((t-start)%5650)/1000;
      draw(Math.min(f/1.35,(4.9-f)/1.33));
      frame=requestAnimationFrame(tick);
    }
    draw(reduced?1:0);
    function setActive(next){
      if(next===active)return;
      active=next;cancelAnimationFrame(frame);
      if(panel)panel.removeEventListener('scroll',scroll);
      if(reduced||motion.matches){draw(1);return}
      if(!active){if(!detail)draw(0);return}
      if(detail){panel.addEventListener('scroll',scroll,{passive:true});scroll()}
      else{start=performance.now();frame=requestAnimationFrame(tick)}
    }
    return {setActive,destroy(){setActive(false);host.replaceChildren()}};
  }

  // A moving aperture cut into the tide print. The source stays at its natural proportions.
  function tide(host,{detail,reduced}){
    host.classList.add('tideArt');
    const id='tide-cut-'+(detail?'full':'small');
    host.innerHTML='<svg aria-hidden="true" width="0" height="0"><defs><clipPath id="'+id+'" clipPathUnits="objectBoundingBox"><path/></clipPath></defs></svg>'+
      '<span class="tidalWindow"><img alt="" draggable="false" src="photos/reefshark.jpg"></span>';
    const path=host.querySelector('path'),windowEl=host.lastChild,photo=windowEl.firstChild;
    windowEl.style.clipPath='url(#'+id+')';
    let desired=false,frame,start,tx=.5,ty=.5,x=.5,y=.5,moved=-1e5;
    function draw(t){
      const phase=t*.0011;
      const intent=1-smooth((t-moved-950)/1300);
      const nx=tx*intent+(1-intent)*(.5+Math.sin(phase)*.49);
      const ny=ty*intent+(1-intent)*(.5+Math.cos(phase*1.27)*.48);
      x+=(nx-x)*.085;y+=(ny-y)*.085;
      const a=Math.sin(phase*1.08)*.5+.5;
      const d=[
        [.05+x*.23,.12+y*.1],[.59+x*.35,.03+.09*(1-y)],
        [.94-.13*y,.85+.09*x],[.11+.12*a,.93-.13*x]
      ];
      path.setAttribute('d','M'+d.map(p=>p.map(v=>v.toFixed(4)).join(' ')).join('L')+'Z');
      photo.style.transform='translate('+(x-.5)*8+'%,'+(y-.5)*9+'%) scale('+(1.04+.055*a)+')';
    }
    const surface=host.closest('.piece')||host;
    function point(e){
      if(!desired)return;
      const box=surface.getBoundingClientRect();
      tx=clamp((e.clientX-box.left)/box.width);ty=clamp((e.clientY-box.top)/box.height);
      moved=performance.now()-start;
    }
    surface.addEventListener('pointermove',point);
    surface.addEventListener('pointerdown',point);
    function tick(t){draw(t-start);frame=requestAnimationFrame(tick)}
    function setActive(next){
      desired=next&&!motion.matches&&!reduced;
      cancelAnimationFrame(frame);
      if(desired){start=performance.now();moved=-1e5;frame=requestAnimationFrame(tick)}
    }
    draw(1040);
    return {setActive,destroy(){
      setActive(false);
      surface.removeEventListener('pointermove',point);surface.removeEventListener('pointerdown',point);
      host.replaceChildren();
    }};
  }
  function factory(key){
    return {digest:window.nrKinetic,vinyl:window.nrPrint,stack:window.nrPrint,trace:window.nrPixel,tide,epochs:track}[key];
  }
  const ownsCard=key=>!!factory(key)&&key!=='trace'&&key!=='tide';
  function mount(el,key,detail){
    const make=factory(key);
    if(!make)return;
    const host=document.createElement('span');
    host.className='motionArt';
    if(detail&&['tide','trace'].includes(key)){
      el.innerHTML='<span class="edHead"><span><small>Author</small>Nick Rios</span><i></i></span>'+
        '<span class="edFoot"><span><small>Project name</small>'+names[key]+'</span><span><small>Field</small>'+
        (key==='tide'?'Visualization':'Agent tracing')+'</span></span>';
      el.append(host);
    }else if(!detail&&['trace','tide'].includes(key)){
      el.querySelector('.nrArt').replaceChildren(host);
    }else el.replaceChildren(host);
    const options={key,detail,reduced:motion.matches||!!navigator.connection?.saveData};
    return make(host,options);
  }

  let live=null;
  function handoff(item,archive){
    const next=prints.get(item);
    if(live!==next){live?.setActive(false);live=next}
    archive(next?null:item);
    if(next)next.setActive(true);
  }
  function install(el,key){
    if(!factory(key))return;
    const piece=mount(el,key,false);
    if(piece)prints.set(el,piece);
  }

  // The four button treatments are real rollout presets. They drive the same
  // input as the slider so the flow, architecture and result stay in sync.
  function rollout(demo){
    const controls=demo.querySelector('.forkButtons');
    const slider=demo.querySelector('#weight');
    const half=document.createElement('button');
    half.type='button';half.id='halfRollout';half.textContent='Split 50%';
    controls.insertBefore(half,controls.lastChild);
    controls.classList.add('buttonPrint');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Rollout presets');
    const presets=[0,5,50,100];
    const sync=()=>Array.from(controls.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(+slider.value===presets[i])));
    Array.from(controls.children).forEach((b,i)=>{
      const ink=document.createElement('span');
      ink.textContent=b.textContent;
      b.replaceChildren(ink);
      b.onclick=()=>{
        slider.value=presets[i];
        slider.dispatchEvent(new Event('input',{bubbles:true}));
        if(!motion.matches){
          const transform=['translateX(-9px)','scale(.82)','rotate(-6deg) scale(.93)','translateX(7px)'][i];
          ink.animate([{transform},{transform:'none'}],{duration:470,easing:'cubic-bezier(.23,1.48,.34,1)'});
        }
      };
    });
    slider.addEventListener('input',sync);
    sync();
    demo.prepend(controls);
  }

  // Keep the shared project renderer intact. The larger edition replaces the duplicate still.
  function sheet(panel){
    const photo=panel.querySelector('.poster');
    const figure=document.createElement('figure');
    const demo=panel.querySelector('#demo');
    const summary=panel.querySelector('#summary');
    figure.className='paperStudy';
    const jump=document.createElement('button');
    jump.type='button';jump.textContent='Try demo';jump.setAttribute('aria-controls','demo');
    jump.onclick=()=>{
      demo.tabIndex=-1;demo.focus({preventScroll:true});
      demo.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
    };
    panel.querySelector('.sheetLinks').prepend(jump);
    let piece,visible=false;
    function update(){piece?.setActive(visible&&!document.hidden&&panel.open&&!motion.matches&&!navigator.connection?.saveData)}
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;update();
    },{root:panel});
    function dispose(){
      observer.disconnect();visible=false;
      piece?.destroy();piece=null;figure.remove();figure.replaceChildren();
      photo.hidden=false;
      demo.removeAttribute('tabindex');
    }
    function show(){
      dispose();
      const key=panel.dataset.id;
      if(key==='route')rollout(demo);
      jump.hidden=!factory(key);
      if(jump.hidden)return;
      panel.querySelector('.sheetLinks button[aria-controls="mechanism"]').hidden=true;
      figure.dataset.art=key;
      figure.setAttribute('aria-label',more[key]);
      summary.after(figure);
      photo.hidden=true;
      piece=mount(figure,key,true);
      observer.observe(figure);
    }
    window.addEventListener('nrProject',show);
    window.addEventListener('nrProjectClose',dispose);
    document.addEventListener('visibilitychange',update);
    motion.addEventListener('change',()=>{
      for(const [el,piece] of prints){piece.destroy();install(el,el.dataset.project)}
      live=null;
      if(panel.open)show();
    });
  }
  window.nrStudies={install,handoff,sheet,ownsCard};
})();
