// Night Ride. The full-size film stays sharp. Only the small mosaic above it is sampled.
;(() => {
  'use strict';
  window.nrPixel=(host,{detail=false,reduced=false}={})=>{
    const base='studio/gallery/ride-motion';
    const area=document.createElement('span'), still=new Image();
    const video=document.createElement('video'), mosaic=document.createElement('canvas');
    const mediaStyle='position:absolute;inset:0;display:block;object-fit:cover;width:100%;height:100%;pointer-events:none;';
    area.style.cssText='display:block;position:relative;width:100%;height:100%;overflow:hidden;pointer-events:none';
    still.alt='A rider on a neon highway beneath a crescent moon';
    still.draggable=false;
    still.src=base+'.webp';
    still.style.cssText=mediaStyle;
    video.style.cssText=mediaStyle+'opacity:0';
    video.setAttribute('aria-hidden','true');
    video.muted=video.defaultMuted=video.loop=video.playsInline=true;
    video.disablePictureInPicture=true;
    mosaic.setAttribute('aria-hidden','true');
    mosaic.style.cssText=mediaStyle+'object-fit:fill;image-rendering:pixelated';
    area.append(still,video,mosaic);
    host.replaceChildren(area);

    // One sample per printed square, not one per display pixel.
    const ctx=mosaic.getContext('2d',{willReadFrequently:true});
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const hit=detail?host:host.closest('.piece')||host;
    const clamp=x=>Math.min(1,Math.max(0,x));
    const smooth=x=>clamp(x)**2*(3-2*clamp(x));
    let desired=false,running=false,disposed=false,frame,start,last,output;
    let px=.5,py=.5,x=.5,y=.5,lastInput=-Infinity;
    function point(event){
      if(!event.isPrimary||reduced||motion.matches)return;
      const r=area.getBoundingClientRect();
      if(!r.width||!r.height||event.clientX<r.left||event.clientX>r.right||
        event.clientY<r.top||event.clientY>r.bottom)return;
      px=(event.clientX-r.left)/r.width;
      py=(event.clientY-r.top)/r.height;
      lastInput=performance.now();
    }
    const events=['pointerenter','pointermove','pointerdown'];
    for(const type of events)hit.addEventListener(type,point,{passive:true});

    function paint(t){
      if(!running)return;
      frame=requestAnimationFrame(paint);
      if(t-last<1000/32)return;
      const image=video.readyState>=2&&!video.paused?video:still;
      if(image===still&&!still.naturalWidth)return;
      const w=detail?24:21,h=Math.round(w*area.clientHeight/area.clientWidth);
      if(!h||!Number.isFinite(h)||h>128)return;
      if(!output||h!==mosaic.height){
        mosaic.width=w;mosaic.height=h;
        output=ctx.createImageData(w,h);
      }
      // On touch screens a travelling band catches the skyline between gestures.
      const dt=Math.min(90,t-last),age=t-lastInput,phase=((t-start)%4650)/4650;
      last=t;
      const tracking=age<1480, progress=smooth(phase/.71);
      const tx=tracking?px:progress*1.5-.25;
      const ty=tracking?py:.35+.065*Math.sin(progress*4.9-.68);
      const follow=1-Math.exp(-dt/64);
      x+=(tx-x)*follow;y+=(ty-y)*follow;
      const power=tracking?1-smooth((age-420)/1060):.82*smooth(phase/.12)*(1-smooth((phase-.59)/.12));
      if(power<.005){ctx.clearRect(0,0,w,h);return}
      // Both source files are square. Sample the same center crop as object-fit:cover.
      const size=Math.max(w,h);
      ctx.drawImage(image,(w-size)/2,(h-size)/2,size,size);
      const src=ctx.getImageData(0,0,w,h).data,dst=output.data;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const d=Math.hypot(i+.5-x*w,(j+.5-y*h)*1.06)/w;
        const weight=smooth(((tracking ? .32 : .275)-d)/.205);
        const k=(j*w+i)*4;
        dst[k+3]=255*weight*power;
        if(!dst[k+3])continue;
        // Offset cyan and red in opposite directions, strongest along the moving core.
        const offset=weight>.78?2:1;
        const left=k-4*Math.min(i,offset),right=k+4*Math.min(w-i-1,offset);
        dst[k]=src[left]*1.18;
        dst[k+1]=src[right]*1.2;
        dst[k+2]=src[right]*1.06;
      }
      ctx.putImageData(output,0,0);
    }
    function sync(){
      const show=desired&&!disposed&&!reduced&&!motion.matches&&!document.hidden;
      if(show===running)return;
      running=show;
      if(show){
        x=-.24;y=.36;
        start=last=performance.now();
        video.onplaying=()=>{if(running)video.style.opacity='1'};
        video.onerror=()=>{video.style.opacity='0'};
        video.src=base+'.mp4';
        video.play().catch(()=>{}); // Autoplay disabled: sample the original still instead.
        if(ctx)frame=requestAnimationFrame(paint);
      }else{
        cancelAnimationFrame(frame);
        ctx?.clearRect(0,0,mosaic.width,mosaic.height);
        video.onplaying=video.onerror=null;
        video.style.opacity='0';
        video.pause();video.removeAttribute('src');video.load();
        lastInput=-Infinity;
      }
    }
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    return {
      setActive(value){desired=!!value;sync()},
      destroy(){
        disposed=true;sync();
        for(const type of events)hit.removeEventListener(type,point);
        motion.removeEventListener('change',sync);
        document.removeEventListener('visibilitychange',sync);
        area.remove();
      }
    };
  };
})();
