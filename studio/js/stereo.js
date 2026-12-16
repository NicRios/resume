/* The listening desk. All dimensions are in metres, with the tabletop at +0.8. */
window.nrStereo = function nrStereo(K, articulated=false) {
  const {T,scene,group,mat,box,cyl,ball,torus,tube,canvas,hot,merge,ao}=K;
  const pi=Math.PI,tau=2*pi, half=pi/2;
  const black=mat(0x101014,.66), satin=mat(0x353338,.40,.32),
        leather=mat(0x201e21,.64), joint=mat(0x222125,.32,.55),
        nickel=mat(0xcbbeb0,.26,.68), chrome=mat(0xfcebd0,.19,.74),
        ivory=mat(0xf0e6d7,.57), orange=mat(0xff5827,.27,.12,{emissive:0xff3710,emissiveIntensity:1.25});
  const front=(p,m,r,h,x,y,z,n=32)=>{
    const part=cyl(p,m,r,r,h,x,y,z,n);
    part.rotation.x=half;return part;
  };
  // A revolved cone with a continuously rounded suspension and dust cap.
  function driver(p,x,y,z,r) {
    const frame=group(p,x,y,z);
    front(frame,joint,r,.009,0,0,0,40);
    front(frame,black,r*.937,.005,0,0,.004,40);
    torus(frame,satin,r*.939,r*.022,0,0,.006,40);
    const profile=[[.01,.083],[.27,.083],[.46,.111],[.67,.148],[.71,.196],[.745,.225],[.785,.233],[.814,.223],[.851,.192],[.866,.159],[.9,.139]];
    const skin=new T.LatheGeometry(profile.reverse().map(([a,b])=>new T.Vector2(a*r,b*r)),48);
    const cone=new T.Mesh(skin,leather);
    // Wind the profile so the normals face the listener.
    cone.rotation.x=half;
    cone.receiveShadow=true;frame.add(cone);
    ball(frame,satin,r*.314,r*.314,r*.158,0,0,r*.101,28);
    for(let i=0;i<4;i++) {
      const a=pi*.25+i*half;
      front(frame,black,r*.036,.002,r*.953*Math.cos(a),r*.953*Math.sin(a),.0055,6);
    }
  }
  const speakers=[];
  if(!articulated) for (const s of [-1,1]) {
    const p=group(scene,s*.76,.80,-.26);
    p.name=s===1?'Right monitor':'Left monitor';p.rotation.y=-s*.094;
    ao(scene,p.position.x,.8007,p.position.z,.32,.35,.69);
    box(p,black,.177,.018,.177,0,.009,0,.008);
    box(p,leather,.190,.311,.192,0,.1645,0,.014);
    box(p,black,.187,.305,.009,0,.165,.093,.004);
    driver(p,0,.119,.098,.077);
    // Recessed tweeter waveguide.
    front(p,joint,.049,.005,0,.248,.098,40);
    front(p,black,.044,.005,0,.248,.101,40);
    torus(p,satin,.040,.003,0,.248,.103,40);
    ball(p,joint,.019,.019,.013,0,.248,.103,24);
    front(p,nickel,.0043,.003,-.069,.039,.099,12);
    front(p,orange,.002,.003,-.069,.039,.101,12);
    front(p,satin,.011,.008,.067,.041,.100,24);
    box(p,ivory,.0013,.005,.001,.067,.046,.104);
    merge(p);hot(p,'speakers');speakers.push(p);
  }

  const deck=group(scene,1.22,.80,-.13);
  deck.name='Direct-drive record player';
  if(!articulated)ao(scene,1.22,.8005,-.13,.90,.65,.62);
  const platterX=-.061;
  const aluminum=mat(0xb2a598,.42,.55);
  // Recessed feet, rubber isolator, rounded aluminium plinth.
  for (const side of [-1,1]) for(const frontBack of [-1,1]) {
    const x=.262*side,z=.183*frontBack;
    cyl(deck,black,.029,.026,.02,x,.010,z,20);
    cyl(deck,joint,.033,.033,.008,x,.019,z,20);
  }
  box(deck,joint,.601,.017,.434,0,.027,0,.007);
  box(deck,aluminum,.630,.067,.460,0,.062,0,.011);
  box(deck,nickel,.624,.005,.454,0,.094,0,.002);
  // Front power selector, selector notch, indicator and power switch.
  front(deck,joint,.022,.006,-.25,.062,.229);
  front(deck,nickel,.019,.014,-.25,.062,.236);
  front(deck,chrome,.016,.002,-.25,.062,.243);
  box(deck,black,.002,.009,.001,-.25,.072,.2444);
  front(deck,orange,.0024,.003,-.211,.062,.230);
  box(deck,satin,.038,.013,.003,.249,.063,.23,.001);
  box(deck,black,.020,.010,.004,.241,.063,.232,.001);
  // Precision-milled platter with layered polished lips.
  cyl(deck,joint,.210,.209,.009,platterX,.101,0,72);
  cyl(deck,nickel,.208,.208,.016,platterX,.110,0,80);
  cyl(deck,black,.207,.207,.003,platterX,.118,0,80);
  for (let j=0;j<3;j++) torus(deck,chrome,.208,.0009,platterX,.105+.004*j,0,72).rotation.x=half;
  // Start dial, pitch track, index marks.
  cyl(deck,joint,.022,.023,.004,.221,.099,.185,24);
  cyl(deck,chrome,.019,.019,.009,.221,.105,.185,24);
  box(deck,black,.005,.002,.159,.278,.097,.033,.001);
  for(let i=0;i<11;i++)box(deck,joint,i===5?.016:.008,.0008,.0011,.265,.0968,.033+.014*(i-5));
  box(deck,nickel,.024,.009,.017,.278,.102,.032,.003);
  box(deck,black,.021,.001,.0014,.278,.1066,.032);
  // Pivot, anti-skate dial and counterweight, clear of the moving vinyl.
  cyl(deck,joint,.041,.040,.012,.210,.102,-.139,36);
  cyl(deck,nickel,.034,.034,.009,.210,.112,-.139);
  cyl(deck,satin,.021,.023,.036,.210,.131,-.139);
  cyl(deck,chrome,.018,.018,.007,.210,.153,-.139);
  cyl(deck,black,.012,.012,.004,.210,.158,-.139);
  cyl(deck,joint,.010,.012,.020,.258,.107,-.118,20);
  // In the close-up, batch the chassis separately so the pickup can pivot.
  if(articulated)merge(deck);
  const pivot=articulated?group(deck,.210,.144,-.139):null;
  const arm=pivot?group(pivot,-.210,-.144,.139):deck;
  tube(arm,chrome,[[.234,.144,-.21],[.210,.144,-.139],[.177,.144,-.076],[.155,.144,.016],[.128,.144,.063],[.070,.144,.094]],.005,28);
  const weight=group(arm,.227,.144,-.187);weight.rotation.y=-.35;
  front(weight,joint,.019,.035,0,0,0);
  front(weight,nickel,.020,.009,0,0,-.010);
  const head=group(arm,.070,.143,.094);
  head.rotation.y=-1.10;
  box(head,black,.022,.013,.045,0,0,0,.004);
  box(head,orange,.017,.008,.017,0,-.009,.007,.002);
  cyl(head,nickel,.0008,.0005,.004,0,-.015,.008,6);
  tube(head,chrome,[[.003,.004,.008],[.027,.008,.010],[.034,.016,.011]],.0012,8);
  merge(arm);

  // The printed label and groove cuts rotate, while the stylus and reflected
  // glints on the platter stay in world space. No texture requests at runtime.
  const grooves=canvas(1024,1024,(ctx,w,h)=>{
    ctx.translate(w/2,h/2);
    const r=w/2;
    const wax=ctx.createRadialGradient(0,0,0,0,0,r);
    wax.addColorStop(.28,'#ff3318');wax.addColorStop(.36,'#bc1505');
    wax.addColorStop(.92,'#f32b09');wax.addColorStop(1,'#ff6028');
    ctx.fillStyle=wax;ctx.fillRect(-r,-r,w,h);
    for (let j=0;j<42;j++){
      ctx.save();ctx.rotate(tau*j/42);
      ctx.fillStyle=j%3?'rgba(255,120,26,.09)':'rgba(60,0,0,.12)';
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.arc(0,0,r,0,.15+.12*Math.sin(112*j));
      ctx.fill();ctx.restore();
    }
    for (let i=155;i<498;i+=3){
      ctx.beginPath();ctx.arc(0,0,i,0,tau);
      ctx.lineWidth=(i%78===2)?3:.95;
      ctx.strokeStyle=i%2?'#7014007e':'#ff995278';ctx.stroke();
    }
    ctx.beginPath();ctx.arc(0,0,145,0,tau);ctx.fillStyle='#f6e5bf';ctx.fill();
    ctx.beginPath();ctx.arc(0,0,133,0,tau);ctx.strokeStyle='#cf3b26';ctx.lineWidth=2;ctx.stroke();
    ctx.rotate(-.20);ctx.fillStyle='#221b18';ctx.textAlign='center';
    ctx.font='900 84px Arial,sans-serif';ctx.fillText('A',0,-29);
    ctx.font='bold 17px monospace';ctx.fillText('LATE SWELL',0,59);
    ctx.font='16px monospace';ctx.fillText('33 ⅓ RPM',0,88);
  });
  grooves.anisotropy=8;
  const vinyl=group(deck,platterX,.123,0);
  vinyl.name='Late Swell';
  const resin=mat(0xfe3918,.18,.09,{transparent:true,opacity:.82,emissive:0x831003,emissiveIntensity:.8});
  cyl(vinyl,resin,.199,.200,.006,0,0,0,96);
  const stamped=mat(0xffffff,.32,.16,{map:grooves,emissive:0xffffff,emissiveMap:grooves,emissiveIntensity:.22});
  const print=new T.Mesh(new T.CircleGeometry(.198,96),stamped);
  print.rotation.x=-half;print.position.y=.00325;print.receiveShadow=true;vinyl.add(print);
  if(articulated)cyl(deck,chrome,.0035,.0035,.016,platterX,.128,0,24);
  else cyl(vinyl,chrome,.0035,.0035,.010,0,.008,0,24);
  torus(vinyl,resin,.199,.0014,0,.002,0,96).rotation.x=half;
  if(articulated){
    const reverse=canvas(1024,1024,(ctx,w,h)=>{
      ctx.drawImage(grooves.image,0,0);
      ctx.translate(w/2,h/2);
      ctx.beginPath();ctx.arc(0,0,146,0,tau);ctx.fillStyle='#171212';ctx.fill();
      ctx.beginPath();ctx.arc(0,0,132,0,tau);ctx.strokeStyle='#ffd288';ctx.lineWidth=3;ctx.stroke();
      ctx.fillStyle='#ffe7b1';ctx.textAlign='center';
      ctx.font='900 84px Arial,sans-serif';ctx.fillText('B',0,-29);
      ctx.font='bold 22px monospace';ctx.fillText('LATE SWELL',0,61);
      ctx.font='16px monospace';ctx.fillText('33 ⅓ RPM',0,90);
    });
    reverse.anisotropy=8;
    const back=print.clone();
    back.material=stamped.clone();back.material.map=back.material.emissiveMap=reverse;
    back.rotation.x=half;back.position.y=-.00325;vinyl.add(back);
    const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
    function animate(t){
      const cue=ease(t,0,.13)-ease(t,1.41,1.55);
      const sweep=.64*ease(t,.045,.32)-.54*ease(t,1.08,1.46);
      pivot.rotation.set(-.14*cue,sweep,0,'YXZ');
      // Clear the spindle first, then add height as the 20 cm radius tips up.
      const flip=pi*ease(t,.355,.995);
      const lift=.084*(ease(t,.235,.58)-ease(t,.77,1.13))+.16*Math.sin(flip);
      vinyl.position.y=.123+lift;
      // The record comes toward the viewer after it clears the spindle.
      vinyl.position.z=.65*lift*ease(lift,.016,.12);
      // Integrate a short linear spin-up into continuous 33⅓ RPM playback.
      const s=Math.max(0,t-1.13), turns=(s<.36?s*s/.72:s-.18)/1.8;
      vinyl.rotation.set(-flip,-tau*turns,0,'YXZ');
    }
    return {deck,animate};
  }
  hot(deck,'record');

  // Studio headphones laid on their padded ear cushions, headband behind them.
  const cans=group(scene,1.25,.8,.31);
  cans.name='Closed-back headphones';
  cans.rotation.y=-.25;
  ao(scene,1.25,.801,.329,.49,.25,.56);
  for(const side of [-1,1]){
    const pivot=group(cans,.091*side,.0703,.03);
    pivot.rotation.y=side*(half-.34);
    const cap=group(pivot,0,0,0);cap.scale.y=1.13;
    front(cap,black,.051,.030,0,0,.002,40);
    // Round cushions with a soft inner edge and a fine raised seam.
    torus(cap,leather,.044,.018,0,0,-.026,40);
    torus(cap,joint,.061,.0011,0,0,-.029,40);
    front(cap,joint,.059,.018,0,0,-.005,44);
    front(cap,leather,.057,.020,0,0,.009,44);
    torus(cap,nickel,.053,.0014,0,0,.018,44);
    front(cap,satin,.049,.003,0,0,.021,44);
    ball(cap,joint,.048,.048,.008,0,0,.022,32);
    front(cap,black,.024,.002,0,0,.030,32);
    torus(cap,satin,.024,.001,0,0,.031,36);
    const hoop=[];
    for(let i=0;i<=10;i++){
      const t=i*pi/10;
      hoop.push([side*.065*Math.sin(t),-.050*Math.cos(t),.004]);
    }
    tube(pivot,nickel,hoop,.0038,20);
    box(pivot,joint,.037,.032,.024,.076*side,0,.006,.005);
    for(let k of [-1,1]) {
      front(pivot,nickel,.005,.011,0,.056*k,.005,12);
      tube(cans,chrome,[[side*.122,.070+k*.011,-.099],[side*.120,.071+k*.011,-.072],[side*.118,.072+k*.011,-.039]],.0028,8);
    }
  }
  const arc=[];
  for(let i=0;i<=24;i++){
    const t=i*pi/24;
    arc.push([.122*Math.cos(t),.071-.015*Math.sin(t),-.080-.099*Math.sin(t)]);
  }
  // Wide leather-wrapped arc, with continuous rounded edges.
  const shell=new T.Shape();
  shell.moveTo(-.007,-.017);shell.lineTo(-.007,.017);
  shell.quadraticCurveTo(0,.024,.007,.017);shell.lineTo(.007,-.017);
  shell.quadraticCurveTo(0,-.024,-.007,-.017);
  const arch=new T.Mesh(new T.ExtrudeGeometry(shell,{
    steps:38,curveSegments:4,bevelEnabled:false,
    extrudePath:new T.CatmullRomCurve3(arc.map(p=>new T.Vector3(...p)))
  }),leather);
  arch.castShadow=arch.receiveShadow=true;cans.add(arch);
  tube(cans,satin,arc.map(([x,y,z])=>[x,y+.007,z]),.0015,32);
  const plug=[[-.114,.046,.038],[-.126,.038,.042],[-.131,.033,.045]];
  tube(cans,joint,plug,.0044,8);
  const wire=[...plug,[-.154,.014,.061],[-.17,.003,.091],[-.139,.003,.145],[-.036,.003,.151],[.033,.003,.12],[.106,.003,.138],[.164,.003,.130],[.172,.003,.086],[.16,.003,.049]];
  tube(cans,black,wire,.0024,60);
  const jack=group(cans,.16,.004,.049);
  jack.rotation.y=.29;
  front(jack,joint,.004,.021,0,0,-.01,12);
  front(jack,nickel,.002,.015,0,0,-.027,12);
  merge(cans);hot(cans,'headphones');
  return { deck, vinyl, speakers, headphones:cans, spin(angle){ vinyl.rotation.y=-angle; } };
};
