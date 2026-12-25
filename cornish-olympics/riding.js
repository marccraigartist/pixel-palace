// Cycling and equestrian events. Track positions use seconds or metres.
// The camera, railings and foreground all follow the athlete at different speeds.
export const ridingEvents=[
 {id:'tour',name:'Tour de Pasty',cat:'Cycling',unit:'s',goals:[21.5,24,29],steps:[
 'Hold the screen or Space to pedal. Release to freewheel and recover your energy.',
 'Attack the climbs. On a descent, gravity and two very heavy pastry wheels do the work.',
 'Race 400 metres over four hills. Watch your energy. An empty tank means an enforced tea break.']},
 {id:'bmx',name:'BMX Freestyle',cat:'Cycling',unit:'pts',goals:[95,70,40],steps:[
 'Hold the screen or Space on the approach. Keep holding in the air to backflip over the building site.',
 'Release in a green sector to lock the bike upright. One flip earns 12 points. Two earn 20.',
 'Six ramps, six lunches for Redruth. A bad landing delivers the filling separately.']},
 {id:'pursuit',name:'Track Pursuit',cat:'Cycling',unit:'m',decimals:0,goals:[445,330,230],steps:[
 'Tap the left and right sides alternately or use the left and right arrow keys.',
 'Match each highlighted pedal. Aim for three strokes per second. Riding in rhythm builds speed.',
 'Survive 20 seconds on the track. A hot pasty grows every lap. Get caught and the race is over.']},
 {id:'dressage',name:'Pasty Dressage',cat:'Equestrian',unit:'pts',goals:[103,80,50],steps:[
 'Tap to introduce Sir Loin of Truro. Match each call by tapping the left, middle or right third.',
 'Use Left for Bow, Space for Leap and Right for Rear. Follow the gold cue before the bar runs out.',
 'Twelve figures. React quickly for ten points, or take six for a leisurely response. The crowd supplies the roses.']},
 {id:'show',name:'Show Jumping',cat:'Equestrian',unit:'pts',goals:[70,50,30],steps:[
 'Hold the screen or Space to draw the reins and keep your horse away from each edible fence.',
 'Hold for at least a quarter second, then release in the green zone to jump. A perfect release earns ten points.',
 'Eight fences. Pull late or hold on too long and the horse stops for lunch.']},
 {id:'eventing',name:'Three-Day Eventing',cat:'Equestrian',unit:'pts',goals:[120,90,60],steps:[
 'Tap a lane to steer. On a keyboard choose the top, middle or bottom with Left, Space or Right.',
 'Follow the golden pasties. Sir Loin jumps a gate automatically if you line him up with the pastry above it.',
 'Five checkpoints a day. Earn ten points for each pasty. Avoid the tourists. They’ve stopped for a photo.']}
]
const {PI,cos,sin,min,max,floor,abs,round,exp}=Math,TAU=2*PI,clip=(x,l=0,r=1)=>max(l,min(r,x)),frac=x=>x-floor(x),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clip(t),t*t*(3-2*t))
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

