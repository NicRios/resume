// The same WebGL render is printed inside the type and revealed between the letters.
;(() => {
'use strict';
const $ = s => document.querySelector(s);
const site=$('#site'), page=$('#page'), top=$('#top'), stage=$('.hero-stage');
const canvas=$('#machine'), headline=$('#mast'), base=$('.hero-base'), explore=$('.component-view');
const controls=$('.component-controls');
const caption=$('.hero-caption');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const T=typeof THREE==='undefined'?null:THREE;
if(!T||!window.nrAccelerator)return;

const legend=[
 ['Backplate','Supports the board and keeps it flat under the cooler.'],
 ['Circuit board','Routes power and data between the chip, memory and host.'],
 ['Processor','Runs the matrix operations behind training and inference.'],
 ['Heat sink','Spreads heat from the chip across a bank of thin metal fins.'],
 ['Fan','Pulls air through the fins to carry heat away.'],
 ['Shroud','Directs air through the cooler and protects the blades.']
];
// The buttons already carry this description for assistive technology.
const description=document.createElement('p');
description.className='hero-caption part-caption';
description.setAttribute('aria-hidden','true');
description.hidden=true;
const partName=document.createElement('span'),partDetail=document.createElement('small');
description.append(partName,partDetail);
explore.append(description);
const phrases=[...headline.children];
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t){
 const x=clamp((t-a)/(b-a));
 return x*x*(3-2*x)
}
let width=0,height=0,tall=false,visible=false,frame=0,then=0,clock=0,progress=0;
let renderer,target,rig,camera,model,scene,screen,uniforms,letters;
let selected=2,hot=-1,opened=false;
const state={x:.5,y:.5,lens:0,light:0,accent:[1,0,0],raised:[0,0,0,0,0,0]};
const pointer={x:.5,y:.5,inside:false};
const buttons=legend.map(([name,detail],i)=>{
 const btn=document.createElement('button');
 btn.type='button';
 btn.setAttribute('aria-label',name+'. '+detail);
 btn.addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse')focusPart(i,!description.hidden)
 });
 btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))focusPart(i,true)});
 btn.addEventListener('click',()=>focusPart(i,true));
 controls.append(btn);
 return btn
});
function focusPart(i,describe=false){
 selected=i;
 buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 if(describe){
  [partName.textContent,partDetail.textContent]=legend[i];
  caption.hidden=true;description.hidden=false
 }
 wake()
}
focusPart(selected);

