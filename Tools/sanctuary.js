// Where the Clouds End · Sanctuary arrangement · D minor · 3/4 · 64 BPM
// The Web Audio clock keeps the four orchestrations on one score.
const Sanctuary=(()=>{
 const beat=60/64,bar=3*beat
 // Bass, open chord voicing, then [beat, pitch, length, velocity].
 const A=[
 [38,[50,57,64,65],[[0,69,1.35],[1.5,76,.43,.74],[2,77,1.72]]],
 [34,[53,57,62,65],[[1,72,.82],[2,69,.76,.74]]],
 [31,[50,58,62,69],[[0,70,1.7],[2,67,.76]]],
 [33,[52,55,62,64],[[0,64,1.25],[1.5,67,.52,.72],[2,61,.85]]],
 [38,[53,57,62,64],[[0,62,1.45],[1.5,69,.46,.7],[2,74,1.5]]],
 [36,[52,55,62,67],[[.75,72,.48],[1.5,67,1.24]]],
 [34,[50,57,60,65],[[0,65,1.45],[1.5,64,.52],[2,60,.85,.73]]],
 [33,[52,57,61,67],[[0,61,1.9]]]
 ]
 const B=[
 [31,[50,58,65,69],[[0,74,1.52],[1.75,77,.4,.7],[2.25,81,1.65]]],
 [36,[52,58,62,67],[[1,79,.85],[2,76,.82]]],
 [41,[53,57,64,69],[[0,77,2.22],[2.5,72,.45,.6]]],
 [40,[52,55,58,62],[[0,70,1.22],[1.5,67,1.16]]],
 [39,[51,58,62,67],[[0,67,.75],[1,70,.92],[2,74,1.48]]],
 [38,[50,57,62,65],[[.75,69,.5,.6],[1.5,65,1.4]]],
 [34,[53,57,62,65],[[0,64,1.32],[1.5,65,.48],[2,69,.77]]],
 [33,[52,55,61,64],[[0,67,.88],[1,64,1.68]]]
 ]
 const repeat=A.map(([b,c,m],i)=>[b,c,i===3?[[0,64,2]]:i===7?[[0,64,.78],[1,61,1.28]]:m])
 const coda=[
 A[0],A[1],B[4],B[5],
 [31,[50,58,62,65],[[0,70,1.33],[1.5,69,.48],[2,67,.88]]],
 [33,[52,57,61,67],[[0,64,1.65],[2,61,.84]]],
 [38,[50,57,64,65],[[0,62,3.7],[1.5,69,1.3,.43]]],
 [38,[50,57,62,64],[]]
 ]
 const score=[...A,...repeat,...B,...coda]
 const hz=n=>440*2**((n-69)/12)
 function create(ctx,dest){
  const bus=ctx.createGain(),hall=ctx.createConvolver(),wet=ctx.createGain()
  const damping=ctx.createBiquadFilter()
  damping.type='lowpass';damping.frequency.value=4100
  bus.connect(dest);bus.connect(damping);damping.connect(hall);hall.connect(wet);wet.connect(dest)
  wet.gain.value=2.08
  // Two softened, off-centre early reflections, followed by the hall tail.
  
  for(const [time,pan,amount] of [[beat*.75,-.65,.09],[beat*1.5,.67,.06]]){
   const delay=ctx.createDelay(2),pos=ctx.createStereoPanner(),level=ctx.createGain()
   pos.pan.value=pan;delay.delayTime.value=time;level.gain.value=amount
   damping.connect(delay);delay.connect(pos);pos.connect(level);level.connect(dest)
   
  }
  const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*5.8),ctx.sampleRate)
  let seed=2516
  for(let ch=0;ch<2;ch++){
   const data=ir.getChannelData(ch)
   for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const t=i/ctx.sampleRate-.038
    if(t>0)data[i]=(seed/2147483648-1)*Math.min(1,t*16)*Math.exp(-1.08*t)
   }
  }
  hall.buffer=ir
  const waves=new Map()
  function wave(type,n){
   const key=type==='choir'?type+n:type
   if(waves.has(key))return waves.get(key)
   const spec={
    felt:[1,.39,.135,.065,.032,.016], reed:[1,.081,.105,.033,.024,.009],
    organ:[1,.31,.14,.145,.028,.04,.012,.016], bow:[1,.52,.27,.14,.065,.052,.035,.019],
    pluck:[1,.56,.24,.17,.093,.047,.02,.019], air:[1,.135,.068,.022]
   }
   const partials=spec[type]||Array.from({length:22},(_,i)=>{
    const f=hz(n)*(i+1),form=(center,width)=>Math.exp(-(((f-center)/width)**2))
    return (.72+2.2*form(520,147)+1.75*form(1020,162)+.47*form(2440,260))/(i+1)
   })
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
  function bell(n,t,v,pan,metal=false){
   const modes=metal?[[1,1,2.7],[2.012,.27,1.64],[2.78,.09,.94],[4.09,.06,.66]]:[[1,1,1.73],[2.004,.23,1.47],[3.008,.084,.72],[5.41,.027,.32]]
   for(const [r,k,d] of modes)voice(n,t,d,v*k,'sine',pan,.023,1.72,r)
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
  // The nave opens immediately so even the shortest climb hears the full colour.
  function playBar(index,scene,t){
   const i=index%32
   const [bass,chord,melody]=score[i]
   const tide=i<8?.83:i<16?.66:i<24?.98:i<30?1.04:i===30?.9:.53
   const ending=i>=30
   const d=ending?3.52:2.79
   const ch=ending?[50,57,62,66]:chord
   voice(bass,t,d,.055*tide,'organ',0,.24,2.1)
   if(i%4===0||ending)voice(bass-12,t,d,.036*tide,'sine',0,.4,2.2)
   for(const [j,n] of ch.entries()){
    const side=[-.56,.38,-.25,.57][j]
    const strength=tide*(j===3?.015:.021)
    voice(n,t+j*.036,d,strength,'organ',side*.56,.44,2.4,1,-3)
    voice(n,t+.06*j,d+.14,strength*1.28,'choir',side,.68,2.8,1,4.6*side)
    voice(n,t+.14+.03*j,d+.18,strength*.87,'choir',-side,.86,2.87,1,-8*side)
   }
   // Soft harp rolls at the beginning of phrases, cathedral chimes at cadences.
   if(i%2===0||i===31)ch.forEach((n,k)=>harp(n,t+.05+k*.095,.031*tide,-.5+k*.25))
   if(i%8===0||i===30)bell(74,t+.025,.014,.42)
   if(i===31)bell(81,t+.45,.009,-.42)
   for(const [b,n,length,k=1] of melody){
    const at=t+b*beat+.043,v=k*(.72+.28*tide)
    const len=length*beat
    harp(n,at,.050*v,-.06)
    voice(n,at,len,.042*v,'organ',.07,.145,1.46)
    if(len>.68){
     voice(n-12,at+.09,len,.029*v,'choir',-.19,.32,1.8)
     voice(n,at+.08,len,.015*v,'air',.33,.23,1.32,1,3.8)
    }
   }
  }
  return {playBar}
 }
 return {create,bar}
})()
