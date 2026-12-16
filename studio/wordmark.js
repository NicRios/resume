/* Two small pieces of kinetic lettering. All glyphs share a 64-unit cap height.
   No font fetch, font substitution or continuously running animation. */
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const mix = (a, b, t) => a + (b - a) * t;
  const ramp = (a, b, x) => Math.max(0, Math.min(1, (x-a)/(b-a)));
  const smooth = x => x*x*(3-2*x);
  const ease = (a,b,t) => smooth(ramp(a,b,t));
  const spring = t => 1 + (t-1)**2 * (2.48*t-1);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mounts = new WeakMap();
  const shapes = {
    N: [56, 'M0 64V0H16L39 34V0H56V64H40L17 30V64Z'],
    I: [18, 'M0 0H18V64H0Z'],
    C: [58, 'M58 23H40C39 18 36 14 30 14C22 14 18 21 18 32S22 50 30 50C36 50 39 46 40 40H58C56 56 46 65 30 65C11 65 0 52 0 32S12-1 30-1C46-1 56 8 58 23Z'],
    K: [57, 'M0 64V0H18V24L36 0H57L34 28L57 64H36L22 41L18 46V64Z'],
    R: [56, 'M0 64V0H31C47 0 54 8 54 22C54 31 49 38 43 40L57 64H37L26 44H18V64ZM18 15V30H29C39 30 39 15 29 15Z'],
    O: [59, 'M29.5-1C48-1 59 12 59 32S48 65 29.5 65S0 52 0 32S11-1 29.5-1ZM29.5 14C22 14 18 20 18 32S22 50 29.5 50S41 44 41 32S37 14 29.5 14Z'],
    S: [55, 'M1 43H19C19 49 23 52 29 52C34 52 37 50 37 47C37 37 2 43 2 19C2 7 12-1 28-1C44-1 53 6 54 20H36C36 15 33 13 28 13C23 13 20 14 20 18C20 27 55 21 55 45C55 58 44 65 28 65C10 65 1 57 1 43Z']
  };
  const make = (tag,attrs) => {
    const node=document.createElementNS(ns,tag);
    for (const key in attrs) node.setAttribute(key,attrs[key]);
    return node;
  };
  // Animate in glyph-local space so the hinge lies on the letter's edge.
  function put(g, x, y, w, h, angle=0, shear=0, alpha=1) {
    if (alpha<.005 || w<.01) {
      g.node.setAttribute('opacity','0');
      return;
    }
    const a=cos(angle)*w/g.w, b=sin(angle)*w/g.w;
    const c=(cos(angle)*shear-sin(angle))*h/64;
    const d=(sin(angle)*shear+cos(angle))*h/64;
    const tx=x-(a*g.w*.5+c*32), ty=y-(b*g.w*.5+d*32);
    g.node.setAttribute('transform','matrix('+[a,b,c,d,tx,ty].join(' ')+')');
    g.node.setAttribute('opacity',alpha);
  }
  function typeset(svg) {
    const rows=['NICK','RIOS'].map((name,row)=>{
      let left=11;
      return Array.from(name,(letter,col)=>{
        const [w,d]=shapes[letter];
        const node=make('path',{d,'fill-rule':'evenodd'});
        const width=w*.65;
        const glyph={node,row,col,w,width,x:left+width/2,y:row?59:21};
        left+=width+3;
        svg.appendChild(node);
        return glyph;
      });
    });
    // The initials sit in front when the smaller letters pass through.
    for (const row of rows) svg.appendChild(row[0].node);
    return rows;
  }
  function fold(rows,t){
    // Contract each row from the outside inward. The disappearing strokes
    // tip in alternate directions like two small concertinas.
    for (const row of rows) {
      const g=row[0], sign=g.row?1:-1;
      const stride=ease(.21,.78,t);
      const lift=spring(ramp(.47,1,t));
      const compression=sin(pi*stride);
      const w=mix(g.width,66,lift);
      const x=mix(g.x,g.row?116:43,stride)+sign*compression*9;
      const y=mix(g.y,40,lift)+sign*compression*9;
      put(g,x,y,w,34+34*lift,sign*compression*.21,-.115*lift);
      let left=g.x+g.width/2+3;
      for (let i=1;i<4;i++){
        const c=row[i], start=(3-i)*.083+(.033*g.row);
        const z=ease(start,start+.38,t);
        const edge=sin(pi*z)*(i%2?1:-1);
        const width=c.width*cos(z*pi*.5);
        put(c,left+width*.5-4*z+sin(pi*z)*6,c.y+edge*sign*11,width,34+edge*4,edge*.38,edge*.30,1-z*z);
        left+=width+3*(1-z);
      }
    }
  }
  function orbit(rows,tracks,t) {
    // Unspool the two lines in opposite directions, then wind the last
    // strokes around the initials. Both arcs are drawn behind the letters.
    const arc=ease(.30,.82,t);
    tracks.setAttribute('opacity',arc);
    const theta=mix(-112,-9,arc);
    const crush=1/(1+Math.max(0,Math.abs(sin(theta*pi/180))-.19)*1.13);
    tracks.setAttribute('transform','translate(80 40) scale(1 '+crush+') rotate('+theta+') translate(-80 -40)');
    for(const g of rows.flat()){
      const direction=g.row?1:-1;
      if(g.col){
        const turn=ease((g.col-1)*.05,.79+(g.col-1)*.065,t);
        const a=(2.61-g.col*.68+turn*1.82)*direction;
        const bend=ease(0,.36,turn);
        const size=1-ease(.05,.94,turn);
        const x=mix(g.x,80+62*cos(a),bend);
        const y=mix(g.y,40+24*sin(a),bend);
        put(g,x,y,g.width*size,34*size,(a-direction*1.32)*bend*.8,0,1-ease(.31,.78,turn));
      } else {
        const turn=ease(.20,.80,t);
        const snap=spring(ramp(.43,.99,t));
        const x=mix(g.x,g.row?109:51,turn);
        const y=mix(g.y,g.row?35:45,turn)+direction*sin(turn*pi)*7;
        put(g,x,y,mix(g.width,51,snap),34+14*snap,-.16*snap+sin(turn*pi)*direction*.23);
      }
    }
  }

  function mount(host, variant, autoplay=true) {
    mounts.get(host)?.destroy();
    const original=host.querySelector(':scope > svg.icon');
    const svg=make('svg',{viewBox:'0 0 160 80','class':original?'icon nr-wordmark':'nr-wordmark',focusable:'false'});
    if(original)svg.setAttribute('aria-hidden','true');
    else{svg.setAttribute('role','img');svg.setAttribute('aria-label','Nick Rios')}
    const tracks=make('g',{fill:'none',stroke:'currentColor','stroke-width':'4.4','stroke-linecap':'round'});
    tracks.append(
      make('path',{d:'M9 45C-9 9 45 4 89 4C119 4 141 10 148 25'}),
      make('path',{d:'M151 35C169 71 115 76 71 76C41 76 19 70 12 55'})
    );
    svg.appendChild(tracks);
    const rows=typeset(svg);
    if(original)original.replaceWith(svg);else host.appendChild(svg);
    let frame=0;
    function draw(t){
      const style=variant||document.documentElement.dataset.mark||'fold';
      tracks.style.display=style==='orbit'?'':'none';
      if(style==='orbit')orbit(rows,tracks,t);else fold(rows,t);
    }
    function settle(){cancelAnimationFrame(frame);frame=0;draw(1)}
    function replay(fromMonogram=false) {
      settle();
      if(motion.matches)return;
      const start=performance.now(), hold=1030, foldTime=1310*1.15;
      const tick=now=>{
        const ms=Math.max(0,now-start);
        let t=ms<550 && fromMonogram===true?1-smooth(ms/550):0;
        if(ms>hold)t=ramp(hold,hold+foldTime,ms);
        draw(t);
        frame=ms<hold+foldTime?requestAnimationFrame(tick):0;
      };
      tick(start);
    }
    const interactive=event=>{
      if(!frame && host.style.opacity!=='0' && (event.type==='focus'?host.matches(':focus-visible'):event.pointerType==='mouse'))replay(true);
    };
    const rerun=()=>replay();
    function destroy(){
      cancelAnimationFrame(frame);
      host.removeEventListener('pointerenter',interactive);
      host.removeEventListener('focus',interactive);
      motion.removeEventListener('change',settle);
      window.removeEventListener('nrLogoReplay',rerun);
      if(original)svg.replaceWith(original);else svg.remove();
      mounts.delete(host);
    }
    host.addEventListener('pointerenter',interactive);
    host.addEventListener('focus',interactive);
    motion.addEventListener('change',settle);
    window.addEventListener('nrLogoReplay',rerun);
    const api={svg,replay:rerun,settle,destroy};
    mounts.set(host,api);
    if(autoplay) replay();else settle();
    return api;
  }
  window.nrMark=mount;
  function watch(containerId,buttonId,readyClass) {
    const panel=document.getElementById(containerId);
    const button=document.getElementById(buttonId);
    if(!panel||!button)return;
    const mark=mount(button,undefined,false);
    let active=false,flight;
    function land(){
      if(!flight)return;
      flight.effect.target.remove();
      flight.cancel();
      flight=null;
      button.style.opacity='';
      mark.settle();
    }
    function update(){
      const next=!panel.hidden && panel.classList.contains(readyClass) && !panel.classList.contains('dive');
      if(next&&!active){
        if(flight){
          // Keep a single mark visible until the header has finished fading in.
          const pending=flight;
          const arrivals=[pending,...button.parentElement.getAnimations()];
          Promise.allSettled(arrivals.map(a=>a.finished)).then(()=>{if(flight===pending)land()});
        }else mark.replay();
      }
      if(!next&&active)land();
      active=next;
    }
    const observer=new MutationObserver(update);
    observer.observe(panel,{attributes:true,attributeFilter:['hidden','class']});
    update();
    if(buttonId!=='backRoom')return;
    motion.addEventListener('change',land);
    return (x,y,glassWidth)=>{
      if(motion.matches||flight)return;
      mark.settle();
      const rect=mark.svg.getBoundingClientRect();
      if(!rect.width)return;
      const scale=Math.min(innerWidth*.74,glassWidth*.173)/rect.width;
      const dx=x-rect.x-rect.width/2,dy=y-rect.y-rect.height/2;
      const logo=mark.svg.cloneNode(true);
      logo.setAttribute('aria-hidden','true');
      Object.assign(logo.style,{position:'fixed',zIndex:120,left:rect.x+'px',top:rect.y+'px',width:rect.width+'px'});
      document.body.append(logo);
      button.style.opacity='0';
      // Keep the initials legible where the flight crosses the hero lettering.
      flight=logo.animate([
        {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+','+scale*1.55+')',color:'#ffe8cf',mixBlendMode:'normal'},
        {transform:'translate('+dx*.83+'px,'+dy*.59+'px) scale('+Math.max(1.1,scale*.61)+')',color:'#fff7ed',mixBlendMode:'difference',offset:.39},
        {transform:'none',color:getComputedStyle(button).color,mixBlendMode:'normal'}
      ],{duration:640,easing:'cubic-bezier(.4,0,.09,1)',fill:'both'});
    };
  }
  watch('studio','enter','ready');
  window.nrLiftMark=watch('site','backRoom','open');
  new MutationObserver(()=>window.dispatchEvent(new Event('nrLogoReplay'))).observe(document.documentElement,{attributes:true,attributeFilter:['data-mark']});
})();
