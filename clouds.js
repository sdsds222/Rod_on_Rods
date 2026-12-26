// Integrate a wind-advected density field along the actual camera ray.
// Only this distant pass is resolution limited. All gameplay stays full-res.
const cloudLayer=new T.Scene(),cloudBuffer=new T.WebGLRenderTarget(2,2,{depthBuffer:false})
function volumeNoise(){
 const n=64,data=new Uint8Array(n*n*n)
 let s=15132
 for(let i=0;i<data.length;i++)data[i]=(s=Math.imul(s,1664525)+1013904223)>>>24
 const tex=new T.Data3DTexture(data,n,n,n)
 tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
 tex.needsUpdate=true
 return tex
}
const vapor=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,depthTest:false,
 uniforms:{field:{value:null},wind:{value:0},origin:{value:0}},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp sampler3D;
 uniform sampler3D field;
 uniform float wind,origin;
 varying vec3 ray;
 float noise3(vec3 p){
   vec3 f=fract(p);
   return texture(field,(floor(p)+f*f*(3.-2.*f)+.5)/64.).r;
 }
 float density(vec3 p){
   vec3 q=p*vec3(.127,.157,.127);
   q.xz=mat2(.8,.6,-.6,.8)*q.xz;
   q+=.35*noise3(q*.65);
   float v=.65*noise3(q)+.255*noise3(q.zxy*2.06+7.3)+.095*noise3(q.yzx*4.09-11.);
   float cap=(p.y+5.1)/4.85;
   float bank=noise3(vec3(q.x*.34,7.8,q.z*.34));
   return smoothstep(.424,.632,v-.21*cap*cap+.30*(bank-.57))*
     smoothstep(.65,2.1,-p.y)*(1.-smoothstep(8.5,10.5,-p.y));
 }
 void main(){
   vec3 d=normalize(ray),sunDir=normalize(vec3(-.46,.38,-.82));
   float mu=max(0.,dot(d,sunDir));
   vec3 mist=vec3(.96,.87,.94)+vec3(.17,.07,.0)*pow(mu,6.);
   vec3 sky=mix(mist,vec3(.21,.50,.86),1.-exp(-max(0.,d.y)*4.3));
   if(d.y>=-.009){gl_FragColor=vec4(sky,1.);return;}
   vec3 ro=cameraPosition-vec3(wind*.31,0.,origin+wind*.19);
   float slope=-d.y,nearT=max(0.,(ro.y+.65)/slope);
   float farT=min(460.,(ro.y+10.5)/slope);
   if(nearT>=farT){gl_FragColor=vec4(mist,1.);return;}
   float stepLen=(farT-nearT)/40.;
   vec3 col=vec3(0.);
   float trans=1.;
   for(int i=0;i<40;i++){
     float t=nearT+(float(i)+.5)*stepLen;
     vec3 p=ro+d*t;
     float den=density(p);
     if(den<.008)continue;
     float shadow=.66*density(p+sunDir*1.45)+.34*density(p+sunDir*3.3);
     float height=smoothstep(-10.,-1.9,p.y);
     float light=clamp(.2+.58*height+.65*(den-shadow)-.48*shadow,0.,1.);
     vec3 lit=mix(vec3(.405,.48,.72),vec3(1.06,1.015,.99),light);
     lit+=vec3(.14,.1,.07)*(1.-shadow)*pow(mu,5.);
     lit=mix(lit,mist,1.-exp(-max(t-26.,0.)*.017));
     float a=1.-exp(-den*1.48*stepLen);
     col+=trans*a*lit;trans*=1.-a;
     if(trans<.008)break;
   }
   // Soft atmospheric depth remains visible only through openings.
   vec3 lower=ro+d*((ro.y+46.)/slope);
   vec3 q=vec3(lower.xz*.064,1.8);
   float vaporBelow=.58*noise3(q)+.29*noise3(q*2.2)+.13*noise3(q*5.16);
   vec3 distant=mix(vec3(.26,.51,.79),vec3(.70,.82,.95),smoothstep(.3,.72,vaporBelow));
   col+=trans*mix(mist,distant,smoothstep(.075,.47,slope));
   gl_FragColor=vec4(col,1.);
 }`
})
const cloudSky=new T.Mesh(new T.SphereGeometry(410,32,24),vapor)
cloudLayer.add(cloudSky)
let cloudRailCube
function cloudRailEnvironment(){
 if(cloudRailCube)return
 const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const cam=new T.CubeCamera(.1,450,target)
 cam.updateMatrixWorld()
 vapor.uniforms.field.value??=volumeNoise()
 vapor.uniforms.wind.value=now;vapor.uniforms.origin.value=lakeOffset
 const saved=renderer.getRenderTarget(),auto=renderer.autoClear
 renderer.autoClear=true
 try{cam.update(renderer,cloudLayer)}finally{renderer.autoClear=auto;renderer.setRenderTarget(saved)}
 cloudRailCube=target.texture
}
const composite=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:false,uniforms:{img:{value:cloudBuffer.texture},coverage:{value:1}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'varying vec2 v;uniform sampler2D img;uniform float coverage;void main(){vec2 h=vec2(.85)/vec2(textureSize(img,0));gl_FragColor=.25*(texture2D(img,v+h)+texture2D(img,v-h)+texture2D(img,v+vec2(h.x,-h.y))+texture2D(img,v+vec2(-h.x,h.y)));gl_FragColor.a=coverage;}'
}))
composite.frustumCulled=false
const cloudView=new T.Scene()
cloudView.add(composite)
const mirrorCloudBuffer=new T.WebGLRenderTarget(240,180,{depthBuffer:false})
function drawClouds(cam){
 const saved=renderer.getRenderTarget()
 const buf=saved?mirrorCloudBuffer:cloudBuffer
 if(saved)buf.setSize(cam===previewCam?300:240,cam===previewCam?400:180)
 if(!saved){
   const ratio=min(1,880/W,540/B)
   buf.setSize(Math.max(1,Math.round(W*ratio)),Math.max(1,Math.round(B*ratio)))
 }
 vapor.uniforms.field.value??=volumeNoise()
 vapor.uniforms.wind.value=now;vapor.uniforms.origin.value=lakeOffset
 cloudSky.position.copy(cam.position)
 renderer.setRenderTarget(buf);renderer.clear();renderer.render(cloudLayer,cam)
 renderer.setRenderTarget(saved);renderer.clear()
 composite.material.uniforms.img.value=buf.texture
 renderer.render(cloudView,cam)
}
// Blend the reflected scenery into its own cloud background in one pass.
 // This keeps overlapping rails opaque relative to each other as they fade.
function paintCloudWorld(cam){
 drawClouds(cam)
 const fade=cam===mirrorCam&&(mode==='dock'||mode==='done')?easeRange(timer,1.9,4.65):0
 if(fade>=1)return
 renderer.render(scene,cam)
 if(fade>0){
   const coverage=composite.material.uniforms.coverage
   coverage.value=fade
   try{renderer.render(cloudView,cam)}finally{coverage.value=1}
 }
}
// The upper edge of each timber crossarm is the original playable segment.
const poleMats=new Map()
function cloudPole(o,x,h,base,top,color){
 const pole=tube(o,x,-h*.5,0,h,base,color,top,true)
 if(!poleMats.has(color)){
   const mat=pole.material.clone()
   mat.transparent=true
   mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying float altitude;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n altitude=(modelMatrix*vec4(position,1.)).y;')
     shader.fragmentShader='varying float altitude;\n'+shader.fragmentShader.replace('#include <output_fragment>','diffuseColor.a*=smoothstep(-7.9,-1.2,altitude);\n#include <output_fragment>')
   }
   poleMats.set(color,mat)
 }
 pole.material=poleMats.get(color)
}
const polishedCylinder=new T.CylinderGeometry(1,1,1,48)
let chromeSurface
function chromePipe(o,x,y,length,radius){
 cloudRailEnvironment()
 chromeSurface??=new T.ShaderMaterial({
   uniforms:{skyCube:{value:cloudRailCube}},
   vertexShader:`varying vec3 n,v;
   void main(){
     vec4 pos=modelMatrix*vec4(position,1.);
     n=normalize(mat3(modelMatrix)*normal);
     v=pos.xyz-cameraPosition;
     gl_Position=projectionMatrix*viewMatrix*pos;
   }`,
   fragmentShader:`uniform samplerCube skyCube;
   varying vec3 n,v;
   void main(){
     vec3 r=reflect(normalize(v),normalize(n));
     vec3 cloud=textureCube(skyCube,r).rgb;
     float l=dot(cloud,vec3(.30,.59,.11));
     vec3 silver=mix(vec3(l),cloud,.24);
     silver=clamp((silver-.51)*1.48+.55,0.,1.);
     silver*=1.-.79*exp(-abs(r.y+.14)*13.);
     silver+=vec3(.42)*exp(-abs(r.y-.12)*32.);
     gl_FragColor=vec4(silver*vec3(.94,.97,1.),1.);
   }`
 })
 const pipe=new T.Mesh(polishedCylinder,chromeSurface)
 pipe.position.set(x,y,0);pipe.rotation.z=-PI/2
 pipe.scale.set(radius,length,radius);o.add(pipe)
}
function skySpar(o,L,r){
 if(r.type==='end'){
   const rail=mesh(o,polishedCylinder,'#ffffff',L/2,-.181,0,true)
   rail.rotation.z=-PI/2;rail.scale.set(.218,L,.218)
   return
 }
 if(r.type==='tram'){
   chromePipe(o,L/2,-.118,L,.155)
   return
 }
 box(o,L/2,-.092,0,L,.24,.234,'#59424a')
 box(o,L/2,.013,0,L,.044,.153,'#dcab7e')
 for(const x of [.126,L-.126]){
   box(o,x,-.086,0,.108,.25,.262,'#343244')
   for(const k of [-1,1]){
     tube(o,x,-.13,k*.145,.154,.066,'#93bfca',.054,true)
     tube(o,x,-.085,k*.145,.044,.082,'#faf3e3',.137,true)
   }
 }
 const x=L*.5
 cloudPole(o,x,8.2,.144,.111,'#514355')
 for(const k of [-1,1]){
   box(o,x+k*.33,-.537,0,.066,1,.076,'#302f42').rotation.z=-k*.78
   tube(o,x,-.6+k*.39,0,.095,.153,'#302d3d',.153,true)
 }
}
const rubberGeo=new T.SphereGeometry(1,24,16)
const rubberColors=new Map()
function gasBalloon(o,y,r,tint){
 if(!rubberColors.has(tint))rubberColors.set(tint,new T.MeshPhongMaterial({
   color:tint,shininess:58,specular:'#9fabb6',emissive:new T.Color(tint).multiplyScalar(.13)
 }))
 const skin=new T.Mesh(rubberGeo,rubberColors.get(tint))
 skin.position.y=y+r*1.29;skin.scale.set(r,r*1.19,r);o.add(skin)
 tube(o,0,y+r*.08,0,r*.29,.14*r,tint,.06*r,true)
 mesh(o,rubberGeo,'#fff8ee',-.36*r,y+1.92*r,.748*r,true).scale.set(.125*r,.197*r,.095*r)
}
// Reuse the painted faces across retries. Each pupil follows the rider in face-local space.
const parcelPaint=[],parcelGaze=new V(),parcelInverse=new T.Quaternion()
function eyeFace(){
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const ctx=tile.getContext('2d'),map=new T.CanvasTexture(tile)
 const material=new T.MeshLambertMaterial({map,emissive:0x040404})
 let last=''
 function paintEye(u,v,open){
   const x=Math.round(64+27*u),y=Math.round(65-12*v),h=Math.round(open*33)
   const key=x+','+y+','+h
   if(key===last)return
   last=key
   ctx.fillStyle='#f9faff';ctx.fillRect(0,0,128,128)
   ctx.strokeStyle='#e2e6ee';ctx.lineWidth=4;ctx.strokeRect(1,1,126,126)
   const disc=(x,y,r,color)=>{
     ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()
   }
   ctx.save()
   ctx.translate(0,65);ctx.scale(1,1.25)
   const lid=new Path2D()
   lid.moveTo(9,0)
   lid.bezierCurveTo(35,-h*1.36,93,-h*1.36,119,0)
   lid.bezierCurveTo(93,h*1.26,35,h*1.26,9,0)
   lid.closePath()
   ctx.fillStyle='#fffdf4';ctx.fill(lid)
   ctx.save();ctx.clip(lid)
   disc(x,y-65,26,'#050505');disc(x,y-65,22,'#141414')
   disc(x,y-64,13,'#000000');disc(x-6,y-73,5,'#ffffff')
   ctx.restore()
   ctx.strokeStyle='#050505';ctx.lineWidth=7;ctx.lineJoin='round';ctx.stroke(lid)
   ctx.restore();map.needsUpdate=true
 }
 paintEye(0,0,1)
 return {material,paintEye}
}
function airParcel(o,t,index){
 gasBalloon(o,1.32,.322,'#ffb11b')
 tube(o,0,.95,0,.78,.017,'#514355',.017,true)
 const eye=t.eye=parcelPaint[index]??=eyeFace()
 const sides=Array(6).fill(porcelainBase)
 sides[4]=eye.material // +Z only
 const body=new T.Mesh(cube,sides)
 body.position.y=.316;body.scale.set(.51,.395,.46);o.add(body)
 box(o,0,.515,0,.536,.022,.484,'#bdc8db')
 box(o,0,.544,0,.54,.054,.49,'#ffffff')
 t.blinkOffset=index*1.13
}
const porcelainBase=new T.MeshLambertMaterial({color:0xf0f3ff})
function watchRider(t){
 const [x,z]=point(p,p.c)
 const o=t.mesh
 const d=parcelGaze.set(x-t.x,.87+drop-o.position.y,t.z-z)
 // The pupil reacts immediately while the suspended box turns more slowly.
 if(!t.taken&&hypot(d.x,d.z)>.05){
   const targetYaw=Math.atan2(d.x,d.z)
   const delta=targetYaw-(t.yaw??targetYaw)
   t.yaw=(t.yaw??targetYaw)+Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-5*max(0,now-(t.lastLook??now))))
 }
 t.lastLook=now
 o.rotation.set(.07*sin(now*2),t.yaw??0,.09*sin(now*1.7+t.z),'YXZ')
 d.applyQuaternion(parcelInverse.copy(o.quaternion).invert())
 d.y-=.316*o.scale.y
 d.normalize()
 const phase=(now+t.blinkOffset)%3.63
 const open=1-easeRange(phase,3.31,3.43)+easeRange(phase,3.47,3.63)
 t.eye.paintEye(d.x,d.y,open)
}
const tokenRing=new T.TorusGeometry(.34,.053,8,28)
function buildTokens(layout,parent){
 for(const t of layout.tokens){
   const o=t.mesh=new T.Group();parent.add(o);o.position.set(t.x,.63,-t.z)
   const marker=t.marker=new T.Group();parent.add(marker);marker.position.set(t.x,railY,-t.z)
   const foot=mesh(marker,tokenRing,'#ffe884',0,.012,0,true)
   foot.rotation.x=PI/2;t.foot=foot
   if(t.kind==='key'){
     tube(marker,0,-4.37,0,8.48,.093,'#334654',.093,true)
     tube(marker,0,-.12,0,.18,.449,'#58433e',.449,true)
     buildRelayKey(o)
   }else{
     airParcel(o,t,layout.tokens.indexOf(t));o.position.y=0
     foot.material=new T.MeshBasicMaterial({color:t.rider?'#0bafb5':'#da3c40'})
     const pin=mesh(marker,tokenRing,'#fffde0',0,.015,0,true)
     pin.rotation.x=PI/2;pin.scale.setScalar(.73)
   }
 }
}
function updateTokens(layout){
 for(const t of layout.tokens){
   if(t.taken&&!t.start){t.start=now||.0001;SkyAudio.click()}
   const u=t.taken?clamp((now-t.start)/.39,0,1):0
   t.marker.visible=t.kind==='key'||!t.taken;t.mesh.visible=u<1
   t.mesh.position.set(t.x,.63+.09*sin(now*3+t.x)+1.25*u,-t.z)
   if(t.kind==='key'){
     t.foot.visible=!t.taken
     t.mesh.position.y+=.29
     t.mesh.rotation.set(-.57,.56*sin(now*1.45),-.65,'YXZ')
   }else{
     t.mesh.position.y=.03+.045*sin(now*2+t.x)+1.17*u
   }
   t.mesh.scale.setScalar((1-u)*(1+.038*sin(now*3.2)))
   if(t.eye&&u<1)watchRider(t)
 }
}
