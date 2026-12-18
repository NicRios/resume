// One decoder per screen. Each edit includes the motion behind the foreground shot.
;(()=>{
'use strict';
if(document.documentElement.dataset.reel!=='film')return;
const area=document.getElementById('reel'),page=document.getElementById('page'),site=document.getElementById('site');
const audio=document.getElementById('sound'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const tall=matchMedia('(max-aspect-ratio: 4/5)'),wide=matchMedia('(min-aspect-ratio: 4/3)');
const duration=12.5;
area.classList.add('montage');
area.innerHTML=`
 <div class="stack-cut">
  <div class="film-player">
   <video muted loop playsinline preload="none" disablepictureinpicture controlslist="nofullscreen"
     aria-label="Project reel with Night ride, Side B, the Electron task board, Talkdesk Callbar and Microsoft Teams, Working Standard, Small adapters, Gostly, Clearbit form enrichment and Kubernetes requests"></video>
  </div>
  <div class="cut-deck">
   <button type="button" class="pause-cut" aria-label="Pause video"><span aria-hidden="true">Ⅱ</span></button>
   <label class="cut-time"><input type="range" value="0" min="0" max="${duration*100}" aria-label="Seek through reel" step="1"></label>
   <span class="clock-cut" aria-hidden="true">0:00</span>
   <button type="button" class="cut-sound" data-sound aria-pressed="false">Sound off</button>
  </div>
 </div>`;
const $=s=>area.querySelector(s);
const stack=$('.stack-cut'),video=$('video'),play=$('.pause-cut'),sound=$('.cut-sound');
const seek=$('.cut-time input'),clock=$('.clock-cut');
const when=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
let playing=!reduce.matches,onscreen=false,scrubbing=false,source='',pendingTime=null;
const format=()=>'studio/film/'+(tall.matches?'vertical':wide.matches?'landscape':'square');
video.poster=format()+'.jpg';
function load(preload='auto'){
 const next=format();
 video.preload=preload;
 if(next===source&&!video.error)return;
 // Some players reset currentTime when the new orientation's metadata arrives.
 pendingTime=pendingTime??video.currentTime;
 source=next;
 video.muted=true;
 video.src=next+'.mp4?v=enrich1';
}
video.addEventListener('loadedmetadata',()=>{
 if(pendingTime>0)video.currentTime=pendingTime;
 pendingTime=null
});
function time(){
 const t=pendingTime??video.currentTime;
 clock.textContent=when(t);
 if(!scrubbing)seek.value=Math.round(t*100);
 seek.style.setProperty('--progress',t/duration*100+'%');
 seek.setAttribute('aria-valuetext',when(t)+' of 0:'+duration)
}
function state(){
 stack.classList.toggle('paused',!playing);
 play.firstElementChild.textContent=playing?'Ⅱ':'▶';
 play.setAttribute('aria-label',playing?'Pause video':'Play video');
 sound.setAttribute('aria-pressed',String(!audio.paused));
 sound.textContent=audio.paused?'Sound off':'Sound on'
}
function sync(){
 const visible=onscreen&&!site.hidden&&!site.inert&&!document.hidden&&!document.querySelector('dialog[open]');
 if(!visible||!playing||scrubbing){video.pause();state();return}
 load();
 video.play().catch(err=>{if(err.name!=='AbortError'){playing=false;state()}});
 state()
}
// Preload while approaching. Start only when the film fills most of the viewport.
// Keep it running on small reversals, then pause when it is almost off screen.
const preload=new IntersectionObserver(entries=>{
 if(!entries.some(entry=>entry.isIntersecting))return;
 preload.disconnect();
 if(!reduce.matches&&!source)load('metadata')
},{root:page,rootMargin:'60% 0px'});
preload.observe(area);
const startAt=.7, stopBelow=.25;
new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.intersectionRatio>=startAt)onscreen=true;
  else if(entry.intersectionRatio<stopBelow)onscreen=false;
 }
 sync()
},{root:page,threshold:[stopBelow,startAt]}).observe(area);
function resize(){
 video.poster=format()+'.jpg';
 if(source){load();sync()}
}
tall.addEventListener('change',resize);
wide.addEventListener('change',resize);
let hideTimer;
function reveal(){
 clearTimeout(hideTimer);
 stack.classList.add('show-controls');
 hideTimer=setTimeout(()=>stack.classList.remove('show-controls'),1900)
}
stack.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')reveal()});
stack.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')reveal()});
stack.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse')stack.classList.remove('show-controls')
});
function togglePlayback(){
 playing=!playing;
 sync();
 if(!playing)time()
}
play.onclick=togglePlayback;
sound.onclick=()=>{if(audio.paused)audio.currentTime=video.currentTime};
audio.addEventListener('play',state);
audio.addEventListener('pause',state);
seek.onpointerdown=e=>{
 if(!e.isPrimary)return;
 seek.setPointerCapture(e.pointerId);
 scrubbing=true;sync()
};
seek.oninput=()=>{
 load();
 const at=Number(seek.value)/100;
 if(video.readyState)video.currentTime=at;
 else pendingTime=at;
 time()
};
function release(){if(scrubbing){scrubbing=false;sync()}}
seek.onchange=release;seek.onpointercancel=release;seek.onpointerup=release;seek.onblur=release;
video.addEventListener('timeupdate',time);
video.addEventListener('loadeddata',time);
video.addEventListener('seeked',time);
video.addEventListener('error',()=>{playing=false;state();clock.textContent='Offline'});
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(site,{attributes:true,attributeFilter:['hidden','inert']});
for(const d of document.querySelectorAll('dialog'))new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']});
reduce.addEventListener('change',()=>{playing=!reduce.matches;sync()});
time();state();
})();