// Reflections of the strip lights, independent of any remote environment files.
function studio(){
 const env=document.createElement('canvas');
 env.width=1024;env.height=512;
 const ctx=env.getContext('2d');
 const sky=ctx.createLinearGradient(0,0,0,512);
 for(const [at,c] of [[0,'#e6f1ff'],[.32,'#4e5763'],[.5,'#181316'],[.79,'#4e4744'],[1,'#080608']])sky.addColorStop(at,c);
 ctx.fillStyle=sky;ctx.fillRect(0,0,1024,512);
 for(const [x,y,w,h,c] of [[54,90,214,96,'#fff6e9'],[300,40,38,390,'#fff'],[398,70,82,342,'#08080a'],[570,103,230,58,'#fff'],[664,284,279,29,'#ffe6cd'],[870,90,60,248,'#d8edff'],[86,325,142,29,'#ff7148']]){
  ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
 }
 const reflection=new T.CanvasTexture(env);
 reflection.colorSpace=T.SRGBColorSpace;
 reflection.mapping=T.EquirectangularReflectionMapping;
 return reflection
}
const fragmentShader=`
uniform sampler2D world, type;
uniform vec2 pointer;
uniform vec3 accent;
uniform float phase, lens, light, aspect;
varying vec2 vUv;
void main(){
 vec2 p=vec2(vUv.x,1.-vUv.y);
 vec2 shape=vec2(aspect,1.);
 float d=distance(p*shape,pointer*shape);
 float open=smoothstep(.015,.43,phase);
 float radius=min(aspect*.20,.145)*lens;
 float aperture=1.-smoothstep(max(0.,radius-.008),radius+.006,d);
 // Cursor exposes the actual surface. Scrolling opens the rest of the mask.
 float field=(1.-smoothstep(-.23,.23,distance(p*shape,vec2(.5,.47)*shape)-
   mix(-.25,length(shape)*.5+.28,open)));
 vec2 textUV=(vUv-.5)/(1.+open*.33)+.5;
 // Let the edges of the type refract slightly at the inspection lens.
 float rim=1.-smoothstep(.0,.073,abs(d-radius));
 textUV-=(vUv-vec2(pointer.x,1.-pointer.y))*.075*rim*lens*(1.-open);
 vec4 glyph=texture2D(type,textUV);
 float row=dot(accent,glyph.rgb);
 float mask=glyph.a*(1.-smoothstep(.21,.42,phase));
 vec4 part=texture2D(world,vUv);
 vec3 metal=pow(max(part.rgb,vec3(0.)),vec3(.47));
 vec3 paper=mix(vec3(.014,.014,.012),vec3(.956,.952,.922),light);
 vec3 ink=mix(vec3(1.,.986,.945),vec3(.043,.039,.034),light);
 // A warm ink floor keeps shadows in the type legible across a moving rotor.
 vec3 shadow=mix(vec3(.33,.31,.285),vec3(.26,.24,.22),light);
 vec3 foil=mix(shadow,shadow+metal*(1.-shadow),part.a);
 foil.gb-=max(0.,metal.r-metal.b)*.23;
 foil=mix(foil,metal*.65,light);
 vec3 printColor=mix(foil,ink,.1+row*.85);
 vec3 color=mix(paper,printColor,mask);
 float reveal=max(field,aperture*lens*(1.-open));
 color=mix(color,mix(paper,metal,part.a),reveal);
 float ring=(1.-smoothstep(.0004,.0017,abs(d-radius)))*lens*(1.-open);
 color=mix(color,mix(vec3(1.,.99,.91),vec3(.13,.12,.11),light),.85*ring);
 gl_FragColor=vec4(color,1.);
}`;
function init(){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return false;
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false});
 renderer.autoClear=true;
 renderer.setClearColor(0x000000,0);
 scene=new T.Scene();
 scene.environment=studio();
 scene.environmentIntensity=1.25;
 const key=(color,power,x,y,z)=>{
  const lamp=new T.DirectionalLight(color,power);
  lamp.position.set(x,y,z);scene.add(lamp)
 };
 key(0xfff2dc,2.75,-3,5,5);
 key(0xadddff,2.2,4,2,-2);
 key(0xff5531,1.25,1,-4,1);
 scene.add(new T.AmbientLight(0xffffff,.46));
 camera=new T.OrthographicCamera(-1,1,1,-1,.1,60);
 camera.position.z=16;
 rig=new T.Group();
 model=window.nrAccelerator(T);
 for(const part of model.parts){
  part.userData.rest=part.position.clone();
  rig.add(part)
 }
 scene.add(rig);
 target=new T.WebGLRenderTarget(1,1,{samples:matchMedia('(pointer:fine)').matches?2:0});
 letters=new T.CanvasTexture(document.createElement('canvas'));
 letters.generateMipmaps=false;
 letters.minFilter=T.LinearFilter;
 uniforms={
  world:{value:target.texture},type:{value:letters},pointer:{value:new T.Vector2(.5,.5)},
  phase:{value:0},light:{value:0},aspect:{value:1},lens:{value:0},accent:{value:new T.Vector3(1,0,0)}
 };
 screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,fragmentShader,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
 }));
 screen.frustumCulled=false;
 return true
}

