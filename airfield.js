// Test each rotating bale against the alpha of the actual animated rider.
let hayMask=null,hayFrame=-1
const hayView=new T.Matrix4(),hayBoxView=new T.Matrix4(),hayCorner=new V()
const hayX=new Float32Array(8),hayY=new Float32Array(8)
function hayTouchesSprite(shot,seat,depth,unit){
 // Project the corners of each box into sprite texels. The intersection of
 // a convex box with a screen row is the span between its outermost edges.
 shot.updateMatrix()
 hayView.multiplyMatrices(camera.matrixWorldInverse,shot.matrix)
 const w=riderCanvas.width,h=riderCanvas.height
 const ax=rider.center.x*w,ay=(1-rider.center.y)*h
 for(const part of shot.children){
   part.updateMatrix()
   hayBoxView.multiplyMatrices(hayView,part.matrix)
   let left=w,right=0,top=h,bottom=0
   for(let i=0;i<8;i++){
     hayCorner.set(i&1?.5:-.5,i&2?.5:-.5,i&4?.5:-.5).applyMatrix4(hayBoxView)
     const k=depth/max(.01,-hayCorner.z)
     const x=hayX[i]=ax+(hayCorner.x*k-seat.x)/unit
     const y=hayY[i]=ay-(hayCorner.y*k-seat.y)/unit
     left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
   }
   if(right<=0||left>=w||bottom<=0||top>=h)continue
   if(!hayMask)hayMask=riderInk.getImageData(0,0,w,h).data
   for(let row=max(0,Math.ceil(top-.5));row<h&&row+.5<=bottom;row++){
     let lo=w,hi=-1
     for(let i=0;i<8;i++)for(let bit=1;bit<=4;bit*=2){
       if(i&bit)continue
       const j=i|bit,a=hayY[i],b=hayY[j]
       if((a>row+.5)===(b>row+.5))continue
       const x=hayX[i]+(hayX[j]-hayX[i])*(row+.5-a)/(b-a)
       lo=min(lo,x);hi=max(hi,x)
     }
     for(let col=max(0,Math.ceil(lo-.5));col<w&&col+.5<=hi;col++){
       if(hayMask[(row*w+col)*4+3]>=26)return true
     }
   }
 }
 return false
}
function inHayLane(pose,b){
 const [x,z]=point(pose,pose.c)
 const seat=new V(x,.18,-z).applyMatrix4(camera.matrixWorldInverse)
 const depth=-seat.z
 const unit=clamp(scale*.044*16/max(3,depth),1.25,13)*depth/(16*scale*9)
 return b.shots.some(s=>{
   if(!s.visible||s.position.y<=-.1)return false
   if(hayFrame!==stage||!atlas.naturalWidth||!(unit>0))return hypot(x-s.position.x,z-b.z)<.47
   // Reject distant projections before reading any sprite pixels.
   const c=hayCorner.copy(s.position).applyMatrix4(camera.matrixWorldInverse)
   if(-c.z+.4<camera.near)return false
   const k=depth/max(.01,-c.z),pad=.4*k*(1+max(abs(seat.x),abs(seat.y))/depth)
   if(abs(c.x*k-seat.x)>unit*288+pad||abs(c.y*k-seat.y)>unit*360+pad)return false
   return hayTouchesSprite(s,seat,depth,unit)
 })
}
function buildBalers(layout,parent){
 if(layout.n<3||layout.n>5)return
 const lanes=[
   [[-1,3.22,5.45,0,3]],
   [[1,4.5,4.9,-.65,4]],
   [[1,2.58,5.15,0,3],[-1,6.28,5.15,-2.42,4]]
 ]
 layout.balers=lanes[layout.n-3].map(([side,z,period,offset,count])=>{
   const o=new T.Group(),x=side*(side<0&&layout.n===5?9.96:8.29)
   parent.add(o);o.position.set(x,0,-z);o.rotation.y=side>0?PI:0
   const red='#a63521',wood='#a16737',iron='#283645',cream='#ffe7ad'
   const plank=(...args)=>box(o,...args)
   for(const k of [-1,1]){
     plank(0,-.43,k*.42,2,.17,.13,wood)
     const wheel=new T.Group();o.add(wheel);wheel.position.set(-.29,-.42,k*.545);wheel.rotation.y=PI/2
     tube(wheel,0,0,0,.19,.47,'#292832')
     tube(wheel,0,0,0,.208,.36,red)
     tube(wheel,0,0,0,.23,.116,cream)
     for(let j=0;j<4;j++)box(wheel,0,0,0,.215,.64,.039,wood).rotation.x=PI*j/4
     plank(.76,-.61,k*.41,.13,.68,.13,iron)
     plank(-.38,.36,k*.445,1.04,.83,.086,red).rotation.x=k*.26
     for(const d of [-.78,-.39,.02])plank(d,.43,k*.514,.064,.8,.05,wood).rotation.x=k*.26
     plank(-.4,.86,k*.56,1.22,.08,.09,cream)
   }
   plank(-.05,-.16,0,1.74,.41,1.03,red)
   plank(-.92,.46,0,.1,.84,1.03,wood)
   for(let i=0;i<8;i++)plank(-.78+i*.116,.84+.064*sin(i*8),0,.126,.22,.82,'#e5ad44').rotation.z=.18*sin(i)
   const chute=new T.Group();o.add(chute);chute.position.y=.43
   for(const k of [-1,1]){
     box(chute,.75,k*.31,0,1.25,.084,.71,iron)
     box(chute,.75,0,k*.315,1.28,.56,.076,red)
     box(chute,1.33,0,k*.327,.13,.65,.085,cream)
     box(chute,1.33,k*.306,0,.13,.085,.74,cream)
   }
   plank(.36,1.01,0,.07,.53,.07,iron)
   const beacon=tube(o,.36,1.34,0,.21,.146,'#ffb31e',.146,true)
   beacon.material=new T.MeshBasicMaterial({color:'#ffc337'})
   const shots=Array.from({length:count},()=>{
     const s=new T.Group();parent.add(s);s.visible=false
     box(s,0,0,0,.47,.38,.41,'#efb23b')
     for(const k of [-1,1]){
       box(s,k*.127,0,0,.048,.402,.434,'#774326')
       box(s,0,k*.082,.208,.461,.028,.024,'#ffda70')
     }
     return s
   })
   const speed=4.8+(layout.n-3)*.39
   const edge=layout.n===5&&side>0?5.22:2.85
   const release=(abs(x)-1.37+edge)/speed
   const flight=.82
   const drag=layout.n===5&&side>0?3.15:2.05
   const landing=-side*(edge+speed*(1-Math.exp(-drag*flight))/drag)
   return {x,z,side,period,time:offset,shots,chute,beacon,speed,release,flight,landing,drag,edge}

 })
}
function advanceBalers(dt){
 // Sample the entire flight even on frames spanning more than one hit radius.
 const n=max(1,Math.ceil(dt*90))
 for(let j=0;j<n;j++)for(const b of map.balers){
   if(mode!=='play')b.cease??=b.time
   b.time+=dt/n
   const phase=(b.time%b.period+b.period)%b.period
   const warn=phase>b.period-.79,burst=phase<(b.shots.length-1)*.34+.14
   b.beacon.material.color.set(warn||burst?'#ff4914':'#425144')
   b.beacon.scale.y=warn?.34+.12*sin(phase*26):.21
   b.chute.position.x=burst?-.16*(1-(phase%.34)/.34)**3:0
   for(let i=0;i<b.shots.length;i++){
     const s=b.shots[i],age=phase-i*.34
     if(b.cease!==undefined&&b.time-age>b.cease+eps){s.visible=false;continue}
     const t=max(0,age-b.release),wet=t-b.flight
     s.visible=b.time>=0&&age>=0&&wet<.05
     if(b.time>=0&&wet>=0&&wet<.58&&j===n-1)haySplash(b.landing,b.z,wet)
     if(!s.visible)continue
     // The bundle keeps its horizontal velocity at release, then tumbles into the river.
     const x=t>0?-b.side*(b.edge+b.speed*(1-Math.exp(-b.drag*t))/b.drag):b.x-b.side*(1.37+age*b.speed)
     const y=.45+.09*sin(min(age,b.release)*3)
     s.position.set(x,y+(riverY-y)*(t/b.flight)**2,-b.z)
     s.rotation.z=b.side*age*4.3;s.rotation.y=age*.9
   }
   if(!debugNoFall&&mode==='play'&&inHayLane(p,b)){loseSupport(true);return}
 }
}
// A few outlying pieces of airfield equipment, always off the contact plane.
function buildAirfield(layout,parent){
 if(layout.n!==levelCount-1)return
 const red='#db4935',ivory='#fff4d8',blue='#20517c',steel='#415773'
 const group=(x,y,z)=>{
   const o=new T.Group();parent.add(o);o.position.set(x,y,-z);return o
 }
 const props=layout.airfield={socks:[]}
 for(const [x,z,sign] of [[-6.72,3.6,-1],[7.8,20,1],[-7.6,31.3,-1]]){
   const o=group(x,3.15,z)
   cloudPole(o,0,13,.105,.059,steel)
   tube(o,0,0,0,.16,.079,ivory,.079,true)
   const sock=new T.Group();o.add(sock)
   sock.rotation.y=sign<0?PI:0
   for(let i=0;i<6;i++){
     tube(sock,.22+.307*i,-.012*i*i,0,.314,.294-i*.029,i%2?ivory:red,.265-i*.029).rotation.z-=.077*i
   }
   props.socks.push(sock)
 }
}
function animateAirfield(layout){
 const props=layout.airfield
 if(!props)return
 props.socks.forEach((o,i)=>{o.rotation.z=.21+.082*sin(now*3.8+i);o.rotation.y=(i===1?0:PI)+.14*sin(now*1.8)})
}
