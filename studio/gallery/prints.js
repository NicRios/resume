// Lab editions. The gallery and project sheet each own their print's lifetime.
(() => {
  'use strict';
  const {cos,sin,PI,min,max}=Math;
  const clamp=(x,lo,hi)=>max(lo,min(hi,x));

  function loops(root, detail) {
    const ink='#211c1d', red='#ed4324', dark='#8d3123', rust='#ad4026', gold='#e19c2e';
    const box=(color,x=0,y=0,w=112,h=w)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>';
    const path=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>';
    const disk=(color,r)=>'<circle cx="56" cy="56" r="'+r+'" fill="'+color+'"/>';
    const tiles=[
      box(red)+path(gold,'M0 0 56 56 0 112Z')+path(ink,'M0 112 56 56 112 112Z')+path(dark,'M112 0 56 56 112 112Z'),
      box(ink)+disk(dark,56)+disk(red,28),
      box(rust)+path(gold,'M0 0H56L0 56Z')+path(ink,'M56 0H112V56Z')+path(red,'M0 112 56 56 112 112Z'),
      box(ink)+path(gold,'M56 0Q56 56 0 56Q56 56 56 112Q56 56 112 56Q56 56 56 0Z'),
      box(red)+path(ink,'M0 0H112L56 56Z M112 112H0L56 56Z')+box(gold,25,25,62),
      box(dark)+box(ink,23,23,66)+box(gold,43,43,26),
      box(rust)+path(red,'M0 0H56V112H0Z')+path(dark,'M0 112 56 0 112 112Z')+path(ink,'M56 0 112 112H56Z'),
      box(dark)+box(gold,0,0,37)+box(red,0,37,37)+box(ink,37,37,38)+box(gold,75,75,37)+box(rust,37,75,38)+box(ink,0,75,37)+box(red,75,0,37)
    ];
    // An eight-step ring surrounds the record spindle.
    const grid=[0,1,2,5,8,7,6,3];
    const center=box(red)+path(dark,'M0 0H56V112H0Z')+path(ink,'M0 56 56 0 112 56 56 112Z')+disk(gold,18);
    const tile=(i,art)=>'<svg x="'+(12+112*(i%3))+'" y="'+(176+112*Math.floor(i/3))+'" width="112.4" height="112.4" overflow="hidden" viewBox="0 0 112 112">'+box(i%2?ink:red)+'<g>'+art+'</g></svg>';
    root.classList.add('nrLoopPrint');
    root.innerHTML='<svg viewBox="0 0 360 640" preserveAspectRatio="none" aria-hidden="true">'+
      '<text x="7" y="154" class="nrLoopType" textLength="341" lengthAdjust="spacingAndGlyphs">LOOPS</text>'+
      '<g class="nrLoopGrid">'+tiles.map((art,i)=>tile(grid[i],art)).join('')+tile(4,center)+'</g>'+
      '<g class="nrLoopLine"><text x="15" y="559">An eight-step loop for kick,</text><text x="15" y="577">snare and hi-hat.</text></g>'+
      '<g class="nrSteps">'+grid.map((_,i)=>box(ink,16+i*25,603,20,5)).join('')+'</g>'+
      '<g transform="translate(306 574)"><g class="nrStar">'+[0,45,90,135].map(a=>'<rect x="-6" y="-39" width="12" height="78" transform="rotate('+a+')" />').join('')+'</g></g></svg>';
    const pieces=[...root.querySelectorAll('.nrLoopGrid svg>g')];
    const steps=[...root.querySelectorAll('.nrSteps rect')];
    const star=root.querySelector('.nrStar');
    let beat=null,last=-1,turn=0,elapsed=0,hover=-1;
    const turns=grid.map(()=>0);
    const offsets=grid.map(()=>0);
    function draw(time,dt,x,y,engaged){
      if(detail&&!beat?.isConnected)beat=root.closest('dialog')?.querySelector('#demo .beat');
      const live=beat?.dataset.playhead;
      const tempo=Number(beat?.querySelector('.beat-tempo')?.value)||96;
      const stepTime=30/tempo;
      const step=live!=null&&live!==''?Number(live):Math.floor(time/stepTime)%8;
      const inside=engaged&&x>=12/360&&x<348/360&&y>=176/640&&y<512/640;
      const hit=inside?grid.indexOf(Math.floor((x*360-12)/112)+Math.floor((y*640-176)/112)*3):-1;
      if(step!==last){
        if(last!==-1){turns[step]+=90;turn+=45}
        elapsed=0;last=step;
        steps.forEach((s,i)=>s.setAttribute('fill',step===i?red:ink));
      }
      if(hit>=0&&hit!==hover)turns[hit]+=90;
      hover=hit;
      elapsed+=dt;
      const f=min(1,elapsed/stepTime);
      const bump=sin(PI*f)*(1-f);
      turns.forEach((target,i)=>{
        const old=offsets[i];
        offsets[i]+=(target-old)*(1-Math.exp(-dt*16));
        if(target-offsets[i]<.08)offsets[i]=target;
        if(old===offsets[i]&&step!==i)return;
        const size=1+.25*Math.abs(sin(offsets[i]*PI/90))+(i===step?bump*.17:0);
        pieces[i].setAttribute('transform','translate(56 56) rotate('+offsets[i]+') scale('+size+') translate(-56 -56)');
      });
      pieces[8].setAttribute('transform','translate(56 56) scale('+(1+.30*bump)+') translate(-56 -56)');
      star.setAttribute('transform','rotate('+(turn+45*(1-Math.pow(1-f,3)))+')');
    }
    return {draw};
  }

  function servers(root) {
    root.classList.add('nrServers');
    root.innerHTML='<span class="nrCredit"><span><small>AUTHOR</small>NICK RIOS</span><i></i></span>'+
      '<span class="nrMetal"><canvas aria-hidden="true"></canvas></span>'+
      '<span class="nrLegend"><span class="nrTitle">Temporary worlds</span><span class="nrChannels"><span>STABLE</span><span>V1</span><span>V2</span></span></span>';
    const plate=root.querySelector('.nrMetal'),canvas=plate.querySelector('canvas');
    const ctx=canvas.getContext('2d');
    const image=new Image();
    let source,pixels,w,h,px=.5,py=.5,pull=0;
    function resize(){
      if(!image.naturalWidth||!plate.offsetWidth)return;
      w=canvas.width=clamp(Math.ceil(plate.offsetWidth*1.45),180,412);
      h=canvas.height=Math.round(w*plate.offsetHeight/plate.offsetWidth);
      if(!h)return;
      const side=max(w,h);
      ctx.drawImage(image,(w-side)/2,(h-side)/2,side,side);
      source=ctx.getImageData(0,0,w,h).data;
      pixels=ctx.createImageData(w,h);
      draw(0,0,.5,.5,false);
    }
    const observer=new ResizeObserver(resize);
    observer.observe(plate);
    image.onload=resize;
    image.src='studio/gallery/cluster.webp';
    // A smoothly joined inverse-square field forms the three liquid lenses.
    function draw(t,dt,x,y,engaged){
      if(!source||!w||!h)return;
      const ease=1-Math.exp(-dt*7);
      const pressure=engaged?1:0;
      px+=ease*(clamp(x,.16,.84)-px);
      py+=ease*(clamp((y-.12)/.66,.16,.84)-py);
      pull+=(pressure-pull)*ease;
      const spread=.76+.43*cos(t*1.37);
      const points=[[.31,.34],[.69,.34],[.50,.59]];
      const bodies=points.map(([u,v],i)=>{
        const phase=t*1.4+i*2.1;
        const cx=w*.5+(u-.5)*max(w,h)*spread+sin(phase)*.056*w;
        const cy=h*.49+(v-.49)*max(w,h)*spread+sin(phase*.72+i)*.083*w;
        const force=pull*(i===2?1:.31);
        const r=w*(.148-.03*spread+.011*cos(t*1.75+i*2.3));
        return {x:cx+(w*px-cx)*force,y:cy+(h*py-cy)*force,r:r*r};
      });
      const [a,b,c]=bodies;
      const data=pixels.data;
      for(let k=0,j=0;j<h;j++){
        const ya=(a.y-j)**2+1,yb=(b.y-j)**2+1,yc=(c.y-j)**2+1;
        for(let i=0;i<w;i++,k+=4){
          const fa=a.r/((a.x-i)**2+ya),fb=b.r/((b.x-i)**2+yb),fc=c.r/((c.x-i)**2+yc);
          const f=fa+fb+fc;
          if(f<.94){data[k+3]=0;continue}
          // Distort a fresh sample of the underlying illustration, keeping the chrome rim sharp.
          const nx=((a.x-i)*fa+(b.x-i)*fb+(c.x-i)*fc)/f;
          const ny=((a.y-j)*fa+(b.y-j)*fb+(c.y-j)*fc)/f;
          const focus=.37-.23/f;
          const sample=(clamp(Math.round(j+ny*focus),0,h-1)*w+clamp(Math.round(i+nx*focus),0,w-1))*4;
          const rim=clamp((1.17-f)*7,0,1);
          const glint=clamp((1.73-f)*1.45,0,1)*clamp((nx+ny)/w*7,0,1);
          const shine=clamp(rim+glint*.9,0,1);
          data[k]=source[sample]*(1-shine)+255*shine;
          data[k+1]=source[sample+1]*(1-shine)+250*shine;
          data[k+2]=source[sample+2]*(1-shine)+230*shine;
          data[k+3]=255*clamp((f-.94)*17,0,1);
        }
      }
      ctx.putImageData(pixels,0,0);
    }
    return {draw,clean(){observer.disconnect();image.onload=null;source=pixels=null}};
  }

  window.nrPrint=(host,{key,detail=false,reduced=false})=>{
    const root=document.createElement('span');
    root.className='nrPrint'+(detail?' isEdition':'');
    root.setAttribute('role','img');
    root.setAttribute('aria-label',key==='vinyl'?'Eight geometric tiles keep time around a record spindle.':'Three liquid lenses merge above server racks.');
    host.append(root);
    const print=key==='vinyl'?loops(root,detail):servers(root);
    let t=0,last=0,id=0,x=.5,y=.5,engaged=false,holdUntil=0,destroyed=false;
    const callback=now=>{
      id=requestAnimationFrame(callback);
      if(now-last<1000/40)return;
      const dt=last?min((now-last)*.001,.1):0;
      t+=dt;last=now;
      print.draw(t,dt,x,y,engaged||now<holdUntil);
    };
    function move(event){
      const box=root.getBoundingClientRect();
      x=(event.clientX-box.left)/box.width;
      y=(event.clientY-box.top)/box.height;
      engaged=true;
    }
    if(detail){
      root.addEventListener('pointermove',move);
      root.addEventListener('pointerdown',event=>{move(event);holdUntil=performance.now()+310});
      for(const name of ['pointerleave','pointercancel','pointerup'])root.addEventListener(name,()=>engaged=false);
    }
    print.draw(0,0,.5,.5,false);
    function setActive(active){
      if(!active||destroyed||reduced===true||reduced?.matches){
        cancelAnimationFrame(id);id=last=holdUntil=0;engaged=false;
      }else if(!id)id=requestAnimationFrame(callback);
    }
    return {setActive,destroy(){
      destroyed=true;setActive(false);
      print.clean?.();
      root.remove();
    }};
  };
})();
