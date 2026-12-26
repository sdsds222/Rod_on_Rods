// A Thread of Sky · D major, felt piano · 4/4 · 75 BPM
const FeltTheme=(()=>{
 const beat=.8,bar=4*beat
 // Two pickups, a leap, then a soft resolution across the half-beat.
 const call=[[0,66,.37,.81],[.5,69,.45,.87],[1,74,1.32,.95],[2.5,73,.36,.74],[3,74,1.33,.94]]
 const score=[
 [38,[50,57,64],call],
 [40,[52,59,67],[[1,67,.42,.78],[1.5,69,1.38],[3,71,.66,.75]]],
 [38,[54,57,61],[[0,69,1.4],[1.5,66,.42,.77],[2,64,1.48]]],
 [45,[52,57,62],[[0,62,2.06,.85]]],
 [38,[50,57,66],call],
 [40,[52,59,67],[[.75,67,.42,.8],[1.25,69,.43],[1.75,71,1.48]]],
 [45,[52,57,61],[[0,73,.88],[1,69,.43,.8],[1.5,64,1.14],[3,66,.79]]],
 [38,[50,57,64],[[0,62,2.64]]],

 [43,[52,59,64],[[.5,64,.4],[1,67,1.33],[2.5,71,.4,.74],[3,76,1.27]]],
 [45,[52,57,61],[[1,73,.8],[2,71,.39,.76],[2.5,69,1.36]]],
 [42,[50,57,62],[[0,66,.71],[1,69,.4,.82],[1.5,74,1.72]]],
 [40,[52,59,67],[[0,71,1.43],[1.5,67,.4],[2,64,1.03,.79]]],
 [38,[50,57,64],[[0,66,.37,.81],[.5,69,.39],[1,76,1.28],[2.5,78,.37,.8],[3,76,1.24]]],
 [47,[54,59,62],[[1,74,.77],[2,71,1.48]]],
 [40,[52,55,62],[[0,67,.42],[.5,71,.39],[1,76,1.31],[2.5,74,.42],[3,73,.84]]],
 [45,[52,57,61],[[0,69,2.08]]],

 [47,[54,59,62],[[0,71,1.28],[1.5,74,.4],[2,78,2.33]]],
 [45,[52,57,61],[[.75,76,.42,.73],[1.25,73,.55],[2,69,1.51]]],
 [40,[52,59,67],[[0,67,.4,.78],[.5,71,.4],[1,76,1.35],[2.5,78,.36,.83],[3,76,1.24]]],
 [38,[50,57,66],[[.5,74,1.93],[2.75,73,.46,.69],[3.25,71,.58,.75]]],
 [42,[50,57,61],[[0,73,1.35],[1.5,69,.43],[2,66,1.69]]],
 [40,[52,59,64],[[0,67,1.22],[1.5,71,.42],[2,76,1.59]]],
 [45,[52,57,62],[[0,74,.82],[1,73,.43,.73],[1.5,69,1.54]]],
 [45,[52,57,61],[[0,64,1.71,.69]]],

 [38,[50,57,64],call],
 [40,[52,59,67],[[1,67,.42,.8],[1.5,69,1.34],[3,71,.74,.77]]],
 [42,[50,57,61],[[0,69,.86],[1,66,.4],[1.5,64,1.36],[3,62,.78]]],
 [38,[50,57,66],[[0,69,2.36,.93]]],
 [40,[52,59,67],[[0,67,.39,.77],[.5,71,.42],[1,76,1.26],[2.5,73,.4,.8],[3,74,1.25]]],
 [45,[52,57,61],[[.75,69,.79],[1.75,66,.4],[2.25,64,1.32]]],
 [38,[50,57,64],[[0,62,2.86],[3,69,.45,.55],[3.5,74,1.82,.67]]],
 [45,[52,57,61],[[0,73,1.3,.74],[1.5,71,.48,.68],[2,69,1.12,.75],[3.5,64,.48,.65]]]
 ]
 const hz=n=>440*2**((n-69)/12)
 function create(ctx,dest){
  const bus=ctx.createGain(),hall=ctx.createConvolver(),wet=ctx.createGain()
  const damping=ctx.createBiquadFilter()
  damping.type='lowpass';damping.frequency.value=4100
  bus.connect(dest);bus.connect(damping);damping.connect(hall);hall.connect(wet);wet.connect(dest)
  wet.gain.value=.36
  const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*3.2),ctx.sampleRate)
  let seed=2516
  for(let ch=0;ch<2;ch++){
   const data=ir.getChannelData(ch)
   for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const t=i/ctx.sampleRate-.038
    if(t>0)data[i]=(seed/2147483648-1)*Math.min(1,t*16)*Math.exp(-2*t)
   }
  }
  hall.buffer=ir
  function piano(n,t,hold,level){
   const position=ctx.createStereoPanner()
   position.pan.value=(n-60)*.012
   position.connect(bus)
   const f=hz(n)
   const life=1.55*2**((60-n)/38)
   const weights=[1,.31,.102,.048,.021,.009]
   for(let i=0;i<weights.length;i++){
    const k=i+1,osc=ctx.createOscillator(),env=ctx.createGain()
    osc.frequency.value=f*k*Math.sqrt(1+.00013*(k*k-1))
    const v=level*weights[i],attack=.016/k+.004
    const decay=life/(1+i*.84)
    const release=Math.min(hold+.14,decay*4)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(v,t+attack)
    env.gain.exponentialRampToValueAtTime(v*Math.exp(-release/decay),t+release)
    env.gain.exponentialRampToValueAtTime(.000001,t+release+.83)
    osc.connect(env);env.connect(position)
    osc.start(t);osc.stop(t+release+.84)
   }
  }
  function playBar(i,scene,t){
   const [root,[a,b,c],line]=score[i]
   piano(root,t,2.75,.042)
   piano(b,t+.55*beat,1.55,.024)
   piano(c,t+1.04*beat,1.45,.019)
   piano(a,t+2*beat,1.7,.032)
   piano(b,t+2.54*beat,1.2,.021)
   if(i%4!==3)piano(c,t+3.03*beat,1,.017)
   for(const [j,[start,n,length,vel=.88]] of line.entries()){
    const gap=(line[j+1]?.[0]??4)-start
    piano(n,t+start*beat+.018,Math.max(length,Math.min(gap,2.4))*beat,.082*vel*2**((66-n)/40))
   }
  }
  return {playBar}
 }
 return {create,bar}
})()
