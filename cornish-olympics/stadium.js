import {gravyPool} from './pastry.js'
// Stadium coordinates in metres. Static geometry is collected by material for mobile rendering.
export function makeStadium(T, scene, kind, renderer, bakery) {
  const race = kind==='sprint' || kind==='hurdles', jump=kind==='jump', end=kind==='hurdles'?110:100;
  let seed = 72699;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const pi=Math.PI, cos=Math.cos, sin=Math.sin, pick=a=>a[Math.floor(rand()*a.length)];
  const compact=typeof window!=='undefined' && Math.min(innerWidth,innerHeight)<640;
  const tex=(w,h,paint)=>{
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const g=c.getContext('2d'); paint(g,w,h);
    const map=new T.CanvasTexture(c);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  };
  const skyNoise=tex(256,256,(g,w,h)=>{
    const d=g.createImageData(w,h);
    for(let i=0;i<d.data.length;i+=4){
      d.data[i]=d.data[i+1]=d.data[i+2]=rand()*256;d.data[i+3]=255;
    }
    g.putImageData(d,0,0);
  });
  skyNoise.colorSpace=T.NoColorSpace; skyNoise.anisotropy=1;
  scene.background=new T.Color(0xb8d7e3);
  scene.fog=new T.FogExp2(0xc5d4e3,.0068);
  const sky=new T.Mesh(new T.SphereGeometry(225,24,12),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{cloud:{value:skyNoise}},
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:`uniform sampler2D cloud;
    varying vec3 dir;
    void main(){
      vec3 D=normalize(dir);
      vec3 sun=normalize(vec3(-45.,38.,-25.));
      float a=max(0.,dot(D,sun));
      vec3 col=mix(vec3(.77,.85,.91),vec3(.045,.235,.50),pow(clamp(D.y,0.,1.),.46));
      vec2 q=.105*D.xz/(.13+max(0.,D.y))*vec2(.45,1.);
      float n=texture2D(cloud,q).x*.43+texture2D(cloud,q*1.97).x*.29+texture2D(cloud,q*4.).x*.18+texture2D(cloud,q*8.).x*.10;
      col=mix(col,vec3(1.,.969,.94),smoothstep(.48,.76,n)*.7);
      col+=vec3(1.,.7,.4)*(.34*pow(a,6.)+.65*pow(a,100.)+2.*pow(a,600.));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }));
  sky.material.addEventListener('dispose',()=>skyNoise.dispose());
  sky.frustumCulled=false; sky.renderOrder=-10; scene.add(sky);
  const sun=new T.DirectionalLight(0xffe2ba,2.65);
  sun.castShadow=true;
  const r=compact?10:14, sc=sun.shadow.camera;
  sc.left=-r;sc.right=r;sc.top=r;sc.bottom=-r;sc.near=33;sc.far=95;sc.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(compact?1024:2048);
  sun.shadow.bias=-.00016; sun.shadow.normalBias=.012;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const fill=new T.DirectionalLight(0xdeeeff,.64);fill.position.set(.6,.35,1);
  scene.add(sun,sun.target,new T.HemisphereLight(0xe2efff,0xffd2bd,1.78),fill);
  let elapsed=0;
  const dynamics=[];
  function update(x,dt=0){
    elapsed+=Math.min(.1,dt);
    for(const f of dynamics)f(elapsed);

    // Follow the runner continuously to maintain constant shadow density.
    const pos=x;
    sun.position.set(pos-45,38,-25);sun.target.position.set(pos,0,0);
  }
  update(0,0);
  const bucket=(map=null,baked=false)=>{
    const mat=baked?new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide}):new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
    return {p:[],c:[],uv:[],mat,baked};
  };
  const flush=b=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.computeVertexNormals();
    b.p=b.c=b.uv=null;
    return geo;
  };
  const colors=new Map();
  function panel(b,a,d,e,f,col=0xffffff,u=1,v=1,u0=0,v0=0){
    if(!colors.has(col)) colors.set(col,new T.Color(col));
    const c=colors.get(col);
    b.p.push(...a,...d,...e,...a,...e,...f);
    b.uv.push(u0,v0,u,v0,u,v,u0,v0,u,v,u0,v);
    for(let k=0;k<6;k++) b.c.push(c.r,c.g,c.b);
  }
  const solid=bucket(), stands=bucket(null,true);
  function slab(b,x,y,z,w,d,c,u=1,v=1){
    panel(b,[x,y,z+d],[x+w,y,z+d],[x+w,y,z],[x,y,z],c,u,v);
  }
  function box(b,x,y,z,w,h,d,c){
    const l=x-w/2,r=x+w/2,t=y+h/2,o=y-h/2,a=z+d/2,k=z-d/2;
    slab(b,l,t,k,w,d,c);
    panel(b,[r,o,k],[l,o,k],[l,t,k],[r,t,k],c);
    panel(b,[l,o,a],[r,o,a],[r,t,a],[l,t,a],c);
    panel(b,[r,o,a],[r,o,k],[r,t,k],[r,t,a],c);
    panel(b,[l,o,k],[l,o,a],[l,t,a],[l,t,k],c);
    panel(b,[l,o,k],[r,o,k],[r,o,a],[l,o,a],c);
  }
  const grain=(amount,base=205)=>tex(512,512,(g,w,h)=>{
    const img=g.createImageData(w,h);
    for(let i=0;i<img.data.length;i+=4){
      const lum=base+amount*(rand()+rand()-1);
      img.data[i]=lum;img.data[i+1]=lum;img.data[i+2]=lum;img.data[i+3]=255;
    }
    g.putImageData(img,0,0);
  });
  const track=bucket(grain(72,222)), grass=bucket(grain(83,208)), sand=bucket(grain(90,218));
  // Scuffed lanes, short blades of grass and grains of sand break the flat surface at low angles.
  function details(mat,count,long,angle,opacity){
    const g=mat.map.image.getContext('2d');
    g.lineCap='round';
    for(let i=0;i<count;i++){
      const x=rand()*512,z=rand()*512,a=angle+.7*(rand()-.5),l=long*rand();
      g.strokeStyle=rand()>.43?'#121212':'#ffffff';
      g.globalAlpha=rand()*opacity;g.lineWidth=.6+rand()*2.2;
      g.beginPath();g.moveTo(x,z);g.lineTo(x+cos(a)*l,z+sin(a)*l);g.stroke();
    }
    g.globalAlpha=1;
  }
  details(track.mat,1800,16,0,.16);details(grass.mat,9000,8,1.4,.35);details(sand.mat,3000,7,.5,.22);
  solid.mat.polygonOffset=true;solid.mat.polygonOffsetFactor=-.55;solid.mat.polygonOffsetUnits=-1;
  const white=0xfffdf7, tar=0xdf533c, tarAlt=0xdf503a;
  for(let i=-9;i<24;i++) slab(grass,8*i,-.022,-59,8,99,i%2?0x72ab43:0x80b84d,3,38);
  const centreZ=race?-14:-8,rad=race?14:21;
  // The far straight and both bends are visible from track level.
  for(let lane=0;lane<8;lane++){
    const z=(lane-3)*1.22-.61, radius=rad+z;
    const tint=lane%2?tar:tarAlt;
    for(let j=0;j<2;j++){
      const cz=centreZ+(j?-radius-1.22:radius);
      slab(track,-10,-.002,cz,135,1.22,tint,79,.714);
      slab(solid,-10,.0001,cz-.024,135,.048,white);
      if(lane===7&&!j||lane===0&&j) slab(solid,-10,.0001,cz+1.196,135,.048,white);
      for(let s=0;s<36;s++){
        const pt=(a,d,y)=>[(j?125:-10)+(j?1:-1)*sin(a*pi/36)*(radius+d),y,centreZ+cos(a*pi/36)*(radius+d)];
        panel(track,pt(s,0,-.002),pt(s+1,0,-.002),pt(s+1,1.22,-.002),pt(s,1.22,-.002),tint);
        panel(solid,pt(s,-.024,.001),pt(s+1,-.024,.001),pt(s+1,.024,.001),pt(s,.024,.001),white);
        if(lane===7) panel(solid,pt(s,1.196,.001),pt(s+1,1.196,.001),pt(s+1,1.244,.001),pt(s,1.244,.001),white);
      }
    }
  }
  const numerals=bucket(tex(1024,128,(g,w,h)=>{
    g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.font='bold 116px Arial';
    for(let i=0;i<10;i++)g.fillText(''+i,102.4*(i+.5),69);
  }));
  numerals.mat.alphaTest=.35;numerals.mat.polygonOffset=true;numerals.mat.polygonOffsetFactor=-1;
  // White numbers on navy enamel for distance boards, legible in a tracking view.
  const boardNumber=(value,x,y,z,w,h)=>{
    const str=String(value), width=w/str.length;
    for(let j=0;j<str.length;j++){
      const digit=Number(str[j]),a=x-w/2+j*width;
      panel(numerals,[a,y,z],[a+width,y,z],[a+width,y+h,z],[a,y+h,z],0xffffff,(digit+1)/10,1,digit/10,0);
    }
  };
  const number=(n,x,z,size)=>{
    const str=String(n);
    for(let i=0;i<str.length;i++){
      const d=+str[i],l=z+(i-str.length/2)*size*.69;
      panel(numerals,[x-size/2,.006,l],[x-size/2,.006,l+size*.69],[x+size/2,.006,l+size*.69],[x+size/2,.006,l],white,(d+1)/10,1,d/10,0);
    }
  };
  if(race){
    slab(solid,-.05,.002,-4.27,.05,9.76,white);
    slab(solid,end,.002,-4.27,.075,9.76,white);
    for(let i=0;i<8;i++){
      const z=(i-3)*1.22;
      number(i+1,-1.6,z,1.18);number(i+1,end+.96,z,1.13);
      for(let m=0;m<10;m++){
        slab(solid,13.72+m*9.14,.003,z-.6,.056,.143,0x92dfe9);
        slab(solid,13.72+m*9.14,.003,z+.46,.056,.143,0x92dfe9);
        slab(solid,10*m+5,.0025,z-.595,.045,.17,0xffb83d);
      }
      for(let m=0;m<5;m++)slab(solid,end-5+m,.0025,z-.585,.04,.18,white);
    }
    box(solid,57,.015,-4.325,134,.05,.08,white);
    for(let z of [-4.72,5.9]){
      box(solid,end,.86,z,.048,1.72,.048,white);
      box(solid,end,1.57,z,.052,.17,.052,0xe33e34);
      box(solid,end,.08,z,.38,.16,.4,0x233348);
    }
  }else{
    const width=jump?1.22:4, edge=jump?38:30;
    slab(track,-9,-.001,-width/2-.25,edge+9,width+.5,tar, (edge+9)/1.7,(width+.5)/1.7);
    for(const sign of [-1,1]){
      slab(solid,-9,.002,sign*width/2-.024,edge+9,.048,white);
      for(let i=0;i<edge;i+=5){
        slab(solid,i,.003,sign*width/2-.09,.05,.18,white);
      }
    }
    if(jump){
      slab(solid,35.8,.004,-.61,.2,1.22,white);slab(solid,36,.004,-.61,.095,1.22,0x313752);
      slab(solid,37.88,-.017,-1.63,10.24,3.26,0xe4eceb);
      const pool=gravyPool()
      if(renderer.software)scene.userData.gravy=pool
      else {
        const texture=new T.DataTexture(new Uint8Array(pool.buffer),256,256)
        texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.LinearFilter;texture.needsUpdate=true
        const moat=bucket(texture)
        slab(moat,36.08,.006,-1.48,1.92,2.96)
        const mesh=new T.Mesh(flush(moat),moat.mat);mesh.receiveShadow=true;scene.add(mesh)
      }
      // Air bubbles rising to the surface and bursting.
      const bubbleGeo=new T.SphereGeometry(1,7,5)
      const bubbleMat=new T.MeshStandardMaterial({color:0xbb641e,roughness:.25})
      for(let q=0;q<33;q++){
        const bubble=new T.Mesh(bubbleGeo,bubbleMat),size=.02+rand()*.088
        bubble.castShadow=true;bubble.userData.bubble=true
        bubble.position.set(36.2+rand()*1.66,.002,2.72*rand()-1.36)
        scene.add(bubble)
        const delay=rand()
        dynamics.push(t=>{
          const rise=(t*.83+delay)%1
          const r=size*(rise<.82?.4+rise*.744:1-(rise-.82)/.18)
          bubble.scale.set(r,r*.68,r)
        })
      }
      slab(sand,38,-.002,-1.5,10,3,0xffbd54,6,2);
      for(let i=0;i<42;i++)slab(solid,38+i*.235,.0002,-1.5,.004,3,0xe8972f);
      box(solid,43,.145,-1.82,10,.29,.13,0x133873);
      for(let i=0;i<100;i++){
        const h=i%10===0?.22:i%5===0?.13:.07;
        box(solid,38+.1*i,.29-h*.5,-1.745,.02,h,.03,white);
        if(i%10===0)boardNumber(2+i/10,38.21+i*.1,.01,-1.723,i<80?.21:.34,.238);
      }
      for(let s of [-1,1])box(solid,36,.1,s*.98,.12,.2,.29,0xfff3d2);
    }else{
      slab(solid,29.93,.002,-2.25,.07,4.5,white);
      for(let s of [-1,1]){
        const f=(x,w)=>[22+x,-.012,s*(x*.258+w)];
        panel(solid,f(8,0),f(114,0),f(114,.075),f(8,.075),white);
      }
      for(let m=40;m<=100;m+=10){
        const pt=(a,r)=>[22+cos(a*.0252)*r,-.009,sin(a*.0252)*r];
        for(let a=-10;a<10;a++){
          panel(solid,pt(a,m+8),pt(a+1,m+8),pt(a+1,m+8.075),pt(a,m+8.075),white);
        }
        for(let s of [-1,1]){
          number(m,30+m,s*3.5,1.3);
          if(s<0){
            box(solid,30+m,.238,-5.23,1.02,.52,.4,0x133873);
            boardNumber(m,30+m,.025,-5.014,m<100?.68:.95,.455);
          }
          box(solid,30+m,.33,s*4.9,.042,.72,.042,white);
          box(solid,30+m+.17,.58,s*4.9,.34,.21,.035,0xf37829);
        }
      }
    }
  }
  const hurdles=[];
  if(kind==='hurdles'){
    for(let i=0;i<8;i++){
      const lane=[];hurdles.push(lane);
      for(let j=0;j<10;j++){
        const bar=new T.Group()
        const bun=bakery.pastry(bar,1.21,true)
        bun.rotation.y=-1.025
        bun.scale.y=1.39
        bun.position.y=.332
        bar.position.set(13.72+j*9.14,0,(i-3)*1.22);bar.castShadow=true;bar.receiveShadow=true;
        scene.add(bar);lane.push(bar);
      }
    }
  }
  // Draw a full grandstand section at once, including aisles and railings.
  function spectators(g,w,h){
    const photo=renderer.panorama
    if(photo?.naturalWidth){
      const sw=photo.naturalWidth,sh=photo.naturalHeight
      for(let j=0;j<3;j++)g.drawImage(photo,sw*.002,(.752+j*.016)*sh,sw*.275,.105*sh,0,h*j/3,w,h/3+1)
      g.fillStyle='rgba(12,20,43,.24)';g.fillRect(0,0,w,h);return
    }
    const skin=['#ffd3aa','#e9a57a','#965f42','#d69362','#804b35','#e8ae7d','#573725','#efc9ab'];
    const hair=['#503b31','#181416','#151619','#a27752','#d3a854','#3c241e','#1a1210'];
    const shirts=['#4066aa','#344a62','#f5f2e5','#ecd690','#29364a','#446fd0','#3784ba','#e64629','#fff','#392e36','#db4537','#57a4a1','#deb452','#ed8b24','#16192e','#ecf1ff','#465687','#317ea9','#264ca1','#b91434','#fbf1cb'];
    const ellipse=(x,y,a,b,color)=>{
      g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);g.fill();
    };
    g.fillStyle='#2c405b';g.fillRect(0,0,w,h);
    for(let row=-1;row<23;row++){
      const y=row*32, section=row%5===2;
      g.fillStyle=section?'#101930':'#19233a';g.fillRect(0,y+11,w,22);
      for(let n=0;n<w/20;n++){
        const x=(n+.5)*20+(row%2)*4+rand()*6-3;
        const top=y+rand()*10-6-(rand()<.13?9:0);
        const complexion=pick(skin), shirt=pick(shirts), head=pick(hair);
        if(rand()<.055){ellipse(x,top+19,10,10,'#294367');continue;}
        if(rand()<.19){
          for(let arm of [-1,1]){
            g.lineWidth=3.1;g.strokeStyle=complexion;g.beginPath();g.moveTo(x+6*arm,top+15);
            g.lineTo(x+arm*(12+rand()*4),top+5);g.lineTo(x+arm*(10+rand()*5),top-rand()*11);g.stroke();
          }
        }
        ellipse(x,top+20,9,11,shirt);
        g.fillStyle=shirt;g.fillRect(x-9,top+17,18,13);
        g.fillStyle='rgba(12,17,36,.35)';g.fillRect(x+4,top+15,5,16);
        if(rand()<.5){g.fillStyle='rgba(12,17,36,.18)';g.fillRect(x-9,top+20,18,11);}
        ellipse(x,top+5,4.7,6,head);ellipse(x-.4,top+7,4,5,complexion);
        if(rand()<.23){
          g.fillStyle=pick(shirts); g.fillRect(x-6,top,11,4);g.fillRect(x-7,top+3,12,1);
        }
        g.fillStyle='rgba(19,10,12,.26)'; g.fillRect(x+1,top+4,3,6);
        g.fillStyle='rgba(255,226,187,.4)';g.fillRect(x-4,top+3,2,4);
      }
    }
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'rgba(7,15,28,.72)');grad.addColorStop(.32,'rgba(17,27,51,.18)');
    grad.addColorStop(.75,'rgba(25,26,46,.10)');grad.addColorStop(1,'rgba(11,13,41,.32)');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.fillStyle='#1f2d41';g.fillRect(w/2-61,0,122,143);
    g.fillStyle='#101a29';g.fillRect(w/2-51,0,102,136);
    for(let i=0;i<48;i++){
      const y=136+i*14;
      g.fillStyle=i%2?'#798390':'#8d949b';g.fillRect(w/2-30,y,60,14);
      g.fillStyle='#515865';g.fillRect(w/2-30,y,60,5);
    }
    g.fillStyle='#c2cbd6';g.fillRect(w/2-31,121,3,h);g.fillRect(w/2+28,121,3,h);
    for(let i=0;i<32;i++){const x=rand()*w,y=rand()*h;ellipse(x,y,1.6,1.6,'#fff');}
  }
  const crowd=bucket(tex(1024,704,spectators),true);
  function branding(g,w,h){
    g.fillStyle='#080f1b';g.fillRect(0,0,w,h)
    g.fillStyle='#000';g.fillRect(30,18,150,92)
    g.fillStyle='#fff';g.fillRect(30,55,150,18);g.fillRect(96,18,18,92)
    g.font='italic 900 78px Arial';g.fillText('KERNOW',214,92)
    g.fillStyle='#ffc348';g.font='italic 900 66px Arial';g.fillText('PASTY CLUB',593,88)
    for(let i=0;i<h;i+=4){g.fillStyle='rgba(0,0,20,.14)';g.fillRect(0,i,w,1)}
  }
  const banners=bucket(tex(1024,128,branding),true);
  const ribbon=bucket(tex(1024,128,(g,w,h)=>{
    g.fillStyle='#ffc348';g.fillRect(0,0,w,h)
    g.fillStyle='#111828';g.font='italic 900 76px Arial';g.textAlign='center';g.fillText('MIND THE CRIMP',512,91)
  }),true);
  const lamps=bucket(tex(512,96,(g,w,h)=>{
    g.fillStyle='#526275';g.fillRect(0,0,w,h);
    g.shadowColor='#9fe7ff';g.shadowBlur=13;g.fillStyle='#fff';
    for(let i=0;i<w;i+=32)for(let k=0;k<3;k++)g.fillRect(i+3,4+32*k,26,23);
  }),true);
  lamps.mat.fog=false;
  const standRad=34;
  // A tangent-continuous inner perimeter and two rounded ends.
  const perimeter=[];
  for(let j=0;j<=6;j++)perimeter.push([-10+22.5*j,centreZ,0,-1]);
  for(let j=1;j<=10;j++)perimeter.push([125,centreZ,sin(j*pi/10),-cos(j*pi/10)]);
  for(let j=1;j<=6;j++)perimeter.push([125-22.5*j,centreZ,0,1]);
  for(let j=1;j<10;j++)perimeter.push([-10,centreZ,-sin(j*pi/10),cos(j*pi/10)]);
  const around=(o,k,y)=>[o[0]+o[2]*(standRad+k),y,o[1]+o[3]*(standRad+k)];
  const mix=(a,b,t)=>a.map((c,i)=>c+t*(b[i]-c));
  for(let i=0;i<perimeter.length;i++){
    const a=perimeter[i],d=perimeter[(i+1)%perimeter.length];
    const straight=i<6||i>=16&&i<22;
    const wall=(b,y,k,y2,k2,color,u=1,s=0,t=1)=>{
      const p=mix(a,d,s),q=mix(a,d,t);
      panel(b,around(p,k,y),around(q,k,y),around(q,k2,y2),around(p,k2,y2),color,u);
    };
    wall(stands,-.31,0,2,0,0x2c3e5a);
    wall(banners,.026,-.09,1.37,0,white,straight?2:1);
    wall(stands,1.41,-.02,1.52,-.02,0xc0c8c6);
    wall(crowd,2,0,10.91,16,0xfffffc,straight?1:.63);
    wall(stands,10.9,16,12,15,0x0e1422);
    wall(stands,11.75,15,12,15,0xb7c2d3);
    wall(stands,12,15,12,10,0x313744);
    wall(ribbon,12,10,13.33,10,white,2);
    wall(stands,13.33,10,13.55,10,0xf7f8e5);
    wall(stands,13.5,10,13.6,12,0x8997a2);
    wall(crowd,13.55,11,24.5,27,i<6?0xdddfee:0xa7b3ca,straight?1:.78);
    wall(stands,24.45,27,25.1,27,0x21354c);
    wall(stands,25.1,27,26.8,27,0x344353);
    wall(stands,26.8,27,28,27,0x141d2c);
    // Cantilevered steel roof panels with a folded underside.
    wall(stands,27.9,29,29.4,19,0x44566a);
    wall(stands,29.4,19,29.15,17,0x1f2b3b);
    wall(stands,29.15,17,30.9,6,i%2?0x465969:0x3d5063);
    wall(stands,30.9,6,31.8,6,0xdce4e7);
    wall(stands,31.8,6,32.12,6,white);
    wall(stands,29.06,6.85,30.95,6.85,0x223143);
    wall(lamps,29.16,6.5,30.7,6.78,white,straight?2:1,.1,.92);
    for(let n=0;n<4;n++){
      const s=n/4,p=mix(a,d,s),q=mix(a,d,s+.013);
      wall(stands,1.53,-.04,1.98,-.04,0x98a8b8,1,s,s+.005);
      wall(stands,12.18,11,14,11,0x313745,1,s,s+.011);
      wall(stands,24.6,26,28,26,0xb0c1cc,1,s,s+.01);
      panel(stands,around(p,28,26),around(p,6,30.6),around(p,6,31),around(p,28,28.35),0x263242);
      panel(stands,around(p,28,26),around(q,28,26),around(q,6,30.6),around(p,6,30.6),0x87969e);
      const u=mix(a,d,s+.25);
      panel(stands,around(p,21,32),around(u,12,31.3),around(u,12,31.58),around(p,21,32.45),0x8898ad);
    }
    wall(stands,1.88,-.045,1.95,-.045,0xcdd3d2);
  }
  // Field-level advertising, a line of competition flags, and fixed trackside equipment.
  const adZ = race?-6.35:jump?-8.6:-19.2;
  for(let i=-2;i<15;i++){
    const x=i*9;
    panel(i%4===2?ribbon:banners,[x,.02,adZ],[x+8.97,.02,adZ],[x+8.97,.83,adZ-.24],[x,.83,adZ-.24],white,1);
    panel(stands,[x,.82,adZ-.24],[x+8.97,.82,adZ-.24],[x+8.97,.02,adZ-.8],[x,.02,adZ-.8],0x243752);
    slab(stands,x,-.012,adZ-.55,8.98,.77,0x456533);
  }
  if(race){
    for(let m=10;m<=end;m+=10){
      box(solid,m,.227,-4.7,.83,.475,.33,0x12305c);
      boardNumber(m,m,.022,-4.525,m<100?.59:.76,.399);
    }
  }
  const fabric=bucket(null,true);
  for(let i=0;i<36;i++){
    const x=i*4.2-13,z=centreZ-31;
    box(stands,x,3,z,.058,6,.058,0xe4e5df);

    const f=(s,t)=>[x+2.18*s,4.59+1.37*t-.17*s+.04*sin(s*7+i),z+.21*sin(s*8+i)*s];
    const yy=[0,.414,.586,1]
    for(let j=0;j<9;j++)for(let k=0;k<3;k++){
      const col=j===4||k===1?white:0x090909
      panel(fabric,f(j/9,yy[k]),f((j+1)/9,yy[k]),f((j+1)/9,yy[k+1]),f(j/9,yy[k+1]),col)
    }
  }
  if(race||jump){
    for(let x=-7;x<=126;x+=12.5){
      const z=race?-5.3:-6.3;
      box(solid,x,.155,z,.54,.31,.31,0x202c38);
      box(solid,x,.31,z,.4,.16,.29,0x111b27);
      box(solid,x,.34,z+.16,.17,.13,.045,0x294d68);
      box(solid,x,.38,z+.18,.042,.04,.016,0x9fd4ec);
    }
  }
  const cloth=flush(fabric);
  scene.add(new T.Mesh(cloth,fabric.mat));
  const clothPos=cloth.attributes.position, source=clothPos.array.slice();
  clothPos.setUsage(T.DynamicDrawUsage);
  let lastUpdate=-1;
  dynamics.push(time=>{
    if(time-lastUpdate<.055)return;
    lastUpdate=time;
    for(let i=0;i<source.length;i+=3){
      const x=source[i],s=(x+13.01)%4.2/2.18;
      clothPos.array[i+1]=source[i+1]+.08*s*sin(4*x-3.7*time);
      clothPos.array[i+2]=source[i+2]+.24*s*sin(4*x-4.7*time);
    }
    clothPos.needsUpdate=true;
  });
  // Small, short camera glints amongst the spectators.
  const glints=[];
  for(let i=0;i<perimeter.length;i++){
    const a=perimeter[i],d=perimeter[(i+1)%perimeter.length];
    for(let k=0;k<12;k++){
      const f=rand(),upper=k%2;
      const pt=around(mix(a,d,rand()),(upper?10:-1)+f*16,(upper?13.55:2)+f*(upper?10.95:8.91));
      glints.push(...pt);
    }
  }
  const glintGeo=new T.BufferGeometry();
  glintGeo.setAttribute('position',new T.Float32BufferAttribute(glints,3));
  const glintMat=new T.ShaderMaterial({
    uniforms:{clock:{value:0}},
    vertexShader:`uniform float clock;
      varying float power;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        float phase=fract(dot(position,vec3(.3829,.8957,.2187)));
        power=pow(max(0.,1.-abs(fract(phase+clock*.087)-.5)*176.),1.7);
        gl_PointSize=max(1.,500.*power/max(1.,-view.z));
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`varying float power;
      void main(){
        float d=length(gl_PointCoord-.5);
        float a=power*(1.-smoothstep(.0,.45,d));
        gl_FragColor=vec4(.83,.92,1.,a*a);
      }`,
    blending:T.AdditiveBlending,depthWrite:false,transparent:true
  });
  scene.add(new T.Points(glintGeo,glintMat));
  dynamics.push(time=>glintMat.uniforms.clock.value=time);
  for(const b of [solid,track,grass,sand,numerals,stands,crowd,banners,ribbon,lamps]){
    if(b.p.length===0){b.mat.map?.dispose(); b.mat.dispose();continue;}
    const mesh=new T.Mesh(flush(b),b.mat);mesh.receiveShadow=!b.baked;scene.add(mesh);
  }
  return {hurdles,update};
}
