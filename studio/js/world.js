window.makeStudio=(K,renderer)=>{
 const {T,scene,group,box,cyl,canvas,mesh,mat,hot,ao}=K,pi=Math.PI;
 let rstate=593819;
 const rand=()=>((rstate=(Math.imul(rstate,1664525)+1013904223)>>>0)/4294967296);
 const clamp=v=>Math.min(1,Math.max(0,v));
 const wood=canvas(1024,512,(c,w,h)=>{
   c.fillStyle='#b88359';c.fillRect(0,0,w,h);
   for(let n=0;n<4600;n++){
    const q=rand(),y=rand()*h,k=rand()*18,z=rand()*14;
    c.strokeStyle=q<.57?'#341404':'#ffeecc';c.lineWidth=.1+rand()*1.4;c.globalAlpha=rand()*.113;
    c.beginPath();
    for(let x=0;x<=w;x+=10)c.lineTo(x,y+Math.sin(x/122+z)*k*.14+2.3*Math.sin(x*.007+y/65)+rand()*.64);
    c.stroke()
   }
   c.globalAlpha=.042;
   for(let i=0;i<8500;i++){c.fillStyle=rand()<.55?'#38100b':'#fffbe3';c.fillRect(rand()*w,rand()*h,rand()*9,rand()*1.8)}
 });
 const paper=canvas(512,512,(c,w,h)=>{
   let im=c.createImageData(w,h);
   for(let i=0;i<im.data.length;i+=4){let p=193+rand()*48;im.data.set([p,p*.948,p*.897,255],i)}
   c.putImageData(im,0,0)
 });paper.wrapS=paper.wrapT=T.RepeatWrapping;paper.repeat.set(4,3);
 const walnut=mat(0xffeee3,.54,0,{map:wood,bumpMap:wood,bumpScale:.0027}),dark=mat(0x221b19,.55,.15);
 const wall=mat(0xaea09a,.96,0,{map:paper,bumpMap:paper,bumpScale:.0019}),trim=mat(0x573321,.6);
 const plank=(x0,x1,y0,y1)=>box(scene,wall,x1-x0,y1-y0,.135,(x0+x1)/2,(y0+y1)/2,-.7675);
 const x0=-2.18,x1=-.82,y0=1.105,y1=2.52,wx=(x1+x0)/2,wy=(y0+y1)/2;
 plank(-4,x0,0,3.8);plank(x1,4,0,3.8);plank(x0,x1,0,y0);plank(x0,x1,y1,3.8);
 for(let x of [x0,x1]){
   box(scene,trim,.064,y1-y0+.084,.217,x,wy,-.756,.008);
   box(scene,walnut,.046,y1-y0+.1,.045,x,wy,-.644,.003);
 }
 for(let y of [y0,y1]){
   box(scene,trim,x1-x0,.068,.23,wx,y,-.755,.006);
   box(scene,walnut,x1-x0+.102,.045,.114,wx,y,-.627,.005);
 }
 box(scene,walnut,x1-x0+.158,.036,.215,wx,y0-.028,-.603,.007);
 // The window is a real aperture, with a coast beyond the reveal.
 const bay=sceneBay(K,wx,wy);
 const matt=new T.MeshBasicMaterial({color:0x181417});
 box(scene,mat(0x20110b),9,.11,8,0,-.057,1.4);
 const plankFloor=mat(0x90604b,.47,0,{map:wood}),ground=group(scene);
 for(let t=-15;t<=15;t++){
   box(ground,plankFloor,5.45,.031,.212,.215*t,-.016,1.69,.0015).rotation.y=Math.PI/2
 }
 K.merge(ground);
 const chair=deskChair(K,wood,paper);
 box(scene,trim,7,.105,.047,0,.056,-.675,.007);
 for(const x of [-3.28,3.28])box(scene,wall,.1,4,6,x,1.75,2.28).castShadow=false;
 box(scene,wall,8,.1,6,0,3.46,2.28).castShadow=false;
 const desk=group(scene);
 box(desk,walnut,3.38,.063,1.1,0,.7685,0,.012);
 box(desk,trim,3.32,.025,1.04,0,.732,0,.006);
 for(let x of [-1.48,1.48])for(let z of [-.395,.395])box(desk,dark,.061,.727,.073,x,.361,z,.007);
 box(desk,dark,3,.078,.055,0,.61,-.4,.005);
 box(desk,trim,.66,.122,.78,1.161,.656,-.031,.012);
 box(desk,dark,.14,.012,.017,1.16,.667,.356,.005);
 ao(scene,0,.002,-.05,5.7,2.9,.86);
 for(let x of [-1.49,1.49])ao(scene,x,.001,-.37,.62,.8);
 // A shadow where the wall meets the desk, plus bounce occlusion at the shelf.
 for(const [x,y,w,h,opacity] of [[0,.78,5.2,.7,.51],[1.21,1.829,1.95,.43,.48],[0,2.08,1.24,.99,.48],[-1.45,1.03,2.25,.36,.34]]){
   const contact=ao(scene,x,y,-.699,w,h,opacity);contact.rotation.x=0
 }
 const studioLighting=canvas(512,256,(ctx,w,h)=>{
   let g=ctx.createLinearGradient(0,0,0,h);
   for(let [k,col] of [[0,'#665855'],[.26,'#383647'],[.48,'#615753'],[.55,'#241a16'],[1,'#120d0b']])g.addColorStop(k,col);
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#fff0ce';ctx.fillRect(45,85,78,42);ctx.fillStyle='#bad3ff';ctx.fillRect(290,85,35,28);ctx.fillStyle='#e09864';ctx.fillRect(180,115,43,6)
 });studioLighting.mapping=T.EquirectangularReflectionMapping;
 scene.environment=studioLighting;scene.environmentIntensity=.23;
 // Soft key from the window. A second fixture throws shadows away from the display.
 const ambient=new T.HemisphereLight(0xffeee2,0xffc3a0,.72);scene.add(ambient);
 const sun=new T.DirectionalLight(0xffdeba,1.1);scene.add(sun);sun.target.position.set(.24,1.12,-.41);scene.add(sun.target);
 function shadow(l,size,bias,norm){
   l.castShadow=true;
   l.shadow.mapSize.set(size,size);l.shadow.normalBias=norm;l.shadow.bias=bias;l.shadow.radius=4;
 }
 Object.assign(sun.shadow.camera,{left:-2.65,right:2.65,top:2,bottom:-2,near:.2,far:10});sun.shadow.camera.updateProjectionMatrix();
 shadow(sun,1536,-.00027,.0026);
 const warm=new T.PointLight(0xff8836,.28,2.35,1.82);
 warm.position.set(-1.21,1.035,-.22);scene.add(warm);
 const display=new T.SpotLight(0xffddbc,.49,2.3,1.22,.76,2);
 display.position.set(0,1.40,-.075);
 display.target.position.set(0,.8,.29);scene.add(display,display.target);
 shadow(display,1024,-.00041,.00155);display.shadow.autoUpdate=false;display.shadow.needsUpdate=true;display.shadow.camera.near=.08;
 const halo=new T.PointLight(0xff5024,.16,1.55);halo.position.set(0,1.325,-.464);scene.add(halo);
 const edge=new T.PointLight(0xffba97,.14,3.7);edge.position.set(1.83,2.75,.31);scene.add(edge);
 const c1=new T.Color(0x8297d2),c2=new T.Color(0xff9a5f),c3=new T.Color(0xffead8);
 // Shape the light projected through the near window. The floor and wall have
 // shadow receivers of their own, so the projections stay fixed while orbiting.
 const blinds=canvas(480,384,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,219,171,0)');g.addColorStop(.2,'#ffd897');g.addColorStop(.91,'#ffdaa1');g.addColorStop(1,'rgba(255,191,136,0)');
  ctx.fillStyle=g;ctx.filter='blur(6px)';for(let y=30;y<=315;y+=67)ctx.fillRect(0,y,w,33)
 });
 const flare=mesh(scene,new T.MeshBasicMaterial({map:blinds,transparent:true,opacity:.14,blending:T.AdditiveBlending,depthWrite:false}),new T.PlaneGeometry(2.75,1.64),.45,1.64,-.698);
 flare.castShadow=flare.receiveShadow=false;
 const diffuse=canvas(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff5e9');g.addColorStop(.2,'rgba(255,185,96,.40)');g.addColorStop(.64,'rgba(255,70,25,.07)');g.addColorStop(1,'rgba(255,70,25,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const lampGlow=new T.Sprite(new T.SpriteMaterial({map:diffuse,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 lampGlow.position.set(-1.21,1.055,-.058);lampGlow.scale.set(.89,.78,1);scene.add(lampGlow);
 let updateAt=-1;
 const light=(h,lamp,t,power)=>{
   const s=Math.sin(pi*(h-6)/12), day=clamp((s+.18)*1.82),dusk=1-clamp(Math.abs(s)*2.55);
   const a=pi*(h-6)/12;
   ambient.intensity=.355+.67*day+.16*dusk;
   ambient.color.copy(c1).lerp(c3,day).lerp(c2,dusk*.32);
   ambient.groundColor.setHex(0xcca08b);
   sun.intensity=.16+day*1.29+dusk*.47;
   sun.position.set(-3.96,2.39+day*1.78,1.+.91*Math.cos(a));
   sun.color.copy(c1).lerp(c3,day).lerp(c2,dusk*.92);
   warm.intensity=lamp*.44;lampGlow.material.opacity=lamp*.62;
   display.intensity=.96+.12*day;display.color.setRGB(1,.77+.105*power,.54+.12*power);
   halo.intensity=.175+.047*power;
   edge.intensity=.165+.315*day;
   flare.material.opacity=.142*day+.061*dusk;
   flare.rotation.z=-.34+.11*Math.cos(a);
   flare.position.y=1.48+.48*Math.cos(a);flare.position.x=.375-.14*Math.cos(a);
   scene.environmentIntensity=.22+.15*day;
   bay.uniforms.clockHour.value=h;
   if(updateAt<0||Math.abs(updateAt-h)>.115){sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;updateAt=h}
 };
 return {light,chair}
};
function sceneBay(K,x,y){
 const {T,scene,hot}=K;
 const map=new T.TextureLoader().load('studio/assets/shore.webp');
 map.colorSpace=T.NoColorSpace;
 const coast=new T.ShaderMaterial({toneMapped:false,uniforms:{photo:{value:map},clockHour:{value:16.95}},
 vertexShader:`varying vec2 samp;
 void main(){samp=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec2 samp;
 uniform sampler2D photo;
 uniform float clockHour;
 float rnd(vec2 v){vec3 p=fract(v.xyx*vec3(.103,.111,.127));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 void main(){
  vec2 u=vec2(samp.x,1.-samp.y);
  vec3 img=texture2D(photo,samp).rgb;
  float a=3.14159265*(clockHour-6.)/12., altitude=sin(a);
  float d=smoothstep(-.235,.34,altitude),dark=1.-smoothstep(-.36,.01,altitude);
  float glow=1.-smoothstep(.01,.42,abs(altitude));
  float sky=1.-smoothstep(.598,.606,u.y);
  float br=dot(img,vec3(.32,.58,.1));
  float above=smoothstep(.435,.64,br)*sky;
  vec2 s=(u-vec2(.58-.166*cos(a),.599-altitude*.611))*vec2(1.5,1.);
  vec2 m=(u-vec2(.57+.15*cos(a),.59+altitude*.25))*vec2(1.5,1.);
  vec3 moonlight=vec3(.072,.19,.39)*(.22+img.g*.66);
  float city=smoothstep(.66,.70,u.x+.09*sin(u.x*11.));
  float horizon=.695-.099*u.x;
  float cluster=exp(-pow(abs((u.y-horizon+.014)*37.),2.))*smoothstep(.18,.37,u.x)*(1.-city);
  moonlight+=vec3(1.,.67,.37)*cluster*smoothstep(.93,1.,rnd(floor(u*vec2(730.,410.))))*1.75;
  moonlight+=above*vec3(.62,.72,.91)*smoothstep(.996,1.,rnd(floor(u*vec2(990.,640.))));
  moonlight+=above*vec3(.92,.93,1.)*(1.-smoothstep(.018,.019,length(m))+.44*exp(-length(m)*22.));
  vec3 sunlit=img*vec3(.96,1.,1.01);
  sunlit=mix(sunlit,img*vec3(1.11,.57,.45)+above*vec3(.32,.06,.03),glow);
  vec3 c=mix(moonlight,sunlit,d);
  c+=vec3(1.,.56,.21)*glow*above*(.86*exp(-length(s)*6.4)+2.*exp(-length(s)*29.));
  c+=vec3(1.,.9,.75)*above*(1.-smoothstep(.023,.025,length(s)));
  float water=step(.605,u.y)*smoothstep(-.05,.17,img.b-img.r);
  c+=water*glow*pow(rnd(floor(u*vec2(80.,830.))+floor(clockHour*12.)),2.)*vec3(.58,.29,.17)*exp(-abs(s.x)*17.);
  gl_FragColor=vec4(c,1.);
 }`});
 const sky=new T.Mesh(new T.PlaneGeometry(4.08,2.72),coast);
 sky.position.set(x-.48,y+.10,-1.45);scene.add(sky);hot(sky,'window');return coast;
}
