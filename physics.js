/* Coordinates in the plane are (x, z), with positive z going up the course.
   y is the common contact height of this deck. */
const levelCount=10
const numberOf=i=>String(i+1).padStart(2,'0')
const railY=.048
const H=2.8,D=9,eps=1e-6, {sin,cos,abs,min,max,PI,hypot}=Math
const clamp=(v,a,b)=>min(b,max(a,v)), mix=(x,y,t)=>x+(y-x)*t
const home=()=>({x:0,z:0,a:0,c:0})
const point=(p,s)=>[p.x+s*cos(p.a),p.z+s*sin(p.a)]
function course(n){
  if(!Number.isInteger(n)||n<0||n>=levelCount)throw new RangeError('Level does not exist')
  const D=n>=9?53:9
  const rails=[],posts=[],bars=[],tokens=[]
  let shuttle=null,shuttle2=null,shuttle3=null
  let lift=null
 function line(x,z,X,Z,type='beam'){rails.push({x,z,X,Z,type})}
 for(const k of [-1,1]){
   line(0,-1.65,k*2.15,1.32,'start')
   if(n===levelCount-1)line(k*1.47,34.54,k*1.47,D,'end')
   else line(0,D+1.65,k*2.15,D-1.32,'end')
 }
  if(n>=6){
    // Railway yard levels use wide, sparse layouts. Functional rails and
    // decorative railway hardware are kept separate in the data.
    function rack(x,z,a=PI/2){
      const pose={x,z,a,c:0}
      bars.push({pose,home:{...pose},control:'rotate',placed:true,layer:1})
    }
    function translate(x,z,a,axis,minT,maxT){
      const pose={x,z,a,c:0}
      bars.push({pose,home:{...pose},control:'translate',placed:true,layer:1,
        slideAxis:axis,slideMin:minT,slideMax:maxT})
    }
    function free(x,z,a,placed=false){
      const pose={x,z,a,c:0}
      bars.push({pose,home:{...pose},control:'free',placed,layer:1})
    }
    const track=(x,z,Z)=>line(x,z,x,Z,'track')
    const gate=(x,z,span,dir,switchId,mode)=>posts.push({x,z,signal:true,span,dir,switchId,switchMode:mode,longArm:true})
    const sw=(x,z,id,mode,tilt)=>posts.push({x,z,switch:true,id,mode,radius:.36,pressed:false,tilt,tiltTol:.22})
    const obstacle=(x,z)=>posts.push({x,z})
    if(n===6){
      // 07 is one folded route with a single exposed gap and one pinned bridge.
      rack(0,4.5,0)
      track(-3.6,.15,3.2)
      line(-2.15,1.32,-3.6,.15,'track')
      line(-3.6,3.2,-.9,4.0,'track')
      line(.9,5.0,3.6,5.8,'track')
      track(3.6,5.8,8.84)
      line(3.6,8.84,2.15,7.68,'track')
      line(-2.15,7.68,-3.6,8.84,'track')
      obstacle(-2.6,2.4)
    }else if(n===7){
      // Second yard: folded route, angled gap, sliding rod brace on the right, and a gate opened by the right button.
      line(-2.15,1.32,-4.5,2.6,'track')
      track(-4.5,2.6,4.5)
      line(-4.5,4.5,-1.0,5.9,'track')
      line(1.0,6.7,4.5,8.1,'track')
      line(1.0,5.4,3.3,5.4,'track')
      gate(-1.5,7.5,5,1,'s08','latch')
      translate(0,2.0,PI/2,{x:1,z:0},-3.0,4.5)
      sw(6.2,1.32,'s08','latch')
    }else if(n===8){
      // A shared traverse serves both sidings before the diagonal crossing.
      translate(0,2,PI/2,{x:1,z:0},-4.05,4.05)
      rack(-2,5.26,.19)
      track(-1.14,.45,3.44)
      track(.66,4.46,8.7)
      track(-2.94,7.65,8.8)
      line(-2.94,8.8,-2.15,7.68,'track')
      tokens.push({x:-3.84,z:2.24,r:.41,kind:'key',rider:true})
      sw(6.24,1.24,'relay','latch')
      posts[posts.length-1].guard={x:5.4,half:1.02,key:tokens[0]}
      gate(-3.64,6.88,7.28,1,'relay','latch')
    }else{
      // Sparse junction. Each outer bearing ends before its replacement.
      function cut(x,z,X,Z){
        line(x,z,X,Z,'sky')
        Object.assign(rails[rails.length-1],{startCap:true,endCap:true})
      }
      const parcel=(x,z)=>tokens.push({x,z,r:.43,kind:'parcel',rider:true})
      cut(-1.14,.28,-.56,4.05)
      cut(1.12,.45,1.74,9.16)
      cut(-2.42,5.53,-1.74,9.16)
      cut(-1.74,9.16,-1.74,11.5)
      cut(1.74,9.16,1.74,11.5)

      cut(-1.74,9.16,-4.46,8.44)
      cut(-1.74,11.5,-9.13,10.62)
      rack(-5.92,7.94,1.08)
      cut(-7.41,7.48,-12.64,9.38)
      rack(-10.64,11.43,2.04)
      cut(-12.18,12.16,-13.38,10.26)
      parcel(-11.49,11.74)

      cut(1.74,11.5,4.08,12.1)
      cut(1.74,9.16,4.26,8.4)
      rack(6.65,9.1,1.24)
      translate(6.64,14.65,0,{x:0,z:1},-4.07,.15)
      cut(9.14,10.98,13.84,12.81)
      cut(9.22,9.42,11.32,9.03)
      cut(12.73,7.31,14.63,9.2)
      parcel(13.36,8.17)

      cut(-1.74,11.5,-2.06,15.5)
      cut(1.74,11.5,.06,16.82)
      line(-1.82,15.18,-1.82,18.06,'tram')
      shuttle={time:0,rail:rails[rails.length-1],from:[-1.82,15.18],to:[-.18,16.5],span:2.88}
      cut(-2.06,17.74,-3.85,22.62)
      cut(.06,19.06,-.49,25.4)
      cut(-5.47,24.11,-2.03,28.66)
      line(-3.48,23.03,-5.10,24.52,'tram')
      shuttle2={time:0,rail:rails[rails.length-1],from:[-3.48,23.03],to:[-4.22,22.21],dx:-1.62,dz:1.49}
      parcel(-5.04,24.92)
      cut(1.48,26.96,2.98,31.64)
      cut(-.37,30.02,-1.48,34.76)
      cut(1.14,33.08,1.76,35.18)
      line(-1.81,28.34,-1.81,31.22,'tram')
      shuttle3={time:0,rail:rails[rails.length-1],from:[-1.81,28.34],to:[-.15,29.68],span:2.88}
      cut(-2.97,26.98,-.99,26.49)
      cut(-.99,26.49,.94,27.24)
    }
 }else if(n===3){
   // A pair of offset cattle gates. The pole threads both on the same diagonal.
   for(const k of [-1,1]){
     line(k*1.2,.31,1.45+k*1.08,1.6)
     line(1.45+k*1.08,1.6,-1.45+k*1.08,7.4)
     line(-1.45+k*1.08,7.4,k*1.2,8.69)
   }
    for(const z of [1.55,2.61,5.35]){
     const x=(4.5-z)*.5
     line(x-1.43,z,x+1.43,z)
   }
   for(const z of [4.03,4.97])for(const k of [-1,1])posts.push({x:(4.5-z)*.5+k*1.08,z})
 }else if(n===4){
   // Long diagonal reach. The far side is beyond half a pole.
   for(const rev of [false,true]){
     const y=z=>rev?D-z:z,x=v=>rev?-v:v
     line(x(-1.27),y(.22),x(-2.12),y(2.74))
     line(x(1.26),y(.22),x(-.03),y(2.74))
     line(x(-1.42),y(.31),x(1.45),y(.31))
     line(x(-1.93),y(1.32),x(.89),y(1.32))
     line(x(-2.12),y(2.74),x(-.03),y(2.74))
   }
 }else if(n===5){
   // The far trestle must be raised by a rider standing on the brass plate.
   lift={x:-4.08,z:1.76,radius:.52,progress:0,active:false}
   const pen=(x,z,w,h)=>{
     line(x-w,z-h,x+w,z-h)
     line(x+w,z-h,x+w,z+h)
     line(x+w,z+h,x-w,z+h)
     line(x-w,z+h,x-w,z-h)
   }
   pen(0,.85,1.14,.78)
   pen(-4.08,1.76,1.04,1.19)
   line(-5.1,1.49,-3.05,1.49)
   pen(-3.75,7.24,.97,1.19)
   line(-4.71,7.51,-2.8,7.51)
   pen(0,8.15,1.14,.78)
   for(const r of rails.slice(13))r.lift=true
   for(const r of rails)if(r.type==='end')r.lift=true
   for(const k of [-1,1])posts.push({x:-3.92+k*.8,z:4.5})
 }else if(n===0){
   line(-1.98,.45,-.72,4.84);line(1.02,.7,1.92,3.52)
   line(-1.9,3.97,-1.28,8.7);line(2.02,2.8,.76,6.64)
   line(.36,5.43,1.91,8.44);line(-2.65,2.45,-.75,3.3)
 }else if(n===1){
   for(const k of [-1,1]){
     line(k*.78,.22,k*.78,3.92)
     line(k*.78,5.08,k*.78,8.8)
   }
   line(-2.24,3.62,2.24,3.62)
   line(-2.24,5.38,2.24,5.38)
 }else{
   // Three rafts. Only diagonal spans can reach the next pair of edges.
   for(const flip of [false,true]){
     const z=v=>flip?D-v:v
     line(-1.22,z(.13),-1.02,z(1.52))
     line(-1.02,z(1.52),1.13,z(1.61))
     line(1.13,z(1.61),.91,z(-.28))
   }
   line(2.36,3.46,4.43,3.74)
   line(4.43,3.74,4.81,5.45)
   line(4.81,5.45,2.39,5.57)
   line(2.39,5.57,2.36,3.46)

 }
 const layout={n,finish:D,tokens,rails,posts,lift,bars,shuttle,shuttle2,shuttle3,shuttles:[shuttle,shuttle2,shuttle3].filter(Boolean),railway:n>=6&&n<=8,extra:[],
   bounds:n>=6?{minX:n>=9?-16:-7.2,maxX:n>=9?16:7.2,minZ:-1.8,maxZ:D+1.8}:null}
 if(bars.length){
   layout.pivot=bars.find(b=>b.control==='rotate')
   layout.extra=stack(layout).extra
 }
 return layout
}
function rodRail(q){
 const [x,z]=point(q,-H),[X,Z]=point(q,H)
 return {x,z,X,Z,type:'rod'}
}
// Resolve from the ground up. Unanchored cycles cannot carry any weight.
function stack(layout,edit,pose,parked=false){
 const base=layout.rails.filter(r=>r.type!=='tram')
 const extra=[],levels=[],waiting=[]
 for(const b of layout.bars){
   const q=b===edit?pose:b.pose
   if(b.control==='rotate'&&(abs(q.c)>eps||hypot(q.x-b.home.x,q.z-b.home.z)>eps))
     return {valid:false,extra,levels}
   if(b.control==='translate'){
     const ax=b.slideAxis?.x??1,az=b.slideAxis?.z??0
     const along=(q.x-b.home.x)*ax+(q.z-b.home.z)*az
     const side=(q.x-b.home.x)*az-(q.z-b.home.z)*ax
     if(abs(q.a-b.home.a)>eps||abs(q.c)>eps||abs(side)>eps||along<b.slideMin-eps||along>b.slideMax+eps)
       return {valid:false,extra,levels}
   }
   if(b.control==='free'&&abs(q.c)>eps)return {valid:false,extra,levels}
   const temporary=b===edit&&parked
   const translateActive=b.control==='translate'&&(b.placed||b===edit)
   if(b.control==='rotate'||temporary||translateActive){
     if(collision(q,layout,true))return {valid:false,extra,levels}
     extra.push(rodRail(q));levels.push({b,layer:1,hits:null})
   }else if(b.control==='free'&&(b.placed||b===edit))waiting.push(b)
 }
 const pinned=extra.length
 for(let layer=1;waiting.length&&layer<=layout.bars.length;layer++){
   const below=layer===1?base:base.concat(extra),count=waiting.length
   for(let i=count-1;i>=0;i--){
     const b=waiting[i],q=b===edit?pose:b.pose
     if(collision(q,layout,true))continue
     const bearing=below.filter(r=>abs(cos(q.a)*(r.Z-r.z)-sin(q.a)*(r.X-r.x))>.001)
     const hits=check(q,{rails:bearing})
     if(hits.fail||hits.hi-hits.lo<.45)continue
     waiting.splice(i,1);extra.push(rodRail(q));levels.push({b,layer,hits})
   }
   if(waiting.length===count&&!(layer===1&&pinned))break
 }
 return {valid:waiting.length===0,extra,levels}
}
function refreshBarSupport(layout,bar,pose,parked=false){
 const result=stack(layout,bar,pose,parked)
 if(result.valid)layout.extra=result.extra
 return result
}
function slide(layout,t){
 for(const car of layout.shuttles||[]){
  car.time=t
  // 2.4 s at each socket, 1.6 s crossing. The player must move independently.
  const phase=((t%8)+8)%8
  const f=clamp((phase<4?phase:8-phase)-1.2,0,1.6)/1.6
  const u=f*f*(3-2*f),r=car.rail
  r.x=mix(car.from[0],car.to[0],u)
  r.z=mix(car.from[1],car.to[1],u)
  r.X=r.x+(car.dx??0);r.Z=r.z+(car.dz??car.span)
 }
}
function check(p,map){
 if(map.bounds&&(p.x<map.bounds.minX||p.x>map.bounds.maxX||p.z<map.bounds.minZ||p.z>map.bounds.maxZ))
    return {s:[],lo:NaN,hi:NaN,margin:-1,fail:'Out of bounds',goal:false}
 const u=cos(p.a),v=sin(p.a),s=[],dock=[]

 for(const r of map.extra?.length?map.rails.concat(map.extra):map.rails){
   if(r.lift&&map.lift.progress<1)continue
   const x=r.x-p.x,z=r.z-p.z,dx=r.X-r.x,dz=r.Z-r.z,den=u*dz-v*dx
   function hit(d){
     if(abs(d)>H+eps)return
     if(r.type==='end')dock.push({r,d})
     if(!s.some(b=>abs(b-d)<eps))s.push(d)
   }
   if(abs(den)>eps){
     const t=(x*v-z*u)/den
     const pad=r.type==='socket'?.045/hypot(dx,dz):eps
     if(t>=-pad&&t<=1+pad)hit((x*dz-z*dx)/den)
   }else if(abs(x*v-z*u)<eps){
     const a=x*u+z*v,b=a+dx*u+dz*v
     const from=max(-H,min(a,b)),to=min(H,max(a,b))
     if(from<=to+eps){hit(from);hit(to)}
   }
 }

 s.sort((a,b)=>a-b)
 const lo=s[0],hi=s[s.length-1],margin=s.length>1?min(p.c-lo,hi-p.c):-1
  const lip=map.n!==levelCount-1||dock.some(h=>p.z+h.d*v>=map.finish-.18)
  return {s,lo,hi,margin,fail:(s.length<2?'Not enough support':margin< -eps?'Center of gravity out of range':''),goal:lip&&objectivesMet(map)&&dock.some(a=>dock.some(b=>a.r!==b.r&&abs(a.d-b.d)>eps))}
}
function tween(p,q,t){
 let a=t===1?q.a:mix(p.a,q.a,t),c=mix(p.c,q.c,t),x=mix(p.x,q.x,t),z=mix(p.z,q.z,t)
 if(q.a!==p.a){x=p.x+p.c*(cos(p.a)-cos(a));z=p.z+p.c*(sin(p.a)-sin(a))}
 return {x,z,a,c}
}
function objectivesMet(map){
 return (map.tokens||[]).every(t=>t.taken)&&(map.posts||[]).every(g=>!g.signal||g.open)
}
function collect(p,map){
 for(const t of map.tokens||[]){
   if(t.taken)continue
   const reach=t.rider?[p.c]:[-H,H]
   t.taken=reach.some(d=>{const [x,z]=point(p,d);return hypot(x-t.x,z-t.z)<=t.r})
 }
}
function updateSwitches(p,map,edit,editedPose){
 // Switches are rider-operated. Spare rods can carry weight but cannot activate them.
 const rods=[p]
  for(const sw of map.posts||[])if(sw.switch){
    if(sw.guard&&!sw.guard.key.taken)continue
    const touched=rods.some(rod=>{
      if(sw.tilt!=null&&abs(Math.atan2(Math.sin(rod.a-sw.tilt),Math.cos(rod.a-sw.tilt)))>(sw.tiltTol??.16))return false
      const [x,z]=point(rod,-H),[X,Z]=point(rod,H),rx=X-x,rz=Z-z
     const t=clamp(((sw.x-x)*rx+(sw.z-z)*rz)/(rx*rx+rz*rz||1),0,1)
     return hypot(sw.x-(x+t*rx),sw.z-(z+t*rz))<=(sw.radius||.23)
   })
   if(sw.mode==='latch'&&touched)sw.latched=true
   sw.pressed=sw.mode==='latch'?!!sw.latched:touched
 }
 for(const gate of map.posts||[])if(gate.signal){
   const sw=(map.posts||[]).find(item=>item.switch&&item.id===gate.switchId)
   gate.open=!!sw?.pressed
 }
}
function collision(p,map,installing=false){
  for(const post of map.posts||[]){
    const dx=post.x-p.x,dz=post.z-p.z
    if(post.switch){
      const g=post.guard
      if(!g||g.key.taken||installing)continue
      // Closest points between the player rod and the north-south boom.
      const u=cos(p.a),v=sin(p.a),gx=g.x-p.x
      const d=abs(u)>eps?clamp(gx/u,-H,H):0
      if(abs(d*u-gx)<.17&&abs(d*v-dz)<=g.half)return post
      for(const z of [dz-g.half,dz+g.half]){
        const t=clamp(gx*u+z*v,-H,H)
        if(hypot(gx-t*u,z-t*v)<.17)return post
      }
      // A locked plunger cannot be hit from behind either.
      const t=clamp(dx*u+dz*v,-H,H)
      if(hypot(dx-t*u,dz-t*v)<=post.radius)return post
      continue
    }
    if(post.signal){
      // The thin rod slips under the long crossing bar; only the seated rider is stopped.
      if(!installing&&!post.open){
        const [cx,cz]=point(p,p.c)
        const span=post.span||5
        const lo=post.dir>0?post.x:post.dir<0?post.x-span:post.x-span/2
        const hi=post.dir>0?post.x+span:post.dir<0?post.x:post.x+span/2
        const nearX=clamp(cx,lo,hi)
        if(hypot(nearX-cx,post.z-cz)<.55)return post
      }
      continue
    }
    const u=clamp(dx*cos(p.a)+dz*sin(p.a),-H,H)
    if(hypot(dx-u*cos(p.a),dz-u*sin(p.a))<.37)return post
  }
}
function sweep(p,q,map){
  let safe=p,triggered=false
  const steps=max(1,Math.ceil((hypot(p.x-q.x,p.z-q.z)+abs(p.c-q.c)+2*H*abs(p.a-q.a))/.008))
  for(let i=1;i<=steps;i++){
    const pose=tween(p,q,i/steps)
    if(map.balers&&!debugNoFall&&map.balers.some(b=>inHayLane(pose,b)))return {pose:safe,status:check(safe,map),hayHit:true}
    const blocked=collision(pose,map)
    if(blocked)return {pose:safe,status:check(safe,map),blocked,triggered}
    safe=pose
    let status=check(pose,map)
    if(!status.fail){collect(pose,map);updateSwitches(pose,map);if(map.tokens?.length||map.posts?.length)status=check(pose,map)}
    if(map.lift&&!map.lift.active&&!status.fail){
      const [x,z]=point(pose,pose.c)
      if(hypot(x-map.lift.x,z-map.lift.z)<=map.lift.radius)triggered=true
    }
    if(status.fail||status.goal||i===steps)return {pose,status,triggered}
  }
}
if(typeof module!=='undefined')module.exports={collect,objectivesMet,levelCount,railY,stack,refreshBarSupport,slide,home,point,course,check,sweep,tween,collision,updateSwitches}
