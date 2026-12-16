// Scene coordinates are in meters, +Z points out from the display.
window.studioKit=(scene,T)=>{
 const hotList=[], hotNodes=new Map(),batches=new Map();
 function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 const mat=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 function mesh(p,m,geo,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;p.add(a);return a}
 function box(p,m,w,h,d,x,y,z,r=0){let k=[w,h,d,r].join(' '),geo=batches.get(k);
  if(!geo){geo=r>0?new RoundedBoxGeometry(w,h,d,r<.004?1:2,r):new T.BoxGeometry(w,h,d);batches.set(k,geo)}
  return mesh(p,m,geo,x,y,z)}
 const cyl=(p,m,a,b,h,x,y,z,n=32)=>mesh(p,m,new T.CylinderGeometry(a,b,h,n),x,y,z);
 function ball(p,m,a,b,c,x,y,z,n=20){const s=mesh(p,m,new T.SphereGeometry(1,n,Math.max(6,Math.ceil(n*.65))),x,y,z);s.scale.set(a,b,c);return s}
 const torus=(p,m,r,t,x,y,z,n=48)=>mesh(p,m,new T.TorusGeometry(r,t,9,n),x,y,z);
 function tube(p,m,pts,r,n=20){return mesh(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(pt=>pt.isVector3?pt:new T.Vector3(...pt))),n,r,8),0,0,0)}
 function canvas(w,h,draw){
  let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 function hot(obj,id){obj.userData.kind=id;hotList.push(obj);if(!hotNodes.has(id))hotNodes.set(id,[]);hotNodes.get(id).push(obj);return obj}
 const contact=canvas(192,192,ctx=>{const g=ctx.createRadialGradient(96,96,0,96,96,96);g.addColorStop(0,'#080201');g.addColorStop(.38,'rgba(8,1,0,.81)');g.addColorStop(.64,'rgba(8,1,0,.38)');g.addColorStop(.86,'rgba(8,1,0,.08)');g.addColorStop(1,'rgba(8,1,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,192,192)});
 function ao(p,x,y,z,w,d,o=.48){let a=mesh(p,new T.MeshBasicMaterial({map:contact,depthWrite:false,transparent:true,opacity:o,polygonOffset:true,polygonOffsetFactor:-1}),new T.PlaneGeometry(w,d),x,y+.00018,z);a.rotation.x=-Math.PI/2;a.castShadow=a.receiveShadow=false;a.userData.skip=true;return a}
 function merge(root){
  root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),pools=new Map();
  root.traverse(child=>{
   if(!child.isMesh||child.isInstancedMesh||child===root||Array.isArray(child.material)||child.material.transparent||!child.geometry.attributes.normal)return;
   const key=[child.material.uuid,child.castShadow,child.receiveShadow,!!child.geometry.attributes.color].join('/');
   if(!pools.has(key))pools.set(key,[]);pools.get(key).push(child)
  });
  pools.forEach(batch=>{
   if(batch.length<2)return;
   const all={position:[],uv:[],normal:[],color:[]};
   for(const m of batch){
    let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    geo.applyMatrix4(inv.clone().multiply(m.matrixWorld));
    for(let k of Object.keys(all)){const a=geo.attributes[k]?.array;if(a)all[k].push(a);else if(k==='uv')all.uv.push(new Float32Array(geo.attributes.position.count*2))}
    m.removeFromParent();geo.dispose();
   }
   const geo=new T.BufferGeometry();
   for(let [attr,arrs] of Object.entries(all)){
    if(!arrs.length)continue;
    let values=new Float32Array(arrs.reduce((v,a)=>v+a.length,0)),at=0;
    for(let a of arrs){values.set(a,at);at+=a.length}
    geo.setAttribute(attr,new T.BufferAttribute(values,attr==='uv'?2:3));
   }
   let obj=mesh(root,batch[0].material,geo);obj.castShadow=batch[0].castShadow;obj.receiveShadow=batch[0].receiveShadow
  });
  return root;
 }
 // Cool iridescent grazing light runs on the same surfaces that receive room shadows.
 const time={value:0},shimmer=new Map(),show={value:1};
 function holograms(){
  for(const [id,groups] of hotNodes){
   const focus={value:0},cache=new Map();shimmer.set(id,focus);
   groups.forEach(root=>root.traverse(o=>{
    if(!o.isMesh||!o.material?.isMeshStandardMaterial||o.userData.skip||o.material.transparent)return;
    if(cache.has(o.material)){o.material=cache.get(o.material);return}
    const old=o.material;
    // Keep the original material for models with dynamic lights and emissive parts.
    let m=old.userData.keep?old:old.clone();cache.set(old,m);o.material=m;
    const key=old.customProgramCacheKey(), previous=old.onBeforeCompile;
    m.onBeforeCompile=(shader,renderer)=>{
     previous.call(old,shader,renderer);
     Object.assign(shader.uniforms,{uPhase:time,uPick:focus,uReveal:show});
     shader.fragmentShader='uniform float uPhase,uPick,uReveal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float grazing=pow(1.0-clamp(abs(dot(normalize(vViewPosition),normal)),0.0,1.0),1.95);
      float wave=sin(dot(vViewPosition,vec3(5.,18.,3.))+uPhase*1.55);
      vec3 film=mix(vec3(.18,.92,1.),vec3(.81,.34,1.),.5+wave*.5);
      float sheen=pow(max(0.,wave),9.)*.15;
      float sparkle=.125+.023*cos(uPhase*1.6);
      outgoingLight+=film*(((sparkle*(grazing+.10+sheen)+.05*sheen)*uReveal)+uPick*(.024+.44*grazing+.19*sheen));
      #include <opaque_fragment>`)
    };
    m.customProgramCacheKey=()=> 'iridescence-v1'+key;
   }))
  }
 }
 return {T,scene,group,mat,mesh,box,cyl,ball,torus,tube,canvas,hot,ao,merge,hotList,hotNodes,holograms,shimmer,time,show}
};
