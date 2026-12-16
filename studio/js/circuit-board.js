// About — the traces, socket, processor package and heat spreader are separate parts.
window.nrCircuitBoard=function(K){
 const {T,scene,group,mat,box,cyl,mesh,merge}=K;
 const object=group(scene),base=group(object),board=group(base),chip=group(base),lid=group(base);
 const green=mat(0x00634c,.45,.22),dark=mat(0x002f2a,.56,.16);
 const gold=mat(0xffb749,.29,.69),tin=mat(0xd5d1c8,.25,.78),ink=mat(0x111318,.49,.28);
 const graphite=mat(0x26282f,.33,.62),cream=mat(0xede9ce,.46,.23),copper=mat(0xb95122,.36,.72);
 // Component specifications below are in millimetres.
 const part=(p,m,x,y,z,w,h,d,r=0)=>box(p,m,w/1000,h/1000,d/1000,x/1000,y/1000,z/1000,r/1000);
 function disc(p,m,x,y,z,r,d){
  const a=cyl(p,m,r/1000,r/1000,d/1000,x/1000,y/1000,z/1000,24);
  a.rotation.x=Math.PI/2;return a
 }
 const outline=new T.Shape();
 const profile=[[-198,-129],[-181,-146],[-154,-146],[-154,-177],[-123,-177],[-123,-157],[-113,-157],[-113,-177],[150,-177],[150,-146],[181,-146],[198,-129],[198,128],[177,149],[-177,149],[-198,128]];
 profile.forEach(([x,y],i)=>outline[i?'lineTo':'moveTo'](x/1000,y/1000));outline.closePath();
 for(const x of [-174,174])for(const y of [-122,125]){
  const drill=new T.Path();drill.absarc(x/1000,y/1000,.009,0,Math.PI*2,true);outline.holes.push(drill);
  const pad=mesh(board,gold,new T.RingGeometry(.0105,.016,36),x/1000,y/1000,.0002);
  pad.castShadow=false
 }
 const substrate=new T.ExtrudeGeometry(outline,{depth:.009,bevelThickness:.0014,bevelSize:.0014,bevelSegments:3});
 mesh(board,green,substrate,0,0,-.0104);
 for(let x=-148;x<150;x+=10)if(x!==-118)part(board,gold,x,-160,.5,7.6,31,1);

 // Plated conductors share one strip mesh. Distance down each route drives the travelling light.
 const positions=[],travel=[];
 function trace(points,delay,w=1.9){
  let length=0;
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-y);
   if(!d)continue;
   const a=w*(v-y)/(2*d),b=w*(x-u)/(2*d);
   for(const [xx,yy,s] of [[x+a,y+b,0],[u+a,v+b,d],[x-a,y-b,0],[x-a,y-b,0],[u+a,v+b,d],[u-a,v-b,d]]){
    positions.push(xx/1000,yy/1000,.00021);travel.push((length+s)/1000+delay)
   }
   length+=d
  }
  const [x,y]=points.at(-1);disc(board,gold,x,y,.46,2.6,.72);disc(board,dark,x,y,.9,1,.4)
 }
 for(let i=0;i<14;i++){
  const x=i*8-52,side=Math.sign(x),t=i%4*.014;
  const pad=x*1.25+side*35+2;
  const y=-92+Math.abs(x)*.38;
  trace([[x,-71],[x,y],[pad,y-Math.abs(pad-x)],[pad,-149]],t);
  trace([[x,73],[x,96-Math.abs(x)*.3],[x+side*23,119-Math.abs(x)*.3],[x+side*23,137]],.04+t);
  for(const s of [-1,1]){
   const y=x+4,stop=s>0?147:132;
   trace([[s*71,y],[s*(91-Math.abs(x)*.2),y],[s*(110-Math.abs(x)*.2),y+side*19],[s*stop,y+side*19]],t+(s>0?.045:0))
  }
 }
 const lanes=new T.BufferGeometry();
 lanes.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 lanes.setAttribute('distanceAlong',new T.Float32BufferAttribute(travel,1));
 const power={value:0};
 const conductor=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{seconds:power},
  vertexShader:'attribute float distanceAlong; varying float distanceMM; void main(){distanceMM=distanceAlong;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying float distanceMM; uniform float seconds;
    void main(){
      float signal=mod(seconds,1.18)*.233-distanceMM;
      float glow=exp(-pow(abs((signal-.016)*33.),2.))*smoothstep(0.,.08,seconds);
      gl_FragColor=vec4(vec3(.51,.235,.041)+vec3(7.,4.5,1.32)*glow,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 const tracks=mesh(board,conductor,lanes);tracks.castShadow=false;
 // Socket and contact grid are exposed when the package lifts.
 part(board,ink,0,0,6,144,144,11,4);
 part(board,tin,0,0,11,136,136,3,1.4);
 part(board,dark,0,0,13,125,125,2);
 for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++)part(board,gold,10*x,10*y,15,5,5,2);
 for(let i=0;i<14;i++)for(const s of [-1,1]){
  const p=8*i-52;
  part(board,gold,70*s,p,2.6,14,4,4);part(board,gold,p,70*s,2.6,4,14,4)
 }
 // Encapsulated ICs, ceramic capacitors and polarized electrolytics.
 for(const x of [-139,144]){
  for(const y of [-32,37]){
   part(board,ink,x,y,6,27,54,11,2);
   for(let i=-3;i<=3;i++)for(const s of [-1,1])part(board,tin,x+s*15,y+7*i,2,7,3,4);
   disc(board,cream,x-7,y+20,12,2,1)
  }
  for(const y of [-94,103])for(const sign of [-1,1]){
   const px=x+sign*17;
   disc(board,ink,px,y,14,14,28);
   disc(board,tin,px,y,29,12,3);
   for(const a of [0,Math.PI/2])part(board,graphite,px,y,30.6,15,1,.4).rotation.z=a
  }
 }
 for(const x of [-97,97])for(const sign of [-1,1])for(let i=0;i<5;i++){
  const y=sign*(82+i*12);
  part(board,i%2?copper:ink,x,y,3,13,7,5);
  for(const s of [-1,1])part(board,tin,x+s*7,y,3,4,7,6)
 }
 for(let i=-6;i<=6;i++){
  part(board,ink,-177,i*13,4,18,11,8);
  part(board,gold,-177,i*13,11,5,5,10)
 }
 const lamps=[];
 for(let i=0;i<6;i++){
  const y=65-26*i,m=mat(0xff3710,.17,.18,{emissive:0xff2604});
  part(board,graphite,178,y,3,17,20,6,2);
  part(board,m,178,y,8,12,15,8,3);lamps.push(m)
 }
 part(chip,gold,0,0,18,128,128,4,1.3);
 part(chip,dark,0,0,22,132,132,6,2);
 part(chip,copper,0,0,27,113,113,5,2);
 part(chip,ink,0,0,30,101,101,3);
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)part(chip,gold,30*x,30*y,32.5,25,25,2);
 part(lid,tin,0,0,38,135,135,9,4);
 part(lid,graphite,0,0,46,129,129,13,5);
 part(lid,ink,0,0,52,119,119,4,2);
 for(const s of [-1,1])for(let i=0;i<3;i++)part(lid,graphite,0,s*(42+5*i),54,93,2.6,3);
 // Bare machined heat spreader, with a small pin-one indicator.
 for(let i=-4;i<=4;i++)part(lid,graphite,0,8.3*i,54,93,2.6,4);
 disc(lid,gold,-52,-52,54.2,2.6,.5);
 merge(board);merge(chip);merge(lid);
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 function animate(seconds){
  power.value=seconds;
  const lift=smooth((seconds-.28)/.94),open=smooth((seconds-.12)/.95);
  lamps.forEach((m,i)=>m.emissiveIntensity=.55+(i===0?1:0)+smooth((seconds-.18-.07*i)/.1)*(3+2*Math.cos(6*seconds-i)));
  base.rotation.y=-lift*.13;base.rotation.x=-lift*.08;
  chip.position.z=.049*lift;chip.rotation.z=.045*lift;
  lid.position.z=.111*open;lid.rotation.z=.14*open
 }
 animate(0);
 return {object,animate}
};
