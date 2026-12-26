// Continuous grassland in world coordinates. Only the origin shifts at a handoff.
const fieldDepth={value:1}
const field=new T.Scene(),fieldSky=dome.clone(),soil=-.87,rotors=[]
function ground(x,z){
 const d=max(abs(x)-10,abs(z+17)-25,0)
 return soil+min(1,d/11)**2*(1.8+1.5*sin(x*.23+z*.19)+1.4*cos(z*.26-x*.08)+.52*sin(x*.47))
}
const riverY=-8.4
function rim(side,z){
 const width=side<0&&z<-21?8.65:6.95
 return side*(width+.36*sin(.64*z+side)+.21*cos(1.26*z)+.16*sin(3.1*z+side))
}
function makeRavine(geo){
 // Cut the grass mesh along two banks. Reuse its edge vertices on the walls.
 const pos=geo.attributes.position,indices=[],rock=[],colors=[]
 for(let j=0;j<=150;j++)for(let i=0;i<=150;i++){
   const k=j*151+i,z=pos.getZ(k)
   let x=pos.getX(k)
   if(i===66||i===84)x=rim(i<75?-1:1,z)
   pos.setXYZ(k,x,ground(x,z),z)
   if(j<150&&i<150&&(i<66||i>=84))indices.push(k,k+151,k+1,k+151,k+152,k+1)
 }
 geo.setIndex(indices)
 const levels=[0,.22,.64,1.89,2.04,2.76,3.94,4.4,6.32,7.19,8.1]
 const stone=[0x668631,0x967049,0xc28a56,0xe9bb7d,0x996347,0xb67d57,0x734c43,0x926355,0x5c4950,0x39424b]
 for(const side of [-1,1]){
   let prev
   for(let j=0;j<=150;j++){
     const idx=j*151+(side<0?66:84),z=pos.getZ(idx),x=pos.getX(idx)
     const row=levels.map((h,i)=>{
       if(!i)return [x,pos.getY(idx),z]
       const dip=.18*sin(z*.7+side)+.08*cos(2*z)
       return [x-side*(.044*h+.16*sin(j*73.2+i*.47)+.14*cos(i*3.65)),soil-h+dip*min(1,h),z+.17*sin(j+1.93*i)]
     })
     if(prev)for(let k=0;k<levels.length-1;k++){
       const tint=new T.Color(stone[k]).multiplyScalar((side<0?.86:1)*(.91+.095*sin(9*j+k*.39)))
       for(const v of [prev[k],row[k],prev[k+1],row[k],row[k+1],prev[k+1]]){
         rock.push(...v);colors.push(tint.r,tint.g,tint.b)
       }
     }
     prev=row
   }
 }
 const walls=new T.BufferGeometry()
 walls.setAttribute('position',new T.Float32BufferAttribute(rock,3))
 walls.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 walls.computeVertexNormals()
 field.add(new T.Mesh(walls,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})))
 const river=new T.Mesh(new T.PlaneGeometry(22,180),new T.ShaderMaterial({
  uniforms:{time:clock,fieldDepth},
  vertexShader:`uniform float fieldDepth;varying vec2 loc;varying float dist;void main(){
   loc=vec2(position.x,-position.y);
   vec4 v=modelViewMatrix*vec4(position,1.);dist=-v.z*fieldDepth;gl_Position=projectionMatrix*v;
  }`,
  fragmentShader:atmosphere+`varying vec2 loc;varying float dist;
  void main(){
    vec2 p=loc;
    float t=time*2.3;
    float warp=.19*sin(p.y*.73)+.061*sin(2.*p.y+.6*t+p.x*3.);
    vec2 uv=vec2(p.x+warp,p.y-t);
    float n=noise(uv*vec2(2.1,.49));
    float stream=noise(uv*vec2(8.,1.27)+n*1.6);
    float edge=smoothstep(3.4,7.4,abs(p.x+warp));
    vec3 c=mix(vec3(.028,.28,.35),vec3(.09,.67,.7),.26+.56*n+.15*stream);
    c*=1.-.34*edge;
    float white=smoothstep(.77,.95,stream+.12*edge);
    c=mix(c,vec3(.79,.97,.92),white*.85);
    c=mix(c,vec3(.64,.81,.84),smoothstep(20.,55.,dist));
    gl_FragColor=vec4(c,1.);
  }`
 }))
 river.rotation.x=-PI/2;river.position.y=riverY;field.add(river)
 const boulder=new T.DodecahedronGeometry(1,0)
 for(let j=0;j<70;j++){
   const z=12-j*.94,side=j%2?1:-1
   const x=side*(2.9+sin(1.73*j)*1.16)
   const r=.49+.29*cos(9.9*j)
   const m=mesh(field,boulder,j%3?0x435769:0x70665e,x,riverY-.21,z)
   m.rotation.set(j,3*j,0);m.scale.set(r,r*.87,r*1.17)
 }
}
let pastureReady=false
function makeField(){
 pastureReady=true
 field.fog=new T.FogExp2(0xaed8dc,.023)
 const light=sun.clone();light.intensity=.88
 field.add(fieldSky,light,new T.HemisphereLight(0xfff4cd,0x879c81,.99))
 let seed=4242
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const geo=new T.PlaneGeometry(180,180,150,150)
 geo.rotateX(-PI/2)
 makeRavine(geo)
 const land=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{time:clock,fieldDepth},
  vertexShader:`uniform float fieldDepth;varying vec3 v;varying float dist;void main(){
    v=position;vec4 q=modelViewMatrix*vec4(position,1.);
    dist=-q.z*fieldDepth;gl_Position=projectionMatrix*q;
  }`,
  fragmentShader:atmosphere+`varying vec3 v;varying float dist;
   void main(){
    vec2 p=v.xz;
    float m=.48*noise(p*.34)+.32*noise(p*.82)+.2*noise(p*vec2(2.,4.));
    float w=noise(vec2(.37*p.x-.33*time,p.y*.83)+noise(p*.4));
    vec3 c=mix(vec3(.18,.42,.24),vec3(.7,.8,.285),smoothstep(.09,.97,m));
    c+=vec3(.12,.09,.018)*smoothstep(.54,.78,w);
    c+=vec3(.06,.05,.02)*(noise(p*vec2(18.,33.))-.5);
    c=mix(c,vec3(.64,.81,.84),smoothstep(13.,58.,dist));
    gl_FragColor=vec4(c,1.);
   }`
 }))
 field.add(land)
 const blades=[],shades=[],sway=[]
 function vertex(x,y,z,c,s){
  blades.push(x,y,z);shades.push(c.r,c.g,c.b);sway.push(s)
 }
 function tuft(x,y,z,h,w,c){
  vertex(x-w,y,z,c,0);vertex(x+w,y,z,c,0)
  vertex(x+.045,y+h,z+.035,c,h)
 }
 const palette=[0x6b9a37,0x91b83b,0xb1cc55,0xc6d95f,0x559447,0x86b549,0x427f48].map(v=>new T.Color(v))
 const blooms=[0xfff8d5,0xffca33,0xfffcf5,0xff7755].map(v=>new T.Color(v))
 for(let j=0;j<14600;j++){
  const x=rand()*42-21,z=rand()*66-50,y=ground(x,z)-.016
  if(abs(x)<abs(rim(x<0?-1:1,z))+.33)continue
  const h=(.11+.27*rand())*(abs(x)<5.7?.59:1.28)
  const c=palette[Math.floor(rand()*palette.length)]
  for(let i=0;i<3;i++)tuft(x+i*.049,y,z+i*.029,h*(.7+.48*rand()),.025+rand()*.033,c)
  if(rand()<(abs(x)<4?.023:.19)){
   const petal=blooms[Math.floor(rand()*4)]
   for(let k=0;k<3;k++){
    const u=x+.12*k,b=y+h+.05*rand(),w=.034+.028*rand()
    for(let l=0;l<5;l++){
      const a=l*PI*.4,dx=w*cos(a),dz=w*sin(a)
      vertex(u,b,z,petal,h)
      vertex(u+dx-dz*.55,b+.037,z+dz+dx*.55,petal,h)
      vertex(u+dx+dz*.55,b+.037,z+dz-dx*.55,petal,h)
    }
   }
  }
 }
 const grass=new T.BufferGeometry()
 for(const [key,data,size] of [['position',blades,3],['tint',shades,3],['bend',sway,1]])grass.setAttribute(key,new T.Float32BufferAttribute(data,size))
 field.add(new T.Mesh(grass,new T.ShaderMaterial({
  uniforms:{time:clock,fieldDepth},side:T.DoubleSide,
  vertexShader:`uniform float fieldDepth;attribute vec3 tint;attribute float bend;varying vec3 c;uniform float time;
  void main(){
   vec3 p=position;
   float wind=sin(p.x*.94+p.z*1.7-time*2.)+.42*sin(3.*p.z-time*3.);
   p.x+=bend*(.31+.43*wind);
   vec4 q=modelViewMatrix*vec4(p,1.);
   c=mix(tint*(.91+.19*bend+.044*wind),vec3(.64,.81,.84),smoothstep(12.,48.,-q.z*fieldDepth));
   gl_Position=projectionMatrix*q;
  }`,
  fragmentShader:`varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`
 })))
 const crown=new T.IcosahedronGeometry(1,0)
 function shade(parent,x,z,w,d){
  const o=mesh(parent,shadeGeo,'#407437',x,.015,z,true)
  o.scale.set(w,d,1);o.rotation.x=-PI/2
 }
 const shadeGeo=new T.CircleGeometry(1,12)
 function spot(x,z){
   const g=new T.Group();g.position.set(x,ground(x,z),z);field.add(g);return g
 }
 for(let j=0;j<76;j++){
   const x=(j%2?1:-1)*(10+rand()*27),z=rand()*74-58
   const g=spot(x,z),h=1+rand()*1.9
   tube(g,0,h*.48,0,h,.15,'#71432a',.09,true)
   for(let i=0;i<4;i++){
    const a=i*2.1,r=i===3?0:h*.29
    const o=mesh(g,crown,[0x347650,0x76a534,0x4b8b3b,0x9dbd41][i],r*cos(a),h*(i===3?1.22:.89),r*sin(a))
    o.scale.setScalar(h*(.39+rand()*.16))
   }
 }
 for(let j=0;j<24;j++){
   const a=j*2*PI/24
   const peak=mesh(field,crown,j%2?0x597b87:0x679795,53*cos(a),-2,53*sin(a)-15)
   peak.scale.set(12,6+rand()*11,15);peak.rotation.z=j*2.4;peak.rotation.x=j*.43
 }
 for(const [x,z,s] of [[-9.5,-11,.86],[10.95,-24,1],[-11.8,-40,1.12],[19,-47,.72]]){
   const g=spot(x,z);g.scale.setScalar(s);shade(g,.34,.17,1.42,1.17)
   tube(g,0,1.78,0,3.56,1.02,'#ffedc9',.69,true)
   tube(g,0,3.98,0,1.1,1.11,'#bd4131',.045,true)
   box(g,0,.57,.96,.52,1.1,.14,'#56342f')
   box(g,0,1.99,.84,.33,.44,.12,'#314254')
   const wheel=new T.Group();g.add(wheel);wheel.position.set(0,3.16,1.16);rotors.push(wheel)
   for(let i=0;i<4;i++){
    const wing=new T.Group();wheel.add(wing);wing.rotation.z=i*PI/2
    box(wing,0,1.36,0,.091,2.72,.11,'#63392d')
    box(wing,.21,1.74,.025,.36,1.87,.062,'#fff1cb')
    for(const y of [1.02,2.48])box(wing,.21,y,.065,.38,.071,.03,'#cd522f')
   }
   mesh(wheel,crown,0x673b29,0,0,.07).scale.setScalar(.24)
 }
 for(const sign of [-1,1])for(let j=0;j<24;j++){
   const z=6-j*1.95,x=sign*(sign<0&&z<-20?11.25:9.55)
   if(j%7===3)continue
   const g=spot(x,z)
   box(g,0,.56,0,.16,1.18,.16,'#744433').rotation.z=.055*sin(j)
   if(j%7!==2)for(const h of [.43,.9])box(g,0,h,-.98,.1,.105,1.96,'#bf8852')
 }
 for(const [x,z] of [[6.64,-6],[-6.8,-5.25],[6.6,-19],[-6.75,-16],[6.6,-25],[7.72,-29.5],[-7.9,-35]]){
  const g=spot(Math.sign(x)*(abs(x)+2+(z<-21&&x<0?1.85:0)),z);shade(g,.15,.23,1.05,.61)
  g.rotation.y=rand()*.8
  tube(g,0,.59,0,1.22,.63,'#e5aa37')
  for(const side of [-1,1]){
   tube(g,side*.41,.59,0,.072,.648,'#956230')
   tube(g,side*.616,.59,0,.022,.49,'#ffcf5f')
   tube(g,side*.63,.59,0,.023,.25,'#d79236')
  }
 }
 // Batch repeated static scenery. Windmill blades keep their own transforms.
 field.updateMatrixWorld(true)
 const groups=new Map()
 field.traverse(o=>{
   if(!o.isMesh||o.material.isShaderMaterial)return
   for(let node=o.parent;node;node=node.parent)if(rotors.includes(node))return
   const key=o.material.id+':'+o.geometry.id
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(o)
 })
 for(const list of groups.values()){
   if(list.length<2)continue
   const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
   list.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.parent.remove(o)})
   batch.frustumCulled=false
   field.add(batch)
 }
}
function updateField(){
 if(!pastureReady)makeField()
 field.position.z=lakeOffset
 for(const wheel of rotors)wheel.rotation.z=now*.41+.61
}
