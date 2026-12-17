// Motion prints for the archive. The case viewer keeps its own full-height artwork.
;(() => {
  'use strict';
  const films = {
    gostly:'gostly-logo', adapter:'layers', ws:'walk',
    find:'magnet-motion', data:'punch-motion', digest:'dice-motion',
    trace:'ride-motion', bench:'score-motion', vinyl:'vinyl-motion',
    tide:'tide-motion', route:'canary-motion'
  };
  const illustrations = {talkdesk:'presence.svg',clearbit:'clearbit-form.gif',cpu:'cpu-motion.svg'};
  const base='studio/gallery/';
  const names = {
    find:'Iron filings form a 404 and then a 200 under a magnet',
    trace:'A rider crossing a moonlit city on a motorcycle',
    data:'A stack of punched cards with the three validation results',
    bench:'A tennis scoreboard for parsed and populated replies',
    cpu:'A violet fan behind a metal grille',
    vinyl:'A spinning orange record and eight sequencer keys lighting in time',
    tide:'A red buoy rises and falls above a 24-hour tide curve'
  };
  function cover(p,image){
    const art=films[p.id] || illustrations[p.id]?.split('.')[0];
    image.alt=names[p.id] || p.alt;
    if(art){
      const error=image.onerror;
      image.onerror=()=>{
        image.onerror=error;
        if(p.id==='talkdesk'||p.id==='clearbit'||image.src.endsWith(p.src))return error();
        image.alt=p.alt;
        image.src=p.src;
      };
    }
    image.src=art ? base+art+'.webp' : p.src;
    return image;
  }

  // Draw the marks on the photographic plates, in their original square coordinates.
  function marks(key){
    const layer=document.createElement('span');
    layer.className='nrOverlay';
    layer.setAttribute('aria-hidden','true');
    let shapes='';
    if(key==='stack'){
      shapes=['M338 246 Q500 335 648 232','M347 265 Q384 366 461 391','M649 249 Q619 369 535 391'].map((d,i)=>
        '<path d="'+d+'" pathLength="100" style="--lag:'+i*.42+'s"/>').join('');
    }else{
      shapes=[[119,643],[258,524],[450,439],[638,348]].map(([x,y],i)=>
        '<g transform="translate('+x+' '+y+')"><g style="--lag:'+i*.25+'s">'+
        '<path d="M0 -7v-60"/><circle r="10" fill="white" stroke="none"/>'+
        '<text y="-81" text-anchor="middle">0'+(i+1)+'</text></g></g>').join('');
    }
    layer.innerHTML='<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">'+shapes+'</svg>';
    return layer;
  }
  function watch(grid,popup){
    const prints=[...grid.querySelectorAll('.nrOpen')];
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const saveData=navigator.connection?.saveData;
    let focused,hovered,current,stop,timer;
    // Shortlist only intersecting covers. Scroll doesn't fetch the whole film library.
    const seen=new Set();
    function play(item){
      if(current===item)return;
      stop?.();
      current=item;
      if(!item)return;
      const key=item.dataset.project;
      const target=item.querySelector('.nrArt');
      let media;
      item.classList.add('is-previewing');
      if(films[key]){
        media=document.createElement('video');
        media.muted=media.defaultMuted=media.playsInline=media.loop=true;
        media.disablePictureInPicture=true;
        media.onplaying=()=>{
          const reveal=()=>{if(media.isConnected&&!media.paused)media.classList.add('nrReady')};
          if(media.requestVideoFrameCallback)media.requestVideoFrameCallback(reveal);
          else reveal();
        };
        media.onerror=media.onwaiting=()=>media.classList.remove('nrReady');
        media.src=base+films[key]+'.mp4';
      }else if(illustrations[key]){
        media=new Image();
        media.alt='';
        media.onload=()=>media.classList.add('nrReady');
        media.src=base+illustrations[key];
      }else{
        media=marks(key);
        media.classList.add('nrReady');
      }
      media.setAttribute('aria-hidden','true');
      media.classList.add('nrPreview');
      target.insertBefore(media,target.querySelector('.nrPeek'));
      if(media instanceof HTMLVideoElement)media.play().catch(()=>{});
      stop=()=>{
        item.classList.remove('is-previewing');
        media.remove();
        if(media instanceof HTMLVideoElement){
          media.pause();
          media.removeAttribute('src');
          media.load();
        }
        stop=null;
      };
    }
    function choose(){
      if(document.hidden||popup.open||motion.matches||document.documentElement.classList.contains('no-motion'))return play(null);
      const available=el=>el && !el.hidden && seen.has(el);
      if(available(focused))return play(focused);
      if(available(hovered))return play(hovered);
      if(saveData||grid.dataset.mode==='index')return play(null);
      let best=null,score=Infinity;
      for(const el of prints){
        if(!available(el))continue;
        const box=el.querySelector('.nrArt').getBoundingClientRect();
        if(box.bottom<100||box.top>innerHeight-64)continue;
        const d=Math.abs(box.y+box.height*.5-innerHeight*.54);
        if(d<score){score=d;best=el}
      }
      play(best);
    }
    function queue(){
      clearTimeout(timer);
      timer=setTimeout(choose,105);
    }
    for(const item of prints){
      item.addEventListener('pointerenter',event=>{
        if(event.pointerType!=='mouse')return;
        focused=null;
        hovered=item;
        queue();
      });
      item.addEventListener('pointerleave',()=>{
        if(hovered===item){hovered=null;queue()}
      });
      item.addEventListener('focus',()=>{if(item.matches(':focus-visible')){focused=item;queue()}});
      item.addEventListener('blur',()=>{focused=null;queue()});
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const item=entry.target.closest('.nrOpen');
        if(entry.isIntersecting)seen.add(item);
        else seen.delete(item);
      }
      if(current&&!seen.has(current))play(null);
      queue();
    });
    prints.forEach(el=>observer.observe(el.querySelector('.nrArt')));
    const changes=new MutationObserver(choose);
    changes.observe(popup,{attributes:true,attributeFilter:['open']});
    changes.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',choose);
    motion.addEventListener('change',choose);
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue,{passive:true});
    const refresh=n=>{
      grid.dataset.count=n;
      hovered=focused=null;
      play(null);
      queue();
    };
    refresh(prints.length);
    return {refresh};
  }
  window.nrArchive={cover,watch};
})();
