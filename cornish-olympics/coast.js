// Five sports on the Cornish coast. Positions and input use fractions of the viewport.
export const coastEvents=[
  {id:'surf',name:'Pasty Surfing',cat:'Harbour',unit:'pts',goals:[102,80,55],steps:[
    'A seagull has entered the slalom on your lunch. Drag sideways or use the left and right arrow keys to steer.',
    'Line up the centre of the pasty between the striped buoys. Follow the numbers through all 12 gates.',
    'A clean pass scores 10 points. Brush a buoy for 7. Miss the gate and the judges award you a damp zero.']},
  {id:'gulls',name:'Gull Patrol',cat:'Harbour',unit:'pts',goals:[170,135,95],steps:[
    'Twenty gulls have discovered your picnic. Tap a gull while its countdown ring is visible to shoo it away.',
    'On a keyboard press the left arrow, Space or the right arrow to cover the left, middle or right of the picnic.',
    'An early save earns 10 points. A last-second rescue earns 7. The gulls are playing for actual steak.']},
  {id:'dive',name:'High Dive',cat:'Harbour',unit:'pts',goals:[78,63,45],steps:[
    'Hold anywhere or hold Space to launch and spin your pasty. Each dive has time for two full turns.',
    'Release in the green zone on your second turn to land flat, crimp up. Hold again in mid-air to correct the angle.',
    'Three dives. Each full turn earns 5 points up to 10. A neat landing earns up to 20 more. Beware the belly flop.']},
  {id:'skip',name:'Crust Skimming',cat:'Harbour',unit:'m',goals:[130,95,58],steps:[
    'Tap or press Space to skim a pasty across the sea. Your local bakery has waived all responsibility.',
    'Tap once as the marker enters the green zone on each bounce. The closer to the water, the farther you go.',
    'Too early or too late and the pasty sinks. You get two throws of up to 12 skips. Your best distance counts.']},
  {id:'rescue',name:'Lifeboat Lunch',cat:'Harbour',unit:'pts',goals:[120,90,60],steps:[
    'Fifteen baby pasties are adrift. Tap a life ring to pilot the rescue pasty towards it, drag to steer or use the arrow keys.',
    'Reach a ring before it disappears into the sea. Steer early towards the next casualty as soon as you hear the rescue signal.',
    'You have 26 seconds. Each rescue earns 10 points. The sea is absolutely full of gravy.']}
]

const {PI,sin,cos,abs,floor,min,max,hypot}=Math,TW=PI*2
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,frac=x=>x-Math.floor(x),sCurve=t=>(t=clamp(t),t*t*(3-2*t))
const orange='#ff6122',gold='#ffd469',navy='#07182b',mint='#81ffd4',white='#fffdf5'
function grad(c,x1,y1,x2,y2,...cols){
  const g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
}
function oval(c,x,y,r,s,fill,line=null,lw=1){
  c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,s),0,0,TW)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
}
function path(c,points,stroke,width=1,fill=null){
  c.beginPath();for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1])
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function badge(c,text,x,y,size,col=white,bg='rgba(4,18,38,.91)'){
  c.save();c.font='italic 800 '+size+'px Barlow,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle'
  const ww=c.measureText(text).width+size*1.1,hh=size*1.5
  c.fillStyle=bg;c.beginPath();c.roundRect(x-ww/2,y-hh/2,ww,hh,size*.28);c.fill()
  c.fillStyle=col;c.fillText(text,x,y+size*.015);c.restore()
}
function flag(c,x,y,s,t,flip=false){
  c.save();c.translate(x,y);c.scale(flip?-s:s,s)
  path(c,[0,.3,0,-.84],'#ececef',.044)
  const wave=z=>.065*sin(z*4-t*5)*z
  for(let j=0;j<12;j++){
    const a=j/12,b=(j+1)/12+.002,ya=wave(a)-.84,yb=wave(b)-.84
    path(c,[a,ya,b,yb,b,yb+.61,a,ya+.61],null,0,j==5||j==6?white:'#0c1018')
    path(c,[a,ya+.236,b,yb+.236,b,yb+.36,a,ya+.36],null,0,white)
  }
  oval(c,0,-.86,.04,.04,gold);c.restore()
}
function buoy(c,x,y,size,t,flip,mark='',shade=orange){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(.052*sin(4*t+x))
  oval(c,.06,.04,.6,.109,'#09213a77','#dbf8ff8a',.028)
  oval(c,0,-.04,.43,.122,'#244552')
  let po=grad(c,-.2,0,.22,0,'#944124',shade,'#ffc27a',shade,'#c64210')
  let points=[-.38,-.06,-.32,-.32,-.16,-.46,-.11,-1.26,.11,-1.26,.16,-.46,.32,-.32,.38,-.06,.18,.015,-.2,.015]
  path(c,points,'#843914',.014,po)
  for(const y of [-.97,-.55])path(c,[-.132,y-.16,.132,y-.16,.146,y,-.146,y],null,0,grad(c,-.15,0,.15,0,'#91b0b9','#fff','#a4c6ce'))
  oval(c,0,-1.25,.106,.038,gold)
  if(mark){
    if(flip)flag(c,0,-1.43,.67,t)
    else{
      path(c,[0,-1.23,0,-1.61],'#c0d1d2',.038)
      oval(c,0,-1.61,.335,.335,navy,white,.038)
      c.font='italic 800 .37px Barlow,Arial';c.textAlign='center';c.textBaseline='middle'
      c.fillStyle=white;c.fillText(mark,0,-1.61)
    }
  }
  c.restore()
}
function ring(c,x,y,r,t){
  c.save();c.translate(x,y);c.scale(r,r*.5);c.rotate(t)
  c.beginPath();c.arc(0,.10,.8,0,TW);c.lineWidth=.43;c.strokeStyle='#683017';c.stroke()
  for(let i=0;i<8;i++){
    c.beginPath();c.arc(0,0,.8,i*PI/4-PI*.129,i*PI/4+PI*.129)
    c.strokeStyle=i%2?white:'#ff5516';c.lineWidth=.42;c.lineCap='butt';c.stroke()
    c.beginPath();c.arc(0,0,.905,i*PI/4,i*PI/4+.4)
    c.strokeStyle='#ffffff9a';c.lineWidth=.042;c.stroke()
  }
  c.restore()
}

