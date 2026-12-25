function disc(x,y,r,col,edge=navy,w=2.5){
 g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=col;g.fill();g.strokeStyle=edge;g.lineWidth=w;g.stroke()
}
function stroke(x,y,X,Y,color,width){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke()
}
// Rasterize the handle once to prevent per-frame edge coverage changes.
const endIcon=document.createElement('canvas')
endIcon.width=endIcon.height=26
const icon=endIcon.getContext('2d')
for(const [radius,fill] of [[12,navy],[10,'#fa3948'],[5,'#fff'],[3,navy]]){
 icon.beginPath();icon.arc(13,13,radius,0,2*PI);icon.fillStyle=fill;icon.fill()
}
function exiting(){return endOfScene()&&(mode==='dock'||mode==='done')}
function easeRange(x,a,b){
 const t=clamp((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
}
function followExit(){
 const align=easeRange(timer,0,2.25)
 const enter=easeRange(timer,1.76,4)
 const yaw=Math.atan2(sin(az),cos(az))*(1-easeRange(timer,0,1.85))
 const pitch=mix(el,.06,align)
 const radius=mix(16,5,align)-enter*4.85
 const center=new V(p.x,.81+drop,-p.z).lerp(new V(0,threshold+1.27,gate.position.z-1.2),enter)
 center.lerp(target,1-align)
 camera.near=mix(2,.045,align)
 camera.fov=mix(camera.fov,52,align)
 camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(radius).add(center)
 camera.up.set(-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch))
 camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 scale=B/(32*Math.tan(camera.fov*PI/360))
 $('veil').style.opacity=timer>2.3?easeRange(gate.position.z-camera.position.z,0,.82):0
 return yaw
}
function riderAction(){return focus?['idle','move','turn','risk','fall','win'][preview]:mode==='fall'?'fall':mode==='dock'||mode==='done'?'win':status.margin<.24?'risk':drag?.kind==='turn'?'turn':drag&&drag.kind!=='orbit'?'move':'idle'}
// Keep the seated sprite on the pole, in the same depth buffer as the scenery.
const riderCanvas=document.createElement('canvas')
riderCanvas.width=riderCanvas.height=576
const riderInk=riderCanvas.getContext('2d'),riderMap=new T.CanvasTexture(riderCanvas)
const rider=new T.Sprite(new T.SpriteMaterial({map:riderMap,alphaTest:.1,depthWrite:true}))
rider.center.set(.5,.375);rider.renderOrder=2010
rider.layers.set(1);camera.layers.enable(1);scene.add(rider)
function placeRider(viewYaw){
 const [x,z]=point(p,p.c)
 const seat=new V(x,.18+drop,-z)
 const depth=-seat.clone().applyMatrix4(camera.matrixWorldInverse).z
 rider.position.copy(seat).lerp(camera.position,.145/max(.2,depth))
 rider.scale.setScalar(64*pilotSize()*(depth-.145)/(16*scale))
 rider.material.opacity=exiting()?1-easeRange(p.z,-gate.position.z-.42,-gate.position.z):
   mode==='fall'?(meadow()?1-easeRange(timer,impactTime(),impactTime()+.19):clamp(1.25-timer*2.3,0,1)):1
 rider.visible=rider.material.opacity>.01&&depth>.2
 if(!rider.visible)return
 riderInk.clearRect(0,0,576,576)
 const orientation=viewYaw-motion.heading+facing+(mode==='dock'&&!endOfScene()?PI*travel:0)
 drawPilot(288,360,9,orientation,riderAction(),riderInk,viewYaw)
 riderMap.needsUpdate=true
}
// The pointer canvas also supplies pixel-aligned controls. Interpolate the pole's
// projected depth across the control strip so foreground objects hide it.
hud.style.opacity='0'
const controlMap=new T.CanvasTexture(hud)
controlMap.generateMipmaps=false;controlMap.minFilter=controlMap.magFilter=T.NearestFilter
const controls=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{art:{value:controlMap},a:{value:new V()},b:{value:new V()},size:{value:new T.Vector2()}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D art;uniform vec3 a,b;uniform vec2 size;
 void main(){
   vec4 col=texture2D(art,v);if(col.a<.01)discard;
   vec2 d=(b.xy-a.xy)*size;
   float t=clamp(dot((2.*v-1.-a.xy)*size,d)/max(dot(d,d),.0001),0.,1.);
   gl_FragDepthEXT=.5+.5*mix(a.z,b.z,t);
   gl_FragColor=col;
 }`,extensions:{fragDepth:true}
}))
controls.frustumCulled=false;controls.renderOrder=2020;controls.layers.set(1);scene.add(controls)
function overlay(viewYaw){
 placeRider(viewYaw)
 controls.visible=!focus&&!exiting()&&mode!=='fall'
 const u=controls.material.uniforms
 u.size.value.set(W,B)
 for(const [s,dst] of [[-H,u.a.value],[H,u.b.value]]){
   const [x,z]=point(p,s)
   dst.set(x,.18+drop,-z)
   const depth=-dst.clone().applyMatrix4(camera.matrixWorldInverse).z
   dst.lerp(camera.position,.18/max(depth,.21)).project(camera)
 }
 controlMap.needsUpdate=controls.visible
 g.clearRect(0,0,W,B)
 const [cx,cy]=pos(p.c)
 if(mode==='play'&&!focus){
   const [x,y]=pos(status.lo),[X,Y]=pos(status.hi)
   stroke(x,y,X,Y,navy,7);stroke(x,y,X,Y,status.margin<.21?'#ff5948':'#b7e1df',2)
   disc(cx,cy+4,5,status.margin<.21?'#fa5534':mint,'#102640',3);disc(cx,cy+4,1.5,'#fffdf0','#fffdf0',1)
   for(const s of status.s)disc(...pos(s),5,'#fffdf4')
 }
 if(controls.visible)for(const sign of [-1,1]){
   const [x,y]=pos(sign*H)
   g.drawImage(endIcon,Math.round(x)-13,Math.round(y)-13)
 }
 $('tip').textContent=now<until&&!focus&&!exiting()?notify:''
 $('look').setAttribute('aria-pressed',focus)
}
// Reuse two batches for the whole lake. Sample trajectories in transfer time.
const spray=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xefffff}),640)
const ripples=new T.InstancedMesh(new T.RingGeometry(.917,1,48,1,.12,5.68),new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying float fade;void main(){
   fade=1.-smoothstep(.14,.9,length(instanceMatrix[0].xyz));
   vec3 p=position*(1.+.034*sin(position.x*9.+position.y*4.));
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying float fade;void main(){gl_FragColor=vec4(.87,1.,1.,.68*fade);}`
}),128)
const particle=new T.Object3D()
for(const batch of [spray,ripples]){
 batch.frustumCulled=false;batch.count=0;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(batch)
}
function impactTime(){return Math.sqrt((.18-(meadow()?riverY:lakeY))/8)}
function riderSplash(){
 const surface=meadow()?riverY:lakeY
 const age=timer-impactTime()
 if(age<0)return
 const [x,z]=point(p,p.c)
 for(let i=0;i<64;i++){
   const a=i*2.39996,t=age-.025*(1+sin(i*7))
   const duration=.42+.18*cos(i*13.7),u=t/duration
   if(u<0||u>=1)continue
   const radius=.14+t*(2.8+1.05*sin(i*4.1))
   const h=7.9*t*(duration-t)
   const size=(.078+.024*cos(i*3.4))*(1-.7*u)
   particle.position.set(x+radius*cos(a),surface+h,-z+radius*sin(a))
   particle.rotation.set(.46*sin(a)*(1-2*u),0,-.46*cos(a)*(1-2*u))
   particle.scale.set(size,size*(1.35+2*abs(1-2*u)),size)
   particle.updateMatrix();spray.setMatrixAt(spray.count++,particle.matrix)
 }
 if(railway())return
 for(let i=0;i<3;i++){
   const t=age-.14*i
   if(t<0||t>.65)continue
   const r=.16+1.55*t
   particle.position.set(x,surface+.01,-z)
   particle.rotation.set(-PI/2,0,i*2.15)
   particle.scale.set(r,r,1)
   particle.updateMatrix();ripples.setMatrixAt(ripples.count++,particle.matrix)
 }
}
function splash(r,u,rising){
 const age=u-(rising?.43:.31)
 if(age<0||age>.68)return
 const dx=r.X-r.x,dz=r.Z-r.z,L=hypot(dx,dz),seed=r.x*41+r.Z*12
 const count=Math.ceil(L*6)
 for(let j=0;j<count;j++){
  const f=(j+.5)/count,phase=seed+j*17.17
  const x=r.x+dx*f,z=-r.z-dz*f-(rising?stride:0)
  const time=age-.045*(1+sin(phase))
  if(time<0)continue
  if(j%8===2&&time<.58){
   const radius=.14+time*(1.55+.15*cos(phase))
   particle.position.set(x,lakeY+.012,z)
   particle.rotation.set(-PI/2,0,phase)
   particle.scale.set(radius,radius,1)
   particle.updateMatrix();ripples.setMatrixAt(ripples.count++,particle.matrix)
  }
  const life=time/((rising?.39:.31)+.11*cos(phase*2))
  if(life>=1)continue
  const side=(j%2?1:-1)*(.1+life*(.46+.22*cos(phase)))
  const size=(.049+.015*sin(phase*3))*(1-life*.68)
  const height=(rising?.68:.42)+.23*cos(phase*2)
  particle.position.set(x+side*dz/L,lakeY+.025+height*4*life*(1-life),z+side*dx/L)
  particle.rotation.set(0,0,.5*sin(phase)*(1-2*life))
  particle.scale.set(size,size*(1.2+2*abs(.5-life)),size)
  particle.updateMatrix();spray.setMatrixAt(spray.count++,particle.matrix)
 }
}
// Pass through the waterline in course order. The V carrier stays level.
function immerse(obj,r,t,rising){
 const along=clamp((r.z+r.Z)*.5/D,0,1)
 const start=rising?.18+.32*along:.29*along
 const u=clamp((t-start)/.49,0,1),ease=u*u*(3-2*u)
 if(meadow()){
   const depth=(.38-riverY)*(rising?1-ease:ease)
   obj.position.y=-depth
   obj.userData.wake.position.y=riverY+.024+depth
   obj.userData.wake.visible=depth< -riverY
   obj.userData.wake.scale.y=.76*(1-depth/(.38-riverY))
   return
 }
 splash(r,u,rising)
 const depth=.32*(rising?1-ease:ease)
 obj.position.y=-depth
 const wake=obj.userData.wake
 wake.position.y=lakeY+.003+depth
 wake.scale.y=1.04*clamp(1-depth/.21,0,1)
 wake.visible=depth<.21
}
function transfer(){
 const last=endOfScene(),t=clamp((timer-.18)/2.12,0,1),s=t*t*(3-2*t)
 travel=s
 const a=last?0:PI*s,delta=Math.atan2(sin(2*snap.a),cos(2*snap.a))*.5
 const step=last?5.1:stride-D
 const settle=clamp(t*2,0,1),left=1-settle*settle*(3-2*settle)
 p={x:(snap.x*cos(a)-(snap.z-D)*sin(a))*left,
    z:D+step*s+(snap.x*sin(a)+(snap.z-D)*cos(a))*left,
    a:snap.a+a-delta*(1-left),c:snap.c*left}
 for(let i=0;i<map.rails.length;i++){
   const obj=rails.children[i],r=map.rails[i]
   if(r.type!=='end'){immerse(obj,r,t,false);continue}
   obj.position.set(-1.65*sin(a),0,-D-step*s-1.65*cos(a))
   obj.rotation.y=Math.atan2(r.Z-r.z,r.X-r.x)+a
 }
 if(!last)for(const obj of nextDeck.children)immerse(obj,obj.userData.rail,t,true)

 if(last){
   const climb=clamp((p.z-D-1.5)/2.2,0,1)
   drop=threshold*climb
   if(timer<4.28)return
 }
 if(t<1)return
 if(last){
   if(!railway()){
     lakeOffset=0;init(stage+1);arrival=.82;$('veil').style.opacity=1
     return
   }
    mode='done';$('done').hidden=false;$('stats').textContent=(testing?tr('test'):'8 / 8')+' · '+tr('falls')+' '+falls
   $('veil').style.opacity=1
 }else{
   const keep=target.clone(),view=[az,el,zoom]
   const carrier=rails.children.filter((o,i)=>map.rails[i].type==='end')
   lakeOffset+=stride;init(stage+1,{...p,z:0})
   ;[az,el,zoom]=view;target.copy(keep);target.z+=stride
   for(let i=0;i<2;i++){
     const obj=carrier[i],j=map.rails.findIndex(r=>r.type==='start'&&r.X*(i?1:-1)<0)
     obj.position.z+=stride
     obj.children[0].children[0].material=rails.children[j].children[0].children[0].material
     rails.children[j].parent=null;rails.children[j]=obj;obj.parent=rails
   }
 }
}
function tick(dt){
 SkyAudio.tick(dt,stage,mode==='menu')
 if(mode==='menu'){paintMenu();return}
 if(railway()){drive(dt);animateBarFall(dt)}
 spray.material.color.set(railway()?0xffab25:0xefffff)
 spray.count=ripples.count=0
 if(arrival>0){arrival=max(0,arrival-dt);$('veil').style.opacity=easeRange(arrival,0,.82)}
 timer+=dt
 if(mode==='fall'){
   drop=max(meadow()?riverY-1.22:-.78,-8*timer*timer)
   riderSplash()
    if(timer>(meadow()?1.96:1.13))init(stage,home(),true)
 }else if(mode==='dock')transfer()
 if(!drag||drag.kind==='orbit')target.lerp(aim(),1-Math.exp(-dt*9))
 for(const batch of [spray,ripples]){
   batch.visible=(mode==='dock'||mode==='fall')&&batch.count>0
   if(batch.visible)batch.instanceMatrix.needsUpdate=true
 }
 animateRider(dt);camera.near=2;orbit()
 if(meadow()&&mode==='fall'){
   const [x,z]=point(p,p.c)
   const follow=easeRange(timer,.09,1.04)*(1-easeRange(timer,1.42,1.96))
   const look=target.clone().lerp(new V(x,max(drop,riverY),-z),follow)
   camera.lookAt(look);camera.updateMatrixWorld()
 }
 const viewYaw=exiting()?followExit():az
 document.body.classList.toggle('crossing',exiting())
 rod.visible=!exiting()||p.z< -gate.position.z+.16
 rod.position.set(p.x,.18+drop,-p.z)
 const tipAngle=meadow()&&mode==='fall'?-(p.c<0?-1:1)*easeRange(timer,0,1.22)*1.32:0
 rod.rotation.set(0,p.a,tipAngle,'YXZ')
 if(tipAngle){
   // Tumble about the seat so that rider and pole share the impact point.
   const [x,z]=point(p,p.c)
   rod.position.set(x,.18+drop,-z).sub(new V(p.c,0,0).applyQuaternion(rod.quaternion))
 }
 rails.visible=!focus;gateTick();updateHardware(dt);overlay(viewYaw);drawLake(viewYaw)
}
resize()
opening()
let prev=performance.now()
function render(time){const dt=min(.06,(time-prev)/1000);prev=time;now+=dt;tick(dt);requestAnimationFrame(render)}
requestAnimationFrame(render)
