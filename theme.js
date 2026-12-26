// A Thread of Sky · D Lydian · 4/4 · 75 BPM
const CloudTheme=(()=>{
 const beat=.8,bar=4*beat
 // Two pickups, a leap, then a soft resolution across the half-beat.
 const call=[[0,66,.37,.81],[.5,69,.4,.87],[1,76,1.14,1],[2.5,73,.36,.74],[3,74,1.33,.94]]
 const score=[
 [38,[50,57,64],call],
 [40,[52,59,68],[[1,68,.42,.78],[1.5,69,1.38],[3,71,.66,.75]]],
 [38,[54,57,61],[[0,69,1.4],[1.5,66,.42,.77],[2,64,1.48]]],
 [45,[52,57,62],[[0,62,2.06,.85]]],
 [38,[50,57,66],call],
 [40,[52,59,68],[[.75,68,.42,.8],[1.25,69,.43],[1.75,71,1.48]]],
 [45,[52,57,61],[[0,73,.88],[1,69,.43,.8],[1.5,64,1.14],[3,66,.79]]],
 [38,[50,57,64],[[0,62,2.64]]],

 [44,[52,59,64],[[.5,64,.4],[1,68,1.33],[2.5,71,.4,.74],[3,76,1.27]]],
 [45,[52,57,61],[[1,73,.8],[2,71,.39,.76],[2.5,69,1.36]]],
 [42,[50,57,62],[[0,66,.71],[1,69,.4,.82],[1.5,74,1.72]]],
 [40,[52,59,68],[[0,71,1.44],[1.5,68,.4],[2,64,1.03,.79]]],
 [38,[50,57,64],[[0,66,.37,.81],[.5,69,.39],[1,76,1.28],[2.5,78,.37,.8],[3,76,1.24]]],
 [47,[54,59,62],[[1,74,.77],[2,71,1.48]]],
 [40,[52,56,62],[[0,68,.42],[.5,71,.39],[1,76,1.31],[2.5,74,.42],[3,73,.84]]],
 [45,[52,57,61],[[0,69,2.08]]],

 [47,[54,59,62],[[0,71,1.28],[1.5,74,.4],[2,78,2.33]]],
 [45,[52,57,61],[[.75,76,.42,.73],[1.25,73,.55],[2,69,1.51]]],
 [40,[52,59,68],[[0,68,.4,.78],[.5,71,.4],[1,76,1.35],[2.5,78,.36,.83],[3,80,1.24]]],
 [38,[50,57,66],[[.5,81,1.93],[2.75,78,.46,.69],[3.25,74,.58,.75]]],
 [42,[50,57,61],[[0,73,1.35],[1.5,69,.43],[2,66,1.69]]],
 [40,[52,59,64],[[0,68,1.22],[1.5,71,.42],[2,76,1.59]]],
 [45,[52,57,62],[[0,74,.82],[1,73,.44,.73],[1.5,69,1.54]]],
 [45,[52,57,61],[[0,64,1.71,.69]]],

 [38,[50,57,64],call],
 [40,[52,59,68],[[1,68,.42,.8],[1.5,69,1.34],[3,71,.74,.77]]],
 [42,[50,57,61],[[0,69,.86],[1,66,.4],[1.5,64,1.36],[3,62,.78]]],
 [38,[50,57,66],[[0,69,2.36,.93]]],
 [40,[52,59,68],[[0,68,.39,.77],[.5,71,.42],[1,76,1.26],[2.5,73,.4,.8],[3,74,1.25]]],
 [45,[52,57,61],[[.75,69,.79],[1.75,66,.4],[2.25,64,1.32]]],
 [38,[50,57,64],[[0,62,2.86],[3,69,.45,.55],[3.5,74,1.82,.68]]],
 [38,[50,57,66],[]]
 ]
 const hz=n=>440*2**((n-69)/12)
 function create(ctx,dest){
  const bus=ctx.createGain(),hall=ctx.createConvolver(),wet=ctx.createGain()
  const damping=ctx.createBiquadFilter()
  damping.type='lowpass';damping.frequency.value=4100
  bus.connect(dest);bus.connect(damping);damping.connect(hall);hall.connect(wet);wet.connect(dest)
  wet.gain.value=1.06
  const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*4.8),ctx.sampleRate)
  let seed=2516
  for(let ch=0;ch<2;ch++){
   const data=ir.getChannelData(ch)
   for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const t=i/ctx.sampleRate-.038
    if(t>0)data[i]=(seed/2147483648-1)*Math.min(1,t*16)*Math.exp(-1.32*t)
   }
  }
  hall.buffer=ir
  const waves=new Map()
  function wave(type,n){
   const key=type
   if(waves.has(key))return waves.get(key)
   const spec={
    felt:[1,.39,.135,.065,.032,.016], reed:[1,.081,.105,.033,.024,.009],
    organ:[1,.31,.14,.145,.028,.04,.012,.016], bow:[1,.52,.27,.14,.065,.052,.035,.019],
    pluck:[1,.56,.24,.17,.093,.047,.02,.019], air:[1,.135,.068,.022]
   }
   const partials=spec[type]
   const w=ctx.createPeriodicWave(new Float32Array(partials.length+1),Float32Array.from([0,...partials]))
   waves.set(key,w);return w
  }
  function voice(n,t,d,v,type,pan=0,attack=.02,release=1,ratio=1,cents=0){
   const osc=ctx.createOscillator(),env=ctx.createGain(),pos=ctx.createStereoPanner()
   pos.pan.value=pan
   if(type!=='sine')osc.setPeriodicWave(wave(type,n))
   osc.frequency.value=hz(n)*ratio
   const sustained=attack>=.14
   osc.detune.setValueAtTime(cents+(sustained?-5:2),t)
   osc.detune.linearRampToValueAtTime(cents,t+attack)
   if(sustained){
    for(let k=1;k*.18<d+release;k++)
     osc.detune.linearRampToValueAtTime(cents+1.9*Math.sin(k*2.55+n),t+attack+.18*k)
   }
   env.gain.setValueAtTime(0,t)
   env.gain.linearRampToValueAtTime(v,t+attack)
   env.gain.exponentialRampToValueAtTime(v*(sustained?.82:.22),t+Math.max(attack+.02,d))
   env.gain.exponentialRampToValueAtTime(.000008,t+d+release)
   osc.connect(env);env.connect(pos);pos.connect(bus)
   osc.start(t);osc.stop(t+d+release+.03)
   osc.onended=()=>{osc.disconnect();env.disconnect();pos.disconnect()}
  }
  function harp(n,t,v,pan){
   const life=Math.min(3.7,1.23*2**((69-n)/31))
   const pluck=.198+.023*Math.sin(n*2.35)
   for(let i=1;i<=7;i++){
    const weight=Math.sin(Math.PI*i*pluck)/(Math.sin(Math.PI*pluck)*i**1.62)
    if(Math.abs(weight)<.013)continue
    const ratio=i*Math.sqrt(1+.00011*(i*i-1))
    voice(n,t,life/(1+.32*(i-1)**1.45),v*Math.abs(weight),'sine',pan,.004+.005/i,1.72/i,ratio)
   }
   voice(n,t+.014,life*.92,.27*v,'sine',-pan*.58,.027,1.6,1,-3.2)
   voice(n,t,.046,.08*v,'pluck',pan,.003,.091,1.96)
  }
  function playBar(index,scene,t){
   const i=index%score.length,[bass,chord,melody]=score[i]
   const grass=scene===1,iron=scene===2,sky=scene===3
   const at=b=>t+beat*b
   const level=i===31?.48:i<4?.82:i>=16&&i<23?1.04:.92
   const quiet=i%4===3
   // Let the opening call stand on its own before the two inner voices enter.
   if(i!==0){
    voice(bass,t,2.15,.043*level,iron?'bow':'air',-.12,.19,1.23)
    for(const j of [0,2]){
     voice(chord[j],t+.11*j,2.54,(sky?.013:.016)*level,'air',j?.36:-.4,.48,1.61)
    }
   }
   function touch(n,b,g,pan){
    if(sky)harp(n,at(b),g*.84,pan)
    else voice(n,at(b),grass?.73:1.1,g,grass?'pluck':'felt',pan,.013,.91)
   }
   if(i===0)touch(50,1.02,.035,-.33)
   if(i!==31){
    if(quiet){
     touch(chord[0],1.52,.027,-.38)
     touch(chord[1],2.06,.025,.08)
     touch(chord[2],2.6,.022,.33)
    }else if(i!==0){
     touch(chord[1],i%2?.51:1,.029*level,-.33)
     touch(chord[0],2.04,.026*level,.28)
     if(grass||sky)touch(chord[2],i%2?3.48:2.53,.021,.34)
     if(iron)touch(bass+12,3.46,.023,-.32)
    }
   }
   for(const [b,n,len,k=1] of melody){
    const time=at(b)+.026,d=beat*len,v=k*(i===31?.7:1)
    if(sky){
     harp(n,time,.091*v,0)
     if(len>1)voice(n,time+.025,d,.012*v,'air',.18,.27,.87)
    }else{
     const gain=grass?.066:iron?.079:.083
     voice(n,time,d,gain*v,grass?'reed':'felt',0,grass?.14:.012,grass?.43:.92)
     if(!grass)voice(n,time+.004,d*.42,.019*v,'sine',.09,.01,.47,iron?2.008:2.001)
     if(len>1)voice(n,time+.029,d*.92,.018*v,'air',-.09,.21,.85,1,-3)
    }
   }
  }
  let next=0,start=0
  function update(scene){
   if(!start)start=ctx.currentTime+.08
   const t=ctx.currentTime
   if(start+next*bar<t-.12)next=Math.ceil((t-start)/bar)
   while(start+next*bar<t+.22){
    playBar(next,scene,Math.max(t+.003,start+next*bar))
    next++
   }
  }
  return {playBar,update,reset(){start=next=0}}
 }
 return {create,bar}
})()
