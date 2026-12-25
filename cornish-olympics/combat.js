// Three contests in which all impacts are confined to pastry.
// Input positions are fractions of the viewport. Durations use simulation seconds.
export const combatEvents=[
 {id:'boxing',name:'Pasty Boxing',cat:'Combat',unit:'pts',goals:[106,80,48],steps:[
  'Tap or press Space to ring the bell. Tap the side marked blue to block an incoming pasty. Keyboard players use the left and right arrows.',
  'After a block, tap the gold side to counter. Each hit cracks a glove. Six cracks expose the filling and end the fight.',
  'Four points per block and twelve more for a counter. Win for a 20-point bonus. Maximum 12 exchanges.']},
 {id:'wrestle',name:'Crimp Wrestling',cat:'Combat',unit:'pts',goals:[112,84,57],steps:[
  'Tap or press Space to grapple. Drag left and right or steer with the arrow keys to keep your grip inside the green section of the moving belt.',
  'Build leverage for five seconds. Keep following him even when he tries to shake you off.',
  'Then tap or press Space in the green zone to throw him. Each of three bouts earns up to 30 points for control and 20 for the throw.']},
 {id:'fence',name:'Pasty Fencing',cat:'Combat',unit:'pts',goals:[94,72,48],steps:[
  'Hold anywhere or hold Space to raise your fork. You’re on the left. Keep holding through the red attack to parry it.',
  'Release in the green zone before your opponent retreats. A mistimed lunge leaves your pasty unguarded.',
  'First to five touches wins. Each point is worth up to 20, with five extra for winning the match. No dipping sauce allowed.']}
]
const {sin,cos,min,max,abs,exp,PI,round}=Math,tau=2*PI
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>(x=clamp(x),x*x*(3-2*x)),smooth=(a,b,t,d)=>mix(a,b,1-exp(-t*d)),frac=x=>x-Math.floor(x)
export function createCombat(event,api,art){
 let c,w=960,h=540,S=540,W=960,L=0,t=0,clock=0,start=false,done=false,held=false,phase='intro',points=0,keys=new Set()
 let explosion=[],crumbs=[],shake=0,flash=0,colour='',notice='',noticeTime=0
 const X=x=>L+x*W,Y=y=>h*y,rel=x=>clamp((x*w-L)/W),go=k=>k==='Space'||k==='Enter'
 const change=k=>{phase=k;t=0}
 const hud=(a,b,d,e,f)=>api.hud(a,''+b,d,''+e,f)
 const finish=detail=>{if(done)return;done=true;api.gauge();api.finish(points,detail)}
 const white='#fffcf4',gold='#ffcd46',cold='#68ecff',navy='#051229',green='#84fdb6',red='#ff8266'
 function path(...p){c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1])}
 function poly(fill,...p){path(...p);c.closePath();c.fillStyle=fill;c.fill()}
 function line(col,d,...p){path(...p);c.strokeStyle=col;c.lineWidth=d;c.stroke()}
 function oval(x,y,r,s,fill,stroke,z=1){
  c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,s),0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=z;c.strokeStyle=stroke;c.stroke()}
 }
 function rect(x,y,a,b,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}
 function gradient(x,y,u,v,...colors){const g=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function text(str,x,y,size,col=white){
  c.font='italic 800 '+size+'px Barlow,Arial,sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
 }
 function label(str,x,y,size,col=white){
  c.font='italic 800 '+size+'px Barlow,Arial,sans-serif'
  let a=c.measureText(str).width+size*.99
  x=clamp(x,a*.51,w-a*.51)
  rect(x-a*.5,y-size*.787,a,size*1.574,size*.18,'#051124ef')
  text(str,x,y,size,col)
 }
 function cheer(str,col=gold,duration=.7){notice=str;colour=col;noticeTime=duration}
 function flashAt(x,y,crack=true,strength=1){
  shake=.171*strength;flash=.17*strength
  if(crack)explosion.push({x,y,t:0,size:.66*strength,a:(Math.random()-.5)*.6})
  for(let i=0;i<(crack?49:24);i++){
   const a=Math.random()*tau,q=(.08+Math.random()*.51)*strength
   crumbs.push({x,y,vx:q*cos(a),vy:q*sin(a)-.172,age:0,life:.28+Math.random()*.55,spin:a,r:(.002+Math.random()*.011)*strength,
    color:crack?['#fbe795','#cd5a12','#964319','#ffbe3c','#ae6036'][i%5]:i%2?'#fff':'#fff4b5'})
  }
  api.sound(crack?'hit':'tick')
 }
 function dust(){
  for(let i=0;i<58;i++){
   const x=w*frac(i*.527+.015*sin(i+clock)),y=h*frac(i*.618+clock*.043)
   oval(x,y,(1+sin(clock+i))*.00155*S,.0017*S,'#ffecbd8e')
  }
 }
 function lights(){
  c.save();c.globalCompositeOperation='screen'
  for(let side of [-1,1]){
   const x=X(.5+side*.381),m=X(.5+side*.095*sin(clock*.87))
   poly(side<0?'#ffba6918':'#79cbff18',x-S*.03,h*.007,x+S*.03,h*.007,m+S*.25,h*.81,m-S*.25,h*.81)
  }
  c.restore()
 }
 function tally(mine,theirs,total){
  for(let s of [-1,1]){
   const k=s===-1?mine:theirs,x=X(.5+s*.274),z=min(S*.033,.31*W/total)
   rect(x-z*(total*.5+.27),Y(.191)-z*.56,z*(total+.54),z*1.12,z*.19,'#071424c6')
   for(let i=0;i<total;i++)rect(x+(i-total*.5+.099)*z,Y(.191)-z*.297,z*.802,z*.594,z*.07,i<k?s===-1?cold:gold:'#7f8ea057')
  }
 }
 function ring(x,y,r,col,amount){
  oval(x,y,r,r,col+'22','#11182dcc',r*.127)
  oval(x,y,r,r,null,col,r*.082)
  oval(x,y,r*.883,r*.883,null,'#fff9d6cb',r*.022)
  c.beginPath();c.arc(x,y,r*1.148,-PI*.5,(clamp(amount)*2-.5)*PI);c.lineWidth=r*.079;c.strokeStyle='#fff';c.stroke()
 }
 function box(){
  const attacks=[-1,1,1,-1,1,-1,-1,-1,1,1,-1,1]
  let n=0,mine=0,foe=0,blocks=0,s=1,punch=0,punchSide=1,guard=0,reel=0
  const timeLimit=()=>phase==='block'?1.215-n*.032:1.13-n*.031
  function contact(win){
   reel=win?.34:0
   if(win){points+=12;mine++;punch=.356;punchSide=-s;cheer('COUNTER  +12',gold)}
   else{foe++;cheer('CRUST CRACKED',red)}
   flashAt(win?.5-s*.132:.5+s*.162,win?.547:.699,true,win?1:.848)
   change('impact')
  }
  function press(x){
   if(!start){start=true;api.sound('bell');change('wait');return}
   const q=x<.5?-1:1
   if(phase==='block'){
    if(q===s){
     blocks++;guard=.34;points+=4
     flashAt(.5+s*.153,.569,false,.66)
     cheer('BLOCK  +4',cold,.49);change('counter')
    }else contact(false)
   }else if(phase==='counter'){
    if(q===-s)contact(true)
    else{cheer('WRONG GLOVE',red);change('impact')}
   }
  }
  function update(dt){
   guard=max(0,guard-dt);punch=max(0,punch-dt);reel=max(0,reel-dt)
   if(phase==='wait'&&t>.54+.21*cos(n*7.34)){change('block');s=attacks[n];api.sound('step')}
   else if(phase==='block'&&t>timeLimit())contact(false)
   else if(phase==='counter'&&t>timeLimit()){cheer('HE SAVED HIS LUNCH',white);change('impact')}
   else if(phase==='impact'&&t>.75){
    n++
    if(mine>=6||foe>=6||n===12){
     if(mine>foe)points+=20
     if(mine>=foe)api.sound('cheer')
     cheer(mine>foe?'PASTRY KNOCKOUT':mine===foe?'STALEMATE':'EXPOSED FILLING',mine>=foe?gold:red,1.16)
     change('end')
    }else{change('wait')}
   }
   if(phase==='end'&&t>1.17)finish('You '+mine+' · Bert '+foe+' · Blocks '+blocks+'. '+(mine>foe?'Bert is demanding a recount of the onions.':'Bert still has both gloves. They smell spectacular.'))
   hud('You',mine+' / 6','Bert',foe+' / 6',phase==='intro'?'Tap or press Space to ring the bell':phase==='block'?'Block '+(s<0?'left':'right')+' · Tap the blue side':phase==='counter'?'Counter '+(s>0?'left':'right')+' · Tap gold':phase==='end'?'The judges are tasting the evidence':'Watch for blue')
  }
  function draw(){
   art.bg(c,w,h,'ring');lights();dust()
   const threatening=phase==='block',counter=phase==='counter',q=threatening?s:-s
   const e=clamp(t/timeLimit()),lean=threatening?ease(e):0
   const scale=min(.946*S,1.034*W,.715*h/art.height('boxer',1))
   const sz=scale*(1+.089*lean-.25*reel),hh=art.height('boxer',sz)
   const x=X(.5)+S*(.037*sin(clock*2.89)+.052*lean*s+.251*reel*s),y=Y(.837)-hh*.48+.007*S*sin(clock*7)
   const rot=sin(clock*2.83)*.037+reel*s*.25
   art.shadow(c,x,Y(.83),sz*.53,.06*S,.52)
   art.cut(c,'boxer',x,y,sz,rot)
   const g=gradient(0,Y(.748),0,Y(.872),'#09112200','#0912257a','#081426ee')
   c.fillStyle=g;c.fillRect(0,Y(.746),w,Y(.27))
   const targetX=x+q*sz*(q<0?.263:.141),targetY=y+hh*(q<0?.058:.173)
   if(threatening&&e>.29){
    const reach=ease((e-.29)/.71),xx=mix(targetX,X(.5+q*.185),reach),yy=mix(targetY,Y(.639),reach)
    art.pasty(c,xx,yy,sz*(.26+.28*reach),q*.81)
   }
   for(let hand of [-1,1]){
    const p=punchSide===hand?sin(PI*punch/.356):0,b=hand===s?sin(PI*guard/.34):0,reach=max(p,b)
    const fromX=X(.5+hand*.322)+.017*S*sin(clock*3+hand),toX=X(.5+hand*.167)
    const xx=mix(fromX,toX,reach),yy=mix(Y(.821)+S*.017*sin(clock*4.3+hand),Y(.536),reach)
    const a=hand*(.87-.41*reach),width=S*(.402-.121*p+.055*b)
    c.save();c.translate(xx,yy);c.rotate(a)
    const sleeve=gradient(-width*.18,0,width*.22,0,'#152439','#1e5fa7','#0a1832')
    line(sleeve,width*.418,0,width*.141,0,h*.68)
    for(let j=0;j<3;j++)line(j%2?'#123b73':'#ecf7ff',width*.042,-width*.21,width*(.21+j*.04),width*.21,width*(.21+j*.04))
    art.pasty(c,0,0,width);c.restore()
   }
   if(threatening||counter){
    const col=counter?gold:cold,xx=X(.5+q*.27),yy=Y(.542),rr=S*.126
    ring(xx,yy,rr,col,1-e)
    label(counter?'HIT':'BLOCK',xx,yy,S*.054,col)
    const edge=gradient(q<0?0:w,0,q<0?.27*w:.73*w,0,col+'74',col+'00')
    c.fillStyle=edge;c.fillRect(0,.206*h,w,.561*h)
   }
   tally(mine,foe,6)
   if(phase==='intro')label('BERT  ·  HEAVY CRUST',X(.5),max(Y(.186),y-hh*.53),max(16,S*.044),gold)
  }
  return {update,draw,press,key(k){if(k==='ArrowLeft'||k==='ArrowRight'||!start&&go(k))press(k==='ArrowLeft'?.15:.85)}}
 }
 // A moving centre of gravity determines leverage before each throw.
 function wrestle(){
  let x=.5,aim=.5,progress=0,centre=.5,grip=.5,stage=0,g=0,heldTime=0,won=0,tries=[],strength=0,tossed=false,bonus=0
  const inside=()=>abs(grip-centre)<.092
  const cycle=t=>.5+.5*sin((3.35+stage*.433)*t-PI*.5)
  function grab(p){aim=clamp(rel(p),.114,.886)}
  function throwNow(){
   bonus=round(clamp(1-abs(g-.781)*2.8)*20)
   tossed=bonus>=9&&heldTime>1.53
   if(tossed)won++
   const value=round(heldTime*6)+bonus
   points+=value;tries.push(value)
   strength=clamp(value/50)
   cheer((tossed?'THROWN!  +':'SLIPPED!  +')+value,tossed?green:red,1.02)
   api.gauge();api.sound(tossed?'shoot':'miss')
   change('toss')
  }
  function press(a){
   if(phase==='intro'){
    start=true;change('grip');api.sound('start')
    heldTime=0;grip=centre=.5;grab(a);progress=0
   }else if(phase==='grip')grab(a)
   else if(phase==='throw')throwNow()
  }
  function update(dt){
   if(phase==='grip'){
    let k=t*(1.72+stage*.243)
    centre=.5+.239*sin(k)+.061*sin(2.63*k)
    x=smooth(x,centre,18,dt)
    aim=clamp(aim+(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*.857*dt,.114,.886)
    grip=smooth(grip,aim,15,dt)
    progress=clamp(t/5)
    if(inside()){
     const newTime=min(5,heldTime+dt)
     if(round(heldTime*2)!==round(newTime*2))api.sound('step')
     heldTime=newTime
    }
    if(t>=5){change('throw');g=0;api.sound('tick')}
   }else if(phase==='throw'){
    g=cycle(t);api.gauge(g,.66,.9)
    if(t>3.28){g=0;throwNow()}
   }else if(phase==='toss'&&t>=.944){
    flashAt(.5,.723,true,tossed?1.23:.7);api.sound(tossed?'cheer':'miss');change('land')
   }else if(phase==='land'&&t>1){
    if(stage===2){finish(tries.join(' · ')+' points. '+won+' of 3 throws. The pasty wants to know whether you’ve been working out.');return}
    stage++;x=grip=aim=centre=.5;strength=progress=0;change('intro')
   }
   hud('Bout',(stage+1)+' / 3','Points',points,phase==='intro'?'Tap or press Space to grapple':phase==='grip'?'Drag or steer the gold marker into green':phase==='throw'?'Tap in the green to throw!':tossed?'The crust has left the building':'He’s deceptively strong')
  }
  function draw(){
   art.bg(c,w,h,'ring');lights();dust()
   const move=phase==='toss'?clamp(t/.944):phase==='land'?1:0
   const flight=sin(move*PI),bounce=phase==='land'?abs(sin(13*t))*exp(-4.92*t):0
   const p=phase==='grip'||phase==='throw'?x:mix(x,.5,ease(move))
   const scale=min(.799*S,.835*W,.535*h/art.height('brute',1)),size=scale*(.987+.018*sin(6*clock))*(1+(tossed?-.289:.226)*flight-.139*move)
   const base=Y(.795),xx=X(.5+(p-.5)*.837+.014*sin(clock*4)),yy=base-flight*S*(.187+.174*strength)-bounce*.11*S
   const hh=art.height('brute',size),tilt=sin(clock*3.54)*.042+(tossed?1.55*PI*ease(move):.06*sin(move*PI))
   const y=yy-hh*.487-(tossed?move*size*.125:0)
   art.shadow(c,xx,base,size*.56,size*.099,.47-flight*.21)
   c.save();c.globalAlpha=.176;c.translate(0,2*base);c.scale(1,-1);art.cut(c,'brute',xx,y,size,tilt);c.restore()
   art.cut(c,'brute',xx,y,size,tilt)
   if(phase==='intro'){
    label('CLIVE  ·  186 KG',X(.5),Y(.237),max(17,S*.044),gold)
   }else if(phase==='grip'||phase==='throw'){
    const py=Y(.722),railX=X(.099),railW=W*.802
    rect(railX-.01*W,py-S*.037,railW+.02*W,S*.074,S*.017,'#071125ee')
    for(let j=0;j<38;j++)line('#ecf3fa78',S*.002,railX+railW*j/37,py-S*.017,railX+railW*j/37,py+S*.017)
    rect(X(centre-.092),py-S*.03,.184*W,S*.06,S*.014,'#45dc88')
    line('#e0ffe8',S*.005,X(centre),py-S*.03,X(centre),py+S*.03)
    const px=X(grip)
    poly('#211729',px-S*.043,py-S*.074,px+S*.043,py-S*.074,px,py-.007*S)
    poly(gold,px-S*.035,py-S*.069,px+S*.035,py-S*.069,px,py-.015*S)
    line('#4b2705',S*.022,px,py-S*.039,px,py+S*.045)
    line(gold,S*.014,px,py-S*.039,px,py+S*.045)
    if(phase==='grip'){
     const left=X(.27)
     rect(left,Y(.245),W*.46,S*.028,S*.011,'#05142e')
     rect(left,Y(.245),W*.46*progress,S*.028,S*.011,inside()?green:gold)
     label('GRIP   '+heldTime.toFixed(1)+' S',X(.5),Y(.196),max(16,S*.036),inside()?green:white)
     if(inside()){
      for(let i=0;i<2;i++){
       const side=i?1:-1
       const r=.021*S*(1+sin(clock*5+i)*.2),a=X(grip)+side*S*.047,b=py-S*.147
       line('#ffe296',r*.14,a-r,b,a+r,b)
       line('#ffe296',r*.14,a,b-r,a,b+r)
      }
     }
    }else label('HEAVE!',X(.5),Y(.238),S*.055,g>.66&&g<.9?green:gold)
   }
  }
  return {draw,update,press,move(a){if(phase==='grip')grab(a)},key(k){if(go(k))press(.5);else if(k.startsWith('Arrow')&&phase==='intro')press(.5)}}
 }
 // The parry and riposte are separate timed actions. Each exchange has a fresh tempo.
 function fence(){
  const attacks=[1.86,2.07,1.45,1.96,1.61,1.75,1.35,2.19,1.47]
  let mine=0,foe=0,n=0,guard=false,reach=0,sweep=0,glow=0,didWin=false,worth=0
  function press(){
   if(!start){start=true;change('duel');api.sound('start')}
   guard=true
  }
  function point(v){
   api.gauge();didWin=v>0;worth=v
   if(v){mine++;points+=v}
   else foe++
   api.sound(v?'shoot':'miss')
   change('thrust');guard=false
  }
  function up(){
   if(!guard)return
   guard=false
   if(phase==='duel')point(0)
   else if(phase==='riposte'){
    const err=abs(sweep-.615)
    point(err<.19?max(14,20-round(err*27)):0)
   }
  }
  function update(dt){
   glow=max(0,glow-dt)
   if(phase==='duel'){
    const u=clamp(t/attacks[n]);reach=ease(u)*.132
    if(u===1){
     if(guard){
      flashAt(.5, .731-.707*min(W*.48,S*.742,.486*h/art.height('fencer',1))*art.height('fencer',1)/h,false,.62)
      sweep=0;change('riposte')
     }else point(0)
    }
   }else if(phase==='riposte'){
    sweep=clamp(t/(1.22-.041*n))
    api.gauge(sweep,.425,.805)
    if(sweep===1)point(0)
   }else if(phase==='thrust'&&t>=.31){
    const sz=min(W*.48,S*.742,.486*h/art.height('fencer',1)),arm=min(W*.27,sz*.61)
    flashAt(.5+(didWin?1:-1)*(arm+.033*sz)/W,.731-.692*art.height('fencer',sz)/h,true,.95);glow=.57
    cheer(didWin?(worth===20?'TOUCHÉ!  +20':'PRICKED!  +'+worth):'FORKED!',didWin?gold:red,.85)
    change('rest')
   }else if(phase==='rest'&&t>1.06){
    if(mine===5||foe===5){
     if(mine===5){points+=5;api.sound('cheer')}
     finish('You '+mine+' · Cyril '+foe+'. '+(mine===5?'The fork has been knighted.':'Cyril has applied to be a spoon.'));return
    }
    n++;change('duel');reach=0;sweep=0
   }
   hud('You',mine+' / 5','Cyril',foe+' / 5',
    phase==='intro'?'Hold the screen or Space to start':phase==='duel'?guard?'Keep holding through the red attack':'Hold now to parry':phase==='riposte'?'Release in the green':guard?'Ready to parry':'Hold again for the next pass')
  }
  function draw(){
   art.bg(c,w,h,'hall');lights();dust()
   const p=phase==='thrust'?ease(t/.31):phase==='rest'?1-ease(t/1.06):0
   const u=phase==='duel'?clamp(t/attacks[n]):0
   const aim=phase==='riposte',angle=guard&&phase==='duel'?.44:0
   const base=Y(.731),size=min(W*.48,S*.742,.486*h/art.height('fencer',1)),hh=art.height('fencer',size)
   const step=min(W*.27,size*.61),lunge=step*.32
   const advance=phase==='duel'||aim?reach*S:reach*S*max(0,1-2*t)
   let dist=step+.023*S*sin(clock*2)-advance*.207
   const wide=gradient(0,base-S*.03,0,base+S*.12,'#ddedf1','#abc3d7','#5c7c99')
   poly(wide,0,base-S*.027,w,base-S*.027,w,base+S*.1,0,base+S*.1)
   line('#f8faff',.005*S,0,base-S*.026,w,base-S*.026)
   line('#fff',.006*S,.5*w,base-S*.027,.5*w,base+S*.1)
   for(let i=0;i<2;i++){
    const side=i?-1:1
    const making=(side<0)===didWin
    const sw=making?p:0,react=making?0:glow
    let x=X(.5)+side*(dist-sw*lunge+(react*.137*S)),y=base-hh*.49+sin(clock*5+i)*.014*S
    const lift=side===1?-.128*ease(u):angle,flipped=side>0?1:-1
    c.save();c.translate(x,0);c.scale(flipped,1)
    art.shadow(c,0,base,size*.469,hh*.055,.44)
    c.save();c.translate(0,2*base);c.scale(1,-1);c.globalAlpha=.135;art.cut(c,'fencer',0,y,size);c.restore()
    art.cut(c,'fencer',0,y,size,side*react*.274)
    if(side<0){
     line('#00a7e2',size*.018,-.058*size,y-.239*hh,-.018*size,y-.284*hh)
    }
    const fork=step*(.802+sw*.344),rx=-size*.438,ry=y-.217*hh
    const centreX=rx-.33*fork*cos(lift),centreY=ry-.33*fork*sin(lift)
    c.save();c.translate(centreX,centreY);c.rotate(lift);c.scale(-1,1)
    art.cut(c,'fork',0,0,fork)
    c.restore();c.restore()
    if(phase==='intro')label(side<0?'YOU':'CYRIL',x,max(Y(.257),y-.662*hh),max(15,S*.039),side<0?cold:gold)
   }
   tally(mine,foe,5)
   if(phase==='duel'){
    label(guard?'PARRY':'HOLD',X(.5),Y(.278),S*.054,guard?red:cold)
    const q=.215*S*(1-u)
    line('#ff6456',S*.011,X(.5)-q,Y(.325),X(.5)+q,Y(.325))
   }
   if(phase==='riposte')label(sweep>.425&&sweep<.805?'RELEASE!':'WATCH THE BAR',X(.5),Y(.269),S*.052,sweep>.425&&sweep<.805?green:gold)
  }
  return {draw,update,press,up,key(k){if(go(k))press()},release(k){if(go(k))up()},cancel(){guard=false}}
 }
 const game=({boxing:box,wrestle,fence})[event.id]()
 return {
  draw(ctx,width,height){
   c=ctx;w=width;h=height;S=min(w,h);W=min(w,h*1.734);L=(w-W)*.5
   c.save();c.lineCap='round';c.lineJoin='round'
   if(shake){
    const zoom=1+shake*.263
    c.translate(w*.5+S*shake*.094*sin(clock*183),h*.5+S*shake*.064*cos(clock*137));c.scale(zoom,zoom);c.translate(-w*.5,-h*.5)
   }
   game.draw()
   for(const k of explosion){
    const q=k.t/.633
    c.globalAlpha=clamp(1-(q-.42)*1.747)
    art.cut(c,'filling',X(k.x),Y(k.y)+S*(.31*q*q-.22*q),k.size*S*(.38+ease(q)*.76),k.a*(1+q*.7))
   }
   for(const p of crumbs){
    c.save();c.translate(X(p.x),Y(p.y));c.rotate(p.spin);c.globalAlpha=clamp((p.life-p.age)*5)
    const u=p.r*S
    poly(p.color,-u,0,-u*.55,-u*.776,u*.77,-u*.39,u,u*.68,-u*.26,u)
    c.restore()
   }
   c.restore();c.save()
   if(flash){c.fillStyle='rgba(255,227,163,'+flash+')';c.fillRect(0,0,w,h)}
   if(noticeTime){c.globalAlpha=clamp(noticeTime*6);label(notice,X(.5),Y(.239)-S*noticeTime*.039,max(17,S*.05),colour)}
   c.restore()
  },
  update(dt){
   if(done)return
   if(start&&phase!=='intro')t+=dt
   clock+=dt
   shake=max(0,shake-dt);flash=max(0,flash-dt*2);noticeTime=max(0,noticeTime-dt)
   for(const p of crumbs){
    p.age+=dt;p.vy+=dt*1.149;p.x+=dt*S/W*p.vx;p.y+=dt*S/h*p.vy;p.spin+=9.3*dt
   }
   crumbs=crumbs.filter(k=>k.age<k.life)
   for(const k of explosion)k.t+=dt
   explosion=explosion.filter(k=>k.t<.633)
   game.update(dt)
  },
  down(x,y){if(!done){held=true;game.press(x,y)}},
  move(x,y){if(held&&!done)game.move?.(x,y)},
  up(x,y){if(held&&!done)game.up?.(x,y);held=false},
  key(k,on){
   if(done)return
   if(on){if(!keys.has(k)){keys.add(k);game.key(k)}}
   else{keys.delete(k);game.release?.(k)}
  },
  cancel(){keys.clear();held=false;game.cancel?.()}
 }
}