// CSS owns the wrapping, alignment and spacing. Print those same word groups
// into the three mask channels so the fallback and WebGL heading match.
let rows=[];
function print(){
 const sheet=letters.image;
 if(sheet.width!==canvas.width||sheet.height!==canvas.height)letters.dispose();
 sheet.width=canvas.width;sheet.height=canvas.height;
 const g=sheet.getContext('2d'), bounds=stage.getBoundingClientRect();
 const style=getComputedStyle(headline);
 const em=parseFloat(style.fontSize);
 g.font=style.fontWeight+' '+em+'px '+style.fontFamily;
 g.fontKerning='none';
 g.scale(sheet.width/bounds.width,sheet.height/bounds.height);
 const metrics=g.measureText('H');
 const baseline=(metrics.fontBoundingBoxAscent-metrics.fontBoundingBoxDescent)/2;
 rows=[];
 phrases.forEach((phrase,line)=>{
  g.fillStyle=['#f00','#0f0','#00f'][line];
  for(const group of phrase.children){
   const rect=group.getBoundingClientRect();
   const y=rect.top-bounds.top+rect.height/2;
   const center=y/bounds.height;
   if(rows.at(-1)?.y!==center)rows.push({line,y:center});
   g.fillText(group.textContent.toUpperCase(),rect.left-bounds.left,y+baseline)
  }
 });
 letters.needsUpdate=true
}
function layout(){
 width=stage.clientWidth;height=stage.clientHeight/(reduced.matches?2:1);
 if(!height||!width||!renderer)return;
 const a=width/height;
 tall=a<.8;
 const dpr=Math.min(2,devicePixelRatio,2450/Math.max(width,height));
 renderer.setSize(Math.round(width*dpr),Math.round(height*dpr),false);
 const scale=Math.min(dpr,1650/Math.max(width,height));
 target.setSize(Math.round(width*scale),Math.round(height*scale));
 camera.left=-a;camera.right=a;camera.updateProjectionMatrix();
 uniforms.aspect.value=a;
 print();
 // Align each physical part and its hit area using the same layout.
 const spread=tall?Math.min(height*.107,width*.26):Math.min(width*.146,height*.274);
 buttons.forEach((button,i)=>{
  const j=i-2.5;
  const x=width*.5+(tall?0:j*spread);
  const y=height*(tall?.46:.50)+(tall?j*spread:0);
  button.style.left=x+'px';
  button.style.top=y+'px';
  button.style.width=(tall?width*.88:spread)+'px';
  button.style.height=(tall?spread:Math.min(height*.675,width*.642))+'px';
 });
 sync()
}
function sync(){
 if(!width||!height)return;
 const scroll=page.scrollTop-top.offsetTop;
 visible=scroll<top.offsetHeight&&scroll+height>0&&!site.hidden;
 progress=reduced.matches?1:clamp(scroll/Math.max(1,top.offsetHeight-height)/.91);
 // Bring the sentence in as the parts separate, before their hit areas align.
 const opacity=ease(.62,.80,progress);
 explore.hidden=opacity===0;
 explore.style.opacity=String(opacity);
 const active=progress>.81;
 controls.hidden=!active;
 if(active!==opened){
  opened=active;
  if(!active){
   hot=-1;
   caption.hidden=false;description.hidden=true
  }
 }
 if(reduced.matches){
  base.style.opacity='1';base.inert=false
 }else{
  base.style.opacity=1-ease(.04,.28,progress);
  base.inert=progress>.22
 }
 wake()
}

