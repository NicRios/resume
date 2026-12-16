;(()=>{
'use strict';
const projects = [
  ['gostly','Gostly','Agent testing','Test an AI agent against a sold-out flight.','enterprise ai','studio/gallery/gostly-logo.webp','The Gostly AI ghost lifting to reveal five layers of a test environment'],
  ['talkdesk','Talkdesk','Integrations','Keep two apps in sync when a call comes in.','enterprise','studio/gallery/talkdesk.webp','Red telephone receiver floating in the clouds'],
  ['epochs','Checkpoint 03','Model evaluation','Accuracy went up. Why keep the earlier model?','ai','studio/gallery/epochs.webp','Runner on a red track'],
  ['find','Retrieval','RAG','What if the closest match is an error?','ai','studio/gallery/find.webp','A red magnet catching iron filings'],
  ['adapter','Small adapters','Fine-tuning','Teach a model one API with 508 examples.','ai','studio/gallery/adapter.webp','Layers of circuitry separated in midair'],
  ['stack','Temporary worlds','Integration tests','Spin up four services, run a test and tear it all down.','infra','studio/gallery/stack.webp','Chrome servers inside a bubble'],
  ['clearbit','Clearbit','Automation','Trace a missing field back to its source.','enterprise','studio/gallery/clearbit.webp','Chrome desk bell under a red glove'],
  ['data','Half a million','GPU training','What did the last hour of training buy?','ai infra','studio/gallery/data.webp','Pink punched card lifted from a stack'],
  ['digest','Same again','Reproducibility','Replay the same test on two architectures.','infra','studio/gallery/digest.webp','Two matching metallic dice in orange light'],
  ['trace','Night ride','Agent tracing','Find out where an AI agent lost track of Friday.','ai creative','studio/gallery/trace.webp','Café racer streaking through neon city light'],
  ['bench','The scorecard','Benchmarks','A valid response can still be empty.','ai','studio/gallery/bench.webp','A tennis ball above a painted line'],
  ['cpu','CPU runners','Inference','Can a faster failure make a model look better?','ai infra','studio/gallery/cpu.webp','Translucent violet fan blades'],
  ['ws','Working Standard','Studio concept','Keep two illustrated walkers in step across four styles.','creative','studio/gallery/ws.webp','Print roller on paper'],
  ['vinyl','Side B','Web Audio','Make an eight-step beat from scratch.','creative','studio/gallery/vinyl.webp','A needle on orange vinyl'],
  ['tide','Low tide','Visualization','Scrub through a day at sea.','creative','studio/gallery/tide.webp','A bright red buoy in clear water'],
  ['route','Canary','Deployment','Try a new release on five requests in a hundred.','infra','studio/gallery/route.webp','A chrome switch with an orange lever']
].map(([id,title,tag,description,genre,src,alt],i)=>({id,title,tag,description,genre:genre.split(' '),src,alt,i}));
window.nrCases=projects;
const pad=x=>String(x).padStart(2,'0');
const work=document.getElementById('work');
const grid=work.querySelector('.nrGrid');
// Keep a single case viewer for the seven highlights and the complete gallery.
work.insertAdjacentHTML('afterend',`<dialog id="nrCase" aria-labelledby="caseTitle">
  <div class="bar">
    <button data-gallery-exit autofocus><svg viewBox="0 0 24 24"><path d="M23 12H1M11 2L1 12l10 10"/></svg>Back</button>
    <span id="number"></span>
    <button data-gallery-next>Next project <svg viewBox="0 0 24 24"><path d="M1 12h22M13 2l10 10-10 10"/></svg></button>
  </div>
  <div class="inside">
    <div class="poster"><img alt=""></div>
    <div class="story">
      <div class="role"></div>
      <h2 id="caseTitle"></h2>
      <p id="summary"></p>
      <div id="demo"></div>
      <div id="webProof" hidden></div>
      <div class="facts">
        <h3 id="lesson"></h3>
        <p id="decision"></p>
        <details id="mechanism"><summary>Under the hood</summary><p id="method"></p><pre><code></code></pre><small>Illustrative pseudocode</small></details>
        <a id="caseStudy" hidden>Read case study ↗</a>
        <a id="original" target="_blank" rel="noopener" hidden>Visit Gostly <svg viewBox="0 0 24 24"><path d="M3 21 21 3M3 3h18v18"/></svg></a>
      </div>
    </div>
  </div>
</dialog>
<template id="nrSites">
  <img data-screen="gostly-wide" alt="Gostly on a desktop" src="studio/gallery/gostly-wide.webp">
  <img data-screen="gostly-phone" alt="Gostly on a phone" src="studio/gallery/gostly-phone.webp">
  <img data-screen="ws-wide" alt="Working Standard on a desktop" src="studio/gallery/ws-wide.webp">
  <img data-screen="ws-phone" alt="Working Standard on a phone" src="studio/gallery/ws-phone.webp">
</template>`);
const popup=document.getElementById('nrCase');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('no-motion');
// Keep the artwork in the layout even when inline video cannot start.
window.nrCover=(p,loading='lazy')=>{
  const image=new Image();
  image.alt=p.alt;
  image.loading=loading;
  image.decoding='async';
  image.draggable=false;
  image.onerror=()=>{
    const fallback=document.createElement('span');
    fallback.className='nrCoverFallback';
    fallback.textContent=p.title;
    image.replaceWith(fallback);
  };
  image.src=p.src;
  if(p.id!=='gostly')return image;
  const cover=document.createDocumentFragment();
  const video=document.createElement('video');
  cover.append(image,video);
  video.className='nrGhostCover';
  video.setAttribute('aria-hidden','true');
  video.preload='none';
  video.muted=video.defaultMuted=video.playsInline=video.loop=true;
  video.disablePictureInPicture=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false;
  const active=()=>visible&&!reduced()&&!document.hidden&&!popup.open;
  const showStill=()=>{video.style.opacity='0'};
  function present(){
    if(active()&&!video.paused&&!video.error&&video.readyState>=2)video.style.opacity='1';
  }
  video.onplaying=()=>{
    if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(present);
    else present();
  };
  video.onwaiting=video.onpause=video.onerror=video.onemptied=showStill;
  video.onstalled=()=>{if(video.readyState<3)showStill()};
  function sync(){
    if(!active()){
      showStill();
      video.pause();
      if(reduced() && video.hasAttribute('src')){
        video.removeAttribute('src');
        video.load();
      }
      return;
    }
    if(!video.hasAttribute('src'))video.src='studio/gallery/gostly-logo.mp4';
    video.play().catch(()=>{if(video.paused)showStill()});
  }
  // A direct jump to Work can queue hidden and visible entries in a single delivery.
  const seen=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    sync();
  });
  const changes=new MutationObserver(sync);
  changes.observe(popup,{attributes:true,attributeFilter:['open']});
  changes.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  motion.addEventListener('change',sync);
  seen.observe(video);
  return cover;
};
let covers=[], displayed=projects;
if(grid){
  let filter='all';
  const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21 21 3M3 3h18v18"/></svg>';
  const controls=[...work.querySelectorAll('button[data-genre],button[data-mode]')];
  work.querySelector('#nrTotal').textContent='('+pad(projects.length)+')';
  covers=projects.map(p=>{
    const cover=document.createElement('button');
    cover.className='nrOpen';
    cover.dataset.project=p.id;
    cover.setAttribute('aria-haspopup','dialog');
    cover.setAttribute('aria-label','Open '+p.title+'. '+p.description);
    cover.innerHTML='<span class="nrArt"><span class="nrPeek" aria-hidden="true">Explore '+arrow+'</span></span>'+
      '<span class="nrCaption"><span class="nrName">'+p.title+'</span><span class="nrTag">'+p.tag+'</span>'+arrow+'</span><span class="nrStory">'+p.description+'</span>';
    const art=cover.querySelector('.nrArt');
    art.prepend(window.nrCover(p,p.i<2?'eager':'lazy'));
    art.onpointermove=e=>{
      if(e.pointerType!=='mouse')return;
      const b=art.getBoundingClientRect();
      const x=Math.max(60,Math.min(b.width-60,e.clientX-b.left)), y=Math.max(28,Math.min(b.height-28,e.clientY-b.top));
      art.style.setProperty('--px',x+'px');art.style.setProperty('--py',y+'px');
    };
    cover.onclick=()=>window.nrOpen(p.id);
    grid.appendChild(cover);
    return cover;
  });
  const matching=filter=>projects.filter(p=>filter==='all'||p.genre.includes(filter));
  let layout='gallery';
  controls.forEach(b=>{
    if (b.dataset.genre)b.insertAdjacentHTML('beforeend','<sup>'+pad(matching(b.dataset.genre).length)+'</sup>');
    b.onclick=()=>{

      if(b.dataset.genre){filter=b.dataset.genre;}else{layout=b.dataset.mode;}
      displayed=matching(filter);
      controls.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.genre===filter||c.dataset.mode===layout)));
      grid.dataset.mode=layout;
      work.querySelector('#nrTotal').textContent='('+pad(displayed.length)+')';
      work.querySelector('#nrResult').textContent=displayed.length+' projects in '+layout+' view';
      covers.forEach(c=>c.hidden=true);
      displayed.forEach((p,i)=>{
        const c=covers[p.i];
        c.hidden=false;
        c.dataset.entry=i;
        if (!reduced() && i<8) {
          c.getAnimations().forEach(a=>a.cancel());
          c.animate([{opacity:0,translate:'0 18px',clipPath:'inset(0 0 9% 0)'},{opacity:1,translate:'0 0',clipPath:'inset(0)'}],{duration:530,easing:'cubic-bezier(.18,.8,.18,1)',fill:'backwards',delay:45*i});
        }
      });
    };
  });
}
let current=null, sequence=projects, teardown;
const dispose=()=>{
  if (typeof teardown==='function')teardown();
  teardown=undefined;
  popup.querySelector('#demo').replaceChildren();
};
window.nrOpen=(id)=>{
  const p=projects.find(p=>p.id===id);
  if(!p)return;
  dispose();
  if (!popup.open){
    const relevant=displayed;
    sequence=relevant.includes(p)&&relevant.length>1?relevant:projects;
  }
  if(!sequence.includes(p))sequence=projects;
  current=p;
  const pic=popup.querySelector('.poster img');
  const study=popup.querySelector('#caseStudy');
  const detail={gostly:'gostly',route:'canary',talkdesk:'callbar'}[p.id];
  study.hidden=!detail;
  if(detail) study.href='work/'+detail+'.html';
  else study.removeAttribute('href');
  pic.src=p.src;
  pic.alt=p.alt;
  popup.querySelector('#number').textContent=pad(sequence.indexOf(p)+1)+' / '+pad(sequence.length);
  popup.querySelector('#caseTitle').textContent=p.title;
  teardown=lab.renderWork(p.id,popup);
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
  if(!reduced()){
    const bounds=(covers[p.i] || work.querySelector(`[data-case="${id}"]`))?.getBoundingClientRect();
    if(bounds?.height>0 && bounds.bottom>0 && bounds.top<innerHeight){

      pic.parentNode.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:650,easing:'cubic-bezier(.18,.8,.2,1)'});
    }
    popup.querySelector('.story').animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:490,delay:110,fill:'backwards',easing:'cubic-bezier(.18,.8,.2,1)'});
  }
  window.dispatchEvent(new CustomEvent('nrProject',{detail:{id:p.id}}));
};
window.nrClose=()=>{if(popup.open)popup.close()};
popup.querySelector('[data-gallery-exit]').onclick=window.nrClose;
popup.querySelector('[data-gallery-next]').onclick=()=>window.nrOpen(sequence[(sequence.indexOf(current)+1)%sequence.length].id);
popup.addEventListener('close',()=>{
  if (popup.open)return;
  dispose();
  window.dispatchEvent(new CustomEvent('nrProjectClose',{detail:{id:current?.id}}));
});
// Both pages support direct links and Back, with their own scroll containers.
window.nrProjectHistory=(scroller,openProject,onSection)=>{
  let returning=false,projectScroll=0;
  const caseID=()=>projects.find(p=>location.hash==='#project/'+p.id)?.id;
  window.addEventListener('nrProject',({detail})=>{
    if(caseID()===detail.id)return;
    const target='#project/'+detail.id;
    if(caseID())history.replaceState(history.state,'',target);
    else {projectScroll=scroller.scrollTop;history.pushState({nrCase:true},'',target)}
  });
  window.addEventListener('nrProjectClose',()=>{
    if(!caseID())return;
    if(history.state?.nrCase){returning=true;history.back()}
    else history.replaceState(null,'',grid?location.pathname+location.search:'#work')
  });
  function followHash(){
    const project=caseID();
    if(project){openProject(project);return}
    if(popup.open||returning){
      if(popup.open)popup.close();
      returning=false;
      scroller.scrollTop=projectScroll;
      return
    }
    onSection?.(location.hash.slice(1))
  }
  window.addEventListener('hashchange',followHash);
  return {caseID,followHash,rememberPosition:()=>{if(popup.open)projectScroll=scroller.scrollTop}}
};
const lab={};
/* Original conceptual maps. Only the values from this example are drawn. */
lab.systemMap=(project,source,weight,active)=>{
 let edges='',boxes='',notes='',describe='';
 function node(x,y,title,sub,primary=false,dim=false,width=85){
  boxes+='<g transform="translate('+x+' '+y+')" opacity="'+(dim?.68:1)+'"><rect x="'+(-width/2)+'" y="-22" width="'+width+'" height="44" rx="4" fill="#1f1e1b" stroke="'+(primary?'var(--hot)':'#6c6966')+'"/><text y="-2" fill="'+(primary?'var(--hot)':'#fff3e8')+'">'+title+'</text><text y="13" fill="#dfd6c9" font-size="11.6">'+sub+'</text></g>';
 }
 function line(d,lit=true,n=1.6){
  const color=lit?'var(--hot)':'#9f9790';
  edges+='<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+n+'" '+(lit?'':'stroke-dasharray="3,3"')+' marker-end="url(#tip'+(lit?1:0)+')"/>';
  if(lit)edges+='<path class="motionPath" d="'+d+'" fill="none" stroke="#fff6e9" stroke-width="2.1" stroke-dasharray="5 25"/>';
 }
 function text(x,y,s){notes+='<text x="'+x+'" y="'+y+'" fill="#ece5d8" font-size="11.8">'+s+'</text>'}
 if(project==='gostly'){
  const replay=source===2,save=source===0;
  node(47,34,'AI agent','Search');
  node(167,34,'Proxy',replay?'Match':'Forward',true);
  node(286,34,'Flights API',replay?'Bypassed':source?'Sold out':'1 seat',!replay,replay);
  node(286,139,'Redact',save?'Filter data':'Idle',save,!save);
  node(167,139,'Local store',replay?'Read':save?'Write':'Unchanged',replay||save,!replay&&!save);
  line('M90 29H123');line('M210 34H242',!replay);line('M286 57V115',save);
  line('M243 139H211',save);line('M167 116V58',replay);
  if(!replay)line('M243 48H211');
  line('M124 44H91');text(85,98,replay?'Saved reply':save?'Save a copy':'Live reply');
  describe=replay?'Local replay returns the stored answer. The external API is bypassed.':!save?'The live flight is sold out. The saved response stays unchanged.':'The proxy sends the request to the API. Redaction precedes storage.';
 }else if(project==='talkdesk'){
  const origin=source?'Teams':'Callbar',target=source?'Callbar':'Teams';
  node(47,35,origin,active?'In call':'Available');node(167,35,'Connector',active?'Call event':'Listening',active);
  node(286,35,target,active?'Busy':'Available',active);
  node(167,140,'Middleware',active?'Map event':'Idle',active,false,98);node(286,140,'CRM','Workflow');
  line('M90 35H123',active);line('M210 35H242',active);line('M167 58V116',active);line('M217 140H242',active);
  text(232,84,'Presence');text(85,140,'Call data');
  describe=!active?'Both apps are available and the connector is listening.':origin+' sends the event to '+target+'. Middleware can pass the call event into a CRM workflow.';
 }else if(project==='route'){
  node(47,86,'Client','Request');node(155,86,'Ingress','Weight',true);
  node(277,35,'Stable',(100-weight)+'%',weight<100,weight===100,99);
  node(277,140,'Canary',weight+'%',weight>0,weight===0,99);
  line('M90 86H111');line('M198 80H207Q215 80 215 72V43Q215 35 225 35',weight<100,1+(100-weight)*.032);
  line('M198 92H207Q215 92 215 100V132Q215 140 225 140',weight>0,1+weight*.032);
  text(62,26,'Incoming traffic');text(90,147,'One decision per request');
  describe=(100-weight)+' percent stable and '+weight+' percent canary, independent of replica count.';
 }
 const defs=['#9f9790','var(--hot)'].map((fill,n)=>'<marker id="tip'+n+'" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="7" refX="5.5" refY="3.5" orient="auto"><path d="M0 0L6 3.5 0 7Z" stroke="none" fill="'+fill+'"/></marker>').join('');
 return '<svg viewBox="0 0 334 174" role="img" aria-label="'+describe+'"><defs>'+defs+'</defs>'+edges+boxes+notes+'</svg>';
};

/* Offline, aggregate-only demonstrations. Each dataset is scoped to its own run. */
;(()=>{
  const count = n => n.toLocaleString('en-US');
  const axes = {
    loss: {caption:'Validation loss', unit:'Lower is better', values:[.3273,.2404,.2178,.2311], extent:[.20,.34], best:2},
    acc: {caption:'Token accuracy',unit:'Higher is better',values:[91.60,93.98,94.81,95.19],extent:[91,96],best:3}
  };
  projects.find(p=>p.id==='epochs').loss=axes.loss;
  const head = (title,tag) => '<div class="ml-h"><strong>'+title+'</strong><span>'+tag+'</span></div>';
  const details = (caption,body) => '<details><summary>'+caption+'</summary><p>'+body+'</p></details>';
  const group = (name,caption,choices) => '<div class="ml-choose" role="group" aria-label="'+caption+'">'+Object.entries(choices).sort(([a],[b])=>Number(b==='run')-Number(a==='run'))
    .map(([id,label])=>'<button type="button" data-ml-'+name+'="'+id+'">'+label+'</button>').join('')+'</div>';
  const bind = (el,name,onChange) => {
    const attr='data-ml-'+name, btns=[...el.querySelectorAll('['+attr+']')];
    for(const b of btns)b.onclick=()=>onChange(b.getAttribute(attr));
    return k=>btns.forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attr)===String(k))));
  };
  const adapter = el => {
    el.innerHTML=head('Adapter size','Rank calculator')+
      '<div class="ml-body">'+
      '<div class="ml-panels" aria-live="polite"><div><b class="ml-total"></b><span>Trainable weights</span></div><div><b class="ml-share"></b><span>Of full matrix</span></div></div>'+
      '<figure class="ml-banks" aria-hidden="true"><div><i class="ml-normal"></i>Frozen</div><em>+</em><div><i class="ml-skinny"></i>Up</div><em>×</em><div><i class="ml-short"></i>Down</div></figure>'+
      '<div class="ml-field"><label for="ml-rank">Adapter rank</label><output for="ml-rank"></output></div>'+
      '<input id="ml-rank" type="range" min="1" max="8" value="5">'+
      '<div class="ml-ticks" aria-hidden="true">'+[2,4,8,16,32,64,128,256].map(n=>'<span>'+n+'</span>').join('')+'</div>'+
      '<p class="ml-note">Try changing the rank for one 4,096 × 4,096 layer. Two thin matrices learn the update while the original stays fixed. Widths are exaggerated for visibility.</p></div>'+
      details('Recorded adapter settings','The demo used rank-stabilized LoRA at rank 32 with alpha 64, dropout 0.05 and learning rate 0.0002. It trained on 508 examples and validated on 128. The calculator models one layer using 2 × 4,096 × rank. It does not estimate the full model size.');
    const slider=el.querySelector('input');
    function update(){
      const n=Number(slider.value),r=2**n,t=8192*r;
      el.querySelector('.ml-total').textContent=count(t);
      el.querySelector('.ml-share').textContent=(100*t/4096**2).toFixed(2)+'%';
      slider.setAttribute('aria-valuetext','Rank '+r);
      el.querySelector('output').textContent=(r===32?'Recorded':'What if')+' · '+r;
      el.style.setProperty('--ml-r', (2+Math.sqrt(r)*2)+'%');
      el.querySelectorAll('.ml-ticks span').forEach((b,k)=>b.classList.toggle('ml-on',n===k+1));
    }
    slider.oninput=update; update();
  };
  const epochs = el => {
    let metric='loss', epoch=2;
    const fmt=(key,i)=>key==='loss'?axes.loss.values[i].toFixed(4):axes.acc.values[i].toFixed(2)+'%';
    el.innerHTML=head('Checkpoints','LoRA · 128 held out')+'<div class="ml-body">'+
      group('metric','Rank epochs by',{loss:'Validation loss',acc:'Token accuracy'})+
      '<div class="ml-chart"><svg aria-hidden="true" viewBox="0 0 400 135" preserveAspectRatio="none">'+
      '<defs><linearGradient id="ml-fade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--hot)" stop-opacity=".30"/><stop offset="1" stop-color="var(--hot)" stop-opacity=".02"/></linearGradient></defs>'+
      '<path stroke="#fff4" stroke-width="1" stroke-dasharray="2 5" d="M0 20H400 M0 76H400 M0 132H400"/><path class="ml-area" fill="url(#ml-fade)"/><path class="ml-curve" stroke="var(--hot)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>'+
      Array.from({length:4},(_,i)=>'<div class="ml-pt" style="left:'+(12.5+25*i)+'%"><span></span><i></i></div>').join('')+'</div>'+
      group('epoch','Inspect epoch',{1:'Epoch 1',2:'Epoch 2',3:'Epoch 3',4:'Epoch 4'})+
      '<div role="status"><div class="ml-panels"><div><b></b><span>Validation loss</span></div><div><b></b><span>Token accuracy</span></div></div><p class="ml-note"></p></div></div>'+
      details('How I chose the checkpoint','The trainer saved a checkpoint each time validation loss reached a new low. Epochs 1, 2 and 3 qualified. Epoch 4 predicted more tokens correctly but scored worse on loss, which also accounts for the probability assigned to each correct token.');
    const selectMetric=bind(el,'metric',k=>{metric=k;epoch=axes[k].best;draw()});
    const selectEpoch=bind(el,'epoch',k=>{epoch=Number(k)-1;draw()});
    const points=[...el.querySelectorAll('.ml-pt')];
    const curve=el.querySelector('.ml-curve'),area=el.querySelector('.ml-area');
    function draw(){
      const {extent:[lo,hi],values,best}=axes[metric];
      const path=values.map((v,i)=>{
        const y=118-98*(v-lo)/(hi-lo);
        const pt=points[i];pt.style.top=100*y/135+'%';pt.querySelector('span').textContent=fmt(metric,i);
        pt.classList.toggle('ml-active',epoch===i);
        return (i?'L':'M')+(50+100*i)+' '+y;
      }).join('');
      curve.setAttribute('d',path);area.setAttribute('d',path+'V132H50Z');
      selectMetric(metric);selectEpoch(epoch+1);
      const stats=el.querySelectorAll('.ml-panels b');
      ['loss','acc'].forEach((m,i)=>{stats[i].textContent=fmt(m,epoch);stats[i].classList.toggle('ml-on',metric===m)});
      el.querySelector('.ml-note').textContent=[
        'After the first pass, validation loss was still highest. The next pass cut it by 0.0869.',
        'Another pass would lower loss by 0.0226 and improve token accuracy by 0.83 percentage points.',
        'I kept epoch 3. It had the lowest validation loss of all four passes.',
        'Epoch 4 won on token accuracy by 0.38 percentage points, but loss rose by 0.0133. Epoch 3 stayed in use.'
      ][epoch];
      for(let i=0;i<4;i++)el.querySelector('[data-ml-epoch="'+(i+1)+'"]').setAttribute('aria-label','Epoch '+(i+1)+', '+axes[metric].caption+' '+fmt(metric,i)+(i===best?', best':''));
    }
    draw();
  };
  const data = el => {
    const rows=500000,actual=25012,mins=495.4;
    el.innerHTML=head('Qwen3 4B','Full fine-tune')+'<div class="ml-body">'+
      '<div class="ml-field"><span>Validation split</span><span>500,000 rows</span></div>'+group('split','Choose the held-out share',{run:'Recorded',10:'10%',20:'20%'})+
      '<div class="ml-stack" aria-hidden="true"><i></i></div>'+
      '<div class="ml-sizes" role="status"></div>'+
      '<p class="ml-small">The recorded split kept a similar mix of HTTP status codes in each set. Alternate splits only change the row counts above.</p>'+
      '<div class="ml-rule"></div><div class="ml-field"><span>Recorded validation loss</span></div>'+
      '<div class="ml-passes">'+['1.0060','0.9655','0.9641'].map((n,i)=>'<div><span>Epoch '+(i+1)+'</span><b>'+n+'</b></div>').join('')+'</div>'+
      '<div class="ml-field"><label for="ml-threshold">Minimum improvement</label><output for="ml-threshold"></output></div>'+
      '<input type="range" id="ml-threshold" min="0" max="0.05" step="0.0001" value="0.005">'+
      '<p class="ml-select" role="status"></p></div>'+
      '<details><summary>RunPod B200 · 495.4 minutes</summary><p>All three epochs ran. Enter a hypothetical hourly price to estimate GPU time alone.</p><div class="ml-field ml-price"><label for="ml-rate">USD / hour</label><input id="ml-rate" type="number" min="0" max="10000" step="any" placeholder="0.00"><output for="ml-rate">—</output></div></details>';
    const split=bind(el,'split',k=>setSplit(k));
    function setSplit(k){
      split(k);
      const n=k==='run'?actual:rows*Number(k)/100;
      el.querySelector('.ml-stack i').style.width=n*100/rows+'%';
      el.querySelector('.ml-sizes').innerHTML='<span>'+count(rows-n)+' train</span><span>'+count(n)+' validation</span>';
    }
    const threshold=el.querySelector('#ml-threshold');
    function pick(){
      // Compare in ten-thousandths, matching the precision visible in the chart.
      const change=Math.round(Number(threshold.value)*10000);
      const selected=change<=14?2:change<=405?1:0;
      el.querySelector('output[for="ml-threshold"]').textContent=Number(threshold.value).toFixed(4);
      el.querySelectorAll('.ml-passes div').forEach((v,i)=>v.classList.toggle('ml-flag',i===selected));
      el.querySelector('.ml-select').textContent='What if each pass had to clear this minimum? '+[
        'Stop at epoch 2 and keep epoch 1. The first gain of 0.0405 fell short.',
        'Stop at epoch 3 and keep epoch 2. The last gain of 0.0014 fell short.',
        'Keep epoch 3. Both gains met the minimum, including the last 0.0014.'
      ][selected];
    }
    const rate=el.querySelector('#ml-rate');
    rate.oninput=()=>{
      const value=rate.valueAsNumber;
      el.querySelector('output[for="ml-rate"]').textContent=!rate.value?'—':!rate.validity.valid?'Out of range':(value*mins/60).toLocaleString('en-US',{style:'currency',currency:'USD'});
    };
    threshold.oninput=pick;pick();setSplit('run');
  };
  const bench = el => {
    const pairs={api:{total:100,parse:[58,86],content:[34,33]},sample:{total:19,parse:[11,19],content:[5,18]}};
    let set='api',score='parse';
    el.innerHTML=head('Holdout results','Q4 model')+'<div class="ml-body">'+
      group('set','Select dataset',{api:'API holdout',sample:'JSONPlaceholder'})+
      group('score','Select scoring rule',{parse:'Parsed JSON',content:'Content check'})+
      '<div role="status"><div class="ml-panels ml-grids">'+['Default','Grammar'].map((k,i)=>'<div><span>'+k+'</span><b></b><div class="ml-grid" aria-hidden="true"></div></div>').join('')+'</div>'+
      '<p class="ml-verdict"></p></div><p class="ml-small"></p></div>'+
      details('How to read these results','Each square represents one test row. The squares are grouped by outcome. Both runs saw the same ordered prompts, but the response format also changed. This comparison cannot isolate the effect of the grammar. The content check looked for populated object fields or a nonempty record list. It did not measure factual accuracy.');
    const chooseSet=bind(el,'set',k=>{set=k;draw()});
    const chooseScore=bind(el,'score',k=>{score=k;draw()});
    function draw(){
      chooseSet(set);chooseScore(score);
      const pair=pairs[set],n=pair.total;
      el.querySelectorAll('.ml-grid').forEach((grid,i)=>{
        const passed=pair[score][i];
        grid.previousElementSibling.innerHTML=passed+'<small> / '+n+'</small>';
        if(grid.children.length!==n)grid.innerHTML='<i></i>'.repeat(n);
        grid.style.setProperty('--ml-n',n===100?10:5);grid.classList.toggle('ml-subset',n===19);
        [...grid.children].forEach((tile,k)=>tile.classList.toggle('ml-fill',k<passed));
      });
      const delta=pair[score][1]-pair[score][0];
      el.querySelector('.ml-verdict').textContent='With grammar, '+Math.abs(delta)+(delta<0?' fewer':' more')+(Math.abs(delta)===1?' row ':' rows ')+(score==='parse'?'parsed as JSON.':'passed the content check.');
      el.querySelector('.ml-small').textContent=set==='api'?'100 rows cover 85 unique cases. Compare the two scores to see what a valid JSON response can hide.':'These 19 rows make the grammar run look stronger. Check the wider API set before drawing a conclusion.';
    }
    draw()
  };
  lab.renderModelLab=(key,el)=>{
    const body=document.createElement('div');
    body.className='mlab mlab-'+key;
    el.replaceChildren(body);
    ({adapter,epochs,data,bench})[key](body);
  };
})();

