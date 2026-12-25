const atlas=new Image()
atlas.src=pilotSheet
const motion={v:0,sway:0,turn:0,heading:0}
function resetMotion(){
 Object.assign(motion,{v:0,sway:0,turn:0,x:p.x,z:p.z,c:p.c,a:p.a,heading:p.a})
}
function animateRider(dt){
 const m=motion,t=max(.001,dt),follow=1-Math.exp(-10*t)
 const dx=(p.x-m.x)+(p.c-m.c)*cos(p.a),dz=(p.z-m.z)+(p.c-m.c)*sin(p.a)
 m.v=mix(m.v,min(1,hypot(dx,dz)/(t*3)),follow)
 m.sway=mix(m.sway,clamp((dx*cos(az)+dz*sin(az))/t,-3,3),follow)
 m.turn=mix(m.turn,clamp((p.a-m.a)/t,-2,2),follow)
 m.heading=mix(m.heading,p.a,1-Math.exp(-15*t))
 Object.assign(m,{x:p.x,z:p.z,c:p.c,a:p.a})
}
function pilotSize(){
 const [x,z]=point(p,p.c)
 const depth=-new V(x,.18+drop,-z).applyMatrix4(camera.matrixWorldInverse).z
 return clamp(scale*.044*16/max(3,depth),1.25,13)
}
const cloth=document.createElement('canvas')
cloth.width=128;cloth.height=80
const thread=cloth.getContext('2d')
function scarf(k,x,y,force,g,yaw){
 const wind=cos(yaw-.35),a=now*4.1
 thread.clearRect(0,0,128,80)
 for(let j=1;j>=0;j--){
   const length=17+force*6-j*4
   const points=[]
   for(let i=0;i<=length*4;i++){
     const t=i/(length*4),b=a-t*5+j*.65
     const px=Math.round(2*t*(length*wind+1.4*sin(b*.5)))
     const py=Math.round(2*t*(1+j*3-4*force+2*sin(b)+1.2*sin(b*1.7))-3*sin(t*PI))
     const h=t>.84?3:t>.55?4:5
     points.push([64+px,40+py,h,sin(b)])
   }
   thread.fillStyle='#471329'
   for(const [u,v,h] of points)thread.fillRect(u-1,v-1,3,h+2)
   for(const [u,v,h,w] of points){
     thread.fillStyle=j?'#872037':w<-.2?'#a11e38':'#c42a42'
     thread.fillRect(u,v,1,h)
     thread.fillStyle=j?'#ad2940':w>.32?'#ef5260':'#ce354b'
     thread.fillRect(u,v,1,1)
   }
 }
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(cloth,x-32*k,y-20*k,64*k,40*k)
 g.restore()
}
// The pose rig uses local units. Every crop samples the original sheet directly.
function paint(g,sx,sy,sw,sh,x,y,w,h){
 const u=atlas.naturalWidth/144,v=atlas.naturalHeight/144
 g.drawImage(atlas,sx*u,sy*v,sw*u,sh*v,x,y,w,h)
}
// Eye bounds in the original sheet, with the lash slope in pixels.
const eyeMasks=[
 [[116,122,146,153,0],[174,122,204,153,0]],
 [[465,120,496,150,0],[521,120,540,150,0]],[[816,120,846,150,0]],
 [],[],[],[[714,438,742,469,0]],[[1026,435,1046,466,0],[1070,435,1100,466,0]],
 [[117,788,145,811,3],[174,788,202,811,-3]],
 [[474,788,503,813,-5],[525,773,543,798,-9]],[[816,776,840,799,-10]],
 [],[],[],[[716,1086,736,1110,10]],[[1025,1092,1040,1116,8],[1061,1106,1088,1130,6]]
]
function eyelids(g,id,k,cut,amount){
 if(amount<=0||!eyeMasks[id].length)return
 g.save()
 g.translate(-18*k,-cut*k)
 g.scale(36*k/313.5,36*k/313.5)
 g.translate(-(id%4)*313.5,-Math.floor(id/4)*313.5)
 for(const [x,y,right,bottom,slope] of eyeMasks[id]){
   const w=right-x,h=bottom-y-abs(slope)+(id>=8?5:0)
   g.save();g.translate(x,y+max(0,-slope));g.transform(1,slope/w,0,1,0,0)
   const lid=amount*h*(id>=8?.56:.69)
   g.fillStyle='#ffdecb'
   g.fillRect(0,0,w,lid)
   g.fillRect(0,h*(1-.46*amount),w,h*.46*amount)
   g.fillStyle='#301b27'
   g.fillRect(1,lid-3,w-2,5)
   g.fillRect(5,lid+2,w-10,2)
   g.restore()
 }
 g.restore()
}
function drawPilot(cx,cy,k,angle,action,ctx=hud.getContext("2d"),yaw=az){
 const g=ctx
 if(!atlas.naturalWidth)return
 const high=el>1.01
 const i=(Math.round(-angle*4/PI)%8+8)%8,sx=i%4*36,sy=((i>>2)+(high?2:0))*36
 const back=i>=3&&i<=5
 const seat=high?[26,27,28,28,29,28,28,27][i]:29
 const ax=[18,17,15,17,18,19,21,19][i]
 const m=motion,run=action==='move',risk=action==='risk',fall=action==='fall',win=action==='win'
 const phase=now*5.6
 const force=focus&&run?.8:m.v
 const tilt=fall?sin(phase)*.29:risk?.115*sin(phase):-.028*m.sway+.035*m.turn+(focus&&action==='turn'?.09*sin(phase):0)
 const lift=win?max(0,sin(phase))*2.4:0
 const cut=high?23:21
 const breath=.28*sin(now*2.55)+force*.2*sin(phase)
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 g.translate(cx,cy-lift*k);g.rotate(tilt+.012*sin(now*2.1)+.014*m.turn)
 // One continuous sprite transform around the seat, with no cut edges.
 g.scale(1+breath*.008,1-breath/seat)
 const x=-ax*k,y=-seat*k
 const scarfX=(18-ax+(i===2?-4:i===6?4:0))*k,scarfY=y+(cut-.2)*k
 if(!back)scarf(k,scarfX,scarfY,force,g,yaw)
 paint(g,sx,sy,36,36,x,y,36*k,36*k)
 if(back)scarf(k,scarfX,scarfY,force,g,yaw)
 g.translate(x+18*k,y+cut*k)
 const blinkTime=now%3.72
 if(now>.2&&blinkTime<.16)eyelids(g,i+(high?8:0),k,cut,min(1,blinkTime/.05,(.16-blinkTime)/.08))
 g.restore()
}
