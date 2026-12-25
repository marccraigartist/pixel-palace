// The five arena disciplines. World x is relative to the central play area,
// y is relative to the viewport. Clocks, collisions and input are in seconds.
export const arenaEvents=[
 {id:'curl',name:'Pasty Curling',cat:'Arena',unit:'pts',goals:[31,23,15],steps:[
  'Tap or press Space when the moving guide crosses the centre of the rings.',
  'Tap again in the green zone to set your power. The green zone shifts on every throw.',
  'Four deliveries, ten points apiece. The ice is freshly buttered.'
 ]},
 {id:'keep',name:'Keepy Uppies',cat:'Arena',unit:'kicks',goals:[17,13,8],steps:[
  'Tap to drop your first pasty. Drag the boot under it or use the left and right arrow keys.',
  'Keep it airborne for 24 seconds. A kick near the toe sends it further sideways.',
  'Every kick counts. Miss one and a gull takes custody of the evidence.'
 ]},
 {id:'weight',name:'Crimp Lifting',cat:'Arena',unit:'pts',goals:[120,95,70],steps:[
  'Lift two colossal pasties. Alternate taps on the left and right halves of the screen, or use the arrow keys.',
  'Once overhead, tap the low side to level the bar. Keep the marker inside the green zone for 12 seconds.',
  'A full lift earns 20 points. Each second spent level adds ten. The moustache is regulation size.'
 ]},
 {id:'penalty',name:'Pasty Penalties',cat:'Arena',unit:'pts',goals:[80,60,40],steps:[
  'Tap a spot inside the net to kick a pasty there. You can drag before releasing to refine your aim.',
  'On a keyboard, move the sight with the arrow keys and press Space to shoot.',
  'Beat the gull for 10 points. Hit the gold ring as well for 20. Five kicks, one very hungry keeper.'
 ]},
 {id:'tennis',name:'Pasty Tennis',cat:'Arena',unit:'pts',goals:[100,75,45],steps:[
  'Tap to serve. Drag your racket sideways or use the left and right arrows.',
  'Watch the landing guide. Line up your racket as the pasty crosses the near baseline.',
  'Return 12 deliveries. A clean hit earns 10 points and a glancing blow earns 7. Expect a few crumbs.'
 ]}
]
const {PI,sin,cos,min,max,abs,pow,sqrt,hypot}=Math
const TAU=2*PI,clip=(x,l=0,r=1)=>max(l,min(r,x)),mix=(a,b,t)=>a+(b-a)*t,
      ease=t=>(t=clip(t),t*t*(3-2*t)),lerp=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt))