;(() => {
  'use strict';
  const ui = (name, tag, body) =>
    '<div class="ilab"><div class="il-head"><strong>'+ name +'</strong><span>'+ tag +'</span></div><div class="il-body">'+body+'</div></div>';
  const button = (attr, label) => '<button type="button" '+attr+'>'+label+'</button>';
  const numbered = n => String(n).padStart(2, '0');
  function cpu(el) {
    // The sample is the synthetic 1..N latency fixture, not a measured run.
    el.innerHTML = ui('CPU latency', 'Synthetic data',
      '<div class="il-numbers"><div><span>Median</span><b data-med></b></div><div><span>90th percentile</span><b data-p90></b></div><div><span>99th percentile</span><b data-p99></b></div></div>'+
      '<div class="il-chart"><svg viewBox="0 0 384 128" preserveAspectRatio="none" aria-hidden="true">'+
      '<path d="M0 1H384M0 63H384M0 127H384" stroke="#635f59" stroke-dasharray="1 4"/>'+
      '<path d="M302 0V128" stroke="#fff0d4" stroke-dasharray="3 4"/>'+
      Array.from({length:128},(_,i)=>'<rect x="'+(i*3)+'" y="'+(127-i)+'" width="2" height="'+(i+1)+'"/>').join('') +
      '<circle data-dot r="3.5" fill="#fff2de" stroke="#12110f" stroke-width="1.5"/></svg></div>'+
      '<div class="il-ends"><span>1 ms</span><span>128 ms</span></div>'+
      '<label class="il-range"><span>Successful responses <b data-count></b></span><input type="range" min="1" max="128" value="100" aria-label="Successful responses"></label>'+
      '<div class="il-btns">'+[50,100,101,128].map(n=>button('data-sample="'+n+'"',n)).join('')+'</div>'+
      '<p class="il-copy" role="status"></p><p class="il-note">Each bar adds one response, from 1 ms up to the sample count in milliseconds. Only responses that pass validation count.</p>'
    );
    const get = q => el.querySelector(q);
    const slider = get('.il-range input'), bars = el.querySelectorAll('.il-chart rect');
    const presets = el.querySelectorAll('[data-sample]');
    const render = () => {
      const n = Number(slider.value), eligible = n >= 101, rank = Math.ceil(.99*n);
      get('[data-count]').textContent = n;
      get('[data-med]').textContent = Math.ceil(.5*n)+' ms';
      get('[data-p90]').textContent = Math.ceil(.9*n)+' ms';
      get('[data-p99]').textContent = eligible ? rank+' ms' : '—';
      bars.forEach((bar,i) => bar.style.fill = i<n ? 'var(--hot)' : '#484541');
      const point = get('[data-dot]');
      point.style.display=eligible?'':'none';
      point.setAttribute('cx',rank*3-2);
      point.setAttribute('cy',Math.max(5,128-rank));
      presets.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sample===n)));
      get('.il-copy').textContent = eligible ?
        'Sort the times and take rank '+rank+' of '+n+'. This runner reports p99 for diagnosis only.' :
        'The runner withholds p99 until 101 responses pass. '+(n===100?'Add one more to reveal it.':(101-n)+' more needed.');
    };
    slider.oninput=render;
    presets.forEach(b=>b.onclick=()=>{slider.value=b.dataset.sample;render()});
    render();
  }

  // This tiny example compares the same projection on both sides. A real
  // transcript includes more fields and more events than this illustration.
  function digest(el) {
    const rows = [
      ['duration','Duration','38 ms','94 ms'],
      ['boot','Boot ID','A7','B2'],
      ['value','Response','200 OK','404 Missing']
    ];
    const chips = ['Original','Replay'].map(label =>
      '<div class="il-hash"><div>'+label+'</div><div class="il-strip" aria-hidden="true"></div><code>…</code></div>').join('');
    el.innerHTML=ui('Replay fingerprint','Tiny example',
      '<div class="il-pair">'+chips+'</div><p class="il-check" role="status">Comparing…</p>'+
      '<p class="il-invite">Change the replay</p><div class="il-fields">'+
      rows.map(([field,label,a])=>button('data-field="'+field+'" aria-pressed="false"','<span>'+label+'</span><strong>'+a+'</strong><i aria-hidden="true"></i>')).join('')+
      '</div><p class="il-copy"></p><p class="il-note">Recorded test · Seed 42<br>16 served steps and 15 events produced the same digest on macOS ARM and emulated Linux x86-64. Both started with <code>1f0609ca07c4</code>.</p>'
    );
    const fields = el.querySelectorAll('[data-field]');
    const state = {duration:false,boot:false,value:false};
    const hashes=el.querySelectorAll('.il-hash');
    let revision=0;
    const sample = ({duration,boot,value})=>({
      seed:42,request:'GET /album/7',status:value?404:200,
      duration_ms:duration?94:38,boot_id:boot?'B2':'A7'
    });
    async function mark(row) {
      const payload = JSON.stringify([row.seed,row.request,row.status]);
      const bytes=new TextEncoder().encode(payload);
      // In non-secure local webviews, provide a small deterministic checksum
      // for the demonstration. This fallback never handles sensitive inputs.
      if (!globalThis.crypto?.subtle) {
        let v = 2166136261;
        for (const b of bytes) v=Math.imul(v^b,16777619);
        return (v>>>0).toString(16).padStart(8,'0');
      }
      const buffer=await crypto.subtle.digest('SHA-256',bytes);
      return Array.from(new Uint8Array(buffer),v=>v.toString(16).padStart(2,'0')).join('');
    }
    const render=async()=>{
      const stamp=++revision;
      fields.forEach((b,i)=>{
        const changed=state[b.dataset.field];
        b.setAttribute('aria-pressed',String(changed));
        b.querySelector('strong').textContent = rows[i][changed?3:2];
      });
      const results=await Promise.all([mark(sample({})),mark(sample(state))]);
      if(stamp!==revision)return;
      const same=results[0]===results[1];
      hashes.forEach((box,i)=>{
        const hash=results[i];
        box.querySelector('code').textContent = hash.slice(0,12)+(hash.length>12?'…':'');
        box.querySelector('.il-strip').innerHTML=Array.from(hash.slice(0,32),c=>'<i style="flex-grow:'+(1+parseInt(c,16)%6)+'"></i>').join('');
      });
      el.querySelector('.il-pair').classList.toggle('il-different',!same);
      el.querySelector('.il-check').textContent=same?'Fingerprints match':'Fingerprints differ';
      el.querySelector('.il-copy').textContent= !same ?
        'A missing album changes the response code. The fingerprint catches that change even when the request stays the same.' :
        (state.duration||state.boot) ?
        'The machine details changed. The seed, request and result still match, so the fingerprint stays the same.' :
        'Only the seed, request and response code enter this fingerprint. Try changing the duration, then the response.';
    };
    fields.forEach(b=>b.onclick=()=>{state[b.dataset.field]=!state[b.dataset.field];render()});
    render();
    return ()=>{revision++};
  }

  function stack(el) {
    const steps=[
      ['Pin','Resolve four exact images so the software under test stays fixed.'],
      ['Start','Start the services in a fresh Compose project.'],
      ['Check','Wait for readiness, then verify that traffic reaches the test service.'],
      ['Capture','Run a request against a test service and save the reply.'],
      ['Reset','Restore the test state before replaying the request.'],
      ['Replay','Compare the replayed response with the saved reply.'],
      ['Restart','Restart the stack and check that the saved state survives.'],
      ['Clean up','Save the results, then remove the test environment and verify teardown.']
    ];
    const layers = ['Agent','API','Dashboard','Inference'];
    const tile = '<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M3 16 32 2l29 14v23L32 54 3 39Z" fill="currentColor" fill-opacity=".15"/><path d="M3 16 32 31l29-15M32 31v23M3 27l29 15 29-15"/><path d="M10 26l5 2.5" stroke-width="3"/></svg>';
    el.innerHTML=ui('Disposable stack','Simulation',
      '<div class="il-state"><strong data-progress></strong><span data-live></span></div>'+
      '<div class="il-layers">'+layers.map(name=>'<div>'+tile+'<span>'+name+'</span></div>').join('')+'</div>'+
      '<ol class="il-track">'+steps.map(([label])=>'<li><i></i><span>'+label+'</span></li>').join('')+'</ol>'+
      '<div class="il-message" role="status"><strong></strong><p></p></div>'+
      '<div class="il-btns">'+button('data-run','Run test')+button('data-step','Step')+button('data-restart','Reset')+'</div>'+
      '<div class="il-fields">'+button('data-fail aria-pressed="false"','<span>Simulate a replay mismatch</span><i aria-hidden="true"></i>')+'</div>'
    );
    const get=q=>el.querySelector(q);
    const track=el.querySelectorAll('.il-track li');
    let at=-1, broken=false, playing=false, timer=0;
    const stop=()=>{clearTimeout(timer);playing=false};
    function render(){
      const done=at===7, live=at>=1&&!done, mismatch=broken&&at>=5;
      get('[data-progress]').textContent=at<0?'Ready':done?(broken?'Failed':'Passed'):numbered(at+1)+' / 08';
      get('[data-live]').textContent=(live?4:0)+' services running';
      get('.il-layers').classList.toggle('il-alive',live);
      track.forEach((li,i)=>{
        const status=i===5 && mismatch?'bad':i===6 && mismatch?'skip':i>at?'next':i===at&&!done?'now':'ok';
        li.dataset.stage=status;
        li.querySelector('i').textContent=({bad:'×',skip:'–',now:'•',ok:'✓',next:numbered(i+1)})[status];
        li.toggleAttribute('aria-current',status==='now');
        if(status==='now')li.setAttribute('aria-current','step');
      });
      get('[data-run]').textContent=playing?'Pause':done?'Run again':at>=0?'Resume':'Run test';
      get('[data-step]').disabled=done;
      get('[data-fail]').setAttribute('aria-pressed',String(broken));
      const [title,description] = at<0 ?
        ['Before the test',broken?'The mock reply will change during replay. Watch what still gets cleaned up.':'Try one clean run, then introduce a mismatch and compare the result.'] :
        done ? [broken?'Failed · Cleanup verified':'Passed · Cleanup verified',broken?'The failed check skipped restart. The report remains and all four simulated services are gone.':'All checks passed. The report remains and the test environment is gone.'] :
        mismatch ? ['Replay mismatch','The replay returned a different response. Skip restart, keep the failure report and run cleanup.'] : steps[at];
      get('.il-message strong').textContent=title;
      get('.il-message p').textContent=description;
    }
    function next(){
      if(at>=7)at=-1;
      at+=broken&&at===5?2:1;
      if(at===7)stop();
      render();
      if(playing)timer=setTimeout(next,at===5&&broken?2030:1320);
    }
    get('[data-run]').onclick=()=>{
      if(playing){stop();render();return}
      playing=true;next();
    };
    get('[data-step]').onclick=()=>{stop();next()};
    get('[data-restart]').onclick=()=>{stop();at=-1;render()};
    get('[data-fail]').onclick=()=>{stop();broken=!broken;at=-1;render()};
    render();
    return stop;
  }
  lab.renderInfraLab=(key,el)=>{
    const dispose=({cpu,digest,stack})[key](el);
    return typeof dispose==='function'?dispose:()=>{};
  };
})();


