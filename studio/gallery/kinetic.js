// Same again. The entry toss always starts with the same seed and fixed time step.
(() => {
  'use strict';
  const width=320, tau=Math.PI*2, dt=1/90;
  const ink='#100f0e', cream='#fffef8', rust='#f05e28';
  const pips=[[],[[0,0]],[[1,-1],[-1,1]],[[1,-1],[0,0],[-1,1]],
    [[-1,-1],[1,-1],[1,1],[-1,1]]];
  pips.push([...pips[4],[0,0]],[...pips[4],[-1,0],[1,0]]);

  function polygon(x,y,r,n,angle=0){
    const points=Array.from({length:n},(_,i)=>{
      const t=(i+.5)*tau/n;
      return {u:r*Math.cos(t),v:r*Math.sin(t)};
    });
    const massInv=400/(r*r);
    return {points,x,y,r,n,angle,vx:0,vy:0,omega:0,massInv,inertiaInv:massInv/(.45*r*r)};
  }
  function place(b){
    const c=Math.cos(b.angle),s=Math.sin(b.angle),pts=b.points;
    for(const v of pts){
      v.x=b.x+v.u*c-v.v*s;
      v.y=b.y+v.u*s+v.v*c;
    }
    for(let i=0;i<pts.length;i++){
      const a=pts[i],d=pts[(i+1)%pts.length],x=d.x-a.x,y=d.y-a.y;
      a.len=Math.hypot(x,y);
      a.nx=y/a.len;a.ny=-x/a.len;
    }
  }
  // Find the face separating two convex bodies, or the one that penetrates least.
  function axis(a,b,pair){
    for(const face of a.points){
      let min=Infinity;
      for(const v of b.points)min=Math.min(min,(v.x-face.x)*face.nx+(v.y-face.y)*face.ny);
      if(min>=0)return false;
      if(min>pair.sep){pair.sep=min;pair.a=a;pair.b=b;pair.face=face}
    }
    return true;
  }
  function contact(list,a,b,x,y,nx,ny,depth){
    const ax=x-a.x,ay=y-a.y,bx=x-b.x,by=y-b.y;
    const an=ax*ny-ay*nx,bn=bx*ny-by*nx,at=ax*nx+ay*ny,bt=bx*nx+by*ny;
    const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+bn*b.omega-an*a.omega;
    const effective=(u,v)=>1/(a.massInv+b.massInv+u*u*a.inertiaInv+v*v*b.inertiaInv);
    const target=Math.max(0, (depth-.22)*.22/dt, speed < -86 ? -speed*.41 : 0);
    list.push({a,b,nx,ny,an,bn,at,bt,target,normal:effective(an,bn),tangent:effective(at,bt),push:0,drag:0});
  }
  function collide(list,left,right){
    const dx=right.x-left.x,dy=right.y-left.y,r=right.r+left.r;
    if(dx*dx+dy*dy>r*r)return;
    const pair={sep:-Infinity};
    if(!axis(left,right,pair)||!axis(right,left,pair))return;
    // Clip the incident edge to the reference edge before applying angular impulses.
    const {a,b,face:f}=pair,{nx,ny}=f;
    let low=Infinity,k=0;
    for(let j=0;j<b.points.length;j++){
      const p=b.points[j],dot=p.nx*nx+p.ny*ny;
      if(dot<low){low=dot;k=j}
    }
    const p=b.points[k],q=b.points[(k+1)%b.points.length];
    const u=(p.y-f.y)*nx-(p.x-f.x)*ny,du=(q.y-p.y)*nx-(q.x-p.x)*ny;
    const t0=-u/du,t1=(f.len-u)/du;
    const start=Math.max(0,Math.min(t0,t1)),end=Math.min(1,Math.max(t0,t1));
    if(start>end)return;
    for(const t of [start,end]){
      const x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;
      const depth=(f.x-x)*nx+(f.y-y)*ny;
      if(depth>0)contact(list,a,b,x,y,nx,ny,depth);
    }
  }
  function solve(c){
    const {a,b,an,bn,at,bt,nx,ny}=c;
    const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+bn*b.omega-an*a.omega;
    const slip=(a.vx-b.vx)*ny+(b.vy-a.vy)*nx+bt*b.omega-at*a.omega;
    const push=Math.max(0,c.push+(c.target-speed)*c.normal);
    const drag=Math.max(-push*.45,Math.min(push*.45,c.drag-slip*c.tangent));
    const n=push-c.push,t=drag-c.drag;
    const ix=n*nx-t*ny,iy=n*ny+t*nx;
    a.vx-=a.massInv*ix;a.vy-=a.massInv*iy;
    b.vx+=b.massInv*ix;b.vy+=b.massInv*iy;
    a.omega-=(an*n+at*t)*a.inertiaInv;
    b.omega+=(bn*n+bt*t)*b.inertiaInv;
    c.push=push;c.drag=drag;
  }
  function draw(ctx,b){
    ctx.save();
    ctx.translate(b.x,b.y);
    const path=new Path2D();
    if(b.n===14)path.arc(0,0,b.r,0,tau);
    else {
      b.points.forEach((v,i)=>i?path.lineTo(v.x-b.x,v.y-b.y):path.moveTo(v.x-b.x,v.y-b.y));
      path.closePath();
    }
    ctx.fillStyle=ink;
    ctx.save();
    ctx.translate(3.7,4.6);ctx.fill(path);ctx.stroke(path);
    ctx.restore();
    ctx.fillStyle=b.orange?rust:cream;ctx.fill(path);ctx.stroke(path);
    if(b.dots){
      ctx.rotate(b.angle);
      ctx.fillStyle=ink;
      for(const [x,y] of pips[b.dots]){
        ctx.beginPath();
        ctx.arc(x*b.r*.38,y*b.r*.38,b.r*.111,0,tau);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  window.nrKinetic=(host,{detail=false,reduced=false}={})=>{
    const print=document.createElement('span'),canvas=document.createElement('canvas');
    print.className='nrKineticPrint '+(detail?'live':'kineticIdle');
    canvas.setAttribute('aria-hidden','true');
    print.append(canvas);host.append(print);
    const ctx=canvas.getContext('2d');
    const fixed={massInv:0,inertiaInv:0,vx:0,vy:0,omega:0,x:0,y:0};
    let height,bodies=[],active=false,destroyed=false,gravity=1,handle=0,age=0,remainder=0,start=0;
    let seed;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    function compose(){
      seed=768198;
      bodies=[];
      const side=width/7,rows=Math.max(3,Math.round(height/side*.67));
      const types=[14,5,4,6,3,4,14,5,4,14,6,4,3];
      for(let j=0;j<rows;j++){
        const upper=j<Math.floor(rows*.44);
        const drift=(j===Math.floor(rows*.44))||j===Math.floor(rows*.44)-1;
        for(let i=0;i<7;i++){
          const x=(i+.5)*side+(random()-.5)*29;
          let y=(upper?side*(j+.47)*.85:height-side*(rows-j-.47)*.85)+(random()-.5)*29;
          if(drift)y+=(upper?1:-1)*random()**3*height*.21;
          const n=types[(Math.floor(random()*types.length)+i+j)%types.length];
          const r=(17+random()*5)*(n===4?1.18:n===3?1.22:1);
          const b=polygon(x,y,r,n,random()*tau);
          b.vx=(random()-.5)*128;b.vy=random()*115;b.omega=(random()-.5)*7;
          if(n===4&&(i+j)%3)b.dots=1+Math.floor(random()*6);
          if(j===rows-2&&i===2)b.orange=true;
          bodies.push(b);
        }
      }
      // Relax the densely packed still before the first frame.
      for(const b of bodies)place(b);
      for(let j=0;j<9;j++)tick(0);
      for(const b of bodies){b.vx*=.5;b.omega*=.3;b.vy*=.3}
    }
    function tick(force=gravity){
      const hits=[];
      for(let i=0;i<bodies.length;i++){
        const b=bodies[i];
        b.vy+=force*1090*dt;b.omega*=.993;
        for(let j=0;j<i;j++)collide(hits,b,bodies[j]);
        for(const v of b.points){
          if(v.x<0)contact(hits,b,fixed,v.x,v.y,-1,0,-v.x);
          if(v.x>width)contact(hits,b,fixed,v.x,v.y,1,0,v.x-width);
          if(v.y<0)contact(hits,b,fixed,v.x,v.y,0,-1,-v.y);
          if(v.y>height)contact(hits,b,fixed,v.x,v.y,0,1,v.y-height);
        }
      }
      for(let k=0;k<8;k++)for(const hit of hits)solve(hit);
      let speed=0;
      for(const b of bodies){
        b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.omega*dt;
        place(b);
        speed+=Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.omega)*b.r;
      }
      return speed/bodies.length;
    }
    function paint(){
      ctx.clearRect(0,0,width,height);
      ctx.lineWidth=1.1;ctx.lineJoin='round';ctx.strokeStyle=ink;
      for(const b of bodies)draw(ctx,b);
    }
    function frame(now){
      const elapsed=start?Math.min(.05,(now-start)*.001):dt;
      start=now;remainder+=elapsed;
      let speed=Infinity;
      while(remainder>=dt){speed=tick();age+=dt;remainder-=dt}
      if(speed!==Infinity)paint();
      handle=age>5||(age>1.5&&speed<3.5)?0:requestAnimationFrame(frame);
    }
    function stop(){cancelAnimationFrame(handle);handle=0}
    function wake(){
      if(!active||!height||destroyed||reduced)return;
      stop();start=age=remainder=0;
      handle=requestAnimationFrame(frame);
    }
    function size(){
      const w=print.clientWidth,h=print.clientHeight;
      if(!w||!h||destroyed)return;
      const ratio=Math.min(3,window.devicePixelRatio||1);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      ctx.setTransform(canvas.width/width,0,0,canvas.width/width,0,0);
      const value=width*h/w;
      if(!height||Math.abs(value-height)>4){
        height=value;compose();wake();
      }
      paint();
    }
    if(detail){
      const toggle=document.createElement('button');
      toggle.type='button';toggle.title='Reverse gravity';
      toggle.setAttribute('aria-label','Reverse gravity');
      toggle.setAttribute('aria-pressed','false');
      toggle.append(document.createElement('span'));
      print.append(toggle);
      toggle.onclick=()=>{
        gravity*=-1;
        toggle.setAttribute('aria-pressed',String(gravity<0));
        for(const b of bodies){
          if(reduced){b.y=height-b.y;b.angle=-b.angle;place(b)}
          else{b.vx+=(random()-.5)*140;b.vy=gravity*95;b.omega=(random()-.5)*9}
        }
        if(reduced)paint();else wake();
      };
      canvas.onclick=e=>{
        if(reduced)return;
        const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)*width/box.width,y=(e.clientY-box.top)*height/box.height;
        for(const b of bodies){
          const dx=b.x-x,dy=b.y-y;
          const strength=Math.max(0,1-Math.hypot(dx,dy)/190);
          b.vx+=dx*strength*5;b.vy-=gravity*strength*640;b.omega+=(random()-.5)*22*strength;
        }
        wake();
      };
    }
    const observer=new ResizeObserver(size);
    observer.observe(print);size();
    return {
      setActive(enabled){
        if(destroyed||active===enabled)return;
        active=enabled;
        if(!active)stop();
        else {
          if(!detail&&height&&!reduced)compose();
          wake();
        }
      },
      destroy(){
        destroyed=true;stop();observer.disconnect();print.remove();bodies=[];
      }
    };
  };
})();
