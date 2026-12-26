// Freight interchange above molten rock at dusk.
const station=new T.Scene(),trains=[]
const railSky=new T.Mesh(new T.SphereGeometry(370,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;
 void main(){
   vec3 d=normalize(ray);
   float sun=distance(d,normalize(vec3(-.39,.16,-1.)));
   vec3 c=mix(vec3(1.,.61,.38),vec3(.41,.34,.54),smoothstep(.02,.45,d.y));
   c=mix(c,vec3(.09,.17,.34),smoothstep(.4,1.,d.y));
   gl_FragColor=vec4(c+vec3(.95,.72,.38)*(.18*exp(-6.*sun)+1.-smoothstep(.08,.082,sun)),1.);
 }`
}))
railSky.renderOrder=-1000
const stationTracks=new T.Group()
function batchYard(root,parent=station){
 root.updateMatrixWorld(true)
 const sets=new Map()
 root.traverse(m=>{
   if(!m.isMesh)return
   const key=m.geometry.id+'-'+m.material.id
   if(!sets.has(key))sets.set(key,[])
   sets.get(key).push(m)
 })
 for(const list of sets.values()){
   const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
   list.forEach((o,i)=>batch.setMatrixAt(i,o.matrixWorld))
   batch.frustumCulled=false;parent.add(batch)
 }
}
function makeStation(){
 const dark='#202a3b',steel='#46536a',red='#b74930',lamp='#ffca6a',concrete='#777080'
 station.fog=new T.FogExp2(0xd77b60,.022)
 station.add(railSky,new T.HemisphereLight(0xffddd0,0xff6932,1.04))
 const light=new T.DirectionalLight(0xffb46c,1.25);light.position.set(-18,9,-16);station.add(light)
 const city=new T.Group(),trackBed=new T.Group()
 const block=(...args)=>box(city,...args)
 const channel=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShaderMaterial({
 uniforms:{clock},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 q;uniform float clock;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vnoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
  }
  void main(){
    vec2 uv=q*.32;
    uv.y+=clock*.18;
    uv+=.1*sin(uv.yx*2.1+clock*.4);
    float n=vnoise(uv)*.7+vnoise(uv*2.3)*.3;
    n+=.12*sin(uv.x*1.7+clock*1.3)+.1*cos(uv.y*2.4-clock*1.1);
    vec3 dark=vec3(.38,.07,.01),orange=vec3(.95,.4,.02),yellow=vec3(1.,.82,.1);
    vec3 c=mix(dark,orange,smoothstep(.32,.48,n));
    c=mix(c,yellow,smoothstep(.48,.7,n));
    float glow=.5+.5*sin(clock*2.4+n*20.);
    c*=1.+.3*glow;
    c=mix(c,vec3(.52,.18,.11),smoothstep(19.,53.,abs(q.y-16.))*.85);
    gl_FragColor=vec4(c,1.);
  }`
 }))
 channel.rotation.x=-PI/2;channel.position.y=riverY;station.add(channel)
 for(let i=0;i<100;i++){
   const a=i*2.4,r=46+17*sin(i*3.7)**2,h=11+19*sin(i*9.4)**2,x=r*cos(a),z=r*sin(a)-16
   if(abs(x)<20&&abs(z+16)<37)continue
   block(x,h/2-9,z,5,h,5,i%2?steel:dark)
   block(x,h-8,z,2,2,2,steel)
   for(let j=0;j<5;j++)block(x,h-10-j*2,z+Math.sign(-z-16)*2.51,3,.26,.04,j%3?dark:lamp,true)
 }
 for(const k of [-1,1]){
   block(k*16,-6.6,-15,18,4,130,concrete)
   block(k*7.1,-4.5,-15,.28,.42,130,dark)
   for(const x of [9,12.6,16]){
     for(const s of [-1,1])box(trackBed,k*x+s*.68,-4.29,-15,.11,.17,130,steel)
     for(let z=-76;z<48;z+=.89)box(trackBed,k*x,-4.44,z,2.16,.14,.24,dark)
   }
   for(let z=-66;z<42;z+=9){
     const x=k*7.35
     block(x,-.62,z,.19,8,.19,dark)
     block(k*10.1,3.2,z,5.9,.18,.16,steel)
     block(x,2.85,z,.41,.2,.41,lamp,true)
     for(const s of [9,12.6])block(k*s,2.97,z-4.5,.038,.042,9,dark)
     for(let j=0;j<6;j++)block(k*7.24,-4.25,z+j*1.5,.31,.12,.8,lamp,true)
     block(k*21,-1,z,6,7,8.8,steel)
     block(k*21,2.6,z,6.6,.3,9,red)
     for(let j=0;j<5;j++)block(k*17.98,.38,z+j*1.7-3.5,.05,1.3,1.32,j%3?lamp:dark,true)
     block(k*16,-3.2,z,2.6,2.1,8,z%2?red:'#266978')
     for(let j=0;j<13;j++)block(k*14.67,-3.2,z+j*.59-3.55,.09,2,.11,steel)
   }
   const train=new T.Group();stationTracks.add(train);trains.push(train)
   train.position.x=k*9;train.rotation.y=k>0?PI:0
   for(let j=0;j<6;j++){
     const z=-j*6.4
     box(train,0,-2.91,z,2.21,1.99,6.1,k<0?red:'#357786')
     box(train,0,-1.87,z,2.27,.18,6.12,steel)
     box(train,0,-3.11,z,2.26,.18,6.15,'#ffe8bb')
     for(let m=0;m<5;m++)box(train,0,-2.5,z-2.26+m*1.13,2.24,.64,.81,m===1?dark:lamp,true)
     for(const s of [-1,1])box(train,0,-4,z+s*2,1.95,.4,1.33,dark)
   }
   box(train,0,-2.5,3.06,1.88,.66,.05,dark)
   for(const s of [-1,1])box(train,.76*s,-3.35,3.07,.26,.23,.07,'#fff5bb',true)
 }
 batchYard(city)
 batchYard(trackBed,stationTracks)
 station.add(stationTracks)
}
function updateStation(preview=false){
 stationTracks.visible=!preview
 if(!station.children.length)makeStation()
 station.position.z=lakeOffset
 trains.forEach((train,i)=>train.position.z=-16+(i?1:-1)*(60-(now*6+i*47)%120))
}