// All examples are local. Only fixed, synthetic inputs enter the markup.
;(() => {
  const marked = (el, group, i) => el.querySelectorAll('[' + group + ']').forEach(b =>
    b.setAttribute('aria-pressed', String(+b.getAttribute(group) === i)));
  const choices = (name, labels) => '<div class="r-modes" role="group" aria-label="' + name + '">' +
    labels.map((s, i) => '<button type="button" data-mode="' + i + '">' + s + '</button>').join('') + '</div>';

  function find(root) {
    // One sample numeric route, with preassigned ranks rather than live embeddings.
    const endpoint = '/v1/trips/321';
    const normalized = endpoint.replace(/\/[0-9]+(?=\/|$)/g, '/:id');
    const codes = [[404,200,200,200], [200,200,200,200], [404,503,500,404]];
    const candidates = [
      {id:'A', text:1, cosine:0.97},
      {id:'B', text:3, cosine:0.91},
      {id:'C', text:2, cosine:0.74},
      {id:'D', text:4, cosine:0.83}
    ];
    const semantic = candidates.slice().sort((a,b) => b.cosine-a.cosine);
    const ranked = candidates.map((x, i) => {
      const meaning = semantic.indexOf(x) + 1;
      return {...x, i, meaning, score:1/(60 + x.text) + 1/(60 + meaning)};
    }).sort((a,b) => b.score - a.score || a.text-b.text);
    const q = s => root.querySelector(s);
    root.innerHTML = '<div class="r-cap"><span>Hybrid retrieval</span><span>Sample ranks</span></div>' +
      '<div class="r-pad"><div class="r-path"><span>GET ' + endpoint + '</span><span aria-hidden="true">→</span><b>' + normalized + '</b></div>' +
      choices('Response status scenario', ['404 first', 'All valid', 'All errors']) +
      '<div class="r-axis" aria-hidden="true"><span>Reply</span><span>Text</span><span>Meaning</span><span>Fused</span><span>HTTP</span></div>' +
      '<div class="r-ranked" role="group" aria-label="Inspect reply ranks"></div>' +
      '<div class="r-reply" role="status"></div>' +
      '<details class="r-math"><summary>How the scores work</summary>' +
      '<p>Text ranks use keyword matches (BM25). Meaning ranks use cosine similarity. The ranks here are examples. Select a row to see its calculation.</p>' +
      '<div class="r-calculation"></div>' +
      '<p>Fusion sets the order. The selected reply’s cosine goes to the next check, where it can still fall below the cutoff.</p></details></div>';
    const rows = q('.r-ranked');
    rows.innerHTML = ranked.map((r,i) =>
      '<button class="r-candidate" data-inspect="'+i+'" type="button"><span>'+r.id+'</span><span>'+r.text+'</span><span>'+r.meaning+'</span><span>'+r.score.toFixed(5)+'</span><span></span></button>'
    ).join('');
    const showMath = i => {
      marked(rows, 'data-inspect', i);
      const r = ranked[i];
      q('.r-calculation').innerHTML = '<b>Reply '+r.id+' · Cosine '+r.cosine.toFixed(2)+'</b><br>1 / (60 + '+r.text+') + 1 / (60 + '+r.meaning+') = '+r.score.toFixed(5);
    };
    const choose = mode => {
      marked(root, 'data-mode', mode);
      const status = codes[mode];
      const first = ranked.findIndex(r => status[r.i] < 400);
      rows.querySelectorAll('button').forEach((button,i) => {
        const r = ranked[i], code = status[r.i], rejected = code >= 400;
        button.dataset.state = first===i ? 'picked' : rejected ? 'error' : 'eligible';
        button.lastElementChild.textContent = (first===i ? '✓ ' : rejected ? '× ' : '')+code;
        button.setAttribute('aria-label','Inspect '+r.id+', text rank '+r.text+', meaning rank '+r.meaning+', fused '+r.score.toFixed(5)+', HTTP '+code+(rejected?', skipped':first===i?', selected candidate':''));
      });
      const picked = ranked[first];
      q('.r-reply').innerHTML = '<div class="r-line"><strong>'+(picked?'Reply '+picked.id:'No match')+'</strong><span>' +
        (picked?'Cosine '+picked.cosine.toFixed(2):'4 excluded')+'</span></div><p>' +
        ['A ranks first but returned an error. B is the best valid candidate.',
         'A wins both rankings and has a valid response.',
         'Every reply is an error. The selector returns no candidate.'][mode] + '</p>';
      showMath(first < 0 ? 0 : first);
    };
    root.querySelectorAll('[data-mode]').forEach(b => b.onclick=()=>choose(+b.dataset.mode));
    rows.querySelectorAll('button').forEach(b => b.onclick=()=>{
      showMath(+b.dataset.inspect);
      q('.r-math').open = true;
    });
    choose(0);
  }

  // Fictional agent example. The logged timings are supplied, not network calls.
  function trace(root) {
    const runs = [
      {ms:[88,146,392,65], filter:'night ride', source:'Saturday · 4 bikes', answer:'“Yes, four bikes are available.”',
       result:'Wrong day', diagnosis:'The assistant used Saturday’s bikes to answer a question about Friday.',
       check:'The returned trip and the requested day disagree.'},
      {ms:[88,172,354,61], filter:'night ride + Friday', source:'Friday · 1 bike', answer:'“Only one bike is free on Friday.”',
       result:'Date verified', diagnosis:'The Friday schedule has one bike for two riders.',
       check:'The date matches. Only one of the two bikes is available.'},
      {ms:[88,800,134,39], filter:'night ride + Friday', source:'Timeout · No rows', answer:'“I couldn’t confirm availability.”',
       result:'No estimate', diagnosis:'The schedule did not respond. The assistant avoids guessing how many bikes are free.',
       check:'The answer makes no claim about availability.'}
    ];
    const q = s => root.querySelector(s);
    const labels=['Read request','Find bikes','Draft reply','Check facts'];
    root.innerHTML = '<div class="r-cap"><span>Agent trace</span><span>Simulated</span></div>' +
      '<div class="r-pad"><p class="r-question">“Can we rent two bikes for Friday’s night ride?”</p>' +
      choices('Choose a trace', ['Missing date','Fix the date','Offline']) +
      '<div class="r-ruler"><span>Inspect a step</span><span>0</span><span>1.2 s</span></div>' +
      '<div class="r-timeline" role="group" aria-label="Inspect each step of the trace">' +
      labels.map((s,i)=>'<button type="button" data-inspect="'+i+'"><span class="r-step">'+s+'</span><span class="r-track" aria-hidden="true"><i></i></span><span class="r-ms"></span></button>').join('')+'</div>' +
      '<div class="r-info" aria-live="polite"></div>' +
      '<div class="r-reply" role="status"></div>' +
      '<details class="r-math"><summary>What the trace shows</summary><p>This example organizes the steps as a LangChain-style sequence. Each row shows a span, like a timed operation in Langfuse. The responses and timings are invented. No service is connected.</p></details></div>';
    const timeline = q('.r-timeline');
    let mode = 0, inspected = 1;
    const inspect = i => {
      inspected = i;
      marked(timeline,'data-inspect',i);
      const run=runs[mode];
      const [name,description]=[
        ['Request','Friday · Night ride · 2 bikes'],
        ['Query',run.filter+'<br><span>Result</span> '+run.source],
        ['Draft',run.answer],
        ['Review',run.check]
      ][i];
      q('.r-info').innerHTML='<span>'+name+'</span> '+description;
    };
    function show(k){
      mode=k;
      marked(root, 'data-mode', mode);
      const run=runs[mode];
      let total=0;
      timeline.querySelectorAll('button').forEach((b,i)=>{
        const ms=run.ms[i], bar=b.querySelector('i');
        bar.style.left = total/12 + '%';
        bar.style.width = ms/12 + '%';
        b.querySelector('.r-ms').textContent=ms+' ms';
        total+=ms;
      });
      inspect(inspected);
      q('.r-reply').innerHTML='<div class="r-line"><strong>'+run.result+'</strong><span>'+total+' ms</span></div><p>'+run.diagnosis+'</p>';
    }
    root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>show(+b.dataset.mode));
    timeline.querySelectorAll('button').forEach(b=>b.onclick=()=>inspect(+b.dataset.inspect));
    show(0);
  }
  lab.renderSearchLab=(key,el)=>{
    const root=document.createElement('div');
    root.className='rlab';
    el.replaceChildren(root);
    if(key==='find')find(root);
    else if(key==='trace')trace(root);
  };
})();

