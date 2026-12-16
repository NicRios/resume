// The mould profiles below are in millimetres. Local +Z faces the water.
window.nrDiveMask=function(K){
 const {T,scene,group,mat,mesh,box,cyl,canvas,merge}=K;
 const object=group(scene),pose=group(object),body=group(pose);
 pose.scale.setScalar(.001);
 const skirt=mat(0x101011,.58),seal=mat(0x070707,.38),graphite=mat(0x111112,.28,.48);
 const trim=mat(0x090909,.31,.15),strap=mat(0x171717,.55),hinge=mat(0x141414,.29,.72);
 // Neutralise the coloured edge lights on the black parts while retaining
 // the specular response of the rubber, buckle and polished lens surround.
 for(const m of [skirt,seal,graphite,trim,strap,hinge]){
  m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.25,.65,.1))),.91);\n#include <opaque_fragment>');
  };
 }
 const reflection=canvas(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,46,h);
  for(const [n,color] of [[0,'#44210b'],[.18,'#dc6d08'],[.34,'#ffb42e'],[.47,'#bf5806'],[.63,'#55240a'],[.79,'#2c1409'],[1,'#e08009']])g.addColorStop(n,color);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.rotate(-.55);
  for(const [x,r,a] of [[-90,52,.08],[80,14,.27],[104,66,.15],[273,23,.07]]){
   c.fillStyle='rgba(255,209,113,'+a+')';c.fillRect(x,0,r,850);
  }
 });
 const glint=canvas(1024,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  for(const [n,color] of [[0,'black'],[.4,'black'],[.485,'#cd670a'],[.5,'#ffdf83'],[.513,'#b25c07'],[.55,'black'],[.57,'#a4590e'],[.575,'black'],[1,'black']])g.addColorStop(n,color);
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 glint.repeat.set(.26,1);
 const glass=mat(0xffefce,.13,.49,{map:reflection,emissive:0xffde8a,emissiveMap:glint,emissiveIntensity:.84,envMapIntensity:.48,transparent:true,opacity:.88});
 // Sweep closed contours through a series of profiles. Shared normals keep
 // the bevels continuous where the direction of the skirt changes.
 function loft(parent,material,sections,point,n=64){
  const pos=[],uv=[],ix=[];
  for(let j=0;j<sections.length;j++)for(let i=0;i<n;i++){
   const [x,y,z]=point(sections[j],i/n,i);
   pos.push(x,y,z);uv.push(.5+((x-77)*Math.sign(parent.scale.x)-y*.42)/194,.5+y/114);
   if(j){
    const a=j*n+i,b=j*n+(i+1)%n;
    ix.push(a-n,b-n,a,b-n,b,a);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);
  geo.computeVertexNormals();return mesh(parent,material,geo);
 }
 function contour(p,material,pts,rows,cx,cy,curve=0){
  const spline=new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0)),true);
  const edge=spline.getSpacedPoints(64);
  return loft(p,material,rows,([scale,z],u,i)=>{
   const x=cx+(edge[i].x-cx)*scale,y=cy+(edge[i].y-cy)*scale;
   return [x,y,z-curve*(x-cx)**2];
  });
 }
 // A shallow, swept skirt follows the cheekbones right to the lens edge.
 const side=[[0,45],[58,59],[112,60],[150,49],[158,20],[148,-12],[114,-43],[69,-66],[47,-58],[0,-40]];
 const outline=side.concat(side.slice(1,-1).reverse().map(([x,y])=>[-x,y])).reverse();
 contour(body,skirt,outline,[[.91,-8],[.96,-11],[.99,-13],[.99,-17],[.93,-23],[.94,-28],[1.04,-44],[1.035,-47],[1,-48],[.9,-32],[.87,-23],[.001,-23]],0,0,.00094);
 contour(body,seal,outline,[[1.02,-49],[1.04,-49],[1.05,-47],[1.04,-44],[1.01,-42]],0,0,.00094);
 contour(body,graphite,outline,[[.99,-18],[1,-15],[.99,-11],[.93,-7],[.001,-7]],0,0,.00094);
 const lens=[[16,20],[23,34],[58,43],[110,48],[137,40],[141,21],[131,1],[105,-23],[69,-46],[54,-46],[36,-22]].reverse();
 for(const sign of [-1,1]){
  const cheek=group(body);cheek.scale.x=sign;
  const windowEdge=(m,rows)=>contour(cheek,m,lens,rows,77,5,.0011);
  windowEdge(seal,[[1.10,-28],[1.138,-16],[1.145,-8],[1.12,-1],[.94,-4],[.89,-14]]);
  windowEdge(trim,[[1.10,-6],[1.11,1],[1.09,4],[1.06,5],[1.035,4],[1.03,2]]);
  windowEdge(graphite,[[1.035,2],[1.028,4],[1.0,4],[.99,2],[.99,-1]]);
  windowEdge(glass,[[1.002,0],[.91,1],[.76,2],[.61,2.8],[.43,3.3],[.20,3.6],[.001,3.8]]);
  // Side buckle with a ribbed return strap threaded through it.
  box(cheek,seal,21,42,42,154,12,-34,7);
  box(cheek,graphite,16,35,39,162,12,-38,5);
  box(cheek,trim,10,26,16,169,12,-39,4);
  cyl(cheek,hinge,5,5,3,174,12,-39,18).rotation.z=Math.PI/2;
  box(cheek,strap,8,24,87,162,12,-89,3);
  box(cheek,seal,15,32,11,163,12,-73,3);
  for(let j=0;j<8;j++)box(cheek,trim,5,18,3,166,12,-81-j*6.5,1);
 }
 // The nose pocket tapers into the narrow flexible bridge.
 loft(body,skirt,[[-84,0,6,1],[-83,26,6,28],[-79,37,9,37],[-73,41,14,41],[-65,39,19,44],[-58,34,22,38],[-53,30,20,36],[-23,22,13,27],[8,14,6,16],[31,10,2,10],[40,1,2,1]],
  ([y,w,z,d],u)=>[Math.cos(u*2*Math.PI)*w,y,z-Math.sin(u*2*Math.PI)*d],32);
 for(const sign of [-1,1]){
  K.tube(body,seal,[[9*sign,32,-4],[13*sign,18,4],[26*sign,-19,8],[44*sign,-52,6],[55*sign,-61,-12]],3.5);
  for(let i=0;i<4;i++){
   const x=sign*(14+1.4*i),y=-26-i*5;
   K.tube(body,seal,[[x,y,36+2.2*i],[x*1.27,y-1,31+2.1*i],[x*1.48,y-3,23+1.6*i]],1.45,8);
  }
 }
 K.tube(body,seal,[[-33,44,-13],[-21,40,-4],[-11,36,-1],[0,34,0],[11,36,-1],[21,40,-4],[33,44,-13]],7.5);
 // Split silicone strap. The two bands join again at the temples.
 for(const sign of [-1,1]){
  const points=[];
  for(let i=0;i<=44;i++){
   const t=Math.PI*i/44;
   points.push(new T.Vector3(155*Math.cos(t),12+sign*(6+21*Math.sin(t)**2),-42-172*Math.sin(t)));
  }
  const band=mesh(body,strap,new T.TubeGeometry(new T.CatmullRomCurve3(points),62,1,12,false));
  const g=band.geometry,a=g.attributes.position;
  const path=g.parameters.path;
  for(let i=0;i<a.count;i++){
   const p=path.getPointAt(Math.floor(i/13)/62);
   a.setXYZ(i,p.x+3*(a.getX(i)-p.x),p.y+7*(a.getY(i)-p.y),p.z+3*(a.getZ(i)-p.z));
  }
  g.computeVertexNormals();
 }
 // Merge only after mirroring the left side. Reflected triangles need their
 // windings reversed to retain their face normals under the baked transform.
 for(const half of body.children.filter(c=>c.scale.x<0)){
  half.traverse(node=>{
   if(!node.isMesh||node.material.transparent)return;
   const g=node.geometry=node.geometry.clone();
   if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
   const a=g.index.array;
   for(let i=0;i<a.length;i+=3){const j=a[i];a[i]=a[i+2];a[i+2]=j}
  });
 }
 merge(body);
 const pearl=mat(0xfce5b2,.09,.59,{transparent:true,opacity:.48,depthWrite:false});
 const bubbles=[[-118,6,.05],[85,10,.27],[112,4,.38],[-89,9,.68],[-96,4,.76]].map(([x,r,delay])=>{
  const bubble=mesh(pose,pearl,new T.SphereGeometry(r,18,12),x,0,8);
  bubble.castShadow=false;bubble.receiveShadow=false;
  return {bubble,delay,x};
 });
 function animate(seconds){
  const rise=1-Math.exp(-4*seconds);
  pose.rotation.y=.48*rise*Math.sin(seconds*2.2);
  pose.rotation.x=.17*rise*Math.cos(seconds*2.2);
  pose.rotation.z=-.08*rise*Math.sin(seconds*2.2);
  glint.offset.x=.83-((seconds/1.45+.41)%1);
  for(const {bubble,delay,x} of bubbles){
   const t=((seconds+2.4-delay)%2.4)/1.24;
   bubble.visible=t>0&&t<1;
   bubble.scale.setScalar(bubble.visible?Math.sin(Math.PI*t)**.55:0);
   bubble.position.set(x+Math.sin(t*11)*7,bubble.visible?28+84*t:0,11+Math.cos(t*8)*7);
  }
 }
 animate(0);
 return {object,animate};
};
