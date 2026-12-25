// The six trials of the athletics bakery. Distances, flight and gravity are in SI units.
import {makeBakery} from './pastry.js'
import {makeStadium} from './stadium.js'
import {createAthlete} from './athlete.js'

export const athleticsEvents=[
 {id:'relay',name:'Hot Pasty Relay',short:'Hot Relay',cat:'Athletics',unit:'s',goals:[11.95,13.2,14.55],steps:[
   'Tap or press Space to send the first runner down the 100 m straight. Four runners share one dangerously hot lunch.',
   'Tap once in the green zone at each of the three handovers. Aim for the middle when the hands meet.',
   'A fumbled pasty costs time. The clock includes all three bakery delays.']},
 {id:'vault',name:'Pasty Pole Vault',short:'Pole Vault',cat:'Athletics',unit:'m',goals:[5.75,5.25,4.7],steps:[
   'Tap or press Space to run with a very long stick of celery.',
   'Tap in the green zone to plant the celery. As it bends, tap in the next green zone to push away.',
   'Clear the suspended family pasty. The judges measure the height of your hips at the crossing.']},
 {id:'discus',name:'Discus Crustus',short:'Discus Crustus',cat:'Athletics',unit:'m',goals:[68,57,43],steps:[
   'Tap or press Space to spin. Tap again in the green zone to release before the third turn ends.',
   'During flight, tap once in each green zone to bank the crust away from three hungry seagulls.',
   'Each successful raid costs airspeed. The distance is measured at first contact with the turf.']},
 {id:'hammer',name:'Hammer & Pasty',short:'Hammer & Pasty',cat:'Athletics',unit:'m',goals:[77,66,54],steps:[
   'Tap or press Space to start spinning a 40 kg pasty on a chain.',
   'Tap in the green zone on each of the first three turns to build speed. The turns get faster.',
   'Tap once on the fourth turn to release. Aim for the centre of the green zone.']},
 {id:'triple',name:'Triple Crimp Jump',short:'Triple Jump',cat:'Athletics',unit:'m',goals:[17.1,15.6,13.5],steps:[
   'Tap or press Space to start your run towards three freshly inflated pasties.',
   'Tap in the green zone on each landing. Your next jump depends on how well you time the bounce.',
   'The first two pasties carry you to the next one. The third launches you into the crumb pit.']},
 {id:'walk',name:'Extreme Pasty Walking',short:'Pasty Walking',cat:'Athletics',unit:'pts',goals:[162,132,100],steps:[
   'Keep a hot pasty between your knees. Tap or press Space to start, then follow the foot shown. Tap that side or use the arrow keys.',
   'Take 20 alternating steps. Each green beat earns up to 10 points. Wait for the next beat if you miss one.',
   'Too soon or twice on a beat counts as running. Three red cards and the judges confiscate your lunch.']}
]
const {PI,sin,cos,max,min,abs,sqrt,exp,pow}=Math,TAU=2*PI
const clamp=(x,l=0,r=1)=>max(l,min(r,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=clamp(x),x*x*(3-2*x)),q=(p,c,r)=>clamp(1-abs(p-c)/r)
export function createAthletics(T,scene,camera,renderer,api,event,art){
  const id=event.id,throwing=id==='hammer'||id==='discus'
  const env=throwing?'javelin':id==='triple'?'jump':'sprint'
  scene.userData.kind=env
  const bakery=makeBakery(T,renderer),stadium=makeStadium(T,scene,env,renderer,bakery)
  const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0),to=vec()
  const him=createAthlete(T);scene.add(him.root)
  const mats=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,7),cyl=new T.CylinderGeometry(1,1,1,10)
  const gold=0xffb129,navy=0x11223c,ink=0x11131b,white=0xfffbed,red=0xe13713,green=0x12d675
  function item(parent,geo,col,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){
    if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.55,metalness:col===0xafb6bf?.41:.015}))
    const o=new T.Mesh(geo,mats.get(col));o.position.set(x,y,z);o.scale.set(sx,sy,sz)
    o.castShadow=true;o.receiveShadow=true;o.userData.baked=true;parent.add(o);return o
  }
  const group=(parent=scene,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
  const block=(...a)=>item(scene,cube,...a)
  function strut(o,a,b,r){
    o.position.copy(a).lerp(b,.5)
    const d=to.copy(b).sub(a)
    o.scale.set(r,max(.0001,d.length())*1.03,r);o.quaternion.setFromUnitVectors(up,d.normalize())
  }
  const centred=(parent,size,level=2)=>{
    const g=group(parent);const o=bakery.pastry(g,size,false,level)
    o.position.y=-.23*size;return g
  }
  const bones=a=>a.root.children[0].skeleton.bones
  function arm(a,side,ang,bend,out=.08){
    const b=bones(a),i=side?13:6
    b[i].rotation.set(side?out:-out,0,ang-b[1].rotation.z,'ZXY')
    b[i+1].rotation.set(side?-.055:.055,0,bend,'ZXY')
  }
  function marker(x,z,col){
    const g=group(scene,x,0,z)
    item(g,cyl,navy,0,.365,0,.022,.73,.022)
    item(g,cube,col,.17,.63,0,.37,.205,.023)
    item(g,cube,white,.17,.63,0,.371,.037,.024)
    item(g,cube,white,.17,.63,0,.039,.206,.025)
    item(g,cyl,ink,0,.038,0,.13,.076,.13)
    return g
  }
  // Flying crumbs, cubes of swede, red onion and steak, instanced from a single tray.
  const bits=Array.from({length:32},(_,i)=>{
    const body=item(scene,cube,[0xf09422,0xffcc7e,0xffda87,0x72391d,0xb04746,0xffaf27][i%6])
    body.visible=false
    return {body,v:vec(),age:10}
  })
  let slot=0
  function spray(p,n=18,k=1,vx=0){
    for(let i=0;i<n;i++){
      const b=bits[slot++%bits.length],o=b.body
      b.age=0;o.visible=true;o.position.copy(p)
      b.v.set(vx+(Math.random()-.43)*4*k,(.8+Math.random()*3.35)*k,(Math.random()-.5)*3*k)
      o.scale.setScalar((.019+Math.random()*.049)*k);o.scale.y*=.6;o.rotation.x=i
    }
  }
  function steam(p,n=9){
    const dots=Array.from({length:n},(_,i)=>item(p,ball,i%3?white:0xffda88,0,0,0,.014))
    return f=>dots.forEach((dot,i)=>{
      const t=(clock*1.45+i/n)%1
      dot.position.set(sin(t*11+i)*.127-t*.18,.13+t*.47,.02*sin(9*t));dot.scale.setScalar(.022*sin(t*PI)*f)
    })
  }
  function go(){api.sound('start');api.flash('Go!','',.36)}
  function result(score,txt){
    if(done)return
    done=true;api.gauge();api.pin();api.finish(score==null?null:Math.round(score*100)/100,txt)
  }
  const hud=(a,b,d,e,h)=>api.hud(a,String(b),d,String(e),h)
  const gate=(p,c,r)=>api.gauge(clamp(p),clamp(c-r),clamp(c+r))
  const flash=(label,msg,success,dur=.61)=>{api.sound(success?'hit':'miss');api.flash(label,msg,dur)}
  let clock=0,done=false,focus=0,portrait=0
  function lens(x,y,dx,dy,dz,fov=38,z=0){
    focus=x
    const wide=max(1,1.06/max(camera.aspect,.27))
    const k=1+(wide-1)*.78
    camera.position.set(x+dx*k,y+dy*k,z+dz*k)
    camera.fov=fov+portrait*4;camera.near=.045;camera.lookAt(x,y,z)
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  const game=({relay,walk,triple,vault,discus:thrower,hammer:thrower})[id]()
  function update(dt){
    if(done)return
    clock+=dt
    portrait=clamp((1.31-camera.aspect)/.89)
    game.step(dt)
    for(const b of bits){
      if(!b.body.visible)continue
      b.age+=dt
      const o=b.body
      b.v.y-=dt*9.81;o.position.addScaledVector(b.v,dt);o.rotation.z+=dt*9;o.rotation.x+=dt*6
      if(o.position.y<.024){o.position.y=.024;b.v.y=abs(b.v.y)*.32;b.v.x*=.68;b.v.z*=.68}
      if(b.age>1.5)o.visible=false
    }
    stadium.update(focus,dt)
  }
  function click(x=.5,y=.5){if(!done)game.press(x,y)}
  return {update,down:click,key(code,held){if(!held)return
    if(code==='Space'||code==='Enter')click()
    if(id==='walk'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code))click(code==='ArrowLeft'||code==='KeyA'?.25:.75)
  },cancel(){}}

  function relay(){
    const team=[him,...[1,4,6].map(s=>{const a=createAthlete(T,s);scene.add(a.root);return a})]
    const parcel=group(),loaf=centred(parcel,.67),hot=steam(parcel,13)
    const hands=vec(),glove=vec()
    const zones=[25,50,75]
    for(const x of zones){
      block(green,x,.011,0,2.05,.017,1.19)
      for(const s of [-1,1]){block(white,x+s*1.02,.022,0,.085,.012,1.19);marker(x,s*1.33,ink)}
    }
    const splits=[0,0,0]
    let t=0,running=false,leg=0,input=false,penalty=0,p=0,x=0,next=25,speed=0,end=0,jump=0,delays=0,count=0
    function pass(){
      if(input||leg>=3)return
      input=true
      const accuracy=q(p,.71,.355)
      const ok=abs(p-.71)<=.125
      penalty=ok?.48*(1-accuracy):1.03+.68*(1-accuracy)
      splits[leg]=penalty
      if(ok)count++
      else spray(parcel.position,12,.8,2)
      flash('',ok?['Clean pass!','No fingerprints left','Still piping hot'][leg]:['Hot potato!','Filling on the track','Dropped lunch!'][leg],ok,.62)
    }
    return {press(){
      if(!running){running=true;go();return}
      if(next-x<5.5&&!input&&leg<3)pass()
    },step(dt){
      if(end>0){
        end+=dt
        if(end>1.02){result(t+delays,count+' clean handovers. Bakery delays added '+delays.toFixed(2)+' s. The last runner has eaten the baton.');return}
      }else if(running){
        speed=9.68*(1-exp(-t/.77))
        const near=leg<3&&next-x<4.5&&next-x>-.5
        const change=near?.66:1
        t+=dt*change
        x+=speed*dt*change
        if(x>=100){x=100;end=.01;api.gauge();api.sound('cheer');spray(parcel.position,24,1)}
      }
      p=clamp(.71+(x-next)/7.2)
      if(leg<3&&x>next+1.37){if(!input)pass();leg++;next=zones[leg]||140;input=false;penalty=0;p=0}
      delays=splits.reduce((a,b)=>a+b,0)
      for(let i=0;i<team.length;i++){
        const a=team[i],past=x-i*25,rem=25-past
        let ax=x
        // Receiver accelerates into the marked box while looking back for lunch.
        if(i&&past<0)ax=25*i+.75-2.7*(1-pow(clamp(1+past/5.4),2))
        else if(i&&past<10)ax+=.75*(1-smooth(past/10))
        if(i<3&&rem<0)ax=x-.72-(-rem-3.9*(1-exp(rem/3.9)))
        else if(i<3&&rem<4)ax-=.72*smooth(1-rem/4)
        if(end)ax+=5.4*(1-exp(-end*1.8))
        const pace=!running?0:speed*(i&&past<0?clamp(1+past/5.4):rem<0?exp(rem/3.9):1)
        a.root.position.set(ax,0,i<3&&rem<0?-.87*smooth(-rem/5):0)
        a.root.visible=abs(x-ax)<17
        a.pose({mode:pace>.1?'run':'idle',speed:pace,cycle:ax*.236+i*.28,t:clock*.38%1})
        const backward=i&&past<2.16
        const forward=i<3&&rem<3.4
        if(backward){const change=smooth((past-1.19)/.97);arm(a,0,mix(-1.48,.31,change),mix(.06,1.16,change),.19)}
        else if(forward)arm(a,0,1.35,.14,.17)
        else arm(a,0,.31+.15*sin(t*13),1.16,.18)
        if(backward)bones(a)[2].rotation.y=-.73
      }
      const k=leg<3?smooth((x-next+1.27)/2.48):0
      team[leg].hand.getWorldPosition(hands)
      if(leg<3){team[leg+1].hand.getWorldPosition(glove);hands.lerp(glove,k)}
      jump=sin(k*PI)*(penalty>1?.7:.115)
      parcel.position.copy(hands);parcel.position.y+=.11+jump;parcel.position.z+=.066
      loaf.rotation.z=jump*5+.09*sin(clock*12);hot(1)
      const zone=zones.reduce((best,z)=>min(best,abs(x-z)),5)
      const close=smooth(1-zone/5)
      lens(x+1.13-.98*close+max(0,5.4*(1-exp(-end*1.8))-1.15),1.17+.25*close,2.4-4.6*smooth(t/1.82)+2.5*close,.5+.7*(1-close),4.8-1.58*close,36)
      const exchange=running&&leg<3&&x>next-5.5&&!input
      if(exchange)gate(p,.71,.125);else api.gauge()
      hud('Runner',(leg+1)+' / 4','Clock',(t+delays).toFixed(2)+' s',!running?'Tap or Space to start':end?'Lunch delivered':exchange?'Tap in the green to pass':leg<3?'Next handover at '+next+' m':'Bring it home!')
    }}
  }

  function walk(){
    const parcel=group(),b=centred(parcel,.83),hot=steam(parcel,12)
    const whistle=group()
    item(whistle,cube,red,0,0,0,.19,.29,.026)
    const refs=[]
    for(let i=0;i<5;i++){
      const g=group(scene,79+i*5,0,-1.88),judge=bakery.pastry(g,1.14,true)
      judge.position.y=.28
      for(const s of [-1,1])item(g,ball,ink,.125*s,.55,.158,.117,.073,.046)
      item(g,cube,ink,0,.57,.155,.17,.025,.012)
      refs.push(g)
    }
    let active=false,beat=0,phase=0,points=0,cards=0,used=false,pulse=0,stumble=0,end=0
    function card(){
      cards++;stumble=.54
      api.flash('Red card',cards===3?'Your lunch has been impounded':'That was suspiciously athletic',.54)
      api.sound('miss');if(cards===3)end=.01
    }
    return {press(x){
      if(end)return
      if(!active){active=true;go();return}
      if(used){if(phase<.93&&pulse<=0){card();pulse=.135}return}
      used=true;pulse=.135
      if(phase<.385){card();return}
      const correct=(x<.5)===(beat%2===0)
      const n=correct?Math.round(10*q(phase,.665,.37)):0
      points+=n
      api.sound(n?'step':'miss')
      api.flash('',correct?n?'+'+n+'  ·  '+(n>=8?'Very dignified':'Bit wobbly'):'Too late!':'Wrong foot!',.33)
    },step(dt){
      pulse-=dt;stumble-=dt
      if(end){
        end+=dt
        if(end>1.03){result(cards===3?null:points,cards===3?'Disqualified for running. The Redruth bakery has requested the evidence.':cards+' red cards. Neither knee has forgiven you.');return}
      }else if(active){
        phase+=dt/(.84-beat*.011)
        if(phase>=1){
          if(!used){api.sound('miss');api.flash('','Missed a step!',.24)}
          phase-=1;beat++;used=false
          if(beat>=20){end=.01;phase=0;api.sound('cheer');spray(parcel.position,25)}
        }
      }
      const u=beat+phase,cycle=(u-.665)*.5,x=80+u
      const f=TAU*cycle
      him.root.position.set(x,0,0)
      him.pose({mode:'idle',t:clock*.43%1})
      const a=bones(him)
      a[0].position.y=.911-.054*cos(2*f)
      a[1].rotation.set(.09*sin(f),-.25*sin(f),-.032)
      a[2].rotation.set(-.07*sin(f),.208*sin(f),.1+.053*cos(f))
      for(let i=0;i<2;i++){
        const z=i?-1:1,k=3+7*i
        const angle=.504*z*cos(f),flex=-.35*max(0,-z*sin(f))
        a[k].rotation.set(-.079*z,0,angle)
        a[k+1].rotation.z=flex
        a[k+2].rotation.z=-angle-flex+z*.235*cos(f)
        arm(him,i,-.25-z*.59*cos(f),1.52,.11)
      }
      // Fit the hip to the lowest shoe so a heel always stays on the track.
      let footLimit=-10
      for(let i=0;i<2;i++){
        const j=3+i*7
        const A=a[j].rotation.z,B=A+a[j+1].rotation.z,C=B+a[j+2].rotation.z
        footLimit=max(footLimit,.446*cos(A)+.435*cos(B)+.083*cos(C)+max(-.162*sin(C),.061*sin(C)))
      }
      a[0].position.y=footLimit
      parcel.position.set(x+.097,footLimit-.245,.04*sin(f))
      b.rotation.set(.09*sin(f),.14*sin(f),.06*cos(f)+.24*max(0,stumble))
      whistle.position.set(x+.54,1.69,.25)
      whistle.visible=stumble>0;whistle.rotation.z=.3;hot(.98)
      refs.forEach((g,i)=>{g.position.y=.13*max(0,sin(6*clock+i))})
      lens(x,1.05,2.64+.56*sin(u*.42),.29,3.03+.77*sin(u*.32),38)
      if(end)api.gauge();else if(active)gate(phase,.665,.13)
      hud('Step',min(beat+1,20)+' / 20','Points',points,!active?'Tap to start · Alternate left and right':end?'Inspection complete':(beat%2?'RIGHT':'LEFT')+'  ·  Tap in green  ·  '+cards+'/3 cards')
    }}
  }

  function vault(){
    // Two regulated stanchions, one decidedly unregulated crossbar and a set of landing mats.
    const line=28,bar=group(scene,line,3.382,0),cross=centred(bar,2.87)
    cross.rotation.y=-.47
    for(const s of [-1,1]){
      const z=s*1.88
      block(navy,line,.23,z,.78,.46,.68)
      block(0xafb6bf,line,2.47,z,.09,4.95,.09)
      for(let j=1;j<10;j++)block(j%2?white:gold,line,j*.49,z,.111,.21,.111)
      block(red,line,3.31,z,.19,.16,.19)
      item(bar,cyl,white,0,-.064,z*.7,.052,1.157,.052).rotation.x=PI*.5
    }
    block(navy,line+3.9,.272,0,6.77,.545,4.7)
    for(let j=0;j<5;j++)block(j%2?0x1358c4:0x1369d3,line+.55+(j+.5)*1.34,.613,0,1.318,.156,4.72)
    block(white,line+3.88,.25,2.36,6.73,.06,.02)
    block(gold,line-2.24,.012,0,.44,.025,1.18)
    block(ink,line-.67,.027,0,.28,.05,.28)
    // Articulated fresh green stalk with longitudinal ribs and a leafy crown.
    const stalk=[],A=vec(),B=vec(),C=vec(),D=vec(),E=vec(),F=vec(),palm=vec(),anchor=vec(line-.67,.026,.254)
    const col=0x9eca36
    for(let j=0;j<17;j++){
      stalk.push([item(scene,cyl,j===1||j===2?0xdbe99c:j===13?ink:col),item(scene,cyl,0xd2ed76),item(scene,cyl,0x598b18)])
    }
    const leaves=group()
    for(let i=0;i<7;i++){
      const m=item(leaves,ball,[0x60980f,0x5bb620,0x85ca30][i%3],(i-3)*.071,.159+.034*sin(i),sin(i*2.73)*.145,.127,.342,.058)
      m.rotation.z=(3-i)*.224;m.rotation.x=.95*sin(i*2.73)
    }
    function pole(base,grip,bow){
      A.copy(base);B.copy(grip).sub(base)
      C.copy(B).normalize()
      let db=sqrt(C.y*C.y+C.x*C.x)||1
      C.set(C.y/db*bow,-C.x/db*bow,.16*bow)
      for(let j=0;j<stalk.length;j++){
        const t=(j+1)/(stalk.length-1)
        D.copy(base).addScaledVector(B,t).addScaledVector(C,sin(PI*t))
        const r=.085-.016*t
        strut(stalk[j][0],A,D,r)
        E.copy(A);F.copy(D)
        E.z+=r*.87;F.z+=r*.87
        strut(stalk[j][1],E,F,r*.309)
        E.x-=.063;F.x-=.063;E.z-=.03;F.z-=.03
        strut(stalk[j][2],E,F,r*.219)
        A.copy(D)
      }
      leaves.position.copy(D);leaves.quaternion.copy(stalk[16][0].quaternion);leaves.scale.setScalar(.69)
    }
    let t=0,mode=0,x=9,stage=0,height=0,plant=-1,push=-1,p=0,loss=0,hipY=.946,detached=false
    const oldBase=vec(),oldTop=vec(),bridge=vec(),drop=vec()
    function seal(which){
      const rating=q(p,.763,.392)
      if(!which)plant=rating
      else push=rating
      const ok=rating>.68
      flash('',ok?(which?'Celery released!':'Root planted!'):(which?'A limp stalk':'Bit of a wobble'),ok,.57)
    }
    return {press(){
      if(mode===0){t=0;mode=1;go()}
      else if(mode===1&&x>line-10&&plant<0)seal(0)
      else if(mode===2&&push<0)seal(1)
    },step(dt){
      t+=dt
      let pitch=0,progress=0,hint=''
      if(mode===0){
        him.pose({mode:'idle',t:clock*.55%1})
        hint='Tap or Space to run with the celery'
      }
      if(mode===1){
        const speed=min(8.24,2.2+t*5.8)
        x+=dt*speed*(line-x<7?.56:1)
        p=clamp(.763+(x-(line-3.33))/5.1)
        him.pose({mode:'run',speed,cycle:x*.247})
        hint='Plant the celery in the green'
        if(x>line-8.25&&plant<0)gate(p,.763,.124);else api.gauge()
        if(x>=line-2.18){
          if(plant<0)plant=.14
          x=line-2.18;mode=2;stage=0
          api.sound('hit');api.gauge()
        }
      }
      const rig=bones(him)
      if(mode<2){
        hipY=rig[0].position.y
        arm(him,0,.98,.52,.087)
        arm(him,1,1.07,.39,-.31)
        rig[2].rotation.z+=.27
      }else{
        stage+=dt
        const duration=1.36,flight=(stage-duration)/1.14
        progress=clamp(stage/duration)
        if(mode===2){
          p=clamp(stage/1.17)
          if(push<0)gate(p,.763,.135);else api.gauge()
          hint='Tap in green to push away!'
          if(stage>=1.17){
            if(push<0)push=.09
            height=3.24+plant*1.43+push*1.54
            api.gauge();mode=3;api.sound('shoot')
          }
        }
        // The hips roll around the bar while the legs extend and close.
        const est=height||3.24+plant*1.43+(push<0?.55:push)*1.54
        const a=progress,top=clamp(flight)
        if(stage<duration){
          x=line-2.18+1.33*a
          hipY=.952+(2.22+1.03*plant+.65*(push<0?.46:push))*pow(a,1.47)
        }else if(stage<duration+1.14){
          x=line-.85+1.91*top
          hipY=mix(2.22+1.03*plant+.65*push+.952,est,smooth(top/.446))-.327*pow(clamp((top-.446)/.554),2)
        }else{
          const k=clamp((flight-1)*.82)
          x=line+1.06+2.32*k
          hipY=mix(est-.327,.87,k*k)
          if(k>=1&&mode!==4){mode=4;api.sound('hit');spray(vec(x,.77,0),23,1.2,1)}
          if(flight>2.81){
            result(height,'Plant '+Math.round(plant*100)+'% · Push '+Math.round(push*100)+'%. '+(height>4.55?'A vegetable has made sporting history.':'The bakers are repairing the crossbar.'));return
          }
        }
        const clip=height&&height<4.55
        if(clip&&x>=line-.48){
          loss+=dt
          if(loss===dt){spray(bar.position,32,1.29);api.sound('miss')}
          bar.position.y=max(1.34,3.382-4.9*loss*loss);bar.position.x=line+min(1.67,loss*1.34)
          bar.rotation.z=min(1.5,loss*2.37)
        }
        // Positive rotation in the sagittal plane sends the feet up first, then a turn and a back landing.
        pitch=mix(.06,PI,smooth((a-.047)/.91))+PI*.5*smooth((flight+.199)/1.06)
        const tuck=sin(PI*a),down=smooth((flight-.11)/.96)
        him.pose({mode:'idle'})
        rig[0].position.set(0,.94,0)
        rig[1].rotation.set(.02,0,-.22*tuck+.157*down)
        rig[2].rotation.set(.02,.02,-.157)
        for(let s=0;s<2;s++){
          const i=s*7+3
          rig[i].rotation.z=(.52+s*.36)*tuck-.072*down
          rig[i+1].rotation.z=-(.42+s*.83)*tuck-.198*down
          rig[i+2].rotation.z=-1.36+.8*tuck
          arm(him,s,1.24+1.88*smooth(a/.69)-2.61*down,.09,.15+.56*down)
        }
        if(mode>=3)hint=clip?'Pastry collision!':'A perfect view of Cornwall'
      }
      him.root.rotation.z=pitch
      him.root.position.set(x+.94*sin(pitch),hipY-.94*cos(pitch),0)
      him.hand.getWorldPosition(palm)
      if(mode<=1){
        const angle=1.43+.82*smooth((x-line+7)/4.9)
        oldBase.set(palm.x+sin(angle)*4.3,max(.05,palm.y+cos(angle)*4.3),palm.z)
        oldBase.lerp(anchor,smooth((x-line+6)/3.82))
        pole(oldBase,palm,0)
      }else if(progress<.91){
        const bend=.42+1.81*sin(progress*PI)
        oldTop.copy(palm);pole(anchor,palm,bend)
      }else{
        if(!detached){detached=true;bridge.copy(palm);oldTop.copy(palm)}
        const k=clamp((stage-1.23)/2.24)
        drop.set(line-5.8,.14,.19)
        oldTop.copy(bridge).lerp(drop,smooth(k))
        oldTop.y+=1.44*sin(PI*k)
        pole(anchor,oldTop,.8*(1-smooth(k/.18)))
      }
      const blend=smooth((x-line+7)/4.5)
      const top=clamp(stage/1.65)
      lens(x+mix(1.28,.06,blend),mix(1.21,2.15,blend)+max(0,hipY-2.4)*.87-.91*smooth((stage-3.18)/.61),
        1.46-2.93*blend-1.3*top,.5+1.36*blend-.65*top,
        5.61+blend*2.58-top*.45,40)
      hud('Plant',plant<0?'—':Math.round(plant*100)+'%',height?'Height':'Push',height?height.toFixed(2)+' m':push<0?'—':Math.round(push*100)+'%',hint)
    }}
  }

  function triple(){
    const bases=[25,30.5,36],puffs=bases.map(x=>{
      const g=group(scene,x,.061,0)
      const bun=bakery.pastry(g,2.55,false,2)
      bun.rotation.y=-.26
      for(const s of [-1,1])marker(x,s*1.42,ink)
      return g
    })
    let state='ready',k=0,x=8,y=0,stepTime=0,rate=0,tap=-1,score=0,hint='',p=0,v=0,aim=0,reach=0
    const strength=[],tracking=()=>k<3&&x>bases[k]-4&&tap<0
    function jump(){
      const quality=max(.1,tap)
      strength.push(quality)
      score+=3.83+2.28*quality
      state='bounce';stepTime=0;x=bases[k]
      y=1.02
      rate=quality
      reach=k===2?score-11:5.5
      aim=bases[k]+reach
      const good=quality>.665
      flash('',good?['Hop!','Skip!','Jump!'][k]:'Soggy bottom!',good,.46)
      spray(vec(x,1.228,0),24,1.23)
      k++;tap=-1
    }
    return {press(){
      if(state==='ready'){stepTime=0;state='run';go()}
      else if(tracking())tap=q(p,.745,.385)
    },step(dt){
      stepTime+=dt
      if(state==='ready'){him.pose({t:clock%1});hint='Tap or Space to start the run-up'}
      if(state==='run'){
        v=min(8.95,stepTime*5.6+1.83)
        x+=v*dt*(x>bases[0]-5?.41:1)
        him.pose({mode:'run',cycle:x*.23,speed:v})
        hint='Tap in green for the hop'
        if(x>bases[0]-4.91){
          const f=clamp((x-bases[0]+4.91)/4.91)
          y=.98*f+1.03*4*f*(1-f)
          him.pose({mode:'hurdle',t:f})
        }
        if(x>=bases[0])jump()
      }
      if(state==='bounce'){
        const squeeze=sin(clamp(stepTime/.28)*PI)
        puffs[k-1].scale.set(1+.125*squeeze,1-.34*squeeze,1+.18*squeeze)
        const f=clamp((stepTime-.12)/(k===3?1.97:1.51))
        const lift=(.67+.81*rate)*(k===3?1.4:1)
        x=mix(bases[k-1],aim,f)
        y=mix(1.02,k===3?0:1.02,f)-.32*squeeze+4*f*(1-f)*lift
        him.pose({mode:k===3?'jump':'hurdle',t:f})
        hint=k===3?'Feet forward. Save the crust!':'Tap in green for the '+(k===1?'skip':'jump')
        if(f>=1){
          if(k<3)jump()
          else{state='pit';stepTime=0;api.sound('cheer');spray(vec(x+.3,.044,0),32,1.34,1)}
        }
      }
      if(state==='pit'){
        him.pose({mode:'land',t:clamp(stepTime/.87)})
        x=aim+.48*(1-exp(-stepTime*5))
        if(stepTime>1.39){result(score,'Hop, skip and jump timing  '+strength.map(f=>Math.round(100*f)+'%').join('  ·  ')+'. The pit is 83% flake.');return}
      }
      if(k<3)p=clamp(1+(x-bases[k])/3.87)
      if(tracking())gate(p,.745,.142);else api.gauge()
      him.root.position.set(x,y,0)
      const follow=smooth((x-10)/11)
      lens(x+.84-.58*portrait,1.12+.915*y,-1.37-1.51*follow,1.1+.48*follow,4.59+follow*1.28+.22*y,41)
      hud('Crimps',k+' / 3',k===3?'Distance':'Last bounce',k===3?score.toFixed(2)+' m':k?Math.round(100*rate)+'%':'—',hint)
    }}
  }

  function gull(){
    const body=group()
    item(body,ball,white,0,0,0,.47,.213,.218)
    item(body,ball,white,-.32,.119,0,.194,.206,.184)
    item(body,ball,0xed9610,-.532,.087,0,.157,.056,.067)
    item(body,ball,red,-.621,.069,0,.029,.033,.061)
    const wings=[]
    for(let s of [-1,1]){
      item(body,ball,gold,-.413,.17,s*.142,.042,.04,.033)
      item(body,ball,ink,-.426,.17,s*.161,.027,.029,.026)
      const wing=group(body,-.055,.083,.146*s)
      wings.push(wing)
      const inner=item(wing,ball,0xdadfe1,0,.064,.33*s,.241,.061,.43)
      inner.rotation.x=-s*.188
      const outer=group(wing,0,.12,.66*s)
      for(let i=0;i<6;i++){
        const feather=item(outer,ball,i<2?0xcdd6de:i===2?0x717788:ink,i*.032,-.039,.245*s,.075,.038,.453-i*.042)
        feather.rotation.y=s*(.18+i*.059)
      }
      item(body,ball,white,.413,.03,.097*s,.253,.042,.091).rotation.y=-s*.277
      item(body,ball,0xec7011,.246,-.17,.108*s,.108,.028,.028)
    }
    return {body,flap(t){for(let i=0;i<2;i++){
      const s=i?-1:1
      wings[i].rotation.x=-s*.55*sin(t*9.44)
      wings[i].children[1].rotation.x=s*.33*(1-sin(t*9.44-.82))
    }}}
  }
  function thrower(){
    const hammer=id==='hammer',athX=29.45
    const pie=centred(scene,hammer?1.27:1.062),links=[],birds=[]
    const ring=new T.TorusGeometry(.061,.012,5,9)
    if(hammer)for(let i=0;i<15;i++)links.push(item(scene,ring,i%2?0xafb6bf:0x515e6a))
    else for(let i=0;i<3;i++)birds.push(gull())
    item(scene,cyl,0xc2c6c6,athX,.015,0,1.247,.032,1.247)
    const edge=item(scene,new T.TorusGeometry(1.229,.034,6,61),white,athX,.046,0);edge.rotation.x=PI*.5
    for(let i=0;i<5;i++){
      const m=marker(70+i*10,-4.15,ink)
      m.rotation.y=-.38
    }
    const hand=vec(),start=vec(),axis=vec(),down=vec(1,0,0)
    const ratings=[],dodge=[.24,.52,.8]
    let mode='ready',phase=0,cycle=0,t=0,press=-1,spin=0,travel=0,speed=0,distance=0,period=1.62,rotation=0
    let vx=0,vy=0,flightTime=0,miss=0,bird=0,elapsed=0,open=false,cut=0,quality=0,land=0
    const evade=[-1,-1,-1]
    let release=0
    function cast(){
      const power=hammer?ratings.reduce((a,b)=>a+b,0)/3:press
      quality=hammer?clamp(.56*power+.44*press):power
      const v=hammer?19.1+9.76*quality:21.05+6.52*quality
      const angle=hammer?.665+.05*press:.593+.075*press
      vx=v*cos(angle);vy=v*sin(angle)
      mode='air';start.copy(pie.position)
      travel=0;speed=v;elapsed=0
      flightTime=(vy+sqrt(vy*vy+19.62*(start.y-.16)))/9.81
      api.gauge();api.sound('shoot');api.flash('',Math.round(100*quality)+'% release',.5)
    }
    function check(){
      if(press<0)press=.05
      if(cycle<3){
        ratings.push(press)
        const ok=press>.61
        flash('',ok?['Chain taut!','Faster!','One more turn!'][cycle]:'Mind your ankles!',ok,.42)
        cycle++;phase=0;period=[1.59,1.42,1.28,1.097][cycle];press=-1
      }else cast()
    }
    function dive(){
      if(bird>=3)return
      open=false;api.gauge()
      const good=evade[bird]>.39
      if(good)flash('',['Duck!','Missed by a crumb!','Gull denied!'][bird],true,.46)
      else{
        flash('',['Colin got a bite','Another mouthful','No gravy left'][bird],false,.5)
        spray(pie.position,19,1.79,vx*.51)
        vx*=.634;miss++
      }
      bird++
    }
    function set(){
      if(mode==='ready'){
        mode='turn';go();return
      }
      if(mode==='turn'&&press<0){
        press=q(phase,.69,.369)
        api.gauge()
        if(!hammer){mode='snap';release=.23;rotation=spin;api.sound('tick')}
        else api.sound('step')
      }else if(mode==='air'&&bird<3&&!hammer&&open&&evade[bird]<0){
        evade[bird]=q(cut,.763,.307);api.gauge()
        if(evade[bird]>.39)api.sound('shoot')
      }
    }
    function place(){
      him.root.position.set(athX,.046,0)
      him.root.rotation.y=spin
      him.pose({mode:'idle',t:clock*.45%1})
      const a=bones(him),s=sin(spin),c=cos(spin),lean=mode==='air'||mode==='ground'?smooth(elapsed/.57):0
      a[0].position.y=.936-.079*abs(c)+.031*lean
      a[1].rotation.set(-.071*s,-.21+.32*lean,hammer?.19-.42*lean:-.15-.07*s)
      a[2].rotation.y=-.3+.5*lean
      for(let i=0;i<2;i++){
        const side=i?1:-1,j=3+i*7
        a[j].rotation.set(side*.24,0,.31+.18*side*s)
        a[j+1].rotation.z=-.61+.05*c
        a[j+2].rotation.z=.33-.18*side*s
      }
      if(hammer){
        for(let i=0;i<2;i++)arm(him,i,1.466+.12*sin(spin)+.26*lean,.09,-.265)
      }else{
        arm(him,0,1.49+.17*sin(spin)+.85*lean,.107,.341)
        arm(him,1,-1.31+.97*lean,.36,.45)
      }
      him.hand.getWorldPosition(hand)
    }
    function chain(){
      axis.copy(pie.position).sub(hand)
      const len=axis.length()
      for(let i=0;i<links.length;i++){
        const part=links[i]
        part.position.copy(hand).lerp(pie.position,(i+.55)/links.length)
        part.quaternion.setFromUnitVectors(down,axis.normalize())
        part.rotateX(i%2?1.22:.12)
        part.scale.x=len/1.4*1.11
      }
    }
    function orbit(){
      const r=1.532
      if(hammer){
        pie.position.copy(hand)
        pie.position.x+=r*cos(spin);pie.position.z-=r*sin(spin);pie.position.y+=.55*sin(spin+.7)
        pie.rotation.set(.22,spin+.86,.166*sin(spin))
        chain()
      }else{
        pie.position.copy(hand)
        pie.position.x+=.126*cos(spin);pie.position.z-=.126*sin(spin);pie.position.y+=.102
        pie.rotation.set(1.05,spin,.67,'YXZ')
      }
    }
    function onWing(f){
      for(let i=0;i<birds.length;i++){
        const o=birds[i],gap=(dodge[i]-f)*flightTime,early=evade[i]>.39
        o.body.visible=gap<.92&&gap>-.74
        if(!o.body.visible)continue
        o.flap(clock+i)
        const fly=early?1.62*exp(-5.9*gap*gap):0
        o.body.position.copy(pie.position)
        o.body.position.x+=gap*7.9
        o.body.position.y+=.27+abs(gap)*1.56+fly
        o.body.position.z=-gap*3.9-.31
        o.body.rotation.y=.52+fly*.22
        o.body.rotation.z=.2+clamp(gap,-.5,.5)-fly*.36
        o.body.rotation.x=(i%2?1:-1)*(.08+.46*fly)
      }
    }
    return {press:set,step(dt){
      t+=dt
      let hint=''
      if(mode==='ready'){
        spin=(hammer?-.59:.55)+.13*sin(clock*2.4)
        hint=hammer?'Tap to start the 40 kg spin':'Tap or Space to start spinning'
      }else if(mode==='turn'){
        phase+=dt/period
        spin=(hammer?-.59:.55)+TAU*(cycle+phase)
        if(hammer&&phase>=1)check()
        else if(!hammer&&phase>=1){
          phase-=1;cycle++
          if(cycle===3){press=.12;mode='snap';release=.23;rotation=spin;api.flash('','Dizzy! Automatic throw',.56)}
        }
        if(mode==='turn'&&press===-1)gate(phase,.69,.142)
        hint=hammer?cycle===3?'Tap in green to release':'Tap in green to build speed':'Tap in green to release'
      }else if(mode==='snap'){
        release-=dt
        const stop=TAU*cycle+5.07
        spin=mix(rotation,stop<rotation-.25?stop+TAU:stop,smooth(1-release/.23))
        if(release<=0){place();orbit();cast()}
      }
      if(mode!=='air'&&mode!=='ground'){
        place();orbit()
        const angle=min(1,cycle*.24+phase*.2)
        lens(athX+.18,1.17,1.38+1.1*sin(t*.7),.59+1.13*angle,hammer?6.41+portrait*1.26:4.1,hammer?42:37)
        hud('Turn',min(cycle+1,hammer?4:3)+(hammer?' / 4':' / 3'),hammer?'Power':'Weight',hammer?Math.round(100*(ratings.reduce((a,b)=>a+b,0)/3))+'%':'1 pasty',hint)
        return
      }
      if(mode==='air'){
        const slow=hammer?.71:.51
        const ds=min(dt*slow,flightTime-elapsed)
        elapsed=min(elapsed+ds,flightTime)
        const f=clamp(elapsed/flightTime)
        if(elapsed<.86){
          spin+=ds*5.71*exp(-elapsed*3.2);place()
        }
        travel+=vx*ds
        pie.position.set(start.x+travel,start.y+vy*elapsed-4.905*elapsed*elapsed,start.z*(1-smooth(elapsed/.58)))
        distance=max(0,pie.position.x-30)
        if(!hammer){
          cut=bird<3?clamp(.763+(f-dodge[bird]+.034)/.213):0
          open=bird<3&&cut>0&&evade[bird]<0
          if(open)gate(cut,.763,.174);else api.gauge()
          if(bird<3&&f>=dodge[bird])dive()
          onWing(f)
          const bank=evade.reduce((a,b,i)=>a+(b>.39?exp(-pow((dodge[i]-f)/.047,2)):0),0)
          pie.rotation.set(.94+bank*1.53,f*TAU*8,.21+.27*sin(9*f),'YXZ')
          hint=bird<3?'Tap in green to dodge the gull':'Clear sky! Watch the landing'
        }else{
          pie.rotation.set(.15,sin(11*f)*.47,-elapsed*4.9)
          hand.copy(pie.position).add(vec(-1.48,.4*cos(elapsed*4.9),.45*sin(elapsed*4.9)))
          chain()
          hint='At last, a flying lunch with a chain of custody'
        }
        const d=f*PI,first=smooth(f/.19)
        lens(pie.position.x+.64, max(1.05,pie.position.y),mix(1.58,-1.85,first)+.71*sin(d),1.04+1.36*sin(d),mix(5.43,4.33,first)+.75*portrait,39,pie.position.z)
        if(f>=1){
          mode='ground';api.sound('hit');api.sound('cheer');api.gauge()
          spray(pie.position,32,1.7,2.39);pie.position.y=hammer?.28:.231
          pie.rotation.set(0,.17,.02)
          if(hammer){hand.copy(pie.position).add(vec(-1.5,-.219,0));chain()}
        }
      }else{
        land+=dt;pie.position.y=(hammer?.28:.231)+.44*abs(sin(land*9.42))*exp(-land*3.86)
        pie.rotation.z=.08*sin(19*land)*exp(-land)
        if(hammer)chain()
        lens(pie.position.x,.59,-1.44+.4*land,.85,4.16-.79*land,36)
        if(land>1.28){
          result(distance,hammer?'Chain speed '+(speed*3.6).toFixed(1)+' km/h. The bakery would like its padlock back.':(3-miss)+' gulls evaded. '+(miss?'Please deduct '+miss+' mouthfuls from the invoice.':'All the steak made it back to earth.'));return
        }
      }
      hud('Distance',distance.toFixed(2)+' m',hammer?'Speed':'Gulls',hammer?(speed*3.6).toFixed(0)+' km/h':(bird-miss)+' / 3',hint)
    }}
  }
}