// Eight eighth notes per bar. All three sounds are generated locally on first Play.
lab.mountBeat = function mountBeat(el) {
  const patterns = [
    { name: 'Breaks', bpm: 96,  hits: ['10010100', '00100010', '11101111'] },
    { name: 'Disco',  bpm: 118, hits: ['10101010', '00100010', '01010101'] },
    { name: 'Garage', bpm: 132, hits: ['10000100', '00101010', '01011011'] }
  ];
  const instruments = ['Kick','Snare','Hi-hat'];
  const steps = Array.from({length:8},(_,n)=>n);
  const play = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 1 19 10 4 19Z"/></svg>Play';
  const stop = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2H18V18H2Z"/></svg>Stop';
  el.innerHTML = `
    <div class="beat" role="group" aria-label="Drum machine">
      <div class="beat-in">
        <div class="beat-head">
          <button type="button" class="beat-play">${play}</button>
          <label class="beat-rate">
            <span>Tempo</span><span><b class="beat-value"></b> BPM</span>
            <input type="range" class="beat-tempo" min="70" max="160" step="1" aria-label="Tempo in beats per minute">
          </label>
        </div>
        <div class="beat-presets" role="group" aria-label="Drum pattern">
          ${patterns.map(({name},n)=>`<button type="button" data-pattern="${n}">${name}</button>`).join('')}
        </div>
        <div class="beat-clock" aria-hidden="true">${steps.map(n=>`<span>${n+1}</span>`).join('')}</div>
        ${instruments.map((name,row)=>`
          <div class="beat-lane" role="group" aria-label="${name}">
            <span class="beat-name" aria-hidden="true">${name}</span>
            ${steps.map(n=>`<button class="beat-pad" type="button" data-track="${row}" data-step="${n}" aria-label="${name}, step ${n+1}" tabindex="-1"></button>`).join('')}
          </div>`).join('')}
        <div class="beat-bottom">
          <span class="beat-message" role="status">Tap a pad to change the beat.</span>
          <button type="button" class="beat-reset" aria-label="Reset current pattern">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4v7h7M3.4 10A9 9 0 1 1 5 18"/></svg>Reset
          </button>
        </div>
      </div>
    </div>`;
  const root = el.querySelector('.beat');
  const one = q=>root.querySelector(q);
  const all = q=>Array.from(root.querySelectorAll(q));
  const pads = all('.beat-pad'), lamps = all('.beat-clock span');
  const toggle = one('.beat-play'), slider = one('.beat-tempo'), status = one('.beat-message');
  const dialog = el.closest('dialog');
  const life = new AbortController();
  const listen = (target,event,fn)=>target.addEventListener(event,fn,{signal:life.signal});
  let choice = 0, tempo, score, session = null, disposed = false;
  function setTempo(bpm) {
    tempo = bpm;
    one('.beat-value').textContent = tempo;
    slider.value = tempo;
    slider.setAttribute('aria-valuetext',tempo+' beats per minute');
    slider.style.setProperty('--beat-position',((bpm-70)/90*100)+'%');
  }
  function select(n) {
    choice = n;
    const pattern = patterns[n];
    score = Array.from(pattern.hits.join(''),x=>x==='1');
    all('[data-pattern]').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
    pads.forEach((pad,i)=>pad.setAttribute('aria-pressed',String(score[i])));
    setTempo(pattern.bpm);
    status.textContent='Tap a pad to change the beat.';
  }
  function enablePad(pad) {
    pads.forEach(p=>p.tabIndex=p===pad?0:-1);
  }
  pads.forEach((pad,i)=>{
    listen(pad,'focus',()=>enablePad(pad));
    listen(pad,'click',()=>{
      score[i]=!score[i];
      pad.setAttribute('aria-pressed',String(score[i]));
      enablePad(pad);
    });
    listen(pad,'keydown',e=>{
      const row=Math.floor(i/8)*8;
      const next={ArrowUp:(i+16)%24,ArrowDown:(i+8)%24,ArrowLeft:row+(i+7)%8,ArrowRight:row+(i+1)%8,Home:row,End:row+7}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      pads[next].focus();
    });
  });
  enablePad(pads[0]);
  all('[data-pattern]').forEach((button,n)=>listen(button,'click',()=>select(n)));
  listen(one('.beat-reset'),'click',()=>select(choice));
  listen(slider,'input',()=>setTempo(Number(slider.value)));
  select(0);

  // Write one short mono sample per instrument. The kick falls in pitch,
  // the snare pairs noise with a resonant body and the hat has a short decay.
  function makeDrum(ctx,lane) {
    const rate=ctx.sampleRate;
    const buffer=ctx.createBuffer(1,Math.ceil(rate*[.36,.21,.085][lane]),rate);
    const samples=buffer.getChannelData(0);
    let seed=47,prev=0,low=0;
    for(let n=0;n<samples.length;n++) {
      const t=n/rate;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      low+=(noise-low)*.18;
      const edge=noise-prev;
      prev=noise;
      const tau=2*Math.PI;
      const env=Math.min(1,t*2800,(samples.length-n)/(rate*.007));
      let v;
      if(lane===0) {
        const phase=tau*(48*t+3.4*(1-Math.exp(-t*39)));
        v=.55*Math.tanh(1.5*Math.sin(phase))*Math.exp(-t*11)+.05*edge*Math.exp(-t*470);
      } else if(lane===1) {
        v=.28*(noise-low)*Math.exp(-t*21)+.22*Math.sin(tau*183*t)*Math.exp(-t*32);
      } else {
        v=.105*edge*Math.exp(-t*58);
      }
      samples[n]=v*env;
    }
    return buffer;
  }
  function light(step) {
    lamps.forEach((lamp,n)=>lamp.classList.toggle('beat-now',n===step));
    root.dataset.playhead=step<0?'':String(step);
  }
  function halt() {
    if(!session)return;
    const {ctx,timer,frame,master}=session;
    session=null;
    clearInterval(timer);
    cancelAnimationFrame(frame);
    if(master)master.disconnect();
    if(ctx.state!=='closed')ctx.close().catch(()=>{});
    toggle.innerHTML=play;
    light(-1);
  }
  async function start() {
    if(disposed||session)return;
    status.textContent='Tap a pad to change the beat.';
    let s;
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)throw Error();
      const ctx=new Audio();
      s=session={ctx};
      toggle.innerHTML=stop;
      await ctx.resume();
      if(session!==s)return;
      const kit=instruments.map((_,r)=>makeDrum(ctx,r));
      s.master=ctx.createGain();
      s.master.gain.value=.59;
      s.master.connect(ctx.destination);
      let next=ctx.currentTime+.03,index=0;
      const queue=[];
      // Schedule against the audio clock. Frames only paint the position.
      function schedule() {
        if(s!==session)return;
        if(!root.isConnected||!el.contains(root)||document.hidden||(dialog&&!dialog.open)){halt();return}
        const now=ctx.currentTime;
        if(next<now-.1)next=now+.015;
        while(next<now+.075) {
          for(let row=0;row<3;row++){
            if(!score[row*8+index])continue;
            const sound=ctx.createBufferSource();
            const tone=ctx.createGain();
            tone.gain.value=(row===2 && index%2===0) ? .63 : (index===0 ? 1 : .9);
            sound.buffer=kit[row];
            sound.connect(tone).connect(s.master);
            sound.start(next);
          }
          queue.push({at:next,step:index});
          index=(index+1)%8;
          next+=30/tempo;
        }
      }
      function render() {
        if(s!==session)return;
        while(queue.length&&queue[0].at<=ctx.currentTime) light(queue.shift().step);
        s.frame=requestAnimationFrame(render);
      }
      s.timer=setInterval(schedule,22);
      schedule();
      render();
    } catch {
      if(disposed || (s && s!==session))return;
      halt();
      status.textContent='Audio unavailable. Try Play again.';
    }
  }
  listen(toggle,'click',()=>session?halt():start());
  listen(document,'visibilitychange',()=>{if(document.hidden)halt()});
  listen(window,'pagehide',halt);
  if(dialog)listen(dialog,'close',halt);
  return ()=>{disposed=true;life.abort();halt()};
};

