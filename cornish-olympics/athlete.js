// Articulated athletes in metres. All details, including bibs, share one skinned draw call.
export function createAthlete(T,style=0) {
  const root = new T.Group(), bones=[], pos=[], idx=[], rgb=[], joints=[], weights=[];
  const pi=Math.PI, d=pi/180, mix=(a,b,f)=>a+(b-a)*f, clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const [skin,shirt,shorts,spike,trim,hair]=[
    [0x87442d,0x1155ec,0x101831,0xff5211,0x71ecff,0x181213],
    [0xb77145,0xdf152b,0x121726,0xc3ff2f,0xfff8d1,0x241911],
    [0x673321,0xffc500,0x075337,0xfbffdf,0x005c35,0x181012],
    [0xe0a476,0xefefea,0x091b4a,0xe22a46,0xef003b,0x45281c],
    [0x6e3825,0x15bc75,0x0b251f,0xff8e04,0xeeff61,0x121013],
    [0xd79964,0x611ed3,0x271246,0xeeff19,0xffcced,0x181220],
    [0xc7875d,0xf57500,0x243657,0xf9ffff,0x151e2b,0x31241b],
    [0x8c4835,0x008e9c,0x0b2537,0xff4350,0xe5ffff,0x131416]
  ][style%8];
  const palette=new Map();
  function paint(c,brightness=1) {
    if(!palette.has(c)) palette.set(c,new T.Color(c));
    let k=palette.get(c);
    rgb.push(k.r*brightness,k.g*brightness,k.b*brightness);
  }
  function bone(parent,x,y,z) {
    let b=new T.Bone(); b.position.set(x,y,z); b.userData.index=bones.length;
    b.userData.origin=parent?parent.userData.origin.clone().add(b.position):b.position.clone();
    bones.push(b);
    if(parent)parent.add(b);
    return b;
  }
  const hip=bone(null,0,.965,0), back=bone(hip,0,0,0), skull=bone(back,0,.648,0);
  function vert(b,x,y,z,c,k,secondary,w=0) {
    let o=b.userData.origin; pos.push(o.x+x,o.y+y,o.z+z);
    paint(c,k); joints.push(b.userData.index,secondary?secondary.userData.index:0,0,0);weights.push(1-w,w,0,0);
  }
  const detail=style?12:20;
  // Elliptical cross sections. Parameters are y, forward radius, lateral radius, offsets and brightness.
  function loft(b,rings,c,n=detail,edit=null) {
    let start=pos.length/3;
    rings.forEach(([y,a,h,x=0,z=0,k=1],i)=>{
      for(let j=0;j<n;j++) {
        let u=Math.cos(2*pi*j/n), v=Math.sin(2*pi*j/n);
        let p={x:x+a*u,y,z:z+h*v,c,k,b2:null,w:0};
        if(edit) edit(p,u,v,i,j);
        vert(b,p.x,p.y,p.z,p.c,p.k,p.b2,p.w);
        if(i) {let m=start+n*i+j,l=start+n*i+(j+1)%n; idx.push(m-n,m,l,l,l-n,m-n);}
      }
    });
  }
  function oval(b,c,x,y,z,rx,ry,rz,k=1,n=style?8:12,steps=7,edit=null) {
    let r=[];
    for(let i=0;i<=steps;i++) {
      let a=pi*(i/steps-.5), s=Math.cos(a);
      r.push([y+ry*Math.sin(a),rx*s,rz*s,x,z,k]);
    }
    loft(b,r,c,n,edit);
  }
  function patch(b,c,v,k=1) {
    const m=pos.length/3;for(let p of v)vert(b,...p,c,k);
    idx.push(m,m+1,m+2,m+2,m+3,m);
  }
  loft(hip,[[-.098,.015,.055],[-.065,.092,.134,-.022],[-.01,.137,.17,-.025],[.053,.134,.158,-.025],[.116,.098,.139,-.01],[.119,.06,.09]],shorts);
  loft(back,[[.049,.099,.126,-.015],[.077,.132,.153,-.016],[.12,.122,.15,-.011],[.13,.122,.151,-.008],[.139,.126,.152,-.005,0,.76],[.161,.122,.149,-.004],[.212,.11,.145,-.005],[.303,.117,.166,-.007],[.39,.134,.187,-.004],[.449,.143,.199,.001],[.492,.136,.209,.003],[.541,.115,.208,.003],[.564,.096,.19,.003],[.598,.078,.13,.005],[.619,.063,.073,.006],[.62,.01,.051,.006]],shirt,style?24:40,(p,u,v,i)=>{
    if(i<4) {p.b2=hip;p.w=(4-i)*.19;}
    if(Math.abs(v)>.915 && i<11) p.c=shorts;
    if(Math.abs(v)>.866&&Math.abs(v)<.925&&i>=4&&i<12)p.c=trim;
    if(i>9&&Math.abs(v)>.90)p.c=skin;
    if(i>=11&&i<14&&Math.abs(v)>.80&&Math.abs(v)<.91)p.c=trim;
    if((i>=11&&u>.85)||(i>=13&&u<-.75)||i>=14){p.c=skin;p.k*=.86;}
    if(i===9)p.x+=u*Math.abs(v)*.015;
    if(i===6||i===7)p.k*=.93;
    p.k*=.87+.13*Math.abs(v);
      if(i>=4&&i<=9)p.k*=.96+.11*Math.sin(i*2.2+v*2.9);
      if(i===5||i===7)p.x+=.003*Math.cos(v*6.28+i*1.55);
  });
  // Front and back competition bibs following the curve of the ribs.
  for(let s of [-1,1]) {
    function plate(c,y1,y2,z1,z2,extra) {
      function pt(y,z){
        const x=.117+(y-.303)*.187, rz=.166+(y-.303)*.236;
        return [s*(x*Math.sqrt(1-z*z/(rz*rz))+.006+extra)-.007+(y-.303)*.05,y,s*z];
      }
      for(let i=0;i<4;i++){
        let a=mix(z1,z2,i/4), b=mix(z1,z2,(i+1)/4);
        patch(back,c,[pt(y1,a),pt(y2,a),pt(y2,b),pt(y1,b)]);
      }
    }
    plate(0xf7f8f2,.297,.432,-.095,.095,0);
    plate(0x182441,.412,.432,-.095,.095,.001);
    plate(0xff4b19,.296,.306,-.095,.095,.001);
    const numbers=[63,6,91,79,102,109,125,7,127,111];
    let chars=[1,style+1,7];
    chars.forEach((num,i)=>{
      let z=(1-i)*.049, col=0x101321, mask=numbers[num];
      const seg=[[.034,0,.008,.019],[.017,-.015,.034,.005],[-.017,-.015,.034,.005],[-.034,0,.008,.019],[-.017,.015,.034,.005],[.017,.015,.034,.005],[0,0,.008,.019]];
      seg.forEach(([a,q,h,w],j)=>{if(mask&(1<<j))plate(col,.357+a-h/2,.357+a+h/2,z+q-w,z+q+w,.002)});
    });
    for(let i=0;i<3;i++) plate(0xffffff,.417,.427,-.022+i*.016,-.012+i*.016,.002);
  }
  loft(back,[[.55,.082,.089,.014],[.59,.076,.075,.018,0,.72],[.65,.066,.065,.021,0,.68],[.71,.061,.06,.024],[.73,.05,.05,.025]],skin,14);
  // Angular jaw, brow, lips and cropped textured hair
  loft(skull,[[-.019,.022,.03,.084,0,.73],[-.007,.055,.053,.063,0,.82],[.018,.079,.071,.044],[.046,.097,.08,.029],[.078,.102,.086,.02],[.095,.099,.084,.018,0,.74],[.114,.105,.085,.017],[.148,.099,.083,.014],[.185,.08,.068,.01],[.202,.051,.049,.005],[.211,.008,.008,.003]],skin,detail,(p,u,v,i)=>{
    if(i<=2)p.y+=.03*(1-u);
    if(i>=3&&i<=7&&u>.4)p.x+=.016*(1-u);
    if(i===5&&u>.7)p.x-=.002;
  });
  loft(skull,[[.046,.009,.011,.127,0,.68],[.056,.015,.018,.129],[.064,.012,.014,.132],[.104,.008,.009,.119]],skin,10);
  oval(skull,skin,.119,.027,0,.005,.006,.027,.55,10,4);
  oval(skull,0x351818,.121,.029,0,.005,.002,.025,1,10,4);
  for(let s of [-1,1]) {
    oval(skull,skin,.011,.078,s*.084,.017,.031,.012,.92,9,5);
    oval(skull,skin,.015,.079,s*.095,.008,.016,.004,.53,7,5);
    oval(skull,0x241914,.111,.101,s*.036,.009,.005,.025,.9,10,4, p=>{p.x-=(Math.abs(p.z)-.034)*.35;p.y+=(Math.abs(p.z)-.034)*.16;});
    oval(skull,0xe1d1b5,.111,.088,s*.034,.006,.004,.014,.68,9,4,p=>p.x-=(Math.abs(p.z)-.034)*.34);
    oval(skull,0x161515,.116,.088,s*.032,.003,.005,.006,1,7,4);
  }
  let htop=(style===3||style===6)?.028:0;
  loft(skull,[[.081,.106,.085,.012],[.128,.108,.089,.012],[.165,.105,.09,.012],[.19+htop,.093,.081,.012],[.211+htop,.065,.059,.012],[.22+htop,.043,.046,.011],[.224+htop,.001,.001,.01]],hair,style?18:34,(p,u,v,i,j)=>{
    let noise=(Math.sin(i*75.41+j*13.18)*.5+.5);
    if(i===0) p.y+=u>.45?.074:u>.15?.037:u>-.2?.024:-.025;
    if(i===1) p.y+=.037*u;
    p.y+=noise*.004;p.x+=u*noise*.003;p.z+=v*noise*.003;p.k*=.74+noise*.9;
  });
  const limbs=[];
  for(let s of [1,-1]){
    let thigh=bone(hip,0,0,s*.097), calf=bone(thigh,0,-.446,0), foot=bone(calf,0,-.435,0);
    let upper=bone(back,0,.538,s*.201), fore=bone(upper,0,-.317,0), wrist=bone(fore,0,-.274,0), palm=bone(wrist,0,-.065,0);
    limbs.push({thigh,calf,foot,upper,fore,wrist,palm,s});
    // Quadriceps, hamstrings, knee caps and tights
    loft(thigh,[[-.485,.016,.015],[-.467,.05,.049],[-.446,.061,.054,.006],[-.408,.065,.059,.005],[-.366,.071,.065,.002],[-.318,.081,.076,.003],[-.263,.086,.078,.002],[-.182,.085,.075],[-.12,.065,.061]],skin,detail,(p,u,v,i)=>{
      if(i<=2){p.b2=calf;p.w=.45-.11*i;}
      if(v*s<-.35&&i===4) p.x+=.012;
      if(i>4)p.k*=.85+.13*(v*s);
      if(i===6)p.k*=.74;
    });
    loft(thigh,[[-.266,.091,.084,.001],[-.253,.094,.087,.002],[-.242,.094,.087,.002],[-.182,.106,.089,.002],[-.11,.112,.092,-.004],[-.045,.118,.091,-.011],[.003,.117,.085,-.015],[.055,.09,.07,-.018],[.081,.053,.047,-.017],[.087,.01,.01,-.016]],shorts,detail,(p,u,v,i)=>{
      if(i===1&&s*v>.52)p.c=trim;
      if(s*v>.91&&i>=2)p.c=shirt;
      if(i>=6){p.b2=hip;p.w=(i-5)*.17;}
      if(s*v<0)p.z+=s*.014;
    });
    loft(calf,[[-.474,.014,.014],[-.45,.032,.031],[-.416,.036,.03,-.006],[-.37,.036,.031,-.011],[-.296,.042,.035,-.011],[-.228,.054,.044,-.017],[-.163,.067,.053,-.021],[-.121,.067,.059,-.018],[-.074,.057,.053,-.013],[-.042,.055,.051,-.005],[-.008,.06,.055,.004],[.024,.054,.051],[.049,.014,.02]],skin,detail,(p,u,v,i)=>{
      if(i>=10){p.b2=thigh;p.w=.3+(i-10)*.18;}
      if(i>=6&&i<=8)p.z-=s*.004;
      if(i<3)p.k*=.83;
    });
    loft(calf,[[-.446,.041,.038,-.003],[-.403,.039,.036,-.007],[-.391,.04,.035,-.008],[-.385,.041,.036,-.009]],0xf6f6f2,14,(p,u,v,i)=>{if(i===2)p.c=shorts});
    // Racing spikes and raised carbon soles
    loft(foot,[[-.083,.122,.044,.058],[-.079,.136,.049,.061],[-.068,.142,.053,.061],[-.06,.142,.054,.061],[-.041,.138,.054,.061],[-.026,.122,.051,.049],[-.01,.089,.046,.022],[.011,.065,.042,.004],[.019,.05,.038,.001],[.019,.02,.021,0]],spike,style?16:24,(p,u,v,i)=>{
      if(i===0||i===1)p.c=0x23212a;
      if(i===2)p.c=0xfff5d3;
      if(i>6)p.c=shorts;
      if(u<.13)p.z*=.82;
      if(u>.62)p.y+=(u-.62)*.037;
      if(i>=3&&i<=5&&Math.abs(u-.13*(i-4))<.16)p.c=0xfeffec;
    });
    for(let j=0;j<3;j++)oval(foot,0xf5f5ed,.044+.017*j,.004-j*.006,0,.005,.005,.035,1,6,4);
    // Deltoid and biceps taper into elbow
    loft(upper,[[-.355,.014,.014],[-.338,.04,.04],[-.309,.047,.043,-.002],[-.278,.047,.045,.002],[-.24,.052,.049,.003],[-.199,.063,.055,.003],[-.157,.068,.055,.001],[-.112,.066,.057,-.007],[-.066,.077,.069,-.004],[-.025,.083,.075,-.003],[.008,.081,.074],[.043,.065,.061],[.064,.043,.044],[.076,.004,.008]],skin,detail,(p,u,v,i)=>{
      if(i<=2){p.b2=fore;p.w=.58-.14*i;}
      if(i>7){p.z-=s*.012;if(v*s<-.25){p.b2=back;p.w=.2;}}
      if(v*s<0)p.k*=.78;
      if(i===7)p.k*=.82;
      if(i===6)p.k*=1+.15*u;
      if(i>5)p.k*=1-.12*(Math.cos(4.4*v+i*.65));
    });
    loft(fore,[[-.301,.01,.011],[-.278,.03,.024],[-.235,.031,.026],[-.166,.036,.033,.004],[-.112,.043,.039,.006],[-.066,.051,.046,.005],[-.031,.05,.044,.003],[0,.047,.042],[.031,.029,.027],[.038,.008,.01]],skin,detail,(p,u,v,i)=>{
      if(i>=7){p.b2=upper;p.w=.18+(i-7)*.12;}
      if(v*s<0)p.k*=.8;
    });
    if(s===-1)loft(fore,[[-.272,.032,.029],[-.268,.033,.03],[-.24,.034,.03],[-.238,.033,.029]],shirt,14,(p,u,v,i)=>{if(i===1)p.c=trim});
    loft(wrist,[[-.126,.022,.022,.008],[-.112,.042,.03,.006],[-.081,.044,.032,.003],[-.047,.038,.026,.002],[-.014,.03,.024],[.009,.028,.023]],skin,12);
    for(let j=0;j<4;j++)oval(wrist,skin,.034-.019*j,-.092+.002*j,-s*.014,.012,.036-j*.002,.019,.92,7,4);
    oval(wrist,skin,.035,-.064,-s*.019,.018,.032,.018,.97,8,5);
  }
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setIndex(idx); g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.012});
  const mesh=new T.SkinnedMesh(g,mat);
  mesh.add(hip); mesh.bind(new T.Skeleton(bones)); mesh.frustumCulled=false; mesh.castShadow=true;mesh.receiveShadow=true;
  root.add(mesh);
  // Key frames store absolute sagittal angles for thigh, shin, shoe, upper arm and forearm.
  // Phase zero is ground contact under the leading hip. Opposite leg follows by half a cycle.
  const stride=[
    [0,33,-17,0,-28,57],
    [.05,18,-33,-2,-9,81],
    [.11,-2,-40,-14,19,111],
    [.18,-31,-49,-46,45,143],
    [.235,-42,-94,-77,52,154],
    [.30,-32,-132,-116,44,146],
    [.375,4,-142,-126,24,122],
    [.47,46,-93,-88,-8,84],
    [.57,74,-42,-54,-51,36],
    [.67,87,-14,-19,-81,1],
    [.74,86,-8,-12,-86,-6],
    [.82,78,14,5,-73,1],
    [.91,56,15,8,-49,24],
    [.97,43,-5,1,-36,45],
    [1,33,-17,0,-28,57]
  ];
  const grab=[
    [0,-94,-211], [.22,-105,-149],[.34,-111,-98],[.43,-149,-129],
    [.50,-191,-190],[.55,-212,-238],[.65,-260,-272],[.82,-341,-359],[1,-368,-330]
  ];
  const hurdleFront=[
    [0,62,-30,-38,-62,12,3],[.19,87,16,3,-84,-28,3],[.43,99,86,56,-99,-65,-3],
    [.59,95,83,67,-82,-43,1],[.77,63,55,34,-56,22,3],[1,31,-13,-3,-17,68,3]
  ];
  const hurdleRear=[
    [0,-28,-55,-45,39,127,3],[.21,-39,-99,-76,64,116,18],[.42,-20,-126,-109,82,94,52],
    [.60,24,-108,-80,72,108,65],[.8,60,-76,-60,36,111,39],[1,72,-32,-34,-10,75,4]
  ];
  const flightFront=[
    [0,57,-36,-39,-53,17,3],[.2,88,-18,-27,-93,-56,5],[.5,67,-41,-34,-168,-179,6],
    [.67,56,-34,-21,-211,-229,4],[.84,84,39,28,-245,-236,3],[1,89,77,64,-345,-329,2]
  ];
  const flightRear=[
    [0,-29,-53,-44,46,132,6],[.22,-50,-113,-86,92,160,6],[.46,-33,-82,-70,166,177,8],
    [.64,15,-55,-47,154,157,9],[.81,75,19,9,125,132,4],[1,89,74,61,19,36,3]
  ];
  function frame(keys,t) {
    let i=1; while(i<keys.length-1 && keys[i][0]<t)i++;
    const a=keys[i-1],b=keys[i],l=keys[Math.max(i-2,0)],r=keys[Math.min(i+1,keys.length-1)],dt=b[0]-a[0];
    const f=clamp((t-a[0])/dt),f2=f*f,f3=f2*f;
    let out=[];
    for(let j=1;j<a.length;j++){
      let da=(b[j]-l[j])*dt/(b[0]-l[0]), db=(r[j]-a[j])*dt/(r[0]-a[0]);
      out.push(a[j]+(3*f2-2*f3)*(b[j]-a[j])+(f3-2*f2+f)*da+(f3-f2)*db);
    }
    return out;
  }
  const start=[[49,-35,-58,1,3,1],[-13,-60,-62,1,3,1]];
  function pose({cycle=0,speed=0,mode='idle',t=0,lean=0,launch=1}={}) {
    cycle=(cycle%1+1)%1;t=clamp(t);
    let effort=smooth(speed/6.7), wave=Math.sin(2*pi*cycle), phase=cycle%.5;
    let h=.96, x=0, pitch=-3, yaw=0, gaze=-6, sway=0;
    let angles=[frame(stride,cycle),frame(stride,(cycle+.5)%1)];
    let ground=true;
    if(mode==='idle'){
      h=.953+Math.cos(t*2*pi)*.003;
      angles=[[9,-12,0,-9,14,2],[-3,-11,0,-5,14,2]];
    }else if(mode==='set'){
      ground=false;
      h=.856-.072*(1-t);x=-.56; pitch=-104+7.6*(1-t); gaze=-54-9*(1-t);
      angles=start.map(a=>a.slice());angles[0][0]+=10*(1-t);angles[1][1]-=10*(1-t);
    }else if(mode==='land'){
      ground=false;
      let k=smooth(t/.63);
      h=mix(.228,.139,k); pitch=-33-23*Math.sin(pi*t)+28*smooth((t-.5)*2);
      gaze=-26+17*smooth((t-.6)*2);
      // Brace the slide with both hands. Inverse kinematics keeps the palms above the sand.
      const dx=.15-.52*smooth(t/.9), dy=h+.538*Math.cos(pitch*d)-.084;
      const reach=Math.min(.655,Math.hypot(dx,dy)), angle=Math.atan2(dx,dy);
      const u=angle-Math.acos((reach*reach-.014432)/(.634*reach));
      const v=angle+Math.acos((reach*reach+.014432)/(.678*reach));
      angles=[1,-1].map(s=>[89+36*k,76-27*k,62-27*k,u/d,v/d,3]);
    }else if(mode==='jump'){
      ground=false;
      angles=[frame(flightFront,t),frame(flightRear,t)];
      h=.89+.088*Math.sin(pi*t)-.66*smooth((t-.724)/.276)+.076*Math.sin(pi*clamp((t-.89)/.11));
      pitch=2+12*Math.sin(pi*t)-35*smooth((t-.58)/.41);
      gaze=-3-21*t;
      yaw=12*Math.cos(pi*t)*Math.sin(pi*t);
    }else if(mode==='hurdle'){
      angles=[frame(hurdleFront,t),frame(hurdleRear,t)];
      ground=false;
      h=.894+.055*Math.sin(pi*t);
      pitch=-14-29*Math.sin(pi*t); gaze=-5-7*Math.sin(pi*t);
      yaw=-12*Math.sin(pi*t);
    }else if(mode==='throw'){
      const k=smooth(t/.47), follow=smooth((t-.49)/.32);
      const [arm,elbow]=frame(grab,t);
      let brace=smooth((t-.14)/.30);
      pitch=3+16*k-51*follow; yaw=-19*k+30*follow;gaze=8-4*follow;
      h=.895-.05*follow;
      angles=[
        [mix(-11,-29,brace)+64*follow,-41+11*follow,-36+32*follow,arm,elbow,5],
        [mix(40,28,brace)-36*follow,mix(-9,19,brace)-65*follow,2-14*follow,65+38*k-143*smooth((t-.30)/.30),108+4*k-95*follow,4]
      ];
    }else{
      const ease=mode==='carry'?0:(1-smooth(speed/8.5));
      pitch=-9-24*ease-24*lean+.9*Math.sin(4*pi*cycle);
      gaze=-5-11*ease-9*lean;
      yaw=9*Math.sin(2*pi*(cycle+.07))*effort;
      sway=3.4*wave*effort;
      for(let a of angles){
        a[0]=mix(6,a[0],.3+.7*effort);
        a[1]=mix(-10,a[1],.3+.7*effort);
        a[2]*=.3+.7*effort;
        a[3]=mix(-12,a[3],.43+.57*effort);
        a[4]=mix(34,a[4],.43+.57*effort);
      }
      h=mix(.928,.865+.112*Math.pow(Math.sin(pi*clamp((phase-.16)/.36)),2),effort);
      if(mode==='carry'){
        pitch=-3; gaze=3; yaw*=.55;
        angles[0][3]=-94+wave*3;
        angles[0][4]=-211-wave*2;
        angles[0][5]=4;
      } else if(launch<1) {
        const k=smooth(launch);
        pitch=mix(-104,pitch,k); gaze=mix(-54,gaze,k); yaw*=k; sway*=k;
        h=mix(.856,h,k); x=-.56*(1-k);
        angles=angles.map((row,i)=>[...row,-2.4].map((val,j)=>mix(start[i][j],val,k)));
      }
    }
    for(let i=0;i<2;i++){
      let {s,thigh,calf,foot,upper,fore,wrist}=limbs[i];
      let [a,b,c,u,v,e=-2.4]=angles[i];
      // Lift the trailing knee out to the side over the rail.
      let wide=mode==='hurdle'&&i===1;
      thigh.rotation.set(-s*e*d,0,a*d,'ZXY');
      calf.rotation.set(0,wide?s*e*.44*d:0,(b-a)*d,'ZYX');
      foot.rotation.set(0,0,(c-b)*d);
      upper.rotation.set(-s*(8+Math.abs(Math.sin(d*u))*4)*d,0,(u-pitch)*d,'ZXY');
      fore.rotation.set(s*10*d,0,(v-u)*d,'ZXY');
      wrist.rotation.set(0,s*.14,0);
      if(ground) {
        // A shoe rocks from heel to toe as the ankle passes the ball of the foot.
        const ankle=.446*Math.cos(a*d)+.435*Math.cos(b*d);
        const co=Math.cos(c*d),si=Math.sin(c*d);
        const sole=Math.max(.083*co+Math.max(-.162*si,.061*si),.068*co-.196*si);
        h=Math.max(h,ankle+sole-.003);
      }
    }
    // Lateral weight transfer, pelvic rotation and shoulder counter-rotation.
    const drive=(mode==='run'||mode==='sprint')?effort:0
    const load=wave*drive
    hip.rotation.set(.033*load,.066*Math.cos(cycle*2*pi)*drive,0)
    hip.position.set(x,h,.022*load)
    yaw-=4.1*Math.cos(cycle*2*pi)*drive
    sway-=2.2*load
    if(mode==='idle'){
      pitch+=.77*Math.sin(2*pi*t+style*.78)
      gaze+=.53*Math.sin(2*pi*t+style*.78)
    }
    back.rotation.set(sway*d,yaw*d,pitch*d,'ZXY');
    skull.rotation.set(-sway*.5*d,-yaw*d,(gaze-pitch)*d,'ZXY');
  }
  pose();
  return {root,pose,hand:limbs[0].palm};
}
