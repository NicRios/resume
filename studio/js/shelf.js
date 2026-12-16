;window.nrShelf=function nrShelf(K,animated=false){
  const {T,scene,group,mat,box,cyl,ball,torus,tube,canvas,hot,ao,merge}=K;
  const PI=Math.PI, tau=PI*2;
  let seed=109021;
  function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return(seed>>>0)/4294967296}
  function mesh(parent,g,m,x=0,y=0,z=0){
    const ob=new T.Mesh(g,m);
    ob.position.set(x,y,z);ob.castShadow=ob.receiveShadow=true;
    parent.add(ob);return ob
  }
  function rod(parent,m,a,b,r=.003,segments=7){
    const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5);
    const part=cyl(parent,m,r,r,u.distanceTo(v),mid.x,mid.y,mid.z,segments);
    part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());
    return part
  }
  function distress(ctx,w,h,range){
    const frame=ctx.getImageData(0,0,w,h),data=frame.data;
    for(let i=0;i<data.length;i+=4){
      const n=(rand()+rand()-1)*range;
      data[i]+=n;data[i+1]+=n;data[i+2]+=n;
    }
    ctx.putImageData(frame,0,0)
  }
  const bronze=mat(0x99643f,.45,.36),black=mat(0x201c19,.48,.28);
  const rear=-.139,front=.137;
  if(animated)return motorcycle();
  const shelf=group(scene,1.2,1.88,-.555);
  const oak=canvas(1024,192,(c,w,h)=>{
    c.fillStyle='#b17748';c.fillRect(0,0,w,h);
    for(let i=0;i<480;i++){
      let y=rand()*h, amp=1+rand()*4,phase=rand()*tau;
      c.beginPath();
      for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(phase+x*.008)*amp+Math.sin(x*.017+y*.019)*5+rand()*.7);
      c.lineWidth=rand()*.84+.3;
      c.strokeStyle=i%2?'rgba(70,33,13,.15)':'rgba(252,210,165,.17)';
      c.stroke();
    }
    distress(c,w,h,12);
  });
  const timber=mat(0xffffff,.62,0,{map:oak});
  box(shelf,timber,1.36,.049,.29,0,-.0245,0,.006);
  for(const x of [-.483,.483]){
    box(shelf,black,.027,.23,.011,x,-.164,-.138,.003);
    box(shelf,black,.026,.012,.2,x,-.055,-.043,.003);
    tube(shelf,black,[[x,-.266,-.133],[x,-.17,-.11],[x,-.095,-.044],[x,-.059,.051]],.006,10);
    for(const y of [-.261,-.097])cyl(shelf,bronze,.006,.006,.005,x,y,-.131,8).rotation.x=PI/2;
  }
  merge(shelf);

  // A pressed-paper diptych of a ridge and a record, printed in four inks.
  const print=group(scene,0,2.112,-.699);
  const artwork=canvas(1152,784,(c,w,h)=>{
    c.fillStyle='#f1dcb6';c.fillRect(0,0,w,h);
    c.save();c.translate(73,71);
    const rw=w-146,rh=h-142;
    c.beginPath();c.rect(0,0,rw,rh);c.clip();
    c.fillStyle='#e9c89a';c.fillRect(0,0,rw,rh);
    const circle=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()};
    circle(292,174,96,'#43362c');circle(324,157,96,'#e9c89a');
    circle(735,334,263,'#bc4725');
    c.fillStyle='#b84a25';c.fillRect(490,316,500,348);
    c.beginPath();c.moveTo(687,339);c.bezierCurveTo(775,312,893,152,1008,316);c.lineTo(1008,650);c.lineTo(390,650);c.fillStyle='#9f381b';c.fill();
    c.strokeStyle='#452819';c.lineWidth=2.3;
    for(let i=0;i<9;i++){
      c.beginPath();c.arc(576-i*4,386+i*14,355-i*13,-PI*.94,PI*.56);c.stroke();
    }
    c.fillStyle='#241f1d';c.beginPath();c.moveTo(-60,587);c.bezierCurveTo(150,236,651,9,901,684);c.lineTo(-60,675);c.fill();
    c.restore();
    c.strokeStyle='#b99b73';c.lineWidth=3;c.strokeRect(72,70,rw+2,rh+2);
    c.strokeStyle='#fff1c9';c.beginPath();c.moveTo(73,715);c.lineTo(1081,715);c.lineTo(1081,72);c.stroke();
    distress(c,w,h,17);
  });
  const frame=mat(0x271e1b,.59,.08);
  box(print,frame,.758,.537,.022,0,0,.011,.002);
  box(print,mat(0xffffff,.86,0,{map:artwork}),.72,.50,.003,0,0,.0235);
  for(const sign of [-1,1]){
    box(print,frame,.022,.498,.035,.369*sign,0,.022,.001);
    box(print,frame,.76,.021,.035,0,.259*sign,.022,.001);
  }
  merge(print);hot(print,'print');

  // Bound sleeves. The rotated lettering is drawn once for each spine.
  const volumes=group(scene,.675,1.881,-.552);
  const paper=mat(0xd1b993,.94),foil=mat(0xe6c591,.37,.31);
  const titles=[
    ['SURFACE',0xe5c89a,.057,.328],['NIGHT SHIFT',0x29423d,.06,.342],
    ['SINE',0xb59272,.043,.308],['PACIFIC',0xaa4631,.051,.303]
  ];
  let end=0;
  for(const [index,[name,col,w,h]] of titles.entries()){
    const d=.216-rand()*.02,ink=new T.Color(col);
    const wrap=mat(col,.88);
    const g=group(volumes,end+w/2,index===3?.0024:0,rand()*.012);
    if(index===3){g.rotation.z=.125;g.position.x+=.040}
    box(g,paper,w-.007,h-.009,d-.012,0,h/2,-.0005,.0015);
    for(const s of [-1,1])box(g,wrap,.004,h,d,s*(w-.004)*.5,h/2,0,.0009);
    const spine=canvas(160,1024,(c,width,height)=>{
      c.fillStyle='#'+ink.getHexString();c.fillRect(0,0,width,height);
      c.fillStyle=index===0?'#4a3c26':'#f5daad';
      c.fillRect(15,62,130,3);c.fillRect(15,74,130,1);
      c.font='bold 33px Georgia,serif';c.textAlign='center';c.fillText('0'+(index+1),80,139);
      c.translate(80,530);c.rotate(PI/2);
      c.font='bold 44px Georgia,serif';c.fillText(name.split('').join(' '),0,14,566);
      distress(c,width,height,22);
    });
    box(g,mat(0xffffff,.75,0,{map:spine}),w,h,.013,0,h/2,d/2-.003,.002);
    for(const y of [.022,.037])box(g,foil,w*.80,.00125,.001,0,y,d/2+.0036);
    end+=w+.002;
  }
  merge(volumes);hot(volumes,'albums');
  ao(scene,.795,1.881,-.551,.404,.32,.5);


  // Pothos. Each leaf is a thin folded shell with a curved tip and raised midrib.
  const pot=group(scene,1.124,1.881,-.499);
  const stone=mat(0xc8b295,.84),stalk=mat(0x495829,.75);
  const contour=[[.001,0],[.069,0],[.071,.008],[.078,.012],[.084,.032],[.094,.111],[.091,.153],[.083,.166],[.078,.166],[.077,.148]];
  mesh(pot,new T.LatheGeometry(contour.map(p=>new T.Vector2(...p)),36),stone);
  cyl(pot,mat(0x3a2b1a,.94),.079,.079,.013,0,.141,0,32);
  ao(scene,1.124,1.881,-.499,.338,.28,.60);
  const leafSkin=canvas(168,224,(c,w,h)=>{
    let bg=c.createLinearGradient(0,0,w,0);bg.addColorStop(0,'#6c792b');bg.addColorStop(.46,'#536321');bg.addColorStop(.51,'#47551c');bg.addColorStop(1,'#778834');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(const side of [-1,1]){
      c.strokeStyle='#95a44880';c.lineWidth=1.2;
      for(let i=1;i<13;i++){
        const y=i*18;c.beginPath();c.moveTo(w/2,y);c.quadraticCurveTo(w/2+18*side,y-11,w/2+86*side,y-45);c.stroke();
      }
    }
    c.fillStyle='#b2b45b';c.fillRect(w*.5-1,0,2,h);
    distress(c,w,h,24);
  });
  // Shared topology, one material even on the smallest leaf.
  const leaves=mat(0xffffff,.54,0,{map:leafSkin,side:T.DoubleSide});
  const positions=[],uv=[],indices=[];
  const n=10,m=10;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const u=i/n,s=2*j/m-1;
    const width=(.02+Math.pow(Math.sin(PI*(.14+.86*u)),.72))*(.51-.30*u);
    positions.push(width*s,-u+.132*Math.sin(Math.abs(s)*PI)*Math.exp(-11*u)-.048*u*u, .19*Math.sin(u*PI)-.18*Math.pow(u,4)-.116*Math.abs(s)*(.22+Math.sin(u*PI)));
    uv.push(j/m,1-u);
    if(i<n&&j<m){
      const a=i*(m+1)+j;
      indices.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2);
    }
  }
  const leafGeometry=new T.BufferGeometry();
  leafGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  leafGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  leafGeometry.setIndex(indices);leafGeometry.computeVertexNormals();
  function leaf(x,y,z,length,azimuth,tilt,rotation){
    const ob=mesh(pot,leafGeometry,leaves,x,y,z);
    ob.scale.setScalar(length);
    ob.rotation.set(tilt,azimuth,rotation,'YXZ');
  }
  for(let i=0;i<26;i++){
    const a=i*2.399963,r=.042+.096*i/26;
    const x=Math.sin(a)*r,z=Math.cos(a)*r,y=.284-.064*i/26+rand()*.044;
    tube(pot,stalk,[[x*.2,.132,z*.2],[x*.52,y-.014,z*.52],[x,y,z]],.00175,6);
    leaf(x,y,z,.083+rand()*.067,a,-.21-rand()*.78,rand()*.8-.4);
  }
  for(let branch=0;branch<3;branch++){
    const point=t=>[
      -.098+branch*.061+.034*Math.sin(t*8+branch*.88)-t*.046,
      .199-(.62-branch*.178)*t,
      .156+.033*Math.sin(6*t+branch*.54)
    ];
    const vine=[[0,.14,0],[-.015,.214,.11]];
    for(let i=0;i<18;i++)vine.push(point(i/17));
    tube(pot,stalk,vine,.0022,30);
    for(let i=0;i<9-branch*2;i++){
      const t=(i+.4)/(9-branch*2),[x,y,z]=point(t),sign=i%2?1:-1;
      const length=(1.17-t*.43)*(.083+rand()*.031),dx=(.017+rand()*.023)*sign;
      rod(pot,stalk,[x,y,z],[x+dx,y+.016,z+.022],.00155);
      leaf(x+dx,y+.016,z+.022,length,(rand()-.5)*1.17,-.07-rand()*.82,sign*(.17+rand()*.62));
    }
  }
  merge(pot);
  const {bike}=motorcycle();
  hot(bike,'moto');
  for(const x of [rear,front]){
    ao(scene,1.576+Math.cos(.31)*x,1.881,-.543+Math.sin(.31)*x,.107,.075,.81);
  }
  ao(scene,1.576,1.8808,-.543,.405,.152,.39);
  return {shelf,print,volumes,pot,bike}

  function motorcycle(){
    // Scale model. Dimensions local to the model in metres. Wheels rotate about Z.
    const model=group(scene,1.576,1.881,-.543);
    model.rotation.y=-.31;
    const bike=animated?group(model):model;
    const tire=mat(0x141313,.85,.02), enamel=mat(0x1c2123,.19,.44);
    const block=mat(0x514c48,.44,.57),nickel=mat(0xb6b3aa,.245,.63);
    const aluminum=mat(0xc3aa86,.29,.44),saddle=mat(0x6e3621,.72);
    const wire=(a,b,r=.003,m=black)=>rod(bike,m,a,b,r,7);
    const bend=(points,r,m)=>tube(bike,m,points,r,16);
    const disc=(x,y,z,r,thick,m,seg=22,parent=bike)=>{
      const item=cyl(parent,m,r,r,thick,x,y,z,seg);item.rotation.x=PI/2;return item;
    };
    const cy=.062,wheels=[];
    for(const x of [rear,front]){
      const isFront=x===front;
      const wheel=group(model,x,cy,0);
      wheel.name=isFront?'Front wheel':'Rear wheel';
      wheels.push(wheel);
      torus(wheel,tire,.049,.013,0,0,0,36);
      torus(wheel,enamel,.039,.0037,0,0,0,32);
      torus(wheel,aluminum,.042,.0012,0,0,.008,32);
      torus(wheel,nickel,.04,.0012,0,0,-.008,32);
      disc(0,0,0,.008,.039,block,22,wheel);
      for(const z of [-.021,.021])disc(0,0,z,.005,.004,nickel,8,wheel);
      for(let j=0;j<18;j++){
        const a=tau*j/18;
        rod(wheel,block,[.007*Math.cos(a+.83),.007*Math.sin(a+.83),j%2?.006:-.006],[.039*Math.cos(a),.039*Math.sin(a),0],.00075);
      }
      const r=isFront?.023:.018;
      disc(0,0,.008,r,.002,nickel,24,wheel);
      disc(0,0,.0096,r*.66,.0016,enamel,20,wheel);
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        disc(r*.81*Math.cos(a),r*.81*Math.sin(a),.0098,.0017,.001,block,6,wheel);
      }
      if(animated)merge(wheel);
      const mud=mesh(bike,new T.TorusGeometry(.065,.0037,6,26,1.77),enamel,x,cy,0);
      mud.rotation.z=isFront?.70:.76;mud.scale.z=3.45;
    }
    // Triangulated frame, telescopic fork, twin rear shocks.
    for(const side of [-1,1]){
      const z=side*.016;
      wire([rear,cy,z],[.006,.058,z],.005);
      wire([-.143,.147,z],[.086,.151,z],.005);
      wire([-.074,.143,z],[-.038,.056,z],.005);
      bend([[.084,.163,z],[.055,.086,z],[.036,.054,z],[-.041,.054,z]],.005,enamel);
      wire([rear,cy,z],[-.093,.147,z],.003,nickel);
      for(let i=0;i<7;i++){
        const u=i/11+.19;
        cyl(bike,block,.006,.006,.003,rear+.046*u,cy+.085*u,z,9).rotation.z=-.49;
      }
      wire([front,cy,z],[.073,.214,z],.004,nickel);
      wire([front,cy,z],[.109,.130,z],.0065,black);
      wire([.08,.197,z],[.096,.159,z],.0057,aluminum);
      bend([[.083,.196,0],[.066,.215,z*1.9],[.042,.209,z*3.13]],.0028,nickel);
      wire([.041,.208,z*3.13],[.051,.212,z*2.29],.004,tire);
    }


    // Low tank, enamel badge, stitched saddle and rear cowl.
    ball(bike,enamel,.064,.034,.039,.018,.156,0,24);
    ball(bike,enamel,.041,.021,.031,-.125,.152,0,20);
    ball(bike,saddle,.057,.013,.029,-.079,.155,0,18);
    cyl(bike,nickel,.009,.009,.004,.026,.19,0,16);
    for(let j=0;j<8;j++){
      const x=-.113+.009*j;
      bend([[x,.157,.024],[x,.166,.013],[x,.166,-.013],[x,.157,-.024]],.0011,saddle);
    }
    for(const sign of [-1,1]){
      ball(bike,aluminum,.012,.005,.00175,.021,.159,.038*sign,12);
      ball(bike,black,.009,.003,.00175,.021,.159,.039*sign,10);
      bend([[-.032,.148,.019*sign],[.001,.143,.036*sign],[.05,.146,.032*sign],[.072,.156,.019*sign]],.001,bronze);
    }
    // Ribbed air-cooled twin, polished crankcase and swept headers.
    disc(-.002,.084,0,.026,.062,block);
    disc(-.025,.078,0,.016,.054,black);
    for(const sign of [-1,1]){
      const bank=group(bike,sign*.023,.117,0);
      bank.rotation.z=-sign*.36;
      cyl(bank,black,.016,.016,.049,0,0,0,12);
      for(let j=0;j<7;j++)cyl(bank,nickel,.019,.019,.0025,0,-.014+j*.005,0,11);
      cyl(bank,block,.019,.018,.008,0,.021,0,12);
      disc(-.003,.082,sign*.032,.018,.004,nickel,24);
      disc(-.003,.082,sign*.035,.013,.003,block,18);
      disc(-.025,.078,sign*.031,.009,.005,nickel,12);
      wire([-.044,.055,sign*.014],[-.05,.057,sign*.048],.003,nickel);
      bend([[.034,.122,sign*.012],[.055,.089,sign*.027],[.043,.052,sign*.033],[.003,.042,sign*.034],[-.083,.044,sign*.034]],.0044,aluminum);
      wire([-.042,.039,sign*.036],[-.155,.069,sign*.036],.0084,block);
      wire([-.145,.066,sign*.036],[-.157,.069,sign*.036],.009,nickel);
      wire([-.157,.069,sign*.036],[-.165,.071,sign*.036],.006,black);
    }
    const tail=mat(0xae2516,.31,.17,{emissive:0x430900});
    ball(bike,tail,.006,.005,.013,-.166,.145,0,12);
    const frontLight=mat(0xe6c79c,.18,.18,{emissive:0x643515});
    ball(bike,black,.015,.016,.016,.104,.168,0,14);
    torus(bike,nickel,.0144,.002,.115,.168,0,22).rotation.y=PI/2;
    const lens=ball(bike,frontLight,.004,.013,.013,.116,.168,0,14);
    for(const side of [-1,1]){
      const z=.015*side;
      cyl(bike,black,.008,.008,.013,.079,.202,z,12).rotation.z=-.32;
      cyl(bike,nickel,.008,.008,.002,.081,.209,z,12).rotation.z=-.32;
    }
    const stand=group(model,-.017,.058,.012);
    stand.name='Kickstand';
    rod(stand,nickel,[0,0,0],[-.034,-.056,.043],.0026);
    merge(bike);
    if(!animated)return {bike}

    // A local, camera-facing glow keeps the two flashes inside the headlamp area.
    const map=canvas(256,256,c=>{
      c.translate(128,128);
      const glow=c.createRadialGradient(0,0,0,0,0,128);
      glow.addColorStop(0,'#fffef4');glow.addColorStop(.12,'#fff8cf');
      glow.addColorStop(.26,'#ffcd79a0');glow.addColorStop(.57,'#ff983937');
      glow.addColorStop(1,'#ff702000');
      c.fillStyle=glow;c.fillRect(-128,-128,256,256);
      c.scale(1,.055);c.fillRect(-128,-128,256,256);
    });
    const bloom=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,depthTest:false,toneMapped:false}));
    bloom.name='Headlight bloom';
    bloom.position.set(.119,.168,0);
    bloom.renderOrder=1;
    model.add(bloom);
    function animate(t){
      const u=Math.min(1,t/.31);
      stand.rotation.z=-1.09*(1+(u-1)**2*(2.3*u-1));
      // Integrate a smooth spin-up so wheel speed is independent of frame rate.
      const dt=Math.max(0,t-.18);
      const angle=-3.8*(dt-.28*(1-Math.exp(-dt/.28)));
      for(const wheel of wheels)wheel.rotation.z=angle;
      const pulse=start=>Math.max(0,Math.min(1,(t-start)/.028,(start+.195-t)/.055));
      const light=pulse(.065)+pulse(.35);
      lens.material.emissiveIntensity=1+24*light;
      bloom.material.opacity=light;
      bloom.scale.setScalar(.14*light);
      bloom.visible=light>0;
    }
    animate(0);
    return {bike:model,animate}
  }
};
