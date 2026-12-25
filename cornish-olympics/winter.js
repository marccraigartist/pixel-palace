// Winter programme. Distances in metres, clocks in seconds and input in viewport fractions.
export const winterEvents=[
 {id:'bobswede',name:'The Bobswede',cat:'Winter',unit:'s',goals:[20.25,22.4,24.15],steps:[
  'Drag left and right or steer with the arrow keys to start your four-man pasty down the ice.',
  'Pass between the blue posts. A clean bend gives the crew a speed boost. Scraping the wall or clipping a post slows you down.',
  'Fastest time over 650 metres wins. The fourth man is technically a swede.']},
 {id:'skeleton',name:'Pasty Skeleton',cat:'Winter',unit:'pts',goals:[115,95,75],steps:[
  'Tap or press Space to launch. Your frozen pasty is about to encounter 14 pieces of cutlery.',
  'Tap in the green zone to hop over a low fork. For a high fork, stay flat and let it pass over your helmet.',
  'Ten points per escape. A glancing hit costs five. You are the filling.']},
 {id:'pairs',name:'Pairs Skating',cat:'Winter',unit:'pts',goals:[126,98,70],steps:[
  'Tap or press Space to start a love story on ice. Your partner is mainly potato.',
  'When the white circle meets the gold one, tap the indicated half of the screen or press the matching arrow key.',
  'Sixteen moves, up to ten points each. A streak of four earns a rose shower. Please do not eat your partner.']},
 {id:'ski',name:'Ski Jumping',cat:'Winter',unit:'m',decimals:1,goals:[126,105,84],steps:[
  'Tap or press Space to start down the ski ramp. Tap again in the green zone as the pasty skis reach the edge.',
  'In the air, tap just before touchdown, when the second marker reaches green. A rough landing costs distance.',
  'The longer of two jumps counts. The judges measure from the tip of the crimp.']},
 {id:'hockey',name:'Ice Hockey',cat:'Winter',unit:'pts',goals:[78,57,36],steps:[
  'Drag the stick left and right to aim, then release to shoot. With a keyboard, steer with the arrows and press Space.',
  'Beat the moving frying pan with a frozen pasty for 12 points. Bank a shot off the boards for six extra.',
  'After shots three and six, a rogue potato drops onto the ice. Score with it for double points. Eight shots.']},
 {id:'biathlon',name:'Cornish Biathlon',cat:'Winter',unit:'pts',goals:[112,84,55],steps:[
  'Ski between two bakeries. Alternate taps on the left and right halves of the screen or press alternating arrow keys.',
  'At each bakery tap the five moving gull targets. On a keyboard use the left, down and right arrows for the three lanes. Space also fires at the middle.',
  'Earn ten points per hit, plus up to 20 per ski leg for speed. The gulls insist this is a buffet.']}
]
const {sin,cos,PI,max,min,abs,hypot,exp,round,floor}=Math,tau=2*PI
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t)),frac=x=>x-floor(x)
export function createWinter(event,api,art){
 let c,w=960,h=600,S=600,W=960,L=0,t=0,now=0,started=false,done=false,held=false,score=0,phase='ready',snow=[],flashes=[],keys=new Set()
 const X=x=>L+x*W,Y=y=>y*h,rel=x=>(x*w-L)/W,side=x=>x<.5?-1:1,go=code=>code==='Space'||code==='Enter',dir=()=>+keys.has('ArrowRight')-keys.has('ArrowLeft')
 const change=p=>{phase=p;t=0}
 const finish=(n,detail)=>{if(!done){done=true;api.gauge();api.finish(n,detail)}}
 const hud=(a,b,d,e,f)=>api.hud(a,String(b),d,String(e),f)
 function oval(x,y,r,s,col,stroke,l=1){
  c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,s),0,0,tau)
  if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
 }
 function path(a){c.beginPath();for(let i=0;i<a.length;i+=2)i?c.lineTo(a[i],a[i+1]):c.moveTo(a[i],a[i+1])}
 function line(stroke,l,...p){path(p);c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
 function poly(fill,...p){path(p);c.closePath();c.fillStyle=fill;c.fill()}
 function gradient(x,y,b,d,...cols){const g=c.createLinearGradient(x,y,b,d);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
 function txt(value,x,y,size,col='#fff',border=false){
  c.save();c.font='italic 800 '+size+'px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle'
  if(border){c.lineWidth=max(2,size*.18);c.strokeStyle='#061628d9';c.strokeText(value,x,y)}
  c.fillStyle=col;c.fillText(value,x,y);c.restore()
 }
 function badge(str,x,y,sz,col='#fff'){
  c.save();c.font='italic 800 '+sz+'px Barlow,sans-serif'
  const a=c.measureText(str).width+sz*.98
  c.fillStyle='#071728eb';c.beginPath();c.roundRect(x-a/2,y-sz*.78,a,sz*1.56,sz*.2);c.fill()
  txt(str,x,y,sz,col);c.restore()
 }
 function flair(str,x=.5,y=.35,col='#ffdb6e',dur=.75){flashes.push({str,x,y,col,dur,age:0})}
 function sparkle(x,y,r,col){
  poly(col,x-r,y,x-.13*r,y-.13*r,x,y-r*1.31,x+.13*r,y-.13*r,x+r,y,x+.13*r,y+.13*r,x,y+r*1.31,x-.13*r,y+.13*r)
 }
 function burst(x,y,n,kind='snow',speed=1){
  for(let i=0;i<n;i++){
   let a=Math.random()*tau,v=(.035+Math.random()*.23)*speed
   snow.push({x,y,vx:cos(a)*v,vy:-.2*speed+sin(a)*v,s:.002+Math.random()*.006,k:kind,life:.3+Math.random()*.49,spin:a})
  }
 }
 function weather(rate=1){
  for(let i=0;i<82;i++){
   const z=frac(i*.263527),x=frac(i*.61832+sin(now*.46+i)*z*.026),y=frac(i*.5301+now*(.016+.097*z)*rate),r=(.001+.0024*z)*S
   oval(x*w,y*h,r,r*(.9+rate*.12),'rgba(255,255,255,'+(.32+.54*z)+')')
  }
 }
 function ice(x,y,size,name,rot,r=.4){
  const img=art.images[name],a=img.naturalHeight/img.naturalWidth,sz=min(size,r*h/a),q=a*sz
  art.shadow(c,x,y+2,sz*.55,sz*.11,.4)
  c.save();c.translate(0,2*y);c.scale(1,-1);c.globalAlpha=.16;art.cut(c,name,x,y-q*.46,sz,rot);c.restore()
  art.cut(c,name,x,y-q*.48,sz,rot)
  return q
 }
 function powder(speed){
  const phase=speed*.009
  for(let i=0;i<85;i++){
   const p=frac(i*.443+phase),side=i%2?1:-1,r=p*p
   const x=w*.5+side*(.13+.38*frac(i*.713))*w*r,y=(.31+r*.72)*h
   line('#f6ffff88',.5+1.6*r,x,y,x+(x-w*.5)*.057,y+.054*r*h)
  }
 }
 function pennant(x,y,sz,sign,num){
  const k=sz*.059
  art.shadow(c,x,y,sz*.25,sz*.045,.38)
  line('#172a45',k*1.45,x,y,x,y-sz)
  line('#faffff',k,x-k*.2,y,x-k*.2,y-sz)
  for(let i=0;i<4;i++)line('#1770db',k*1.18,x,y-i*.24*sz,x,y-(i*.24+.105)*sz)
  const a=x+sign*sz*.44
  poly('#074486',x,y-sz,a,y-.945*sz,a,y-.595*sz,x,y-.65*sz)
  poly('#48cdff',x,y-.65*sz,a,y-.595*sz,a,y-.545*sz,x,y-.6*sz)
  if(sz>24)txt(num,mix(x,a,.5),y-.785*sz,sz*.225)
 }
 // Projection of the ice. The camera moves along the course and banks at each turn.
 function sled(skeleton){
  let x=.5,desired=.5,v=0,d=0,velocity=0,n=0,clean=0,nextWall=0,flash=0,jump=-1,high=0,late=false
  const gates=[.37,.64,.43,.23,.51,.74,.57,.30,.65,.79,.45,.26,.57,.72]
  const forks=[0,1,0,0,1,1,0,1,0,1,0,0,1,0]
  const gap=skeleton?43:44,dist=i=>51+i*gap-d
  const proj=z=>.48*25/max(4,25+z),Y0=.794
  const lean=(z)=>skeleton?0:.061*sin((d+z)*.041)*clamp(z/42)
  function aim(a){desired=clamp(rel(a),.142,.858)}
  function press(a){
   if(!started){
    started=true;change('run');velocity=skeleton?27:12;api.sound('start')
    if(!skeleton)aim(a)
   }else if(phase==='run'){
    if(skeleton&&jump<0){
     jump=0;api.sound('shoot')
    }else if(!skeleton)aim(a)
   }
  }
  function update(dt){
   if(phase==='run'){
    if(skeleton){
     velocity=27+8*clamp(d/650)
     if(jump>=0){jump+=dt;if(jump>.91)jump=-1}
     high=jump<0?0:sin(PI*jump/.91)
    }else{
     desired=clamp(desired+dir()*.855*dt,.142,.858)
     v+=((desired-x)*64-v*12+sin(d*.093)*.49)*dt
     x+=v*dt
     if((x<.154||x>.846)&&t>nextWall){nextWall=t+.9;v*=-.4;velocity*=.87;api.sound('miss');flash=.25;flair('MIND THE WALL',.5,.265)}
     x=clamp(x,.13,.87)
     velocity+=(38-velocity)*.39*dt
    }
    if(floor(t*5)!==floor((t-dt)*5))api.sound('ice')
    d+=velocity*dt;flash=max(0,flash-dt)
    if(n<gates.length&&dist(n)<=0){
     if(skeleton){
      const low=!forks[n],perfect=low?high>.78:high<.02
      late=low&&!perfect&&high>.34
      score+=perfect?10:late?5:0
      if(perfect)clean++
      flair(perfect?(low?'FORK CLEARED':'CHIN DOWN'):late?'JUST SCRAPED IT':'SKEWERED',.5,.254,perfect?'#8fffda':'#ffc47b',.66)
      api.sound(perfect?'tick':'miss');if(!perfect){burst(x,.68,27,'crust');flash=.23}
     }else{
      const passed=abs(x-gates[n])<.123
      if(passed){velocity=min(40,velocity+3.8);clean++}
      else{velocity*=.60;burst(x,.69,26,'crust');flash=.23}
      api.sound(passed?'tick':'miss')
      flair(passed?'CLEAN BEND':'LOST SOME LUNCH',.5,.255,passed?'#8feeca':'#ffb669',.52)
     }
     n++
    }
    if(d>=650){d=650;score=skeleton?score:+t.toFixed(2);change('finish');api.sound('cheer');api.gauge()}
   }else if(phase==='finish'&&t>.81)finish(score,skeleton?clean+' clean escapes. A canteen in Truro has reported 14 missing forks.':clean+' of 14 clean bends. All four crew have now fused into one large filling.')
   if(skeleton){
    let until=dist(n)/max(1,velocity)
    const low=n<14&&!forks[n]
    if(started&&low&&until<1.13&&phase==='run')api.gauge(clamp(1-until/1.13),.425,.78)
    else api.gauge()
    hud('Fork',min(n+1,14)+' / 14','Points',score,!started?'Tap or press Space to launch':n>=14?'Head for the tea tent':low?(until<.65&&until>.25?'Hop now!':'Low fork · Jump in the green'):'High fork · Stay flat')
   }else hud('Time',(phase==='finish'?score:t).toFixed(2)+' s','Speed',round(velocity*3.6)+' km/h',!started?'Drag or use the arrow keys to start':n>=14?'To the bakery!':'Steer between the blue flags  ·  '+n+' / 14')
  }
  function fork(z,i){
   const p=proj(z),y=(.314+p)*h,sz=p*S*.97,x=X(.5)
   const b=y-(forks[i]?p*h*.754:sz*.135)
   const width=sz*1.433
   art.shadow(c,x,y,sz*.54,sz*.06,.35)
   c.save();c.translate(x,b);if(i%2)c.scale(-1,1)
   art.cut(c,'fork',-sz*.17,0,width,0)
   if(z<30){const r=sz*.071*smooth(1-z/30);sparkle(sz*.45,-sz*.067,r,'#fff')}
   c.restore()
   if(i===n)badge(forks[i]?'STAY FLAT':'HOP',x,max(h*.203,b-.21*sz),clamp(sz*.15,15,S*.051),forks[i]?'#9be7ff':'#ffda65')
  }
  function draw(){
   const bank=phase==='run'?clamp(-v*.052-.028*sin(d*.041),-.082,.082):0
   c.save();c.translate(w/2,h*.45);c.rotate(bank)
   const zoom=1+abs(bank)*max(w/h,h/w)*1.14
   c.scale(zoom,zoom);c.translate(-w/2,-h*.45)
   art.bg(c,w,h,'chute');c.restore();weather(.93)
   powder(d)
   for(let i=0;i<28;i++){
    const z=(i*6+168-d%168)%168-5,p=proj(z)
    const y=Y(.314+p),hw=W*.88*p,centre=X(.5+lean(z))
    for(let s of [-1,1]){
     const xx=centre+s*hw
     line(i%3===0?'#db3a4ae6':'#1e63b4a8',p*S*.016,xx,y,xx+s*hw*.065,y+.024*p*h)
    }
   }
   const sprite=skeleton?'luge':'bob',base=Y(Y0),lift=high*min(h*.241,S*.397)
   const width=min(S*(skeleton?.31:.42),W*(skeleton?.37:.31)),a=art.images[sprite].naturalHeight/art.images[sprite].naturalWidth
   const sz=min(width,.325*h/a)
   function body(){
    art.shadow(c,X(x),base,sz*.66,sz*.128,.56-high*.3)
    const y=base-sz*a*.48-lift
    art.cut(c,sprite,X(x),y,sz,clamp(v*.17,-.164,.164)+sin(now*14)*.007+high*.133)
    if(started&&high<.25)for(let i=0;i<65;i++){
     const q=frac(i*.177+now*1.88)
     const xx=X(x)+(i%2?1:-1)*sz*(.298+q*frac(i*.81)*.57)
     const yy=base-sz*.134+q*S*.245-sz*.116*sin(q*3.1)
     oval(xx,yy,S*.004*(1-q),S*.0027*(1-q),'#ffffffb9')
    }
   }
   let painted=false
   for(let i=13;i>=max(0,n-1);i--){
    const z=dist(i)
    if(z>126||z< -10)continue
    if(z<=0&&!painted){body();painted=true}
    if(skeleton)fork(z,i)
    else{
     const p=proj(z),y=Y(.314+p),centre=X(.5+(gates[i]-.5)*p/.48+lean(z)),half=W*.153*p/.48,sz=p*S*.67
     line('#07335cab',sz*.135,centre-half,y,centre+half,y)
     line('#47e6ff',sz*.065,centre-half,y,centre+half,y)
     for(let q of [-1,1])pennant(centre+half*q,y,sz,q,i+1)
     if(i===n&&z>16)badge('GATE '+(i+1),centre,y-.41*sz,max(14,.229*sz),'#a1ecff')
    }
   }
   if(!painted)body()
   if(d>555&&phase==='run'){
    const sy=Y(.314+proj(650-d)),s=proj(650-d)*W/8
    for(let i=-10;i<10;i++)poly(i%2?'#131b2f':'#fff',w*.5+s*i,sy,w*.5+s*(i+1),sy,w*.5+s*(i+1)*1.028,sy+s*.33,w*.5+s*i*1.028,sy+s*.33)
   }
   if(flash){c.fillStyle='rgba(255,71,20,'+flash*.6+')';c.fillRect(0,0,w,h)}
   if(phase==='finish')badge('FINISH',X(.5),Y(.264),S*.068,'#ffe28e')
  }
  return {draw,update,press,move(a){if(!skeleton)aim(a)},key(k){if(go(k)||(!skeleton&&k.startsWith('Arrow'))){if(skeleton||!started)press(.5)}}}
 }
 // The choreography is in beats, so cues are independent of device frame rate.
 function dance(){
  const notes=[-1,1,-1,-1,1,-1,1,1,-1,1,1,-1,-1,1,-1,1]
  const mark=notes.map((_,i)=>1.86+i*1.18-.011*i*i)
  let n=0,perfect=0,streak=0,spin=0,glow=0,best=0,miss=0
  function danceAt(t){return [.5+.23*sin(.94*t),.641+.069*sin(1.88*t+.6)]}
  function judge(s){
   const e=abs(t-mark[n]),p=s===notes[n]?(e<.138?10:e<.28?7:4):0
   streak=p?streak+1:0;best=max(streak,best);perfect+=+(p===10)
   score+=p;n++;spin=p===10?.71:p?.44:0;glow=p?.6:0;miss=p?0:.45
   api.sound(p===10?'tick':p?'step':'miss')
   const [x,y]=danceAt(t)
   burst(x,y,16,p?'snow':'crust',.86)
   if(streak&&streak%4===0){
    api.sound('cheer')
    for(let j=0;j<62;j++)snow.push({x:Math.random(),y:Math.random()*.36-.1,vx:Math.random()*.17-.084,vy:.061,s:.007+Math.random()*.013,k:'rose',life:1.54,spin:Math.random()*tau})
   }
   flair(p?streak%4===0?'A DOZEN ROSES!  +'+p:p===10?'FLAWLESS  +10':'LOVELY  +'+p:s?'OTHER FOOT!':'MISSED A BEAT',.5,.253,p?'#ffeb8f':'#ffaf91',.67)
   if(n===16)change('bow')
  }
  function press(x){
   if(!started){started=true;change('dance');api.sound('start')}
   else if(phase==='dance'&&mark[n]-t<.47)judge(side(x))
  }
  function update(dt){
   if(phase==='dance'&&t-mark[n]>.32)judge(0)
   glow=max(0,glow-dt);spin=max(0,spin-dt);miss=max(0,miss-dt)
   if(phase==='bow'&&t>1.25){finish(score,perfect+' perfect moves. Longest sequence '+best+'. The judges are crying into a paper bag.');return}
   hud('Move',min(16,n+1)+' / 16','Points',score+' / 160',!started?'Tap or press Space to begin':phase==='bow'?'Take a bow':'Tap the lit side as the rings meet')
  }
  function draw(){
   art.bg(c,w,h,'rink')
   const clock=phase==='bow'?mark[15]+t:t
   const [dx,dy]=danceAt(clock),x=X(dx),y=Y(dy)
   const border=gradient(0,h*.19,0,h*.88,'#0c123ab8','#201d6e58','#1a0a454f')
   c.fillStyle=border;c.fillRect(0,0,w,h)
   c.save();c.globalCompositeOperation='screen'
   for(let q of [-1,1]){
    const a=X(.5+q*.4)
    poly(q<0?'#ffe9c627':'#6788ed54',a-S*.015,h*.071,a+S*.015,h*.071,x+.165*S,y,x-.165*S,y)
   }
   const g=c.createRadialGradient(x,y,0,x,y,.27*S)
   g.addColorStop(0,'#ededff75');g.addColorStop(1,'#a8baff00')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.restore()
   oval(x,y,S*.188,S*.056,'#efedff86','#fffceb',S*.002)
   for(let q of [-1,1]){
    c.beginPath()
    for(let i=0;i<=82;i++){
     const [p,r]=danceAt(max(0,clock-i/18)),a=X(p)+q*S*.024,b=Y(r)
     if(!i)c.moveTo(a,b);else c.lineTo(a,b)
    }
    c.strokeStyle='#eff8ff91';c.lineWidth=S*.0042;c.stroke()
   }
   const hop=S*.079*sin(PI*spin/.71)
   const hh=ice(x,y-hop,min(S*.375,W*.439)*(1+sin(clock*1.88)*.119),'skaters',sin(.94*clock)*.099+sin(.71*spin*10)*.09+miss*.43,.412)
   for(let j=0;j<48;j++){
    const a=j*1.56+clock*1.3,b=frac(j*.623+clock*.137)
    sparkle(x+S*(.105+.158*b)*sin(a),y-b*hh,S*(.003+.016*glow)*sin(b*PI),j%3?'#ffd778':'#d5f4ff')
   }
   if(phase!=='bow'){
    const q=notes[n],left=mark[n]-clock,r=.074*S,px=X(.5+q*.369),py=Y(.49)
    const size=clamp(1+.77*left,.65,1.73)
    const pulse=abs(left)<.14
    for(let s of [-1,1]){
     const a=X(.5+s*.369)
     oval(a,py,r,r,s===q?'#0c173cd9':'#0b183778',s===q?'#ffcf45':'#c8d7eb80',s===q?r*.097:r*.033)
     txt(s<0?'L':'R',a,py,r*1.09,s===q?'#ffdc71':'#ffffff99')
    }
    oval(px,py,r*size,r*size,pulse?'#90ffc176':null,pulse?'#87ffc7':'#fff',r*.072)
    if(started&&n<15)badge('NEXT   '+(notes[n+1]<0?'L':'R'),X(.5),Y(.792),max(15,S*.035))
    if(streak>=2)badge(streak+' IN A ROW',X(.5),Y(.193),max(15,S*.032),'#ffdc81')
   }
  }
  return {draw,update,press,key(k){if(k==='ArrowLeft'||k==='ArrowRight'||go(k))press(k==='ArrowLeft'?.15:.85)}}
 }
 // A moving side camera follows the run-in, parabola and landing outrun.
 function jumping(){
  let roundId=0,best=0,dist=0,run=0,air=0,quality=0,range=0,vol=0,locked=null,land=0,jumps=[]
  const duration=()=>roundId?2.01:2.49
  function launch(){
   quality=clamp(1-abs(run-.913)*3.27)
   vol=20.8+9.87*quality
   const vy=6+quality*6.8
   const tangent=.33
   // The down-slope meets the centre of mass trajectory when y = -x tan(a).
   range=vol*(2*(vy+tangent*vol)/9.81)
   change('flight');api.sound('shoot')
   if(quality>.8)flair('SOARING',.5,.24)
  }
  function touch(){
   land=locked==null?0:clamp(1-abs(locked-.923)*3.76)
   dist=+(range*(.79+.21*land)).toFixed(1)
   jumps.push(dist);best=max(dist,best)
   change('land');api.gauge();api.sound(land>.4?'cheer':'miss')
   flair(land>.77?'STUCK IT!':land>.41?'WOBBLY':'MASHED POTATO',.5,.246,land>.4?'#9fffc9':'#ffb57b',1.2)
   burst(.525,.665,46,land>.5?'snow':'crust',1.65)
  }
  function press(){
   if(phase==='ready'){
    started=true;run=air=0;locked=null;change('run');api.sound('start')
   }else if(phase==='run')launch()
   else if(phase==='flight'&&air>=.27&&locked===null){locked=air;api.sound('tick')}
  }
  function update(dt){
   if(phase==='run'){
    run=clamp((t/duration())**1.45)
    if(run>=1){quality=0;run=1.16;launch()}
    else api.gauge(run,.823,.977)
   }else if(phase==='flight'){
    air=clamp(t/(3.1+.55*quality))
    if(air>=1)touch()
    else if(locked===null)api.gauge(air,.85,.981);else api.gauge()
   }else if(phase==='land'&&t>1.94){
    if(!roundId){roundId++;run=air=0;change('ready');api.gauge()}
    else{finish(best,'Jumps of '+jumps.join(' m and ')+' m. The ski wax was clotted cream.');return}
   }
   const value=phase==='flight'?range*air:phase==='land'?dist:best
   hud('Jump',(roundId+1)+' / 2',phase==='ready'?'Best':'Distance',value.toFixed(1)+' m',
    phase==='ready'?'Tap or press Space to start':phase==='run'?'Tap green to take off':phase==='flight'?(locked===null?'Tap green to land':'Landing locked'):'Crimp inspection in progress')
  }
  function draw(){
   art.bg(c,w,h,'skijump')
   weather(1.47)
   const isRun=phase==='ready'||phase==='run'
   const travel=phase==='land'?1+t*.12:air
   const x=X(isRun?.227+.175*clamp(run):.402+.114*travel),y=Y(isRun?.365+.169*clamp(run):.534+.157*min(travel,1))
   const takeoff=X(.402)+(isRun?(1-clamp(run))*.48*W:-travel*W*2.15)
   const top=Y(.534)
   const bottom=(u)=>Y(.573+travel*.144)+(u-x)*.178
   const snowG=gradient(0,.54*h,0,.97*h,'#fafeff','#d6eff9','#acc8e5','#7294b7')
   const groundTop=u=>bottom(u)
   poly(snowG,0,groundTop(0),w,groundTop(w),w,h,0,h)
   line('#fff',S*.008,0,groundTop(0),w,groundTop(w))
   for(let j=0;j<137;j++){
    const xx=frac(j*.6085-travel*1.17)*w,yy=bottom(xx)+frac(j*.5781)*.36*h
    const len=frac(j*.9613)*S*.071
    line(j%3?'#f9fcff87':'#96b9d966',.0018*S,xx,yy,xx+len,yy+len*.178)
   }
   for(let i=0;i<=19;i++){
    const ax=X(.402)+(i*.1575-travel*range*.01575)*W
    if(ax<-S*.1||ax>w+S*.1)continue
    const by=bottom(ax)
    line('#8ba9c881',S*.004,ax,by,ax+S*.025,by+S*.033)
    if(i%2===0&&i>0){
     line('#ae2138',S*.0047,ax,by,ax,by-S*.067)
     poly('#dd3049',ax,by-S*.07,ax+S*.058,by-S*.061,ax,by-S*.041)
     txt(i*10,ax,by+.063*S,.027*S,'#183552')
    }
   }
   if(isRun||takeoff>0){
    let z=.169*h/(.655*W)
    const topAt=u=>top+(u-takeoff)*z
    for(let i=0;i<15;i++){
     const a=takeoff-i*.19*W
     line('#2e4a67',.017*S,a,topAt(a),a,bottom(a)+.05*S)
     line('#254163',.009*S,a,topAt(a),a-.19*W,bottom(a-.19*W)+.05*S)
    }
    poly('#183653',0,topAt(0),takeoff,top,takeoff,top+.05*S,0,topAt(0)+.05*S)
    line('#ebfaff',.043*S,0,topAt(0),takeoff,top)
    line('#78e4b6',.032*S,takeoff-.076*W,topAt(takeoff-.076*W),takeoff,top)
    line('#ffb52d',.019*S,takeoff,top-.018*S,takeoff,top+.057*S)
   }
   const dz=isRun?0:phase==='flight'?(4*travel*(1-travel)*(.15+.083*quality)*h):0
   const base=isRun?y:bottom(x)-.013*S
   const g=art.images.skiier,sz=min(.56*S,.366*W,.21*h*g.naturalWidth/g.naturalHeight)
   const slope=isRun?Math.atan(.169*h/(.655*W)):.18
   const angle=isRun?slope+.234:phase==='flight'?mix(slope+.234,-.117,smooth(air/.19))+.53*smooth((air-.63)/.37):.41+(1-land)*sin(11*t)*.37*exp(-1.7*t)
   art.shadow(c,x,base,sz*.54,sz*.062,.44-.24*sin(PI*air))
   if(isRun&&started||phase==='land'){
    for(let i=0;i<34;i++){
     const a=frac(i*.81+now*2.39),k=a*S*.23,b=frac(i*.158)*.118*S
     oval(x-sz*.27-k,base-k*slope-b*Math.sin(PI*a),S*.0036*(1-a),S*.0043*(1-a),'#fff')
    }
   }
   art.cut(c,'skiier',x,base-dz-sz*g.naturalHeight/g.naturalWidth*.356,sz,angle)
   if(phase==='land')badge(dist.toFixed(1)+' M',X(.5),Y(.364),S*.069,'#ffe580')
   if(phase==='flight'){
    const gx=X(1.16-travel*1.61),gy=Y(.273+sin(travel*5)*.045)
    art.gull(c,gx,gy,S*.263,-.18,sin(now*9))
    if(quality>.73&&air>.38&&air<.61)badge('MINE!',gx,gy-.088*S,max(15,.032*S),'#ffdc76')
   }
  }
  return {draw,update,press,key(k){if(go(k))press()}}
 }
 // Reflecting the shot line at the boards preserves the angle of incidence.
 function puck(){
  let shot=0,aim=0,gx=.5,px=.5,py=0,angle=0,saved=false,goals=0,banks=0,hot=0,bank=false,deflect=0,flash='',thaw=0
  const potato=()=>shot===3||shot===6
  const edge=z=>.283+.187*z
  const trace=(a,t)=>{
   const k=a*t*1.76
   return .5+(abs(k)<=.5?k:Math.sign(k)*(1-abs(k)))
  }
  function steer(x){aim=clamp((rel(x)-.5)/.454,-1,1)*.838}
  function fire(){
   if(phase!=='ready')return
   angle=aim;bank=abs(angle)*1.76>.5;started=true;deflect=0
   change('shot');api.sound('hit')
  }
  function update(dt){
   const running=phase==='shot'||phase==='ready'
   if(running){
    gx=.5+.266*sin(now*(1.8+shot*.11)+shot*.95)
    if(phase==='ready')aim=clamp(aim+dir()*dt*1.038,-.838,.838)
    if(phase==='shot'){
     const q=clamp(t/(bank?.869:.561)),f=q*1.38/(1+.38*q)
     py=f;px=trace(angle,f)
     if(bank&&abs(angle*f*1.76)>=.5&&!deflect){
      deflect=1;api.sound('tick')
      burst(.5+2*(px-.5)*edge(1-py),.8-py*.35,17,'snow')
     }
     if(q>=1){
      const wide=px<.181||px>.819
      saved=abs(px-gx)<.114
      const ok=!wide&&!saved,p=ok?(bank?18:12)*(potato()?2:1):0
      if(ok){goals++;if(bank)banks++;if(potato())hot++}
      score+=p
      flash=wide?'WIDE!':saved?'PANNED!':potato()?'HOT POTATO  +'+p:bank?'BANKED  +18':'GOAL  +12'
      api.sound(ok?'cheer':'miss');burst(.5+(px-.5)*.664,.435,24,ok?'crust':'snow',.91)
      change('net')
     }
    }
   }else if(phase==='net'&&t>1.07){
    if(shot===7){finish(score,'Goals '+goals+'   ·   Bank shots '+banks+'   ·   Potato goals '+hot+'. The team bus now smells of chips.');return}
    shot++;px=.5;py=0;aim=0;deflect=0;change('ready')
    if(potato()){burst(.5,.75,40,'crust',1.42);api.sound('hit');thaw=.88}
   }
   thaw=max(0,thaw-dt)
   hud('Shot',min(8,shot+1)+' / 8','Points',score,thaw?'Defrosted! Potato scores double':phase==='ready'?'Drag to aim · Release to shoot':phase==='shot'?'Mind the pan':'')
  }
  function chip(x,y,r){
   c.save();c.translate(x,y);c.rotate(now*(phase==='shot'?18:1.13))
   const g=c.createRadialGradient(-.22*r,-.31*r,.04*r,0,0,.62*r)
   g.addColorStop(0,'#fff4bd');g.addColorStop(.39,'#edbb74');g.addColorStop(.76,'#b07139');g.addColorStop(1,'#683a23')
   oval(0,0,r*.46,r*.365,g,'#67381c',r*.016)
   for(let i=0;i<28;i++){
    const a=r*sin(i*1.16)*.324,b=r*cos(i*2.23)*.212
    oval(a,b,r*.012,r*.019,i%3?'#a06b3b':'#ffdc9b')
   }
   c.restore()
  }
  function draw(){
   art.bg(c,w,h,'rink')
   const cy=Y(.461),sy=Y(.786),a=W*.283,b=W*.47
   const at=(v,z)=>[X(.5)+(v-.5)*mix(2*b,2*a,z),mix(sy,cy,z)]
   const goalL=at(.18,1)[0],goalR=at(.82,1)[0],cx=X(.5),netW=goalR-goalL,H=min(.217*S,netW*.495),r=S*.017
   for(let q of [0,1]){
    const [x0,y0]=at(q,0),[x1,y1]=at(q,1),dx=(q?1:-1)*S*.036
    line('#3178ae',r*.316,x0,y0,x1,y1)
    poly('#f5fbffdd',x0,y0,x1,y1,x1,y1-.076*S,x0+dx,y0-.143*S)
    line('#bf233c',r*.72,x0+dx,y0-.143*S,x1,y1-.076*S)
    line('#ffaf21',r*.55,x0,y0,x1,y1)
    for(let i=1;i<7;i++){
     const [x,y]=at(q,i/7)
     line('#5f8dab',r*.14,x,y,x+dx*(1-i/7),y-S*mix(.143,.076,i/7))
    }
   }
   oval(cx,cy,W*.127,.037*h,'#0578a44f','#ab1e35a3',r*.266)
   line('#c33a46b3',r*.35,cx-W*.28,cy,cx+W*.28,cy)
   poly('#08355a80',goalL,cy,goalL,cy-H,goalR,cy-H,goalR,cy)
   for(let i=0;i<19;i++){
    const x=mix(goalL,goalR,i/18)
    line('#fffdebd9',S*.0019,x,cy,x,cy-H)
   }
   for(let i=0;i<=8;i++)line('#fffdebd9',S*.0019,goalL,cy-H*i/8,goalR,cy-H*i/8)
   line('#8d141b',r*1.21,goalL,cy,goalL,cy-H,goalR,cy-H,goalR,cy)
   line('#ed3945',r*.81,goalL-r*.18,cy,goalL-r*.18,cy-H,goalR-r*.18,cy-H,goalR-r*.18,cy)
   line('#ffab94',r*.18,goalL-r*.35,cy,goalL-r*.35,cy-H,goalR-r*.35,cy-H,goalR-r*.35,cy)
   const [bx]=at(gx,1),rad=a*.226,by=cy-rad*.794
   art.shadow(c,bx,cy,rad*1.23,rad*.294,.53)
   c.save();c.translate(bx,by);c.rotate(-.29+.32*sin(now*2.65))
   const steel=gradient(-rad,-rad,rad,rad,'#183046','#fff','#808997','#253748','#eef7ff','#162a37')
   line('#111723',rad*.284,0,-rad*.73,0,-rad*2.06)
   line('#617282',rad*.07,-rad*.069,-rad*.73,-rad*.069,-rad*2.06)
   const dark=gradient(-rad,-rad,rad,rad,'#586777','#303945','#0d1720','#263542')
   oval(0,0,rad,rad,dark,steel,rad*.117)
   oval(0,0,rad*.792,rad*.792,null,'#5d7186',rad*.043)
   txt('PAN',0,0,rad*.631,'#efc371')
   c.restore()
   if(phase==='ready'){
    let banked=abs(aim)*1.76>.5
    c.save();c.setLineDash([.012*S,.014*S]);c.lineDashOffset=-now*S*.069
    let coords=[]
    for(let i=0;i<=32;i++)coords.push(...at(trace(aim,i/32),i/32))
    line('#0b2a48d9',S*.009,...coords)
    c.restore()
    const [xx,yy]=at(trace(aim,1),1)
    oval(xx,yy,r*1.6,r*.7,banked?'#ffd233':'#6ee7ed','#0d2345',r*.256)
    badge(banked?'BANK SHOT':potato()?'HOT POTATO':'DIRECT',cx,Y(.241),max(16,S*.042),banked?'#ffdc5e':'#e6f6ff')
   }
   if(phase==='net')badge(flash,cx,Y(.241),max(19,S*.053),'#ffda61')
   const [x,y]=at(px,py),sz=mix(.232*S,.084*S,py),lift=sin(PI*py)*S*.052+thaw*S*.134
   art.shadow(c,x,y,sz*.61,sz*.09,.47)
   if(potato()){
    chip(x,y-lift-sz*.19,sz*.69)
    for(let i=0;i<12;i++){
     const q=frac(i*.34+now*.81),dx=sin(i*6.1+q*4.28)*.078
     oval(x+sz*(dx+.24*sin(i)),y-lift-sz*(.38+q*.72),sz*(.04+q*.119),sz*(.05+q*.18),'rgba(255,255,250,'+.24*(1-q)+')')
    }
   }
   else art.pasty(c,x,y-lift-sz*.18,sz,.07+py*PI*3.97)
   const sx=cx-aim*S*.084,sy0=sy+.027*S+(phase!=='ready'?max(0,.096-t*.4)*S:0)
   line('#090f18',S*.052,sx-.116*S,sy0,sx+.085*S,sy0,sx+.36*S,sy0+.22*S)
   line('#293746',S*.029,sx-.116*S,sy0-.005*S,sx+.085*S,sy0-.005*S,sx+.36*S,sy0+.215*S)
   for(let i=0;i<9;i++)line('#ede8d9',S*.014,sx-.091*S+i*.017*S,sy0-.018*S,sx-.099*S+i*.017*S,sy0+.018*S)
  }
  return {draw,update,press:steer,move:steer,up(x){if(Number.isFinite(x))steer(x);fire()},key(k){if(go(k))fire()}}
 }
 function biathlon(){
  const lanes=[1,0,2,0,1,2,1,2,0,1],legLength=91
  let frozenTarget,n=0,hits=0,dist=0,speed=0,opposite=0,stepAt=-5,kick=0,rev=0,leg=0,times=[],baked=0,aimX=0,aimY=0
  function location(){
   return [.5+(lanes[n]-1)*.281+.071*sin(t*4.21+n),.429+.112*sin(t*3.03+n*1.33)]
  }
  function strike(x,y,k){
   if(!started){started=true;change('ski');api.sound('start')}
   if(phase==='ski'){
    const s=side(x)
    if(t-stepAt<.105)return
    if(s!==opposite){
     speed=min(17.67,speed+3.41);opposite=s;stepAt=t;api.sound('step');kick=1
    }else{speed*=.881;api.sound('miss');flair('OTHER SIDE',.5,.252,'#ffd6a2',.42)}
   }else if(phase==='aim'){
    const [p,q]=location(),z=k==='ArrowLeft'?0:k==='ArrowRight'?2:1
    const close=k?z===lanes[n]:hypot((rel(x)-p)*W,(y-q)*h)<=min(.139*W,.191*S)
    aimX=k?X(.5+(z-1)*.28)/w:x;aimY=k?q:y
    baked=close;frozenTarget=[p,q]
    change('shot');api.sound('shoot')
   }
  }
  function advance(hit){
   hits+=+hit;score+=hit?10:0
   api.sound(hit?'hit':'miss');flair(hit?'FED!  +10':'OFF THE MENU',.5,.24,hit?'#ffe184':'#ffcbac',.62)
   if(hit)burst(rel(aimX),aimY,23,'crust')
   n++;change('rest')
  }
  function update(dt){
   if(phase==='ski'){
    speed=max(2.46,speed*exp(-dt*.558));dist+=speed*dt;kick=max(0,kick-dt*3.22);rev+=dt*speed*.66
    if(dist>=legLength){
     times.push(t.toFixed(1));score+=round(clamp((12-t)/5)*20)
     api.sound('tick');change('bakery')
    }
   }else if(phase==='bakery'&&t>.933)change('aim')
   else if(phase==='aim'&&t>2.02)advance(false)
   else if(phase==='shot'&&t>.26)advance(baked)
   else if(phase==='rest'&&t>.45){
    if(n===10){finish(score,hits+' of 10 gulls fed. Ski legs took '+times.join(' s and ')+' s. Both bakeries are out of steak.');return}
    if(n===5){leg=1;dist=0;speed=0;opposite=0;stepAt=-5;change('ski');api.sound('start')}
    else change('aim')
   }
   const skiing=phase==='ready'||phase==='ski'
   if(skiing)hud('Bakery',(leg+1)+' / 2','To go',max(0,Math.ceil(legLength-dist))+' m',!started?'Tap alternating sides or use the arrow keys':opposite<0?'Tap right':'Tap left')
   else hud('Gull',min(n+1,10)+' / 10','Points',score,phase==='bakery'?'Open for lunch!':'Tap the gull · Left, down or right key')
  }
  function hut(x,y,size){
   art.shadow(c,x,y,size*.82,size*.093,.47)
   poly('#684235',x-size*.48,y,x-size*.48,y-size*.4,x,y-size*.73,x+size*.48,y-size*.4,x+size*.48,y)
   for(let j=0;j<7;j++)line('#422e2b',size*.009,x-size*.48,y-j*.06*size,x+size*.48,y-j*.06*size)
   line('#18273e',size*.067,x-size*.55,y-size*.36,x,y-size*.764,x+size*.55,y-size*.36)
   line('#fff',size*.05,x-size*.55,y-size*.386,x,y-size*.788,x+size*.55,y-size*.386)
   for(let i of [-1,1]){
    const a=x+size*.311*i
    c.fillStyle='#ffca58';c.fillRect(a-size*.099,y-size*.239,size*.198,size*.18)
    line('#452d24',size*.015,a,y-size*.24,a,y-size*.06)
    line('#452d24',size*.015,a-size*.099,y-size*.149,a+size*.099,y-size*.149)
   }
   c.fillStyle='#25191d';c.fillRect(x-size*.105,y-size*.251,size*.21,size*.251)
   if(size>85)txt(leg?'ST IVES ICES':'BUDE BAKES',x,y-size*.355,size*.106,'#ffe4aa')
   art.pasty(c,x,y-size*.519,size*.24)
  }
  function draw(){
   art.bg(c,w,h,'alpine')
   weather(1.26)
   const skiing=phase==='ready'||phase==='ski'
   if(skiing){
    powder(dist*3.1)
    const progress=clamp(dist/legLength)
    const s=.11+.54*progress**4
    hut(X(.5),Y(.41+.16*progress**4),S*s)
    for(let i=0;i<16;i++){
     const d=105-i*7-dist
     if(d< -2)continue
     const depth=12/(d+12),z=.316+.49*depth,hw=.303*W*depth
     for(let q of [-1,1])pennant(X(.5)+q*hw,Y(z),.149*S*depth,q,max(1,round(d+dist)))
    }
    for(let q of [-1,1]){
     const dx=q*W*(.106+.023*cos(rev)),dy=q*(.038*sin(rev)-kick*.047*opposite)*S
     const px=X(.5)+dx,py=.69*h+dy
     const ix=X(.5)+dx*1.62,iy=h*1.01
     line('#06233e',S*.067,ix,iy,px,py)
     line('#fbd453',S*.052,ix,iy,px,py)
     line('#ba5424',S*.017,ix,iy,px,py)
     art.pasty(c,px,py,.114*S,PI*.5+.136*q)
     const tx=X(.5)+q*W*.319
     line('#1b3653',S*.014,tx,.548*h+dy*2,tx+q*.09*W,.889*h-dy*1.7)
     line('#ffde79',S*.042,tx,.549*h+dy*2,tx+q*.014*W,.609*h+dy*1.3)
     oval(tx+q*.09*W,.889*h-dy*1.7,S*.029,S*.012,'#273648')
    }
    if(started)badge(round(speed*3.6)+' KM/H',X(.5),Y(.24),max(16,S*.04))
   }else{
    hut(X(.5),Y(.662),S*.522)
    if(phase==='aim'||phase==='shot'){
     const [a,b]=phase==='shot'?frozenTarget:location(),x=X(a),y=Y(b),r=min(.137*W,S*.185),size=r*2.17
     oval(x,y,r,r,'#071c3686','#fff',S*.005)
     c.strokeStyle='#ffbe39';c.lineWidth=S*.012;c.beginPath();c.arc(x,y,r,-PI/2,-PI/2+tau*(1-clamp(t/2.02)));c.stroke()
     art.gull(c,x,y,size,.07*sin(t*3),sin(t*9))
     if(phase==='shot'){
      const u=clamp(t/.26)
      art.pasty(c,mix(X(.5),aimX*w,u),mix(h*.91,aimY*h,u)-.086*h*sin(u*PI),S*mix(.211,.076,u),u*tau)
     }else art.pasty(c,X(.5),Y(.78),S*.188)
     for(let i=0;i<3;i++)badge(['L','MID','R'][i],X(.5+(i-1)*.281),Y(.693),max(14,S*.033),lanes[n]===i?'#ffce5e':'#e8f9ff')
    }else if(phase==='bakery')badge(leg?'ST IVES ICES':'BUDE BAKES',X(.5),Y(.231),S*.052,'#ffce5e')
   }
  }
  return {draw,update,press:strike,key(k){if(k==='ArrowLeft'||k==='ArrowRight'||phase==='aim'&&(go(k)||k==='ArrowDown'))strike(k==='ArrowLeft'?.2:.8,.5,k)}}
 }
 const game=({bobswede:()=>sled(false),skeleton:()=>sled(true),pairs:dance,ski:jumping,hockey:puck,biathlon})[event.id]()
 return {
  update(dt){
   if(done)return
   now+=dt
   if(started)t+=dt
   for(const p of snow){
    p.life-=dt;p.x+=p.vx*dt*S/W;p.y+=p.vy*dt*S/h;p.spin+=dt*8.1;p.vy+=dt*(p.k==='rose'?.68:1.16)
   }
   snow=snow.filter(p=>p.life>0)
   for(const p of flashes)p.age+=dt
   flashes=flashes.filter(p=>p.age<p.dur)
   game.update(dt)
  },
  draw(ctx,width,height){
   c=ctx;w=width;h=height;S=min(w,h);W=min(w,h*1.765);L=(w-W)/2
   c.save();c.lineCap='round';c.lineJoin='round'
   game.draw()
   for(const p of snow){
    const r=p.s*S
    c.globalAlpha=clamp(p.life*4)
    c.save();c.translate(X(p.x),Y(p.y));c.rotate(p.spin)
    if(p.k==='rose')oval(0,0,r,r*.58,'#e42755','#9c1347',r*.117)
    else if(p.k==='crust')poly('#ffa424',-r,0,-r*.39,-r*.8,r*.68,-r*.55,r,r*.8)
    else oval(0,0,r,r*.67,'#fbfcff')
    c.restore()
   }
   for(const f of flashes){
    c.globalAlpha=clamp((f.dur-f.age)*5)
    badge(f.str,X(f.x),Y(f.y)-f.age*h*.036,max(16,S*.042),f.col)
   }
   c.restore()
  },
  down(x,y){if(!done){held=true;game.press(x,y)}},
  move(x,y){if(!done&&held)game.move?.(x,y)},
  up(x,y){if(!done&&held)game.up?.(x,y);held=false},
  key(k,on){
   if(done)return
   if(on){if(keys.has(k))return;keys.add(k);game.key(k)}else keys.delete(k)
  },
  cancel(){held=false;keys.clear()}
 }
}
