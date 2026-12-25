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
  if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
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
 function tick(dt,stage,menu=false){
  if(!ctx||ctx.state!=='running')return
  const g=stage>=6?2:stage>=3?1:0
  if(menu!==menuOn){
   menuOn=menu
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
    else birdCall()
   }
  }
 }
 function slide(kind,stage,intensity=1){
  if(!ready())return
  const now=ctx.currentTime
  if(now-lastSlide<.032)return
  lastSlide=now
  const s=Math.min(1,Math.max(.18,intensity)),g=stage>=6?2:stage>=3?1:0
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
  const g=stage>=6?2:stage>=3?1:0
  if(g===0){tone(175,{type:'triangle',vol:.08,dur:.14,to:90});noise({type:'bandpass',freq:520,q:1,vol:.09,dur:.1})}
  else if(g===1){tone(135,{type:'sine',vol:.08,dur:.17,to:70});noise({kind:'brown',type:'lowpass',freq:420,q:.6,vol:.08,dur:.12})}
  else {tone(860,{type:'triangle',vol:.07,dur:.22,to:540});tone(1275,{type:'square',vol:.02,dur:.16});noise({type:'bandpass',freq:3000,q:2,vol:.09,dur:.12})}
 }
 function fall(stage){
  if(!ready())return
  const g=stage>=6?2:stage>=3?1:0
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
 function chantVoice(freq,delay,dur,vol,formants,detune=0){
  if(!ready())return
  const t=ctx.currentTime+delay,freq0=freq*(1+detune)
  const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(freq0,t)
  o.frequency.exponentialRampToValueAtTime(freq0*.94,t+dur)
  const vib=ctx.createOscillator(),vg=ctx.createGain()
  vib.frequency.value=4.4+Math.random()*1.2;vg.gain.value=freq0*.008
  vib.connect(vg);vg.connect(o.frequency);vib.start(t);vib.stop(t+dur+.1)
  const env=ctx.createGain()
  env.gain.setValueAtTime(.0001,t)
  env.gain.exponentialRampToValueAtTime(vol,t+dur*.3)
  env.gain.setValueAtTime(vol,t+dur*.64)
  env.gain.exponentialRampToValueAtTime(.0001,t+dur)
  env.connect(song)
  for(const [f,q,amp] of formants){
   const fNode=ctx.createBiquadFilter();fNode.type='bandpass';fNode.frequency.value=f;fNode.Q.value=q
   const g=ctx.createGain();g.gain.value=amp;o.connect(fNode);fNode.connect(g);g.connect(env)
  }
  o.start(t);o.stop(t+dur+.05)
  o.onended=()=>{o.disconnect();env.disconnect();vib.disconnect()}
 }
 function doorPass(){
  if(!ready())return
  // Door opens: low rolling air and an eerie hollow fifth.
  noise({kind:'brown',type:'bandpass',freq:190,toFreq:105,q:1.1,vol:.082,dur:1.12,delay:.18,attack:.3})
  tone(84,{type:'triangle',vol:.036,dur:1.05,to:52,delay:.22,attack:.25,cut:420})
  noise({kind:'white',type:'bandpass',freq:900,toFreq:1500,q:2,vol:.016,dur:1.02,delay:.26,attack:.32})
  tone(130.8,{type:'sine',vol:.016,dur:1.5,delay:.38,attack:.32,cut:600})
  tone(196,{type:'sine',vol:.008,dur:1.2,delay:.46,attack:.28,cut:700})
  // Hollow, wordless low choir in C minor.
  chantVoice(65.41,.42,2.65,.18,[[350,8,.95],[740,10,.58],[2480,11,.18]],-.004)
  chantVoice(65.41,.42,2.65,.15,[[350,8,.95],[740,10,.58],[2480,11,.18]],.004)
  chantVoice(77.78,.61,2.45,.13,[[430,9,.9],[900,10,.52],[2600,11,.16]],-.003)
  chantVoice(98,.83,2.15,.09,[[500,9,.85],[1080,10,.5],[2700,11,.14]],.003)
  // Door closes with a soft low thud.
  noise({kind:'white',type:'lowpass',freq:1400,toFreq:220,q:.5,vol:.045,dur:.4,delay:1.52,attack:.04})
  noise({kind:'brown',type:'lowpass',freq:170,q:.7,vol:.07,dur:.4,delay:1.57,attack:.025})
  tone(72,{type:'sine',vol:.05,dur:.5,to:38,delay:1.54,attack:.025})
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
  noise({kind:'white',type:'bandpass',freq:650,q:1.5,vol:.027*s,dur:.06,attack:.01})
 }
 function menuSelect(){
  if(!ready())return
  tone(520,{type:'sine',vol:.028,dur:.12,attack:.015})
  tone(740,{type:'sine',vol:.022,dur:.16,delay:.055,attack:.015})
 }
 function toggleMute(){
  muted=!muted
  try{localStorage.setItem('skyrod.mute',muted?'1':'0')}catch{}
  if(ctx&&master)master.gain.setTargetAtTime(muted?0:.9,ctx.currentTime,.03)
  return muted
 }
 for(const ev of ['pointerdown','keydown','touchstart'])window.addEventListener(ev,unlock,{capture:true,passive:true})
 return {unlock,tick,slide,hit,fall,doorPass,click,menuSlide,menuSelect,toggleMute,muted:()=>muted}
})()
