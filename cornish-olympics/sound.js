// Interactive stadium mix. Short effects follow the simulated impacts.
let ctx,master,room,crowd,noise,base=.05
let on=true
try{on=localStorage.apexSound!=='off'}catch{}
export const audible=()=>on
export function audioInit(){
  if(!window.AudioContext&&!window.webkitAudioContext)return
  if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    master=ctx.createGain();master.connect(ctx.destination);master.gain.value=on?.76:0
    room=ctx.createGain();room.gain.value=base;room.connect(master)
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    fetch('media/crowd.mp3').then(x=>x.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
      crowd=ctx.createBufferSource();crowd.buffer=b;crowd.loop=true;crowd.connect(room);crowd.start()
    }).catch(()=>{})
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function toggle(){audioInit();on=!on;if(ctx)master.gain.setTargetAtTime(on?.76:0,ctx.currentTime,.023);try{localStorage.apexSound=on?'on':'off'}catch{}}
export function ambience(level){base=level;if(!ctx)return;room.gain.cancelScheduledValues(ctx.currentTime);room.gain.setTargetAtTime(level,ctx.currentTime,.3)}
export function sound(type){
  if(!ctx||!on)return
  let t=ctx.currentTime
  function ping(f,to,dur,amp,lag=0){
    const osc=ctx.createOscillator(),g=ctx.createGain(),at=t+lag
    osc.connect(g);g.connect(master)
    osc.frequency.setValueAtTime(f,at);osc.frequency.exponentialRampToValueAtTime(to,at+dur)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+dur)
    osc.start(at);osc.stop(at+dur+.01)
  }
  function air(cf,dur,amp,attack=.002,lag=0){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),at=t+lag
    src.buffer=noise;filter.type='bandpass';filter.frequency.value=cf;filter.Q.value=.67;src.connect(filter);filter.connect(g);g.connect(master)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+dur)
    src.start(at,Math.random()*.15);src.stop(at+dur)
  }
  if(type==='puck'){air(5300,.03,.42);ping(940,267,.065,.23);air(640,.14,.24)}
  if(type==='ice'){air(355,.34,.22,.066);air(3050,.24,.095,.05);air(135,.37,.2,.048)}
  if(type==='hoof'){
    const f=280+Math.random()*65
    air(670,.086,.22);air(3640,.042,.11,.001,.016);ping(f,88,.087,.082);air(143,.18,.13,.01,.021)
  }
  if(type==='chain')for(let i=0;i<4;i++)air(4200+i*270,.039,.093,.002,i*.046)
  if(type==='splash'){
    air(630,.46,.21,.035);air(3700,.56,.186,.073)
    for(let i=0;i<7;i++)ping(310+Math.random()*420,1150,.054,.018,Math.random()*.26)
  }
  if(type==='bell')for(const f of [840,1370,2020,2560])ping(f,f*.998,1.33,.078)
  if(type==='gull'){
    // Two nasal swoops, each with a noisy attack and a falling overtone.
    for(const [lag,f,d] of [[.08,923,.33],[.39,1070,.49]]){
      air(2400,d,.07,.012,lag)
      for(let i=1;i<=4;i++){
        const osc=ctx.createOscillator(),g=ctx.createGain(),at=t+lag,level=.09/i
        osc.connect(g);g.connect(master)
        osc.frequency.setValueAtTime(f*i*.72,at)
        osc.frequency.exponentialRampToValueAtTime(f*i*1.06,at+.065)
        osc.frequency.exponentialRampToValueAtTime(f*i*.61,at+d)
        g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.045);g.gain.linearRampToValueAtTime(level*.52,at+d*.6);g.gain.exponentialRampToValueAtTime(.0001,at+d)
        osc.start(at);osc.stop(at+d+.01)
      }
    }
  }
  if(type==='tick'){ping(880,660,.09,.09);air(4000,.04,.052)}
  if(type==='step'){air(1270+Math.random()*350,.14,.18);ping(132,53,.14,.14);air(250,.18,.13)}
  if(type==='miss'){ping(240,82,.4,.19);air(170,.24,.3)}
  if(type==='hit'){air(1850,.27,.41);ping(225,52,.18,.28);air(350,.43,.37)}
  if(type==='shoot'){air(1040,.31,.18,.048);ping(337,120,.16,.063)}
  if(type==='start'){air(1320,.46,.74);air(480,.63,.5,.004,.087);ping(310,54,.35,.22)}
  if(type==='cheer'){room.gain.setTargetAtTime(.57,t,.08);room.gain.setTargetAtTime(base,t+.88,.88)}
}
