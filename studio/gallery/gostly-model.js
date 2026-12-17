// The same five-layer drawing as the Gostly film. Let the viewer stop at the
// open pose, turn the stack and run the activity on each layer in any order.
import { C, PARTS, CUTS, LAYOUTS, ACTS, TRACE, film, partAt, blink, watch } from './gostly-engine.js';

const captions = [
  'Gostly runs on your own machines, next to your application.',
  'Point the release you want to test at Gostly.',
  'Gostly learns an HTTP service from its traffic, then answers in its place.',
  'An order goes from pending to paid to shipped. Reset it to pending in one step.',
  'Delay a response or return an error and watch what your build does next.'
];
// Let the poster follow the transaction even when the canvas is off screen.
// The operator can still turn the model and inspect each layer independently.
const paymentLayers = {
  ready:     [2,'Waiting for payment'],
  sending:   [1,'Payment requested'],
  committed: [3,'1 charge committed','ok'],
  lost:      [4,'Confirmation lost','warn'],
  confirmed: [1,'Confirmation delivered','ok'],
  retrying:  [1,'Retry with the same key'],
  matched:   [2,'Key already used'],
  done:      [3,'2 attempts · 1 charge','ok']
};
const paymentCaptions = [
  'The checkout and its simulated payment service run together in a test environment.',
  'The checkout reuses one payment key when it retries an order.',
  'Gostly stands in for the payment service. It can recognize a repeated charge.',
  'The order stays paid even if the first confirmation never arrives.',
  'Here the fault interrupts the trip back to checkout, after the payment is saved.'
];
const cut = {...CUTS.long, labels:false};
const shape = LAYOUTS.square;
const layout = {...shape, open:{...shape.open, x:shape.rest.x}, hover:{...shape.hover, x:shape.rest.x}};
const lifted = cut.open + cut.openFor + .02;

