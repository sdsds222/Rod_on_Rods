let lakeOffset=0
const lake=new T.Scene()
const clock={value:0}
const atmosphere=`
uniform float time,originZ;
varying vec3 world;
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 sky(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(vec3(.91,.96,1.),vec3(.22,.66,.98),smoothstep(-.025,.34,h));
  c=mix(c,vec3(.055,.29,.75),smoothstep(.26,1.1,h));
  vec2 p=d.xz*3.3/(.16+h)+vec2(.023*time,0.);
  float n=noise(p)*.57+noise(2.3*p)*.26+noise(5.4*p)*.12+noise(11.*p)*.05;
  c=mix(c,mix(vec3(.76,.85,.97),vec3(1.,.997,.96),smoothstep(.51,.66,n)),smoothstep(.48,.58,n)*smoothstep(.01,.22,h));
  float light=max(0.,dot(d,normalize(vec3(-1.48,.84,-3.2))));
  return c+vec3(1.,.93,.7)*(.14*pow(light,26.)+.55*smoothstep(.9991,.9995,light));
}
`
function layer(geo,body){
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:clock,originZ:{value:0}},
  vertexShader:`varying vec3 world;void main(){
  world=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
  fragmentShader:atmosphere+'void main(){vec3 ray=normalize(world-cameraPosition);'+body+'}'})
  const obj=new T.Mesh(geo,mat);lake.add(obj);return obj
}
const dome=layer(new T.SphereGeometry(420,32,20),'gl_FragColor=vec4(sky(ray),1.);')
const water=layer(new T.PlaneGeometry(550,550),`
 vec2 p=world.xz-vec2(0.,originZ);
 float q=sin(p.y*14.+time*1.15+sin(p.x*1.4+p.y))*.6+sin(29.*p.y+2.2*p.x-time)*.4;
 vec3 normal=normalize(vec3(.004*sin(p.x+time),1.,.0025*q));
 vec3 reflected=reflect(ray,normal);
 vec3 col=mix(sky(reflected),vec3(.065,.56,.82),.16+.13*abs(ray.y));
 float glitter=(1.-smoothstep(.01,.14,fwidth(p.y)))*smoothstep(.86,.99,q)*smoothstep(.55,.8,noise(p*2.+time*.08));
 gl_FragColor=vec4(col+glitter*.16,1.);`)
water.rotation.x=-PI/2;water.position.y=lakeY
water.material.depthWrite=false
water.renderOrder=1
// Write the waterline into the shared world depth buffer.
const surfaceDepth=new T.Mesh(water.geometry,new T.MeshBasicMaterial({colorWrite:false}))
surfaceDepth.rotation.x=-PI/2;surfaceDepth.position.y=lakeY
surfaceDepth.renderOrder=-2000
scene.add(surfaceDepth)
// Two rings of faceted peaks and their mirrored silhouettes.
for(let j=0;j<2;j++){
  const pts=[],colors=[]
  function peak(i){
    const a=i*2*PI/180,r=52+29*j+7*sin(11*a+2*j)
    return [r*sin(a),1.1+Math.pow(.5+.5*cos(9*a+j+sin(3*a)),2)*(4+6*j)+2*sin(41*a)**2,r*cos(a)]
  }
  for(let i=0;i<180;i++){
    const a=peak(i),b=peak(i+1),c=[a[0]*.8,0,a[2]*.8],d=[b[0]*.8,0,b[2]*.8]
    for(const v of [a,b,c,c,b,d]){
      pts.push(...v)
      const k=.025*cos(i*36)+.092*j
      colors.push(.315+k,.58+k,.72+k)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  for(const s of [1,-1]){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:s<0,opacity:s<0?.56:1,depthTest:s>0}))
    m.position.y=lakeY;m.scale.y=s;m.renderOrder=s<0?3-j:0;lake.add(m)
  }
}
function drawLake(viewYaw=az){
  clock.value=now
  // Rebase the world only when the whole playable deck changes origin.
  lake.position.z=lakeOffset;water.material.uniforms.originZ.value=lakeOffset
  surfaceDepth.position.y=meadow()?riverY:lakeY
  surfaceDepth.visible=!cloudWorld()
  if(railway())updateStation();else if(meadow()&&!cloudWorld())updateField()
  reflectDoor(viewYaw)
  paintWorld(camera)
}
function paintWorld(cam){
  renderer.autoClear=false
  if(cloudWorld()){paintCloudWorld(cam);return}
  const skyMesh=railway()?railSky:meadow()?fieldSky:dome
  skyMesh.position.copy(cam.position);skyMesh.position.z-=lakeOffset
  renderer.clear();renderer.render(railway()?station:meadow()?field:lake,cam)
  renderer.render(scene,cam)
}
