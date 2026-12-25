// Archery range. World coordinates in metres, face at z = 0, viewed from +z.
import {makeBakery} from './pastry.js'
export function createArchery(T, scene, camera, renderer, api, event, art) {
  const bakery=makeBakery(T,renderer)
  const PI=Math.PI, V=(...v)=>new T.Vector3(...v), clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), smooth=x=>(x=clamp(x),x*x*(3-2*x)), mix=(a,b,t)=>a+(b-a)*t;
  const h=1.37, radius=.61, ring=radius/10, distance=12;
  const vY=V(0,1,0), vZ=V(0,0,1);
  let seed=3901;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function group(parent,x=0,y=0,z=0) {const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g}
  function paint(w,ht,fn,wrap=false){
    const c=document.createElement('canvas');c.width=w;c.height=ht;
    fn(c.getContext('2d'),w,ht);
    const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  const flat=(color,more={})=>new T.MeshBasicMaterial({color,toneMapped:false,...more});
  const matte=(color,more={})=>new T.MeshStandardMaterial({color,roughness:.83,...more});
  const metal=(color)=>matte(color,{metalness:.55,roughness:.33});
  const cube=new T.BoxGeometry(), quad=new T.PlaneGeometry(), rod=new T.CylinderGeometry(1,1,1,12);
  function mesh(p,shape,m,x=0,y=0,z=0){
    const o=new T.Mesh(shape,m);p.add(o);o.position.set(x,y,z);return o;
  }
  function box(p,m,x,y,z,w,d,l){const b=mesh(p,cube,m,x,y,z);b.scale.set(w,d,l);return b}
  function card(p,m,x,y,z,w,d){const b=mesh(p,quad,m,x,y,z);b.scale.set(w,d,1);return b}
  function span(p,m,a,b,r,bar=false){
    const line=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(line,.5);
    const o=mesh(p,bar?cube:rod,m,mid.x,mid.y,mid.z);
    o.scale.set(r,line.length(),r);o.quaternion.setFromUnitVectors(vY,line.normalize());return o;
  }
  const white=matte(0xf4f7f4), ink=matte(0x0a1221), silver=metal(0xbcbbc6), carbon=metal(0x252c38), orange=matte(0xff5521), blue=metal(0x0561c4), leather=matte(0x703619);
  const world=group(scene);
  scene.background=new T.Color(0xbce2f9);
  scene.fog=new T.FogExp2(0xc5dcf0,.014);
  camera.near=.02;camera.far=180;
  if (!camera.parent) scene.add(camera);
  scene.add(new T.HemisphereLight(0xd5e8ff,0x978a69,1.8));
  const sun=new T.DirectionalLight(0xffe1ad,2.65);sun.position.set(-5,8,9);scene.add(sun);
  // A focus-softened bank of trees behind the range.
  const vista=paint(2048,512,(c,w,d)=>{
    const sky=c.createLinearGradient(0,0,0,315);
    sky.addColorStop(0,'#5eaff0');sky.addColorStop(.8,'#d7eaf4');sky.addColorStop(1,'#f5f3dd');
    c.fillStyle=sky;c.fillRect(0,0,w,d);
    for(let i=0;i<120;i++){
      const x=rnd()*w,y=rnd()*200;
      c.fillStyle='rgba(255,255,255,0.13)';c.beginPath();c.ellipse(x,y,15+100*rnd(),rnd()*10+1,-.1,0,PI*2);c.fill();
    }
    for(let i=0;i<3;i++){
      c.fillStyle=['#90aabb','#789999','#4e726d'][i];
      c.beginPath();c.moveTo(0,d);
      for(let x=0;x<=w;x+=8)c.lineTo(x,214+i*48+31*Math.sin(x*.013+i)+19*Math.sin(x*.033+i)+6*rnd());
      c.lineTo(w,d);c.fill();
    }
    for(let i=0;i<125;i++){
      const x=i*17, y=260+75*rnd()+24*Math.cos(i*.1),r=27+35*rnd();
      c.fillStyle='#294841';c.fillRect(x-4,y,8,d-y);c.beginPath();c.ellipse(x,y,r*.78,r,0,0,PI*2);c.fill();
      for(let j=0;j<140;j++){
        const a=PI*2*rnd(),m=r*Math.sqrt(rnd()),dx=Math.cos(a)*m,dy=Math.sin(a)*m;
        c.fillStyle='hsl('+(93+37*rnd())+' 29% '+(19+13*rnd()-(dx+dy)*.15)+'%)';
        c.beginPath();c.arc(x+dx*.85,y+dy,2+8*rnd(),0,PI*2);c.fill();
      }
    }
    c.fillStyle='#2f4d45';c.fillRect(0,365,w,147);
    c.filter='blur(2px)';c.drawImage(c.canvas,0,0);
  });
  card(world,flat(0xffffff,{map:vista,fog:false}),0,2.6,-31,49,12.25);
  const turf=paint(512,512,(c,w,d)=>{
    c.fillStyle='#759d46';c.fillRect(0,0,w,d);
    const colors=['#5e8137','#79994b','#8ca45a','#8aa453','#4e722f','#62843e','#a2b268'];
    for(let i=0;i<66000;i++){c.fillStyle=colors[Math.floor(rnd()*7)];c.fillRect(rnd()*w,rnd()*d,1+2*rnd(),1+rnd()*4)}
  },true);turf.repeat.set(16,11);
  const grass=card(world,matte(0xffffff,{map:turf}),0,0,-6,64,44);grass.rotation.x=-PI/2;
  for(let k=-7;k<8;k+=2)box(world,matte(0x365c29,{transparent:true,opacity:.09}),0,0,k*3,50,.004,3);
  const shadowMat=flat(0x071e22,{transparent:true,opacity:.38,depthWrite:false});
  function shadow(x,z,w,d){const p=card(world,shadowMat,x,.005,z,w,d);p.rotation.x=-PI/2;p.rotation.z=.55;}
  shadow(.74,-.56,1.28,.85);
  const banner=paint(1024,128,(c,w,d)=>{
    c.fillStyle='#0a264b';c.fillRect(0,0,w,d);
    for(let i=0;i<20;i++){c.fillStyle='rgba(38,108,181,.2)';c.beginPath();c.moveTo(i*50,0);c.lineTo(i*50+50,0);c.lineTo(i*50-64,d);c.fill();}
    c.fillStyle='#ff6227';c.fillRect(0,123,w,5);
    c.fillStyle='white';c.font='italic 900 87px Arial,sans-serif';c.fillText('PASTY',73,97);
    c.font='italic bold 59px Arial,sans-serif';c.fillText('EXPRESS',448,86);
  });
  const bannerMat=flat(0xffffff,{map:banner});
  for(let i=-2;i<=2;i++){
    card(world,bannerMat,i*8.6,.55,-8,8.6,1.1);
    box(world,carbon,i*8.6,1.12,-8,8.6,.045,.06);
  }
  const pennant=paint(256,1024,(c,w,d)=>{
    c.fillStyle='#00449c';c.fillRect(0,0,w,d);
    c.fillStyle='#fc551b';c.beginPath();c.moveTo(0,d-165);c.lineTo(w,d-320);c.lineTo(w,d);c.lineTo(0,d);c.fill();
    c.fillStyle='#fff';c.font='italic 900 165px Arial,sans-serif';
    c.translate(185,648);c.rotate(-PI/2);c.fillText('CRIMP',0,0);
  });
  const pennantMat=flat(0xffffff,{map:pennant,side:T.DoubleSide});
  for(const s of [-1,1]){
    box(world,white,s*1.66,.004,7,.038,.006,18);
    for(let i=0;i<=3;i++){
      const x=s*(2+i*2.95),z=-3.7-.7*(i%2);
      span(world,silver,[x,0,z],[x,3.21,z],.017);
      card(world,pennantMat,x+.285,2.045,z,.57,2.28).rotation.y=.1;
    }
  }
  const paper=paint(1536,1536,(c,w,d)=>{
    c.fillStyle='#faf8ef';c.fillRect(0,0,w,d);
    c.translate(w/2,d/2);
    const dr=w/2/10.5;
    for(let i=10;i>=1;i--){
      c.beginPath();c.arc(0,0,dr*i,0,2*PI);
      c.fillStyle=['#ffd126','#ed2b40','#039bdf','#202228','#fffef7'][Math.floor((i-1)/2)];c.fill();
      c.lineWidth=2.4;c.strokeStyle=i===7?'white':'#121215';c.stroke();
    }
    c.beginPath();c.arc(0,0,dr*.5,0,PI*2);c.stroke();
    c.fillStyle='#181820';c.fillRect(-8,-1,16,2);c.fillRect(-1,-8,2,16);
    c.font='bold 22px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=1;i<=10;i++){
      c.fillStyle=i===3||i===4?'#fefefe':'#16161b';
      for(const s of [-1,1])c.fillText(String(i),s*dr*(10.5-i),0);
    }
    for(let i=0;i<57000;i++){
      c.fillStyle=i%2?'rgba(24,19,9,.065)':'rgba(255,255,255,.1)';
      c.fillRect((rnd()-.5)*w,(rnd()-.5)*w,1+rnd()*3,rnd()*2+.5);
    }
  });
  const face=flat(0xffffff,{map:paper});
  const wood=paint(64,512,(c,w,d)=>{
    c.fillStyle='#bd864d';c.fillRect(0,0,w,d);
    for(let i=0;i<800;i++){c.fillStyle='rgba(74,41,20,'+rnd()*.25+')';c.fillRect(rnd()*w,rnd()*d,1,4+65*rnd());}
  });
  const frame=matte(0xf1ddbc,{map:wood});
  function target(x,z,main){
    const p=group(world,x,0,z);
    for(const side of [-1,1]){
      const u=.52*side;
      span(p,frame,[u,0,-.12],[u*.65,1.89,-.25],.076,true);
      span(p,frame,[u,0,-.9],[u*.65,1.74,-.25],.06,true);
      span(p,frame,[u,.18,-.18],[u,.18,-.9],.035,true);
      shadow(x+u+.26,z-.47,.09,.74);
    }
    box(p,frame,0,h-.748,-.115,1.52,.07,.25);
    box(p,ink,0,h,-.1,1.42,1.42,.19);
    box(p,carbon,0,h,-.01,1.395,1.395,.014);
    card(p,face,0,h,0,radius*2.1,radius*2.1);
    for(const a of [-1,1])for(const b of [-1,1])span(p,silver,[a*.607,h+b*.607,0],[a*.607,h+b*.607,.008],.013);
    if(main){
      const plate=paint(256,144,(c,w,d)=>{
        c.fillStyle='#0d1c35';c.fillRect(0,0,w,d);
        c.fillStyle='#f4f6f9';c.textAlign='center';c.font='900 115px Arial,sans-serif';c.fillText('04',125,115);
      });
      card(p,flat(0xffffff,{map:plate}),0,.385,.03,.45,.25);
    }
  }
  target(0,0,true);
  for(const s of [-1,1])for(let i=1;i<=3;i++)target(s*i*3.32,0,false);
  // Project the shafts onto the paper once they stick, so the shadows
  // survive subsequent volleys without a second real-time render pass.
  const marks=paint(1024,1024,()=>{});
  card(world,flat(0xffffff,{map:marks,transparent:true,depthWrite:false}),0,h,.002,radius*2.1,radius*2.1);
  function shaftShadow(a){
    const c=marks.image.getContext('2d');
    const t=V(0,0,.746).applyQuaternion(a.quaternion);
    const dx=t.x+t.z*5/9,dy=t.y-t.z*8/9;
    c.save();c.translate(512,512);const scale=1024/(radius*2.1);
    c.scale(scale,-scale);c.translate(a.position.x,a.position.y-h);
    const g=c.createLinearGradient(0,0,dx,dy);
    g.addColorStop(0,'rgba(12,9,25,.63)');g.addColorStop(1,'rgba(12,9,25,.16)');
    c.strokeStyle=g;c.lineCap='round';c.lineWidth=.008;c.beginPath();
    c.moveTo(0,0);c.lineTo(dx,dy);c.stroke();
    c.lineWidth=.019;c.beginPath();c.moveTo(dx*.84,dy*.84);c.lineTo(dx*.95,dy*.95);c.stroke();
    c.fillStyle='#171315';c.beginPath();c.arc(0,0,.007,0,2*PI);c.fill();
    c.restore();marks.needsUpdate=true;
  }
  const windSock=group(world,0,h+.89,-.09);
  span(world,silver,[0,h+.68,-.09],[0,h+.97,-.09],.012);
  const flag=new T.BufferGeometry();
  flag.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.36,.015,0,0,.132,0],3));
  mesh(windSock,flag,flat(0xff551e,{side:T.DoubleSide}));
  // The recurve riser and sight sit in camera space, measured in screen half-heights.
  const rig=group(camera), bow=group(rig), sight=group(rig);
  const optic=(r,t,z,m)=>mesh(sight,new T.TorusGeometry(r,t,10,64),m,0,0,z);
  const led=flat(0xafff8d);
  optic(.104,.015,0,carbon);optic(.1,.004,.013,silver);optic(.092,.003,.007,led);
  span(sight,ink,[0,-.099,0],[0,.004,0],.004);
  span(sight,led,[0,0,.005],[0,0,.014],.007);
  for(let i=-1;i<=1;i+=2)span(sight,ink,[i*.09,0,0],[i*.068,0,0],.003);
  const rail=box(rig,carbon,0,0,-.03,.32,.018,.025);
  const railTop=box(rig,silver,0,0,-.025,.32,.004,.025);
  bow.rotation.y=-.42;bow.rotation.z=-.065;
  // CNC-cut anodised riser, grip, stabilisers, sight adjustment screws.
  const riser=[[-.095,-1.34],[-.095,-.92],[.025,-.53],[.007,-.31],[-.05,-.18],[-.05,.36],[.075,.64],[.06,.86],[-.08,1.34]];
  for(let i=1;i<riser.length;i++){
    const [x,y]=riser[i-1],[u,v]=riser[i];
    span(bow,i===1||i===8?carbon:blue,[x,y,0],[u,v,0],.072,true);
    span(bow,silver,[x-.026,y,.037],[u-.026,v,.037],.005);
    if(i>=2&&i<=7)span(bow,blue,[x-.097,y,0],[u-.098,v,0],.036,true);
  }
  for(const i of [1,2,4,5,6,7]){
    const [x,y]=riser[i];box(bow,blue,x-.055,y,0,.15,.045,.06);span(bow,silver,[x,y,.03],[x,y,.059],.02);
  }
  box(bow,leather,-.035,-.387,.025,.148,.315,.09).rotation.z=.14;
  box(bow,orange,-.1,-.565,0,.15,.042,.11);
  box(bow,carbon,-.077,.065,.04,.115,.36,.071);
  for(let i=0;i<16;i++)box(bow,silver,-.056,.21-i*.02,.077,i%4?.043:.069,.004,.005);
  span(bow,carbon,[-.075,.247,.04],[-.075,.294,.04],.055);
  span(bow,orange,[-.075,.26,.04],[-.075,.27,.04],.056);
  span(bow,carbon,[-.09,-.55,0],[-.7,-.75,-.55],.018);
  // Braced left forearm with a dark fitted glove wrapped round the grip.
  const sleeve=matte(0x16315d), glove=matte(0x232933), knuckle=matte(0x343843);
  const ball=new T.SphereGeometry(1,20,12);
  function pad(m,x,y,z,w,l,d){
    const p=mesh(bow,ball,m,x,y,z);p.scale.set(w,l,d);return p;
  }
  const wrist=V(-.22,-.47,.19), elbow=V(-.91,-1.25,1.6);
  const forearm=mesh(bow,new T.CylinderGeometry(.097,.163,wrist.distanceTo(elbow),24),sleeve);
  forearm.position.copy(wrist).lerp(elbow,.5);
  forearm.quaternion.setFromUnitVectors(vY,wrist.clone().sub(elbow).normalize());
  for(const [s,e,r,m] of [[0,.15,.117,glove],[.12,.138,.12,orange],[.18,.208,.118,carbon],[.35,.38,.131,carbon]]){
    span(bow,m,wrist.clone().lerp(elbow,s).toArray(),wrist.clone().lerp(elbow,e).toArray(),r);
  }
  pad(glove,-.151,-.404,.096,.119,.14,.133).rotation.z=-.7;
  pad(knuckle,-.09,-.329,.17,.108,.054,.052).rotation.z=.57;
  for(let k=0;k<4;k++){
    const y=-.304-k*.053,x=.032-.009*k;
    pad(glove,x,y,.04,.057,.032,.078);
    pad(knuckle,x+.027,y,.046,.034,.022,.052);
  }
  pad(glove,-.053,-.318,.13,.113,.04,.051).rotation.z=.37;
  const nock=group(rig);
  span(nock,carbon,[-.026,-.245,.9],[0,-.15,-.8],.009);
  span(nock,orange,[-.026,-.245,.9],[-.026,-.232,.68],.014);
  const bun=bakery.pastry(nock,.42,false,2);
  bun.rotation.z=.13;bun.position.set(.05,-.26,.06);
  const string=group(rig);
  for(const s of [-1,1])span(string,ink,[-.026,-.245,.9],[-.23,s*2.3,-.42],.0025);
  const arrowPool=[];
  function makeArrow(){
    const a=group(world);
    span(a,carbon,[0,0,.006],[0,0,.742],.005);
    span(a,silver,[0,0,-.018],[0,0,.03],.006);
    span(a,orange,[0,0,.588],[0,0,.734],.0058);
    span(a,led,[0,0,.73],[0,0,.752],.0058);
    for(let k=0;k<3;k++){
      const vane=group(a);vane.rotation.z=k*2*PI/3;
      box(vane,k===0?white:orange,0,.009,.666,.0013,.017,.082).rotation.x=-.065;
    }
    const snack=a.userData.snack=group(a,0,0,.071)
    const bun=bakery.pastry(snack,.265,false,2)
    bun.position.y=-.062
    a.visible=false;arrowPool.push(a);return a;
  }
  for(let i=0;i<6;i++)makeArrow();
  const keys=new Set(), scores=[];
  let state='aim', held=false, dragging=false, px=0, py=0, ax=0, ay=0, aimX=0, aimY=0, hitX=0, hitY=0, wind=0;
  let total=0, timer=0, now=0, draw=0, tip, missed=false;
  const sign=Math.random()<.5?-1:1;
  const hud=hint=>api.hud('Pasty',Math.min(6,scores.length+1)+' / 6','Points',total+' / 60',hint);
  function aimHint(){
    const info='Wind pushes '+Math.abs(wind)+' ring'+(Math.abs(wind)===1?'':'s')+(wind<0?' left':' right');
    hud((held?'Release to shoot':'Drag to aim')+'   ·   '+info);
  }
  function reset(){
    state='aim';timer=0;held=dragging=false;keys.clear();draw=0;
    wind=sign*[1,-1,-2,2,-3,3][scores.length];
    ax=(Math.random()>.5?1:-1)*(.175+Math.random()*.14);
    ay=(Math.random()>.5?1:-1)*(.115+Math.random()*.16);
    aimHint();
  }
  function updateAim(){
    ax=clamp(ax,-.585,.585);ay=clamp(ay,-.585,.585);
    const tremor=.014*(1-.45*draw);
    aimX=ax+tremor*(Math.sin(now*2.83)+.44*Math.sin(now*6.5));
    aimY=ay+tremor*(Math.sin(now*3.64)+.65*Math.sin(now*1.83));
  }
  function fire(){
    if(!held||state!=='aim')return;
    held=dragging=false;keys.clear();state='flight';timer=0;
    updateAim();
    hitX=aimX+wind*ring;hitY=aimY;
    missed=Math.abs(hitX)>.71;
    tip=arrowPool[scores.length]; tip.visible=true;
    api.sound('shoot');
    hud('Hot delivery incoming');
    animate(0);
  }
  function impact(){
    const points=clamp(11-Math.ceil(Math.max(.00001,Math.hypot(hitX,hitY)-.004)/ring),0,10);
    scores.push(points);total+=points;
    if(missed)tip.visible=false;
    else shaftShadow(tip);
    api.sound('hit');
    if(points===10)api.sound('cheer');
    api.hud('Pasty',scores.length+' / 6','Points',total+' / 60',
      (points===10?'Direct lunch!  +10':points?'+'+points+' point'+(points===1?'':'s'):'Miss')+'   ·   '+scores.join('   '));
    state='impact';timer=0;
  }
  function animate(dt) {
    const a=Math.max(.1,camera.aspect);
    if(state==='aim'){
      const speed=.33*dt;
      ax+=speed*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')));
      ay+=speed*(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')));
      updateAim();
      draw=mix(draw,held?1:0,1-Math.exp(-dt*9));
    }
    windSock.scale.x=Math.sign(wind)*(.7+.1*Math.abs(wind));
    windSock.rotation.y=.15*Math.sin(now*8)+.06*Math.sin(now*13);
    windSock.rotation.z=.055*Math.sin(now*9)-.08/Math.abs(wind);
    const flight=state==='flight'?clamp(timer/.58):state==='aim'?0:1;
    const travel=state==='aim'?0:state==='flight'?smooth(flight)*.958:
      state==='impact'?.958+.042*smooth(timer/.27):state==='reset'?1-smooth(timer/.62):1;
    const aiming=state==='aim';
    if(state==='flight'){
      const f=flight;
      tip.userData.snack.rotation.z=f*PI*2+.1*scores.length;
      const arc=.19;
      const ox=-.04,oy=-.18,oz=distance-.95;
      tip.position.set(mix(ox,aimX,f)+wind*ring*f*f,h+mix(oy,hitY,f)+arc*f*(1-f),oz*(1-f));
      const tail=V(ox-aimX-2*wind*ring*f,oy-hitY-arc*(1-2*f),oz);
      tip.quaternion.setFromUnitVectors(vZ,tail.normalize());
    }
    if(state==='impact' && timer<.3){
      const tail=V(-.04-aimX-2*wind*ring,-.18-hitY+.19,11.05);
      tail.y+=Math.sin(timer*111)*Math.exp(-timer*15)*.43;
      tip.quaternion.setFromUnitVectors(vZ,tail.normalize());
    }
    const view=mix(Math.max(1.81,.98/a),Math.max(1.30,.798/a),draw);
    const final=Math.max(1,.84/a);
    const coverage=mix(view,final,travel);
    camera.position.set(.85*travel,h+.5*travel,mix(distance,1.85,travel));
    const look=V(hitX*travel*.21,h+hitY*travel*.22,0);
    camera.fov=Math.atan(coverage/camera.position.distanceTo(look))*360/PI;
    camera.lookAt(look);camera.updateProjectionMatrix();
    for(const a of arrowPool){
      // The championship gull removes the filling after the close-up.
      a.userData.snack.visible=(a===tip&&state!=='aim'&&state!=='reset')
    }
    rig.visible=aiming;
    if(aiming){
      const scale=Math.min(1,a*1.56);
      rig.position.z=-1.6;
      rig.scale.setScalar(view/distance*1.6*scale);
      const sx=aimX/view/scale, sy=aimY/view/scale;
      sight.position.set(sx,sy,0);
      const bx=sx*.34-Math.min(.715,a*.75/scale);
      bow.position.set(bx,sy-.022,-.07);bow.rotation.z=-.06+.016*Math.sin(now*1.8);
      const len=sx-bx-.092;
      rail.scale.x=railTop.scale.x=len;
      rail.position.set(bx+len*.5,sy,-.015);
      railTop.position.set(bx+len*.5,sy+.009,-.011);
      nock.position.set(bx+.095,sy-.065,0);
      string.position.copy(nock.position);string.position.x-=.14*(1-draw);
    }
  }
  function update(dt){
    now+=dt;timer+=dt;
    animate(dt);
    if(state==='flight'&&timer>=.58)impact();
    else if(state==='impact'&&timer>=1.32){
      timer=0;
      if(scores.length===6){state='done';api.finish(total,'Deliveries   '+scores.join('  ·  '));}
      else{state='reset';hud('Next pasty');}
    } else if(state==='reset'&&timer>=.62){reset();animate(0);}
  }
  function down(x,y){
    if(state!=='aim'||held)return;
    held=dragging=true;px=x;py=y;aimHint();
  }
  function move(x,y){
    if(!dragging||state!=='aim')return;
    const a=camera.aspect;
    const gain=1.58/Math.min(a,1);
    ax+=(x-px)*gain*a;ay-=(y-py)*gain;px=x;py=y;updateAim();
  }
  function up(x,y){
    if(dragging){
      if(Number.isFinite(x)&&Number.isFinite(y))move(x,y);
      fire();
    }
  }
  function cancel(){
    keys.clear();held=dragging=false;
    if(state==='aim')aimHint();
  }
  function key(code,pressed){
    if(state!=='aim')return;
    if(code==='Space'&&!dragging){
      if(pressed&&!held){held=true;aimHint();}
      if(!pressed&&held)fire();
    }else if(code.startsWith('Arrow')){
      if(pressed)keys.add(code);else keys.delete(code);
    }
  }
  // A matching perspective renderer for browsers with no WebGL driver. All
  // world-space coordinates, projectiles and sight positions are shared.
  if(renderer.software)scene.userData.paint=(ctx,w,ht)=>{
    camera.updateMatrixWorld(true);
    const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
    const p=(x,y,z=0)=>{
      const d=Math.max(.025,m[3]*x+m[7]*y+m[11]*z+m[15]);
      return [(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/d)*w*.5,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/d)*ht*.5];
    };
    const pos=obj=>{const v=obj.getWorldPosition(V());return p(v.x,v.y,v.z)};
    const kg=(x,y,z)=>Math.abs(p(x,y,z)[1]-p(x,y+.1,z)[1])*10;
    const grad=(x1,y1,x2,y2,...colors)=>{
      const g=ctx.createLinearGradient(x1,y1,x2,y2);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    };
    const path=(pts)=>{ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);};
    const poly=(color,...pts)=>{path(pts);ctx.closePath();ctx.fillStyle=color;ctx.fill()};
    const line=(color,r,...pts)=>{path(pts);ctx.strokeStyle=color;ctx.lineWidth=Math.max(.44,r);ctx.stroke()};
    const disc=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,Math.max(.01,r),0,PI*2);ctx.fillStyle=color;ctx.fill()};
    const frame=(x,y,z,l,b)=>[p(x-l/2,y+b/2,z),p(x+l/2,y+b/2,z),p(x+l/2,y-b/2,z),p(x-l/2,y-b/2,z)];
    // Texture patch projection, one draw while square-on, subdivisions for
    // the moving close-up. Keep the highest sampling density on the face.
    function mapped(tex,x,y,z,l,b,n=1){
      const img=tex.image, sw=img.width/n, sh=img.height/n;
      const e=n===1?0:1.4;
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const a=x-l/2+i*l/n, c=y+b/2-j*b/n;
        const A=p(a,c,z),B=p(a+l/n,c,z),C=p(a,c-b/n,z);
        ctx.setTransform(B[0]-A[0],B[1]-A[1],C[0]-A[0],C[1]-A[1],A[0],A[1]);
        ctx.drawImage(img,sw*i,sh*j,sw,sh,0,0,1+e/Math.max(1,Math.abs(B[0]-A[0])),1+e/Math.max(1,Math.abs(C[1]-A[1])));
      }
      ctx.setTransform(1,0,0,1,0,0);
    }
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';
    const horizon=p(0,0,-28)[1], panoramaW=ht*4,panoramaX=-panoramaW*.5+w*.5+camera.position.x*ht*.3;
    ctx.fillStyle=grad(0,0,0,ht,'#91c7ed','#c1e0f0','#749a45');ctx.fillRect(0,0,w,ht);
    ctx.drawImage(vista.image,panoramaX,horizon-ht*.83,panoramaW,ht);
    ctx.fillStyle=grad(0,horizon,0,ht,'#809e46','#809946','#668237');ctx.fillRect(0,horizon,w,ht-horizon);
    ctx.globalAlpha=.42;
    ctx.drawImage(turf.image,0,horizon,w,ht-horizon);
    ctx.globalAlpha=1;
    for(let i=0;i<13;i+=2){
      const y0=p(0,0,-10+i*1.5)[1],y1=p(0,0,-8.5+i*1.5)[1];
      if(y0<ht){ctx.fillStyle='rgba(22,58,6,.083)';ctx.fillRect(0,y0,w,Math.min(ht,y1-y0));}
    }
    for(const s of [-1,1]){
      const x=s*1.66;
      poly('rgba(250,247,227,.84)',p(x,0,-7),p(x+.037,0,-7),p(x+.037,0,camera.position.z-.1),p(x,0,camera.position.z-.1));
    }
    const bp=p(0,0,-8)[1],bt=p(0,1.1,-8)[1],bw=(bp-bt)*8;
    ctx.fillStyle='#203a64';ctx.fillRect(0,bt,w,bp-bt);
    const center=p(0,0,-8)[0]%bw;
    for(let x=center-bw*1.5;x<w;x+=bw)ctx.drawImage(banner.image,x,bt,bw+1,bp-bt);
    ctx.fillStyle='rgba(180,210,238,.12)';ctx.fillRect(0,bt,w,bp-bt);
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=s*(2+i*2.95),z=-3.7-.7*(i%2);
      if(m[3]*x+m[11]*z+m[15]<1)continue;
      const [u,v]=p(x,3.21,z), [u2,v2]=p(x,0,z);
      if(u<-ht*.35||u>w+ht*.35)continue;
      line('#a9b1b5',kg(x,2,z)*.029,[u,v],[u2,v2]);
      const left=x+.275;
      mapped(pennant,left,2.045,z,.55,2.28);
      poly(grad(u,v,u+kg(x,2,z)*.55,v,'#fff2','#0002','#fff1','#0001'),...frame(left,2.045,z,.55,2.28));
    }
    for(const idx of [-3,3,-2,2,-1,1,0]){
      const x=idx*3.32,[u,v]=p(x,h,0),k=kg(x,h,0);
      if(m[3]*x+m[15]<.5||u< -1.2*k||u>w+1.2*k)continue;
      const shadow='rgba(29,48,26,.33)';
      poly(shadow,p(x-.29,0,-.53),p(x+1.13,0,-.53),p(x+1.67,0,-1.87),p(x+.25,0,-1.87));
      for(const s of [-1,1]){
        const ax=x+s*.52, end=p(x+s*.385,.97,-.12), start=p(ax,0,-.12);
        line(shadow,k*.07,start,p(ax+.42,0,-.75));
        line('#634832',k*.063,p(ax,0,-.9),end);
        line('#7d5830',k*.083,start,end);
        line('#c89558',k*.064,start,end);
        line('#e4bc80',k*.013,[start[0]-.023*k,start[1]],[end[0]-.023*k,end[1]]);
      }
      poly('#a8713e',...frame(x,.618,.018,1.52,.081));
      line('#e6b97a',k*.009,p(x-.75,.646,.019),p(x+.75,.646,.019));
      if(!idx){
        const [nx,ny]=p(x,.386,.026);
        for(const side of [-1,1])line('#797670',k*.012,p(x+side*.18,.63,.02),p(x+side*.18,.5,.02));
        poly('#132337',...frame(x,.386,.026,.45,.25));
        ctx.fillStyle='#eff3fa';ctx.font='900 '+k*.165+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('04',nx,ny);
      }
      const f=frame(x,h,0,1.42,1.42),back=frame(x,h,-.196,1.42,1.42);
      for(let i=0;i<4;i++)poly(i===0?'#444b54':'#11161d',f[i],f[(i+1)%4],back[(i+1)%4],back[i]);
      poly(grad(u,v-k*.7,u,v+k*.7,'#3d4851','#252c33','#111821'),...f);
      line('#687378',k*.007,f[3],f[0],f[1]);
      poly('#101721',...frame(x,h,0,1.31,1.31));
      const tiles=camera.position.x<.008?1:Math.ceil(5+camera.position.x*10);
      if(idx)poly('#faf8ef',...frame(x,h,0,1.281,1.281));
      else mapped(paper,x,h,0,1.281,1.281,tiles);
      // Re-ink fine score boundaries at screen resolution, even on phone
      // canvases that sub-sample the photographic paper grain.
      for(let i=10;i>=0;i--){
        const rr=(i||.5)*ring;
        ctx.beginPath();
        const segments=idx?75:128;
        for(let t=0;t<=segments;t++){
          const ang=PI*2*t/segments;
          const pt=p(x+rr*Math.cos(ang),h+rr*Math.sin(ang),0);
          if(!t)ctx.moveTo(...pt);else ctx.lineTo(...pt);
        }
        if(idx && i>0){
          ctx.fillStyle=['#ffd126','#ed2b40','#039bdf','#202228','#fffef7'][Math.floor((i-1)/2)];ctx.fill()
        }
        ctx.strokeStyle=i===7?'#ffffffbd':'#0d1319ce';ctx.lineWidth=Math.max(.74,k*.0018);ctx.stroke();
      }
      poly(grad(u-.55*k,v-.5*k,u+.45*k,v+.65*k,'#fff3','#f9f9e900','#0e1d3016'),...frame(x,h,0,1.281,1.281));
      if(!idx&&scores.length)mapped(marks,x,h,0,1.281,1.281,tiles);
      for(const a of [-1,1])for(const b of [-1,1]){
        const [du,dv]=p(x+.608*a,h+.608*b);
        disc(du+1,dv+1,.014*k,'#30333b');disc(du,dv,.012*k,'#a6a9ad');disc(du-1,dv-1,.005*k,'white');
      }
      if(!idx){
        const flagP=(x,y)=>{const a=windSock.localToWorld(V(x,y,0));return p(a.x,a.y,a.z)};
        line('#686e73',k*.014,p(0,h+.68,-.09),p(0,h+1.025,-.09));
        poly(grad(u,v-k,u+.33*k*Math.sign(wind),v-k,'#ff5729','#fa3610','#ff7822'),flagP(0,0),flagP(.36,.015),flagP(.085,.127),flagP(0,.13));
      }
    }
    // Thin tapered shafts, white and orange fletching, fluorescent nocks.
    for(const a of arrowPool){
      if(!a.visible)continue;
      const local=(x,y,z)=>{const v=V(x,y,z).applyQuaternion(a.quaternion).add(a.position);return p(v.x,v.y,v.z)};
      const k=Math.min(kg(a.position.x,a.position.y,a.position.z),ht*2.1);
      const start=local(0,0,0),end=local(0,0,.745);
      if(a.userData.snack.visible)art.pasty(ctx,...local(0,0,.071),.27*k,-a.userData.snack.rotation.z);
      disc(...start,.006*k,'#181415');
      line('#10121c',k*.011,start,end);line('#8f97a1',k*.003,start,end);
      line('#ff6525',k*.012,local(0,0,.58),end);
      poly('#fffef2',local(0,0,.61),local(0,.021,.68),local(0,.018,.708),local(0,0,.714));
      poly('#ff4718',local(0,0,.61),local(0,-.023,.684),local(0,-.021,.708),local(0,0,.714));
      disc(...end,k*.007,'#b3ff5d');
    }
    if(rig.visible){
      const [sx,sy]=pos(sight),[bx,by]=pos(bow), k=ht*.5*Math.min(1,camera.aspect*1.56);
      const G=(x,y)=>[bx+k*x,by+k*y];
      const stroke=(c,r,...coords)=>line(c,k*r,...coords.map(([x,y])=>G(x,y)));
      const glow=grad(bx-.14*k,by,bx+.11*k,by,'#062452','#177ec9','#7fbcfa','#0c5cac','#0c3567','#107fdb');
      const chrome=grad(bx-.1*k,by,bx+.1*k,by,'#222731','#888f99','#d9dfef','#414b5a','#161923');
      const riser=[[-.1,-1.5],[.04,-.71],[.015,-.54],[-.053,-.38],[-.055,.15],[.025,.26],[.006,.5],[-.123,.96],[-.077,1.55]];
      stroke('#051229',.093,...riser);stroke(glow,.085,...riser);
      stroke('rgba(194,228,255,.64)',.005,...riser.map(([x,y])=>[x-.028,y]));
      stroke('#113864',.049,[-.005,-.75],[-.145,-.39],[-.14,.141],[-.05,.26]);
      for(const [x,y] of riser.slice(1,-1)){
        stroke(glow,.048,[x-.08,y],[x,y]);
        disc(...G(x,y),.023*k,'#071321');disc(...G(x,y),.019*k,'#a6afba');disc(...G(x,y),.011*k,'#17202d');
      }
      stroke('#633019',.104,[-.034,.256],[-.062,.486]);
      stroke('#0c1520',.042,[-.048,.54],[-.799,.809]);
      stroke('#111c29',.21,[-.167,.45],[-.879,1.05]);
      stroke(grad(...G(-.443,.517),...G(-.303,.680),'#647e9d','#203d68','#192f55','#0e1c31'),.18,[-.167,.43],[-.879,1.034]);
      stroke('#f65220',.025,[-.215,.633],[-.342,.473]);
      stroke('#09101c',.22,[-.204,.48],[-.1,.389]);
      for(let i=0;i<4;i++){
        const y=.30+i*.053;
        stroke('#111720',.06,[-.071,y],[.065-i*.01,y+.017]);
        stroke(grad(...G(-.078,y),...G(.067,y),'#25292f','#38434d','#424a55','#141b23'),.048,[-.071,y],[.065-i*.01,y+.017]);
        stroke('#52606c',.008,[-.064,y-.018],[.051-i*.01,y-.003]);
      }
      stroke('#1b232d',.078,[-.129,.358],[-.049,.29]);
      stroke('#394656',.042,[-.129,.345],[-.049,.278]);
      stroke(chrome,.073,[-.072,-.261],[-.072,.167]);
      for(let i=0;i<21;i++)stroke('#121521',.005,[-.103,-.208+.017*i],[i%5?-.061:-.045,-.208+.017*i]);
      const root=G(-.076,0);
      line('#0c0e16',.026*k,[root[0],sy],[sx-k*.102,sy]);
      line('#828e9a',.005*k,[root[0],sy-.009*k],[sx-k*.102,sy-.009*k]);
      stroke('#ea5024',.027,[-.11,-.257],[-.033,-.257]);
      const dx=-.20+.115*draw;
      stroke('rgba(9,17,30,.82)',.004,[-.133,-1.56],[dx,.186],[-.13,1.37]);
      stroke('#0c141c',.016,[dx,.186],[.179,.119]);
      stroke('#f56619',.019,[dx,.186],[dx+.069,.17]);
      art.pasty(ctx,...G(.14,.175),.43*k,-.13);
      const circle=(r,l,c)=>{ctx.lineWidth=l*k;ctx.strokeStyle=c;ctx.beginPath();ctx.arc(sx,sy,r*k,0,PI*2);ctx.stroke()};
      circle(.104,.032,'#0a1019');circle(.105,.017,grad(sx,sy-.12*k,sx,sy+.12*k,'#aebdd2','#282e39','#363c42','#10141b'));
      circle(.089,.004,'#bafa70');
      line('#101823',.007*k,[sx,sy+.094*k],[sx,sy]);
      for(const s of [1,-1])line('#101823',.005*k,[sx+s*.09*k,sy],[sx+s*.064*k,sy]);
      disc(sx,sy,.011*k,'#0c1822');disc(sx,sy,.007*k,'#acff7e');
    }
    const vignette=ctx.createRadialGradient(w*.5,ht*.5,Math.min(w,ht)*.38,w*.5,ht*.5,Math.hypot(w,ht)*.54);
    vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#00113040');
    ctx.fillStyle=vignette;ctx.fillRect(0,0,w,ht);ctx.restore();
  };
  reset();animate(0);
  return {update,down,move,up,cancel,key};
}