export function createArena(event,api,art){
 let w=960,h=600,W=w,S=h,left=0,c,done=false,clock=0,time=0,phase='ready',score=0,held=false,keys=new Set(),flour=[]
 const X=x=>x*W,Y=y=>y*h,norm=x=>clip((w*x-left)/W),moveX=()=>Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
 const trigger=code=>code==='Space'||code==='Enter'
 const hud=(a,b,d,e,hint)=>api.hud(a,''+b,d,''+e,hint)
 const point=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 function oval(x,y,rx,ry,col,stroke,width=1){
  c.beginPath();c.ellipse(x,y,max(.01,rx),max(.01,ry),0,0,TAU)
  if(col){c.fillStyle=col;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function line(col,r,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=r;c.strokeStyle=col;c.stroke()}
 function poly(col,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=col;c.fill()}
 function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
 function text(t,x,y,size,col='#fff',weight=700){
  c.save();c.textBaseline='middle';c.textAlign='center';c.font=weight+' '+size+'px Barlow,Arial,sans-serif';c.fillStyle=col;c.fillText(t,x,y);c.restore()
 }
 function grad(x,y,u,v,...colors){const g=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function ball(x,y,r,...colors){const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.07,x,y,r*1.06);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function transform(x,y,angle,scale,draw){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()}
 function shadow(x,y,rx,ry,a=.25){art.shadow(c,x,y,rx,ry,a)}
 function pasty(x,y,size,rot=0){art.pasty(c,x,y,size,rot)}
 function gull(x,y,size,rot=0,flap=0){art.gull(c,x,y,size,rot,flap)}
 function ring(x,y,r,col='#ffd442',q=1){
  oval(x,y,r,r*q,'#ffc91e24','#492207a1',max(2,r*.2))
  oval(x,y,r,r*q,null,col,max(1.8,r*.135))
  oval(x,y,r*.89,r*.89*q,null,'#fffbe3',max(1,r*.03))
  c.save();c.setLineDash([.06*r,.15*r]);c.lineDashOffset=-clock*r*.3
  oval(x,y,r*.73,r*.73*q,null,'#fff',max(1,.037*r));c.restore()
 }
 function crumbs(x,y,n=14,speed=1){
  for(let i=0;i<n;i++){
   let a=Math.random()*TAU,k=(.02+Math.random()*.19)*speed
   flour.push({x,y,vx:cos(a)*k,vy:sin(a)*k*.7-.1,rot:a,s:.0026+Math.random()*.0084,col:['#eb931b','#fff1be','#ffcd4d','#c56309','#ffedb0'][i%5],life:.35+Math.random()*.37})
  }
 }
 function change(to){phase=to;time=0}
 function finish(detail){if(done)return;done=true;api.gauge();api.finish(score,detail)}
 function status(num){return num===10?'Perfect crimp':num>7?'Very tidy':num>4?'Bit flaky':num>0?'Barely baked':'Oh, crumbs!'}
 // Cursor tracks both tablet touches and computer keys. Hidden controls never advance physics.
 let user=.5,player=.5,blend=19
 function steer(dt,lo=.08,hi=.92,speed=.89){
  user=clip(user+moveX()*dt*speed,lo,hi);player=lerp(player,user,blend,dt)
 }
 function movePlayer(x){user=norm(x)}
 // 1. Buttered ice. Perspective scale grows towards the viewer.
 function curling(){
  let attempt=0,angle=.5,power=0,ideal=.76,landing=.5,depth=0,points=0,flung=0,history=[]
  const centres=[.46,.605,.395,.52],sweet=[.72,.855,.615,.78],bias=[.033,-.04,.008,-.015]
  const target=()=>centres[attempt], P=z=>1/(1+z*.93)
  const lineY=z=>.237+.559*P(z), stoneX=(z,a)=>.5+(a-.5)*z*P(z)/P(1)
  function reset(){
   ideal=sweet[attempt];change('sight');api.gauge();power=0
  }
  reset()
  function press(){
   if(phase==='sight'){
    change('power');api.sound('tick')
   }else if(phase==='power'){
    depth=power/ideal;landing=stoneX(depth,angle)
    const error=hypot((landing-target())/.17,(depth-1)/.4)
    points=clip(10-Math.floor(error*8),0,10)
    change('glide');api.gauge();api.sound('shoot')
   }
  }
  function update(dt){
   if(phase==='sight')angle=.5+sin(clock*(1.80+attempt*.13)+.45+attempt)*.279
   if(phase==='power')power=1-abs(time*(.87+attempt*.044)%2-1)
   if(phase==='glide'&&time>=1.52){
    score+=points;history.push(points);change('rest');flung=depth
    api.sound(points>=8?'cheer':'hit');api.flash('+'+points,status(points),.8)
    crumbs(landing,lineY(depth),8,.4)
   }
   if(phase==='rest'&&time>1.1){
    if(attempt===3){finish('Deliveries  '+history.join('  ·  ')+'  /  40');return}
    attempt++;reset()
   }
   if(phase==='power')api.gauge(power,ideal-.043,ideal+.043)
   hud('Delivery',attempt+1+' / 4','Points',score+' / 40',
    phase==='sight'?'Tap to lock direction':phase==='power'?'Tap in the green to slide':phase==='glide'?'The butter is holding…':'That one counts')
  }
  function draw(){
   const m=min(W,h*1.13),tx=X(target()),ty=Y(lineY(1)),rx=m*.164,ry=Y(.068)
   // Painted lane, house, hog lines, and polished ice.
   const edges=z=>.5*P(z),far=3.23
   poly('#f4fcff42',X(.5-edges(far)),Y(lineY(far)),X(.5+edges(far)),Y(lineY(far)),X(1.17),Y(1),X(-.17),Y(1))
   for(let d of [-1,1]){
    const a=.5+d*edges(far),b=.5+d*.674
    line('#12375244',.015*S,X(a),Y(lineY(far)),X(b),Y(1))
    line('#21417a',.006*S,X(a),Y(lineY(far)),X(b),Y(1))
   }
   for(let i=0;i<58;i++){
    let f=i*.618%1,sy=.39+(i*.413%1)*.57,sx=X(f)
    line('#fff5',.65,sx,Y(sy),sx+(f-.5)*S*.041,Y(sy+.032))
   }
   for(let y of [.42,.683]){
    let spread=(y-.237)/.559*.5
    line('#952b34b8',S*.006,X(.5-spread),Y(y),X(.5+spread),Y(y))
   }
   for(const [s,col] of [[1,'#143f86df'],[.76,'#fcfdf4'],[.52,'#cf3224'],[.24,'#f6f8e7']])oval(tx,ty,rx*s,ry*s,col)
   line('#0818386b',1,tx-rx,ty,tx+rx,ty)
   line('#0818386b',1,tx,ty-ry,tx,ty+ry)
   ring(tx,ty,rx*.21,'#ffd75d',ry/rx)
   const x0=X(.5),y0=Y(lineY(0))
   if(phase==='sight'||phase==='power'){
    c.save();c.setLineDash([.012*S,.014*S]);c.lineDashOffset=clock*.16*S
    line('#0b234cd4',.009*S,x0,y0,X(angle),ty);c.restore()
    const good=abs(angle-target())<.034
    point(X(angle),ty,.014*S,'#0a1837');point(X(angle),ty,.009*S,good?'#53fbab':'#ffcc43')
   }
   const t=clip(time/1.52),z=phase==='glide'?depth*(1-pow(1-t,2.45)):phase==='rest'?flung:0
   const sx=X(stoneX(z,angle)+bias[attempt]*sin((phase==='glide'?t:0)*PI)),sy=Y(lineY(z))
   const size=m*.259*P(z),a=phase==='glide'?sin(t*TAU*1.6)*(1-t)*.34:0
   c.save();c.globalAlpha=.22;c.translate(0,sy*2);c.scale(1,-1);pasty(sx,sy-size*.17,size,a);c.restore()
   shadow(sx,sy,size*.55,size*.073,.35);pasty(sx,sy-size*.167,size,a)
   if(phase==='glide')for(let i=0;i<16;i++){
    let pct=(clock*3+i*.27)%1
    point(sx+cos(i*2.43)*size*.44,sy+pct*size*.31,.004*S,'#fff9')
   }
  }
  return {update,draw,down:press,key:k=>{if(trigger(k))press()}}
 }
 // 2. Seaside keep-ups with an animated match boot and restitution at contact.
 function keepy(){
  let x=.5,y=.3,vx=0,vy=0,spin=0,remaining=24,combo=0,best=0,misses=0,kickTime=10,gullX=.5,gullY=.7
  const bootY=.781
  function serve(){
   change('drop');x=.5+.19*sin(misses*3.4+.35);y=.3;vx=.14*cos(3*misses);vy=0
  }
  function down(x){if(phase==='ready')serve();if(Number.isFinite(x))movePlayer(x)}
  function update(dt){
   steer(dt,.096,.904,1.16);kickTime+=dt
   if(phase==='ready'){x=.5;y=.33+.013*sin(clock*2.5)}
   else{
    remaining=max(0,remaining-dt)
    if(remaining<=0){finish('Longest rally  '+best+'   ·   Gull snacks  '+misses);return}
    if(phase==='drop'){
     let prev=y
     vy+=dt*3.35;x+=vx*dt;y+=vy*dt;spin+=dt*(2.57+vx*5.9)
     if(x<.09||x>.91){x=clip(x,.09,.91);vx*=-.95}
     if(prev<bootY-.049&&y>=bootY-.049&&abs(x-player)<.165){
      kickTime=0;combo++;score++;best=max(best,combo)
      vy=-1.72-.066*cos(score*1.6);y=bootY-.05
      vx=clip((x-player)*1.48+vx*.31+.265*sin(score*2.18)+.136*cos(score*.43),-.47,.47)
      if(abs(vx)<.154)vx=vx>0?.154:-.154
      api.sound('step');crumbs(x,y,9)
      if(combo%5===0){api.flash(combo+' in a row','The gulls are furious',.65);api.sound('cheer')}
     }
     if(y>.885){
      misses++;combo=0;api.sound('miss');gullX=x;gullY=y
      change('stolen')
     }
    }else if(phase==='stolen'){
     let p=clip(time/.75)
     x=gullX+(gullX>.5?1:-1)*.88*p;y=gullY-.42*sin(p*1.9);spin=0
     if(time>.8)serve()
    }
   }
   hud('Time',Math.ceil(remaining)+' s','Kicks',score,phase==='ready'?'Tap to start · Drag the boot':phase==='stolen'?'Confiscated by a gull':'Slide the boot under the pasty')
  }
  function boot(){
   const s=min(.25*W,.32*h)
   const side=player>.5?1:-1
   const fx=X(player),fy=Y(bootY)
   shadow(fx,Y(.89),s*.59,s*.094,.42)
   transform(fx,fy,side*.23*max(0,1-kickTime/.2),s,()=>{
    c.scale(side,1)
    // Sock and woven cuffs.
    const stem=max(1.6,h*.36/s)
    poly(grad(.14,0,.47,0,'#9ca89b','#fffbe9','#bac3c5','#636878'),.1,.07,.36,.07,.55,stem,.23,stem)
    for(let i=0;i<3;i++)line(i===1?'#ffbd19':'#142b51',.026,.159,.38+i*.038,.379,.345+i*.038)
    for(let i=0;i<8;i++)rect(-.435+i*.118,.201,.064,.069,'#141b29')
    function profile(color,shift){
     c.beginPath();c.moveTo(.41,.207+shift)
     c.bezierCurveTo(.49,-.043+shift,.4,-.097+shift,.22,-.079+shift)
     c.bezierCurveTo(.03,-.07+shift,-.043,.015+shift,-.25,.012+shift)
     c.bezierCurveTo(-.5,.008+shift,-.56,.116+shift,-.477,.205+shift)
     c.quadraticCurveTo(-.388,.241+shift,-.24,.223+shift);c.closePath();c.fillStyle=color;c.fill()
    }
    profile('#17213a',.029)
    profile(grad(0,-.09,0,.22,'#ffffbf','#ffd732','#f78404','#ae3606'),0)
    poly('#23314a',-.14,.198,.025,.048,.228,-.01,.138,.098,-.014,.196)
    poly('#344664',.101,.193,.292,.034,.391,.058,.231,.193)
    for(let i=0;i<5;i++)line('#eee',.014,-.193+i*.055,.008-i*.007,-.167+i*.055,.099-i*.01)
    line('#ffeeb9',.011,-.46,.093,-.376,.057,-.235,.056)
    line('#10233c',.019,-.475,.2,-.358,.22,.401,.204)
   })
  }
  function draw(){
   oval(X(.5),Y(.61),W*.378,h*.142,null,'#f9ffedb6',S*.005)
   line('#fcfffdbb',S*.004,X(-.5),Y(.61),X(1.5),Y(.61))
   shadow(X(x),Y(.847),S*.11,S*.023,.13+.3*y)
   if(phase!=='stolen')gull(X(.5+sin(clock*.68)*.396),Y(.246+.038*cos(clock*1.73)),S*.155,.094*cos(clock*1.8),sin(clock*6.7))
   boot()
   if(phase==='stolen')gull(X(x),Y(y-.073),S*.39,.14,sin(time*15))
   pasty(X(x),Y(y),S*.204,spin)
  }
  return {update,draw,down,move:x=>movePlayer(x),key:k=>{if((trigger(k)||k.startsWith('Arrow'))&&phase==='ready')serve()}}
 }
 // 3. Heavy Crifting. A Cornish moustache and two-arm inverse kinematics.
 function lifting(){
  let lifts=0,expect=-1,tilt=0,speed=0,live=0,flinch=0,level=0
  function press(side){
   if(phase==='ready')change('lift')
   if(phase==='lift'){
    if(expect!==side){
     flinch=.19;api.sound('miss');return
    }
    lifts++;expect*=-1;api.sound('step')
    if(lifts===14){
     change('balance');api.sound('start');api.flash('Hold it!','Tap the low side',.85)
    }
   }else if(phase==='balance'){
    speed=clip(speed-side*.53,-.94,.94);api.sound('tick')
    crumbs(.5+side*.3,.34,4,.35)
   }
  }
  function update(dt){
   flinch=max(0,flinch-dt)
   level=lerp(level,lifts/14,11,dt)
   if(phase==='balance'){
    const wind=(sin(time*1.39+.35)>0?1:-1)*1.6+sin(time*3.16)*.24
    speed+=(wind+.72*tilt-speed*2.45)*dt
    tilt+=speed*dt
    if(abs(tilt)>.96){tilt=clip(tilt,-.96,.96);speed=-speed*.32}
    if(abs(tilt)<=.31)live+=dt
    score=20+Math.round(min(live,12)*10)
    api.gauge(.5+tilt*.5,.345,.655)
    hud('Hold',Math.ceil(max(0,12-time))+' s','Points',score+' / 140',abs(tilt)<.155?'Stay in the green':tilt>0?'Tap right to raise it':'Tap left to raise it')
    if(time>=12){api.sound('cheer');finish('Level for '+min(live,12).toFixed(1)+' seconds. Moustache intact.')}
   }else{
    score=Math.round(20*lifts/14)
    api.gauge(lifts/14,.97,1)
    hud('Lift',lifts+' / 14','Load','2 tonnes',phase==='ready'?'Tap left, then alternate sides':flinch?'Other side, pard!':expect<0?'Tap left':'Tap right')
   }
  }
  function draw(){
   const m=min(W*.995,h*.96),cx=X(.5),floor=Y(.571)+m*.235
   const f=m*.001
   const tremble=(phase==='balance'?1.5:.45)*sin(clock*37)
   const dy=phase==='balance'?0:sin(clock*2)*2
   const high=level,body=high*93,by=-205-345*high+dy+tremble,rot=tilt*.30+(phase==='lift'?-.055*expect*(1-high):0)
   shadow(cx,floor,m*.46,m*.057,.54)
   const floorColour=grad(0,floor-25,0,floor+51,'#82532c','#b48555','#744221')
   poly(floorColour,cx-m*.47,floor-28*f,cx+m*.47,floor-28*f,cx+m*.569,floor+38*f,cx-m*.569,floor+38*f)
   rect(cx-m*.569,floor+38*f,m*1.138,30*f,'#16243c')
   for(let i=-14;i<15;i++)line('#49241166',1,cx+i*m*.033,floor-28*f,cx+i*m*.04,floor+38*f)
   transform(cx,floor,0,f,()=>{
    text('KERNOW    •    SUPER HEAVYWEIGHT',0,54,20,'#f9d773')
    shadow(0,0,204,26,.4)
    // The champion.
    const neck=-217-body,hip=-104-body*.81
    const muscle=(x,y,a,b,r)=>{
     const l=hypot(a-x,b-y),ang=Math.atan2(b-y,a-x)
     transform(x,y,ang,1,()=>{
      line('#632d1b',2*r+3,0,0,l,0)
      line(grad(0,-r,0,r,'#893e26','#d66f37','#fcac6d','#ad4b25'),r*2,0,0,l,0)
      oval(l*.39,0,l*.38,r*1.23,ball(l*.37,0,r*1.52,'#f7af74','#d9753f','#9c3c1d'))
      line('#ffcf925e',r*.16,l*.35,-r*.57,l*.78,-r*.45)
     })
    }
    for(let side of [-1,1]){
     const ax=side*(119+20*(1-high)),knee=side*(95+68*(1-high))
     muscle(ax,-37,knee,hip*.47-23,27)
     muscle(knee,hip*.47-23,side*49,hip,37)
     line('#151c33',61,ax,-20,ax+side*36,-16)
     line('#f5e1ba',7,ax-side*23,-2,ax+side*57,-2)
     for(let i=0;i<4;i++)line('#e2ded4',4,ax+side*i*8,-34,ax+side*i*8+6,-21)
     line('#142035',40,knee-side*2,hip*.47-29,knee+side*3,hip*.47-15)
    }
    oval(0,hip-3,96,45,'#1a2439')
    const weight=sin(clock*2.5)*1.6
    for(let side of [-1,1]){
     const sx=side*88,sy=neck+19,gx=side*190*cos(rot),gy=by+side*190*sin(rot)
     const dx=gx-sx,dy=gy-sy,d=hypot(dx,dy),q=sqrt(max(0,146*146-d*d*.25))/d
     const ex=(sx+gx)*.5-dy*q*side,ey=(sy+gy)*.5+dx*q*side
     muscle(sx,sy,ex,ey,34)
     muscle(ex,ey,gx,gy,27)
     line('#1b253b',56,mix(ex,gx,.64),mix(ey,gy,.64),mix(ex,gx,.78),mix(ey,gy,.78))
     point(sx,sy,41,ball(sx,sy,42,'#ffbb78','#c96733','#813622'))
    }
    // Striped singlet with tailored contours.
    c.beginPath();c.moveTo(-73,neck-18)
    c.bezierCurveTo(-136,neck+50,-86,hip-29,-84,hip)
    c.quadraticCurveTo(0,hip+32,84,hip)
    c.bezierCurveTo(86,hip-29,136,neck+50,73,neck-18);c.closePath()
    c.save();c.clip()
    rect(-130,neck-30,260,241,'#172036')
    for(let i=0;i<8;i++){
     let y=neck+9+i*25
     c.beginPath();c.moveTo(-115,y);c.quadraticCurveTo(-1,y+25,115,y);c.strokeStyle='#fff5d6';c.lineWidth=12;c.stroke()
    }
    rect(-132,neck-29,264,210,grad(-117,0,117,0,'#120a1f99','#ffffff15','#ffffff30','#11223b00','#110c16aa'))
    c.restore()
    line('#511f17',34,-84,hip-12,84,hip-12)
    rect(-29,hip-29,58,37,grad(0,hip-29,0,hip+8,'#ffe6a8','#c17621','#f7ba57'))
    rect(-21,hip-22,42,23,'#61290e')
    text('K',0,hip-11,22,'#fbd877')
    transform(0,neck-50+weight,rot*.48,1,()=>{
     rect(-25,7,50,59,'#ac4928')
     for(const side of [-1,1])oval(side*50,6,12,17,'#b94b22')
     oval(0,0,53,61,ball(0,0,62,'#ffc88e','#e78753','#a33a1e'))
     for(const side of [-1,1]){
      const ex=side*20
      oval(ex,-6,11,11,'#fff9dd')
      point(ex+tilt*7,-9,5,'#21151c')
      line('#39201b',8,ex-side*9,-18,ex+side*13,-23)
     }
     oval(0,9,11,10,'#a6301b')
     oval(-2,5,10,10,'#f4864b')
     oval(0,35,18,7+high*4,'#581523');rect(-13,29,26,6,'#fff9e7')
     for(let side of [-1,1]){
      c.save();c.scale(side,1)
      c.beginPath();c.moveTo(0,12);c.bezierCurveTo(22,4,52,39,62,5)
      c.bezierCurveTo(71,42,26,41,0,24);c.fillStyle='#2e1915';c.fill();c.restore()
      line('#291e22',7,side*40,-26,side*49,-10)
     }
     oval(0,-48,60,23,'#121c2a');oval(0,-54,57,23,ball(0,-53,59,'#4e5d6a','#2a3643','#101728'))
     rect(-51,-45,102,13,'#f8f6e9')
     rect(-6,-64,12,32,'#f8f6e9')
     if(phase!=='ready')for(let j=0;j<5;j++){
      const t=(j*.323+clock*1.54)%1,side=j%2?1:-1
      oval(side*(57+t*32),-13+92*t*t,3.7,6.4,'#d2fffece')
     }
    })
    // Chrome bar with end-stop collars and laminated pastry weights.
    transform(0,by,rot,1,()=>{
     line('#2b2831',21,-439,1,439,1)
     line(grad(0,-9,0,9,'#586271','#ffffff','#a4b7c8','#37485a'),17,-439,0,439,0)
     for(let j=-8;j<=8;j++)line('#18273882',2,j*4-3,-8,j*4+2,7)
     for(let side of [-1,1]){
      const p=side*190
      for(let n=0;n<4;n++){
       let x=p+10*n-15
       oval(x,1,7,16,grad(x,-13,x,15,'#ffbc77','#d86a38','#983916'))
      }
      for(let pos of [248,424])rect(side*pos-11,-31,22,61,grad(0,-31,0,30,'#df731a','#ffdb6d','#91501b','#ffb212'))
      shadow(side*344,34,93,31,.15)
      pasty(side*340,0,247,side*1.3)
      if(phase!=='balance'&&side===expect||phase==='balance'&&side*tilt>.15){
       oval(side*340,0,112+4*sin(clock*8),136+4*sin(clock*8),null,'#ffdd55',5)
      }
     }
    })
   })
   for(let side of [-1,1]){
    const x=X(.5+side*.359),y=Y(.748),radius=min(S*.047,25),hi=phase==='balance'?tilt*side>.15:side===expect
    point(x,y,radius+2,'#0007');point(x,y,radius,hi?'#ffda45':'#112039db')
    text(side===1?'R':'L',x,y,radius*1.32,hi?'#081424':'#fff')
   }
  }
  return {update,draw,down:x=>press(x<.5?-1:1),key:k=>{if(k==='ArrowLeft'||k==='KeyA')press(-1);if(k==='ArrowRight'||k==='KeyD')press(1)}}
 }
 // 4. Shoot-out against the reigning gullkeeper.
 function penalties(){
  let shot=0,gx=.5,gy=.63,cx=.5,cy=.5,saveX,saveY,tx,ty,fx,fy,goals=0,bonuses=0,result='',yaw=0,aiming=false
  const xs=[.177,.824,.201,.765,.77],ys=[.264,.744,.723,.266,.497]
  function dims(){
   const width=min(W*.847,h*1.17),height=min(width*.405,h*.408)
   const bottom=h*.613
   return {width,height,bottom,top:bottom-height,px:(W-width)*.5}
  }
  function target(){
   const d=dims()
   tx=xs[shot]+.043*sin(clock*2.65+shot);ty=ys[shot]+.039*sin(clock*2.4)
  }
  function update(dt){
   if(phase==='aim'||phase==='ready'){
    target()
    gx=.5+.346*sin(clock*(1.66+.142*shot)+shot*.85);gy=.588+sin(clock*3.17)*.13
    const xdir=moveX(),ydir=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))
    cx=clip(cx+xdir*.8*dt,-.06,1.06);cy=clip(cy+ydir*1.77*dt,-.16,1.16)
    if(xdir||ydir)aiming=true
   }else if(phase==='flight'){
    const t=ease(time/.54)
    gx=lerp(gx,saveX,6*t,dt);gy=lerp(gy,saveY,7*t,dt)
    yaw*=Math.exp(-1.2*dt)
    if(time>.63){
     const d=dims(),a=d.height/d.width
     const wide=fx<.03||fx>.97||fy<.078||fy>.925
     const saved=!wide&&hypot(fx-gx,(fy-gy)*a*1.24)<.15
     const bonus=hypot(fx-tx,(fy-ty)*a)<.085
     let p=wide||saved?0:bonus?20:10
     score+=p
     if(p)goals++
     if(p===20)bonuses++
     result=wide?'wide':saved?'saved':'goal'
     api.sound(p?'cheer':saved?'hit':'miss')
     api.flash(p?'+'+p:saved?'Saved!':'Wide!',wide?'A fan in row G says thanks':saved?'The keeper has eaten it':p===20?'Top crimp!':'In the onion bag!',.88)
     if(!wide)crumbs((d.px+fx*d.width)/W,(d.top+fy*d.height)/h,p===20?32:14)
     change('net')
    }
   }else if(phase==='net'&&time>=1.13){
    if(++shot===5){finish(goals+' goals   ·   '+bonuses+' golden rings   ·   '+(5-goals)+' missed');return}
    cx=cy=.5;aiming=false;yaw=0;change('aim');target()
   }
   hud('Kick',shot+1+' / 5','Points',score+' / 100',phase==='ready'||phase==='aim'?'Tap inside the net · Gold ring scores double':phase==='flight'?'Crust in flight':'')
  }
  function fire(){
   if(!(phase==='aim'||phase==='ready'))return
   fx=cx;fy=cy
   saveX=gx+clip(fx-gx,-.125,.125);saveY=gy+clip(fy-gy,-.23,.23)
   yaw=clip((saveX-gx)*3.98,-.64,.64)
   change('flight');api.sound('shoot')
  }
  function aim(x,y){
   if(phase!=='aim'&&phase!=='ready')return
   const d=dims()
   cx=clip((x*w-left-d.px)/d.width,-.104,1.104)
   cy=clip((y*h-d.top)/d.height,-.16,1.16);aiming=true
  }
  function draw(){
   const d=dims(),a=d.width,b=d.height,x=d.px,y=d.top,z=d.bottom
   const qx=t=>x+t*a,qy=t=>y+t*b
   const gauge=max(3,a*.013)
   line('#fffeea',S*.009,-W,z,W*2,z)
   for(let s of [0,1])line('#fffedfcb',S*.006,qx(s),z,qx(s+(s?1:-1)*.43),h)
   const panelA=x+a*.035,panelB=x+a*.965
   poly('#07152842',x,y,x+a,y,panelB,z-.054*b,panelA,z-.054*b)
   // Flexible hexagonal net and cast shadow.
   for(let i=0;i<=25;i++){
    const u=i/25
    c.beginPath();c.moveTo(qx(u),y)
    for(let j=1;j<=10;j++){
     const v=j/10,delta=result==='goal'&&phase==='net'?Math.exp(-20*(pow(fx-u,2)+pow(fy-v,2)))*sin(time*18)*Math.exp(-time*3)*b*.29:0
     c.lineTo(qx(.5+(u-.5)*(1-.074*sin(PI*v)))+delta*.42,qy(v)+delta)
    }
    c.lineWidth=max(1,S*.00165);c.strokeStyle='#fffceaba';c.stroke()
   }
   for(let i=1;i<11;i++){
    let t=i/11
    c.beginPath();c.moveTo(x,qy(t));c.quadraticCurveTo(W*.5,qy(t+.06*sin(PI*t)),x+a,qy(t));c.stroke()
   }
   line('#0e192bba',gauge*1.25,x+3,z,x+3,y+3,x+a+3,y+3,x+a+3,z)
   line(grad(x,y,x,z,'#fff','#e7eef6','#b6c6cf'),gauge,x,z,x,y,x+a,y,x+a,z)
   for(let i of [0,1]){
    const side=i?1:-1
    line('#214361',gauge*.3,qx(i)+side*gauge*.43,z,qx(i)+side*gauge*.43,y)
    rect(qx(i)-gauge*.5,z-gauge*2,gauge,gauge*2,'#ff751c')
   }
   ring(qx(tx),qy(ty),a*.085)
   shadow(qx(gx),z,a*.135,b*.052,.36)
   gull(qx(gx),qy(gy),a*.355,yaw,phase==='flight'?.89:sin(clock*5)*.42)
   const startX=X(.5),startY=Y(.78)
   oval(startX,startY,S*.054,S*.015,'#fffdeb')
   if(phase==='aim'||phase==='ready'){
    shadow(startX,startY,S*.123,S*.031,.38)
    pasty(startX,startY-S*.039,S*.222,-.083)
    if(aiming){
     c.save();c.globalAlpha=.87;c.setLineDash([4,10])
     line('#fff',2,startX,startY-S*.057,qx(cx),qy(cy));c.restore()
     const ax=qx(cx),ay=qy(cy)
     oval(ax,ay,S*.034,S*.034,null,'#092036',4)
     oval(ax,ay,S*.034,S*.034,null,'#fff',2)
     point(ax,ay,S*.007,'#fd5617')
    }
   }else{
    const t=phase==='flight'?clip(time/.63):1
    const k=1-1/(1+5*t),persp=k*1.2
    let px=mix(startX,qx(fx),persp),py=mix(startY-S*.039,qy(fy),persp)-sin(persp*PI)*b*.29
    const size=mix(S*.222,a*.091,persp)
    if(phase==='net'){
     if(result==='saved')return
     if(result==='wide'){px+=time*(px-W*.5)*.44;py-=time*(fy<.5?1:-1)*h*.47}
     else py=mix(py,z-b*.027,ease(time/.84))
    }
    shadow(px,mix(startY,z,persp),size*.46,size*.113,.3)
    pasty(px,py,size,t*PI*2.86)
   }
  }
  return {draw,update,down:aim,move:aim,up:(x,y)=>{if(Number.isFinite(x)&&Number.isFinite(y))aim(x,y);fire()},key:k=>{if(trigger(k))fire()}}
 }
 // 5. Pasty tennis. A one-bounce rally with Sir Beaks of Bude.
 function tennis(){
  let end=.5,start=.5,flight=.82,guest=.5,guestStart=.5,success=0,aces=0,
      served=0,hitAt=-2,warning='',pX=.5,pZ=1,alt=.12,spin=0,servedAt=0
  // A curved perspective interpolation at constant ground velocity.
  const persp=z=>1/(1+1.35*z),xAt=(x,z)=>.5+(x-.5)*persp(z),yAt=z=>.795-.685*(1-persp(z))
  const lanes=[.25,.79,.48,.19,.68,.845,.378,.143,.62,.34,.787,.478]
  const duration=()=>1.30-served*.032
  function serve(){
   change('receive');flight=duration();end=lanes[served]+.031*sin(clock*6.22)
   guestStart=guest;start=guest;pZ=1;api.sound('shoot')
  }
  function down(x){
   if(Number.isFinite(x))movePlayer(x)
   if(phase==='ready')serve()
  }
  function update(dt){
   steer(dt,.094,.906,1.08);spin+=dt*6.4
   if(phase==='ready'){
    guest=.5;end=lanes[0];pX=.5;pZ=1;alt=.16+sin(clock*3)*.012
   }
   if(phase==='receive'){
    let t=clip(time/flight);pX=mix(start,end,t);pZ=1-t
    const frac=clip(t/.777)
    alt=t<.777?mix(.146,0,frac)+sin(PI*frac)*.268:Math.sin((t-.777)/.423*PI)*.086
    if(t>.771&&servedAt!==served+1){servedAt=served+1;api.sound('step')}
    if(t>=1){
     const off=abs(end-player),hit=off<=.155,perfect=off<.09
     if(hit){
      success++;score+=perfect?10:7;if(perfect)aces++
      hitAt=clock;api.sound('hit');crumbs(end,yAt(0)-.07,12)
      if(perfect&&aces%3===0)api.sound('cheer')
      warning=perfect?'Clean crimp   +10':'Off the edge   +7'
      start=end;end=clip(.28+.44*(1+sin(served*2.031+.67))*.5+(end-player)*.7,.14,.86)
      guestStart=guest;change('send')
     }else{
      warning='Ace for the gull';api.sound('miss');change('miss')
     }
    }
   }
   if(phase==='send'){
    const t=clip(time/.839);pZ=t;pX=mix(start,end,t)
    alt=mix(.078,.146,t)+sin(t*PI)*.185;guest=mix(guestStart,end,ease(t*1.03))
    if(t>=1)next()
   }else if(phase==='miss'){
    pZ=-.46*time;alt=max(.014,.086-time*.139)
    if(time>.71)next()
   }
   if(done)return
   hud('Delivery',served+1+' / 12','Points',score+' / 120',phase==='ready'?'Tap to begin · Drag your racket':phase==='receive'?'Slide to the landing ring':warning)
  }
  function next(){
   if(++served===12){finish(success+' returns   ·   '+aces+' clean hits');return}
   serve()
  }
  function racket(x,y,r,theta,color){
   transform(x,y,theta,r,()=>{
    line('#101b2f',.185,-.02,1.46,0,2.51)
    for(let i=0;i<9;i++)line('#7d8a9f',.036,-.076,1.62+i*.095,.073,1.58+i*.095)
    line('#0d273d',.132,-.575,.745,0,1.67,.58,.745)
    line(color,.092,-.575,.745,0,1.67,.58,.745)
    oval(0,0,.86,1.026,'#e7faf316','#122138',.154)
    c.save();c.clip()
    for(let i=-6;i<=6;i++){
     line('#fff9f1b9',.015,i*.142,-1.12,i*.142,1.12)
     line('#fff9f1b9',.015,-1,i*.152,1,i*.152)
    }
    c.restore()
    oval(0,0,.86,1.026,null,color,.091);oval(0,0,.893,1.064,null,'#ffefd6aa',.018)
    c.beginPath();c.arc(0,0,.907,-2.35,-.72);c.strokeStyle='#f9eed9';c.lineWidth=.052;c.stroke()
   })
  }
  function draw(){
   const cx=W*.5,base=Y(yAt(0))
   function project(u,z){return [X(xAt(u,z)),Y(yAt(z))]}
   poly('#177c494c',...project(.068,0),...project(.932,0),...project(.932,1),...project(.068,1))
   for(let j=0;j<8;j+=2)poly('#003b2229',...project(.068,j/8),...project(.932,j/8),...project(.932,(j+1)/8),...project(.068,(j+1)/8))
   for(let i of [.068,.134,.866,.932])line('#fff8ea',S*.0034,...project(i,0),...project(i,1))
   for(let z of [0,1,.23,.77])line('#fefdf2',S*.004,...project(z===0||z===1?.068:.134,z),...project(z===0||z===1?.932:.866,z))
   line('#fefdf2',S*.003,...project(.5,.23),...project(.5,.77))
   // Opponent and ball.
   const opponentX=X(xAt(guest,1)),opponentY=Y(yAt(1)-.069)
   shadow(opponentX,Y(yAt(1)),S*.095,S*.018,.38)
   gull(opponentX,opponentY,S*.263,sin(clock*2.1)*.073,sin(clock*3.4))
   racket(opponentX+S*.056,opponentY-S*.036,.047*S,.56-.34*sin(clock*3.3),'#ffc124')
   const drawBall=()=>{
    const k=persp(pZ),x=X(xAt(pX,pZ)),y=Y(yAt(pZ)),size=S*.146*k
    shadow(x,y,size*.46,size*.101,.39)
    pasty(x,y-Y(alt)*k,size,spin)
   }
   if(pZ>.5)drawBall()
   // Sagging twine mesh.
   let nx=X(xAt(.02,.5)),ny=Y(yAt(.5)),span=W-2*nx,depth=Y(.067)
   poly('#10243969',nx,ny,nx+span,ny,nx+span,ny-depth,nx,ny-depth)
   for(let i=0;i<=48;i++)line('#0b142985',1,nx+span*i/48,ny,nx+span*i/48,ny-depth+sin(i*PI/48)*.012*h)
   for(let i=1;i<=5;i++)line('#0b14298a',.8,nx,ny-i*depth/6,nx+span,ny-i*depth/6)
   for(let side of [nx,W-nx])line('#162637',S*.0085,side,ny,side,ny-depth-.022*S)
   c.beginPath();c.moveTo(nx,ny-depth);c.quadraticCurveTo(cx,ny-depth+.023*h,nx+span,ny-depth);c.strokeStyle='#fffbee';c.lineWidth=S*.007;c.stroke()
   if(phase==='receive'||phase==='ready'){
    const a=abs(end-player)<.15?'#7cfdae':'#f9d656'
    ring(X(end),base,W*.081,a,min(.38,h/W*.32))
   }
   const rx=X(player),ry=base-Y(.072),turn=clip((clock-hitAt)/.29)
   shadow(rx,base,S*.104,S*.018,.27)
   racket(rx,ry,.105*S,-.21+.87*sin(turn*PI),'#f34c1a')
   if(pZ<=.5)drawBall()
  }
  return {update,draw,down,move:x=>movePlayer(x),key:k=>{if(phase==='ready'&&(trigger(k)||k.startsWith('Arrow')))serve()}}
 }
 const game=({curl:curling,keep:keepy,weight:lifting,penalty:penalties,tennis})[event.id]()
 return {
  update(dt){
   if(done)return
   clock+=dt;time+=dt
   game.update(dt)
   if(flour.length){
    for(const f of flour){
     f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*.56;f.rot+=dt*11;f.life-=dt
    }
    flour=flour.filter(f=>f.life>0)
   }
  },
  draw(ctx,width,height){
   c=ctx;w=width;h=height;W=min(w,h*1.51);S=min(W,h);left=(w-W)*.5
   c.save()
   art.bg(c,w,h,event.id==='curl'?'rink':'pitch')
   c.lineJoin='round';c.lineCap='round';c.translate(left,0)
   game.draw()
   for(const f of flour){
    c.globalAlpha=clip(f.life*4)
    transform(X(f.x),Y(f.y),f.rot,f.s*S,()=>rect(-.5,-.38,1,.76,f.col))
   }
   c.restore()
  },
  down(x,y){if(done)return;held=true;game.down(x,y)},
  move(x,y){if(!done&&held)game.move?.(x,y)},
  up(x,y){if(!done&&held)game.up?.(x,y);held=false},
  key(code,on){
   if(done)return
   if(on&&!keys.has(code)){keys.add(code);game.key?.(code)}
   if(!on)keys.delete(code)
  },
  cancel(){held=false;keys.clear()}
 }
}