export function createCoast(event,api,art){
  let W=1000,H=650,S=650,ui=20,now=0,T=0,running=false,done=false,finishAt=0,total=0,verdict='',pressed=false
  let keySet=new Set(),fx=[],labels=[],ripples=[],message='',until=0
  const say=(s,d=.73)=>{message=s;until=now+d}
  const hud=(a,b,c,d,hint)=>api.hud(a,String(b),c,String(d),done?'Official result incoming…':now<until?message:hint)
  const end=(value,msg,delay=.98)=>{if(done)return;done=true;total=value;verdict=msg;finishAt=now+delay;api.gauge();api.sound(value>=event.goals[2]?'cheer':'hit')}
  function puff(x,y,n,amp=1,col=null){
    for(let i=0;i<n;i++){
      const a=(.06+Math.random()*.88)*PI,v=(.12+.37*Math.random())*amp
      const life=.33+.48*Math.random()
      fx.push({x,y,dx:v*cos(a),dy:-v*sin(a),life,age:0,r:.001+.0055*Math.random(),col:col||['#eaffff','#a3f2ff','#fdffff'][i%3]})
    }
    if(fx.length>210)fx.splice(0,fx.length-210)
  }
  function pop(x,y,text,col=gold,dur=.75){
    labels.push({x,y,text,col,at:now,dur})
  }
  function splash(x,y,amp=1){
    puff(x,y,Math.round(43*amp),amp)
    for(let i=0;i<3;i++)ripples.push({x,y,age:i*-.08,amp})
  }
  function wake(c,x,y,size,t,turn=0){
    c.save();c.translate(x,y);c.scale(size,size)
    for(const side of [-1,1]){
      const v=side
      let g=grad(c,0,0,0,1.45,'#faffffbc','#b2f4ff6d','#ffffff00')
      path(c,[v*.28,0,v*.51,.01,v*1.27-turn*.5,1.38,v*.88-turn*.5,1.38],null,0,g)
      for(let i=0;i<66;i++){
        const f=frac(i*.537+t*.9),a=sin(i*6.27+2*i)*.12+f*.07
        oval(c,v*(.39+.7*f+a)-turn*f*.35,f*f*1.5,.018+.025*f,.007+.011*f,'rgba(248,255,255,'+(.84*(1-f))+')')
      }
    }
    c.restore()
  }
  function mascot(c,x,y,s){
    art.gull(c,x,y,s,-.06,Math.sin(now*5)*.46)
    c.save();c.translate(x,y);c.rotate(-.06);c.scale(s,s);c.translate(0,-.067)
    path(c,[-.068,-.012,.068,-.012],'#24141e',.015)
    for(let side of [-1,1]){
      oval(c,side*.033,-.01,.029,.024,'#052439','#ffd577',.004)
      oval(c,side*.033-.007,-.018,.009,.004,'#9ae2ff')
    }
    c.restore()
  }
  const xDir=()=>+keySet.has('ArrowRight')-keySet.has('ArrowLeft')
  const yDir=()=>+keySet.has('ArrowDown')-keySet.has('ArrowUp')
  const scene=({surf:surfing,gulls:gulls,dive:diving,skip:skimming,rescue:rescue})[event.id]()
  function input(x,y,code=''){
    if(done)return
    if(!running){running=true;T=0;api.sound('start')}
    pressed=true;scene.press(x,y,code)
  }
  function cancel(){pressed=false;keySet.clear();scene.leave?.()}
  function key(code,held){
    if(done)return
    if(code==='Enter')code='Space'
    if(held){if(keySet.has(code))return;keySet.add(code)
      if(code==='Space'||(code.startsWith('Arrow')&&['surf','gulls','rescue'].includes(event.id)))input(.5,.5,code)}
    else{keySet.delete(code);if(code==='Space'){pressed=false;scene.leave?.()}}
  }
  function draw(c,w,h){
    W=w;H=h;S=min(w,h);ui=min(H*.041,S*.046)
    c.save();c.lineJoin='round';c.lineCap='round'
    art.bg(c,w,h,'sea')
    const tint=grad(c,0,.3*h,0,h,'rgba(0,27,57,0)','rgba(0,31,48,.11)','rgba(0,33,59,.19)')
    c.fillStyle=tint;c.fillRect(0,0,w,h)
    for(let i=0;i<92;i++){
      let f=frac(i*.373)
      const y=(.344+f*f*.53)*h,x=frac(i*.618+sin(now*1.36+i)*.003)*w
      const light=.175+.155*sin(now*4.7+12.4*i)
      oval(c,x,y,(.003+f*.012)*S,(.001+f*.00068)*S,'rgba(235,255,255,'+light+')')
    }
    for(const p of ripples)if(p.age>0){
      const r=p.age*p.amp*.327*S
      oval(c,p.x*W,p.y*H,r,r*.23,null,'rgba(235,255,255,'+.88*(1-p.age)+')',S*(1-p.age)*.006)
    }
    scene.draw(c)
    for(const p of fx){
      c.globalAlpha=clamp((p.life-p.age)*4.4)
      const r=p.r*S
      oval(c,p.x*W,p.y*H,r,r*1.43,p.col)
    }
    c.globalAlpha=1
    for(const l of labels){
      const t=(now-l.at)/l.dur
      c.globalAlpha=clamp(4.5-4.5*t)
      badge(c,l.text,clamp(l.x,.17,.83)*W,(l.y-.061*sCurve(t))*H,ui,l.col)
    }
    c.restore()
  }
  function update(dt){
    now+=dt
    for(const p of fx){p.age+=dt;p.dy+=dt*1.17;p.x+=p.dx*dt*S/W;p.y+=p.dy*dt*S/H}
    for(const p of ripples)p.age+=dt
    fx=fx.filter(p=>p.age<p.life);ripples=ripples.filter(p=>p.age<1);labels=labels.filter(l=>now-l.at<l.dur)
    if(done){if(now>=finishAt){finishAt=Infinity;api.finish(total,verdict)}return}
    if(running){T+=dt;scene.tick(dt)}
    scene.info()
  }
  return {update,draw,down:input,move(x,y){if(pressed&&!done)scene.move?.(x,y)},up(){pressed=false;scene.leave?.()},cancel,key}

  // Follow the buoys from the horizon, projected through the water plane.
  function surfing(){
    const gates=[.43,.72,.58,.26,.42,.73,.32,.18,.51,.81,.51,.23].map((x,i)=>({x,at:2.2+i*1.45-i*i*.012,passed:false}))
    let x=.5,v=0,target=.5,score=0,i=0,side=0,spray=0
    function move(x,y){target=clamp(x,.075,.925)}
    return {
      press(x,y,code){if(!code)move(x,y)},move,
      tick(dt){
        if(xDir())target=clamp(target+xDir()*dt*.87,.075,.925)
        v+=(115*(target-x)-19*v)*dt;x=clamp(x+v*dt,.055,.945);side=mix(side,clamp(v*.54,-.72,.72),dt*9)
        if((spray-=dt)<0){
          spray=.031
          for(let s of [-1,1])puff(x+s*S/W*.12,.727,2,.28+abs(side)*.27)
        }
        const gate=gates[i]
        if(gate&&T>=gate.at){
          const diff=abs(x-gate.x),pts=diff<.092?10:diff<.145?7:0
          gate.pts=pts;gate.passed=true;score+=pts;i++
          pop(x,.535,pts===10?'CLEAN  +10':pts? 'GRAZE  +7':'MISSED',pts?mint:'#ff9674')
          api.sound(pts?'tick':'miss')
          if(pts!==10)splash(x,.72,.64)
          if(i===gates.length)end(score,gates.filter(g=>g.pts).length+' of 12 gates. The gull has requested a wetsuit in size bread.')
        }
      },
      info(){hud('Gate',min(12,i+1)+' / 12','Points',score,running?'Steer between the buoys':'Drag or use ← and → to start')},
      draw(c){
        let size=min(S*.334,W*.252),y=H*.72+S*.009*sin(now*7)
        for(let k=0;k<65;k++){
          let a=frac(k*.49+T*.44),z=.012+.8*a*a
          const pos=.5+(frac(k*.618)-.5)*2.3*z
          path(c,[pos*W,(.32+z)*H,(pos+z*.012*(pos-.5))*W,(.32+z+z*.059)*H],'rgba(255,255,255,'+z*.46+')',.003*S*z)
        }
        const drawGate=(g,j)=>{
          let z=1/(1+(g.at-T)*1.05)
          if(z<.25||z>1.86||!Number.isFinite(z))return
          const gy=(.32+z*.4)*H,gx=(.5+(g.x-.5)*z)*W,r=min(S*.099,W*.092)*z,dx=W*.145*z
          c.save()
          c.globalAlpha=clamp((z-.25)*13)
          const col=g.passed?g.pts?mint:'#ff754e':gold
          c.setLineDash([r*.3,r*.22]);path(c,[gx-dx,gy,gx+dx,gy],col,max(1,r*.064));c.setLineDash([])
          if(j===i)path(c,[gx-.25*r,gy-.38*r,gx,gy-.2*r,gx+.25*r,gy-.38*r],null,0,'#fff9cb')
          for(const s of [-1,1])buoy(c,gx+s*dx,gy,r,now,s===1,String(j+1))
          c.restore()
        }
        for(let j=gates.length-1;j>=i;j--)drawGate(gates[j],j)
        wake(c,x*W,y,size,T,side)
        art.shadow(c,x*W,y+size*.04,size*.52,size*.11,.29)
        c.save();c.translate(x*W,y-size*.17);c.rotate(side*.4)
        art.pasty(c,0,0,size,0)
        mascot(c,0,-size*.27,size*.93)
        c.restore()
        if(i>0)drawGate(gates[i-1],i-1)
      }
    }
  }

  // The lower the countdown ring, the nearer the picnic raider.
  function gulls(){
    const lanes=[1,0,2,1,2,0,1,0,2,0,1,2,1,0,2,0,1,2,0,2]
    const names=['COLIN','BIG SUE','CHIP','IAN','THE VICAR','GAVIN','NIGE','KEITH','HIS LORDSHIP','BRENDAN','GILL','MRS P','THE MAYOR','DAVE','GREG','AUNTIE PAT','PETE','VANESSA','BRENDA','GULLIVER']
    const raids=lanes.map((lane,i)=>({lane,i,name:names[i],start:i*1.2-i*i*.019,dur:2.15-i*.043,out:false,hit:false}))
    let score=0,saved=0,count=0,cd=0
    function bird(a){
      const f=clamp((T-a.start)/a.dur),x=.5+(a.lane-1)*(.302-.13*f*f*f)+.038*sin(f*6+a.i),y=.312+.033*cos(a.i*3)+.309*f*f
      const size=min(W*.42,H*.47)*(.60+.41*f)
      return {x,y,size,f}
    }
    function press(x,y,code){
      if(cd>0)return
      cd=.138
      const index=code==='ArrowLeft'?0:code==='ArrowRight'?2:1
      let nearest=null,d=Infinity
      for(const a of raids){
        if(T<a.start||a.out)continue
        const b=bird(a),m=code?(index===a.lane?0:3):hypot((x-b.x)*W,(y-b.y)*H)/max(b.size*.55,S*.099)
        if(m<=1.07&&m<d){d=m;nearest=a}
      }
      if(nearest){
        const a=nearest,b=bird(a)
        a.hit=a.out=true;a.at=T;a.pos=b;count++;saved++
        const pts=b.f<.76?10:7
        score+=pts;api.sound('shoot');puff(b.x,b.y,12,.52,white)
        pop(b.x,b.y-.045,'+'+pts,mint,.56)
      }else if(T>.04){
        api.sound('tick');if(!code)puff(x,y,5,.28,white)
      }
    }
    return {press,
      tick(dt){
        cd-=dt
        for(const a of raids){
          if(!a.out&&T>=a.start+a.dur){
            a.pos=bird(a);a.out=true;a.at=T;count++;api.sound('miss');puff(.5,.69,25,.65,'#ffce71')
            say(a.name+' got a mouthful!',.65)
          }
        }
        if(count===raids.length)end(score,saved+' gulls turned away. '+(saved===20?'For once, the chips were safe.':'The remaining gulls gave the picnic five stars.'))
      },
      info(){hud('Gulls',count+' / 20','Points',score,running?'Tap each gull  ·  ←  Space  →':'Tap Colin or press Space to start')},
      draw(c){
        const r=min(.29*W,S*.44)
        // Gingham picnic cloth and enamel plate.
        c.save()
        const cloth=grad(c,0,.653*H,0,H,'#fff7df','#ffe9bf')
        path(c,[0,H,W,H,W,.642*H,0,.642*H],null,0,cloth)
        c.clip()
        for(let k=0;k<21;k+=2){
          c.fillStyle='#be252352'
          const z=1.163**k-1,z2=1.163**(k+1)-1
          c.fillRect(0,H*(.642+z*.02),W,(z2-z)*.02*H)
        }
        c.globalAlpha=.3
        for(let i=-24;i<25;i+=2)path(c,[W*.5+S*i*.068,.642*H,W*.5+S*(i+1)*.068,.642*H,W*.5+S*(i+1)*.16,H,W*.5+S*i*.16,H],null,0,'#a6161d')
        c.restore()
        const plateY=.756*H
        art.shadow(c,W*.5,plateY+.034*S,r*1.29,r*.346,.29)
        oval(c,W*.5,plateY,r*1.28,r*.34,grad(c,0,plateY-r*.34,0,plateY+r*.34,'#e8ecf3','#fffde4','#b4cad4'),navy,.006*S)
        oval(c,W*.5,plateY,r*1.19,r*.291,null,'#2c6094',.004*S)
        art.shadow(c,W*.5,plateY,r*.82,r*.115,.26)
        const bite=1-.63*(count-saved)/20
        art.pasty(c,W*.5,plateY-r*.32*bite,1.72*r*bite,-.039)
        for(let k=0;k<8+(count-saved)*3;k++){
          const a=k*2.4
          oval(c,W*.5+r*cos(a)*(.71+frac(k*.722)*.34),plateY+r*sin(a)*.17,.008*S,.004*S,'#b47434')
        }
        for(const a of [...raids].reverse()){
          if(T<a.start)continue
          const f=a.out?(T-a.at)/.64:0
          if(f>=1)continue
          const b=a.out?a.pos:bird(a),R=b.size*.321
          const x=(b.x+f*(b.x>.5?.54:-.54))*W,y=(b.y-.37*f)*H
          c.save();c.globalAlpha=1-f*f
          if(!a.out){
            const col=b.f<.76?gold:'#ff6421'
            oval(c,x,y,R,R,'rgba(5,19,37,.14)','rgba(5,19,37,.43)',S*.005)
            c.beginPath();c.arc(x,y,R,-PI*.5,TW*(1-b.f)-PI*.5);c.strokeStyle=col;c.lineWidth=S*.006;c.stroke()
          }
          art.gull(c,x,y,b.size,-f*.7+.12*cos(now*4+a.i),sin(now*9+a.i))
          if(!a.out){
            badge(c,a.name,x,y+R+ui*.67,ui*.76,white)
          }else if(!a.hit)art.pasty(c,x,y+b.size*.11,b.size*.45,.27)
          c.restore()
        }
      }
    }
  }

  function diving(){
    let round=0,score=0,phase='ready',time=0,turns=0,vel=0,swings=[2.88,2.63,2.48],points=[]
    const slope=()=>swings[round]
    function press(){
      if(phase!=='ready')return
      phase='spring';time=0;turns=vel=0;api.sound('shoot')
    }
    function jumpPoint(f){return [.235+.474*f,.417-.89*f+1.182*f*f]}
    return {press,
      tick(dt){
        if(phase==='ready')return
        time+=dt
        if(phase==='spring'){
          if(time>.205){phase='fly';time=0}
        }else if(phase==='fly'){
          vel=pressed?mix(vel,1+round*.057,1-Math.exp(-dt*15)):vel*Math.exp(-dt*16)
          turns+=vel*dt
          if(time>=slope()){
            const delta=abs(turns-Math.round(turns)),flips=min(2,floor(turns+.11)),landing=min(flips?20:8,roundScore(delta))
            const pts=flips*5+landing
            score+=pts;points.push(pts)
            phase='splash';time=0
            splash(.709,.709,landing>=16?.89:1.32);api.gauge();api.sound(pts>22?'cheer':'hit')
            api.flash(pts+' / 30',pts===30?'No gravy spilled':pts>=22?'A dignified soggy bottom':flips===0?'The judges were promised flips':'A very expensive belly flop',1.08)
            if(round===2)end(score,'Dive scores   '+points.join('  ·  ')+'. The judges are still drying out.',1.49)
          }
        }else if(time>1.43){
          round++;time=turns=vel=0;phase='ready'
        }
      },
      info(){
        const hint=phase==='ready'?'Hold to launch and spin  ·  Touch or Space':phase==='splash'?'Recovering the filling…':pressed?(turns>2.04?'Overcooked!':turns>=1.84?'Release now!':'Release in green on turn two'):(turns>2.10?'Overcooked!':turns>1.90?'Stay level for a clean entry':'Hold again to turn')
        hud('Dive',round+1+' / 3','Points',score,hint)
        if(phase==='fly')api.gauge(clamp(turns/2.21),1.84/2.21,2.04/2.21)
      },
      draw(c){
        const f=phase==='fly'?clamp(time/slope()):phase==='splash'?1:0
        const size=min(S*.244,W*.246),x0=W*.235,y0=H*.417
        const spring=phase==='spring'?sin(time/.205*PI):0
        const boardY=y0+size*.21+S*.054*spring
        // Perspective springboard with a St Piran flag and a port-side brass sign.
        const steel=grad(c,0,0,.049*W,0,'#111728','#bed8df','#f5f4df','#6f7582','#263240')
        c.fillStyle=steel;c.fillRect(.029*W,boardY,.044*W,H)
        path(c,[.048*W,boardY+.25*H,.16*W,boardY],'#e9e7d6',.018*S)
        path(c,[0,boardY,.266*W,boardY,.303*W,boardY+.015*S,0,boardY+.015*S],null,0,'#f8d698')
        path(c,[0,boardY+.015*S,.303*W,boardY+.015*S,.296*W,boardY+.048*S,0,boardY+.048*S],null,0,'#036379')
        for(let k=0;k<8;k++)path(c,[W*(.26-.009*k),boardY,W*(.264-.009*k),boardY+.015*S],'#04536a',.002*S)
        flag(c,.052*W,boardY-.07*S,S*.095,now)
        badge(c,'10 M',.075*W,boardY+.12*S,ui*.84,white)
        const cx=W*.709,cy=H*.709
        for(let i=0;i<4;i++)oval(c,cx,cy,(.14+i*.024)*S,(.024+i*.006)*S,null,i%2?'#ffb2338c':'#fffffff2',S*.0038)
        for(let s of [-1,1])buoy(c,cx+.23*S*s,cy-.014*S,S*.054,now,s===-1)
        if(phase==='ready'){
          for(let i=1;i<19;i++){
            const [dx,dy]=jumpPoint(i/19)
            oval(c,dx*W,dy*H,S*.0038,S*.0038,'#ffffffe1')
          }
        }
        const [px,py]=jumpPoint(f),angle=turns*TW
        const x=px*W,y=py*H+S*.054*spring
        art.shadow(c,x,cy,size*(.6+f*.08),size*.11,.13+f*f*.24)
        if(phase==='splash'){
          c.save();c.globalAlpha=clamp(1-time*2.6);art.pasty(c,x,cy+S*time*.09,size,angle+time*2);c.restore()
        }else{
          c.save();c.translate(x,y);c.rotate(angle)
          art.pasty(c,0,0,size,0)
          // The dive team's surprisingly strict rules on eyewear.
          c.scale(size,size)
          path(c,[-.39,-.043,.379,-.043],'#004a61',.04)
          for(let a of [-1,1]){
            oval(c,a*.107,-.038,.09,.059,'#062443','#7be3eb',.019)
            oval(c,a*.107-.028,-.052,.03,.012,'#fcffff')
          }
          c.restore()
          if(phase==='fly')badge(c,min(2,floor(turns+.09))+' / 2  TURNS',clamp(x,W*.21,W*.79),f<.74?y+size*.43:y-size*.43,ui*.89,min(2,floor(turns+.09))===2?mint:white)
        }
        for(let i=0;i<3;i++){
          const p=.167+.115*i
          if(points[i]!=null)badge(c,points[i]+'',p*W,.677*H,ui*.87,gold)
        }
      }
    }
    function roundScore(delta){return clamp(Math.round(21.5-max(0,delta-.03)*60),0,20)}
  }

  function skimming(){
    let round=0,phase='ready',time=0,dist=0,best=0,skips=0,all=[],trail=[],latest=0,smoke=0
    function duration(){return 1.32-skips*.063}
    function height(){return .353-.016*skips}
    function startThrow(){skips=dist=time=latest=0;phase='fly';trail=[];api.sound('shoot')}
    function pos(f){return [.155+.543*(1-Math.exp(-(skips+f)*.47)),.694-height()*4*f*(1-f)]}
    function sink(why){
      const x=pos(1)[0]
      phase='splash';time=0;all.push(dist);best=max(best,dist)
      splash(x,.707,1.13);api.sound('hit');api.gauge();api.flash(dist+' m',why,1.06)
      if(round===1)end(best,'Throws of '+all[0]+' m and '+all[1]+' m. A local cod is demanding the recipe.',1.54)
    }
    function press(){
      if(phase==='ready'){startThrow();return}
      if(phase!=='fly'||time<.132)return
      const f=time/duration()
      if(f<.7){phase='drop';api.sound('miss');api.gauge();return}
      latest=Math.round(8+6*clamp((f-.7)/.26));phase='armed';api.sound('tick')
    }
    return {press,
      tick(dt){
        if(phase==='ready')return
        time+=dt
        if(phase==='splash'){
          if(time>1.37){phase='ready';round++;time=skips=dist=0}
          return
        }
        if(phase==='drop')time+=dt*1.4
        const f=clamp(time/duration())
        smoke+=dt
        if(smoke>.034){
          const [x,y]=pos(f)
          trail.push({x,y,t:now});smoke=0
        }
        for(let tr of trail)tr.x-=dt*.285
        trail=trail.filter(tr=>now-tr.t<.55)
        if(f>=1){
          if(phase!=='armed'){sink(phase==='drop'?'Too early. The gravy panicked.':'Too late. A submarine lunch.');return}
          const [x,y]=pos(1)
          dist+=latest;time=0;skips++;splash(x,y,.62);api.sound('shoot')
          pop(x,.598,'+'+latest+' M',mint,.46)
          if(skips===12)sink('Twelve skips! Isles of Scilly next.')
          else phase='fly'
        }
      },
      info(){
        const f=clamp(time/duration())
        const hint=phase==='ready'?'Tap to launch or press Space':phase==='armed'?'Skip locked':phase==='drop'?'Too early!':phase==='splash'?'Pasty overboard':f>=.7?'Tap now!':'Tap in green as the pasty falls'
        hud('Throw',round+1+' / 2','Distance',dist+' m',hint)
        if(phase==='fly'||phase==='armed')api.gauge(f,.70,1)
      },
      draw(c){
        const f=phase==='splash'?1:clamp(time/duration()),[x,y]=pos(f)
        const size=min(S*.24,W*.235)*(1-.011*skips)
        const offset=phase==='ready'?0:dist*.01+f*.1
        for(let k=0;k<50;k++){
          const px=frac(k*.649-offset*(2+frac(k*.47))),py=.604+.214*frac(k*.382)
          path(c,[W*px,H*py,W*px+.058*S,H*py],k%2?'#b1faff88':'#ffffff44',S*.0025)
        }
        for(let i=0;i<5;i++){
          let px=(1.23-i*.256-offset*1.46)%1.28
          if(px<0)px+=1.28
          buoy(c,px*W,H*.528,S*.037,now,i%2===1)
        }
        for(let tr of trail)if(phase!=='splash')oval(c,tr.x*W,tr.y*H,.007*S,.004*S,'rgba(255,255,255,'+clamp((.47-(now-tr.t))*1.6)+')')
        if(phase==='ready'){
          for(let i=1;i<=16;i++){
            const [a,b]=pos(i/16)
            oval(c,a*W,b*H,.005*S,.005*S,'#ffffffdc')
          }
          badge(c,'SKIP ZONE',pos(1)[0]*W,H*.773,ui*.81,mint)
        }
        if(phase!=='splash'){
          const x0=x*W,y0=y*H
          art.shadow(c,x0,H*.721,size*.56,size*.099,.12+f*.22)
          const target=phase==='armed'?mint:f>.7?gold:'#fff'
          oval(c,pos(1)[0]*W,.703*H,size*.67,size*.104,null,target,S*.0045)
          c.save();c.translate(x0,y0);c.scale(1,phase==='ready'?1:.74+.17*Math.cos(13*T))
          art.pasty(c,0,0,size,.33*(2*f-1)+sin(23*T)*.072)
          c.restore()
          if(skips>0)badge(c,skips+' / 12',W*.15,.479*H,ui*.91,gold)
        }
      }
    }
  }

  function rescue(){
    const positions=[[.19,.43],[.80,.47],[.46,.51],[.22,.715],[.74,.71],[.57,.60],[.40,.43],[.14,.56],[.63,.423],[.81,.59],[.20,.686],[.423,.616],[.55,.75],[.26,.43],[.78,.45]]
    const fleet=positions.map(([x,y],i)=>({x,y,at:i<3?0:(i-2)*1.65,expires:i<3?7.5:5.8+(i-2)*1.65,taken:false,i}))
    let x=.5,y=.707,tx=x,ty=y,vx=0,vy=0,saved=0,trail=[],cool=0,angle=0,usingKeys=false
    const bob=a=>[a.x+.023*sin(T*1.37+a.i),a.y+.012*cos(T*1.6+a.i*7)]
    function aim(px,py){tx=clamp(px,.07,.93);ty=clamp(py,.375,.793);usingKeys=false}
    function take(a,px,py){
      a.taken=true;saved++
      splash(px,py,.55);api.sound('tick');pop(px,py-.037,'SAVED  +10',mint)
      if(saved===5)say('Five aboard. One wants ketchup.',1.4)
      if(saved===10)say('The lifeboat is now a buffet.',1.4)
    }
    function press(px,py,code){
      if(!code)aim(px,py)
      else usingKeys=true
    }
    return {press,move:aim,
      tick(dt){
        if(xDir()||yDir())usingKeys=true
        let dx=usingKeys?xDir():tx-x,dy=usingKeys?yDir():ty-y
        const d=hypot(dx,dy)
        const f=d>0?min(.72/d,10.5):0
        vx=mix(vx,f*dx,1-Math.exp(-dt*16));vy=mix(vy,f*dy,1-Math.exp(-dt*16))
        x=clamp(x+vx*dt,.057,.943);y=clamp(y+vy*dt,.374,.798)
        angle=mix(angle,clamp(vy*.48+vx*.06,-.34,.34),dt*6)
        if(hypot(vx,vy)>.07&&(cool-=dt)<0){
          cool=.048;trail.push({x,y,at:now});puff(x,y,2,.2)
        }
        trail=trail.filter(p=>now-p.at<.74)
        for(const a of fleet){
          if(a.taken||a.at>T||a.expires<T)continue
          const [px,py]=bob(a)
          if(hypot((px-x)/.09,(py-y)/.054)<=1)take(a,px,py)
        }
        if(T>=26||fleet.every(a=>a.taken||T>=a.expires)){
          end(saved*10,saved+' of 15 baby pasties safely ashore. '+(saved===15?'All are asking for their mums.':'Coastguard reports a strong smell of pepper.'))
        }
      },
      info(){hud('Time',max(0,Math.ceil(26-T))+' s','Aboard',saved+' / 15',running?'Steer into the life rings':'Tap a life ring or use the arrow keys')},
      draw(c){
        const size=min(W*.18,H*.207)
        for(const p of trail){
          const f=(now-p.at)/.74
          oval(c,p.x*W,p.y*H,size*(.28+.41*f),size*(.042+.142*f),null,'rgba(245,255,255,'+clamp((1-f)*.53)+')',S*.004)
        }
        if(!usingKeys&&hypot(tx-x,ty-y)>.065){
          c.setLineDash([.012*S,.012*S])
          path(c,[x*W,y*H,tx*W,ty*H],'#ffdb8d',S*.0035)
          c.setLineDash([])
          oval(c,tx*W,ty*H,S*.023,S*.023,null,gold,S*.004)
        }
        for(let a of fleet){
          if(a.taken||a.at>T||a.expires<T)continue
          let [px,py]=bob(a)
          px*=W;py*=H
          const r=S*.066*(.76+(py/H-.38)*.72),timer=clamp((a.expires-T)/(a.expires-a.at))
          art.shadow(c,px,py+r*.19,r*1.08,r*.45)
          oval(c,px,py,r*1.32,r*.67,null,'#fefefea7',.003*S)
          ring(c,px,py,r,.18*sin(now*3+a.i))
          art.pasty(c,px,py-r*.44,r*1.41,.11*cos(now*3+a.i))
          for(let s of [-1,1]){
            oval(c,px+s*r*.15,py-r*.45,r*.078,r*.115,white)
            oval(c,px+s*r*.15,py-r*.414,r*.047,r*.078,navy)
          }
          const by=py-r*1.13
          path(c,[px-r*.755,by,px+r*.755,by],'#0b1c30df',S*.014)
          path(c,[px-r*.75,by,px-r*.75+r*1.5*timer,by],timer>.29?mint:orange,S*.008)
          if(timer<.23&&Math.sin(now*15)>0)badge(c,'SOS',px,by-ui*.88,ui*.72,white,'#bb3416')
        }
        const bx=x*W,by=y*H+S*.007*sin(now*5)
        art.shadow(c,bx,by+S*.013,size*.59,size*.116)
        c.save();c.translate(bx,by);c.rotate(angle)
        flag(c,-size*.31,-size*.315,size*.289,now)
        art.pasty(c,0,-size*.158,size,0)
        path(c,[-size*.37,-size*.105,size*.383,-size*.105],'#092647',size*.12)
        path(c,[-size*.357,-size*.10,size*.36,-size*.10],orange,size*.065)
        oval(c,size*.24,-size*.41,size*.048,size*.058,Math.sin(now*11)>0?'#81eeff':'#2175c9',navy,S*.003)
        c.restore()
      }
    }
  }
}