export function createRiding(event,api,art){
 let W=960,H=610,S=610,U=22,now=0,T=0,started=false,finished=false,completed=false,score=0,finalText='',endTime=0,held=false
 const keys=new Set()
 let particles=[],toasts=[]
 const show=(a,b,d,e,hint)=>api.hud(a,String(b),d,String(e),finished?'Results coming in…':hint)
 const end=(text,delay=1.08)=>{
   if(finished)return
   finished=true;finalText=text;endTime=now+delay;api.gauge()
   api.sound((event.unit==='s'?score<=event.goals[2]:score>=event.goals[2])?'cheer':'hit')
 }
 function burst(x,y,scale=1,rose=false,drift=-.13,count=24){
   for(let i=0;i<count;i++){
    const a=PI*(.092+.816*Math.random()),v=(.09+.48*Math.random())*scale
    particles.push({x,y,dx:v*cos(a)+drift,dy:-v*sin(a),r:(.003+.006*Math.random())*(rose?6:1),age:0,life:(.26+.48*Math.random())*(rose?2.5:1),col:['#ffdba1','#ffa831','#dc9654','#ffefc1'][i%4],rose})
   }
   if(particles.length>210)particles.splice(0,particles.length-210)
 }
 function toast(str,x=.5,y=.3,col=gold,dur=.68){toasts.push({str,x,y,col,age:0,dur})}
 const scene=({tour,bmx,pursuit,dressage,show:showJump,eventing})[event.id]()
 function down(x,y,code=''){
   if(finished)return
   const first=!started
   if(first){started=true;api.sound('start')}
   held=true;scene.down?.(x,y,code,first)
 }
 function move(){}
 function up(){if(!finished&&held)scene.up?.();held=false}
 function key(code,on){
   if(code==='Enter')code='Space'
   if(code==='KeyA')code='ArrowLeft';if(code==='KeyD')code='ArrowRight'
   if(on&&!keys.has(code)){
     keys.add(code)
     if(code==='Space'||(['dressage','pursuit','eventing'].includes(event.id)&&code.startsWith('Arrow')))down(code==='ArrowLeft'?.16:code==='ArrowRight'?.84:.5,.5,code)
   }else if(!on){
     keys.delete(code)
     if(code==='Space'||code.startsWith('Arrow'))up()
   }
 }
 function cancel(){keys.clear();held=false;scene.cancel?.()}
 function update(dt){
   now+=dt
   for(const p of particles){p.age+=dt;p.x+=p.dx*dt*S/W;p.y+=p.dy*dt*S/H;p.dy+=dt*(p.rose?.72:1.24)}
   for(const p of toasts)p.age+=dt
   particles=particles.filter(p=>p.age<p.life);toasts=toasts.filter(p=>p.age<p.dur)
   if(finished){if(!completed&&now>=endTime){completed=true;api.finish(score,finalText)}return}
   if(started)T+=dt
   scene.update(dt)
   if(started && ['dressage','show','eventing'].includes(event.id)){
     const stride=event.id==='dressage'?1.06:event.id==='show'?.76:.63
     const foot=now/stride
     for(const beat of [.08,.28,.44,.56])if(floor(foot-beat)!==floor(foot-dt/stride-beat))api.sound('hoof')
   }
 }
 function draw(c,w,h){
   W=w;H=h;S=min(W,H);U=max(14,.039*S)
   c.save();c.lineJoin='round';c.lineCap='round'
   scene.draw(c)
   c.save()
   for(const p of particles){
     c.globalAlpha=clip(3.6*(p.life-p.age))
     if(p.rose)art.cut(c,'rose',p.x*W,p.y*H,p.r*S,p.age*6+p.r*233)
     else dot(c,p.x*W,p.y*H,p.r*S,p.r*1.32*S,p.col)
   }
   c.restore()
   for(const q of toasts){
     const a=q.age/q.dur
     c.save();c.globalAlpha=clip((1-a)*4);tag(c,q.str,clip(q.x,.16,.84)*W,(q.y-smooth(a)*.054)*H,U*.91,q.col);c.restore()
   }
   c.restore()
 }
 return {update,draw,down,move,up,key,cancel}

 function world(c,k,offset,zoom=1,vertical=0){
   const im=art.images[k],h=H*zoom,w=h*im.naturalWidth/im.naturalHeight
   const shift=offset*S+(w-W)*.5
   for(let i=floor(shift/w);i<=(shift+W)/w;i++){
     c.save();c.translate(i*w-shift+((i%2)?w:0),(H-h)*.54+vertical);if(i%2)c.scale(-1,1)
     c.drawImage(im,0,0,w+1,h);c.restore()
   }
 }
 function steam(c,x,y,w){
   c.save()
   for(let i=0;i<18;i++){
     const a=frac(now*.67+i*.718),xx=x+w*(.45*sin(i*3.24)+.05*sin(a*8+i)-.13*a),yy=y-a*w*.68,r=w*(.039+.185*a)
     const g=c.createRadialGradient(xx,yy,.01,xx,yy,r)
     g.addColorStop(0,'#fff');g.addColorStop(1,'#fffffc00')
     c.globalAlpha=sin(PI*a)*.38;dot(c,xx,yy,r,r,g)
   }
   c.restore()
 }
 function road(c,offset,y,check=false){
   const gap=.64*S
   for(let i=floor(offset)-1;i<offset+W/gap+1;i++){
     let x=(i-offset)*gap
     line(c,[x,y,x+.55*gap,y,x+.50*gap,y+.011*S,x-.05*gap,y+.011*S],null,0,'#fffdf6be')
   }
   if(check){
     for(let i=0;i<26;i++)for(let j=0;j<2;j++){
       c.fillStyle=(i+j)%2?'#0b1424':'#fff';c.fillRect(check+S*(j*.023-i*.009),H*.64+S*i*.016,.024*S,.017*S)
     }
   }
 }
 function speed(c,p,strength){
   c.save();c.globalAlpha=clip(strength)*.36
   for(let j=0;j<55;j++){
     const x=W*frac(j*.37-p*(.4+frac(j*.71))),y=(.38+frac(j*.46)*.56)*H
     line(c,[x,y,x+S*.165,y],tint(c,x,y,x+S*.16,y,'#fff0','#fffc'),S*.0026)
   }
   c.restore()
 }
 function horse(c,name,x,ground,w,lift,theta,phase,run=true){
   const h=art.height(name,w),prince=name==='prince'
   const stride=run?phase:now*TAU/1.06
   const step=run?1:started?.49:.12
   const bounce=(run?.022:.012)*step*abs(sin(stride))
   art.shadow(c,x-.022*w,ground,.53*w,.042*w,.47-.31*clip(lift/w*2))
   const y=ground-lift-h*.493-bounce*w
   c.save();c.translate(x,y);c.rotate(theta+(run?.014*cos(phase):0))
   // The hocks and knees pivot below the saddle. Opposite diagonals land together.
   if(prince){
     c.scale(w/500,h/354)
     c.translate(-250,-177)
     const image=art.images[name]
     function piece(poly){
       c.save();c.beginPath()
       for(let i=0;i<poly.length;i+=2)c.lineTo(poly[i],poly[i+1])
       c.closePath();c.clip();c.drawImage(image,0,0,500,354);c.restore()
     }
     const legs=[
       [118,238,87,282,1,[37,228,140,234,121,355,26,355,35,303,63,260]],
       [159,242,156,285,-1,[140,240,227,250,230,355,121,355]],
       [333,247,307,293,-1,[254,252,349,242,344,355,247,355]],
       [370,236,407,280,1,[349,232,454,222,485,355,344,355]]
     ]
     for(const [hx,hy,kx,ky,side,poly] of legs){
       const swing=sin(stride)*side,fold=max(0,side*cos(stride))
       c.save();c.translate(hx,hy);c.rotate(step*(swing*.32+fold*.15));c.translate(-hx,-hy)
       c.save();c.beginPath();c.rect(0,0,500,ky+5);c.clip();piece(poly);c.restore()
       c.translate(kx,ky);c.rotate(step*fold*(hx>250?.79:-.57));c.translate(-kx,-ky)
       c.beginPath();c.rect(0,ky-6,500,370-ky);c.clip();piece(poly);c.restore()
     }
     piece([0,0,500,0,500,238,388,239,347,246,305,259,211,262,150,246,99,242,85,234,61,289,0,317])
   }else if(name==='bay'){
     c.scale(w/500,h/308);c.translate(-250,-154)
     for(const side of [-1,1,0]){
       c.save()
       const fold=.5-.5*cos(phase)
       if(side){
         const hip=side<0?120:355
         c.translate(hip,204);c.rotate(side*fold*.65);c.translate(-hip,-204)
       }
       c.beginPath()
       if(side===-1){c.moveTo(0,244);c.lineTo(108,199);c.lineTo(192,199);c.lineTo(190,320);c.lineTo(0,320)}
       else if(side===1)c.rect(325,193,190,125)
       else{c.moveTo(0,0);c.lineTo(500,0);c.lineTo(500,180);c.lineTo(375,185);c.lineTo(373,215);c.lineTo(115,219);c.lineTo(0,232)}
       c.clip();c.drawImage(art.images.bay,0,0,500,308);c.restore()
     }
   }else art.cut(c,name,0,0,w)
   c.restore()
   if(name==='prince')steam(c,x-w*.24,y-w*.042,w*.29)
 }
 function dust(c,x,y,s,t){
   c.save()
   for(let i=0;i<27;i++){
     let d=frac(i*.64+t*1.9),r=(.003+.024*d)*s
     c.globalAlpha=(1-d)*.43;dot(c,x-d*s*(.15+.35*frac(i*.418)),y-.102*s*sin(d*PI)*frac(i*.73),r,r*.72,'#fff2c4')
   }
   c.restore()
 }
 function cycle(c,k,x,y,w,a,phase,spin){
   const h=art.height(k,w)
   c.save();c.translate(x,y);c.rotate(a)
   art.cut(c,k,0,0,w)
   if(k==='pursuitbike'){
     // Spin the carbon rims behind the stationary forks and rear stays.
     for(const j of [-1,1]){
       const X=.299*w*j,Y=.234*h,R=.191*w
       c.save();c.beginPath();c.arc(X,Y,R,0,TAU);c.arc(X,Y,.022*w,0,TAU,true);c.clip()
       c.beginPath();c.moveTo(X,Y)
       const from=j<0?.48:4.46,to=j<0?5.17:10.41
       c.arc(X,Y,R*1.15,from,to);c.closePath();c.clip()
       c.translate(X,Y);c.rotate(phase);c.translate(-X,-Y)
       const gradient=c.createLinearGradient(X-R,Y-R,X+R,Y+R)
       gradient.addColorStop(0,'#11141a');gradient.addColorStop(.42,'#34353b');gradient.addColorStop(.51,'#56575b');gradient.addColorStop(.64,'#292a30');gradient.addColorStop(1,'#16161b')
       c.fillStyle=gradient;c.fillRect(X-R,Y-R,R*2,R*2)
       c.beginPath();c.arc(X,Y,R*.94,0,.29);c.strokeStyle='#fff5c2';c.lineWidth=.007*w;c.stroke()
       c.restore()
     }
   }else if(k==='baker'){
     for(const j of [-1,1]){
       const X=j*.29*w,Y=.305*h,R=.18*w
       for(let i=0;i<8;i++){
         const d=phase+i*PI/4
         if(sin(d)>.32)continue
         dot(c,X+R*cos(d),Y+R*sin(d),.006*w,.006*w,i===0?cream:'#fbda7588')
       }
     }
   }
   if(spin)for(let i=0;i<6;i++){
     const z=phase-i*.21
     dot(c,w*(.4*cos(z)-.1),.33*w*sin(z),.004*w,.004*w,'#fed897')
   }
   c.restore()
 }

 function tour(){
   let v=6,d=0,energy=1,tea=0,breaks=0,climb=true,slope=0,phase=0,last=0
   return {
    update(dt){
      if(started){
        slope=sin(d*TAU/100)
        if(climb!==(slope>=0)){climb=!climb;api.sound('tick');toast(climb?'UPHILL':'FREEWHEEL',.5,.33,climb?gold:ice)}
        tea=max(0,tea-dt)
        const pedal=held&&!tea
        energy=clip(energy+dt*(pedal?-.266:tea?.29:.34))
        if(!energy&&pedal){tea=1.85;breaks++;api.sound('miss');toast('TEA BREAK',.5,.27,hot)}
        const desired=tea?9:climb?(pedal?21:7)-4*slope:(pedal?22:19)-7*slope
        v+=(desired-v)*(1-exp(-dt*1.77));d+=v*dt;phase+=v*dt*1.35
        if(pedal&&(last-=dt)<0){last=.38;api.sound('chain')}
        if(d>=400){score=T;end(breaks?breaks+' tea breaks. Your tyres are delicious.':'No tea breaks. The tyres have gone wonderfully crisp.')}
      }
      show('Distance',min(400,floor(d))+' m','Time',T.toFixed(2)+' s',!started?'Hold to pedal · Release downhill':tea?'Tea break · Rest those legs':climb?'Climb · Hold to pedal':'Descent · Release to recover')
    },
    draw(c){
      const x=W*(.4+.05*sin(d*TAU/100)),y=H*.776,w=min(.62*W,.552*S),h=art.height('baker',w)
      c.save();c.translate(x,y);c.rotate(-.061*slope);c.translate(-x,-y)
      world(c,'harbour',d*.019,1.19,-.04*H)
      road(c,d*.061,.824*H,d>364?x+(400-d)*S*.055:false)
      speed(c,d*.029,(v-12)/16)
      art.shadow(c,x,y,.61*w,.073*w,.54)
      if(started)dust(c,x-.43*w,y,w,T)
      cycle(c,'baker',x,y-h*.498-abs(sin(phase*.65))*.013*w,w,.016*cos(phase*.65),phase)
      c.restore()
      art.gull(c,W*frac(.83-now*.075),H*.26+S*.058*cos(now*1.7),.183*S,.05,sin(now*7))
      const ww=min(W*.45,S*.55),L=.5*(W-ww),Y=.196*H
      c.fillStyle=night;c.beginPath();c.roundRect(L-6,Y-5,ww+12,.032*S+10,7);c.fill()
      c.fillStyle=energy>.3?ice:hot;c.fillRect(L,Y,ww*energy,.032*S)
      tag(c,round(v*3.6)+' KM/H   ·   POWER '+round(energy*100)+'%',W*.5,Y+S*.074,U*.72)
      const pts=[]
      for(let j=0;j<=64;j++)pts.push(W*(.28+.44*j/64),H*.828+S*.018*cos(8*PI*j/64))
      line(c,pts,night,S*.015);line(c,pts,cream,S*.005)
      dot(c,W*(.28+.44*d/400),H*.828+S*.018*cos(d*TAU/100),.013*S,.013*S,gold,night,1.5)
    }
   }
 }
 function bmx(){
   let n=0,clock=0,spin=0,locked=false,done=0,bad=0
   const air=()=>clip((clock-.96)/1.71)
   const upright=()=>abs(spin-round(spin))<.132&&spin>.85
   return {
    up(){if(clock>.96&&spin>.02){locked=true;if(upright())spin=round(spin)}},
    update(dt){
      if(started){
        bad=max(0,bad-dt);clock+=dt
        if(clock>=.96&&held&&!locked)spin=min(2.31,spin+dt*1.386)
        if(clock>=2.67){
          let pts=upright()?round(spin)*8+4:0
          if(pts)done++;else bad=.42
          api.sound(pts?'hit':'miss');score+=pts
          burst(.39,.71,pts?.53:1.2)
          toast(!pts?'MASHED LUNCH':pts===20?'DOUBLE! +20':'BACKFLIP +12',.5,.32,pts?ice:hot,.91)
          n++;clock-=2.67;spin=0;locked=false
          if(n===6)end(done+' of six lunches delivered intact. '+(done===6?'The builders applaud.':'The rest are now a pie.'))
        }
      }
      show('Ramp',min(6,n+1)+' / 6','Points',score,!started?'Hold to launch · Release on green':clock<.96?'Hold for the next ramp':locked?'Landing…':upright()?'Release now!':spin>2.08?'Brace for lunch':'Keep holding to flip')
    },
    draw(c){
      const u=air(),x=.39*W,y=.767*H,w=min(.425*W,.378*S),h=art.height('trick',w)
      const r=clip((clock-.46)/.50),f=clip(clock/.44)
      const lift=.093*S*(smooth(r)+1-smooth(f))+.278*H*4*u*(1-u)
      world(c,'harbour',T*.224,1.11+.087*sin(u*PI),0)
      const velocity=max(.47*W,.58*S)
      road(c,T*velocity/(.64*S),.809*H)
      for(let i=-1;i<2;i++){
        let ax=x+velocity*(i*2.67+.96-clock)
        for(let sign of [-1,1]){
          const X=ax+(sign===1?1.71*velocity:0),Y=y-.093*S,b=X+sign*velocity*.5
          line(c,[X,Y,b,y,X,y],night,.004*S,tint(c,X,Y,X,y,'#ffcc30','#b95b0e'))
          for(let j=1;j<8;j++)line(c,[mix(X,b,j/8),mix(Y,y,j/8),mix(X,b,(j-1)/8),y],night,S*.009)
          line(c,[X,Y,b,y],cream,S*.009)
        }
        for(let j=0;j<3;j++){
          const xx=ax+velocity*(.54+j*.32)
          art.shadow(c,xx,y,S*.132,S*.021,.28)
          art.pasty(c,xx,y-S*.059,.201*S,.08*sin(j*4))
        }
      }
      art.shadow(c,x,y,.62*w,.067*w,.46-lift/H)
      cycle(c,'trick',x,y-h*.5-lift,w,-TAU*spin-bad*.94-(!u?.082*sin(r*PI):0),T*6,true)
      const xx=.786*W,yy=.316*H,R=.118*S
      dot(c,xx,yy,R,R,'#061826d9','#fcfeff99',.004*S)
      c.beginPath();c.arc(xx,yy,R*.84,-PI*.764,-PI*.236);c.strokeStyle=ice;c.lineWidth=S*.019;c.stroke()
      const a=spin*TAU-PI/2
      dot(c,xx+cos(a)*R*.83,yy+sin(a)*R*.83,S*.015,S*.015,cream,night,1.5)
      tag(c,spin.toFixed(1)+'×',xx,yy,U*.85,upright()?ice:gold)
    }
   }
 }

 function pursuit(){
   let d=0,v=16,gap=30,next=0,note=0,beat=1/3,chain=0,lap=1,last=-1,chased=false
   const side=()=>note%2?1:-1
   return {
    down(x,y,code,first){
       if(T-last<.12)return
       last=T
       const s=x<.5?-1:1
       if(first&&s===1)note=1
       if(abs(T-next)>.172||s!==side()){
         v=max(10,v-1);chain=0;api.sound('miss');return
       }
       chain++;api.sound(chain%5?'step':'tick')
       v=min(28,v+2.6+.11*min(10,chain));note++;next+=beat
       if(!(chain%8))toast(chain+' IN TIME',.53,.34,ice)
    },
    update(dt){
       if(started){
         if(T>next+.172){next+=beat;chain=0;note++}
         v=max(8,v-dt*(v-5)*.45)
         gap=min(42,gap+(v-18-.77*(lap-1))*dt)
         d+=dt*v;score=floor(d)
         if(d>=lap*100){lap++;api.sound('gull');toast('LAP '+lap+' · IT GREW!',.5,.255,hot)}
         if(gap<=0||T>=20){
           chased=gap<=0
           if(chased){burst(.56,.6,1.58,false,.04,90);api.sound('miss')}
           end(chased?'Caught on lap '+lap+'. The pastry wins by a nose.':'You escaped. A marshal is still trying to stop the pasty.')
         }
       }
       show('Distance',score+' m','Time',max(0,20-T).toFixed(1)+' s',!started?'Tap left, then right · Follow the pedals':chased?'Lunch has caught up':'Tap the lit side · Stay ahead of lunch')
    },
    draw(c){
       const y=H*.748,w=min(.47*W,.493*S),x=W*.694,r=(.191+.04*lap+.05*(1-gap/42))*S
       world(c,'velo',d*.019,1.06+.035*sin(d*.04))
       speed(c,d*.023,(v-12)*.07)
       const roll=d*.37,R=cos(roll),proj=.49*R+(R>=0?abs(sin(roll)):1)
       const X=x-w*.42-r*.67-W*.249*gap/42
       const mid=y-r*proj
       art.shadow(c,X,y,r*1.12,r*.143,.45)
       steam(c,X-r*.09,mid-r*.23,r*1.25)
       art.shadow(c,x,y,w*.59,w*.067,.4)
       cycle(c,'pursuitbike',x,y-art.height('pursuitbike',w)*.49-abs(sin(T*PI/beat))*w*.014,w,.021*sin(T*PI/beat),d*1.74)
       art.pasty(c,X,mid,2*r,roll)
       dust(c,X,y,r*1.7,T)
       const yy=.811*H
       for(let i of [-1,1]){
         let cx=W*(.5+.188*i),active=i===side(),pct=clip(1-(next-T)/beat)
         let on=active&&(next-T)<.172
         tag(c,i<0?'LEFT':'RIGHT',cx,yy,U,on?night:cream,on?ice:night)
         if(active)line(c,[cx-.063*S,yy+.037*S,cx-.063*S+S*.126*pct,yy+.037*S],ice,.008*S)
       }
       tag(c,'LAP '+lap+'   ·   '+max(0,round(gap))+' M CLEAR',.5*W,.20*H,U*.9,gap<12?hot:ice)
    }
   }
 }

 // A brass-trimmed arena fence. Flowers occupy the near edge of the course.
 function rail(c,offset,y,high,flowers=false){
   const bw=high*.21,gap=high*3.3
   const beam=tint(c,0,y-high,0,y-high*.7,'#ffe491',cream,'#a78450')
   c.fillStyle=beam;c.fillRect(0,y-high,W,high*.26)
   c.fillStyle='#64351273';c.fillRect(0,y-.74*high,W,high*.063)
   for(let i=floor(offset)-1;i<=offset+W/gap+1;i++){
     const x=(i-offset)*gap
     art.shadow(c,x,y,high*.81,high*.21,.26)
     c.fillStyle=tint(c,x-bw,0,x+bw,0,'#7d673e','#eadfc3',cream,'#766446')
     c.fillRect(x-bw,y-1.24*high,bw*2,high*1.24)
     dot(c,x,y-high*1.25,bw,bw,tint(c,x-bw,0,x+bw,0,'#8e4114','#ffdb7a','#a7631f'))
     if(flowers){
       for(let j=0;j<5;j++)dot(c,x+.258*(j-2)*high,y-high*(.4+.1*cos(41*j)),high*.248,high*.26,j%2?'#436011':'#304525')
       for(let j=-1;j<=1;j++)art.cut(c,'rose',x+j*.34*high,y-high*(.57+.15*cos(j*2+i)),high*.57,j*.5)
     }
   }
 }
 function dressage(){
   const moves=['BOW','LEAP','REAR']
   const figures=['THE ROYAL CRIMP','THE FLYING SWEDE','THE TRURO SALUTE','THE DOUBLE DUNK','THE GRAVY FOUNTAIN','THE CORNISH CURTSY','THE FALMOUTH FLING','THE DAINTY DIP','THE STEAK SALUTE','THE MINERS’ BOW','THE GREAT UNFOLDING','THE PASTRY MOONSHOT']
   let order=[0,1,2,0,2,0,1,0,2,0,2,1]
   for(let j=3;j<10;j++){let k=j+floor((10-j)*Math.random());[order[j],order[k]]=[order[k],order[j]]}
   let n=0,clock=0,pose=-1,action=0,points=0,rich=0
   const limit=()=>1.36-.038*n
   const available=()=>started&&pose<0&&clock>=0&&!finished
   function choose(i){
     if(!available())return
     pose=i;action=0;points=i===order[n]?(clock<limit()*.68?10:6):0
     score+=points;rich+=+(points===10)
     api.sound(points?'tick':'miss')
     if(points){
       for(const s of [-1,1])burst(.5+s*.41,.71,1.62,true,-s*.38,points===10?13:6)
     }else burst(.5,.675,.83)
   }
   return {
     down(x,y,code,first){
       if(first){clock=-.66;return}
       if(code==='ArrowUp')x=.5
       choose(clip(floor(3*x),0,2))
     },
     update(dt){
       if(started){
         if(pose<0){
           if(clock<0&&clock+dt>=0)api.sound('step')
           clock+=dt
           if(clock>limit())choose(3)
         }else{
           const old=action;action+=dt/(n===11?1.36:.99)
           if(old<.78&&action>=.78){
             if(points)api.sound(pose===1?'hit':'step')
             if(pose===1)for(let j of [-1,1])burst(.5+j*.16,.663,.55)
           }
           if(action>=1){
             pose=-1;clock=-.125
             if(++n===12){
               if(score>80){burst(.22,.8,1.93,true,.3,29);burst(.78,.8,1.93,true,-.3,29)}
               end(rich+' perfect figures. '+(score>80?'Sir Loin has been knighted again.':'The judges have requested a side of peas.'),1.4)
             }
           }
         }
       }
       show('Figure',min(n+1,12)+' / 12','Points',score+' / 120',!started?'Tap or press Space to introduce Sir Loin':pose>=0?'Sir Loin of Truro   ·   '+(points?'Impeccable gravy control':'An artistic disagreement'):available()?['Left third or ←  ·  Bow','Middle or Space  ·  Leap','Right third or →  ·  Rear'][order[n]]:'Watch for the gold cue')
     },
     draw(c){
       const a=pose>=0?action:0,z=sin(PI*a),idle=started?0:.5+.5*cos(now*1.3)
       const ground=H*.696,x=W*.5+S*.03*sin(now*.94),w=min(.776*W,.578*H)*(1+.16*idle-(pose===1?.072:.01)*z)
       world(c,'park',.18*sin(now*.49),1.05+.081*z)
       const haze=c.createRadialGradient(.23*W,.08*H,0,.23*W,.08*H,.91*H)
       haze.addColorStop(0,'#fff9d88e');haze.addColorStop(.61,'#fff0ae1c');haze.addColorStop(1,'#612b160a')
       c.fillStyle=haze;c.fillRect(0,0,W,H)
       rail(c,now*.089,.565*H,.053*S,true)
       for(let j=0;j<40;j++){
         let r=frac(j*.27+now*.23),col=j%3?'#fffad4c0':'#ffd03497'
         dot(c,frac(j*.74+now*.019)*W,(.16+.52*frac(j*.663+now*.055))*H,S*.003*r,S*.004*r,col)
       }
       let angle=0,lift=0,shift=0
       if(pose===0){
         angle=.285*z*z;shift=.061*w*z;lift=w*.08*z*z
       }else if(pose===1){
         lift=min(.24*H,(n===11?.292:.239)*w)*4*a*(1-a);angle=-.265*sin(TAU*a)*z;shift=.041*w*sin(TAU*a)
       }else if(pose===2){
         angle=-.569*z;lift=w*.16*z;shift=-w*.105*z
       }else if(pose===3)angle=.035*sin(TAU*a*4)
       horse(c,'prince',x+shift,ground,w,lift,angle+.011*sin(now*2.17),now*2,false)
       if(pose>=0&&points){
         const upper=pose===1?.64:.259
         tag(c,figures[n]+'   +'+points,W*.5,H*upper,U*.94,ice)
       }else if(pose>=0)tag(c,pose===3?'SIR LOIN IS THINKING':'UNSCHEDULED FIGURE',W*.5,.239*H,U*.92,hot)
       else if(!started||finished||clock<0)tag(c,'SIR LOIN OF TRURO',W*(W>H?.254:.5),H*.214,U*1.02,gold)
       else {
         const left=1-clip(clock/limit())
         tag(c,moves[order[n]]+'!',W*.5,.199*H,U*1.07,night,gold)
         line(c,[W*.36,.241*H,W*.64,.241*H],night,.017*S)
         line(c,[W*.36,.241*H,W*(.36+.28*left),.241*H],left<.32?hot:gold,.009*S)
       }
       rail(c,now*.23,.945*H,.109*S,true)
       for(let i=0;i<3;i++){
         let on=available()&&order[n]===i,hit=pose===i
         const X=W*(i+.5)/3,Y=.778*H
         tag(c,['BOW','LEAP','REAR'][i],X,Y,U*(on?1.13:.98),on||hit?night:cream,on?gold:hit?points?ice:hot:night)
       }
     }
   }
 }

 function obstacle(c,x,y,w,rows,gate=false){
   art.shadow(c,x,y,w*.75,w*.131,.51)
   const h=w*(gate?.67:.55+.12*rows)
   for(let s of [-1,1]){
     const X=x+s*.467*w
     c.fillStyle=tint(c,X-.06*w,0,X+.06*w,0,'#a6a99e',cream,'#8c795b');c.fillRect(X-.058*w,y-h,.116*w,h)
     c.fillStyle='#bf3018';for(let j=0;j<5;j++)c.fillRect(X-.058*w,y-h*(2*j+1)/10,.116*w,h*.045)
     dot(c,X,y-h,w*.062,w*.062,gold)
     line(c,[X,y-h,X,y-h*1.23],night,w*.012)
     line(c,[X,y-h*1.23,X+.17*w,y-h*1.18,X,y-h*1.12],null,0,s===1?'#ef331d':cream)
   }
   for(let s of [-1,1])line(c,[x-w*.43,y-h*(.45+.28*s),x+w*.43,y-h*(.45-.28*s)],'#694622',w*.053)
   for(let j=0;j<2;j++){
     let z=y-h*(.15+j*.58)
     line(c,[x-w*.43,z,x+w*.43,z],gate?'#775334':cream,w*.068)
     line(c,[x-w*.43,z-w*.028,x+w*.43,z-w*.028],'#fae8b9',w*.012)
   }
   if(!gate){
     for(let j=0;j<rows;j++){
       const count=rows-j,ww=w*(.83/rows)
       for(let i=0;i<count;i++)art.pasty(c,x+(i-(count-1)/2)*ww,y-h*(.34+.54*j/rows),ww*1.17,(i%2?.11:-.11))
     }
     art.pasty(c,x,y-h*.94,w*.596,-.05)
   }
 }

 function showJump(){
   let n=0,t=0,pull=0,flight=-1,attempt=false,points=0,clear=0,bite=0,phase=0
   const arrival=()=>2.13-.082*n
   const target=()=>arrival()-.422
   const jump=()=>{
     if(attempt||t<.3){pull=0;return}
     const error=abs(t-target())
     points=pull<.25||error>.243?0:error<.14?10:6
     attempt=true
     if(points)flight=0
     api.sound(points?'shoot':'miss')
   }
   return {
     up(){jump()},
     update(dt){
       if(started){
         bite=max(0,bite-dt)
         t+=dt;phase+=dt*(bite?0:8.25)
         if(held&&!attempt)pull+=dt
         if(flight>=0){flight+=dt;if(flight>.876){flight=-1;burst(.32,.73,.7)}}
         if(!attempt&&t>target()+.243)jump()
         if(t>=arrival()+.1){
           score+=points;clear+=+(points>0)
           if(!points){bite=.61;burst(.47,.65,1,false,.034,34)}
           toast(points?points===10?'CLEAN! +10':'GRAZED IT +6':'LUNCH BREAK',.5,.275,points?ice:hot)
           api.sound(points?'hit':'miss')
           n++;attempt=false;t=-.31;pull=0
           if(n===8)end(clear+' fences cleared. '+(8-clear)+' fences eaten.',1.25)
         }
       }
       const limit=target()+.25
       if(!finished&&!attempt)api.gauge(clip(t/limit),(target()-.14)/limit,(target()+.14)/limit)
       else api.gauge()
       show('Fence',min(n+1,8)+' / 8','Points',score,!started?'Hold the reins · Release in green':attempt?points?'Over the crust!':'It looks very tasty…':held?pull<.25?'Keep holding the reins':'Release in green':'Hold to pull back the reins')
     },
     draw(c){
       const w=min(.42*W,.475*H),y=.734*H,x=.306*W
       const progress=n*2.44-.041*n*(n-1)+t,velocity=max(.537*W,.59*S)
       world(c,'park',progress*.133,1.07+.046*sin(PI*clip(flight/.876)))
       rail(c,progress*1.21,.563*H,S*.058)
       const u=clip(flight/.876),lift=(.208+.035*n/8)*H*4*u*(1-u)
       for(let j=-1;j<=0;j++){
         if(n+j<0||n+j>7)continue
         const d=arrival()-t+(j===-1?-arrival()-.31:0)
         const ahead=max(0,d-.64)
         const xx=x+velocity*(d-ahead+.35*(1-exp(-ahead*2.5)))
         if(xx>1.4*W||xx<-.35*W)continue
         if(j===-1&&bite>0){art.pasty(c,x+.36*w,y-.28*w,.214*w,bite*9);continue}
         c.save()
         obstacle(c,xx,y,.252*S*(1-.22*clip(ahead)),1+floor((n+j)/2))
         c.restore()
       }
       if(started&&!lift)dust(c,x-.35*w,y,w,T)
       horse(c,lift?'jumper':'bay',x,y,w,lift,lift?-.105*cos(u*PI):bite?.104:held?-.038:0,phase)
       if(!attempt&&held)tag(c,pull<.25?'PULL':'REINS SET',x,H*.289,U*.81,pull<.25?gold:ice)
     }
   }
 }

 function eventing(){
   const routes=[0,2,1,2,0, 1,0,2,0,1, 2,0,1,2,1]
   const days=['THE FARM','THE HARBOUR','THE HOME STRAIGHT']
   const dayspeed=[1.55,1.36,1.18]
   let n=0,lane=1,pos=1,t=-.23,dist=0,tourists=0,gates=0,stun=0,jump=-1,day=0,phase=0
   const laneY=i=>.557+.122*i
   const gate=j=>j%5===2||j%5===4||j===11
   const tourist=j=>(routes[j]+(j%2?1:2))%3
   const travel=()=>dayspeed[day]-t
   return {
     down(x,y,code){
       if(code)lane=code==='ArrowLeft'||code==='ArrowUp'?0:code==='ArrowRight'||code==='ArrowDown'?2:1
       else lane=clip(round((y-.557)/.122),0,2)
       api.sound('step')
     },
     update(dt){
       if(started){
         t+=dt;dist+=dt/dayspeed[day]
         stun=max(0,stun-dt);phase+=dt*(stun?4:10)
         if(jump<0)pos+=clip(lane-pos,-dt*5.08,dt*5.08)
         else if((jump+=dt)>.8){jump=-1;burst(.244,laneY(pos),.39)}
         if(travel()<.4&&gate(n)&&jump<0&&Math.abs(routes[n]-pos)<.28&&travel()>.15)jump=.40-travel()
         if(travel()<=0){
           const gathered=abs(pos-routes[n])<.355&&(!gate(n)||jump>=0)
           if(gathered){
             score+=10
             gates+=+gate(n);api.sound('tick');burst(.284,laneY(pos)-.084,.53)
             toast(gate(n)?'OVER! +10':'+10',.314,.328,ice)
           }else{
             let photo=abs(pos-tourist(n))<.43
             if(photo){tourists++;stun=.46}
             api.sound('miss');toast(photo?'SELFIE STOP':'MISSED IT',.36,.33,hot)
           }
           n++;t=0
           if(n===15)end(gates+' gates cleared. '+tourists+' accidental appearances in holiday photos.')
           else if(n%5===0){day++;t=-.61;api.sound('start')}
         }
       }
       show('Day',(day+1)+' / 3','Points',score,!started?'Tap a lane to chase the pasties':gate(n)?'Line up with the gate for an automatic jump':'Choose a lane · Avoid the tourists')
     },
     draw(c){
       const w=min(.347*W,.328*H),X=.228*W,z=laneY(pos)*H,v=.612*W,roadway=day===1
       c.fillStyle='#56515a';c.fillRect(0,0,W,H)
       world(c,roadway?'harbour':'park',dist*.223,roadway?1.19:1.026,roadway?-.184*H:-.076*H)
       if(roadway){
         c.fillStyle=tint(c,0,.51*H,0,.85*H,'#40435200','#5d5661aa','#3a343bfa')
         c.fillRect(0,H*.51,W,.50*H)
       }
       if(!roadway)rail(c,dist*1.44,.493*H,S*.051)
       for(let i=0;i<3;i++){
         const y=laneY(i)*H
         c.fillStyle=lane===i?'#ffd1283c':'#0715200a'
         c.fillRect(0,y-.058*H,W,.118*H)
         c.save();c.setLineDash([.066*S,.063*S]);c.lineDashOffset=dist*W*.612
         line(c,[0,y+.058*H,W,y+.058*H],'#fffffdb0',.0036*S);c.restore()
         tag(c,['L','C','R'][i],.043*W,y-.02*H,U*.83,i===lane?night:cream,i===lane?gold:night)
       }
       for(let i=0;i<3;i++){
         let y=laneY(i)*H
         for(let j=n-1;j<=n+1;j++){
           if(j<day*5||j>4+day*5||j>14)continue
           const xx=X+v*(travel()/dayspeed[day]+j-n)
           if(xx>W*1.27||xx<-W*.16)continue
           if(i===tourist(j)){
             const size=.069*S
             art.shadow(c,xx,y,size*.78,size*.16,.56)
             art.cut(c,'tourist',xx,y-art.height('tourist',size)*.49,size,.054*cos(now*5+j))
           }
           if(i===routes[j]){
             const big=gate(j)
             if(big)obstacle(c,xx,y,S*.163,2,true)
             if(j<n)continue
             const yy=y-S*(big?.19:.075)-.011*S*sin(now*4+j)
             dot(c,xx,yy,.083*S,.067*S,'#ffdc3a5c',i===lane?ice:gold,.006*S)
             art.pasty(c,xx,yy,.135*S,.07*cos(now*5+j))
           }
         }
         if(round(pos)===i){
           const u=clip(jump/.8)
           if(started&&jump<0)dust(c,X-.42*w,z,w,T)
           horse(c,'prince',X,z,w,.145*S*4*u*(1-u),-.14*sin(u*TAU)+.068*stun*cos(25*T),phase)
         }
       }
       tag(c,'DAY '+(day+1)+'   ·   '+days[day],.5*W,.212*H,U*.86,gold)
       if(stun){
         c.save();c.globalAlpha=.76*stun/.46;c.fillStyle=cream;c.fillRect(0,0,W,H);c.restore()
       }
     }
   }
 }
}
