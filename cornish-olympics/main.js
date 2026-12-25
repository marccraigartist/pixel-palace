import {athleticsEvents,createAthletics} from './athletics.js'
import {aquaticEvents,createAquatic} from './aquatic.js'
import {gymEvents,createGym} from './gym.js'
import {combatEvents,createCombat} from './combat.js'
import {ridingEvents,createRiding} from './riding.js'
import {winterEvents,createWinter} from './winter.js'
import {art} from './art.js'
import {coastEvents,createCoast} from './coast.js'
import {arenaEvents,createArena} from './arena.js'
import {audioInit,toggle,ambience,sound,audible} from './sound.js'
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const panorama=new Image();panorama.src='media/grandstand.webp'
const events=[
  {id:'hurdles',name:'Pasty Hurdles',cat:'Stadium',unit:'s',goals:[12.98,13.62,14.36],steps:['You’re in blue in lane 4. Running starts automatically after <b>GO!</b>','Tap anywhere or press <b>Space</b> once as the marker reaches the green zone before each pasty.','Clear all ten to keep your momentum. Clipping a crust slows you down. The trainers are part of the hurdle.']},
  {id:'sprint',name:'Pasty Dash',cat:'Stadium',unit:'s',goals:[9.99,10.59,11.23],steps:['Wait for <b>GO!</b> Starting early resets the race. You’re in blue in lane 4, under a very large hat.','Tap anywhere rapidly or press <b>Space</b> repeatedly. Four to five taps a second will keep the power bar full.','Beat the other seven pasty hats over 100 metres.']},
  {id:'jump',name:'Gravy Jump',cat:'Stadium',unit:'m',goals:[8.1,7.50,6.8],steps:['Keep your pasty dry. Tap or press <b>Space</b> at the top of the power bar to begin your run-up.','Tap again just before the white board. Time slows as you approach the gravy moat.','The distance is measured from the board. Run past it and you’ll foul.']},
  {id:'javelin',name:'Pasty Hurl',cat:'Stadium',unit:'m',goals:[85,77,68],steps:['Tap or press <b>Space</b> near maximum power to start the run-up.','Tap again to lock the angle of your flying pasty. Aim for the green zone around <b>40°</b>.','Your athlete throws at the line. The first bit of crust to hit the grass sets the distance.']},
  {id:'archery',name:'Pasty Archery',cat:'Stadium',unit:'pts',goals:[54,47,39],steps:['Drag to move the sight, then <b>release</b> to fire a skewered pasty. On a keyboard, hold Space and aim with the arrow keys.','Aim against the wind. If it pushes two rings right, aim two rings left of centre.','Six deliveries. Each bullseye earns 10 points for a possible 60.']},
  ...coastEvents,...arenaEvents,
  ...athleticsEvents,...aquaticEvents,...gymEvents,...combatEvents,...ridingEvents,...winterEvents
]
const venues=['St Piran Stadium','Cornish Coast','The Crimp Arena','Truro Athletics','Bude Aquatics','The Pasty Dome','Royal Cornwall','Mount Kernow']
const venueStarts=[0,5,10,15,21,27,33,39]
const gameModes=new Map()
for(const [list,create] of [[coastEvents,createCoast],[arenaEvents,createArena],[aquaticEvents,createAquatic],[combatEvents,createCombat],[ridingEvents,createRiding],[winterEvents,createWinter]])for(const ev of list)gameModes.set(ev.id,create)
const gym=()=>gymEvents.includes(current)
const inStadium=()=>athleticsEvents.includes(current)
const lines={
  relay:['Four runners. One pasty. No oven gloves.','All four sets of fingerprints are still legible.','The third runner’s still blowing on it.'],
  vault:['Clear a family pasty on a stick of celery.','I’ll be honest. I thought that was garnish.','The celery has snapped in both senses.'],
  discus:['Fling it past three generations of my family.','Uncle Brian’s still chasing it up the A30.','The bird on the right sends his love.'],
  hammer:['Forty kilos of beef on a very short leash.','We’ve just had a noise complaint from France.','That dent was there when we hired the field.'],
  triple:['Hop. Skip. Straight into the breadcrumbs.','Lovely spring. Were those self-raising?','It’s the first sandpit I’ve seen you can hoover.'],
  walk:['One hot pasty. Two bare knees. No running.','Never seen a man walk that fast with his knees together.','The physio’s coming with a pair of tongs.'],
  synchro:['Eight swimmers. No arms. Impeccable timing.','A beautiful routine. I ate the reserve.','One of them is still doing last Thursday.'],
  polo:['Get five pasties past a gull in a swimming cap.','That’s our first clean sheet with gravy on it.','He says he’s got room for pudding.'],
  butter:['The first length is easy. Then the butter sets.','That wake will keep the whole hotel in toast.','The lifeguard’s had to fetch a hot knife.'],
  canoe:['Two teaspoons and a very real concern about leakage.','The teaspoons have passed their sea trials.','You’ve invented beef soup.'],
  rowing:['Eight rowers and a cox the size of an onion.','The little chap’s lost his voice. Lovely.','I heard the cox from inside a closed fridge.'],
  windsurf:['The sail is shortcrust. The wind is from Camborne.','The first yacht you can fold into a napkin.','That wasn’t a gust. That was my Brenda.'],
  pommel:['The handles went on before the egg wash.','Lovely extension. The baker wants his handles back.','That was the bit we were saving for the mayor.'],
  tramp:['Double tuck. Crispy landing. Mind the gravy.','Air traffic control would like a word.','The good news is you’ve landed in Cornwall.'],
  rings:['Two deep-fried rings. Do not swallow the counterweight.','You’ve made an onion cry.','I’ve seen steadier hands at a séance.'],
  boxing:['Bert has never lost a fight before lunch.','He’s seeing double. That’s four pasties.','You were boxing. Bert was tenderising.'],
  wrestle:['Clive weighs 186 kilos. That’s his drained weight.','They’ve turned him back over with a fish slice.','Clive has requested a side salad. It’s you.'],
  fence:['En garde. Cyril’s got the good cutlery out.','Cyril wants to know if that’s dishwasher safe.','An unfortunate time to discover you’re left-handed.'],
  tour:['Two pastry wheels. Four hills. One very long tea break.','You’ve left a lovely dotted line of peas.','I’ve got your front wheel here. Half of it.'],
  bmx:['Do a backflip over Redruth with a hot delivery.','They ordered it upside down. Lovely work.','Your proof of delivery is a photo of the sky.'],
  pursuit:['Each lap, the pasty behind you gets bigger.','It’s still growing. We’ve shut the tunnel.','It’s asking what sort of sauce you come with.'],
  dressage:['Sir Loin of Truro. Sixteen hands. Serves eight.','I haven’t seen a horse curtsy since the divorce.','He’s just eaten his rosette. Give him a minute.'],
  show:['Clear eight fences before the horse eats them.','The course is intact. That’s a first.','He’s asking if there’s a dessert course.'],
  eventing:['Three days in the saddle. Caravan season in Cornwall.','All that and he still stopped to let a tractor out.','We’ve lost him behind a caravan near Hayle.'],
  bobswede:['Four men in a pasty. One is legally a swede.','That swede’s been picked for the national team.','We’ve had to break the news to his allotment.'],
  skeleton:['You’re the filling. Here comes the cutlery.','First person down this course to keep both eyebrows.','I’d keep the fork. It suits you.'],
  pairs:['A love story on ice. Your partner is mainly potato.','They’ve asked me to officiate at the wedding.','Your partner would like to see other vegetables.'],
  ski:['Two pastry skis. One short flight to the car park.','Just had a call. Your luggage has landed in Oslo.','Were you expecting a second ramp?'],
  hockey:['Beat the frying pan. Watch for the rogue potato.','That potato’s agent is on the phone.','The keeper’s just put the gas on.'],
  biathlon:['Cross-country skiing with two compulsory bakery stops.','We’ve got five very happy gulls and a queue round the block.','You’ve kept half the seafront waiting for lunch.'],
  hurdles:['Ten pasties. Twenty tiny trainers. One finish line.','Hurdle seven has asked for your autograph.','I’ve seen better clearance at a closing bakery.'],
  sprint:['The 100 metres. With a piping hot hat.','A new hat speed record in a residential area.','I overtook you on foot. I’m a bird.'],
  jump:['One hand on lunch. Both feet over the gravy.','First time I’ve seen the gravy applaud.','Someone get a spoon. We’ve lost a trainer.'],
  javelin:['How far can you fling a family lunch?','That’ll be in Devon by teatime.','We’re calling that one a local delivery.'],
  archery:['Same-day delivery. Straight through the letterbox.','Six hot lunches. One very nervous postman.','The bakery would like its arrows back.'],
  surf:['The board is edible. So is the rider’s deposit.','Hang ten, my handsome. Mind the onions.','It was a lovely board until you dunked it.'],
  gulls:['Twenty gulls. One lunch. No negotiations.','You’ve made some very powerful enemies.','My cousins send their compliments to the chef.'],
  dive:['A double somersault with a beef filling.','Look at that entry. Hardly a ripple in the gravy.','A belly flop with a lovely crispy bottom.'],
  skip:['Some people use pebbles. Those people lack ambition.','The mackerel are asking for a replay.','That’s a submarine now.'],
  rescue:['Fifteen baby pasties have gone overboard.','I’ll have the little ones. For safekeeping.','Did anyone think to teach them to swim?'],
  curl:['Slide one into the middle on freshly buttered ice.','That’s the first frozen pasty I’ve ever respected.','The ice is fine. I checked it with my tongue.'],
  keep:['Keep your lunch off the lawn. The gulls are watching.','The left boot has signed for Plymouth Argyle.','Five-second rule? We work in milliseconds.'],
  weight:['Two pasties. One regulation moustache.','Even the moustache was lifting.','The moustache did most of the work.'],
  penalty:['Five kicks. One keeper who eats the evidence.','I still think the net was too big.','A lovely cross. A delicious finish.'],
  tennis:['Centre court has a strict no-cutlery policy.','That backhand just peeled an entire swede.','You’ve served lunch. That’s half the job.']
}
const isArcade=()=>gameModes.has(current.id)
const hasCamera=()=>selected<4
const venueIndex=i=>venueStarts.reduce((k,start,j)=>i>=start?j:k,0)
const icon=(id,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>'
const colours=['#ffcb60','#d0dbe8','#e59767'],medals=['Gold','Silver','Bronze']
const medal=(i,cls='')=>'<svg class="'+cls+'" aria-label="'+medals[i]+'" style="color:'+colours[i]+'"><use href="#medal"/></svg>'
const $arcade=$('#arcade'),ctx=$arcade.getContext('2d',{alpha:false})
let arcade=false,viewW,viewH,ratio,shieldUntil=0,eyeView=false
const $home=$('#home'),$field=$('#field'),$dialog=$('#modal'),$world=$('#world')
let current,records={},selected=0,mode='home',panel='',run,scene,camera,renderer,T,elapsed=0,last=0,flashTime=0,raf,loadModules,serial=0,pointer=null,renderScale=1
try{records=JSON.parse(localStorage.kernowBestsV1||'{}')||{}}catch{}
const better=(ev,a,b)=>ev.unit==='s'?a<=b:a>=b
function rank(ev,x){return x==null?-1:ev.goals.findIndex(n=>better(ev,x,n))}
const display=(ev,x)=>x==null?'—':x.toFixed(ev.decimals??(ev.unit==='s'||(ev.unit==='m'&&ev.id!=='skip')?2:0))+' '+ev.unit
const setText=(el,val)=>{if(el.textContent!==val)el.textContent=val}
function tally(){
  const result=[0,0,0]
  for(const ev of events){const i=rank(ev,records[ev.id]);if(i>=0)result[i]++}
  return result
}
const cutNames={relay:'Hot Pasty|Relay',vault:'Pasty|Pole Vault',hammer:'Hammer|& Pasty',triple:'Triple|Crimp Jump',walk:'Extreme|Pasty Walking',polo:'Water|Pasty Polo',rowing:'Cornish|Rowing Eights',pommel:'The Pommel|Pasty',tramp:'Trampasty',rings:'The Onion|Rings',tour:'Tour de|Pasty'}
const cardNames={relay:'Hot Pasty Relay',walk:'Pasty Walking',synchro:'Synchronised',polo:'Water Polo',butter:'Butterstroke',rowing:'Rowing Eights',windsurf:'Windsurfing',biathlon:'Biathlon',eventing:'Eventing'}
let paintedGroup=-1
function tiles(){
  const n=tally().reduce((a,b)=>a+b,0)
  $('#medalCount').textContent=n+'/45'
  $('#records').setAttribute('aria-label','Medals and records, '+n+' out of 45')
  paintedGroup=-1
}
function select(i){
  const keepFocus=document.activeElement.classList.contains('tile')
  selected=(i+events.length)%events.length;current=events[selected]
  const group=venueIndex(selected), start=venueStarts[group],end=venueStarts[group+1]||events.length
  $('#category').textContent=venues[group]+'  ·  '+String(selected+1).padStart(2,'0')+' / 45'
  $('#tagline').textContent=lines[current.id][0]
  all('.group').forEach((b,k)=>{
    b.setAttribute('aria-pressed',group===k)
    if(group===k){
      const scroller=b.parentNode
      scroller.scrollLeft=b.offsetLeft-(scroller.clientWidth-b.offsetWidth)*.5
    }
  })
  if(paintedGroup!==group){
    paintedGroup=group
    $('#events').classList.toggle('six',end-start===6)
    $('#events').innerHTML=events.slice(start,end).map((ev,j)=>{
      const won=rank(ev,records[ev.id])
      return '<button class="tile" data-event="'+(start+j)+'" aria-label="'+ev.name+'" aria-pressed="false"><img alt="" draggable="false" src="media/'+ev.id+'.webp">'+(won>=0?medal(won,'won'):'')+'<span class="tileTitle">'+(cardNames[ev.id]||ev.short||ev.name)+'</span></button>'
    }).join('')
    all('.tile').forEach((b,j)=>b.onclick=()=>{select(start+j);sound('tick')})
  }
  const h=$('#name')
  h.classList.toggle('solo',current.id==='tramp')
  const chunks=cutNames[current.id]?.split('|')||current.name.split(' ')
  h.innerHTML=chunks.map(x=>'<span>'+x+'</span>').join(' ')
  h.style.setProperty('--scale',Math.min(1,8.45/Math.max(...chunks.map(word=>word.length))))
  h.classList.remove('swap');void h.offsetHeight;h.classList.add('swap')
  const a=$('#art')
  if(a.dataset.id!==current.id){
    const next=new Image();next.alt='';next.draggable=false;next.dataset.id=a.dataset.id=current.id
    next.onload=()=>{
      if(a.dataset.id!==next.dataset.id)return
      const past=a.querySelectorAll('img')
      a.append(next);void next.offsetHeight;next.classList.add('on')
      past.forEach(old=>{old.classList.remove('on');setTimeout(()=>old.remove(),430)})
    }
    next.src='media/'+current.id+'.webp'
  }
  all('.tile').forEach((b,j)=>{
    b.setAttribute('aria-pressed',j+start===selected)
    if(keepFocus&&j+start===selected)b.focus({preventScroll:true})
  })
}
function modules(){return loadModules??=Promise.all([import('./three.js'),import('./track.js'),import('./archery.js')])}
all('.group').forEach((b,k)=>b.onclick=()=>{if(venueIndex(selected)!==k)select(venueStarts[k]);sound('tick')})
for(const [id,step] of [['#previousGroup',-1],['#nextGroup',1]])$(id).onclick=()=>{
  select(venueStarts[(venueIndex(selected)+step+venues.length)%venues.length]);sound('tick')
}
tiles();select(events.findIndex(ev=>ev.id==='dressage'))
modules().catch(()=>{loadModules=null})
function audioButtons(){
  all('.sound').forEach(b=>{b.innerHTML=icon(audible()?'audio':'mute');b.title=audible()?'Mute sound':'Enable sound';b.setAttribute('aria-label',b.title)})
}
audioButtons()
all('.sound').forEach(b=>b.onclick=()=>{toggle();sound('tick');audioButtons()})
const full=$('.full')
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)full.hidden=true
else{
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement||document.webkitFullscreenElement){
        await(document.exitFullscreen||document.webkitExitFullscreen).call(document)
      }else{
        const el=document.documentElement;await(el.requestFullscreen||el.webkitRequestFullscreen).call(el)
      }
    }catch{full.hidden=true}
  }
  for(const key of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(key,()=>{
    const active=!!(document.fullscreenElement||document.webkitFullscreenElement)
    full.innerHTML=icon(active?'exit':'full');full.setAttribute('aria-label',active?'Exit full screen':'Full screen')
  })
}
const button=(action,name,cls='primary')=>'<button class="'+cls+'" data-act="'+action+'">'+name+'</button>'
const goalLine=()=>'<div class="line">'+current.goals.map((v,j)=>'<span>'+medal(j)+display(current,v)+'</span>').join('')+'</div>'
function show(which,eyebrow,title,content,actions,closable=true){
  panel=which;$dialog.dataset.show=which
  $('#panel').innerHTML=(closable?'<button class="icon" data-act="close" aria-label="Close">'+icon('close')+'</button>':'')+'<div class="kicker">'+eyebrow+'</div><h2 id="modalTitle">'+title+'</h2>'+content+'<div class="actions">'+actions+'</div>'
  if(!$dialog.open)$dialog.showModal()
  $dialog.scrollTop=0
  $('#panel .primary')?.focus({preventScroll:true})
}
function close(){panel='';$dialog.close()}
function cameraHelp(){return !hasCamera()?'':'<p>Tap the camera or press <b>C</b> to switch between trackside and first-person views.</p>'}
function help(){
  show('help',current.name,'How to play',current.steps.map(s=>'<p>'+s+'</p>').join('')+cameraHelp()+goalLine(),button('start',icon('play')+'Play event'))
}
function scores(){
  const counts=tally(),total=counts.reduce((a,b)=>a+b,0)
  let rows=''
  events.forEach((ev,i)=>{
    const x=records[ev.id],m=rank(ev,x)
    if(venueStarts.includes(i))rows+='<h3>'+venues[venueIndex(i)]+'</h3>'
    rows+='<button data-pick="'+i+'" class="row"><img loading="lazy" alt="" src="media/'+ev.id+'.webp"><b>'+ev.name+'</b><span>'+display(ev,x)+'</span>'+(m>=0?medal(m):'<i></i>')+'</button>'
  })
  show('records','Cornish Olympics',counts[0]===45?'Lord of the Crimp':total===45?'Full bakery!':'Medal table',
    '<div class="honours"><img alt="" src="media/'+(total?'champion':'oven')+'.webp"><div>'+counts.map((n,i)=>'<b>'+medal(i)+n+'</b>').join('')+'</div></div>'
    +'<p>Best scores on this browser. Pick an event to play.</p>'+rows,button('close','Done'))
}
function programme(){
  const cards=venues.map((venue,k)=>{
    const start=venueStarts[k],list=events.slice(start,venueStarts[k+1])
    return '<h3>'+venue+'</h3><div class="directory '+(list.length===6?'six':'')+'">'+list.map((ev,j)=>{
      const m=rank(ev,records[ev.id])
      return '<button class="mini" data-pick="'+(j+start)+'"><img loading="lazy" alt="" src="media/'+ev.id+'.webp"><span>'+ev.name+'</span>'+(m>=0?medal(m,'won'):'')+'</button>'
    }).join('')+'</div>'
  }).join('')
  show('programme','Cornish Olympics','All 45 events',cards,'')
}
function verdict(m){
  const won=m>=0
  const quote=lines[current.id][won?1:2]
  return '<button class="verdict" data-act="squawk" title="Hear Keith"><img src="media/judge.webp" alt=""><span><b>Keith · Head referee</b>“'+quote+'”</span></button>'
}
const $flash=$('#flash'),$hint=$('#hint'),$pin=$('#pin'),$gauge=$('#gauge'),$sweet=$('#sweet'),$cursor=$('#bar i')
const labels=['#aLabel','#aValue','#bLabel','#bValue','#hint'].map($)
const api={
  hud(...fields){labels.forEach((el,i)=>setText(el,String(fields[i]??'')))},
  flash(big,small='',seconds=1){flashTime=seconds;$flash.hidden=false;setText($flash.firstElementChild,big);setText($flash.lastElementChild,small);$flash.classList.remove('pop');void $flash.offsetHeight;$flash.classList.add('pop')},
  gauge(p,lo=0,hi=1,power=false){
    $gauge.hidden=p==null;if(p==null)return
    $gauge.classList.toggle('power',power)
    $sweet.style.left=lo*100+'%';$sweet.style.width=(hi-lo)*100+'%'
    $cursor.style.left=100*p+'%';$gauge.style.setProperty('--pct',100*p+'%')
  },
  pin(x,y){$pin.hidden=x==null||y<.12;if(!$pin.hidden){$pin.style.left=100*x+'%';$pin.style.top=100*y+'%'}},
  eyes:()=>eyeView,sound(type){
    if(type==='step'&&aquaticEvents.includes(current))type='splash'
    if(type==='step'&&current.id==='pursuit')type='chain'
    if(type==='hit'&&current.id==='hockey')type='puck'
    sound(type)
  },finish
}
// Keep only the last four seconds of competition, locally in a small frame buffer.
let film=[],endTime=-1,reviewFrame=0,reviewing=false,cacheWidth=0,cacheHeight=0
function clearReplay(){
  cancelAnimationFrame(reviewFrame)
  for(const f of film){f.width=f.height=1}
  film=[];endTime=-1;reviewing=false
}
function capture(){
  if(elapsed+.00001<endTime||!(mode==='play'||mode==='finish'))return
  const source=arcade?$arcade:$world
  if(!source.width||!source.height)return
  const scale=Math.min(1,Math.sqrt(175000/(source.width*source.height)))
  const w=Math.round(source.width*scale),h=Math.round(source.height*scale)
  if(Math.abs(cacheWidth-w)>7||Math.abs(cacheHeight-h)>7){clearReplay();cacheWidth=w;cacheHeight=h}
  try{
    const f=film.length<40?document.createElement('canvas'):film.shift()
    if(f.width!==w||f.height!==h){f.width=w;f.height=h}
    f.getContext('2d',{alpha:false}).drawImage(source,0,0,w,h)
    film.push(f)
  }catch{clearReplay();endTime=Infinity;return}
  endTime=endTime<0?elapsed+.1:endTime+.1
}
function watch(){
  if(!film.length||reviewing)return
  const c=$('#slowMo'),g=c.getContext('2d')
  c.width=film[0].width;c.height=film[0].height
  reviewing=true;$dialog.close();$('#review').hidden=false;$('#backToScores').focus({preventScroll:true})
  const start=performance.now()
  function playFilm(time){
    if(!reviewing)return
    const frame=Math.floor((time-start)/145)%(film.length+4)
    g.drawImage(film[Math.min(frame,film.length-1)],0,0,c.width,c.height)
    $('#reviewProgress').style.transform='scaleX('+Math.min(1,(frame+1)/film.length)+')'
    reviewFrame=requestAnimationFrame(playFilm)
  }
  playFilm(start)
}
function backToScores(){
  reviewing=false;cancelAnimationFrame(reviewFrame);$('#review').hidden=true;$dialog.showModal()
  $('#panel .primary')?.focus({preventScroll:true})
}
$('#backToScores').onclick=backToScores
function finish(score,text){
  if(mode!=='play')return
  shieldUntil=performance.now()+420;mode='finish';ambience(.1);api.pin();api.gauge();$flash.hidden=true
  const m=rank(current,score),old=records[current.id],best=score!=null&&(old==null||better(current,score,old)&&score!==old)
  let saved=true
  if(best){records[current.id]=score;try{localStorage.kernowBestsV1=JSON.stringify(records)}catch{saved=false}}
  const title=score===null?(current.id==='walk'?'Disqualified':'Foul'):m<0?'Event complete':medals[m]+' medal'
  const counts=tally()
  const award=counts[0]===45 && rank(current,old)!==0 ? 'All 45 golds! Keith reluctantly names you Lord of the Crimp.' :
    counts[0]+counts[1]+counts[2]===45 && m>=0 && rank(current,old)<0 ? 'A medal in every event! The bakery has declared a bank holiday.' : ''
  sound('gull')
  const replay=film.length>2?'<button class="reviewBtn" data-act="replay">'+icon('play')+' Replay</button>':''
  show('result',current.name+replay,title,(award?'<div class="award"><img alt="" src="media/champion.webp"><b>'+award+'</b></div>':'')+(score==null?'':'<div class="metric">'+(m>=0?'<img class="winner rank'+m+'" src="media/medallion.webp" alt="">':'')+display(current,score)+'</div>')+'<p>'+text+'</p>'+(best?'<p class="new">New personal best'+(saved?'':' this session')+'</p>':old!=null?'<p>Personal best &nbsp; '+display(current,old)+'</p>':'')+verdict(m)+goalLine(),button('start','Try again')+button('next','Next event','secondary')+button('home','Event menu','plain'),false)
}
function pause(){
  if(mode!=='play')return
  mode='paused';cancelAnimationFrame(raf);run.cancel?.();pointer=null;ambience(.038)
  show('pause',current.name,'Paused','<p>'+current.steps[0]+'</p><p>'+current.steps[1]+'</p>'+cameraHelp(),button('resume',icon('play')+'Resume')+button('start','Restart','secondary')+button('home','Event menu','plain'))
}
function resume(){
  close();mode='play';ambience(current.id==='archery'?.048:winterEvents.includes(current)?.086:aquaticEvents.includes(current)?.114:.22);last=performance.now();raf=requestAnimationFrame(frame)
}
function dismiss(){
  if(panel==='pause')resume()
  else if(['result','error'].includes(panel))home()
  else close()
}
function dispose(){
  cancelAnimationFrame(raf);clearReplay();run=null;pointer=null
  if(scene){
    let mats=new Set(),geos=new Set()
    scene.traverse(m=>{
      if(m.geometry)geos.add(m.geometry)
      if(m.material)for(const mat of [].concat(m.material))mats.add(mat)
      m.shadow?.dispose();m.skeleton?.dispose()
    })
    geos.forEach(g=>g.dispose());mats.forEach(m=>{
      m.map?.dispose()
      if(m.uniforms)for(const uniform of Object.values(m.uniforms)){
        if(uniform.value?.isTexture)uniform.value.dispose()
      }
      m.dispose()
    })
    scene.dispatchEvent({type:'gymDispose'})
    scene.clear()
  }
  renderer?.renderLists.dispose()
  scene=camera=null
}
function home(){
  serial++;close();mode='home';dispose();ambience(.02);$field.hidden=true;$home.hidden=false
  tiles();select(selected)
}
function paint(){
  if(arcade){
    ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0)
    try{run.draw(ctx,viewW,viewH)}finally{ctx.restore()}
  }else renderer.render(scene,camera)
}
function resize(){
  if($field.hidden)return
  const w=$field.clientWidth||innerWidth,h=$field.clientHeight||innerHeight
  if(arcade){
    viewW=w;viewH=h;ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2100000/(w*h)))*renderScale
    $arcade.width=Math.round(w*ratio);$arcade.height=Math.round(h*ratio)
    if(run)paint()
    return
  }
  if(!renderer||!camera)return
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt((renderer.software?850000:2100000)/(w*h)))*renderScale)
  renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  if(mode==='paused'){run?.update(0);renderer.render(scene,camera)}
}
function errorScreen(err){
  console.error(err);mode='error';ambience(0)
  show('error',current.name,'Unable to start','<p>The event could not load. Check your connection and try again.</p>',button('start','Retry')+button('home','Event menu','secondary'))
}
async function start(){
  if(mode==='load')return
  const id=++serial;close();dispose();mode='load';audioInit();sound('tick')
  $home.hidden=true;$field.hidden=false;$pin.hidden=$gauge.hidden=true
  arcade=isArcade();$arcade.hidden=!arcade;$world.hidden=arcade
  $('#sport').textContent=current.name;$('#viewButton').hidden=!hasCamera()
  api.hud('Event',current.name,'Status','Loading','');api.flash('Get ready','',1)
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  try{
    if(arcade){
      renderScale=1;slow=0
      await art.ready(current.id)
      if(id!==serial)return
      resize();$flash.hidden=true;flashTime=0
      run=gameModes.get(current.id)(current,api,art)
      run.update(0);paint();elapsed=0;resume()
      return
    }
    const [[three,{createTrack},{createArchery}]]=await Promise.all([modules(),art.ready(gym()?current.id:'archery')])
    if(id!==serial)return
    T=three
    if(!renderer){
      const params={antialias:true,powerPreference:'high-performance',alpha:false}
      const context=$world.getContext('webgl2',params)
      if(context)renderer=new T.WebGLRenderer({canvas:$world,context,...params})
      else renderer=(await import('./software.js')).softwareRenderer(T,$world,panorama)
      renderer.panorama=panorama
    }
    renderer.crust=art.images.pastry
    renderer.toneMapping=current.id==='archery'?T.ACESFilmicToneMapping:T.NoToneMapping
    renderer.shadowMap.enabled=false
    scene=new T.Scene();scene.userData.kind=current.id;camera=new T.PerspectiveCamera(42,1,.035,340);renderScale=1;resize()
    $flash.hidden=true;flashTime=0
    run=(current.id==='archery'?createArchery:gym()?createGym:inStadium()?createAthletics:createTrack)(T,scene,camera,renderer,api,current,art)
    run.update(0);renderer.render(scene,camera)
    elapsed=0;slow=0;resume()
  }catch(e){if(id===serial)errorScreen(e)}
}
let slow=0
function frame(now){
  if(mode!=='play')return
  const raw=Math.max(.001,(now-last)/1000);last=now
  const dt=Math.min(raw,.095)
  elapsed+=dt
  if(elapsed>.3&&raw>.05&&renderScale>.68&&++slow>=8){
    renderScale*=.81;resize();slow=0
    if(!arcade&&renderScale<.7)renderer.shadowMap.enabled=false
  }
  if(flashTime>0){flashTime-=dt;if(flashTime<=0)$flash.hidden=true}
  try{
    const steps=Math.ceil(dt/.017)
    for(let i=0;i<steps&&mode==='play';i++)run.update(dt/steps)
    paint();capture()
    if(mode==='play')raf=requestAnimationFrame(frame)
  }catch(e){errorScreen(e)}
}
$('#programme').onclick=programme;$('#instructions').onclick=help;$('#start').onclick=start;$('#records').onclick=scores
function switchCamera(){
  if(mode!=='play'||!hasCamera())return
  eyeView=!eyeView
  $('#viewButton').setAttribute('aria-pressed',String(eyeView))
  sound('tick')
}
$('#viewButton').onclick=switchCamera
$('#pauseButton').onclick=pause
$dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
$dialog.addEventListener('click',e=>{
  if(panel==='result'&&performance.now()<shieldUntil&&e.detail)return
  const act=e.target.closest('button')?.dataset.act
  const pick=e.target.closest('button')?.dataset.pick
  if(pick!=null){close();select(Number(pick));$('#start').focus({preventScroll:true});sound('tick');return}
  if(act==='squawk')sound('gull')
  if(act==='next'){select(selected+1);start()}
  if(act==='replay')watch()
  if(act==='home')home()
  if(act==='resume')resume()
  if(act==='close')dismiss()
  if(act==='start')start()
})
for(const canvas of [$world,$arcade])for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
  canvas.addEventListener(type,e=>{
    if(mode!=='play')return
    e.preventDefault()
    const x=e.clientX/canvas.clientWidth,y=e.clientY/canvas.clientHeight
    if(type==='pointerdown'){
      if(e.button!==0)return
      if(!hasCamera()&&pointer!==null)return
      pointer=e.pointerId;canvas.setPointerCapture(pointer);run.down(x,y)
    }else if(e.pointerId===pointer){
      if(type==='pointermove')run.move?.(x,y)
      else{
        if(type==='pointerup')run.up?.(x,y)
        else run.cancel?.()
        pointer=null
      }
    }
  })
}
$arcade.oncontextmenu=$world.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(reviewing){if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();backToScores()}return}
  if($dialog.open)return
  if(mode==='home'){
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
      e.preventDefault();select(selected+(e.code==='ArrowRight'?1:-1))
    }
    if((e.code==='Space'||e.code==='Enter')&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();start()}
  }else if(mode==='play'){
    if(e.code==='KeyC'&&!e.repeat){switchCamera();return}
    if(['Escape','KeyP'].includes(e.code)){e.preventDefault();pause();return}
    if(e.code==='Space'||e.code==='Enter'||e.code.startsWith('Arrow')||e.code==='KeyA'||e.code==='KeyD'){
      e.preventDefault()
      if(!e.repeat)run.key(e.code,true)
    }
  }
})
window.addEventListener('keyup',e=>{if(mode==='play')run.key(e.code,false)})
window.addEventListener('blur',()=>{if(mode==='play')pause()})
window.addEventListener('resize',()=>{
  resize()
  if(mode==='home'){
    const b=$('.group[aria-pressed=true]')
    if(b)b.parentNode.scrollLeft=b.offsetLeft-(b.parentNode.clientWidth-b.offsetWidth)*.5
  }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ambience(0)}else if(mode==='home')ambience(.02)})
$world.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()})