function positionParts(dt,moving){
 const p=progress;
 const expand=ease(.29,.955,p);
 const pull=ease(.03,.52,p);
 const focus=opened?(selected+.5)/6:.5;
 const dx=moving?(state.x-.5)*(opened?.43:state.lens):0;
 const dy=moving?(state.y-.5)*(opened?.43:state.lens):0;
 const a=width/height;
 // All sizes are expressed in fractions of the orthographic camera's height.
 const spacing=tall?Math.min(.107,a*.26):Math.min(.146*a,.274);
 const assembled=Math.max(.45,Math.min(a*.595,.99));
 const midSize=tall?Math.min(.37*a,.31):Math.min(.348,.34*a);
 const finalSize=tall?Math.min(.271*a,.119):Math.min(.121*a,.201);
 const size=mix(mix(assembled,midSize,pull),finalSize,expand);
 const tiltX=mix(.22,tall?1.115:-.135,pull)-dy*.31;
 const tiltY=mix(-.24,tall?.09:1.073,pull)+dx*.41;
 const tiltZ=mix(-.32,tall?-.12:.18,pull)+Math.sin(clock*.34)*.042;
 rig.position.set(dx*(1-pull)*.35,mix(.02,tall?.08:.062,pull),0);
 for(const [i,part] of model.parts.entries()){
  const j=i-2.5;
  const u=ease(.29+(5-i)*.022,.88+(5-i)*.017,p);
  const emphasis=opened&&i===selected?1:0;
  const lifted=state.raised[i]=mix(state.raised[i],emphasis,moving?1-Math.exp(-dt/95):1);
  const offset=j*spacing*2*u;
  const drift=(i/5-focus)*expand*.028;
  part.scale.setScalar(size*(1+lifted*.105));
  part.rotation.set(tiltX-lifted*(tall?.25:.08),tiltY-lifted*(tall?.06:.25),
    tiltZ+(i-2.5)*(1-expand)*expand*.41,'YXZ');
  part.position.copy(part.userData.rest).multiplyScalar(size*(1-.82*expand)).applyEuler(part.rotation);
  part.position.x+=(tall?offset*.105:offset)+(tall?-lifted*.05:drift);
  part.position.y+=(tall?-offset:offset*.16)+(tall?-drift:lifted*.077);
  part.position.z+=j*size*.56*expand+lifted*size*.39;
 }
 model.update(clock,expand)
}
function wake(){
 if(renderer&&!frame&&visible&&!document.hidden&&!site.inert&&!document.querySelector('dialog[open]')){
  frame=requestAnimationFrame(draw)
 }
}
function draw(now){
 frame=0;
 if(!visible||document.hidden||site.inert||!height||!width||document.querySelector('dialog[open]'))return;
 const dt=then?Math.min(70,Math.max(0,now-then)):16;
 then=now;
 const moving=!reduced.matches;
 if(moving)clock+=dt*.001;
 const spring=moving?1-Math.exp(-dt/95):1;
 state.x=mix(state.x,pointer.x,spring);
 state.y=mix(state.y,pointer.y,spring);
 state.lens=mix(state.lens,Number(moving&&pointer.inside),spring);
 state.light=mix(state.light,Number(site.classList.contains('light')),spring);
 const active=hot>=0?hot:0;
 state.accent=state.accent.map((old,i)=>mix(old,i===active?1:0,spring*.85));
 uniforms.accent.value.fromArray(state.accent);
 uniforms.phase.value=progress;
 uniforms.pointer.value.set(state.x,state.y);
 uniforms.lens.value=state.lens;
 uniforms.light.value=state.light;
 positionParts(dt,moving);
 renderer.setRenderTarget(target);
 renderer.render(scene,camera);
 renderer.setRenderTarget(null);
 renderer.render(screen,camera);
 if(!top.classList.contains("printed"))top.classList.add("printed");
 if(moving)wake()
}
function aim(e){
 if(!e.isPrimary||reduced.matches)return;
 const bounds=stage.getBoundingClientRect();
 pointer.x=clamp((e.clientX-bounds.left)/width);
 pointer.y=clamp((e.clientY-bounds.top)/height);
 pointer.inside=pointer.y>Math.min(.115,rows[0]?.y-.055)&&pointer.y<.86&&progress<.5;
 const row=rows.reduce((best,next)=>Math.abs(next.y-pointer.y)<Math.abs(best.y-pointer.y)?next:best,rows[0]);
 hot=pointer.inside&&row?row.line:-1
}
function reset(){pointer.inside=false;hot=-1}
stage.addEventListener('pointermove',aim);
stage.addEventListener('pointerdown',aim);
stage.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')reset()});
stage.addEventListener('pointerleave',reset);
stage.addEventListener('pointercancel',reset);
window.addEventListener('blur',reset);
window.addEventListener('nrFrame',sync);
document.addEventListener('visibilitychange',wake);
for(const d of document.querySelectorAll('dialog'))new MutationObserver(wake).observe(d,{attributes:true,attributeFilter:['open']});
new MutationObserver(sync).observe(site,{attributes:true,attributeFilter:['hidden','class','inert']});
const resize=new ResizeObserver(layout);
resize.observe(stage);
reduced.addEventListener('change',layout);
function mount(){
 if(renderer||!window.nrAccelerator)return;
 try{
  if(!init()){top.classList.remove('has-machine');return}
  top.classList.add('has-machine');
  layout();
  document.fonts.load('400 72px Boldonse').then(layout)
 }catch(error){
  console.error('Accelerator preview unavailable',error);
  top.classList.remove('has-machine');
  renderer?.dispose();renderer=null
 }
}
// Reserve the same scroll space before resolving deep links from the room.
top.classList.add('has-machine');
const observer=new IntersectionObserver(entries=>{
 if(!entries[0].isIntersecting)return;
 observer.disconnect();mount()
},{root:page,rootMargin:'180px'});
observer.observe(top);
})();
