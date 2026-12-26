const SkyAudio=(()=>{
 'use strict'
 let ctx=null,master,sfx,amb,song,white,brown
 let muted=false,group=-1,lastSlide=0,lastCloth=0,lastHit=0,menuOn=false
 const roots=[]
 try{muted=localStorage.getItem('skyrod.mute')==='1'}catch{}
 const midi=n=>440*Math.pow(2,(n-69)/12)
 function ready(){return ctx&&ctx.state==='running'&&!muted}
 function makeNoise(seconds,brownish){
  const len=Math.floor(ctx.sampleRate*seconds),buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0)
  let last=0
  for(let i=0;i<len;i++){
   const w=Math.random()*2-1
   if(brownish){last=(last+.02*w)/1.02;data[i]=last*3.2}else data[i]=w
  }
  return buf
 }
 function amp(vol,attack,dur,t){
  const g=ctx.createGain()
  g.gain.setValueAtTime(.0001,t)
  g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  return g
 }
 function tone(freq,opt={}){
  if(!ready())return
  const {type='sine',vol=.05,dur=.2,delay=0,to=0,attack=.012,cut=0,bus=sfx}=opt
  const t=ctx.currentTime+delay
  const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t)
  if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur)
  const g=amp(vol,attack,dur,t)
  let out=o
  if(cut){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;o.connect(f);out=f}
  out.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.03)
  o.onended=()=>{o.disconnect();if(out!==o)out.disconnect();g.disconnect()}
 }
 function noise(opt={}){
  if(!ready())return
  const {kind='white',type='bandpass',freq=1000,toFreq=0,q=.8,vol=.05,dur=.07,delay=0,attack=.006,rate=1,bus=sfx}=opt
  const t=ctx.currentTime+delay
  const src=ctx.createBufferSource();src.buffer=kind==='brown'?brown:white;src.loop=true;src.playbackRate.value=rate
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q
  if(toFreq)f.frequency.exponentialRampToValueAtTime(Math.max(20,toFreq),t+dur)
  const g=amp(vol,attack,dur,t)
  src.connect(f);f.connect(g);g.connect(bus);src.start(t);src.stop(t+dur+.03)
  src.onended=()=>{src.disconnect();f.disconnect();g.disconnect()}
 }
 function layer(root,opt,base){
  const src=ctx.createBufferSource();src.buffer=opt.kind==='brown'?brown:white;src.loop=true;src.playbackRate.value=opt.rate||1
  const f=ctx.createBiquadFilter();f.type=opt.type;f.frequency.value=opt.freq;f.Q.value=opt.q||.7
  const g=ctx.createGain();g.gain.value=base
  src.connect(f);f.connect(g);g.connect(root);src.start()
  return {gain:g,filter:f,base}
 }
 const ambVary=[[],[]],ambTimer=[0,0],accentTimer=[1.8,2.6]
 function waterLap(){
  if(!ready())return
  noise({kind:'white',type:'bandpass',freq:860,toFreq:420,q:.6,vol:.012,dur:.55,attack:.2,bus:amb})
  if(Math.random()<.45){const f=780+Math.random()*260;tone(f,{type:'sine',vol:.004,dur:.1,to:f*1.35,delay:.22,bus:amb})}
 }
 function birdCall(){
  if(!ready())return
  const f=1700+Math.random()*1100
  tone(f,{type:'sine',vol:.012,dur:.1,to:f*1.32,attack:.02,bus:amb})
  if(Math.random()<.6)tone(f*1.12,{type:'sine',vol:.009,dur:.09,to:f*1.5,delay:.13,attack:.02,bus:amb})
 }
 function buildAmbient(){
  for(let i=0;i<3;i++){const g=ctx.createGain();g.gain.value=0;g.connect(amb);roots.push(g)}
  // Lake: soft water bands, drifting irregularly in level and colour.
  const lakeA=layer(roots[0],{kind:'white',type:'bandpass',freq:500,q:.55},.016)
  const lakeB=layer(roots[0],{kind:'white',type:'bandpass',freq:1550,q:.85,rate:1.1},.0032)
  ambVary[0].push({...lakeA,fmin:380,fmax:720},{...lakeB,fmin:1200,fmax:2000})
  // Meadow: warm wind and leaves, with their own irregular gusts.
  const windA=layer(roots[1],{kind:'brown',type:'lowpass',freq:420,q:.6},.056)
  const windB=layer(roots[1],{kind:'white',type:'bandpass',freq:1320,q:.7},.0065)
  ambVary[1].push({...windA,fmin:300,fmax:560},{...windB,fmin:950,fmax:1800})
  // Railway: a steady, continuous rumble, hiss and low hum.
  layer(roots[2],{kind:'brown',type:'lowpass',freq:150,q:.8},.17)
  for(const [f,type,vol] of [[55,'sine',.022],[82.5,'triangle',.007]]){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.value=vol
   o.connect(g);g.connect(roots[2]);o.start()
  }
 }
 function unlock(){
  if(ctx){if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});return}
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return
  try{
   ctx=new AC()
   const comp=ctx.createDynamicsCompressor()
   master=ctx.createGain();master.gain.value=muted?0:.9;master.connect(comp);comp.connect(ctx.destination)
   sfx=ctx.createGain();sfx.gain.value=1;sfx.connect(master)
   amb=ctx.createGain();amb.gain.value=.9;amb.connect(master)
   song=ctx.createGain();song.gain.value=.8;song.connect(master)
   white=makeNoise(2.2,false);brown=makeNoise(2.2,true)
   buildAmbient()
  }catch(e){ctx=null;master=null;return}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 // Keep the original recording untouched. Preload the second mix above the clouds.
 let arrangement='',recording=null,pending=null
 // A Thread of Sky: 32 bars at 75 BPM, followed by six seconds of decay.
 const menuLoop=32*4*60/75
 function softenMenu(buffer){
  const rate=buffer.sampleRate,end=Math.round(rate*menuLoop)
  if(buffer.length<=end)return buffer
  // Slow gain rides for the original A Thread of Sky recording.
  const rides=[[0,0],[3,0],[8,-2],[22,-2],[32,-2],[41,-3.7],[47,-3],[53,-1.5],[60,-2],[71,-1],[75,-1],[80,-3.7],[94,-4],[97,-4],[101,0],[menuLoop,0]]
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
   const a=buffer.getChannelData(ch)
   for(let k=1;k<rides.length;k++){
    const [t0,d0]=rides[k-1],[t1,d1]=rides[k]
    const start=Math.round(t0*rate),stop=Math.round(t1*rate)
    const lo=10**(d0/20),delta=10**(d1/20)-lo
    for(let i=start;i<stop;i++){
     const u=(i-start)/(stop-start)
     a[i]*=lo+delta*u*u*(3-2*u)
    }
   }
   // Carry the reverb across the bar boundary instead of looping the silent tail.
   for(let i=0;i<Math.min(end,a.length-end);i++)a[i]+=a[end+i]
  }
  return buffer
 }
 function loadTrack(key){
  if(pending?.key===key)return pending.data
  const encoded=atob(BookendMusic[key])
  const bytes=new Uint8Array(encoded.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=encoded.charCodeAt(i)
  const decoded=ctx.decodeAudioData(bytes.buffer)
  const data=key==='opening'?decoded.then(softenMenu):decoded
  pending={key,data}
  return data
 }
 function setMusic(key){
  if(arrangement===key)return
  arrangement=key
  const t=ctx.currentTime
  if(recording){
   const {source,gain}=recording
   gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.018)
   source.stop(t+.095)
   recording=null
  }
  if(!key)return
  const request=loadTrack(key)
  request.then(buffer=>{
   if(arrangement!==key||request!==pending?.data||recording)return
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer;source.loop=true
   if(key==='opening'&&buffer.duration>menuLoop)source.loopEnd=menuLoop
   source.connect(gain);gain.connect(song)
   gain.gain.value=0
   gain.gain.setTargetAtTime(key==='opening'?.225:.31,ctx.currentTime,key==='opening'?.22:.095)
   source.onended=()=>{source.disconnect();gain.disconnect()}
   source.start();recording={source,gain}
  }).catch(err=>console.warn('Audio decode failed',err))
 }
 function tick(dt,stage,menu=false,ending=false){
  if(!ctx||ctx.state!=='running')return
  const palette=Math.min(3,Math.floor(stage/3))
  const key=menu?'opening':ending?'ending':''
  setMusic(key)
  if(!key&&!muted){
    if(stage===9&&pending?.key!=='ending')loadTrack('ending').catch(err=>console.warn(err))
    if(stage!==9&&pending)pending=null
  }
  const g=palette===3?1:palette
  if(menu!==menuOn){
   menuOn=menu
   song.gain.cancelScheduledValues(ctx.currentTime)
   song.gain.setTargetAtTime(menu?.95:.8,ctx.currentTime,.55)
   amb.gain.setTargetAtTime(menu?.5:.9,ctx.currentTime,.2)
  }
  if(g!==group){
   group=g
   const t=ctx.currentTime
   roots.forEach((r,i)=>r.gain.setTargetAtTime(i===g?1:0,t,.55))
   if(g<2)ambTimer[g]=0
  }
  if(g<2&&!muted){
   ambTimer[g]-=dt
   if(ambTimer[g]<=0){
    ambTimer[g]=.35+Math.random()*1.5
    const t=ctx.currentTime
    for(const a of ambVary[g]){
     a.gain.gain.setTargetAtTime(a.base*(.45+Math.random()* .75),t,.35+Math.random()*.75)
     a.filter.frequency.setTargetAtTime(a.fmin+Math.random()*(a.fmax-a.fmin),t,.35+Math.random()*.8)
    }
   }
   accentTimer[g]-=dt
   if(accentTimer[g]<=0){
    accentTimer[g]=g===0?5+Math.random()*7:4+Math.random()*7
    if(g===0)waterLap()
    else if(palette===1)birdCall()
   }
  }
 }
 function slide(kind,stage,intensity=1){
  if(!ready())return
  const now=ctx.currentTime
  if(now-lastSlide<.032)return
  lastSlide=now
  const s=Math.min(1,Math.max(.18,intensity)),g=stage>=9?1:stage>=6?2:stage>=3?1:0
  if(kind==='shift'){
   if(now-lastCloth<.065)return
   lastCloth=now
   noise({kind:'brown',type:'lowpass',freq:360,q:.4,vol:.015*s,dur:.12,attack:.055})
   noise({kind:'white',type:'bandpass',freq:600,q:.45,vol:.016*s,dur:.11,attack:.05})
   noise({kind:'white',type:'bandpass',freq:1100,q:.6,vol:.005*s,dur:.08,attack:.045})
   return
  }
  if(g===0)noise({kind:'white',type:'bandpass',freq:kind==='turn'?880:650,q:1.6,vol:.085*s,dur:.065,rate:kind==='turn'?1.15:1})
  else if(g===1){
   noise({kind:'brown',type:'lowpass',freq:kind==='turn'?760:620,q:.65,vol:.14*s,dur:.075,attack:.008})
   noise({kind:'white',type:'bandpass',freq:kind==='turn'?1050:820,q:.9,vol:.055*s,dur:.055})
  }
  else {
   noise({kind:'white',type:'bandpass',freq:kind==='turn'?2650:2050,q:2.8,vol:.068*s,dur:.062})
   if(kind==='turn')tone(1150,{type:'triangle',vol:.018*s,dur:.07,to:880})
  }
 }
 function hit(stage){
  if(!ready())return
  const now=ctx.currentTime
  if(now-lastHit<.11)return
  lastHit=now
  const g=stage>=9?1:stage>=6?2:stage>=3?1:0
  if(g===0){tone(175,{type:'triangle',vol:.08,dur:.14,to:90});noise({type:'bandpass',freq:520,q:1,vol:.09,dur:.1})}
  else if(g===1){tone(135,{type:'sine',vol:.08,dur:.17,to:70});noise({kind:'brown',type:'lowpass',freq:420,q:.6,vol:.08,dur:.12})}
  else {tone(860,{type:'triangle',vol:.07,dur:.22,to:540});tone(1275,{type:'square',vol:.02,dur:.16});noise({type:'bandpass',freq:3000,q:2,vol:.09,dur:.12})}
 }
 function fall(stage){
  if(!ready())return
  if(stage===9){
   noise({kind:'white',type:'bandpass',freq:380,toFreq:1400,q:.56,vol:.047,dur:2.08,attack:1.12})
   return
  }
  const g=stage>=9?1:stage>=6?2:stage>=3?1:0
  noise({kind:'white',type:'bandpass',freq:g===2?900:700,toFreq:g===2?260:180,q:.7,vol:.055,dur:.62,attack:.09})
  if(g===0){
   noise({kind:'white',type:'lowpass',freq:1800,toFreq:600,q:.5,vol:.12,dur:.45,delay:.48,attack:.02})
   noise({kind:'white',type:'bandpass',freq:2600,q:.8,vol:.035,dur:.28,delay:.48})
   tone(180,{type:'sine',vol:.035,dur:.35,to:70,delay:.48})
  }else if(g===1){
   noise({kind:'brown',type:'lowpass',freq:350,q:.5,vol:.11,dur:.3,delay:.55,attack:.02})
   tone(120,{type:'sine',vol:.06,dur:.22,to:60,delay:.55})
   noise({kind:'white',type:'highpass',freq:1600,q:.5,vol:.022,dur:.2,delay:.55})
  }else{
   noise({kind:'brown',type:'lowpass',freq:260,toFreq:90,q:.6,vol:.12,dur:.5,delay:.48,attack:.03})
   noise({kind:'white',type:'bandpass',freq:380,toFreq:180,q:.5,vol:.075,dur:.45,delay:.48})
   tone(85,{type:'sine',vol:.04,dur:.4,to:45,delay:.48})
  }
 }
 function crossing(stage){
  if(!ready())return
  // The carrier unlatches, turns, then settles on the next pair of rails.
  const [body,ring,air]=[[340,1320,940],[164,536,560],[410,1840,2050]][Math.floor(stage/3)]
  for(const [delay,gain] of [[0,1],[.095,.43],[2.04,.78]]){
   noise({kind:'brown',type:'bandpass',freq:body*2,q:1.7,vol:.089*gain,dur:.17,delay,attack:.004})
   tone(body,{vol:.046*gain,dur:.24,to:body*.68,attack:.005,delay})
   tone(ring,{vol:.014*gain,dur:stage<3?.68:stage<6?.19:.94,attack:.005,delay})
  }
  noise({kind:'white',type:'bandpass',freq:air*.5,toFreq:air*1.52,q:1.15,vol:.038,dur:1.92,attack:.79,delay:.12})
 }
 function doorPass(){
  if(!ready())return
  const t=ctx.currentTime
  song.gain.cancelScheduledValues(t)
  song.gain.setTargetAtTime(arrangement==='ending'?.72:.28,t,.24)
  song.gain.setTargetAtTime(.8,t+2.18,.68)
  // Let the last notes of the score open into a D major sixth.
  noise({kind:'white',type:'bandpass',freq:540,toFreq:1350,q:.8,vol:.029,dur:2.36,delay:.1,attack:.66})
  if(arrangement!=='ending')for(const [note,delay,vol] of [[50,.12,.039],[57,.27,.032],[62,.44,.037],[66,.57,.024],[71,.88,.019],[74,1.16,.015]]){
   tone(midi(note),{vol,dur:2.6,delay,attack:.19})
   tone(midi(note+12),{vol:vol*.23,dur:1.8,delay:delay+.09,attack:.06})
  }
  // Door closes with a soft low thud.
  noise({kind:'white',type:'lowpass',freq:1400,toFreq:220,q:.5,vol:.045,dur:.4,delay:1.52,attack:.04})
  noise({kind:'brown',type:'lowpass',freq:170,q:.7,vol:.07,dur:.4,delay:1.57,attack:.025})
  tone(73.42,{type:'sine',vol:.024,dur:.5,to:55,delay:1.54,attack:.025})
 }
 function click(){
  if(!ready())return
  tone(520,{type:'triangle',vol:.035,dur:.09})
 }
 function menuSlide(intensity=1){
  if(!ready())return
  const now=ctx.currentTime
  if(now-lastSlide<.032)return
  lastSlide=now
  const s=Math.min(1,Math.max(.2,intensity))
  noise({kind:'white',type:'bandpass',freq:650,q:1.5,vol:.052*s,dur:.06,attack:.01})
 }
 function menuGrip(){
  if(!ctx||muted)return
  if(ctx.state==='suspended'){ctx.resume().then(()=>{if(ready())menuGrip()});return}
  noise({freq:1350,q:1.3,vol:.09,dur:.065,attack:.003})
  tone(325,{type:'triangle',to:185,vol:.093,dur:.13,attack:.004})
 }
 function menuStep(){
  tone(735,{vol:.062,to:620,dur:.095,attack:.003})
  noise({freq:1980,vol:.043,dur:.043,attack:.002})
 }
 function menuSelect(locked=false){
  noise({freq:860,q:1.2,vol:.12,dur:.105,attack:.003})
  tone(230,{type:'triangle',vol:.085,to:138,dur:.16,attack:.004})
  tone(locked?185:587,{vol:.071,dur:.24,delay:.024,attack:.006})
  if(!locked)tone(880,{vol:.044,dur:.32,delay:.073,attack:.008})
 }
 function toggleMute(){
  muted=!muted
  try{localStorage.setItem('skyrod.mute',muted?'1':'0')}catch{}
  if(ctx&&master)master.gain.setTargetAtTime(muted?0:.9,ctx.currentTime,.03)
  return muted
 }
 function startMenu(){
  if(muted)return
  unlock()
  if(ctx)loadTrack('opening').catch(err=>console.warn('Menu preload failed',err))
 }
 for(const ev of ['pointerdown','pointerup','keydown','touchstart','touchend','click'])window.addEventListener(ev,unlock,{capture:true,passive:true})
 return {startMenu,unlock,tick,slide,hit,fall,crossing,doorPass,click,menuGrip,menuStep,menuSlide,menuSelect,toggleMute,muted:()=>muted}
})()
