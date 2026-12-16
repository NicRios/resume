// Desktop objects, in metres. +Z points toward the user.
window.nrProps = function(K){
  const {T,scene,group,mat,box,cyl,ball,torus,tube,canvas,hot,ao,merge}=K;
  const tau=2*Math.PI;
  const graphite=mat(0x231f1f,.52,.09),paper=mat(0xf1ddbc,.79),ivory=mat(0xeadcc9,.49),brass=mat(0xb87a37,.34,.68);
  const put=(p,g,m,x=0,y=0,z=0)=>{
    const obj=new T.Mesh(g,m);
    obj.castShadow=obj.receiveShadow=true;
    obj.position.set(x,y,z);p.add(obj);return obj
  };
  const lathe=(p,m,path,segments=48)=>put(p,new T.LatheGeometry(path.map(a=>new T.Vector2(a[0],a[1])),segments),m);
  const ring=(p,m,r,d,y)=>{
    const o=torus(p,m,r,d,0,y,0);o.rotation.x=Math.PI/2;return o
  };
  function foggyTexture(w,h,paint,noise=6){
    return canvas(w,h,(ctx)=>{
      paint(ctx,w,h);
      const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
      let seed=97531;
      for(let i=0;i<data.length;i+=4){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const n=(seed/4294967296-.5)*noise;
        data[i]+=n;data[i+1]+=n;data[i+2]+=n;
      }
      ctx.putImageData(pixels,0,0);
    });
  }
  function decal(p,tex,width,height,x,y,z,up){
    tex.anisotropy=4;
    const o=put(p,new T.PlaneGeometry(width,height),mat(0xffffff,.79,0,{map:tex}),x,y,z);
    if(up)o.rotation.x=-Math.PI*.5;
    o.castShadow=false;
    return o;
  }
  // Porcelain. The recessed foot, rolled rim, interior and glazed handle are solid geometry.
  const cup=group(scene,-.89,.8,.12);
  cup.rotation.y=.21;
  const china=mat(0xf4e5d0,.29,.016);
  lathe(cup,china,[[0,.004],[.043,.004],[.044,.0005],[.051,.0005],[.052,.004],
    [.062,.007],[.067,.011],[.069,.017],[.069,.119],[.070,.134],[.0695,.137],
    [.067,.138],[.064,.136],[.063,.023],[.06,.018],[.056,.015],[0,.014]]);
  tube(cup,china,[[.063,.111,0],[.088,.116,0],[.108,.106,0],[.113,.077,0],[.105,.052,0],[.086,.039,0],[.065,.039,0]],.0082,32);
  const coffee=mat(0x231108,.215);
  cyl(cup,coffee,.0635,.063,.004,0,.113,0,56);
  ring(cup,mat(0x7e4228,.41),.062,.001,.115);
  merge(cup);hot(cup,'mug');
  ao(scene,-.89,.801,.12,.25,.23,.7);

  // Paperback and clothbound books. Title and artwork live on the bound geometry.
  const books=group(scene,-1.39,.8,.248);
  function volume(y,w,h,d,turn,tint,title,author,ink,jacket){
    const p=group(books,0,y,0);
    p.rotation.y=turn;
    const binding=mat(tint,.79);
    box(p,paper,w-.014,h-.008,d-.009,.001,h/2,0,.002);
    for(const q of [.002,h-.002])box(p,binding,w,.004,d,0,q,0,.0017);
    box(p,binding,w,h,.012,0,h*.5,d*.5-.006,.005);
    const titleMap=foggyTexture(768,108,(ctx,width,height)=>{
      ctx.fillStyle=tint;ctx.fillRect(0,0,width,height);
      ctx.fillStyle=ink;ctx.font='bold 39px Georgia,serif';ctx.textBaseline='middle';
      ctx.fillText(title,35,57,456);
      ctx.font='bold 17px sans-serif';ctx.textAlign='right';ctx.fillText(author,688,57,202);
      ctx.fillRect(708,24,2,60);ctx.beginPath();ctx.arc(729,54,7,0,tau);ctx.fill();
    },12);
    decal(p,titleMap,w-.014,h-.010,0,h/2,d*.5+.00032,false);
    if(jacket){
      const cover=foggyTexture(512,768,(ctx,W,H)=>{
        ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
        ctx.fillStyle=ink;ctx.beginPath();ctx.arc(268,363,168,0,tau);ctx.fill();
        ctx.fillStyle='#251b1a';
        for(let i=0;i<14;i++){
          let a=i*15;
          ctx.beginPath();ctx.moveTo(0,400+a);ctx.bezierCurveTo(200,510+a,335,208+a,512,325+a);
          ctx.lineTo(512,325+a+i);ctx.bezierCurveTo(335,208+a+i,200,510+a+i,0,400+a+i);ctx.fill();
        }
        ctx.textAlign='center';ctx.font='bold 84px Georgia,serif';ctx.fillText(title,256,120,432);
        ctx.font='bold 26px sans-serif';ctx.fillText(author,256,709,434);
      },18);
      const art=decal(p,cover,d-.006,w-.006,0,h+.00032,0,true);
      art.rotateZ(-Math.PI/2);
    }
  }
  volume(0,.336,.055,.245,-.025,'#374441','FOUNDATION','ISAAC ASIMOV','#ded6b5');
  volume(.055,.323,.044,.234,.081,'#c09f6c','SOLARIS','STANISŁAW LEM','#35221d');
  volume(.099,.304,.054,.221,-.126,'#a74720','DUNE','FRANK HERBERT','#ffdda4',true);
  merge(books);hot(books,'books');
  ao(scene,-1.39,.801,.248,.56,.41,.7);

  // Journal with ivory text block, spine, elastic, brass ferrule and hexagonal pencil.
  const note=group(scene,-.651,.80,.352);
  note.rotation.y=-.13;
  const cloth=mat(0xb9996f,.83),thread=mat(0x5f4435,.82);
  box(note,paper,.241,.018,.299,0,.013,0,.005);
  for(const y of [.0025,.024])box(note,cloth,.25,.005,.31,0,y,0,.0023);
  box(note,cloth,.019,.026,.31,-.116,.0133,0,.007);
  box(note,thread,.006,.027,.313,.101,.014,0,.0023);
  box(note,brass,.01,.001,.026,-.024,.015,.158);
  box(note,thread,.0013,.0008,.302,-.106,.0265,0);
  const pencil=group(note,-.009,.034,-.009);
  pencil.rotation.order='YXZ';pencil.rotation.y=-.44;pencil.rotation.z=Math.PI*.5;
  const shaft=cyl(pencil,graphite,.008,.008,.172,0,0,0,6);
  shaft.rotation.y=.55;
  cyl(pencil,brass,.0084,.0084,.014,0,-.089,0,22);
  cyl(pencil,thread,.0078,.0078,.011,0,-.101,0,22);
  cyl(pencil,paper,.0016,.008,.023,0,.0975,0,16);
  cyl(pencil,graphite,.00025,.0017,.006,0,.112,0,15);
  merge(note);hot(note,'notebook');
  ao(scene,-.651,.801,.352,.397,.47,.54);

  // Warm dimmable lamp. Textured gradients describe light through opal glass.
  const lamp=group(scene,-1.21,.8,-.22);
  function opal(stops,color,light){
    const map=foggyTexture(128,256,(ctx,w,h)=>{
      const gradient=ctx.createLinearGradient(0,0,0,h);
      stops.forEach(pair=>gradient.addColorStop(...pair));
      ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    },5);
    return mat(color,.31,.025,{emissive:light,emissiveMap:map});
  }
  const shade=opal([[0,'#641808'],[.18,'#942c05'],[.50,'#fd6a1b'],[.82,'#ffa244'],[1,'#ffd098']],0xb54d23,0xff9955);
  const stem=opal([[0,'#ffbf77'],[.08,'#ff852a'],[.35,'#943000'],[1,'#641609']],0xc75a20,0xf57e34);
  const bead=mat(0xffedd2,.26,0,{emissive:0xffdd99});
  const rim=mat(0xff9c35,.36,.11,{emissive:0xff862c});
  cyl(lamp,graphite,.067,.064,.008,0,.004,0);
  lathe(lamp,stem,[[.056,.007],[.066,.008],[.069,.015],[.062,.186],[.061,.196],[.057,.199],[0,.199]]);
  ball(lamp,bead,.056,.056,.056,0,.23,0,32);
  const dome=[[.155,.238],[.157,.239],[.157,.243]];
  for(let i=1;i<=18;i++){
    const phi=i*Math.PI/36;
    dome.push([.157*Math.cos(phi),.243+.122*Math.sin(phi)]);
  }
  lathe(lamp,shade,dome,64);
  cyl(lamp,bead,.154,.154,.0015,0,.24,0,48);
  ring(lamp,rim,.155,.0019,.24);
  cyl(lamp,brass,.014,.017,.004,0,.366,0,32);
  for(const m of [bead,shade,stem,rim])m.userData.keep=true;
  merge(lamp);hot(lamp,'lamp');
  lamp.traverse(item=>{item.castShadow=false});
  ao(scene,-1.21,.801,-.22,.248,.235,.56);
  const cord=mat(0x28221d,.79);
  tube(scene,cord,[[-1.22,.815,-.28],[-1.27,.805,-.375],[-1.246,.805,-.48],[-1.24,.794,-.561],[-1.25,.44,-.602]],.0045,24);
  function illuminateLamp(b){
    bead.emissiveIntensity=b*2.75;
    shade.emissiveIntensity=b*1.07;
    stem.emissiveIntensity=b*.78;
    rim.emissiveIntensity=b*1.54;
  }
  illuminateLamp(1);

  // Tapered ergonomic shell with separated buttons, scroll wheel and woven pad.
  const mouse=group(scene,.649,.8,.271); mouse.rotation.y=-.041;
  const mouseSurface=foggyTexture(384,320,(ctx,w,h)=>{
    ctx.fillStyle='#322a28';ctx.fillRect(0,0,w,h);
  },28);
  box(mouse,mat(0x342b29,.86),.43,.007,.354,0,.0036,.011,.003);
  decal(mouse,mouseSurface,.424,.348,0,.00731,.011,true);
  const top=group(mouse,.016,.008,.012);top.rotation.y=.16;
  function oval(rows,material){
    const xyz=[],uv=[],ids=[],n=32;
    rows.forEach(([h,rx,rz,shift],i)=>{
      for(let j=0;j<n;j++){
        const a=j*tau/n, s=Math.sin(a),c=Math.cos(a),k=.5+.5*s;
        const oval=v=>Math.sign(v)*Math.pow(Math.abs(v),.78);
        xyz.push(rx*oval(c)*(.93+.1*s),h,rz*oval(s)+shift);
        uv.push(.5+.5*c,k);
        if(i){
          const p=(i-1)*n+j, q=(i-1)*n+(j+1)%n;
          ids.push(p,p+n,q,q,p+n,q+n)
        }
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ids);geo.computeVertexNormals();return put(top,geo,material)
  }
  oval([[0,.044,.074,0],[.006,.054,.083,0],[.012,.055,.085,0]],graphite);
  oval([[.008,.055,.085,0],[.015,.057,.087,0],[.022,.055,.085,0],[.03,.053,.078,.004],[.042,.048,.064,.008],[.053,.038,.045,.014],[.06,.022,.026,.016],[.062,0,0,.017]],ivory);
  tube(top,graphite,[[0,.023,-.084],[0,.038,-.065],[0,.05,-.041],[0,.055,-.024],[0,.06,-.006]],.0008,14);
  const wheel=cyl(top,graphite,.013,.013,.0096,0,.048,-.041,24);wheel.rotation.z=Math.PI/2;
  merge(mouse);hot(mouse,'mouse');
  ao(scene,.649,.801,.261,.65,.5,.49);ao(mouse,.018,.00753,.013,.201,.296,.81);

  // Single indexed mesh and a single key legend atlas for all keycaps.
  const keys=group(scene,0,.80,.275);
  const rows=[
    ['ESC','1','2','3','4','5','6','7','8','9','0','−','=','BKSP:2'],
    ['TAB:1.5','Q','W','E','R','T','Y','U','I','O','P','[',']','\\:1.5'],
    ['CAPS:1.75','A','S','D','F','G','H','J','K','L',';',"'",'RETURN:2.25'],
    ['SHIFT:2.25','Z','X','C','V','B','N','M',',','.','/','SHIFT:1.75','↑'],
    ['CTRL:1.25','OPT:1.25','CMD:1.25',' :5.75','CMD:1.25','FN:1.25','←','↓','→']
  ];
  const pitch=.0398, halfW=.306,halfD=.105;
  box(keys,mat(0xb8ab97,.48,.20),.629,.024,.228,0,.014,0,.009);
  box(keys,ivory,.627,.025,.225,0,.022,0,.008);
  box(keys,graphite,.608,.006,.204,0,.033,0,.0028);
  const xyz=[],col=[],uv=[],ids=[];
  const atlas=canvas(2048,768,(ctx,W,H)=>{
    ctx.fillStyle='#ede7d9';ctx.fillRect(0,0,W,H);
    rows.forEach((row,i)=>{
      let offset=-.5*15*pitch;
      row.forEach((raw,j)=>{
        const [key,slots]=raw.split(':');
        const w=pitch*Number(slots||1),x=offset+w/2,z=pitch*(i-2);
        const left=((x+halfW)/(2*halfW))*W, down=((z+halfD)/(2*halfD))*H;
        const fn=key.length>1||i===4||['←','↑','↓','→'].includes(key);
        const esc=key==='ESC';
        ctx.fillStyle=esc?'#ed4422':fn?'#c2b8a6':'#f5f1e4';
        ctx.fillRect(left-w*W/1.223,down-pitch*H/.419,w*W/.611,pitch*H/.209);
        ctx.fillStyle=esc?'#fff9ed':'#2d2927';
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font=key.length>1?'600 23px Arial':'600 38px Arial';ctx.fillText(key,left,down,Math.max(65,w*W/.612-31));

        const first=xyz.length/3,perimeter=16;
        const shells=[[.036,.001,.004,.57],[.047,.003,.005,.72],[.051,.0037,.005,.87],[.053,.0057,.004,1]];
        shells.forEach(([h,inset,rad,shade],s)=>{
          const hw=w/2-inset,hd=pitch/2-inset;
          for(let k=0;k<perimeter;k++){
            const corner=k>>2,theta=(corner+(k%4)/3)*Math.PI/2;
            const dx=(corner===0||corner===3?1:-1)*(hw-rad)+rad*Math.cos(theta);
            const dz=(corner<=1?1:-1)*(hd-rad)+rad*Math.sin(theta);
            xyz.push(x+dx,h,z+dz);
            uv.push((x+dx+halfW)/(2*halfW),1-(z+dz+halfD)/(2*halfD));
            col.push(shade,shade,shade);
            const p=first+s*perimeter+k,q=first+s*perimeter+(k+1)%perimeter;
            if(s)ids.push(p-perimeter,p,q-perimeter,q-perimeter,p,q);
            if(s===3)ids.push(first+perimeter*4,q,p);
          }
        });
        xyz.push(x,.0528,z);col.push(1,1,1);
        uv.push((x+halfW)/(2*halfW),1-(z+halfD)/(2*halfD));
        offset+=w;
      })
    })
  });
  atlas.anisotropy=4;
  const caps=new T.BufferGeometry();
  caps.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  caps.setAttribute('color',new T.Float32BufferAttribute(col,3));
  caps.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  caps.setIndex(ids);caps.computeVertexNormals();
  put(keys,caps,mat(0xffffff,.63,.03,{map:atlas,vertexColors:true}));
  const lead=[[-.214,.824,.167],[-.22,.805,.086],[-.275,.805,-.08],[-.272,.805,-.23],[-.226,.805,-.38],[-.266,.805,-.535],[-.26,.75,-.591]];
  tube(scene,cord,lead,.0046,40);
  merge(keys);hot(keys,'keyboard');
  ao(scene,0,.801,.275,.91,.358,.69);
  return {lamp:illuminateLamp}
};
