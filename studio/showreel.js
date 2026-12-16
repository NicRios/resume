;(()=>{
  'use strict';
  const area = document.querySelector('#reel');
  if (!area || document.documentElement.dataset.reel==='film') return;
  const PAGE=document.getElementById('page');
  const prefers = matchMedia('(prefers-reduced-motion: reduce)');
  const option=document.documentElement.dataset;
  const bench=option.reel==='bench';
  const portraits={original:'nick.jpg', cut:'studio/portraits/cut.webp', oil:'studio/portraits/oil.webp',
    ink:'studio/portraits/ink.webp', abstract:'studio/portraits/abstract.webp'};
  area.dataset.layout=bench?'bench':'cinema';
  const cases = [
    ['gostly','Gostly','AI agent testing'],
    ['epochs','Checkpoint 03','Model evaluation'],
    ['trace','Night ride','Agent tracing']
  ];
  const covers={gostly:'studio/gallery/gostly-logo.webp',epochs:'studio/gallery/epochs.webp',trace:'studio/gallery/trace.webp'};
  // Match the 0.20–0.34 validation-loss scale used by the checkpoint demo.
  const losses=[.3273,.2404,.2178,.2311];
  const coords=losses.map((value,i)=>[65+i*240,Math.round(405-(value-.20)*286/.14)]);
  const linePath='M'+coords.map(point=>point.join(' ')).join('L');
  const chevron = '<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M1 12H26M15 1l11 11-11 11"/></svg>';
  area.innerHTML=`
    <div class="srScene">
      <div class="srWall" aria-hidden="true">
        <div class="srType"><span>DEMO</span> <span>REEL</span></div>
        <div class="srFigure"><img alt="" loading="lazy" decoding="async" width="900" height="900"></div>
      </div>
      <button type="button" class="srEnter">${bench?'Try the demos':'Watch the reel'} <span aria-hidden="true">↓</span></button>
      <div class="srFilm">
        ${bench?`<div class="srShelf" role="group" aria-label="Choose a demonstration">${cases.map(([id,title],i)=>`<button class="srSelect" data-cut="${i}" type="button"><img alt="" src="${covers[id]}" loading="lazy"><span>${title}</span></button>`).join('')}</div>`:''}
        <button class="srWatch" type="button" aria-haspopup="dialog">
          <span class="srCut srCut0">
            <video class="srGhost" preload="none" muted loop playsinline disablepictureinpicture poster="studio/gallery/gostly-logo.webp"></video>
            <span class="srCopy"><span>FLIGHT  /  008</span><strong>1 SEAT<br>LEFT</strong><span class="srSignal">Capture</span></span>
          </span>
          <span class="srCut srCut1" hidden>
            <svg class="srChart" aria-hidden="true" viewBox="0 0 850 480">
              <defs><linearGradient id="srPlot" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#e2f14b" stop-opacity=".35"/><stop offset="1" stop-color="#e2f14b" stop-opacity="0"/></linearGradient></defs>
              <g stroke="#e2f14b" stroke-opacity=".26" stroke-dasharray="3 6"><path d="M49 136H810M49 225H810M49 315H810M49 404H810"/></g>
              <path d="${linePath}V425H65Z" fill="url(#srPlot)"/>
              <path d="${linePath}" stroke="#e2f14b" stroke-width="3" stroke-opacity=".18" fill="none"/>
              <g class="srTicks" fill="#eeeae4" text-anchor="middle">${[65,305,545,785].map((x,i)=>`<text y="448" x="${x}">0${i+1}</text>`).join('')}</g>
              <path class="srCurve" d="${linePath}" pathLength="1" stroke="#e2f14b" stroke-width="5" fill="none"/>
              <g class="srPoints" fill="#e2f14b"></g>
            </svg>
            <span class="srReadout">Validation loss ↓</span>
            <span class="srEpoch"></span>
          </span>
          <span class="srCut srCut2" hidden>
            <video preload="none" muted loop playsinline disablepictureinpicture poster="studio/gallery/trace.webp"></video>
            <span class="srTrace"></span>
          </span>
        </button>
        <div class="srRead"><span class="srNote"></span><span class="srMark"></span></div>
        <div class="srStrip"><i></i>${bench?'<input type="range" min="0" max="1000" aria-label="Scrub project animation">':''}</div>
        <span class="srTransport">
          <button class="srToggle" type="button" aria-label="Pause reel"></button>
          <span class="srLabel" aria-live="off"><span class="srCount"></span><button type="button" class="srTitle" aria-haspopup="dialog"></button></span>
          <button type="button" class="srPrev" aria-label="Previous project">${chevron}</button>
          <button type="button" class="srNext" aria-label="Next project">${chevron}</button>
        </span>
      </div>
    </div>`;
  const q=s=>area.querySelector(s);
  const reveal=q('.srEnter');
  const goToFilm=()=>PAGE.scrollTo({top:PAGE.scrollTop+area.getBoundingClientRect().top-PAGE.getBoundingClientRect().top+.83*PAGE.clientHeight,behavior:prefers.matches?'instant':'smooth'});
  reveal.onclick=()=>{
    goToFilm();
    q('.srWatch').focus({preventScroll:true});
  };
  const portraitImage=q('.srFigure img');
  portraitImage.onerror=()=>{portraitImage.onerror=null;portraitImage.src='nick.jpg'};
  portraitImage.src=portraits[option.portrait] || portraits.original;
  const selects=area.querySelectorAll('.srSelect');
  const seek=q('.srStrip input');
  const note=q('.srNote'), mark=q('.srMark');
  function explain(text,index){
    note.textContent=text;
    mark.textContent='0'+(index+1);
    if(!prefers.matches && playing)note.animate([{opacity:.12,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
  }
  const slides=[...area.querySelectorAll('.srCut')], film=q('.srFilm'), wall=q('.srWall');
  const clamp=t=>Math.max(0,Math.min(1,t)), smooth=t=>{ t=clamp(t);return t*t*(3-2*t) };
  const clips=[
    {node:q('.srGhost'),src:'studio/gallery/gostly-logo.mp4'},
    null,
    {node:q('.srCut2 video'),src:'studio/assets/night.mp4'}
  ];
  const signal=q('.srSignal'), copy=q('.srCopy strong'), indicator=q('.srStrip i');

  const shade=q('.srChart path[fill="url(#srPlot)"]');
  const chart=q('.srCurve'), caption=q('.srEpoch'), trace=q('.srTrace');
  q('.srPoints').innerHTML=losses.map((v,i)=>`<g transform="translate(${coords[i].join(' ')})"><circle r="9"/><text x="${i===0?-15:i===3?-70:-46}" y="-32">${v}</text></g>`).join('');
  const points=[...area.querySelectorAll('.srPoints g')];
  const duration=8800;
  let playing=!prefers.matches, active=false, inView=false, position=0, elapsed=0, last=0, frame=0, shown=-1;
  function flight(t){
    const step=t<.32?0:t<.61?1:2;
    if(step!==shown){
      copy.innerHTML=step===1?'SOLD<br>OUT':'1 SEAT<br>LEFT';
      signal.textContent=['Live capture','Live check','Local replay'][step];
      signal.style.color=step===1?'#ff8048':'#e2f14b';
      explain(['Record a flight search for an agent test.','The flight sold out. Same code, new result.','Replay the saved reply with zero live calls.'][step],step);
      shown=step;
    }
  }
  function paint(){
    const t=elapsed/duration;
    indicator.style.width=(t*100)+'%';
    if(seek){
      seek.value=Math.round(t*1000);
      seek.setAttribute('aria-valuetext',(t*duration/1000).toFixed(1)+' seconds');
    }
    if(position===0)flight(t);
    else if(position===1){
      const p=.025+.975*smooth(t/.64);
      chart.style.strokeDashoffset=1-p;
      shade.style.opacity=.34+.66*p;
      points.forEach((node,i)=>node.style.opacity=smooth((p-i*.3+.1)*10));
      const phase=t>.73?4:Math.min(3,Math.floor(p*3+.12));
      if(phase!==shown){
        caption.textContent=phase===4?'Kept epoch 03':'Epoch 0'+(phase+1);
        points[2].querySelector('circle').setAttribute('r',phase===4?17:9);
        explain(['Test on 128 held-out examples.','A second pass lowers validation loss.','Token accuracy reaches 94.81%.','Accuracy reaches 95.19%. Loss rises.','Keep epoch 3 for its lower validation loss.'][phase],phase);
        shown=phase;
      }
    }else{
      const phase=Math.min(2,Math.floor(t*3));
      if(phase!==shown){
        trace.textContent=['01  /  “Find a bike for Friday”','02  /  find_bikes(date = null)','03  /  Saturday · 4 available'][phase];
        explain(['Follow an AI agent through a rental search.','The agent drops the date from its tool call.','Trace the wrong answer to a missing field.'][phase],phase);
        shown=phase;
      }
    }
  }
  function run(){
    cancelAnimationFrame(frame);frame=0;
    const start=active&&playing&&!document.hidden&&!document.querySelector('dialog[open]');
    clips.forEach((clip,i)=>{
      if(!clip)return;
      const video=clip.node;
      if(active&&position===i&&(start||bench)){
        if(!video.hasAttribute('src'))video.src=clip.src;
        if(start)video.play().catch(()=>{});else video.pause();
      }else{
        video.pause();
        if(!active&&video.hasAttribute('src')){video.removeAttribute('src');video.load()}
      }
    });
    if(start){last=performance.now();frame=requestAnimationFrame(step)}
    q('.srToggle').setAttribute('aria-label',playing?'Pause reel':'Play reel');
    q('.srToggle').classList.toggle('srPlaying',playing);
  }
  function show(n,animate=true){
    position=(n+3)%3;
    elapsed=playing ? 0 : .7*duration;
    shown=-1;
    slides.forEach((s,i)=>s.hidden=i!==position);
    const [key,title,category]=cases[position];
    selects.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===position)));
    q('.srWatch').setAttribute('aria-label','Open '+title+' · '+category);
    q('.srCount').textContent='0'+(position+1)+' / 03';
    q('.srTitle').textContent=title+' ↗';
    if(animate&&!prefers.matches){
      const animation=bench?[{translate:'5% 0',opacity:0},{translate:'0',opacity:1}]:[{clipPath:'inset(0 0 100% 0)',scale:1.12},{clipPath:'inset(0)',scale:1}];
      slides[position].animate(animation,{duration:530,easing:'cubic-bezier(.22,.8,.18,1)'});
    }
    paint();run();syncFilm();
  }
  function step(now){
    const delta=now-last;
    if(delta>=1000/40){
      elapsed+=Math.min(delta,100);last=now;
      if(elapsed>=duration){
        if(bench)elapsed=0;
        else {show(position+1);return}
      }
      paint();
    }
    frame=requestAnimationFrame(step);
  }
  function move(){
    const rect=area.getBoundingClientRect(), h=PAGE.clientHeight;
    if(!h)return;
    const at=prefers.matches?1:smooth((.06-rect.top/h)/.86);
    const p=1-at;
    reveal.hidden=at>.23;
    reveal.style.opacity=clamp(1-at*4.4);
    const tall=rect.width<=h;
    if(bench){
      film.style.transform=tall?
        'translate3d(-50%,'+(-50+101*p)+'%,0) scale('+(1-p*.14)+')':
        'translate3d('+(-50+p*110)+'%,-50%,0)';
      wall.style.transform=tall?'translateY('+(-at*13)+'%)':'translateX('+(-at*26)+'%) scale('+(1-.04*at)+')';
      q('.srType').style.opacity=1-at;
    }else{
      film.style.transform='translate3d('+(-50+14*p)+'%,'+(-50+86*p)+'%,0) rotate('+(-12*p)+'deg) scale('+(1-.37*p)+')';
      wall.style.transform=tall?'translateY('+(-at*9)+'%)':'scale('+(1+.04*at)+')';
      wall.style.opacity=1-.61*at;
    }
    const visible=inView&&!area.closest('[hidden],[inert]')&&rect.height>0;
    if(visible!==active){active=visible;run()}
  }
  function syncFilm(){
    const video=clips[position]?.node;
    if(video&&Number.isFinite(video.duration)&&video.duration>0)
      video.currentTime=elapsed/duration*video.duration;
  }
  clips.forEach((clip,i)=>{
    if(!clip)return;
    clip.node.onloadedmetadata=()=>{
      if(i===0)clip.node.playbackRate=clip.node.duration/(duration/1000);
      if(i===position)syncFilm()
    }
  });
  if(bench){
    seek.oninput=()=>{
      playing=false;
      elapsed=Number(seek.value)/1000*duration;
      run();syncFilm();paint();
    };
    selects.forEach((button,index)=>button.onclick=()=>{
      if(position!==index){playing=!prefers.matches;show(index)}
      else {elapsed=0;paint();syncFilm()}
    });
  }
  film.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')&&!reveal.hidden)goToFilm();
  });
  q('.srWatch').onclick=()=>window.nrOpen(cases[position][0]);
  q('.srTitle').onclick=q('.srWatch').onclick;
  q('.srPrev').onclick=()=>show(position-1);
  q('.srNext').onclick=()=>show(position+1);
  q('.srToggle').onclick=()=>{playing=!playing;run()};
  prefers.addEventListener('change',()=>{playing=!prefers.matches;show(position,false);move()});
  window.addEventListener('nrFrame',move);
  ['nrProject','nrProjectClose'].forEach(event=>window.addEventListener(event,run));
  document.addEventListener('visibilitychange',run);
  const site=area.closest('#site');
  if(site)new MutationObserver(move).observe(site,{attributes:true,attributeFilter:['hidden','inert']});
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;move()},{root:PAGE}).observe(film);
  show(bench?1:0,false);move();
})();