// Every spare pole uses the same length, pivot and projected contact test as the player.
const [ready,good,bad,latchReady]=['#ffbd42','#24ffa1','#ff3146','#37b77b'].map(color=>new T.MeshBasicMaterial({color}))
const rejectLine=new T.MeshBasicMaterial({color:'#ff4646',side:T.DoubleSide,depthTest:true})
// A single striped casing avoids coplanar paint and keeps the white bearing line clear.
const crossingPaint=new T.ShaderMaterial({
 vertexShader:`varying vec3 local;varying float shade;
 void main(){
   local=position;shade=.72+.28*max(dot(normal,vec3(0.,.92,.38)),0.);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec3 local;varying float shade;
 void main(){
   float phase=abs(local.x)*6.6+local.z*.17;
   float d=abs(fract(phase)-.5);
   float aa=clamp(fwidth(phase)*.6,.001,.24);
   vec3 paint=mix(vec3(.9,.096,.10),vec3(1.,.97,.88),smoothstep(.25-aa,.25+aa,d));
   gl_FragColor=vec4(paint*shade,1.);
 }`
})
function crossingArm(o){
 const casing=new T.Mesh(cube,crossingPaint)
 casing.scale.set(2*H,.204,.297);o.add(casing)
 box(o,0,-.114,0,2*H,.034,.231,'#394755')
 for(const k of [-1,1]){
   box(o,k*(H-.062),0,0,.148,.236,.33,'#293747')
   tube(o,k*(H-.19),.112,0,.06,.158,'#263042',.158,true)
   tube(o,k*(H-.19),.155,0,.036,.107,'#ff4c18',.107,true)
 }
}
function buildSwitchyard(layout,parent){
  const initial=stack(layout)
  for(const b of layout.bars){
    const o=b.mesh=new T.Group(),q=b.pose
    parent.add(o)
    const [x,z]=point(q,0)
    if(b.control==='rotate'||b.control==='translate'){
      if(layout.n<9)b.column=b.control==='rotate'
        ?tube(parent,x,-4.5,-z,9.0,.14,'#36434b',.14,true)
        :tube(parent,x,-.52,-z,1.04,.14,'#111820',.14,true)
      b.collar=tube(parent,x,-.10,-z,.16,.39,'#293853',undefined,true)
      if(b.control==='rotate')b.turntable=rotateIndicator(parent,x,z,layout.n>=9)
      else b.collarCap=tube(parent,x,-.015,-z,.055,.31,layout.n>=9?'#97e1ff':'#ffb73e',undefined,true)
    }
    if(b.control==='translate'){
      const axis=b.slideAxis,span=b.slideMax-b.slideMin
      const cx=b.home.x+axis.x*(b.slideMin+span/2),cz=b.home.z+axis.z*(b.slideMin+span/2)
       const guide=box(parent,cx,-.18,-cz,span+.35,.075,.2,layout.n>=9?'#7398bc':'#59656a')
       guide.rotation.y=Math.atan2(axis.z,axis.x)
       if(layout.n<9)for(const t of [0,1]){
         const px=b.home.x+axis.x*(b.slideMin+span*t),pz=b.home.z+axis.z*(b.slideMin+span*t)
         tube(parent,px,-4.55,-pz,8.8,.085,'#36434b',.085,true)
       }
       for(const end of [b.slideMin,b.slideMax]){
        const ex=b.home.x+axis.x*end,ez=b.home.z+axis.z*end
        box(parent,ex,-.11,-ez,.18,.19,.48,layout.n>=9?'#dceeff':'#a96b39')
      }
    }
    if(layout.n>=9)chromePipe(o,0,0,2*H,.137)
    else if(b.control==='rotate')crossingArm(o)
   else{
    const barMetal=layout.n>=9?'#367abe':b.control==='translate'?'#cf9142':'#169eff'
    for(const k of [-1,1]){
     tube(o,k*2.54,0,0,.47,.125,'#eff9ff')
     tube(o,k*2.52,0,0,.16,.132,'#1455b2')
     const grip=tube(o,k*H,0,0,.24,.184,'#092b55',.184,true)
     const ring=tube(o,k*H,.135,0,.045,.14,'#50eaff',.14,true)
     ring.material=signalBlue
     tube(o,k*H,.166,0,.028,.067,'#103766',.067,true)
   }
    tube(o,0,0,0,4.64,.111,barMetal)
   }
   b.lineMaterial=markMaterial.clone();b.lineMaterial.depthTest=true
   b.line=new T.Mesh(markGeo,b.lineMaterial)
   b.line.rotation.x=-PI/2;b.line.scale.set(2*H,.127,1)
   b.line.position.y=.14;b.line.renderOrder=5;o.add(b.line)
   b.weight=new T.Group();o.add(b.weight)
   b.light=tube(b.weight,0,0,0,.17,.12,'#ffdc72')
   b.marks=[-1,1].map(()=>box(o,0,.136,0,.055,.062,.22,'#fff',true))
   for(const mark of b.marks){mark.material.depthTest=false;mark.renderOrder=2016}
   showBar(b,q,initial)
 }
}
const signalBlue=new T.MeshBasicMaterial({color:'#64f5ff'})
// Logical dependency order does not change world height or picking.
function barHeight(){return railY}
function rotateIndicator(parent,x,z,sky){
 const g=new T.Group();parent.add(g);g.position.set(x,0,-z)
 mesh(g,new T.CylinderGeometry(.54,.61,.12,24),'#344451',0,-.08,0,true)
 mesh(g,new T.CylinderGeometry(.43,.43,.035,24),sky?'#316ea7':'#a26b2a',0,-.012,0,true)
 const ring=mesh(g,new T.TorusGeometry(.34,.035,8,28),sky?'#d7f6ff':'#f4bd58',0,.012,0,true)
 ring.rotation.x=PI/2
 return g
}
// Brass railway key with a pierced bow, stepped bit and a red enamel collar.
const relayKeyGeometry=(()=>{
 const shape=new T.Shape()
 const join=Math.asin(.077/.34)
 shape.absarc(-.39,0,.34,join,2*PI-join,false)
 for(const [x,y] of [[.33,-.077],[.33,-.283],[.44,-.283],[.44,-.176],[.54,-.176],[.54,-.32],[.68,-.32],[.68,-.077],[.75,-.077],[.75,.077]])shape.lineTo(x,y)
 shape.closePath()
 const hole=new T.Path()
 hole.absarc(-.39,0,.214,0,2*PI,true);shape.holes.push(hole)
 const geo=new T.ExtrudeGeometry(shape,{depth:.112,bevelThickness:.023,bevelSize:.019,bevelSegments:2,curveSegments:18})
 geo.translate(0,0,-.056)
 return geo
})()
const brassKey=new T.MeshPhongMaterial({color:'#ffbe34',emissive:'#753400',specular:'#fff4a1',shininess:26})
function buildRelayKey(o){
 o.add(new T.Mesh(relayKeyGeometry,brassKey))
 for(const x of [.002,.184])tube(o,x,0,0,.05,.139,'#ffe298')
 tube(o,.093,0,0,.14,.126,'#bc2526')
 for(const k of [-1,1]){
   box(o,.452,.042,k*.084,.51,.027,.014,'#fff5b3',true)
   box(o,-.39,.294,k*.085,.205,.046,.016,'#fff2a3',true)
 }
}
function buildRelayGuard(o,post){
 const g=post.guard,metal='#202f42',cream='#fff9df'
 // Local X points toward the camera, from the far hinge to the catch.
 const base=new T.Group()
 o.add(base);base.position.set(g.x-post.x,0,-g.half);base.rotation.y=-PI/2
 tube(base,0,-4.04,0,9.04,.095,metal,.095,true)
 box(base,0,.27,0,.42,.96,.4,metal)
 box(base,0,.67,0,.47,.1,.46,'#e9a633')
 box(base,0,.98,.17,.49,.56,.44,'#14202b')
 box(base,0,1.28,.17,.57,.07,.52,metal)
 g.lamp=tube(base,.24,1,.17,.062,.184,'#ff2718')
 tube(base,2*g.half,-4.47,0,8.98,.071,metal,.071,true)
 box(base,2*g.half,-.02,0,.28,.16,.33,'#e1a337')
 const arm=g.arm=new T.Group();base.add(arm);arm.position.y=.21
 const L=g.half*2
 box(arm,L/2,0,0,L,.25,.159,metal)
 for(let i=0;i<9;i++){
   box(arm,L*(i+.5)/9,.01,0,L/9*.998,.218,.186,i%2?cream:'#d71f2e',true)
 }
 box(arm,-.31,0,0,.51,.34,.3,'#435466')
 // Brass padlock matches the collectible on the opposite siding.
 const lock=g.lock=new T.Group();arm.add(lock);lock.position.set(g.half,.36,.01)
 lock.rotation.set(-.67,PI/2,0,'YXZ');lock.scale.setScalar(1.19)
 const shackle=mesh(lock,tokenRing,'#253746',0,.15,0);shackle.scale.set(.53,.65,.8)
 box(lock,0,0,0,.53,.409,.22,'#ffc144',true)
 const slot=tube(lock,0,.042,.119,.035,.078,metal,.078,true);slot.rotation.x=PI/2
 box(lock,0,-.056,.12,.067,.15,.034,metal)
 g.angle=0
}
function animateRelay(post,dt){
 const g=post.guard,unlocked=g.key.taken
 g.angle=min(1,g.angle+(unlocked?dt*2.3:0))
 g.arm.rotation.z=easeRange(g.angle,0,1)*PI*.49
 g.lock.visible=!unlocked
 g.lamp.material=unlocked?good:bad
}
function refreshSignals(layout){
 // The player's rod holds each corresponding switch while its rider crosses.
 layout.posts.forEach((post)=>{
   if(post.switch){
     if(post.switchCap){post.switchCap.material=post.guard&&!post.guard.key.taken?bad:post.pressed?good:post.mode==='latch'?latchReady:ready;post.switchCap.position.y=post.pressed?.018:.068}
     return
   }
   if(!post.stop)return
   post.stop.visible=true
   for(const lamp of post.lamps)lamp.material=post.open?good:bad
   if(post.longArm)post.gateTarget=post.open?PI/2:0
   else post.stop.traverse(m=>{if(m.isMesh)m.visible=!post.open})
 })
}
function showBar(b,q,result){
 const level=result?.levels.find(l=>l.b===b)
 b.mesh.position.set(q.x,railY-b.line.position.y,-q.z);b.mesh.rotation.y=q.a
  if(b.column){b.column.position.set(q.x,b.control==='rotate'?-4.5:-.52,-q.z)}
 if(b.collar){b.collar.position.set(q.x,-.10,-q.z)}
 if(b.collarCap){b.collarCap.position.set(q.x,-.015,-q.z)}
 b.weight.position.x=q.c
 b.line.material=result&&!result.valid?rejectLine:b.lineMaterial
 b.light.material=result?(result.valid?good:bad):ready
 b.marks.forEach((m,i)=>{
   m.visible=!!level?.hits
   if(m.visible)m.position.x=i?level.hits.hi:level.hits.lo
 })
}
function barPick(x,y){
 let hit=null,best=Infinity
 for(const b of map.bars){
   const at=d=>screen(...point(b.pose,d),barHeight(b))
   const [u,v]=at(-H),[U,V]=at(H)
   const dx=U-u,dy=V-v,t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1),0,1)
   const distance=hypot(x-u-dx*t,y-v-dy*t)
   if(distance>15||distance>=best)continue
   best=distance
   const nearEnd=min(hypot(x-u,y-v),hypot(x-U,y-V))<22
   const kind=b.control==='translate'?'move':b.control==='free'?(nearEnd?'turn':'move'):'turn'
   hit={bar:b,kind}
 }
 return hit
}
function constrainBarPose(b,q){
 if(b.control!=='translate')return q
 const ax=b.slideAxis?.x??1,az=b.slideAxis?.z??0
 const along=clamp((q.x-b.home.x)*ax+(q.z-b.home.z)*az,b.slideMin,b.slideMax)
 return {...q,x:b.home.x+ax*along,z:b.home.z+az*along,a:b.home.a,c:0}
}
function updateBar(d,q){
 q=constrainBarPose(d.bar,q)
 if(d.kind==='turn'&&d.bar.placed){
   q=tween(d.base,q,1)
 }
 d.q=q
 d.parked=!d.bar.placed&&d.kind!=='move'
 d.result=refreshBarSupport(map,d.bar,q,d.parked)
 showBar(d.bar,q,d.result)
 updateSwitches(p,map,d.bar,q)
 refreshSignals(map)
 if(d.result.valid){
   status=check(p,map)
   if(status.fail){loseSupport();return}
 }
}
function releaseBar(d){
 if(d.kind==='turn'&&d.bar.control==='rotate'&&d.q&&abs(sin(d.q.a))<.135){
   d.q={...d.q,a:Math.round(d.q.a/PI)*PI}
   d.result=stack(map,d.bar,d.q,d.parked)
   showBar(d.bar,d.q,d.result)
 }
  if(d.result?.valid){
    d.bar.pose=d.q;d.bar.placed=!d.parked;map.extra=d.result.extra
    for(const {b,layer} of d.result.levels)b.layer=layer
  }else if(d.result){
    tip(tr('twoPoints'),1.1)
    d.bar.falling=true;d.bar.fallFrom={...d.q};d.bar.fallTimer=0
  }
  map.extra=stack(map).extra
  updateSwitches(p,map)
  refreshSignals(map)
  status=check(p,map)
  if(status.fail)loseSupport()
  const result=stack(map)
  for(const b of map.bars)if(!b.falling)showBar(b,b.pose,result)
}
function animateBarFall(dt){
  for(const b of map.bars){
    if(!b.falling)continue
    b.fallTimer+=dt
    const t=b.fallTimer,k=clamp(t/.55,0,1)
    const q={x:mix(b.fallFrom.x,b.pose.x,k),z:mix(b.fallFrom.z,b.pose.z,k),a:b.pose.a,c:0}
    b.mesh.position.set(q.x,railY-b.line.position.y+max(-1.2,-7*t*t),-q.z)
    b.mesh.rotation.y=q.a
    b.line.material=rejectLine;b.light.material=bad
    if(t>.72){b.falling=false;showBar(b,b.pose,stack(map))}
  }
}
function drive(dt){
  const cars=map.shuttles||[]
  if(!cars.length||mode!=='play')return
  // Only the bearing moves. A rider who misses the handoff loses support.
  const steps=max(1,Math.ceil(dt*120))
  for(let i=0;i<steps;i++){
    slide(map,cars[0].time+dt/steps)
    status=check(p,map)
    if(status.fail&&!debugNoFall){loseSupport();break}
  }
  for(const car of cars){
    const r=car.rail
    rails.children[map.rails.indexOf(r)].position.set(r.x,0,-r.z)
  }
}
