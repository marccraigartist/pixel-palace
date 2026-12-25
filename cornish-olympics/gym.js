// Three bakery apparatus finals. Metres, seconds and joint rotations in radians.
import {createAthlete} from './athlete.js'
import {makeBakery} from './pastry.js'

export const gymEvents=[
  {id:'pommel',name:'The Pommel Pasty',short:'Pommel Pasty',unit:'pts',goals:[96,72,45],steps:[
    'Tap to begin a 12-beat routine. Look for the gold handle on the pastry.',
    'Tap that half of the screen as the marker reaches green. You can also press the matching arrow key.',
    'Each hand change earns up to 10 points. A missed grip costs the entire beat. The horse is still warm.']},
  {id:'tramp',name:'Trampasty',unit:'pts',goals:[97,78,48],steps:[
    'Hold anywhere or hold Space to take off and tuck. Keep holding to spin.',
    'Let go in the green to open out for landing. Your next jump starts automatically. Hold again to add more rotation.',
    'You get four bounces. Each full flip earns 10 points, up to two per jump. Land upright for a bonus of up to 10.']},
  {id:'rings',name:'The Onion Rings',short:'Onion Rings',unit:'pts',goals:[100,77,40],steps:[
    'Keep the pasty between your teeth for ten seconds. Tap either side to begin.',
    'Hold the left or right side to lean that way, or use the arrow keys. Release to stop leaning. Counter the swing with small corrections.',
    'Stay inside the moving green band for 12 points per second. The judges are watching your onions.']}
]
const {PI,sin,cos,min,max,abs,round,sqrt}=Math,tau=PI*2,clamp=(x,a=0,b=1)=>min(b,max(a,x))
export function createGym(T,scene,camera,renderer,api,ev,art){
  const pom=ev.id==='pommel',tramp=ev.id==='tramp',rings=ev.id==='rings',bakery=makeBakery(T,renderer)
  const athlete=createAthlete(T,0),root=athlete.root,b=root.children[0].skeleton.bones,hip=b[0]
  scene.add(root)
  const V=(...x)=>new T.Vector3(...x),down=V(0,-1,0),zAxis=V(0,0,1)
  const lamp=new T.DirectionalLight(0xffebc8,2.6);lamp.position.set(-2,5,4)
  const rim=new T.DirectionalLight(0xd6efff,2.3);rim.position.set(3,3,-2)
  scene.add(lamp,rim,new T.HemisphereLight(0xfffaff,0x98b8fa,1.64))
  const back=art.images.hall
  let key='ready',clock=0,t=0,points=0,n=0,lean=0,vel=0,aim=0,locked=0,held=false,tuck=0,beat=0,impulse=0,crumb=0
  let travel=0,turn=0,sum=0,stuck=0,center=0,duration=2.9,miss=0,land=0
  const side=()=>[1,-1,1,-1,-1,1,-1,1,-1,1,1,-1][n]||1
  const stone=0x152349,silver=0xcfdce7,glow=0xffb50e
  const metals=new Map()
  const mesh=(geo,col,x,y,z,parent=scene)=>{
    if(!metals.has(col))metals.set(col,new T.MeshStandardMaterial({color:col,roughness:.38,metalness:col===silver?.31:0}))
    const m=new T.Mesh(geo,metals.get(col));m.position.set(x,y,z);m.castShadow=true;m.userData.baked=true;parent.add(m);return m
  }
  const tube=(col,x,y,z,r,h,parent)=>mesh(new T.CylinderGeometry(r,r,h,14),col,x,y,z,parent)
  const bin=new T.Group();scene.add(bin)
  let form,handles=[],onions=[]
  // The floor and projected shadow share the athlete camera even when WebGL is disabled.
  const ground=(c,w,h)=>{
    art.bg(c,w,h,'hall')
    const wash=c.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#03132d5e');wash.addColorStop(.74,'#07407912');wash.addColorStop(1,'#03142b6e');c.fillStyle=wash;c.fillRect(0,0,w,h)
    for(let f=0;f<17;f++){
      const x=(.5+.48*sin(f*15.23))*w,y=(.39+.133*sin(f*8.63))*h,br=max(0,cos(clock*4+f*5.53))**70
      if(br<.035)continue
      const r=h*.036,g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,'rgba(255,255,255,'+br+')');g.addColorStop(.25,'rgba(222,243,255,'+.38*br+')');g.addColorStop(1,'rgba(115,170,255,0)')
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
    }
    art.shadow(c,w*.51,h*.758,min(w*.4,h*.386),h*.045,rings?.21:.5)
  }
  if(renderer.software)scene.userData.backplate=ground
  else{
    const bg=new T.Texture(back);bg.colorSpace=T.SRGBColorSpace;bg.needsUpdate=true;scene.background=bg
    scene.addEventListener('gymDispose',()=>bg.dispose())
    const grid=document.createElement('canvas');grid.width=256;grid.height=128
    const ctx=grid.getContext('2d');art.shadow(ctx,128,64,128,64,.53)
    const ink=new T.CanvasTexture(grid)
    const sm=new T.Mesh(new T.PlaneGeometry(3.5,1.36),new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false}))
    scene.add(sm);sm.rotation.x=-PI/2;sm.position.z=.16
  }
  if(pom){
    form=bakery.pastry(bin,1.88,false,2);form.scale.set(1.88,1.16,1.98);form.position.y=.40
    for(const sign of [-1,1]){
      const stand=tube(silver,.64*sign,.265,0,.058,.58);stand.rotation.z=.24*sign
      tube(stone,.71*sign,.04,0,.12,.075)
      const g=new T.Group();g.position.set(sign*.255,.953,0);scene.add(g)
      const grip=mesh(new T.CylinderGeometry(.035,.035,.30,18),silver,0,.131,0,g)
      grip.material=grip.material.clone();grip.rotation.x=PI/2
      for(const k of [-1,1])tube(silver,0,.053,k*.132,.034,.19,g)
      const light=tube(stone,sign*.335,.33,.3,.085,.05)
      light.rotation.x=PI/2
      light.material=grip.material
      handles.push(grip)
    }
  }else if(tramp){
    form=bakery.pastry(bin,1,false,2);form.scale.set(2.85,1.06,4.65)
    form.position.y=.09
    for(let i=-1;i<=1;i++)tube(stone,i*.81,.07,0,.15,.13)
  }else{
    const snack=bakery.pastry(b[2],.315,false,2);snack.position.set(.164,.038,0);snack.rotation.set(0,PI/2,PI)
    for(const sign of [-1,1]){
      const g=new T.Group();scene.add(g);onions.push(g)
      tube(stone,0,1.74,0,.022,3.18,g)
      tube(silver,0,.209,0,.037,.087,g)
      const tor=new T.TorusGeometry(.164,.044,14,72),v=tor.attributes.position,col=[]
      for(let i=0;i<v.count;i++){
        const r=1+.021*sin(i*319.18);v.setXYZ(i,v.getX(i)*r,v.getY(i)*r,v.getZ(i)*r)
        const gold=new T.Color([0xff9f22,0xe68118,0xffc847,0xffbc47][(i*73+i%3)%4]);col.push(gold.r,gold.g,gold.b)
      }
      tor.setAttribute('color',new T.Float32BufferAttribute(col,3));tor.computeVertexNormals()
      const m=mesh(tor,0xffffff,0,0,0,g);m.material.vertexColors=true
      for(let j=0;j<58;j++){
        const angle=tau*j/58
        mesh(new T.DodecahedronGeometry(.011+.006*sin(j*31)),j%3?0xf5ae34:0xa94f10,.165*cos(angle),.165*sin(angle),.043,g)
      }
    }
  }
  const spray=Array.from({length:48},(_,i)=>{
    const part=mesh(i%6?new T.DodecahedronGeometry(.016+(i%5)*.004):new T.BoxGeometry(.084,.066,.077),[0xffb533,0xe5921b,0xac4e11,0xffcb52,0x713420,0xffd693][i%6],0,0,0)
    part.visible=false;return {part,v:V()}
  })
  function scatter(y,strength=1){
    crumb=1.25
    for(const {part,v} of spray){
      part.visible=true
      part.position.set((Math.random()-.5)*.53,y,.12+Math.random()*.31)
      v.set((Math.random()-.5)*4,1+Math.random()*3,Math.random()*1.5).multiplyScalar(strength)
    }
  }
  // Two-link inverse kinematics: the palm stays fixed on its handle during each scissor.
  function steerJoint(j,target){
    const a=j.getWorldPosition(V()),q=j.parent.getWorldQuaternion(new T.Quaternion()).invert()
    j.quaternion.setFromUnitVectors(down,target.clone().sub(a).applyQuaternion(q).normalize())
  }
  function reach(j,target,sign){
    let shoulder=b[j].getWorldPosition(V()),dir=target.clone().sub(shoulder)
    const d=clamp(dir.length(),.08,.6559);dir.normalize()
    const elbow=(d*d+.317**2-.339**2)/(2*d)
    const bend=V(sign*.35,0,-1);bend.addScaledVector(dir,-bend.dot(dir)).normalize()
    const pivot=shoulder.clone().addScaledVector(dir,elbow).addScaledVector(bend,sqrt(max(0,.317**2-elbow*elbow)))
    steerJoint(b[j],pivot);steerJoint(b[j+1],target);b[j+2].rotation.set(0,0,0)
  }
  function pose(){
    const a=camera.aspect,small=clamp((1.27-a)/.9)
    let y=1.24,dist=4.5,camX=1.11
    root.rotation.set(0,-PI/2,0);hip.rotation.set(0,0,0);b[1].rotation.set(0,0,0);b[2].rotation.set(0,0,0)
    if(pom){
      const r=turn*.5,sw=sin(r),front=cos(r)
      const x=.39*sw,z=.40*front
      hip.position.set(-z,1.312+.036*sin(2*r)-miss*.10,x)
      steerJoint(b[1],V(.03*sw,1.626,0).sub(hip.getWorldPosition(V())).normalize().negate().add(hip.getWorldPosition(V())))
      b[2].rotation.set(.04,0,-.2)
      const hips=hip.getWorldPosition(V())
      for(const [i,s] of [[3,1],[10,-1]]){
        const k=r+s*(.14+.34*sin(r))
        steerJoint(b[i],hips.clone().add(V(sin(k),-.035+.15*s*cos(r),cos(k))))
        b[i+1].rotation.set(0,0,-.095);b[i+2].rotation.set(0,0,-.62)
      }
      for(const [j,s] of [[6,-1],[13,1]]){
        const raised=.135*max(0,s*sw)**5
        reach(j,V(.255*s,1.082+raised,0),s)
        const grip=handles[s===1?1:0],active=!locked&&side()===s
        grip.material.color.setHex(active?glow:silver)
        grip.material.emissive.setHex(active?0xb76a00:0x000000)
      }
      dist=4.65+small*4.15;camX=.45+.62*cos(clock*.57);y=1.26
    }else if(tramp){
      const fly=key==='air',frac=t/duration,ht=fly?4*frac*(1-frac):0
      const fold=clamp(tuck)
      const load=key==='wait'?sin(clamp(t/.35)*PI):0
      root.rotation.y=-.42
      bin.scale.y=1-.33*load
      hip.position.set(0,1.60+2.42*ht-.39*load,0);hip.rotation.z=-travel*tau
      b[1].rotation.z=-.36*fold-.24*load
      b[2].rotation.z=-.22*fold
      for(const [i,s] of [[3,1],[10,-1]]){
        b[i].rotation.set(-s*.06,0,fold*2.16+load*.69)
        b[i+1].rotation.set(0,0,-2.21*fold-1.07*load);b[i+2].rotation.z=fold*.58
        b[i+3].rotation.set(-s*.16,0,2.77-2.31*fold-1.6*load)
        b[i+4].rotation.set(0,0,.72*fold+.47*load)
      }
      dist=8.15+small*.81;camX=2.65-.35*cos(clock);y=2.29+.48*ht
    }else{
      const dx=lean*.42
      hip.position.set(0,1.055+.033*cos(t*5),dx);b[1].rotation.x=lean*.33
      for(const [i,s] of [[3,1],[10,-1]]){
        const swing=.21+.15*sin(clock*2.33)
        b[i].rotation.set(-s*.081,0,swing);b[i+1].rotation.z=-.13;b[i+2].rotation.z=-.43
        const anchor=V(-s*.555+dx*.27,2.214+.10*lean*s,0)
        onions[s===1?1:0].position.copy(anchor)
        reach(i+3,anchor.clone().add(V(0,-.158,0)),-s)
      }
      dist=4.64+small*1.39;camX=.59*cos(clock*.8)
    }
    camera.position.set(camX,y+.33,dist);camera.lookAt(0,y,0);camera.fov=41;camera.updateProjectionMatrix()
    if(!renderer.software){
      const r=back.naturalWidth/back.naturalHeight,sy=min(1,r/a),sx=min(1,a/r)
      scene.background.repeat.set(sx,sy);scene.background.offset.set((1-sx)*.5,.34*(1-sy))
    }
  }
  function endScore(){
    if(key==='done')return
    key='done';api.gauge()
    api.finish(points,pom?sum+' of 12 hand changes. The handles are now too hot to touch.':tramp?sum+' complete flips. '+stuck+' upright landings. The front row is wearing the filling.':(points/12).toFixed(1)+' seconds in balance. The onions have been returned to the chip shop.')
  }
  function press(x=.5){
    if(key==='done'||key==='result')return
    held=true
    if(key==='ready'){
      api.sound('start');key=pom?'spin':tramp?'air':'balance';t=0
      if(!rings)return
    }
    if(rings){impulse=x<.5?-1:1;return}
    if(pom&&!locked){
      locked=1
      const pts=side()===(x<.5?-1:1)?round(10*clamp(1-max(0,abs(beat-.75)-.052)*4)):0
      points+=pts;if(pts)sum++;else miss=1
      api.flash('',pts?'+'+pts+'   ·   '+(pts===10?'Perfect grip':'Held on'):'A slippery handle',.34)
      api.sound(pts?'hit':'miss');if(!pts)scatter(1,.61)
    }
  }
  function release(){held=false;impulse=0}
  function update(dt){
    clock+=dt;t+=dt;miss=max(0,miss-dt*2)
    if(key==='spin'){
      const period=1.11-.026*n;beat=clamp(t/period);turn=(n+beat)*tau
      if(beat>=1){
        if(!locked){miss=1;api.sound('miss');scatter(1,.6)}
        t=beat=locked=0;n++
        if(n>=12){key='result';api.gauge()}
      }
    }else if(key==='balance'){
      aim=.41*sin(t*1.81)+.12*sin(3.37*t)
      vel+=dt*(impulse*6.85-vel*4.1-lean*.92+sin(t*3.5)*.61)
      lean=clamp(lean+vel*dt,-1,1)
      if(abs(lean-aim)<.19)sum+=dt
      points=round(clamp(sum,0,10)*12)
      if(t>=10){key='result';t=0;api.gauge();scatter(2.12,.88)}
    }else if(key==='air'){
      const frac=clamp(t/duration)
      tuck=clamp(tuck+dt*(held?7:-9.5))
      travel=min(2.27,travel+dt*tuck*(2.48/duration))
      if(frac>=1){
        const flips=clamp(round(travel),0,2),err=abs(travel-flips)
        const bonus=round(10*clamp(1-max(0,err-.04)*6.2))
        const earned=flips*10+bonus
        if(bonus>=8)stuck++
        sum+=flips;points+=earned
        api.sound(bonus>=8?'cheer':'hit')
        api.flash('+'+earned,bonus>=8?'Stuck the landing':'Mashed potato',.55)
        key='wait';t=0;land=travel-flips;scatter(.53)
      }
    }else if(key==='wait'){
      travel=land*(1-clamp(t/.28));tuck=clamp(tuck-dt*8)
      if(t>.78){
        if(++n===4){key='result';api.gauge();t=0}
        else{key='air';t=0;travel=0;duration-=.125}
      }
    }else if(key==='result'&&t>.76){endScore();return}
    if(crumb>0)for(const {part,v} of spray){
      if(!part.visible)continue
      part.position.addScaledVector(v,dt);v.y-=dt*6.64;part.rotation.x+=dt*6;part.rotation.y+=dt*4
      if(part.position.y<0)part.visible=false
    }
    crumb-=dt
    if(key!=='result'&&key!=='done'){
      const ready=key==='ready'
      if(pom){
        api.hud('Grip',n+1+' / 12','Points',points,ready?'Tap to start the routine':locked?'Get ready for the next grip':side()>0?'Tap RIGHT in the green':'Tap LEFT in the green')
        if(!ready)api.gauge(beat,.64,.86)
      }else if(tramp){
        api.hud('Jump',n+1+' / 4','Points',points,ready?'Hold to launch and spin':key==='wait'?'Hold for the next bounce':held?'Release in green to land':'Hold to tuck again')
        if(key==='air')api.gauge(clamp(travel/2.3),1.895/2.3,2.016/2.3)
        else api.gauge()
      }else{
        api.hud('Hold',Math.ceil(10-(ready?0:t))+' s','Points',points,ready?'Tap to begin · Hold either side to lean':'Keep the marker inside the moving band')
        api.gauge((lean+1)/2,(aim+.81)/2,(aim+1.19)/2)
      }
    }
    pose()
  }
  return {update,down:press,up:release,move(x){if(rings&&held)impulse=x<.5?-1:1},cancel:release,
    key(code,on){if(!['ArrowLeft','ArrowRight','Space','Enter'].includes(code))return
      if(on)press(code==='ArrowLeft'?.23:code==='ArrowRight'?.77:pom&&side()<0?.23:.77)
      else release()}}
}
