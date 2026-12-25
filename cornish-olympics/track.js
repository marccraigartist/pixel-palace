import {makeBakery} from './pastry.js'
import {makeStadium} from './stadium.js'
import {createAthlete} from './athlete.js'
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v)), mix=(a,b,t)=>a+(b-a)*t
const ease=t=>(t=clamp(t),t*t*(3-2*t)), wave=t=>1-Math.abs(t%2-1)
const rad=Math.PI/180
export function createTrack(T,scene,camera,renderer,api,event){
  const type=event.id, sprint=type==='sprint', hurdles=type==='hurdles', race=sprint||hurdles, jump=type==='jump', jav=type==='javelin'
  const line=sprint?100:hurdles?110:jump?36:30
  const bakery=makeBakery(T,renderer)
  const stadium=makeStadium(T,scene,type,renderer,bakery)
  const v3=(...a)=>new T.Vector3(...a), actors=[],fallen=[]
  const add=(geometry,colour,parent=scene,roughness=.65)=>{
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:colour,roughness}));parent.add(m);m.castShadow=true;return m
  }
  const [gold,silver,bronze]=event.goals
  const finalTimes=race?[bronze+.14,bronze,gold,0,silver,bronze+.34,bronze+.43,bronze+.56]:[0]
  
  // For the podium, the three fastest opponents finish on the listed medal targets.
  
  for(let i=0;i<finalTimes.length;i++){
    const mine=i===(race?3:0),z=race?(i-3)*1.22:0
    const runner=createAthlete(T,mine?0:i<3?i+1:i)
    scene.add(runner.root)
    if(sprint){
      const head=runner.root.children[0].skeleton.bones[2]
      runner.crown=bakery.pastry(head,mine?1.08:.89,false,mine?2:1)
      runner.crown.position.set(.016,.196,0)
      runner.crown.rotation.y=-.39
    }
    actors.push({...runner,i,mine,x:0,z,y:0,cycle:0,v:0,mode:race?'set':'idle',t:0,bar:0,start:.13+i*.013,finish:finalTimes[i]})
    if(race){
      const rail=add(new T.BoxGeometry(.86,.043,.075),0x84919f);rail.position.set(-.72,.028,z)
      for(const side of [-1,1]){
        const p=add(new T.BoxGeometry(.19,.145,.142),0x374354)
        p.rotation.z=.74;p.position.set(-.848-side*.155,.097,z+.113*side)
      }
    }
  }
  const me=actors.find(a=>a.mine)
  let state=race?'prepare':'power',clock=0,time=0,phase=0,goAt=2.0+Math.random()*.48
  let power=0,angle=0,stamina=.33,lastPress=-10,autoStart=false,reaction=null,cleared=0,distance=0,release=0
  let fly=0,shot,carryView,impact,windup,sand,particles,mark,launchX=0
  if(jav){
    shot=new T.Group();scene.add(shot)
    const pasty=bakery.pastry(shot,1.28,false,2)
    pasty.position.y=-.24
    // A near-plane carry model keeps the pastry in view beside the eye line.
    carryView=bakery.pastry(scene,.46,false,2)
    carryView.visible=false
  }
  // In the gravy jump the baker has to keep a pasty above the sauce.
  let lunch
  if(jump){
    lunch=bakery.pastry(scene,.54,false,2)
    carryView=bakery.pastry(scene,.43,false,2)
    carryView.visible=false
  }
  const spectators=[]
  if(jump||jav){
    // The official pastry jury, appointed at the Falmouth lunch interval.
    const positions=jump?[-1,6,12,18,24,29,32,35.5,37.8,40.3,42.7,45,47.5]:[-1,7,13,18,23,28,60,70,80,90,100,110,120]
    positions.forEach((x,i)=>{
      const plinth=new T.Group()
      plinth.position.set(x,0,jump?-3.14:-4.22)
      const bun=bakery.pastry(plinth,1.63,true)
      bun.position.y=.388
      bun.rotation.y=-.41
      scene.add(plinth)
      spectators.push(plinth)
    })
  }
  if(jump){
    particles=Array.from({length:210},()=>[Math.random(),Math.random()*4.6,Math.random()*4,Math.random()*3-1.5])
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(particles.length*3),3))
    sand=new T.Points(geo,new T.PointsMaterial({color:0xffdfa2,size:.036,transparent:true}))
    sand.visible=false;sand.frustumCulled=false;scene.add(sand)
    mark=add(new T.CircleGeometry(1,32),0xad8253);mark.visible=false;mark.rotation.x=-Math.PI/2;mark.scale.set(.58,.33,1)
  }
  // A fresh handful of crumbs from each collision or hard landing.
  const crumbs=Array.from({length:26},(_,i)=>{
    const bit=add(new T.DodecahedronGeometry(.023+.025*Math.random(),0),[0xffd272,0xfe9e34,0xd36518][i%3])
    bit.visible=false
    return {bit}
  })
  let crumbTime=5
  function scatter(x,y,z){
    crumbTime=0
    for(const c of crumbs){
      c.bit.visible=true
      c.bit.position.set(x+(Math.random()-.5)*.75,y+Math.random()*.2,z+(Math.random()-.5)*.7)
      c.vx=Math.random()*4-1;c.vy=Math.random()*3.7+.45;c.vz=Math.random()*5-2.5
    }
  }
  function change(s){state=s;phase=0}
  function press(){
    if(state==='prepare'){
      change('false');api.flash('False start','Wait for GO',1.1);api.sound('miss');api.hud('Time','0.00 s','Lane','4','The oven is still preheating');return
    }
    if(state==='race'){
      if(sprint){
        if(time-lastPress<.074)return
        if(reaction===null){reaction=time;stamina=.87;api.flash('','Reaction  '+time.toFixed(3)+' s',.48)}
        stamina=clamp(stamina+.22);lastPress=time
      }else if(!me.air && me.bar<10){
        const delta=13.72+9.14*me.bar-me.x
        if(delta>5.8){api.sound('tick');return}
        takeoff(me,delta)
      }
      return
    }
    if(state==='power'){
      power=clamp(power/.96);change('approach');api.sound('start')
      api.flash(Math.round(power*100)+'%','Run-up power',.6)
    }else if(state==='approach'){
      if(jump){
        launchX=me.x;fly=.765+.056*power
        distance=launchX-line+fly*(8.2+2.16*power)*.914+.85
        if(distance<2.05){foul('Too early. You’ll be gravy.');return}
        change('flight');api.sound('shoot')
      }else{
        release=angle;change('windup');api.sound('tick')
      }
    }
  }
  function takeoff(a,delta){
    // The leading leg crosses first, with the hip travelling over the crossbar just after the apex.
    const hit=delta<1.25||delta>3.75
    a.air={hit,at:a.x,span:hit?Math.max(3.55,delta+.35):clamp(delta*1.81,3.28,4.8)}
    if(a.mine){
      if(!hit)cleared++
      api.sound(hit?'miss':'shoot')
      if(hit)api.flash('',delta>3.75?'Too early. Mind the crust!':'Too late. Pasty ambush!',.45)
      else if(Math.abs(delta-2.37)<.35)api.flash('','Flawless pastry clearance',.41)
    }
  }
  function obstacle(a){
    let delta=13.72+a.bar*9.14-a.x
    if(a.bar<10){
      if(!a.air&&delta<=(a.mine?.53:2.19+.14*Math.sin(a.i+a.bar)))takeoff(a,delta)
      if(delta<=.12){
        if(a.air?.hit||!a.air){
          fallen.push({mesh:stadium.hurdles[a.i][a.bar],t:0})
          if(a.mine){a.v*=.47;api.sound('hit');scatter(a.x,.66,a.z)}
        }
        a.bar++
      }
    }
    if(a.air){
      let t=clamp((a.x-a.air.at)/a.air.span)
      a.mode='hurdle';a.t=t;a.y=(a.air.hit?.185:.479)*4*t*(1-t)
      if(t>=1)a.air=null
    }
  }
  function raceUpdate(dt){
    let oldTime=time
    if(state!=='runout')time+=dt
    for(const a of actors){
      const prev=a.x
      if(!a.mine){
        const sec=Math.max(0,(state==='runout'?time+phase:time)-a.start),tau=1.19+.053*a.i
        const integral=t=>t-tau*(1-Math.exp(-t/tau))
        const max=line/integral(a.finish-a.start)
        a.v=max*(1-Math.exp(-sec/tau))
        a.x=max*integral(sec)
        a.launch=clamp(sec/.24)
      }else{
        if(sprint)stamina=clamp(stamina-dt*.77)
        if(sprint&&reaction===null&&time>.68){autoStart=true;reaction=.68;stamina=.05}
        const target=sprint?7.45+4.65*clamp(stamina*1.15):9.56
        const running=sprint?(reaction!==null):time>.16
        if(running)a.v+=(target-a.v)*(1-Math.exp(-dt/(hurdles&&a.x>10?.78:1.27)))
        a.x+=a.v*dt
        a.launch=running?clamp((time-(sprint?reaction:.16))/.24):0
      }
      a.mode=a.v>.01?'run':'set';a.y=0;a.lean=ease((a.x-line+1.8)/1.6)*(1-ease((a.x-line)/2.1))
      if(hurdles)obstacle(a)
      if(a.mine&&a.x>=line&&state==='race'){
        time=oldTime+dt*clamp((line-prev)/Math.max(.00001,a.x-prev))
        change('runout');api.sound('cheer')
      }
    }
    if(state==='runout'){
      api.gauge();api.hud('Time',time.toFixed(2)+' s','Distance',line+' m',hurdles?'Pastry inspection complete':'Hats off to the chef')
      if(phase>.63){
        const rank=1+actors.filter(a=>!a.mine&&a.finish<Number(time.toFixed(2))).length
        api.finish(+time.toFixed(2),'Place '+rank+' of 8   ·   '+(hurdles?cleared+' of 10 pasties cleared. '+(cleared===10?'All ten have lodged an appeal.':'The crumbs are evidence.'):autoStart?'Automatic start. The hat took charge.':'Reaction '+(reaction??0).toFixed(3)+' s. '+(rank===1?'Your hat won by a crimp.':'Your hat wants a new coach.')))
      }
    }else{
      if(sprint){
        api.gauge(stamina,.84,1,true)
        api.hud('Time',time.toFixed(2)+' s','Speed',(me.v*3.6).toFixed(1)+' km/h',time-lastPress>.65?'Keep tapping to sprint':'Tap fast. The pasty is still hot!')
      }else{
        const delta=13.72+me.bar*9.14-me.x
        let show=me.bar<10&&!me.air
        api.gauge(show?1-clamp(delta/9.14):null,1-3.75/9.14,1-1.25/9.14)
        api.hud('Time',time.toFixed(2)+' s','Cleared',cleared+' / 10',me.bar>=10?'Dash to the bakery!':show&&delta<=3.75&&delta>=1.25?'Jump now!':'Tap in the green to clear the pasty')
      }
    }
    for(const k of fallen){k.t+=dt;k.mesh.rotation.z=-1.51*ease(k.t/.33);k.mesh.position.x+=Math.max(0,1-k.t/.4)*dt*1.8;k.mesh.position.y=.48*ease(k.t/.33)}
  }
  function foul(text){
    change('foul');api.gauge();api.sound('miss');api.flash('Foul',text,1)
    api.hud('Distance','—','Attempt','Foul','')
    me.mode='idle';me.v=0;me.y=0
  }
  function fieldUpdate(dt){
    if(state==='foul'){if(phase>1.1)api.finish(null,'The gravy has claimed another pair of trainers. Save your lunch. Jump just before the white line.');return}
    if(state==='power'){
      power=wave(phase/.98)
      api.gauge(power,.86,1,true)
      api.hud('Power',Math.round(clamp(power/.96)*100)+'%','Run-up',line+' m','Tap near full power to start')
      return
    }
    if(state==='approach'||(state==='windup'&&me.x<line-1.6)){
      me.mode=jav?'carry':'run'
      me.v=((jav?6.38:8.2)+power*2.16)*(1-Math.exp(-time/.94))
      me.x+=me.v*dt;time+=dt
      const left=line-me.x
      if(jump){
        api.hud('To board',Math.max(0,left).toFixed(2)+' m','Speed',(3.6*me.v).toFixed(1)+' km/h',left<1.15?'Jump now!':'Tap just before the white line')
        api.gauge(left<11?1-clamp(left/8):null,.86,1)
        if(left<=0)foul('Both feet in the gravy!')
      }else{
        angle=14+wave(Math.max(0,time-.36)/1.19)*51
        if(state==='approach'){
          api.hud('Angle',Math.round(angle)+'°','Power',Math.round(power*100)+'%','Tap to lock your angle near 40°')
          api.gauge((angle-14)/51,21/51,31/51)
          if(left<=1.6){release=angle;change('windup')}
        }else{
          api.hud('Angle',Math.round(release)+'°','Power',Math.round(power*100)+'%','Angle locked. Clear the airspace.')
          api.gauge()
        }
        if(left<=1.6){me.x=line-1.6;change('throw')}
      }
    }
    if(jump){
      if(state==='flight'){
        const t=clamp(phase/fly)
        me.x=mix(launchX,line+distance-.85,t)
        me.y=4.905*fly*fly*t*(1-t);me.mode='jump';me.t=t
        api.gauge();api.hud('Distance',Math.max(0,me.x+.85-line).toFixed(2)+' m','Board',(line-launchX).toFixed(2)+' m','')
        if(t>=1){
          change('land');api.sound('hit');api.sound('cheer');me.v=0
          scatter(me.x+.71,.03,0);mark.visible=sand.visible=true;mark.position.set(me.x+.6,.017,0)
        }
      }
      if(state==='land'){
        me.mode='land';me.t=clamp(phase/.68);me.x+=.036*Math.exp(-phase*9)*dt*100
        const points=sand.geometry.attributes.position
        particles.forEach(([lag,vx,vy,vz],i)=>{
          let t=Math.max(0,phase-lag*.13)
          points.setXYZ(i,line+distance-.16+vx*t,Math.max(-.4,vy*t-4.905*t*t),vz*t+lag*.28-.14)
        })
        points.needsUpdate=true
        api.hud('Distance',distance.toFixed(2)+' m','Power',Math.round(power*100)+'%','')
        if(phase>.93)api.finish(+distance.toFixed(2),'Take-off '+(line-launchX).toFixed(2)+' m before the board. The pasty has landed safely.')
      }
    }else{
      if(state==='throw'){
        me.t=clamp(phase/.66);me.mode='throw';me.v=0;me.x=line-1.6+ease(me.t)*.82
        if(me.t>=.55&&!windup){windup=true;me.t=.55}
      }
      if(impact){
        api.hud('Distance',distance.toFixed(2)+' m','Angle',Math.round(release)+'°','')
        if(phase>1)api.finish(+distance.toFixed(2),'Power '+Math.round(power*100)+'%   ·   Release '+Math.round(release)+'°. Air traffic control has been notified.')
      }else if(fly){
        // Ballistic flight with mild lift and speed-dependent aerodynamic drag.
        let v=Math.hypot(fly.vx,fly.vy)
        fly.vx+=(-.0015*v*fly.vx-.00085*v*fly.vy)*dt
        fly.vy+=(-9.81-.0015*v*fly.vy+.00085*v*fly.vx)*dt
        shot.position.x+=fly.vx*dt;shot.position.y+=fly.vy*dt
        fly.time+=dt
        shot.rotation.set(.34*Math.sin(fly.time*6),-.64+.36*Math.sin(fly.time*4),release*rad-6.8*fly.time,'YXZ')
        distance=Math.max(0,shot.position.x-line)
        api.gauge()
        api.hud('Distance',distance.toFixed(2)+' m','Angle',Math.round(release)+'°','')
        // Touchdown is the first point of the tumbling crust to meet the turf.
        if(shot.position.y<.85){
          const crust=shot.children[0],points=crust.geometry.attributes.position
          crust.updateWorldMatrix(true,false)
          let bottom=9,contact=0
          const v=v3()
          for(let i=0;i<points.count;i++){
            v.fromBufferAttribute(points,i).applyMatrix4(crust.matrixWorld)
            if(v.y<bottom){bottom=v.y;contact=v.x}
          }
          if(bottom>.002)return
          shot.position.y-=bottom
          distance=Math.max(0,contact-line)
          scatter(contact,.03,shot.position.z)
          impact=true;change('stuck');api.sound('hit');api.sound('cheer')
        }
      }
    }
  }
  let lastFoot=0
  function update(dt){
    clock+=dt
    let speed=state==='runout'?.44:state==='flight'?.37:state==='land'?.62:1
    if(state==='approach'&&jump&&line-me.x<6)speed=.275
    if(state==='throw'&&!fly)speed=.59
    if(state==='race'&&hurdles&&me.x>8&&me.bar<10)speed=.83
    dt*=speed;phase+=dt
    if(state==='prepare'){
      if(clock>=goAt){
        change('race');api.flash('Go!','',.4);api.sound('start')
      }else if(clock>=1.1&&!me.set){
        me.set=true;api.flash('Set','',goAt-clock+.05);api.sound('tick')
      }else if(!me.init){
        me.init=true;api.flash('On your marks','',1.1)
      }
      api.hud('Time','0.00 s','Lane','4',sprint?'Tap fast after GO. Keep your hat on.':'After GO, tap in the green zone')
    }else if(state==='false'){
      if(phase>1.18){change('prepare');me.set=false;me.init=false;clock=0;goAt=1.9+.56*Math.random()}
    }else if(race)raceUpdate(dt)
    else fieldUpdate(dt)
    for(const a of actors){
      a.cycle=(a.cycle+dt*(.73+Math.min(1.05,a.v/10)*1.62)*(1-(a.i-3)*.006))%1
      if(a.mode==='set')a.cycle=(a.i%2)*.5+.012*a.i
      if(a.mode==='idle')a.t=clock%2/2
      if(a.mode==='set')a.t=state==='prepare'?ease((clock-.94)/.37):1
      if(a.mine&&(a.mode==='run'||a.mode==='carry')&&lastFoot!==Math.floor(a.cycle*2)){
        api.sound('step');lastFoot=Math.floor(a.cycle*2)
      }
      a.root.position.set(a.x,a.y,a.z)
      a.pose({cycle:a.cycle,speed:a.v,mode:a.mode,t:a.t,lean:a.lean||0,launch:a.launch??1})
    }
    if(sprint){
      for(const a of actors){
        const angle=Math.sin(a.cycle*2*Math.PI)
        a.crown.rotation.y=mix(.42,-.39,a.launch??0)
        a.crown.rotation.z=.055*angle*(1+a.v*.08)
        a.crown.position.y=.196+Math.abs(angle)*.0016*a.v
        a.crown.visible=!a.mine||!api.eyes?.()
      }
    }
    if(crumbTime<1.24){
      crumbTime+=dt
      for(const c of crumbs){
        c.bit.rotation.x+=dt*8
        c.bit.position.x+=c.vx*dt
        c.bit.position.z+=c.vz*dt
        c.bit.position.y+=c.vy*dt
        c.vy-=9.81*dt
        if(c.bit.position.y<0||crumbTime>=1.2)c.bit.visible=false
      }
    }
    spectators.forEach((p,i)=>{
      const leap=Math.max(0,Math.sin(clock*5.9+i*.81))
      p.position.y=leap*.19
      p.rotation.z=.08*Math.sin(clock*5.9+i*.81)
    })
    if(jump){
      me.hand.getWorldPosition(lunch.position)
      lunch.position.z+=.103
      lunch.position.x+=.054
      lunch.position.y=Math.max(.036,lunch.position.y-.034)
      lunch.rotation.set(-.085,-.14,.15*Math.sin(me.cycle*Math.PI*2)*clamp(me.v/6),'YXZ')
    }
    if(jav&&!fly){
      me.hand.getWorldPosition(shot.position)
      shot.position.y+=me.mode==='idle'?.025:.218
      shot.position.z+=.096
      shot.rotation.set(0,-.24,(me.mode==='throw'?mix(7,release,ease(me.t/.55)):me.mode==='idle'?23:9)*rad,'YXZ')
      if(windup){
        const v=21.3+power*9.16
        fly={time:0,vx:v*Math.cos(release*rad),vy:v*Math.sin(release*rad)}
        api.sound('shoot')
      }
    }
    cameraMove(dt)
  }
  const pin=v3()
  function cameraMove(dt){
    const ar=camera.aspect,portrait=clamp((1.4-ar)/.92)
    let x=me.x,tx=x,y=1,dx=0,dy=1.6,dz=5.6,z=0,fov=39+portrait*14
    if(race){
      const k=ease(time/1.9),end=ease((x-line+13)/14)
      // Tracking camera above the near lanes, followed by a tighter finish.
      dx=mix(sprint?1.39:2.33,hurdles?-2.7:-3.9,k)+end*4.9;dy=mix(.92,hurdles?3.25:3.8,k)-end*.85
      dz=mix(sprint?2.28:1.95,7.15,k)+end*1.1;tx=x+mix(-.2,hurdles?1.9:1.02,k)*(1-end)
      y=mix(sprint?.77:.66,sprint?1.22:1.06,k);fov+=3*k;dy+=.45*Math.sin(k*Math.PI)
      const lead=ease((me.x-actors[2].x+.25)/2.5)*k
      tx-=lead*(hurdles?.8:1.64)*(1-.4*end)
      dz+=lead*1.25
      dy+=lead*.61
      dx-=lead*.62
      if(portrait>0){dz+=portrait*k*2.45;dy+=portrait*k*1.46;tx-=portrait*.52*k}
    }else if(jav&&fly){
      x=shot.position.x
      const trail=ease((x-line)/15),land=ease((8-shot.position.y)/8)*(fly.vy<0?1:0)
      dx=mix(-3.8,-4.9,trail)+land*2;dz=mix(4.32,4.74,trail)+.75*land
      y=shot.position.y;dy=y+1.2+trail*2.3-1.3*land;tx=x+.33
      z=.35;fov=35+portrait*14
    }else{
      const k=ease(x/8),end=ease((x-line+6)/7)
      dx=mix(2.28,-1.73,k)+end*1.2
      dz=mix(3.48,5.43,k)+portrait*1.95*k;dy=mix(1.26,1.75,k)+.44*end
      tx=x+1.45*k-end*.67-.4*k*portrait
      if(jav){dx-=end*3.15;tx=x+1.5*k-portrait*k*.69;dy=1.58;y+=.14+end*.32}
      if(jump){y+=me.y*.83-(state==='land'?.35*ease(phase/.23):0);dy+=me.y*.18;dz-=.7*end}
    }
    const pov=api.eyes?.()&&!(jav&&fly)
    camera.near=pov?.135:.035
    if(pov){
      // Follow the eye line without transmitting the high-frequency pitch of the neck.
      const ready=me.mode==='set'?0:me.launch??1
      const bob=Math.sin(me.cycle*4*Math.PI-.7)
      const stride=clamp(me.v/8)
      const landing=jump?(state==='land'?1:state==='flight'?ease((me.t-.67)/.33):0):0
      const shift=state==='flight'&&jump?.32*ease((me.t-.63)/.37):0
      const headX=me.x+mix(.39,.44,ready)+shift+(jump?.25*landing:0)
      const headY=mix(.835,1.657,ready)+me.y+bob*.033*stride-.7*landing
      const side=.015*Math.sin(2*Math.PI*me.cycle)*stride
      camera.position.set(headX,headY,side)
      const pitch=jump?mix(.16,.36,ease((me.x-line+9)/9)):jav?.075:hurdles?.165:.132
      const turn=sprint&&state==='prepare'?1.27*(1-ease((clock-.42)/.98)):0
      camera.lookAt(headX+12*Math.cos(turn),headY-12*pitch,-12*Math.sin(turn))
      camera.rotateZ(.013*stride*Math.sin(2*Math.PI*me.cycle))
      camera.fov=66+portrait*12+stride*4
    }else{
      camera.position.set(x+dx,dy,dz);camera.fov=fov;camera.lookAt(tx,y,z)
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    if(jav||jump){
      if(jav)shot.visible=!pov
      if(jump)lunch.visible=!pov
      carryView.visible=!!pov
      if(pov){
        const swing=Math.sin(me.cycle*2*Math.PI),reach=state==='throw'?ease(me.t/.55):0
        carryView.scale.setScalar((jump?.398:.51)-.16*portrait)
        const offset=Math.tan(camera.fov*rad*.5)*ar
        carryView.position.set(offset*(.584-.23*reach),-.425+(jump?.044:.019)*swing+.52*reach+(jump&&state==='flight'?.176*Math.sin(Math.PI*me.t):0),-.77)
        carryView.position.applyMatrix4(camera.matrixWorld)
        carryView.rotation.set(-.014,-1.93,.10,'YXZ')
        carryView.rotateZ(-.27+.038*swing+reach*.94)
      }
    }
    stadium.update(x,dt)
    bakery.update(camera)
    if(!pov&&race&&(state==='race'||state==='runout')&&time>.47){
      pin.set(me.x+.08,me.y+(sprint?2.32:1.99),0).project(camera)
      api.pin((pin.x+1)/2,(1-pin.y)/2)
    }else api.pin()
  }
  return {update,down:press,key(code,held){if(held&&(code==='Space'||code==='Enter'))press()},cancel(){}}
}
