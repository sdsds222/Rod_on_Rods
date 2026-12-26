scene.add(new T.HemisphereLight(0xfffaff,0x9db6ff,.83))
const sun=new T.DirectionalLight(0xffefd4,.68);sun.position.set(-6,10,4);scene.add(sun)
const mats=new Map(),geos=new Map()
function mesh(parent,geo,color,x,y,z,flat=false){
  const key=color+flat
  if(!mats.has(key))mats.set(key,flat?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}))
  let a=new T.Mesh(geo,mats.get(key));a.position.set(x,y,z);parent.add(a);return a
}
const cube=new T.BoxGeometry()
function box(group,x,y,z,w,h,d,color,flat){
 const a=mesh(group,cube,color,x,y,z,flat);a.scale.set(w,h,d);return a
}
function tube(group,x,y,z,len,r,color,r2=r,vertical=false){
 const key=[r,r2].join()
 if(!geos.has(key))geos.set(key,new T.CylinderGeometry(r2,r,1,8))
 const a=mesh(group,geos.get(key),color,x,y,z);a.scale.y=len
 if(!vertical)a.rotation.z=-PI/2
 return a
}
function beam(r,i,parent=rails,level=stage){
  const a=new T.Group(),L=hypot(r.X-r.x,r.Z-r.z)
  parent.add(a);a.position.set(r.x,0,-r.z);
  const body=new T.Group();a.add(body)
  body.position.y=-.006-(i%4)*.009;a.rotation.y=Math.atan2(r.Z-r.z,r.X-r.x)
 const rust='#c35932',iron='#384553',tin='#a6bcc2',paint='#197e82',wood='#ba723c',ivory='#f3dfac'
 const type=level>=6&&!['start','end'].includes(r.type)?15:r.type==='beam'?[[0,1,2,6,4,5],[3,4,1,0,7,2],[4,6,9,7,9,8,0,6,1,3],[10,13,12,9,14,11,6,10,13,9,10,6],[10,9,14,12,11,13,10,6,14,9],[10,12,9,6,14,11,13,9,10,6,12,11,14,9,13,10,6,9]][level][i-4]:-1
 const plank=(x,y,z,w,h,d,c)=>box(body,x,y,z,w,h,d,c)
 const pipe=(x,y,z,w,d,c)=>tube(body,x,y,z,w,d,c)
 const wheel=(x,y,z,r)=>{
   const hub=pipe(x,y,z,.07,r,iron);hub.rotation.y=PI/2
   const cap=pipe(x,y,z,.09,r*.61,rust);cap.rotation.y=PI/2
 }
 if(level>=9){
   body.position.y=0;skySpar(body,L,r)
 }else if(type===-1){
   const c=r.type==='start'?'#276da1':'#00ac84'
   plank(L/2,-.085,0,L,.19,.27,c)
   for(const x of [.11,L-.11])plank(x,-.07,0,.19,.183,.294,ivory)
   for(let j=1;j<9;j++)plank(L*j/9,-.11,.139,.08,.05,.016,iron)

 }else if(type===15){
   const steel=r.type==='tram'?'#ffba28':'#b3cadb'
   if(r.type==='track'){
     // One dark I-beam carries a slim white rod that marks the playable line.
     plank(L/2,-.10,0,L,.08,.44,'#273640')
     plank(L/2,-.01,0,L,.09,.14,'#53636b')

   }else if(r.type==='sign'){
     // A low enamel warning roundel sits flush with the beam. The bearing line stays visible.
     plank(L/2,-.20,0,L,.08,.44,'#273640')
     plank(L/2,-.11,0,L,.09,.14,'#53636b')
     plank(L/2,-.29,0,L,.08,.14,'#53636b')
     mesh(body,new T.CylinderGeometry(.49,.49,.075,32),'#273640',L*.77,-.04,0,true)
     mesh(body,new T.CylinderGeometry(.43,.43,.045,32),'#b94b3b',L*.77,.021,0,true)
     mesh(body,new T.CylinderGeometry(.32,.32,.025,32),'#eee5cf',L*.77,.056,0,true)

   }else if(r.type==='triangleSign'){
     plank(L/2,-.20,0,L,.08,.44,'#273640')
     plank(L/2,-.11,0,L,.09,.14,'#53636b')
     plank(L/2,-.29,0,L,.08,.14,'#53636b')
     mesh(body,new T.CylinderGeometry(.49,.49,.075,3),'#273640',L*.74,-.04,0,true)
     mesh(body,new T.CylinderGeometry(.43,.43,.045,3),'#b94b3b',L*.74,.021,0,true)
     mesh(body,new T.CylinderGeometry(.31,.31,.025,3),'#eee5cf',L*.74,.056,0,true)

   }else{
     plank(L/2,-.20,0,L,.08,.44,iron)
     plank(L/2,-.11,0,L,.09,.14,steel)
     plank(L/2,-.29,0,L,.08,.14,steel)

   }
 }else if(type>=10){
   const red='#ae4128',oak='#ad6831',straw='#ecbd52'
   if(type===10){
    // Broken pasture fence
    plank(L/2,-.102,0,L,.19,.17,oak)
    plank(L/2,-.47,0,L-.08,.12,.13,'#75402a')
    for(const x of [.13,L-.15]){
     plank(x,-.43,0,.15,.83,.18,'#643728')
     plank(x,-.12,.1,.086,.071,.034,tin)
    }
    plank(L*.57,-.31,0,.12,.61,.125,oak).rotation.z=.61
   }else if(type===11){
    // Rusty tractor axle
    pipe(L*.5,-.11,0,L,.099,iron)
    for(const x of [.24,L-.24]){
     pipe(x,-.17,0,.23,.19,'#383536')
     pipe(x,-.155,0,.265,.126,red)
     pipe(x,-.13,0,.29,.077,straw)
    }
    plank(L*.53,-.32,0,L*.32,.42,.29,red)
    for(let i=0;i<4;i++)plank(L*(.43+.059*i),-.32,.16,.028,.21,.04,iron)
   }else if(type===12){
    // Hay rake
    pipe(L*.5,-.09,0,L,.081,red)
    const teeth=Math.max(5,Math.floor(L/.21))
    for(let i=0;i<teeth;i++)plank((i+.5)*L/teeth,-.19,.16,.032,.043,.48,tin).rotation.x=.49
    plank(L*.5,-.37,-.19,.125,.83,.1,oak).rotation.x=.54
   }else if(type===13){
    // Split windmill sail
    plank(L/2,-.065,0,L,.129,.14,iron)
    plank(L*.49,-.155,.24,L*.87,.067,.37,ivory)
    for(let i=0;i<6;i++)plank((.085+i*.16)*L,-.105,.224,.047,.045,.44,red)
   }else{
    // Old farm gate, cross-braced
    plank(L/2,-.08,0,L,.16,.194,'#a52c24')
    for(const x of [.11,L-.11])plank(x,-.36,0,.137,.72,.16,wood)
    plank(L/2,-.61,0,L,.109,.11,red)
    plank(L/2,-.35,0,hypot(L-.19,.52),.079,.071,ivory).rotation.z=Math.atan2(.52,L-.19)
   }
 }else if(type===0){
   // Rusted drainpipe with flanges and a downturned elbow
   pipe(L/2,-.105,0,L,.103,rust)
   for(const x of [.16,L*.36,L-.17])pipe(x,-.115,0,.105,.128,iron)
   tube(body,L-.07,-.45,0,.69,.104,rust,.104,true)
   tube(body,L-.07,-.77,0,.09,.138,tin,.138,true)
 }else if(type===1){
   plank(L/2,-.075,0,L,.15,.22,wood)
   for(let j=0;j<7;j++)plank(L*(j+.5)/7,-.06,.113,L/12,.024,.01,'#74402a')
   for(const x of [.22,L*.76])plank(x,-.115,0,.13,.21,.27,iron)
   plank(.61,-.46,0,.15,.95,.16,wood).rotation.z=-.69
 }else if(type===2){
   for(const y of [-.05,-.53])pipe(L/2,y,0,L,.054,paint)
   for(let j=0;j<11;j++)tube(body,(j+.5)*L/11,-.29,0,.48,.034,j%4?tin:rust,.034,true)
   plank(L*.7,-.37,.055,.62,.37,.04,'#ed9821').rotation.z=.18
 }else if(type===3){
   for(const y of [-.026,-.27])plank(L/2,y,0,L,.05,.19,iron)
   plank(L/2,-.15,0,L,.21,.065,'#805444')
   for(const x of [.36,L-.48])wheel(x,-.38,.04,.23)
 }else if(type===4){

   for(let j=0;j<9;j++)pipe((j+.5)*L/9,-.077,0,L/9-.003,.078,j%2?ivory:'#e04c2b')
   plank(L*.28,-.42,0,.56,.73,.13,paint).rotation.z=-.18
   for(let j=0;j<4;j++)plank(L*.28,-.33-j*.08,.08,.31,.028,.025,iron)
 }else if(type===6){
   // Oversized carpenter's pencil, sharpened point right on the end.
   pipe(L*.5-.12,-.094,0,L-.47,.13,'#df6129')
   pipe(.11,-.094,0,.22,.137,tin)
   for(const k of [.035,.09,.155])pipe(k,-.094,0,.022,.143,iron)
   tube(body,L-.21,-.094,0,.29,.13,'#efbe83',.039)
   tube(body,L-.035,-.094,0,.07,.04,iron,.005)
   for(let k=0;k<4;k++)plank(.52+.13*k,-.1,.125,.075,.05,.014,ivory)
 }else if(type===9){
   // Bark ridges, broken twigs and concentric cut ends.
   pipe(L/2,-.181,0,L-.04,.184,'#704128')
   for(const side of [-1,1]){
     const end=side>0?L:0
     pipe(end-side*.014,-.181,0,.024,.169,'#e4ae68')
     pipe(end-side*.009,-.181,0,.022,.123,'#a96535')
     pipe(end-side*.005,-.181,0,.02,.101,'#f4c47d')
     pipe(end,-.181,0,.018,.046,'#a36332')
     for(let k=0;k<7;k++){
       const t=(k+.5)/7,r=.98+.02*cos(11*k),a=.5+.39*sin(k*4+side)
       pipe(t*L,-.181+.18*r*cos(a),side*.18*r*sin(a),L*(.08+.04*cos(7*k)),.015,k%3?'#965a31':'#482f24')
     }
     const u=side===1?.27:.71
     const twig=pipe(L*u,-.091,side*.187,.27,.056,'#794226')
     twig.rotation.y=side*1.03
     const cut=pipe(L*u-.07,-.091,side*.309,.02,.049,'#eab474')
     cut.rotation.y=side*1.03
   }
 }else if(type===7){
   plank(L/2,-.065,0,L,.13,.35,'#e6b764')
   for(let k=0;k<L*8;k++)plank((k+.25)/8,.005,.11,.017,.012,k%4?.08:.145,iron)
   for(const x of [.16,L-.2])plank(x,-.088,0,.13,.18,.39,paint)
 }else if(type===8){
   // One broken boat oar with a faded painted blade.
   pipe(L*.43,-.08,0,L*.86,.078,wood)
   plank(L*.84,-.088,0,L*.31,.11,.4,'#ce7f40')
   for(let k of [-1,1])plank(L*.85,-.088,k*.205,L*.265,.099,.058,paint)
   for(let j=0;j<3;j++)plank(L*(.89+.035*j),-.027,0,.047,.015,.385,ivory)
   pipe(.17,-.09,0,.33,.092,paint)
 }else{
   // Bent street lamp
   pipe((L+.32)/2,-.068,0,L-.32,.068,paint)
   pipe(.18,-.1,0,.36,.1,iron)
   tube(body,L-.17,-.21,0,.32,.04,iron,.04,true)
   tube(body,L-.17,-.41,0,.21,.29,paint,.08,true)
   plank(L-.17,-.54,0,.27,.1,.22,'#ffbc40')
 }

 // Salvaged fittings hang below the playable edge.
 if(type===0||type===3){
   const x=L*.6
   for(let j=0;j<2;j++){
     const path=[]
     for(let k=0;k<=10;k++){
       const t=k/10
       path.push(new T.Vector3(.14+(x-.14)*t,-.056-(.036+j*.008)*4*t*(1-t),(.52+j*.19)*sin(t*PI)))
     }
     const key='wire'+L+j
     if(!geos.has(key))geos.set(key,new T.TubeGeometry(new T.CatmullRomCurve3(path),18,.021,5))
     mesh(body,geos.get(key),j?iron:rust,0,0,0)
   }
 }
 if(type===2||type===4){
   const sign=new T.Group();body.add(sign)
   sign.position.set(L*.58,-.104,.46);sign.rotation.set(-1.48,.23,type===2?.26:-.34)
   box(sign,0,0,0,.96,.57,.06,iron)
   box(sign,0,0,.04,.88,.49,.04,type===2?'#f9b324':paint)
   box(sign,-.045,0,.081,.46,.08,.036,ivory)
   for(const k of [-1,1])box(sign,.16,k*.08,.097,.26,.08,.04,ivory).rotation.z=-k*.72
   plank(L*.58,-.24,.18,.07,.58,.06,iron).rotation.x=-.84
 }
 if(type===1){
   for(let j=0;j<3;j++){
     const board=plank(L*.42+j*.29,-.107-j*.005,0,.24,.095,[1.13,.79,1.44][j],j===1?wood:'#99613e')
     board.rotation.y=[-.24,.17,-.06][j]
   }
 }
 if(type===0||type===8){
   const buoy=new T.Group();body.add(buoy)
   buoy.position.set(L*.68,-.107,.48);buoy.rotation.set(-1.50,.33,.07)
   for(let j=0;j<8;j++){
     if(!geos.has('arc'))geos.set('arc',new T.TorusGeometry(.34,.098,8,8,PI/4))
     mesh(buoy,geos.get('arc'),j%2?'#f35026':'#fff5d2',0,0,0).rotation.z=j*PI/4
   }
   plank(L*.68,-.072,.12,.044,.043,.24,iron)
 }
 if(type===3||type===1){
   const x=L*.37
   pipe(x,-.245,-.263,.84,.275,type===1?'#377b90':'#bc592e')
   for(const k of [-1,1])pipe(x+.31*k,-.245,-.263,.065,.301,'#30425b')
   for(const k of [-1,1])plank(x+.31*k,-.088,-.115,.06,.055,.31,iron)
 }
  const wake=new T.Mesh(wakeGeo,level>=3?grassShadow:wakeMat)
  wake.rotation.x=-PI/2;wake.position.set(L/2,lakeY+.003,0)
  wake.scale.set(L+.66,1.04,1);wake.renderOrder=-1;a.add(wake);a.userData.wake=wake;a.userData.rail=r
  if(level>=9){
    wake.visible=false
  }else if(level>=6){
    if(type===15)body.position.y=0
    wake.position.y=riverY+.024
    if(r.type!=='tram'){
      plank(L/2,-4.37,0,.23,8.3,.23,iron)
      for(const k of [-1,1])plank(L/2+k*.43,-.83,0,.095,1.5,.12,rust).rotation.z=-k*.65
    }
  }else if(level>=3){
    wake.position.set(L/2+.13,riverY+.024,.17)
    wake.scale.set(L+.64,.76,1)
    const post=L*.52
    plank(post,-4.31,0,.21,8.48,.22,'#593b2e')
    for(const k of [-1,1]){
     const reach=min(1.12,L*.38)
     plank(post+k*reach*.5,-.79,0,.108,hypot(reach,1.32),.132,'#96603d').rotation.z=-k*Math.atan2(reach,1.32)
    }
    for(const y of [-.35,-1.6,-4.8,-7.9])plank(post,y,0,.24,.14,.25,'#283c44')
  }
  {
    // A single edge with an integrated dark border replaces two stacked boxes.
    const edge=new T.Mesh(markGeo,markMaterial)
    edge.rotation.x=-PI/2;edge.scale.set(L,.086,1);edge.position.set(L/2,railY,0)
    edge.renderOrder=2000+i;a.add(edge)
  }
}
const wakeGeo=new T.PlaneGeometry()
const grassShadow=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){
   vec2 a=abs(2.*v-1.);
   gl_FragColor=vec4(.074,.14,.058,.54*(1.-smoothstep(.18,1.,a.y))*(1.-smoothstep(.74,1.,a.x)));
 }`
})
const wakeMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{phase:{value:0}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float phase;
 void main(){
   float x=v.x*36.,d=abs(v.y-.5),w=sin(x*1.4+phase)+sin(x*.7-phase*.6);
   float edge=d+.013*w;
   float foam=(1.-smoothstep(.009,.032,abs(edge-.174)))*smoothstep(-.6,.75,w);
   float mask=smoothstep(.0,.11,min(v.x,1.-v.x));
   gl_FragColor=vec4(mix(vec3(.02,.23,.33),vec3(.91,1.,1.),foam),mask*(.47*(1.-smoothstep(.07,.41,edge))+.52*foam));
 }`
})
const markGeo=new T.PlaneGeometry(1,1)
const markMaterial=new T.ShaderMaterial({
 polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false,
 transparent:true,side:T.DoubleSide,
 vertexShader:`varying float t;void main(){t=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float t;void main(){float w=clamp(fwidth(t),.01,.38);float b=smoothstep(.26-w*.5,.26+w*.5,abs(t-.5));gl_FragColor=vec4(mix(vec3(1.,.99,.87),vec3(.045,.14,.24),b),1.);}`,
 extensions:{derivatives:true}
})
const nextDeck=new T.Group()
scene.add(nextDeck)
let stride=D+3.3
const machinery=new T.Group(),upcoming=new T.Group()
scene.add(machinery,upcoming)
// Reuse the wound hemp and the two ends on every pasture post.
function ropeMesh(parent,key,points,radius,tint){
 if(!geos.has(key))geos.set(key,new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,radius,6,false))
 return mesh(parent,geos.get(key),tint,0,0,0)
}
function pasturePost(o,post){
 const log=tube(o,0,-3.74,0,9.43,.222,'#774027',.212,true)
 log.rotation.y=.18
 for(let i=0;i<10;i++){
   const a=i*PI/5+.18
   const h=.29+.14*sin(i*4)
   box(o,.203*sin(a),.92-h/2,.203*cos(a),.047,h,.015,i%2?'#a36637':'#532f24').rotation.y=a
 }
 // End grain and a small off-centre heart.
 post.cap=tube(o,0,1,0,.05,.214,'#edbb78',.207,true)
 post.light=post.cap.material;post.hot=0
 for(let i=0;i<5;i++){
   const r=.166-i*.035
   tube(o,.004*i,1.026+i*.002,-.003*i,.004,r,i%2?'#efbc77':'#be7a41',r,true)
 }
 for(const [j,y] of [[0,.04],[1,.63]]){
   const band=new T.Group();o.add(band);band.position.y=y
   band.rotation.y=j?.36:-.67
   tube(band,0,.104,0,.25,.232,'#82502c',.232,true)
   const path=[]
   for(let t=0;t<=80;t++){
     const a=t*PI/10
     path.push(new V(.224*sin(a),t*.00285,.224*cos(a)))
   }
   ropeMesh(band,'hemp',path,.0355,'#ecbd73')
   for(const k of [-1,1]){
     const tail=[new V(k*.06,.24,.22),new V(-k*.045,.14,.265),new V(k*.025,.055,.27),new V(k*.095,-.05,.243),new V(k*.119,-.11+.043*k,.23)]
     ropeMesh(band,'tie'+k,tail,.031,k<0?'#d4934a':'#f6d294')
   }
   tube(band,0,.123,.274,.14,.054,'#bb7739')
 }
}
function railwayObstacle(o,post){
 box(o,0,-.16,0,.64,.18,.64,'#303b43')
 tube(o,0,-4.5,0,9.0,.105,'#36434b',.105,true)
 tube(o,0,.73,0,1.44,.115,'#46565c',.115,true)
 for(const [y,color] of [[.26,'#d34b38'],[.57,'#f0e7d2'],[.88,'#d34b38'],[1.19,'#f0e7d2']])
   tube(o,0,y,0,.22,.147,color,.147,true)
 post.cap=tube(o,0,1.48,0,.08,.13,'#d34b38',.13,true)
 post.light=post.cap.material;post.hot=0
}
function railwayProps(layout,parent){
 if(!layout.railway)return
 // Maintenance sidings attach to the channel wall, below the contact plane.
 function siding(k,z,kind){
   const bay=new T.Group()
   parent.add(bay);bay.position.set(k*5.68,-1.2,-z)
   const part=(...a)=>box(bay,...a)
   part(0,-.14,0,2.76,.23,2.4,'#253440')
   for(let j=0;j<9;j++)part(0,-.035,-1.04+j*.26,2.7,.09,.239,j%3?'#875333':'#a97045')
   for(const s of [-1,1]){
     part(s*.99,-3.63,0,.18,7.12,.23,'#283843')
     part(0,-.42,s*.98,3,.18,.14,'#465363')
     part(s*.56,-1.15,0,.155,1.92,.17,'#455361').rotation.z=s*.55
     part(k*1.22,.44,s*.99,.065,.89,.065,'#d9a238')
   }
   part(k*1.22,.88,0,.07,.07,2.04,'#ffc34b')
   for(let i=0;i<8;i++)part(-1.37*k,-.115,i*.3-1.05,.035,.14,.154,'#ffbf38')
   const crate=(x,z,h,rot)=>{
     const o=new T.Group();bay.add(o);o.position.set(k*x,h,z);o.rotation.y=rot
     box(o,0,.36,0,.8,.69,.68,'#b6773c')
     for(const side of [-1,1]){
       for(const u of [-1,1])box(o,.333*side,.36,.35*u,.085,.69,.045,'#eed097')
       box(o,0,.36,.353*side,.07,.86,.055,'#dfa663').rotation.z=.77
       box(o,.24*side,.718,0,.064,.025,.68,'#47382e')
     }
   }
   if(kind===0){
     crate(.59,-.5,0,.04);crate(.61,-.5,.74,-.09);crate(-.27,.29,0,-.16)
   }else if(kind===1){
     tube(bay,0,.5,-.36,.82,.39,'#20313c')
     for(let j=0;j<8;j++)tube(bay,-.32+j*.09,.5,-.36,.06,.405,'#485665')
     for(const s of [-1,1]){
       tube(bay,s*.41,.5,-.36,.09,.51,'#bd7940')
       tube(bay,s*.475,.5,-.36,.06,.155,'#443631')
     }
     for(let j=0;j<3;j++)part(0,.082+j*.166,.63,1.85,.15,.37,j%2?'#643a29':'#935733').rotation.y=.04*j
   }else{
     crate(.5,.36,0,.11)
     for(const x of [-.48,.13]){
       tube(bay,x,.39,-.56,.74,.288,'#ab412a',.288,true)
       for(const h of [.12,.4,.68])tube(bay,x,h,-.56,.058,.298,h===.4?'#f4bd5a':'#354654',.298,true)
     }
   }
   const x=-.94*k
   part(x,.86,-.97,.072,1.74,.075,'#243445')
   part(x,1.78,-.97,.26,.34,.26,'#ffcc63',true)
   for(const h of [1.58,1.99])part(x,h,-.97,.325,.074,.315,'#263540')
   const u=-.84*k
   part(u,.34,.94,.061,.77,.08,'#393f48')
   part(u,.68,.94,.59,.59,.09,'#252734').rotation.z=PI/4
   part(u,.68,.994,.51,.51,.034,'#ffbc35').rotation.z=PI/4
   for(const s of [-1,1])part(u,.68+.073*s,1.025,.28,.066,.035,'#1e2833').rotation.z=k*s*.56
 }
 const arrangements=[[[1,1.15,0],[-1,6.35,1],[1,10.2,2]],[[-1,.35,1],[1,4.24,2],[-1,9.05,0]],[[1,3.85,1],[-1,6.23,2],[1,10.34,0]]]
 for(const row of arrangements[layout.n-6])siding(...row)
}
function hardware(layout,group){
 group.clear()
 if(layout.bars.length)buildSwitchyard(layout,group)
 railwayProps(layout,group)
 buildTokens(layout,group)
 for(const post of layout.posts){
   const o=new T.Group();group.add(o);o.position.set(post.x,0,-post.z)
    if(post.switch){
      tube(o,0,-4.5,0,9.0,.09,'#36434b',.09,true)
      box(o,0,-.06,0,.44,.08,.44,'#2f3b47')
      box(o,0,-.025,0,.72,.07,.72,'#293349')
     tube(o,0,.024,0,.23,.12,'#d19739',.12,true)
     post.switchCap=tube(o,0,.068,0,.14,.105,post.mode==='latch'?'#37b77b':'#ffbd42',.105,true)
     box(o,0,.13,0,.12,.035,.12,'#fff0c1',true)
     if(post.guard){
       post.switchCap.scale.set(2.35,.18,2.35)
       buildRelayGuard(o,post)
     }
     post.buttonMesh=o;continue
   }
    if(post.signal){
      if(post.longArm){
        box(o,0,-4.2,0,.14,9.9,.14,'#263448')
        box(o,0,.82,0,.42,.68,.34,'#1b2435')
        for(const [y,color] of [[.98,'#ff453d'],[.66,'#ffba3a']]){
          tube(o,0,y,.19,.075,.16,color,.16,true).rotation.x=PI/2
        }
        post.lamps=[]
        for(const [y,color] of [[.98,bad],[.66,ready]]){
          const lens=tube(o,0,y,.205,.048,.12,'#ff453d',.12,true)
          lens.rotation.x=PI/2;lens.material=color;post.lamps.push(lens)
        }
        post.stop=new T.Group();o.add(post.stop)
        post.stop.position.set(post.dir<0?-.12:.12,.55,0)
        post.stop.rotation.y=post.dir<0?PI:0
        const span=post.span||5.5
        const arm=box(post.stop,span/2,0,0,span,.105,.115,'#b52f38')
        for(let j=0;j<Math.ceil(span/.48);j++){
          const x=(j+.5)*span/Math.ceil(span/.48)
          box(post.stop,x,0,.064,span/Math.ceil(span/.48)*.55,.112,.018,j%2?'#f5f2e7':'#e5483d',true)
        }
        tube(post.stop,span,0,0,.064,.13,'#fff2d6',.13,true)
        post.cap=box(o,0,1.22,0,.18,.04,.18,'#ffba3a',true)
        post.light=post.cap.material;post.hot=0;post.gateAngle=0;post.gateTarget=0
        continue
      }
      box(o,0,-3.8,0,.24,9.12,.24,'#293349')
      box(o,0,.74,0,.46,.77,.32,'#181d2d')
      box(o,0,1.16,0,.58,.09,.46,'#ffd060')
      post.lamps=[]
      post.stop=new T.Group();o.add(post.stop)
      const span=post.span||5
      box(post.stop,0,.28,0,span,.13,.105,'#70252b')
      const n=Math.ceil(span/.42)
      for(let j=0;j<n;j++)box(post.stop,(j+.5-n/2)*span/n,.28,0,span*.47/n,.145,.118,'#ff6439',true)
      for(const side of [-1,1]){
        const lens=tube(o,0,.89,side*.18,.057,.145,'#e24221',.145,true)
        lens.rotation.x=PI/2;lens.material=bad;post.lamps.push(lens)
        box(o,0,.53,side*.17,.21,.16,.047,'#496068')
      }
      box(o,0,.22,0,1.42,.28,.27,'#253044')
      for(let i=0;i<5;i++){
        const u=(i-2)*.27
        box(o,u,.366,0,.126,.023,.264,'#ffba26',true).rotation.y=.36
        for(const side of [-1,1])box(o,u,.222,side*.141,.13,.254,.019,'#ffba26',true).rotation.z=-.34
      }
     post.cap=box(o,0,1.24,0,.27,.05,.25,'#ffa322',true)
     post.light=post.cap.material;post.hot=0;post.gateAngle=0;post.gateTarget=0;continue
   }
   if(layout.railway)railwayObstacle(o,post);else pasturePost(o,post)
 }
 refreshSignals(layout)
  if(layout.lift){
    const pad=layout.lift,g=new T.Group()
    group.add(g);g.position.set(pad.x,-.12,-pad.z)
    tube(g,0,-4.25,0,8.32,.15,'#544539',.15,true)
    tube(g,0,-.07,0,.13,.59,'#2f3f4e',.59,true)
    pad.button=tube(g,0,.025,0,.09,.53,'#ffb321',.53,true)
    for(const k of [-1,1]){
      box(g,k*.105,.082,0,.295,.027,.083,'#fff6da',true).rotation.y=-k*.68
    }
  }
}
const hitColor=new T.MeshBasicMaterial({color:'#ff3218'}),engaged=new T.MeshBasicMaterial({color:'#19d299'})
function updateHardware(dt){
 const t=mode==='dock'?travel:0
 updateTokens(map)
 animateAirfield(map)
 machinery.visible=!focus&&(mode!=='done'||cloudWorld())
 machinery.position.y=-10*easeRange(t,0,.63)
 if(t>0&&map.balers)for(const b of map.balers)for(const shot of b.shots){
   if(shot.visible)shot.position.y-=machinery.position.y
 }
 upcoming.visible=nextDeck.visible
 upcoming.position.set(0,-10*(1-easeRange(t,.25,.95)),-stride)
 for(const post of map.posts){
   if(post.switch){
     if(post.guard)animateRelay(post,dt)
     continue
   }
   if(post.signal&&post.stop){
     post.gateAngle+=(post.gateTarget-post.gateAngle)*min(1,dt*7)
     post.stop.rotation.z=post.gateAngle
   }
   post.hot=max(0,post.hot-dt)
   post.cap.material=post.hot?hitColor:post.light
   post.cap.scale.y=post.hot?.18:.05
 }
 for(const post of map.posts)if(post.switch){
   if(post.switchCap)post.switchCap.material=post.guard&&!post.guard.key.taken?bad:post.pressed?engaged:post.mode==='latch'?latchReady:ready
   if(post.switchCap)post.switchCap.position.y=post.pressed?.018:.068
 }
  const pad=map.lift
  if(!pad)return
 if(pad.active&&pad.progress<1){
   pad.progress=min(1,pad.progress+dt/1.05)
   if(pad.progress===1)status=check(p,map)
 }
 if(mode==='play'||mode==='fall'){
   const h=-9*(1-easeRange(pad.progress,0,1))
   for(const o of rails.children)if(o.userData.rail.lift){
     o.position.y=h
     o.userData.wake.visible=h>-.08
   }
 }
  pad.button.material=pad.active?engaged:pad.button.material
  pad.button.position.y=pad.active?.004:.025
}
function build(){
 rails.position.y=machinery.position.y=0
 stairway.position.y=threshold
 stride=map.finish+3.3
 gate.scale.setScalar(cloudWorld()?summit.scale:1)
 gate.position.set(0,cloudWorld()?summit.height-threshold*summit.scale:0,-map.finish-(cloudWorld()?summit.run:3.9))
 stairs.visible=!cloudWorld()
 stairway.visible=radiance.visible=cloudWorld()
 summit.submerged=false
 summit.at=summit.request=summit.reveal=0
 rails.clear();nextDeck.clear()
 map.rails.forEach((r,i)=>beam(r,i))
 hardware(map,machinery)
 buildBalers(map,machinery)
 buildAirfield(map,machinery)
 upcoming.clear()
 if(!endOfScene()){
  const next=course(stage+1)
  hardware(next,upcoming)
  next.rails.forEach((r,i)=>{if(r.type!=='start'&&!r.lift)beam(r,i,nextDeck,stage+1)})
 }
 // Stable precedence at joined edges even when the camera crosses the joint.
 for(const group of [rails,nextDeck]){
   let order=10
   group.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.renderOrder=order++})
 }
 nextDeck.position.set(0,0,-stride)
 nextDeck.visible=false
}
// A single flight rises out of the water toward an unlit doorway.
const gate=new T.Group(),door=new T.Group(),stairs=new T.Group()
scene.add(gate);gate.add(door,stairs)
const threshold=1.16,run=2.12
gate.position.set(0,0,-D-3.9)
door.position.y=threshold
door.scale.y=.88
const summit={height:19.2,run:48,scale:3.24,at:0,request:0}
const stairway=new T.Group();gate.add(stairway)
stairway.scale.setScalar(1/summit.scale)
stairway.position.y=threshold
const stepsCount=120,arrivalLight={value:0},closeness={value:0}
for(const top of [false,true]){
 const material=new T.ShaderMaterial({
   transparent:true,uniforms:{elapsed:arrivalLight,nearGate:closeness,span:{value:summit.run}},
   vertexShader:`uniform float elapsed,span;varying float show;varying vec3 tint;
   void main(){
     float along=1.-instanceMatrix[3].z/span;
     show=smoothstep(0.,.85,elapsed-1.85*along);
     vec4 pos=instanceMatrix*vec4(position,1.);
     pos.y-=.52*(1.-show);
     tint=instanceColor;
     gl_Position=projectionMatrix*modelViewMatrix*pos;
   }`,
   fragmentShader:`uniform float nearGate;varying float show;varying vec3 tint;
   void main(){
     if(show<.002)discard;
     vec3 lit=mix(tint,vec3(1.,.982,.956),.34*nearGate+.34*(1.-show));
     gl_FragColor=vec4(lit,show);
   }`
 })
 const row=new T.InstancedMesh(cube,material,stepsCount)
 for(let j=0;j<stepsCount;j++){
   const t=(j+1)/stepsCount,dy=summit.height/stepsCount,dz=summit.run/stepsCount
   const m=new T.Matrix4().makeScale(top?5.42:5.36,top?.036:dy,dz)
   m.setPosition(0,summit.height*(t-1)-(top?.018:dy/2+.036),summit.run*(1-t)+dz/2)
   row.setMatrixAt(j,m)
   row.setColorAt(j,new T.Color(top?'#f4f6ff':'#aebedc').lerp(new T.Color('#fffef7'),t*t*(top?1:.82)))
 }
 stairway.add(row)
}
const radiance=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.NormalBlending,
 uniforms:{power:{value:0},unveil:{value:0}},
 vertexShader:`varying vec2 uvRay;void main(){
   uvRay=position.xy*2.;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec2 uvRay;uniform float power,unveil;
 void main(){
   vec2 q=uvRay*vec2(.97,1.05)/(1.+.72*power);
   float r2=dot(q,q);
   float core=exp(-28.*r2);
   float veil=exp(-6.3*r2);
   float glow=1.-exp(-(.56+2.35*power)*(1.5*core+.94*veil));
   vec3 tint=mix(vec3(1.,.87,.985),vec3(1.,.992,.91),exp(-11.*r2));
   tint=mix(tint,vec3(1.),core*.85);
   gl_FragColor=vec4(tint,unveil*glow*(1.-smoothstep(.54,1.,dot(uvRay,uvRay))));
 }`
}))
radiance.position.set(0,threshold+1.3,-.18)
radiance.scale.setScalar(35)
radiance.renderOrder=-5
gate.add(radiance)
const porcelain='#fffdf3',ink='#040510'
// Open jambs leave a real path for the camera through the threshold.
for(const side of [-1,1])box(door,side*.9975,1.44,0,.085,2.88,.17,porcelain,true)
box(door,0,2.92,0,2.08,.08,.17,porcelain,true)
const mirrorTarget=new T.WebGLRenderTarget(512,384)
const mirrorCam=new T.PerspectiveCamera()
const abyss=new T.Mesh(new T.PlaneGeometry(1.92,2.89),new T.ShaderMaterial({
 uniforms:{nearGate:closeness,clearMirror:{value:false},reflection:{value:mirrorTarget.texture},dark:{value:1},fade:{value:1}},
 vertexShader:`varying vec4 clipPos;varying vec2 localUV;
 void main(){localUV=uv;clipPos=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clipPos;}`,
  fragmentShader:`varying vec4 clipPos;varying vec2 localUV;uniform float nearGate;uniform bool clearMirror;uniform sampler2D reflection;uniform float dark;uniform float fade;
  void main(){
    vec2 uv=.5+vec2(-.5,.5)*clipPos.xy/clipPos.w;
    vec3 reflected=texture2D(reflection,uv).rgb;
    if(clearMirror){
      vec2 edge=min(localUV,1.-localUV)*vec2(1.,1.35);
      float haze=exp(-min(edge.x,edge.y)*9.);
      gl_FragColor=vec4(mix(reflected,vec3(1.,.97,.91),haze*(.28+.64*nearGate)),fade);
      return;
    }
    vec2 portalUV=gl_FrontFacing?localUV:vec2(1.-localUV.x,localUV.y);
    vec3 viewColor=texture2D(reflection,portalUV).rgb;
    vec2 border=min(localUV,1.-localUV);
    float rim=smoothstep(0.,.095,min(border.x,border.y));
    gl_FragColor=vec4(viewColor*(.74+.26*rim)*dark,fade);
  }`
}))
const figure=document.createElement('canvas')
figure.width=figure.height=384
const figureInk=figure.getContext('2d'),figureMap=new T.CanvasTexture(figure)
const doubleImage=new T.Sprite(new T.SpriteMaterial({map:figureMap,depthWrite:false}))
doubleImage.visible=false;doubleImage.scale.setScalar(64*.044)
doubleImage.center.set(.5,.375);scene.add(doubleImage)
const sinkBounds=new T.Box3(),sinkFrustum=new T.Frustum(),sinkProjection=new T.Matrix4()
function outsideSinkView(cam){
 sinkFrustum.setFromProjectionMatrix(sinkProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 return !sinkFrustum.intersectsBox(sinkBounds)
}
// Render only the destination environment. All playable objects live in scene.
const previewCam=new T.PerspectiveCamera()
const portalOffset=new V(),portalSize=new V()
function drawDestination(){
 // Use the destination spawn as the centre of a virtual window above the terrain.
 // Move the eye in that window's frame so side views retain depth and parallax.
 abyss.updateWorldMatrix(true,false)
 const offset=portalOffset.setFromMatrixPosition(abyss.matrixWorld)
 offset.subVectors(camera.position,offset)
 const size=portalSize.setFromMatrixScale(abyss.matrixWorld)
 const farm=stage===2,spawn=home(),side=offset.z<0?-1:1
 const cam=previewCam
 const span=farm?7:14,hw=.96*size.x*span,hh=1.445*size.y*span
 const x=side*(farm?4.8*Math.tanh(offset.x/5):offset.x*2),y=offset.y*(farm?1:2)
 const distance=farm?15+9*Math.tanh(abs(offset.z)/14):28+abs(offset.z)*1.6
 // Clip scenery between the viewer and the portal entrance.
 cam.near=stage===5?distance*.55:.1
 cam.far=550
 cam.rotation.set(0,(side===1?0:PI),0,'YXZ')
 const k=cam.near/distance
 cam.projectionMatrix.makePerspective((-hw-x)*k,(hw-x)*k,(hh-y)*k,(-hh-y)*k,cam.near,cam.far)
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 cam.position.set(x,y,distance).applyQuaternion(cam.quaternion)
 cam.position.x+=spawn.x
 cam.position.z+=lakeOffset-spawn.z
 cam.updateMatrixWorld()
 const saved=renderer.getRenderTarget()
 mirrorTarget.setSize(480,640)
 renderer.setRenderTarget(mirrorTarget)
 try{
   renderer.clear()
   if(railway()){
     drawClouds(cam)
     return
   }
   const world=farm?field:station,sky=farm?fieldSky:railSky
   if(farm)updateField();else updateStation(true)
   sky.position.copy(cam.position);sky.position.z-=world.position.z
   // Match the normal ground-level visibility at this higher vantage point.
   const density=world.fog.density
   fieldDepth.value=20/distance
   world.fog.density=density*fieldDepth.value
   try{renderer.render(world,cam)}finally{world.fog.density=density;fieldDepth.value=1}
 }finally{renderer.setRenderTarget(saved)}
}
function reflectDoor(viewYaw){
 const axis='z',plane=gate.position[axis]
 if(!gate.visible||focus)return
 if(!cloudWorld())return drawDestination()
 if(camera.position[axis]<=plane+.06)return
 mirrorTarget.setSize(min(1440,W),min(960,B))
 mirrorCam.copy(camera);mirrorCam.layers.set(0)
 mirrorCam.position[axis]=2*plane-camera.position[axis]
 const forward=camera.getWorldDirection(new V())
 forward[axis]*=-1
 mirrorCam.up[axis]*=-1
 mirrorCam.lookAt(forward.add(mirrorCam.position))
 mirrorCam.updateMatrixWorld()
 // Once the camera stops, wait until both views have cleared the whole set.
 if(cloudWorld()&&mode==='done'&&timer>=4.65&&!summit.submerged){
   sinkBounds.makeEmpty()
   for(const part of [rails,machinery,rod,stairway]){
     part.updateWorldMatrix(true,false)
     sinkBounds.expandByObject(part)
   }
   summit.submerged=outsideSinkView(camera)&&outsideSinkView(mirrorCam)
 }
 const [x,z]=point(p,p.c)
 doubleImage.position.set(x,.18+drop,-z)
 doubleImage.visible=doubleImage.position[axis]>plane&&mode!=='fall'
 if(doubleImage.visible){
   figureInk.clearRect(0,0,384,384)
   drawPilot(192,240,6,PI-viewYaw-motion.heading+facing,riderAction(),figureInk,PI-viewYaw)
   figureMap.needsUpdate=true
 }
 const saved=renderer.getRenderTarget()
 door.visible=eye.visible=radiance.visible=false
 renderer.setRenderTarget(mirrorTarget)
 try{paintWorld(mirrorCam)}
 finally{
   renderer.setRenderTarget(saved)
   door.visible=eye.visible=true;radiance.visible=cloudWorld()
   doubleImage.visible=false
 }
}
abyss.position.set(0,1.44,0);door.add(abyss)
for(let j=0;j<8;j++){
 const y=threshold*(j+1)/8,z=(7.5-j)*run/8+.11
 box(stairs,0,y-.095,z,2.24,.15,run/8-.002,'#bbd2e1')
 box(stairs,0,y-.01,z,2.26,.02,run/8+.016,porcelain,true)
}
// Keep the eye independent of the widening door.
const eye=new T.Group(),pupil=new T.Group()
gate.add(eye);eye.add(pupil)
eye.position.set(0,threshold+2.96*door.scale.y+.46,.21)
eye.rotation.x=-.25
const irisDisc=new T.CircleGeometry(1,48)
function oval(parent,x,y,z,w,h,color){
 const m=mesh(parent,irisDisc,color,x,y,z,true)
 m.scale.set(w,h,1)
}
oval(eye,0,0,0,.77,.33,ink)
oval(eye,0,0,.012,.68,.265,porcelain)
oval(pupil,0,0,.024,.211,.211,'#edb555')
oval(pupil,0,0,.036,.145,.145,ink)
oval(pupil,-.06,.06,.05,.047,.047,porcelain)
for(let j=-3;j<=3;j++){
  const a=j*.37
  box(eye,.81*sin(a),.41*cos(a),.01,.032,.14,.03,ink,true).rotation.z=-a
}
const gateFade=[]
for(const root of [door,eye])root.traverse(o=>{
  if(!o.isMesh)return
  if(o!==abyss)o.material=o.material.clone()
  o.material.transparent=true
  o.material.needsUpdate=true
  gateFade.push(o.material)
})
// Keep the three pupil layers circular and clip them to the closing eye.
const lidOpening={value:new T.Vector3()}
for(const disc of pupil.children){
 const layer=new T.Vector3(disc.position.x,disc.position.y,disc.scale.x)
 disc.material.onBeforeCompile=shader=>{
  shader.uniforms.lidOpening=lidOpening
  shader.uniforms.eyeLayer={value:layer}
  shader.vertexShader='varying vec2 eyeUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\neyeUV=position.xy;')
  shader.fragmentShader='varying vec2 eyeUV; uniform vec3 lidOpening, eyeLayer;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(lidOpening.z>0.0){
    vec2 q=(lidOpening.xy+eyeLayer.xy+eyeUV*eyeLayer.z)/vec2(0.68,0.265*lidOpening.z);
    if(dot(q,q)>1.0)discard;
   }`)
 }
}
function gateTick(dt=0){
  wakeMat.uniforms.phase.value=now*1.4
  nextDeck.visible=!endOfScene()&&mode==='dock'&&!focus
  const finale=stage===levelCount-1
  gate.visible=endOfScene()&&!focus&&(!finale||objectivesMet(map))
  if(!gate.visible)return
  abyss.material.side=finale?T.FrontSide:T.DoubleSide
  abyss.material.uniforms.clearMirror.value=finale
  const iris=pupil.children[0],white=eye.children[2]
  iris.material.color.set(finale?'#ff6952':'#edb555')
  white.material.color.set(porcelain)
  if(finale)summit.reveal=min(3.65,summit.reveal+dt)
  arrivalLight.value=summit.reveal
  closeness.value=finale?.14*easeRange(p.z,34,map.finish)+.86*summit.at:0
  radiance.material.uniforms.power.value=closeness.value
  radiance.material.uniforms.unveil.value=easeRange(summit.reveal,1.42,3.2)
  const blink=finale?1-easeRange(summit.at,0,1):1
  const aperture=max(.068,blink)
  pupil.visible=white.visible=blink>.068
  pupil.scale.y=1/aperture
  eye.scale.set(finale?.97:1,(finale?.97:1)*aperture,1)
  const solid=finale||(exiting()&&timer>2.3)||camera.position.z>gate.position.z
  const opacity=finale?easeRange(summit.reveal,1.96,3.55):solid?1:.32
  for(const m of gateFade){
    m.opacity=opacity;m.depthWrite=m.opacity>.999
    if(m.uniforms?.fade)m.uniforms.fade.value=opacity
  }
  const open=finale?0:clamp((travel-.08)/.56,0,1)
 door.scale.x=1+2.25*open*open*(3-2*open)
 const [px,pz]=point(p,p.c)
 const distance=-pz-gate.position.z-eye.position.z*gate.scale.z
 const dy=eye.position.y*gate.scale.y+gate.position.y-(.88+drop)
 const length=hypot(px,dy,distance)||1
 pupil.position.x=.39*px/length
 pupil.position.y=-.094*dy/length/aperture
 lidOpening.value.set(pupil.position.x,pupil.position.y*aperture,finale?aperture:0)
 eye.rotation.x=finale?0:-Math.atan2(dy,max(.18,hypot(px,distance)))*.52
 eye.rotation.y=finale?0:.44*Math.atan2(px,max(.15,distance))
 const behind=!finale&&exiting()&&timer>2.3?max(0,1.1-(camera.position.z-gate.position.z)):0
 abyss.position.z=-behind
 abyss.scale.setScalar(1+behind*1.6)
 abyss.material.uniforms.dark.value=exiting()?1-easeRange(timer,1.85,3.55):1
}
