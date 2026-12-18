// A wall of type. Native vertical scroll carries the seven case studies through it.
;(()=>{
  'use strict';
  const work=document.querySelector('#work'), page=document.querySelector('#page');
  const cases=window.nrCases, dialog=document.querySelector('#nrCase');
  if(!work || !page || !cases || !window.nrOpen || work.querySelector('.selStage'))return;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const mobile=matchMedia('(max-aspect-ratio: 1/1)');
  const shots=[
    ['gostly','gostly-logo',.42,.34],
    ['adapter','layers',.36,.67],
    ['talkdesk','presence',.48,.36],
    ['clearbit','clearbit-form',.37,.64],
    ['stack','cluster',.49,.37],
    ['epochs','pace',.33,.69],
    ['ws','walk',.46,.38]
  ];
  const stage=document.createElement('div');
  stage.className='selStage';
  stage.innerHTML='<h2 class="nrHidden">Selected work</h2><div class="selScene"><div class="selRow" role="group" aria-label="Featured projects"></div></div>'+
    '<a class="selAll" href="projects.html">All projects <span aria-hidden="true">↗</span></a>';
  work.classList.add('selEnabled');
  work.append(stage);
  const scene=stage.querySelector('.selScene'),row=stage.querySelector('.selRow');

  // Each row has its own pitch and speed. Only the outer rows can cross in front of the film.
  const glyphs=[
    [72,'M0 0H19L21 73L27 0H45L51 73L53 0H72L65 100H41L36 45L31 100H7Z'],
    [46,'M0 19Q0 0 23 0T46 19V81Q46 100 23 100T0 81ZM19 20V80Q19 85 23 85T27 80V20Q27 15 23 15T19 20Z'],
    [47,'M0 0H24Q45 0 45 18V42Q45 52 36 56L47 100H27L19 58V100H0ZM19 16V44H22Q26 44 26 40V20Q26 16 22 16Z'],
    [49,'M0 0H19V39L29 0H49L35 46L49 100H29L21 61L19 70V100H0Z']
  ];
  let width=0,height=0,letters=[];
  function typeset(){
    letters.forEach(({node})=>node.remove());
    letters=[];
    glyphs.forEach(([w,d],r)=>{
      const gap=height*[.235,.151,.157,.19][r];
      const count=2*Math.ceil(width/(gap*2))+3;
      for(let j=0;j<count;j++){
        const node=document.createElement('span');
        node.className='selGlyph';
        node.setAttribute('aria-hidden','true');
        node.innerHTML='<svg viewBox="0 0 '+w+' 100"><path fill-rule="evenodd" d="'+d+'"/></svg>';
        node.style.width=height*.19*w/100+'px';
        node.style.height=height*.19+'px';
        if((r===0 && j%4===0)||(r===3 && j%3===0))node.classList.add('selFront');
        scene.append(node);
        letters.push({node,gap,r,slot:j-(count-1)/2,count});
      }
    });
  }

  let hovered=null,playing=null;
  const tiles=shots.map(([id,art,size,y],index)=>{
    const p=cases.find(c=>c.id===id);
    const node=document.createElement('button');
    node.type='button';
    node.className='selTile';
    node.dataset.case=p.id;
    node.setAttribute('aria-haspopup','dialog');
    node.setAttribute('aria-label','Open '+p.title+'. '+p.description);
    const custom=id==='stack'||id==='ws';
    const prefix=custom?'studio/featured/':'studio/gallery/';
    const poster=prefix+art+(custom?'.jpg':'.webp');
    node.innerHTML='<span class="selFilm"><img alt="" draggable="false" src="'+poster+'"></span>'+
      '<span class="selCaption"><b>'+p.title+'</b><span>'+p.tag+'</span></span>';
    row.append(node);
    const screen=node.firstElementChild;
    let motion;
    if(id==='talkdesk'){
      motion=new Image();
      motion.alt='';
      motion.onload=()=>motion.classList.add('selReady');
    }else if(id!=='epochs'){
      motion=document.createElement('video');
      motion.muted=motion.defaultMuted=motion.loop=motion.playsInline=true;
      motion.disablePictureInPicture=true;
      motion.addEventListener('playing',()=>motion.classList.add('selReady'));
    }
    if(motion)screen.append(motion);
    const src=prefix+art+(id==='gostly'&&mobile.matches?'-mobile':'')+(id==='talkdesk'?'.svg':'.mp4');
    node.addEventListener('click',()=>{
      node.focus({preventScroll:true});
      window.nrOpen(id);
      play(null);
    });
    node.addEventListener('focus',()=>{if(node.matches(':focus-visible'))center(index)});
    node.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=node;draw()}});
    node.addEventListener('pointerleave',()=>{hovered=null;draw()});
    return {node,size,y,motion,src};
  });
  function play(next){
    if(document.hidden || dialog?.open || reduced.matches)next=null;
    if(next===playing)return;
    if(playing){
      playing.node.classList.remove('selActive');
      const media=playing.motion;
      if(media instanceof HTMLVideoElement)media.pause();
      else if(media){media.classList.remove('selReady');media.removeAttribute('src')}
    }
    playing=next;
    if(!next)return;
    next.node.classList.add('selActive');
    const media=next.motion;
    if(!media)return;
    if(!media.hasAttribute('src'))media.src=next.src;
    if(media instanceof HTMLVideoElement)media.play().catch(()=>{});
  }

  const clamp=n=>Math.min(1,Math.max(0,n));
  const length=tiles.length-1;
  const track=()=>Math.max(1,work.offsetHeight-stage.offsetHeight);
  const stops=()=>mobile.matches ? .73 : .84;
  const lead=()=>mobile.matches ? 0 : .19;
  function center(i){
    if(reduced.matches)return;
    const delta=work.getBoundingClientRect().top+track()*(i+lead())/(length+stops()+lead());
    page.scrollBy({top:delta,behavior:'instant'});
  }
  row.addEventListener('keydown',event=>{
    const i=tiles.findIndex(({node})=>node===event.target);
    const target={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:length}[event.key];
    if(target===undefined)return;
    event.preventDefault();
    hovered=null;
    const index=Math.max(0,Math.min(length,target));
    tiles[index].node.focus({preventScroll:!reduced.matches});
    center(index);
    draw();
  });
  function draw(){
    const bounds=work.getBoundingClientRect();
    const h=stage.offsetHeight,w=stage.offsetWidth;
    if(!w || !h || reduced.matches || bounds.top>=page.clientHeight || bounds.bottom<=0){
      play(null);return;
    }
    if(width!==w || height!==h){width=w;height=h;typeset()}
    const t=clamp(-bounds.top/track());
    const reveal=clamp(1-bounds.top/h);
    const u=clamp((reveal-.52)/.46),open=u*u*(3-2*u);
    const shut=1-open;
    scene.style.clipPath=open===1?'none':'inset('+12*shut+'% '+Math.max(29,50-11*h/w)*shut+'% round '+20*shut+'vh)';
    stage.lastElementChild.style.opacity=open;
    stage.lastElementChild.inert=open<.25;
    scene.style.setProperty('--work-ink','color-mix(in srgb, var(--selInk) '+(open*100)+'%, var(--selAccent))');
    for(const {node,slot,r,gap,count} of letters){
      const off=t*[-2.2,-4.6,-3.6,-2.9][r]+open*[.45,0,.42,-.35][r];
      const phase=((slot+off+count*1.5)%count)-count*.5;
      const x=phase*gap;
      const side=x/w*2;
      const scale=(1+.19*side*side)*(.78+.22*open);
      const y=(r-1.5)*.214*h*scale;
      node.style.opacity=slot===0 ? 1 : open;
      node.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+(-side*(r-1.5)*2.7)+'deg) scale('+scale+')';
    }
    const portrait=mobile.matches;
    const pos=t*(length+stops()+lead())-lead();
    let nearest=Infinity,active=null;
    tiles.forEach((tile,i)=>{
      const {node,size,y}=tile;
      const dx=(i-pos)*(portrait ? .76 : .655)+(1-open)*.68;
      const scale=1-.18*Math.min(Math.abs(dx),1);
      const cardWidth=Math.min(w*(portrait ? .89 : size),h*.73);
      const cy=portrait ? (i%2 ? .67 : .34) : y;
      node.style.width=cardWidth+'px';
      node.style.transform='translate3d('+dx*w+'px,'+(cy-.5)*h+'px,0) translate(-50%,-50%) rotate('+(-dx*3)+'deg) scale('+scale+')';
      const distance=node===hovered?-1:Math.abs(dx);
      if(distance<nearest){nearest=distance;active=tile}
    });
    play(reveal>.68&&bounds.bottom>.35*h?active:null);
  }
  window.addEventListener('nrFrame',draw);
  document.addEventListener('visibilitychange',draw);
  dialog?.addEventListener('close',draw);
  reduced.addEventListener('change',()=>{
    const tile=tiles.find(item=>item.node===document.activeElement) || playing;
    stage.lastElementChild.inert=false;
    if(tile){
      if(reduced.matches)tile.node.scrollIntoView({block:'center',behavior:'instant'});
      else center(tiles.indexOf(tile));
    }
    draw();
  });
  new ResizeObserver(draw).observe(stage);
  draw();
})();
