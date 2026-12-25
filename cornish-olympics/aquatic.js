// The six aquatic events. Positions are fractions of the visible race broadcast.
export const aquaticEvents=[
 {id:'synchro',name:'Synchronised Pasties',cat:'Aquatics',unit:'pts',goals:[65,48,31],steps:[
  'Hold the screen or Space to spin all eight pasties. Watch the captain in red.',
  'Release as the captain crosses the glowing hoop. The green band also shows the right moment to let go.',
  'Eight formations, ten points each. The troupe practises in a very large washing-up bowl.']},
 {id:'polo',name:'Water Pasty Polo',cat:'Aquatics',unit:'pts',goals:[75,52,29],steps:[
  'Hold a spot inside the goal. Drag to aim. On a keyboard, move the sight with the arrow keys and hold Space.',
  'Release in the green for a straight shot. Too little power and your lunch drops short. Wait too long and it dissolves.',
  'Beat the swimming gull for ten points. Add ten for perfect power. Five pasties, each with a short shelf life.']},
 {id:'butter',name:'100m Butterstroke',cat:'Aquatics',unit:'s',goals:[20.5,24,29.5],steps:[
  'Tap the left and right sides alternately to swim 100 metres. The left and right arrow keys work too.',
  'Follow the highlighted side at about three taps a second. Each clean stroke adds speed. Repeat a side and your pasty slips.',
  'Race the swimmer from Devon. Keep moving or the butter will set.']},
 {id:'canoe',name:'Canoe Slalom',cat:'Aquatics',unit:'pts',goals:[80,60,40],steps:[
  'Hold the left or right side to steer your pastry canoe that way. Left and right arrows work too.',
  'Release to coast. Allow for the river current and the momentum of your two competition teaspoons.',
  'Pass through ten gates. You earn ten points through the centre, six for a near miss and nothing for a proper dunking.']},
 {id:'rowing',name:'Cornish Rowing Eights',cat:'Aquatics',unit:'pts',goals:[80,60,40],steps:[
  'Tap to start the race. At each CATCH, hold the screen or Space while the white marker is in the blue zone.',
  'Keep holding through the pull, then release in the green zone. Watch for the cox. He’s small but very cross.',
  'Ten strokes. Up to five points for the catch and five for the release. Race the crew from Devon.']},
 {id:'windsurf',name:'Pasty Windsurfing',cat:'Aquatics',unit:'pts',goals:[90,68,44],steps:[
  'Hold the screen or Space to fill the pastry sail and lift off. Release to descend.',
  'Fly the base of the board through the golden rings. Anticipate the wind and let go early.',
  'Twelve rings, ten points each. A glancing pass earns five. Avoid the gulls. They want the sail.']}
]
const {PI,cos,sin,min,max,floor,abs,hypot,round,exp}=Math,TAU=2*PI,clip=(x,l=0,r=1)=>max(l,min(r,x)),frac=x=>x-floor(x),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clip(t),t*t*(3-2*t))
const ice='#9fffe6',hot='#ff7343',cream='#fffcf4',gold='#ffce42',night='#071c32'
function tint(c,x,y,X,Y,...colors){const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function dot(c,x,y,rx,ry,color,stroke,line=1){
 c.beginPath();c.ellipse(x,y,max(.001,rx),max(.001,ry),0,0,TAU)
 if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function line(c,pts,color,weight,fill=null){
 c.beginPath();for(let i=0;i<pts.length;i+=2)i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[i],pts[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(color){c.lineWidth=weight;c.strokeStyle=color;c.stroke()}
}
function tag(c,text,x,y,sz,color=cream,back='#04172aeb'){
 c.save();c.font='italic 800 '+sz+'px Barlow, sans-serif';c.textBaseline='middle';c.textAlign='center'
 const w=c.measureText(text).width+sz*.91,h=sz*1.44
 c.fillStyle=back;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,sz*.28);c.fill()
 c.fillStyle=color;c.fillText(text,x,y);c.restore()
}
function goldHoop(c,x,y,r,on=false){
 let col=on?ice:gold
 dot(c,x,y,r,r,on?'#49ffd74a':'#fff1861d','#122538af',r*.185)
 dot(c,x,y,r,r,null,col,r*.119)
 dot(c,x,y,.947*r,.947*r,null,cream,r*.022)
 c.save();c.setLineDash([r*.067,r*.14]);dot(c,x,y,r*.823,r*.823,null,cream,r*.024);c.restore()
}
function arc(c,x,y,r,start,end,stroke,width){c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
function eyes(c,x,y,s){
 for(let side of [-1,1]){
  dot(c,x+side*s*.086,y,s*.047,s*.07,cream)
  dot(c,x+side*s*.085,y+.008*s,s*.026,s*.042,night)
  dot(c,x+side*s*.082,y-.014*s,s*.009,s*.009,cream)
 }
}
const backgrounds={synchro:'underwater',polo:'pool',butter:'butterpool',canoe:'river',rowing:'sea',windsurf:'sea'}
export function createAquatic(event,api,art){
 let W=960,H=610,S=610,U=22,now=0,T=0,started=false,finished=false,completed=false,score=0,finalText='',endTime=0,held=false,touchX=.5
 const keys=new Set()
 let particles=[],rings=[],toasts=[]
 const ratio=(img,v)=>art.images?.[img]?.naturalHeight/art.images?.[img]?.naturalWidth||v
 const show=(a,b,d,e,hint)=>api.hud(a,String(b),d,String(e),finished?'Results coming in…':hint)
 const dir=()=>+keys.has('ArrowRight')-keys.has('ArrowLeft')
 const end=(text,delay=1.02)=>{
   if(finished)return
   finished=true;finalText=text;endTime=now+delay;api.gauge()
   api.sound((event.unit==='s'?score<=event.goals[2]:score>=event.goals[2])?'cheer':'hit')
 }
 function spray(x,y,scale=1,count=22,color='',side=0){
   for(let i=0;i<count;i++){
    const a=PI*(.094+.812*Math.random()),v=(.086+.43*Math.random())*scale
    particles.push({x,y,dx:v*cos(a)+side,dy:-v*sin(a),r:.0014+.0045*Math.random(),age:0,life:.28+.45*Math.random(),col:color||['#f6feff','#9ce9ff','#ffffff'][i%3]})
   }
   if(particles.length>260)particles.splice(0,particles.length-260)
 }
   function reflected(c,img,x,y,w,h,line){
     c.save()
     const slices=15
     for(let j=0;j<slices;j++){
       const k=j/slices
       c.globalAlpha=.31*(1-k)**2
       const dx=w*(.011+.04*k)*sin(37*k+now*5+x*.012)
       c.drawImage(img,0,img.naturalHeight*(.80-.58*k),img.naturalWidth,img.naturalHeight*.04,x-w/2+dx,line+j*h*.023,w,h*.023+1)
     }
     c.restore()
   }
 function splash(x,y,s=1){api.sound('splash');spray(x,y,s,round(s*39));for(let i=0;i<3;i++)rings.push({x,y,age:-i*.09,s})}
 function toast(str,x,y,col=gold,dur=.68){toasts.push({str,x,y,col,age:0,dur})}
 function shine(c,offset=0,color='#fff'){
   c.save()
   for(let i=0;i<106;i++){
     const a=frac(i*.729),x=W*frac(i*.381+cos(now*2.2+i)*.003-offset*(.28+a)),y=(.338+a*.56)*H
     c.globalAlpha=.175+.137*cos(i*1.3+now*4)
     dot(c,x,y,.017*S*a+.002*S,S*.0018,color)
   }
   c.restore()
 }
 function streaks(c,offset,x,y,w,stir=0,butter=false){
   c.save();c.translate(x,y);c.scale(w,w)
   const tone=butter?'#fff8b2':'#e0fcff'
   const colors=butter?['#fff5b300','#ffe5718a','#fff9df'] : ['#dcffff00','#c9e8ff55','#dfffffea']
   line(c,[-1.7,.08,-.3,-.021,.36,-.019,.38,.008,-1.72,.15],null,0,tint(c,-1.48,0,.3,0,...colors))
   for(let i=0;i<78;i++){
     const a=frac(i*.433+offset),xx=.32-1.72*a,yy=.074*a+.005+(frac(4.36*i)-.5)*(.04+.114*a)
     c.globalAlpha=(1-a)*.9
     dot(c,xx,yy,.005+.038*a,.0019+.005*a,tone)
   }
   for(let i=0;i<25;i++){
     const a=frac(i*.731+offset*1.73),xx=.32-a*.335
     c.globalAlpha=(1-a)*.85
     dot(c,xx,-.023-a*(.06+stir*frac(i*.7))+.19*a*a,.003+.008*a,.006,tone)
   }
   c.restore()
 }
 function poolRope(c,y,offset,size,butter=false){
   c.save();c.translate(0,y);const d=size*1.7
   line(c,[0,0,W,0],'#042851a0',size*.7)
   for(let i=floor(offset);i<=offset+W/d+1;i++){
     let x=(i-offset)*d,yy=size*.41*sin(i*.47+now*3)
     const col=floor(i/6)%2?butter?'#c12f11':'#ff551c':cream
     dot(c,x,yy+size*.25,size,size*.74,'#41261992')
     dot(c,x,yy,size*.97,size*.68,col)
     dot(c,x-size*.10,yy-size*.31,size*.62,size*.19,'#ffffffa1')
   }c.restore()
 }
 const scene=({synchro:synchro,polo:polo,butter:butter,canoe:canoe,rowing:rowing,windsurf:windsurf})[event.id]()
 function down(x,y,code=''){
   if(finished)return
   if(!started){T=0;started=true;api.sound('start')}
   held=true;touchX=x;scene.down?.(x,y,code)
 }
 function move(x,y){if(!finished&&held){touchX=x;scene.move?.(x,y)}}
 function up(x,y){if(!finished&&held){if(Number.isFinite(x)&&Number.isFinite(y))move(x,y);scene.up?.()}held=false}
 function key(code,on){
   if(code==='Enter')code='Space'
   if(code==='KeyA')code='ArrowLeft';if(code==='KeyD')code='ArrowRight'
   if(on&&!keys.has(code)){
     keys.add(code)
     if(code==='Space'||(['butter','canoe'].includes(event.id)&&['ArrowLeft','ArrowRight'].includes(code)))down(code==='ArrowLeft'?.25:code==='ArrowRight'?.75:.5,.5,code)
   }else if(!on){
     keys.delete(code)
     if(code==='Space'||event.id==='canoe'&&code.startsWith('Arrow'))up()
   }
 }
 function cancel(){keys.clear();held=false;scene.cancel?.()}
 function update(dt){
   now+=dt
   for(const p of particles){p.age+=dt;p.x+=p.dx*dt*S/W;p.y+=p.dy*dt*S/H;p.dy+=dt*1.13}
   for(const p of rings)p.age+=dt
   for(const p of toasts)p.age+=dt
   particles=particles.filter(p=>p.age<p.life);rings=rings.filter(p=>p.age<.82);toasts=toasts.filter(p=>p.age<p.dur)
   if(finished){if(!completed&&now>=endTime){completed=true;api.finish(score,finalText)}return}
   if(started)T+=dt
   scene.update(dt)
 }
 function draw(c,w,h){
   W=w;H=h;S=min(W,H);U=max(14,.039*S)
   c.save();c.lineJoin='round';c.lineCap='round'
   art.bg(c,W,H,backgrounds[event.id])
   for(const p of rings)if(p.age>0){
     const r=p.s*p.age*S*.28
     c.save();c.globalAlpha=1-p.age/.83;dot(c,p.x*W,p.y*H,r,r*.22,null,'#e9fbff',S*.004);c.restore()
   }
   scene.draw(c)
   c.save()
   for(const p of particles){
     c.globalAlpha=clip(3.6*(p.life-p.age))
     dot(c,p.x*W,p.y*H,p.r*S,p.r*1.32*S,p.col)
   }
   c.restore()
   for(const q of toasts){
     const a=q.age/q.dur
     c.save();c.globalAlpha=clip((1-a)*4);tag(c,q.str,clip(q.x,.19,.81)*W,(q.y-smooth(a)*.054)*H,U*.93,q.col);c.restore()
   }
   c.restore()
 }
 return {update,draw,down,move,up,key,cancel}

 // Eight divers on a rotating formation. The captain’s red cap marks the spindle.
 function synchro(){
   const stops=[.37,.71,.54,.23,.68,.41,.80,.57]
   const labels=['THE EGG WASH','PENZANCE PINWHEEL','THE FLOUR MILL','COLD FRONT','DOUBLE GLAZE','THE SOGGY BOTTOM','GRAVY VORTEX','THE GRAND CRIMP']
   let i=0,base=0,phase='ready',u=0,since=0,best=0,spin=1
   const desired=()=>stops[i]
   const gap=()=>abs(u-desired())
   function lock(){
    if(phase!=='spin')return
    phase='show';since=0
    const n=gap()<=.048?10:gap()<=.089?7:gap()<=.147?4:0
    score+=n;best+=+(n===10)
    api.gauge();api.sound(n?'tick':'miss')
    const col=n?ice:hot
    toast(n?'+'+n:'OUT OF STEP',.5,.49,col,.73)
   }
   return {
    down(){if(phase==='ready'){phase='spin';u=since=0;api.sound('shoot')}},
    up:lock,cancel(){if(phase==='spin'){u=0;phase='ready'}},
    update(dt){
     if(phase==='spin'){
      u=clip(u+dt/(3.26-.115*i))
      if(u>=1)lock()
     }else if(phase==='show'&&(since+=dt)>.9){
       if(i===7){end(best+' perfect formations. The dressing room now smells like a chip shop.');return}
       base+=spin*u*TAU;u=0;i++;spin=-spin;phase='ready'
     }
     const mark=desired()
     if(phase!=='show')api.gauge(u,mark-.065,mark+.065)
     show('Routine',(i+1)+' / 8','Points',score+' / 80',phase==='ready'?'Hold to spin the troupe':phase==='show'?labels[i]:gap()<.069?'Release now!':'Release in green · Watch the red cap')
    },
    draw(c){
     c.save()
     c.fillStyle=tint(c,0,0,0,H,'#00478400','#05438f25','#0118448a');c.fillRect(0,0,W,H)
     for(let j=0;j<76;j++){
       const y=H*frac(j*.478-(.085+.11*frac(j*.37))*now),x=W*frac(j*.663+.005*cos(j+now*2.6)),r=S*(.0018+.0081*frac(j*.171))
       dot(c,x,y,r,r*1.04,'#93e7ff1e','#d1f8ff9f',max(.6,.0012*S))
       dot(c,x-r*.3,y-r*.3,r*.23,r*.16,'#fff')
     }
     const cx=.5*W,cy=.485*H,r=min(.224*H,.336*W),w=r*.547
     c.translate(cx,cy)
     const turn=base+u*TAU*spin,target=base+desired()*TAU*spin
     c.setLineDash([.012*S,.015*S]);dot(c,0,0,r,r,null,'#cbfeff64',S*.003);c.setLineDash([])
     const tx=r*sin(target),ty=-r*cos(target)
     goldHoop(c,tx,ty,r*.315,gap()<=.065)
     for(let k=7;k>=0;k--){
       const a=turn+k*TAU/8,beat=sin(now*3.3+k*PI*.5)
       const l=k===0?r:r*(.777+.19*cos(k*(1+i%3)*PI*.5+now*1.3)+.023*beat)
       c.save();c.translate(l*sin(a),-l*cos(a));c.rotate(a+.112*beat)
       // Conventional yellow flippers, cap and goggles. All joints pivot about the body.
       for(let s of [-1,1]){
         const j=w*(.064+.023*beat*s)
         line(c,[s*w*.097,w*.127,s*j,w*.302,s*w*.118,w*.484],'#30161c',.068*w)
         line(c,[s*w*.097,w*.127,s*j,w*.302,s*w*.118,w*.484],'#f2c7a4',.042*w)
         line(c,[s*w*.119,w*.432,s*w*.096,w*.446,s*w*.101,w*.62,s*w*.267,w*.582],night,.013*w,k?gold:hot)
       }
       art.pasty(c,0,0,w)
       const hat=k===0?'#f02b29':'#78d3f9'
       arc(c,0,-.068*w,w*.153,PI*1.07,PI*1.93,hat,w*.11)
       line(c,[-w*.214,-w*.063,w*.214,-w*.063],night,.04*w)
       for(let s of [-1,1]){
         dot(c,s*w*.081,-w*.063,w*.067,w*.047,'#06203d',cream,.012*w)
         dot(c,s*w*.081-.011*w,-w*.073,w*.03,w*.012,ice)
       }
       if(k===0){
         dot(c,0,-w*.293,w*.062,w*.062,'#ff291a',cream,.012*w)
         if(phase!=='show')line(c,[-w*.055,-.273*w,0,-.193*w,w*.055,-.273*w],null,0,'#ff291a')
       }
       c.restore()
     }
     c.restore()
     if(phase!=='show'){
       const r0=.064*S
       c.save();c.translate(cx,cy);c.scale(spin,1)
       dot(c,0,0,r0*.84,r0*.84,'#072037a6')
       arc(c,0,0,r0*.53,-.92*PI,.334*PI,gold,r0*.12)
       line(c,[0,r0*.481,r0*.42,r0*.042,r0*.531,r0*.602],null,0,gold)
       c.restore()
     }
     tag(c,labels[i],cx,.75*H,U*.79,cream)
    }
   }
 }

 // Water polo. Aim on the plane of the goal. The energy left in the filling
 // determines the vertical miss. A wet pastry collapses before reaching the net.
 function polo(){
   let ball=0,goals=0,perfect=0,aimX=.23,aimY=.35,power=0,gx=.5,gy=.63,shotX=.5,shotY=.5,startX=0,redirect=0,mode='wait',result='',time=0
   const goal=()=>{
     const w=min(.86*W,1.24*H),h=min(.291*H,w*.431)
     return {x:(W-w)*.5,y:H*.555-h,w,h}
   }
   const p=()=>[.74,.67,.715,.61,.67][ball]
   function aim(x,y){const g=goal();aimX=clip((x*W-g.x)/g.w,-.115,1.115);aimY=clip((y*H-g.y)/g.h,-.2,1.2)}
   function fire(){
     if(mode!=='charge')return
     mode='flight';time=0;api.gauge()
     shotX=aimX;shotY=aimY+(p()-power)*2.05
     startX=gx;redirect=clip(gx+clip((shotX-gx)*.54,-.117,.117),.045,.955)
     api.sound('shoot')
   }
   function verdict(value,text){
     goals+=+(value>0);perfect+=+(value===20);score+=value;result=text
     mode='score';time=0;api.sound(value>0?'cheer':'miss')
     api.flash(value?'+'+value:'',text,.79)
   }
   return {
    down(x,y,code){if(mode==='wait'){mode='charge';power=0;if(!code)aim(x,y)}},
    move(x,y){if(mode==='charge')aim(x,y)},up:fire,cancel(){if(mode==='charge'){mode='wait';power=0}},
    update(dt){
     time+=dt
     if(mode==='charge'||mode==='wait'){
       gx=.5+.364*sin(now*1.92+ball*.64);gy=.65+.082*cos(now*3)
       aimX=clip(aimX+dir()*dt*.89,-.115,1.115)
       aimY=clip(aimY+(+keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*1.54,-.2,1.2)
       if(mode==='charge'){
         power=clip(power+dt/(1.8-.08*ball))
         if(power>=1){splash(.5,.706);api.gauge();verdict(0,'Waterlogged! The onion got away.')}
       }
       if(mode==='charge'||mode==='wait')api.gauge(power,p()-.096,p()+.096)
     }else if(mode==='flight'){
       gx=mix(startX,redirect,smooth(time/.50));gy=.64-.201*sin(clip(time/.67)*PI)
       if(time>=.61){
         const g=goal(),wide=shotX<.03||shotX>.97||shotY<.078||shotY>.928
         const block=hypot(shotX-gx,(shotY-gy)*g.h/g.w*1.21)<.158
         const n=wide||block?0:abs(power-p())<=.096?20:10
         if(wide||block)splash(clip((g.x+shotX*g.w)/W,.04,.96),.56,.81)
         verdict(n,wide?'The deep end wins':block?'Intercepted by the lunch inspector':n===20?'Perfect power!':'In the net')
       }
     }else if(time>1.04){
       if(ball===4){end(goals+' goals and '+perfect+' perfect throws. The pool filter has resigned.');return}
       ball++;time=power=0;mode='wait';aimX=ball%2?.76:.24;aimY=.31
     }
     show('Throw',ball+1+' / 5','Points',score+' / 100',mode==='wait'?'Hold a spot inside the net · Release in green':mode==='charge'?abs(power-p())<.096?'Release now!':power>p()?'Going soggy!':'Drag to aim · Release in green':mode==='flight'?'Hot pastry inbound':result)
    },
    draw(c){
     shine(c)
     const g=goal(),a=g.w,b=g.h,L=g.x,Y=g.y,B=Y+b,R=L+a,x=L+gx*a,y=Y+gy*b,s=a*.392
     poolRope(c,B+.025*S,0,.009*S)
     line(c,[L,Y,R,Y,R,B,L,B],null,0,'#0925444d')
     for(let n=0;n<=24;n++)line(c,[L+a*n/24,Y,L+a*n/24,B],'#fffef9a4',S*.0018)
     for(let n=0;n<=10;n++)line(c,[L,Y+b*n/10,R,Y+b*n/10],'#fffef9a4',S*.0019)
     line(c,[L,B,L,Y,R,Y,R,B],'#243b4f',S*.023)
     line(c,[L,B,L,Y,R,Y,R,B],cream,S*.015)
     for(const xx of [L,R]){
       line(c,[xx-.026*S,B,xx+.026*S,B],hot,S*.025)
       line(c,[xx,B-b*.12,xx,B-b*.20],hot,S*.015)
     }
     const f=clip(time/.61),aimCx=L+aimX*a,aimCy=Y+aimY*b
     if(mode==='wait'||mode==='charge'){
       for(let i=1;i<16;i++){
         const t=i/16
         dot(c,mix(W*.5,aimCx,t),mix(.71*H,aimCy,t)-.2*H*4*t*(1-t),S*.004,S*.004,cream)
       }
       goldHoop(c,aimCx,aimCy,.069*S,abs(power-p())<.096)
     }
     art.shadow(c,x,B,s*.53,s*.056)
     c.save();c.beginPath();c.rect(0,0,W,B);c.clip()
     art.gull(c,x,y,s,(gx-.5)*.33,sin(8*now))
     arc(c,x,y-.082*s,.047*s,PI,TAU,'#de2e22',s*.028)
     for(let z of [-1,1])dot(c,x+s*.051*z,y-s*.064,s*.014,s*.024,hot,cream,s*.006)
     c.restore()
     dot(c,x,B,s*.28,s*.035,null,'#edffffaa',.004*S)
     if(mode!=='score'||result==='In the net'||result==='Perfect power!'){
       const t=mode==='flight'?f:mode==='score'?1:0
       const px=mix(W*.5,L+shotX*a,t),py=mix(.704*H,Y+shotY*b,t)-.213*H*4*t*(1-t)
       const w=min(W*.331,S*.307)*mix(1,.36,t)
       art.shadow(c,px,mix(.752*H,B,t),w*.61,w*.072,.32)
       art.pasty(c,px,py+S*.005*sin(now*4),w*(1-power*.14),-t*TAU-.08)
       if(mode==='charge')for(let i=0;i<round(power*13);i++){
         const k=frac(i*.73+now*2)
         dot(c,px+w*(frac(i*.47)-.5)*.76,py+w*.12+k*S*.12,.004*S,.006*S,'#bb7041')
       }
     }
    }
   }
 }

 // An impulse from a clean stroke and viscous drag in the clarified swimming baths.
 function butter(){
   let distance=0,rival=0,v=0,last=-3,expected=-1,lean=0,stumbles=0,combo=0,best=0,splashTime=0
   function press(x,y,code){
     const side=code==='Space'?expected:(x<.5?-1:1)
     if(T-last<.18)return
     const good=side===expected
     if(good){
       const rhythm=clip(1-abs(T-last-.339)*2.6,.4,1)
       combo++;best=max(combo,best)
       v=min(6.89,v+1.27+.24*rhythm);expected=-side
       api.sound('step')
       if(combo>0&&combo%10===0)toast(combo+' CLEAN',.51,.525,ice)
     }else{
       v*=.76;combo=0;stumbles++;api.sound('miss')
       toast('SLIPPING!',.5,.53,hot,.45)
     }
     last=T;lean=good?side*.05:side*.31
     spray(.386+.111*clip((distance-90)/10)+min(.205,.084*H/W),.717,.71,21,'#ffec91',-.16)
   }
   function stroke(c,x,y,w,f){
     // Shoulder, elbow and wrist drive the forward reach, then pull back below the surface.
     const q=sin(f*PI)
     c.save();c.translate(x,y);c.scale(w,w)
     const elbowX=-.245+.222*q,elbowY=.232-.107*q
     const wristX=.021+.294*q,wristY=.423-.253*q
     const handX=wristX+.189,handY=wristY+.042
     function segment(x,y,x2,y2,r0,r1){
       const len=hypot(x2-x,y2-y)
       c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x))
       const skin=tint(c,0,-r0,0,r0,'#e6b296','#c58669','#9e6047','#773f2b')
       line(c,[0,-r0,len,-r1,len,r1,0,r0],null,0,skin)
       dot(c,len,0,r1,r1,skin)
       dot(c,0,0,r0,r0,skin)
       line(c,[0,-r0*.731,len*.75,-r1*.83],'#f4dfbd88',.005)
       c.restore()
     }
     segment(0,0,elbowX,elbowY,.093,.069)
     segment(elbowX,elbowY,wristX,wristY,.07,.042)
     segment(wristX,wristY,handX,handY,.043,.021)
     for(let k=0;k<4;k++)line(c,[wristX+.031,wristY+.027-k*.009,handX-.021,handY+.013-k*.009],'#7f4639',.003)
     c.restore()
   }
   function racer(c,x,y,w,me){
     const h=w*ratio('swimmer',.53)
     const f=me?clip((T-last)/.436):frac(now*1.82)
     const pulse=me?sin(f*PI):abs(sin(now*4.9))
     const rise=.019*S*pulse,tilt=me?lean:-.05*pulse
     const pace=me?distance:rival
     streaks(c,pace*.18,x,y,w,.13*pulse,true)
     reflected(c,art.images.swimmer,x,y,w,h,y)
     art.shadow(c,x,y,w*.49,h*.092,.31)
     c.save();c.beginPath();c.rect(0,0,W,y+S*.008);c.clip()
     art.cut(c,'swimmer',x,y-h*.334-rise,w,tilt)
     if(pulse>.06){
       const x0=x-w*.117,y0=y-h*.169-rise
       stroke(c,x0,y0,w,f)
     }
     c.restore()
     for(let i=0;i<29;i++){
       const k=frac(i*.417+pace*.084)
       dot(c,x+w*(.51-k),y-S*.016*abs(cos(i*3+k*5))*pulse,.019*w,.0047*w,'#fff3b487')
     }
     if(!me)tag(c,'DEVON',clip(x-w*.377,.126*W,.86*W),y-h*.685,U*.74)
     else tag(c,'YOU',x-w*.36,y-h*.68,U*.75,gold)
   }
   return {
    down:press,
    update(dt){
     if(started){
       lean*=exp(-dt*8.4)
       v=2.48+(v-2.48)*exp(-1.18*dt);distance+=v*dt
       rival=min(100,T*4.49-.4*(1-exp(-T*3)))
       if((splashTime-=dt)<0){
         splashTime=.07
         const shoulder=.386+.111*clip((distance-90)/10)
         spray(shoulder,.722,.49,3,'#fff4b6',-.17)
       }
       if(distance>=100){
         distance=100;score=+(T).toFixed(2)
         end((distance>rival?'Cornwall wins! ':'Devon got there first. ')+best+' strokes in a row. '+(stumbles?stumbles+' close calls with the butter.':'The hat is still dry.'))
       }
     }
     show('Time',T.toFixed(2)+' s','Distance',floor(distance)+' m',started?'Alternate left and right · Keep the hat level':'Tap left, then right · Or use the arrow keys')
    },
    draw(c){
     shine(c,distance*.041,'#fff1b2')
     for(const y of [.375,.547,.763])poolRope(c,y*H,distance*.65,.012*S,true)
     const size=min(W*.565,.201*H/ratio('swimmer',.53),.637*S)
     const x=W*(.386+.111*clip((distance-90)/10))
     const rx=clip(x+clip((rival-distance)*W*.031,-.29*W,.4*W),.33*size,W-.353*size)
     for(let m=25;m<=100;m+=25){
       const p=x+(m-distance)*W*.074
       if(p>-.05*W&&p<1.05*W){
         c.save();c.setLineDash([.024*S,.009*S]);line(c,[p,.39*H,p,.756*H],m===100?cream:'#ffffff9f',S*.006);c.restore()
         tag(c,m+' M',p,.347*H,U*.71,gold)
       }
     }
     racer(c,rx,.513*H,size*.803,false)
     racer(c,x,.714*H,size,true)
     for(let s of [-1,1]){
       const active=s===expected,beat=started?clip((T-last)/.24):1
       const yy=H*.814
       const xx=W*(.5+s*.232)
       const t=U*(1+.11*beat*active)
       tag(c,s<0?'L   LEFT':'RIGHT   R',xx,yy,t,active?night:cream,active?(beat===1?gold:'#ffe594'):'#061324cc')
       if(active){
        for(let j=0;j<3;j++){
          const q=(j*.012+.062-.012*beat)*S
          line(c,[xx+s*(t*2.09+q),yy-t*.27,xx+s*(t*2.09+q-t*.15),yy,xx+s*(t*2.09+q),yy+t*.27],gold,S*.003)
        }
       }
     }
    }
   }
 }

 // A set of downstream gates on the Tamar. Current varies at each bend.
 function canoe(){
   const gates=[.295,.71,.64,.37,.20,.535,.826,.423,.632,.298].map((x,i)=>({x,at:2.74+2.28*i-.037*i*i}))
   let n=0,x=.5,v=0,next=0,tilt=0,ripple=0,rowSide=0
   const current=()=>sin(.98*T)*.158+.049*sin(T*2.7)
   function drawGate(c,g,j){
     const z=1/(1+(g.at-T)*.75)
     if(z<=.23||z>1.9)return
     const cx=(.5+(g.x-.5)*z)*W,y=(.31+.415*z)*H,offset=.152*z*W
     const height=z*S*.267
     c.save();c.globalAlpha=clip(14*(z-.23))
     const col=g.pts==null?gold:g.pts?ice:hot
     line(c,[cx-offset,y,cx+offset,y],'#06132770',S*.009*z)
     c.setLineDash([S*.012*z,S*.016*z]);line(c,[cx-offset,y,cx+offset,y],col,S*.005*z);c.setLineDash([])
     for(let side of [-1,1]){
       const dx=cx+side*offset
       const l=height*.065
       art.shadow(c,dx,y,2.4*l,.89*l,.45)
       dot(c,dx,y,l*1.9,l*.67,null,cream,l*.113)
       c.save();c.translate(dx,y);c.rotate(.052*sin(now*2+j))
       line(c,[0,-l*.3,0,-height],'#003a42',1.29*l)
       for(let k=0;k<7;k++){
         const low=-height*k/7
         c.fillStyle=tint(c,-l*.5,0,l*.5,0,...(k%2?['#a2b1b4','#fff','#a4becd']:['#005342','#39ecac','#02846c']))
         c.fillRect(-.56*l,low,.056+l*1.12,-height*.147)
       }
       c.restore()
     }
     tag(c,String(j+1),cx,y-height*.83,clip(S*.047*z,11,S*.072),j===n?gold:cream)
     c.restore()
   }
   return {
    update(dt){
     if(started){
       rowSide=dir()||(held?(touchX<.5?-1:1):0)
       const dx=.552*rowSide+current()
       v+=(dx-v)*(1-exp(-5.95*dt));x=clip(x+v*dt,.064,.936)
       if(x===.064||x===.936)v=0
       tilt=mix(tilt,v*.58,1-exp(-dt*9))
       if((ripple-=dt)<0){
         ripple=.075
         spray(x,.723,.4,7)
         if(rowSide&&frac(T*1.51)<.17){api.sound('step');splash(x+(rowSide*.146)*S/W,.736,.45)}
       }
       const g=gates[n]
       if(g&&T>=g.at){
         const diff=abs(x-g.x)
         g.pts=diff<=.103?10:diff<=.155?6:0;score+=g.pts;n++
         next+=+(g.pts===10);api.sound(g.pts?'tick':'miss')
         toast(g.pts===10?'CLEAR  +10':g.pts?'CLIPPED  +6':'DUNKED',x,.571,g.pts?ice:hot)
         if(g.pts<10)splash(x,.708,1.3)
         if(n===10)end(next+' clean gates. Both teaspoons are off to the silverware cabinet.')
       }
     }
     show('Gate',min(10,n+1)+' / 10','Points',score+' / 100',started?'Hold left or right to steer · Release to coast':'Hold a side to steer · Or use the arrow keys')
    },
    draw(c){
     shine(c)
     for(let k=0;k<73;k++){
       const f=frac(k*.763+T*.344),d=f*f*.72
       const p=frac(k*.641)-.5
       line(c,[(.5+p*(d+.046)*3)*W,(.316+d)*H,(.5+p*(d*1.1+.043)*3)*W,(.316+d*1.11)*H],'rgba(246,255,255,'+d*.62+')',S*.005*d)
     }
     for(let j=gates.length-1;j>=n;j--)drawGate(c,gates[j],j)
     const size=min(.318*S,.292*W),cx=x*W,cy=.719*H+.008*S*cos(now*5)
     c.save();c.translate(cx,cy);c.rotate(tilt);c.scale(size,size)
     for(let side of [-1,1]){
       const s=side
       line(c,[.29*s,-.09,.47*s,.011,1.1*s,1.31,.87*s,1.31],null,0,tint(c,0,0,0,1.31,'#efffffca','#e5feff08'))
       for(let k=0;k<52;k++){
         const q=frac(.734*k+T*.89)
         dot(c,s*(.41+.67*q+.088*sin(4*k)),q*q*1.45,.021,.008,'rgba(248,255,254,'+(.85-.81*q)+')')
       }
     }
     c.restore()
     if(n>0)drawGate(c,gates[n-1],n-1)
     art.shadow(c,cx,cy,size*.53,size*.119,.54)
     c.save();c.translate(cx,cy);c.rotate(tilt)
     art.pasty(c,0,-.143*size,size)
     dot(c,0,-.244*size,size*.305,size*.09,'#5f280e','#ffd45b',size*.033)
     const stroke=sin(T*TAU*1.51)
     for(let s of [-1,1]){
       const oar=s===rowSide?stroke:stroke*.18
       c.save();c.scale(s,1)
       art.cut(c,'teaspoon',size*.415,-size*(.198-oar*.118),size*.793,.145+oar*.56)
       c.restore()
     }
     const y=-size*.313
     dot(c,0,y,.123*size,.141*size,'#eb7028',night,.014*size)
     arc(c,0,y,.117*size,PI,TAU,'#ffd642',.044*size)
     line(c,[-size*.106,y,size*.106,y],cream,.022*size)
     c.restore()
     if(!started||n<10)tag(c,'CURRENT   '+(current()>0?'RIGHT':'LEFT'),.5*W,.224*H,U*.78,cream)
    }
   }
 }

 // Stroke-and-recovery racing against the other boat. Each catch and finish
 // contribute separately, with kinetic energy carried between strokes.
 function rowing(){
   let i=0,u=0,progress=0,velocity=0,catchPts=-1,releasePts=-1,release=0,phase='idle',clean=0,word='',crew=0
   const duration=()=>[2.13,2,1.94,2.13,1.97,1.85,1.95,1.88,1.80,1.71][i]
   function up(){
     if(phase!=='pull')return
     const gap=abs(u-.691)
     releasePts=gap<.101?5:gap<.177?3:0
     phase='recover';release=u
     const sum=releasePts+catchPts;score+=sum;clean+=+(sum===10)
     velocity+=sum*.077
     word=sum===10?'MAGNIFICENT!':sum>=6?'GOOD PULL':sum>=3?'KEEP TOGETHER':'SOMEONE ROW!'
     toast('+'+sum,.51,.446,sum>=6?ice:hot,.54);api.sound(sum>=6?'hit':'miss')
     spray(.36,.722,sum*.05+.33,22,cream,-.24)
   }
   function down(){
     if(phase==='idle'){phase='catch';u=0;return}
     if(phase!=='catch')return
     const d=abs(.245-u)
     catchPts=d<.086?5:d<.154?3:0
     phase='pull';api.sound('step')
   }
   function reset(){phase='catch';u=0;catchPts=releasePts=-1;word='';release=0}
   function boat(c,x,y,w,swing,me){
     const h=w*ratio('rowboat',.329),roll=sin(now*4+(me?0:2))*.012
     reflected(c,art.images.rowboat,x,y,w,h,y)
     art.shadow(c,x,y,w*.546,w*.043,.43)
     streaks(c,me?progress*.6:T*.113,x,y,w,.041)
     c.save();c.translate(x,y);c.rotate(roll)
     c.save();c.beginPath();c.rect(-w,-h*1.5,2*w,h*1.53);c.clip()
     art.cut(c,'rowboat',0,-h*.388,w)
     c.restore()
     // Eight matched sculls pivot at the rowlocks.
     for(let k=0;k<8;k++){
       const xx=(.381-.095*k)*w,q=swing+sin(k*2.67)*.009
       const rr=xx+(.5-q)*.221*w,yy=.046*w+.017*w*sin(q*PI)
       line(c,[xx,-w*.18,rr,yy],'#422613',w*.011)
       line(c,[xx,-w*.18,rr,yy],'#fbd796',w*.004)
       dot(c,xx,-.18*w,.008*w,.008*w,'#812f16',gold,w*.002)

       line(c,[mix(xx,rr,.84),mix(-w*.18,yy,.84),rr,yy],me?gold:hot,w*.016)
       if(swing>.28)dot(c,rr,yy,.021*w,.007*w,'#e7ffffb5')
     }
     if(me){
       const s=w*.209,px=-w*.509,py=-h*.558
       art.pasty(c,px,py,s,-.03)
       eyes(c,px,py,s)
       line(c,[px+.03*s,py+.115*s,px+.51*s,py+.01*s,px+.51*s,py+.236*s,px+.03*s,py+.145*s],night,.017*s,hot)
       dot(c,px+.52*s,py+.119*s,.045*s,.142*s,night,cream,s*.022)
     }
     c.restore()
   }
   return {down,up,cancel(){if(phase==='pull')reset()},
    update(dt){
     if(started){
       u=clip(u+dt/duration())
       velocity*=exp(-dt*1.87);progress+=velocity*dt
       if(u>=.54&&phase==='catch'){catchPts=0;phase='pull';up()}
       if(u>=.969&&phase==='pull')up()
       if(u>=1){
         if(i===9){end(clean+' perfect strokes. '+(score>70?'Devon demand a recount of the oars.':score===70?'Dead heat! Share the butter.':'Devon finish first. The cox has eaten his megaphone.'));return}
         i++;reset()
       }
     }
     api.gauge()
     const ideal=phase==='catch'?clip((u-.19)/.48):phase==='pull'?clip((u-.19)/.48):phase==='recover'?1-clip((u-release)/max(.18,1-release)):0
     crew=mix(crew,ideal,1-exp(-dt*13))
     show('Stroke',i+1+' / 10','Points',score+' / 100',phase==='idle'?'Tap to start · Then hold on blue and release on green':phase==='catch'?'Catch! Hold in the blue zone':phase==='pull'?'Pull together · Release in green':'Recover · Watch for the next catch')
    },
    draw(c){
     shine(c,.083*T+.39*progress)
     const w=min(.695*W,H*.203/ratio('rowboat',.329),.893*S)
     const lead=clip((score-(i+ +(phase==='recover'))*7)*.0056,-.177,.177)
     const yd=.458*H,yp=.673*H
     const offset=.5+.295*lead
     boat(c,W*(.5-.815*lead),yd,w*.761,sin(now*3.41)*.464+.5,false)
     boat(c,W*offset,yp,w,crew,true)
     tag(c,'DEVON',.84*W,H*.498,U*.711)
     tag(c,'KERNOW',.164*W,H*.726,U*.79,gold)
     const y=H*.791,a=W*.131,b=W*.738
     line(c,[a,y,a+b,y],night,S*.047);line(c,[a,y,a+b,y],'#586e88',S*.027)
     line(c,[a+.16*b,y,a+.33*b,y],'#5bbdfd',S*.027)
     line(c,[a+.59*b,y,a+.79*b,y],ice,S*.027)
     line(c,[a+u*b,y-S*.024,a+u*b,y+S*.024],cream,S*.009)
     const text=phase==='idle'?'READY, BOYS?':phase==='recover'?word:phase==='pull'?u>.586?'RELEASE!':'PULL!':'CATCH!'
     tag(c,text,.5*W,.222*H,U*.91,phase==='pull'&&u>.586?ice:phase==='catch'?'#aadfff':gold)
    }
   }
 }

 // The sail fills and spills with a short lag. Airspeed and the height
 // of the board determine where it meets each moving gate.
 function windsurf(){
   const gates=[.554,.416,.593,.671,.468,.546,.389,.576,.683,.547,.441,.652].map((y,i)=>({at:2.48+i*1.82-i*i*.016,y}))
   let y=.698,vy=0,sail=0,n=0,grabs=0,clear=0,stun=0,lastSplash=0
   function crossing(g){return .24+.329*(g.at-T)}
   return {
    update(dt){
     if(started){
       sail+=(+(held&&stun<=0)-sail)*(1-exp(-dt*8.7))
       stun=max(0,stun-dt)
       vy+=dt*(1.6-3.22*sail-vy*3.64+.167*sin(T*2.8))
       y+=dt*vy
       if(y>.71||y<.335){y=clip(y,.335,.71);vy=0}
       if(y>.692&&(lastSplash-=dt)<=0){lastSplash=.065;spray(.174,.715,.52,9,cream,-.35)}
       const g=gates[n]
       if(g&&T>=g.at){
         const dist=abs(y-g.y),grip=(y-g.y)*(g.y<.53?1:-1)>.146
         const pts=dist<=.063?10:dist<=.106?5:0
         clear+=+(pts===10);score+=pts;grabs+=+grip;g.passed=true
         toast(pts?'+'+pts:grip?'NIPPED!':'MISSED',.25,y-.086,pts?ice:hot)
         api.sound(pts?'tick':'miss')
         if(grip){stun=.33;vy=.2;spray(.236,y-.03,.8,23,'#ffc247');api.sound('gull')}
         if(++n===gates.length)end(clear+' clean rings. '+(grabs?grabs+' beak marks in the sail.':'The sail is fit for baking.'))
       }
     }
     show('Ring',min(n+1,12)+' / 12','Points',score+' / 120',started?stun?'Gull attack!':held?'Release to drop':'Hold to climb':'Hold to rise · Fly the board through each ring')
    },
    draw(c){
     shine(c,T*.196)
     const size=min(.246*W,.261*S),X=.24*W,Y=y*H
     for(let j=0;j<39;j++){
       const d=frac(j*.427-.66*T),yy=(.11+.619*frac(j*.867))*H
       line(c,[d*W,yy,d*W+S*.071,yy-.01*S*vy],'#fff3',S*.0024)
     }
     for(const g of gates){
       const ax=crossing(g)
       if(ax<-.19||ax>1.16)continue
       const x=ax*W,yy=g.y*H,r=min(H*.079,W*.124)
       c.save();if(g.passed)c.globalAlpha=.44
       goldHoop(c,x,yy,r,!g.passed&&abs(g.y-y)<.063)
       const dir=g.y<.53?1:-1
       art.gull(c,x,yy+dir*H*.169+.018*S*cos(now*5),min(.219*S,.234*W),dir*.134,sin(now*6))
       c.restore()
     }
     art.shadow(c,X,.724*H,size*.57,size*.071,.44-.38*(.71-y))
     if(y>=.672)streaks(c,T*.72,X,.72*H,size,.093)
     c.save();c.translate(X,Y);c.rotate(vy*.274-.045)
     const h=min(.188*H,.441*S),w=min(h/ratio('windsail',1.47),.825*size)
     const sh=w*ratio('windsail',1.47)
     c.save();c.translate(size*.031,-size*.115);c.rotate(-.25+.313*sail+.034*cos(now*4))
     art.cut(c,'windsail',0,-sh*.5,w)
     c.restore()
     art.pasty(c,0,0,size,-.085)
     line(c,[-.45*size,.18*size,.321*size,.159*size,.511*size,.041*size],night,.043*size)
     line(c,[-.45*size,.17*size,.321*size,.149*size,.511*size,.031*size],gold,.019*size)
     c.restore()
     line(c,[X+.44*size,Y,X+.534*size,Y],cream,S*.0048)
    }
   }
 }
}
