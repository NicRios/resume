// Curved plywood desk chair with turned legs and a stitched seat.
window.deskChair=(K,wood,fabric)=>{
 const {T,scene,mat,mesh,box,cyl,tube,ao,group,merge}=K;
 const base=group(scene,.245,0,1.037);base.rotation.y=-.47;
 const frame=mat(0x40261b,.39,.08,{map:wood}),screw=mat(0xa88a52,.36,.56),seat=mat(0xd9cbb9,.95,0,{map:fabric,bumpMap:fabric,bumpScale:.0015});
 const seam=mat(0x8c6849,.67,.0),walnut=mat(0xa56842,.42,0,{map:wood});
 ao(base,0,.003,0,1.3,1.05,.75);
 for(let i of [-1,1]){
  for(let z of [-1,1]){
   const g=cyl(base,frame,.027,.014,.44,i*.234,.218,z*.215,14);g.rotation.z=i*.095;g.rotation.x=-z*.146;
   ao(base,i*.251,.002,z*.247,.14,.14,.77)
  }
  tube(base,walnut,[[i*.225,.34,.185],[i*.243,.58,.232],[i*.24,.78,.268]],.019,12);
  box(base,frame,.038,.056,.427,i*.216,.407,0,.012);
  box(base,frame,.47,.051,.039,0,.398,i*.18,.009);
 }
 box(base,frame,.544,.036,.49,0,.428,0,.017);
 box(base,seat,.543,.085,.487,0,.48,0,.041);
 const geo=new RoundedBoxGeometry(.574,.207,.034,5,.017);
 const pos=geo.attributes.position;
 for(let n=0;n<pos.count;n++){
  const x=pos.getX(n),y=pos.getY(n),z=pos.getZ(n);
  pos.setXYZ(n,x,y+.033*x*x,z+(.12*y-.94*x*x));
 }
 geo.computeVertexNormals();mesh(base,walnut,geo,0,.727,.301);
 for(let x of [-.242,.242]){
  const stud=cyl(base,screw,.006,.006,.049,x,.737,.244,16);stud.rotation.x=Math.PI*.5;
 }
 const pts=[];
 for(let i=0;i<=52;i++){
  const t=Math.PI*2*i/52,round=n=>Math.sign(n)*Math.pow(Math.abs(n),.173);
  pts.push([.27*round(Math.cos(t)),.475,.242*round(Math.sin(t))])
 }
 tube(base,seam,pts,.00145,80);
 merge(base);
 // The chair sits behind the visitor as the camera arrives at the keyboard.
 return base
};