const tabs=(names,prefix='choice')=>'<div class="choices">'+names.map((x,i)=>'<button data-'+prefix+'="'+i+'" aria-pressed="'+(i===0)+'">'+x+'</button>').join('')+'</div>';
const target=(id,txt,l,r,v,step=1)=>'<label class="rangeLabel" for="'+id+'">'+txt+'<output id="'+id+'Out"></output></label><input type="range" min="'+l+'" max="'+r+'" value="'+v+'" step="'+step+'" id="'+id+'">';
function choose(el,f){
 const radios=[...el.querySelectorAll('.choices button')];
 radios.forEach((a,k)=>a.onclick=()=>{
  radios.forEach(b=>b.setAttribute('aria-pressed',String(a===b)));f(k)
 });
}
function support(el){
 el.innerHTML='<div class="lab"><p class="labTop">Interactive example <span>Sample record</span></p><div class="ticket"><p>Incoming <b>company_name</b></p><p>Value <b>Luna Records</b></p><p>Mapped to <b id="field">name</b></p></div><p class="prompt">Choose the field the CRM reads</p>'+tabs(['name','company','domain'])+'<div class="outputBox"><span>CRM · Company</span><strong></strong></div><p class="result" role="status"></p></div>';
 const set=k=>{
  el.querySelector('#field').textContent=['name','company','domain'][k];el.querySelector('strong').textContent=k===1?'Luna Records':'—';
  el.querySelector('.result').textContent=['The company name landed in a person’s name field. Try a different destination.','The fields match. A repeatable check can flag this mismatch before the next import.','This field expects a website address. The company name is still missing.'][k];
 };
 choose(el,set);set(0);
}
function wave(el){
 const level=t=>1.09+.64*Math.cos(2*Math.PI*(t-4.4)/12.4)+.28*Math.cos(2*Math.PI*(t-8)/24);
 const y=t=>(171-level(t)*71).toFixed(1);
 const curve=Array.from({length:241},(_,i)=>(i?'L':'M')+(i*1.25)+','+y(i/10)).join(' ');
 el.innerHTML='<div class="lab water"><p class="labTop">Sample tide <span>Day 01</span></p><div class="reading"><strong></strong><span></span></div><svg class="viz" role="img" aria-label="A tide chart for a fictional day with two high tides" viewBox="-8 0 316 182"><defs><linearGradient id="ocean" x1="0%" x2="0%" y2="100%"><stop stop-color="#1deddf" stop-opacity=".74"/><stop offset="1" stop-color="#005994" stop-opacity=".09"/></linearGradient></defs><path stroke="#755e53" stroke-width=".5" stroke-dasharray="2 4" d="M0 45H300M0 95H300M0 145H300M75 10V170M150 10V170M225 10V170"/><path d="'+curve+'L300 172H0Z" fill="url(#ocean)" stroke="none"/><path d="'+curve+'" stroke="var(--hot)" stroke-width="2"/><g class="sun"><path d="M0 -172V172" stroke="white" stroke-width="1" stroke-dasharray="3 4"/><circle r="7" fill="#ff4c2d" stroke="#ffefdf" stroke-width="2"/></g></svg><div class="axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>'+target('hour','Time of day',0,1440,480,5)+'</div>';
 const a=el.querySelector('#hour');
 const change=()=>{
  const m=+a.value,t=m/60,v=level(t),diff=level(t+.02)-level(t-.02);
  el.querySelector('.sun').setAttribute('transform','translate('+t*12.5+' '+y(t)+')');
  el.querySelector('strong').textContent=v.toFixed(2)+' m';
  el.querySelector('.reading span').textContent=Math.abs(diff)<.0007?'Turning':diff>0?'↗ Rising':'↘ Falling';
  el.querySelector('#hourOut').textContent=pad(Math.floor(t))+':'+pad(m%60);
  a.setAttribute('aria-valuetext',el.querySelector('#hourOut').textContent+', '+el.querySelector('.reading').textContent)
 };
 a.oninput=change;
 const viz=el.querySelector('svg');
 const scrub=e=>{a.value=Math.round(((e.clientX-viz.getBoundingClientRect().left)/viz.getBoundingClientRect().width*316-8)/300*288)*5;change()};
 viz.onpointerdown=e=>{viz.setPointerCapture(e.pointerId);scrub(e)};
 viz.onpointermove=e=>{if(viz.hasPointerCapture(e.pointerId))scrub(e)};
 change()
}
;(()=>{
  // Project text and illustrative pseudocode. All demos use local inputs.
  const stories={
    gostly:[
      'Founder · Product & engineering', '#ff8057',
      'On Tuesday an AI assistant finds the last seat on a flight. On Wednesday the same test fails. Did the code change, or did someone book the seat?',
      'Run Tuesday again',
      'I built Gostly so teams can decide what their apps and agents hear from other services. Hold the airline’s answer steady while you change the code. Then try a sold-out flight to see if the assistant offers a useful alternative.',
      'In this example, a self-hosted proxy saves a filtered reply. During replay it looks up the matching request locally.',
      'reply = airline.search(request)\nstore.save(key(request), redact(reply))\n\n# Repeat the test offline\nreturn store.lookup(key(request))',
      'Visit gostly.ai', 'https://gostly.ai/'
    ],

    talkdesk:[
      'Talkdesk · Integrations engineer', '#95ccff',
      'You answer a customer in one app. A second later, Teams rings. I built the connection that tells each app when you’re busy in the other.',
      'One call, two systems',
      'I connected Callbar to Microsoft Teams and Zoom, then wrote middleware that carried call events into customer records. The services team used the integration challenges I wrote to train its new engineers.',
      'In this simplified example, whichever app takes the call sends a presence update to the other. Middleware maps the same event to a customer record.',
      'on_call(event):\\n    target = other_app(event.source)\\n    target.set_busy(event.in_call)\\n    crm.record(map_fields(event))'
    ],
    clearbit:[
      'Clearbit · Senior technical support engineer','#d5a8ff',
      'A customer sees a company name in one tool. In the next, the company field is blank. Where did that value go?',
      'Leave a trail for the next person',
      'I rebuilt customer integrations and wrote reusable checks for recurring support problems. A playbook gave the next engineer a short list of places to look.',
      'This example uses a fictional record and a field mismatch. A round-trip check compares the original value to the destination that a user sees.',
      'record = map_fields(source)\\nexpected = source.company_name\\nassert record.company == expected'
    ],
    vinyl:[
      'Concept · Web Audio','#ff7c3d',
      'A drum machine for the length of a coffee break. Pick a groove, press Play and tap a step to write a different beat.',
      'A clock for sound',
      'Three synthesized voices share an eight-step loop. The browser schedules sounds slightly ahead of the playhead so the music can keep time while the screen redraws.',
      'Each beat contains two steps. The audio clock determines when they fire and the visible playhead catches up on each frame.',
      'while next_step < audio.now + 0.075:\\n    schedule_hits(pattern, step, next_step)\\n    next_step += 30 / bpm\\n    step = (step + 1) % 8'
    ],
    tide:[
      'Concept · Data visualization','#5de0d9',
      'One day on an imaginary shoreline. Drag the marker across the chart to see when the tide changes direction.',
      'One clock, two readings',
      'I combined two repeating waves. Their height gives the water level and their slope shows whether the water is rising or falling. These readings are invented.',
      'The small difference between two nearby height readings tells us whether the water is rising, falling or nearly still.',
      'level = wave_a(t) + wave_b(t)\\ndelta = height(t + dt) - height(t - dt)\\nreturn level, sign(delta)'
    ],
    find:[
      'Gostly · Retrieval-augmented generation', '#ff845e',
      'A trip search finds a perfect match. There’s one problem. The saved response says “Trip not found.” Should the model learn from it?',
      'Give the model a useful example',
      'I combined two ways of searching saved API traffic. One looks for shared words, the other for similar meaning. For a successful response I skip errors, even when they win both rankings.',
      'A numeric ID can change while the route stays the same. Normalize the path, merge keyword and semantic ranks, then check the selected candidate’s similarity before adding it to the prompt.',
      'path = normalize(request.path)\norder = fuse(bm25(path), cosine(path), k=60)\nfor reply in order:\n    if reply.status < 400:\n        return check_similarity(reply)\nreturn no_candidate'
    ],
    adapter:[
      'Fine-tuning · LoRA experiment', '#8ad6ff',
      'How much of a model has to change to teach it one API? I froze the base model and trained a small adapter on 508 examples.',
      'What rank buys',
      'A higher rank gives the adapter more room to change a layer. It also adds weights to train. I picked rank 32 for this run and held back another 128 examples to check how well it learned.',
      'The adapter learns two narrow matrices. Their product, scaled for rank, adds an update to each selected layer. The slider calculates the number of trainable weights in one example layer.',
      'base.freeze()\nscale = alpha / sqrt(rank)\nupdate = scale * (up @ down)\noutput = (base.weight + update) @ inputs'
    ],
    epochs:[
      'Model evaluation · Recorded run', '#ff7950',
      'After four passes through the training set the model was getting more tokens right. I kept the third checkpoint. Switch the score to see why.',
      'A penalty for confidence',
      'Accuracy counts a miss the same way whether the model was close or wildly off. Loss penalizes a model more when it gives the right answer very little probability. My selection rule favored the lowest validation loss.',
      'I scored the adapter on the same 128 held-out examples after each pass. The best checkpoint only changed when the loss fell.',
      'best_loss = infinity\nfor checkpoint in training_run:\n    scores = evaluate(checkpoint, held_out)\n    if scores.loss < best_loss:\n        best_loss = scores.loss\n        keep(checkpoint)'
    ],
    data:[
      'GPU training · Recorded run', '#ff9fb4',
      'I rented an NVIDIA B200 on RunPod and fine-tuned all of Qwen3-4B on half a million API examples. How much did the last pass improve it?',
      'Eight hours, three passes',
      'The second pass cut validation loss by 0.0405. The third cut it by just 0.0014. All three ran. Try changing the smallest improvement you’d accept before paying for another pass.',
      'I split the data by HTTP status so rare responses had a chance to appear in both sets. This full training run was separate from the smaller adapter experiment.',
      'train, valid = split_by_status(examples)\nassert len(valid) == 25012\nfor epoch in range(3):\n    fine_tune_all(model, train)\n    log(loss(model, valid))'
    ],
    bench:[
      'Benchmarks · Paired evaluation', '#dffa68',
      'The parser accepted 28 more replies. Did the model return more useful data? Try the content check on the same 100 rows.',
      'An empty object parses perfectly',
      'On the wider API test, the count of populated replies slipped from 34 to 33. On the smaller dataset it jumped from 5 to 18. The test set and the definition of success both changed the story.',
      'I compared two configurations of a quantized model in llama.cpp. Grammar and response format changed together. Neither check tells us whether the values were true.',
      'for prompt in held_out:\n    for mode in [default, constrained]:\n        response = generate(prompt, mode)\n        tally(valid_json(response))\n        tally(has_content(response))'
    ],
    cpu:[
      'Gostly · CPU inference', '#c1a2ff',
      'A model that returns errors very quickly can look fast on a chart. Which replies should count toward a latency report?',
      'Count the answers you can use',
      'I separate failed requests from successful timings. A runner can then report errors alongside latency, and a fast failure can’t improve the time reported for a usable answer.',
      'This runner waits for 101 valid replies before showing the 99th percentile as a diagnostic. The numbers in the chart are synthetic and illustrate that reporting rule.',
      'times = sorted(r.ms for r in runs if r.passed)\nreport_failures(runs)\nif len(times) >= 101:\n    show(nearest_rank(times, 0.99))'
    ],
    digest:[
      'Gostly · Release reproducibility', '#ff9557',
      'Run one scenario twice. One machine is slower, but both give the same answers. Should the release check pass?',
      'Define what has to match',
      'I replayed one seeded scenario on macOS ARM and under Linux x86-64 emulation on the same host. The transcripts agreed. That’s evidence for this scenario, with more cases to test before generalizing.',
      'The browser example fingerprints three fields from a single exchange. A response change alters the digest. Machine timing lives outside the comparison.',
      'fields = [seed, request, status]\nrecord = stable_encode(fields)\nfingerprint = sha256(record)\nassert first.fingerprint == second.fingerprint'
    ],
    stack:[
      'Gostly · Automated integration tests', '#8cddff',
      'Could yesterday’s test leave a surprise for today’s? Bring up four services from scratch, run a replay and try breaking it halfway through.',
      'Clean up even on failure',
      'I used an on-demand Docker Compose environment with four pinned images. Each run gets a fresh stack. The report stays behind so a developer can investigate after the services are gone.',
      'The integration test checks real request flow and saved state across a restart. Here the browser simulates the steps and the failure path.',
      'stack = compose(pinned_images)\ntry:\n    stack.start_and_check()\n    test_replay_and_restart()\nfinally:\n    save_report()\n    stack.remove_and_verify()'
    ],
    route:[
      'Release engineering · Kubernetes', '#ff8854',
      'A new version looks good in testing. How many people should try it first? Move a share of incoming requests to the new release, then roll it back.',
      'Keep a way back',
      'I gave operators a traffic control and a one-command rollback. I also wrote down which logs to save first. Once a release is gone, it’s harder to reconstruct what broke.',
      'The ingress chooses a version for each request independently of the number of replicas. The dots show the target share out of 100. A real sample will vary.',
      'weight = canary_percent / 100\nfor request in traffic:\n    if random() < weight:\n        route(request, canary)\n    else:\n        route(request, stable)',

    ],
    trace:[
      'Agent tracing · Interactive experiment', '#ff9672',
      'Two friends want to rent motorcycles for a Friday night ride. The assistant finds four bikes, all for Saturday. Follow the request to see where the date disappeared.',
      'Find the first wrong turn',
      'The answer sounds reasonable because it matches the inventory the tool returned. The mistake happened earlier, when the agent left the date out of its search. Try fixing the query or taking the schedule offline.',
      'I modeled a LangChain-style workflow with timed steps like the spans in Langfuse. These examples use fictional results and timings. The trace runs entirely in the browser.',
      'trip = read_request(question)\nwith span("Find bikes"):\n    rows = schedule(trip.day, trip.time)\nif rows.timed_out:\n    return "Availability unknown"\nreturn check_reply(rows, trip)'
    ],
    ws:[
      'Web design & development · Studio prototype', '#99bfff',
      'A hand-inked W opens the show. Two walkers step through linework, spot color, overprint and cut paper without missing a beat. On desktop, our dogs join the walk.',
      'Four styles, one stride',
      'I timed each change of illustration to the same walk cycle. Follow the moving strip of artwork to six featured projects, or open the full gallery and filter all 12 studies by service.',
      'Pause the walk and resume it mid-step. The clock keeps its place while paused. Each character uses that shared clock to pick a pose from the current set of drawings.',
      'if playing:\n    seconds += frame_ms / 1000\nsample = floor(seconds * 120) % 572\nstyle = treatment_at(sample)\nfor actor in visible_cast:\n    draw(actor, style, pose_at(actor, sample))',

    ]
  };
const glyphs={
 phone:'<path d="M6 8q2-4 7-3l6 10-5 5c2 5 6 8 11 10l4-5 11 5q1 7-6 9C20 38 4 22 6 8Z"/>',
 sync:'<path d="M4 15h35l-8-8m8 22H4l8 8"/>',
 teams:'<rect x="4" y="8" width="36" height="25" rx="4"/><path d="M14 40h16m-8-6v6M4 15h36"/>',
 traveler:'<path d="M3 17 39 5 27 39l-6-15-18-7Zm18 7L39 5"/>',
 record:'<circle cx="22" cy="22" r="17"/><circle cx="22" cy="22" r="6"/><path d="m11 19 3-6 6-3M33 25l-3 6-6 3"/>',
 travel:'<path d="M7 15h30v23H7zM16 15V8h12v7M13 15v23m18-23v23"/>',
 net:'<circle cx="22" cy="22" r="18"/><ellipse cx="22" cy="22" rx="8" ry="18"/><path d="M4 22h36M7 12h30M7 32h30"/>',
 fork:'<path d="M4 22h11q7 0 7-7t7-7h10M16 22q6 0 6 7t7 7h10M34 3l5 5-5 5m0 18 5 5-5 5"/>',
 server:'<rect x="5" y="7" width="34" height="12" rx="3"/><rect x="5" y="25" width="34" height="12" rx="3"/><path d="M10 13h4m-4 18h4"/>',
};

  function renderCall(el){
    const labels=['Callbar','Connector','Teams'];
    const route=['phone','sync','teams'].map((glyph,i)=>'<div class="station"><svg viewBox="0 0 44 44" aria-hidden="true">'+glyphs[glyph]+'</svg><span>'+labels[i]+'</span><b></b></div>').join('<div aria-hidden="true" class="cable"><i></i></div>');
    el.innerHTML='<div class="modelbar"><span>Simulation</span><button id="labels" aria-pressed="false">Architecture <i></i></button></div><div class="scene"><div id="system" hidden></div><div class="trackline">'+route+'</div><div class="controls"><div class="switches" role="group" aria-label="Select a call source"><button>Callbar</button><button>Teams</button></div><button class="action"></button></div><p class="outcome" role="status"></p></div>';
    const $=s=>el.querySelector(s), all=s=>[...el.querySelectorAll(s)];
    let source=0,on=false,technical=false;
    const render=()=>{
      $('.trackline').hidden=technical;
      $('#system').hidden=!technical;
      $('#labels').setAttribute('aria-pressed',String(technical));
      if(technical)$('#system').innerHTML=lab.systemMap('talkdesk',source,null,on);
      const names=on?source?['Busy','Sent','On a call']:['On a call','Sent','Busy']:['Available','Ready','Available'];
      all('.station b').forEach((n,i)=>n.textContent=names[i]);
      all('.switches button').forEach((n,i)=>n.setAttribute('aria-pressed',String(i===source)));
      $('.trackline').classList.toggle('reverse',!!source);
      $('.trackline').classList.toggle('standby',!on);
      $('.action').textContent=on?'End call':'Answer in '+labels[source*2];
      $('.outcome').textContent=on?'The other app shows busy. End the call to clear both statuses.':'Pick an app and answer a call. Both apps start out available.';
      if (on&&!technical&&!reduced()) all('.cable i').forEach((dot,i)=>dot.animate([{left:source?'95%':'5%'},{left:source?'5%':'95%'}],{duration:420,delay:(source?1-i:i)*370,iterations:2}));
    };
    $('#labels').onclick=()=>{technical=!technical;render()};
    $('.action').onclick=()=>{on=!on;render()};
    all('.switches button').forEach((n,i)=>n.onclick=()=>{source=i;on=false;render()});
    render();
  }
  function website(key,el){
    const screens=document.querySelector('#nrSites').content;
    el.classList.add('webcase');
    const choices=['Compare','Desktop','Phone'].map((v,i)=>'<button aria-pressed="'+(i===0)+'" data-view="'+i+'">'+v+'</button>').join('');
    el.innerHTML=(key==='gostly'?'<p class="labTop">Gostly.ai <span>Site preview</span></p>':'')+
      '<div class="compare" data-display="0"></div><div class="choices" role="group" aria-label="Website view">'+choices+'</div>';
    const c=el.querySelector('.compare');
    for(const mode of ['wide','phone']) c.append(screens.querySelector('[data-screen="'+key+'-'+mode+'"]').cloneNode());
    const buttons=[...el.querySelectorAll('[data-view]')];
    buttons.forEach((b,i)=>b.onclick=()=>{
      buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(j===i)));
      c.dataset.display=i;
      if(!reduced()) c.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:340});
    });
  }
  function drawFlow(key,el){
    const $=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)];
    const flight=key==='gostly';
    const names=flight?['Assistant','Gostly','Airline']:['Requests','Router','Versions'];
    const symbols=flight?['traveler','record','travel']:['net','fork','server'];
    const trace=symbols.map((icon,j)=>'<div class="station"><svg viewBox="0 0 44 44" aria-hidden="true">'+glyphs[icon]+'</svg><span>'+names[j]+'</span><b></b></div>').join('<div aria-hidden="true" class="cable"><i></i></div>');
    const options=['Capture','Live check','Replay'].map((v,k)=>'<button data-option="'+k+'">'+v+'</button>').join('');
    const dots=Array.from({length:100},(_,j)=>'<i style="--t:'+(j%10*16)+'ms"></i>').join('');
    const controls=flight?
      '<div class="recorder"><i class="replyGhost" aria-hidden="true"></i><div><span id="stamp"></span><strong id="availability"></strong></div></div><div class="switches" role="group" aria-label="Choose a flight search">'+options+'</div>':
      '<div id="ratio"><span id="split"></span><div class="pixels" aria-hidden="true">'+dots+'</div></div><input id="weight" type="range" min="0" max="100" step="1" value="5" aria-label="Percentage sent to the new version"><div class="forkButtons"><button id="rollback">Roll back</button><button id="reset">Try 5%</button><button id="deploy">Send all</button></div>';
    el.innerHTML='<div class="modelbar"><span>Simulation</span><button id="labels" aria-pressed="false">Architecture <i></i></button></div><div class="scene"><div id="system" hidden></div><div class="trackline">'+trace+'</div><div class="controls">'+controls+'</div><p class="outcome" role="status"></p></div>';
    let technical=false, state=0, amount=5;
    function render(){
      const line=$('.trackline');
      line.hidden=technical;
      $('#system').hidden=!technical;
      if(technical)$('#system').innerHTML=lab.systemMap(key,state,amount);
      const replay=flight&&state===2;
      let status,result;
      if(flight){
        status=[state!==1?'Found a seat':'No seats',['Recording','Pass through','From disk'][state],['1 seat','Sold out','Bypassed'][state]];
        $('#stamp').textContent=['Tue · Live response','Wed · Live response','Wed · Tuesday’s replay'][state];
        $('#availability').textContent=state!==1?'1 seat left':'Sold out';
        result=['Gostly saves Tuesday’s reply. Try Live check to see what changes overnight.','Someone bought the last seat. Try Replay to test the assistant with Tuesday’s reply.','The assistant sees one seat again. The test made zero calls to the airline.'][state];
        $('.scene').dataset.response=state;
        all('[data-option]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===state)));
      }else{
        status=['100 total',amount+'% new',amount+' / '+(100-amount)];
        $('#split').innerHTML='<b>'+amount+'%</b><span>New release</span>';
        $('#weight').value=amount;
        $('#weight').setAttribute('aria-valuetext',amount+'% new release');
        all('.pixels i').forEach((dot,j)=>dot.classList.toggle('hot',(j*43)%100<amount));
        result=amount===0?'Rolled back. The stable version receives all traffic.':amount===100?'Promoted. The new version receives all traffic.':'Target split · '+amount+' requests to the new version and '+(100-amount)+' to stable for every hundred requests.';
      }
      all('.station b').forEach((node,j)=>node.textContent=status[j]);
      line.classList.toggle('reverse',replay);
      line.classList.toggle('isolated',replay);
      $('.outcome').textContent=result;
      if(!technical&&!reduced()){
        all('.cable i').forEach((dot,j)=>{
          dot.getAnimations().forEach(a=>a.cancel());
          dot.animate([{left:replay?'97%':'3%'},{left:replay?'3%':'97%'}],{duration:470,delay:j*370,iterations:2,easing:'ease-in-out'});
        });
      }
    }
    $('#labels').onclick=()=>{
      technical=!technical;
      $('#labels').setAttribute('aria-pressed',String(technical));
      render();
    };
    if(flight)all('[data-option]').forEach((b,k)=>b.onclick=()=>{state=k;render()});
    else{
      $('#weight').oninput=e=>{amount=Number(e.target.value);render()};
      $('#rollback').onclick=()=>{amount=0;render()};
      $('#deploy').onclick=()=>{amount=100;render()};
      $('#reset').onclick=()=>{amount=5;render()};
    }
    render();
  }
  lab.renderWork=(key,d)=>{
    const $=q=>d.querySelector(q);
    const [role,hot,summary,lesson,decision,method,code,label,href]=stories[key];
    const demo=$('#demo'),site=$('#webProof'),link=$('#original');
    d.dataset.id=key;
    d.style.setProperty('--hot',hot);

    $('.role').textContent=role;
    $('#summary').textContent=summary;
    $('#lesson').textContent=lesson;
    $('#decision').textContent=decision;
    $('#method').textContent=method;
    $('#mechanism').open=false;
    $('#mechanism code').textContent=code;
    link.hidden=!href;
    link.removeAttribute('href');
    if(href){
      link.firstChild.textContent=label+' ';
      link.href=href;
    }
    for(const el of [demo,site]){
      el.replaceChildren();
      el.className='';
    }
    site.hidden=key!=='gostly';
    if(!site.hidden)website(key,site);
    if(key==='gostly'||key==='route'){
      drawFlow(key,demo);
      if(key==='gostly')return mountGhost($('.poster'));
    }
    else if(key==='talkdesk')renderCall(demo);
    else if(key==='clearbit')support(demo);
    else if(key==='vinyl')return lab.mountBeat(demo);
    else if(key==='tide')wave(demo);
    else if(key==='ws')website(key,demo);
    else if(key==='find'||key==='trace')lab.renderSearchLab(key,demo);
    else if(['cpu','digest','stack'].includes(key))return lab.renderInfraLab(key,demo);
    else lab.renderModelLab(key,demo);
  };
})();
// Leave the still in place until the interactive version is ready. A fast Next or
// Back can detach this particular host before the module finishes loading.
function mountGhost(poster) {
  const image=poster.querySelector('img');
  const host=document.createElement('div');
  host.className='nrGhost';
  poster.append(host);
  let release;
  import('./gostly-model.js').then(({mount})=>{
    if(!host.isConnected || !popup.open)return;
    release=mount(host);
    image.hidden=true;
  }).catch(error=>{
    host.remove();
    console.warn('Showing the Gostly poster instead of the model.',error);
  });
  return ()=>{
    release?.();
    host.remove();
    image.hidden=false;
  };
}

})();