export function mount(host) {
  host.innerHTML = `
    <div class="ghostTools">
      <span>Drag to rotate</span>
      <button type="button" class="ghostToggle" aria-expanded="true">Reassemble</button>
    </div>
    <canvas tabindex="0" role="img" aria-label="Gostly test environment. Left and right turn the stack. Up and down select a layer."></canvas>
    <div class="ghostControls">
      <button type="button" aria-label="Previous layer">←</button>
      <div aria-live="polite" aria-atomic="true"><strong></strong><p></p></div>
      <button type="button" aria-label="Next layer">→</button>
      <samp aria-hidden="true"></samp>
    </div>`;
  const canvas=host.querySelector('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('Canvas unavailable');
  // Hit tests use the original 1000-unit drawing space, never the scaled display transform.
  const hitContext=document.createElement('canvas').getContext('2d');
  const toggle=host.querySelector('.ghostToggle');
  const [prev,next]=host.querySelectorAll('.ghostControls button');
  const title=host.querySelector('strong'), copy=host.querySelector('p'), trace=host.querySelector('samp');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>motion.matches || document.documentElement.classList.contains('no-motion');
  let pose='opening', selected=2, turn=0, drag=null, elapsed=0, clock=0, since=0;
  let seen=false, frame=0, last=0, size=0, x=0, y=0;
  const poster=host.parentElement;
  let payment;
  function followPayment(){
    payment=paymentLayers[poster.dataset.payment];
    if(payment)select(payment[0]);
  }

  function select(i) {
    selected=(i+PARTS.length)%PARTS.length;
    const label=PARTS[selected].label;
    title.textContent=label[0].toUpperCase()+label.slice(1);
    copy.textContent=(payment?paymentCaptions:captions)[selected];
    since=clock;
    wake();
  }
  function setPose(nextPose) {
    pose=nextPose;
    elapsed=0;
    drag=null;
    host.dataset.pose=pose;
    const open=pose==='open';
    const opening=pose==='opening';
    toggle.disabled=opening||pose==='closing';
    toggle.textContent=open||opening?'Reassemble':'Take it apart';
    toggle.setAttribute('aria-expanded',String(open||opening));
    prev.disabled=next.disabled=!open;
    canvas.tabIndex=open?0:-1;
    if(!open)turn=0;
    if(open)select(selected);
    wake();
  }
  toggle.onclick=()=>setPose(pose==='open'?'closing':'opening');
  prev.onclick=()=>select(selected-1);
  next.onclick=()=>select(selected+1);
  canvas.onkeydown=e=>{
    if(pose!=='open')return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn+=e.key==='ArrowLeft'?-15:15;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')select(selected+(e.key==='ArrowUp'?1:-1));
    else return;
    e.preventDefault();
    wake();
  };
  function hit(e) {
    const u=(e.offsetX*canvas.width/canvas.clientWidth-x)*1000/size;
    const v=(e.offsetY*canvas.height/canvas.clientHeight-y)*1000/size;
    const i=partAt(layout,u,v,45+turn,hitContext);
    if(i>=0 && i!==selected)select(i);
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||pose!=='open')return;
    drag={id:e.pointerId,x:e.clientX,start:turn};
    canvas.setPointerCapture(drag.id);
  };
  canvas.onpointermove=e=>{
    if(pose!=='open')return;
    if(drag && drag.id===e.pointerId){
      turn=drag.start+(e.clientX-drag.x)*.5;
      wake();
    }else if(!drag && e.pointerType==='mouse')hit(e);
  };
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(Math.abs(e.clientX-drag.x)<5)hit(e);
    drag=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};

  function resize(){
    const dpi=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(canvas.clientWidth*dpi);
    canvas.height=Math.round(canvas.clientHeight*dpi);
    size=Math.min(canvas.height,canvas.width/.94);
    x=(canvas.width-size)/2;
    y=(canvas.height-size)/2;
    wake();
  }
  function wake(){
    if(!frame && seen && !document.hidden && size)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    const freeze=still();
    const dt=last?Math.min(.05,(now-last)/1000):0;
    last=now;
    elapsed+=dt;
    if(!freeze)clock+=dt;
    if(pose==='opening'&&(freeze||elapsed>=lifted))setPose('open');
    if(pose==='closing'&&(freeze||elapsed>=cut.dur-cut.close))setPose('closed');
    const open=pose==='open';
    const t=open?lifted:pose==='closed'?0:pose==='opening'?elapsed:cut.close+elapsed;
    const id=PARTS[selected].id;
    // The standalone animation also ships the order and retries a catalog
    // error. Hold the checkout at its observed step instead of looping those.
    let local=freeze?ACTS[id].dur:(clock-since)%ACTS[id].loop;
    if(payment && id!=='infra'){
      const paid=!['ready','sending'].includes(poster.dataset.payment);
      local=id==='state' && paid ? .68 : id==='stand' && paid ? .54 : 0;
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle=C.stage;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(size/1000,0,0,size/1000,x,y);
    film(ctx,layout,t,cut,{
      hot:open?selected:-1, heat:open?(freeze?1:Math.min(1,(clock-since)*6)):0, local, clock, turn,
      look:watch(open?selected:-1),eyes:open&&!freeze?blink(clock%3.8,2.7):1
    });
    const [value='',tone='go']=open?(payment?payment.slice(1):TRACE[id](local)||[]):[];
    if(trace.textContent!==value){
      trace.textContent=value;
      trace.style.color=tone==='ok'?C.green:tone==='warn'?C.amber:'#a8b2ff';
    }
    if(!freeze && pose!=='closed')wake();
  }
  function sync(){
    last=0;
    if(!seen||document.hidden){
      cancelAnimationFrame(frame);
      frame=0;
    }else wake();
  }
  const view=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()});
  const box=new ResizeObserver(resize);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  view.observe(host);
  box.observe(canvas);
  poster.addEventListener('paymentchange',followPayment);
  followPayment();
  setPose(still()?'open':'opening');
  return ()=>{
    seen=false;
    sync();
    view.disconnect();
    box.disconnect();
    poster.removeEventListener('paymentchange',followPayment);
    motion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
  };
}
