'use strict'
const $=id=>document.getElementById(id),hud=$('hud'),g=hud.getContext('2d'),T=THREE
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,2,550)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:true})
const V=T.Vector3,navy='#172f52',mint='#13b7a2',salmon='#ff6843'
const rails=new T.Group(),rod=new T.Group()
scene.add(rails,rod)
// A single closed shell with painted stripes. All colors share one depth surface.
// One connected lathed barrier pole, including both ferrules and end plugs.
const profile=[[0,0],[0,.117],[.018,.137],[.09,.137],[.113,.112],[.45,.112],[.46,.137],[.55,.137],[.57,.112],[.84,.112],[.85,.12],[.89,.12],[.90,.112]]
const left=profile.map(([x,r])=>new T.Vector2(r,x-H))
const shell=new T.LatheGeometry([...left,...left.slice().reverse().map(v=>new T.Vector2(v.x,-v.y))],24)
const shaft=new T.Mesh(shell,new T.ShaderMaterial({
  uniforms:{halfLength:{value:H},cloudOpacity:{value:1}},
  vertexShader:`varying float along;varying vec3 n;varying vec2 rim;
  void main(){along=position.y;rim=position.xz;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float along;varying vec3 n;varying vec2 rim;uniform float halfLength,cloudOpacity;
  void main(){
    float x=halfLength-abs(along),aa=max(.001,fwidth(x)*.6);
    vec3 red=vec3(.98,.22,.23),ice=vec3(.94,.98,1.);
    vec3 color=mix(red,ice,smoothstep(.175-aa,.175+aa,x));
    color=mix(color,red,smoothstep(.29-aa,.29+aa,x));
    color=mix(color,vec3(.98,.65,.14),smoothstep(.44-aa,.44+aa,x));
    float stripe=abs(fract((x+rim.y*.45)*5.5)-.5);
    color=mix(color,vec3(.12,.16,.2),smoothstep(.56-aa,.56+aa,x)*(1.-smoothstep(.85-aa,.85+aa,x))*(1.-smoothstep(.22-5.*aa,.22+5.*aa,stripe)));
    float chip=sin(along*36.+rim.x*66.)*sin(along*21.+rim.y*34.);
    color=mix(color,vec3(.33,.2,.13),.45*smoothstep(.73,.95,chip)*(1.-smoothstep(.005,.025,aa)));
    float bands=1.-smoothstep(.11-aa,.11+aa,x)+smoothstep(.45-aa,.45+aa,x)-smoothstep(.57-aa,.57+aa,x)+smoothstep(.84-aa,.84+aa,x)-smoothstep(.90-aa,.90+aa,x);
    color=mix(color,vec3(.51,.56,.59)+.12*cos(x*80.),clamp(bands,0.,1.));
    gl_FragColor=vec4(color*(.67+.33*max(0.,dot(normalize(n),normalize(vec3(-.2,.65,.8))))),cloudOpacity);
  }`,extensions:{derivatives:true}
}))
shaft.rotation.z=-PI/2;rod.add(shaft)
shaft.renderOrder=2
const lakeY=-.115,minPitch=12*PI/180
const startAz=40*PI/180,startEl=PI/4,startZoom=1.21
let W,B,scale,az=startAz,el=startEl,zoom=startZoom,focus=false,stage=0,map,p,status,mode,drag,timer=0,falls=0,drop=0,now=0
let preview=0,target=new V(),snap,notify='',until=0
let debugNoFall=false
function meadow(){return stage>=3}
function endOfScene(){return stage===levelCount-1||stage%3===2}
let arrival=0
function railway(){return stage>=6&&stage<9}
function cloudWorld(){return stage>=9}
const TEXT={
 en:{
  viewFlat:'View is too flat — tilt the camera slightly',doneTitle:'Thank you for playing!',finalNote:'This is a demo build — to be continued.',test:'Test',falls:'Falls',
  testLevels:'Test levels',testTag:'TEST',back:'Back',selectTitle:'SELECT LEVEL',aboutTitle:'About the Game',
  dragHint:'Drag to choose · release to confirm',home:'Main menu · M',look:'Character · C',retry:'Retry · R',controls:'Controls · H',again:'Back to main menu',
  language:'语言 Language',languageTitle:'Language',sound:'Sound · S',soundOff:'Muted · S',twoPoints:'Two points hold the rod',
  about:['About the Game','Keep the center of gravity between two supports','Drag the rod to move · drag the red tip to rotate · drag the rider to shift weight','Rest each end on one of the < > shaped tracks to reach the next station','Right-drag to look around   ·   Scroll to zoom   ·   T top view','Progress is saved in this browser','','Author: sdsds222'],
  homepage:'Homepage: ',
  help:['Drag the rod to move','Drag the red tip to rotate','Drag the rider to shift weight','Right-drag to look · Scroll to zoom'],
  places:['Mirror Lake','Meadow','Railway','Cloud Sea'],
  hints:['Drag the yellow rod','Drag the red end to rotate','Drag the red end to rotate','Drag the yellow rod to move','Drag the yellow rod to move · drag the rider to shift weight','Drag the rider to shift weight','Drag the yellow rod · drag the red end to rotate','Drag the yellow rod · drag the red end to rotate · drag the rider to shift weight'],
  main:['Continue Game','New Game','Select Level','About']
 },
 zh:{
  viewFlat:'视角太平，请稍微俯视或仰视',doneTitle:'感谢游玩！',finalNote:'本游戏仅为 Demo 演示，未完待续。',test:'测试',falls:'坠落',
  testLevels:'测试选关',testTag:'测试',back:'返回',selectTitle:'选 择 关 卡',aboutTitle:'关于游戏',
  dragHint:'拖动选择 · 松手确认',home:'返回主菜单 · M',look:'角色 · C',retry:'重来 · R',controls:'操作说明 · H',again:'返回主菜单',
  language:'语言 Language',languageTitle:'语言',sound:'声音 · S',soundOff:'已静音 · S',twoPoints:'两点托住杆身',
  about:['关于游戏','让重心留在两个支点之间','拖动杆身平移，拖红端旋转，拖人物改变重心','将杆的两端分别搭在 < > 形状的轨道上，即可前往下一站','右键环视   ·   滚轮缩放   ·   T 俯视','进度保存在当前浏览器','','作者：sdsds222'],
  homepage:'主页：',
  help:['拖杆身　平移','拖红端　旋转','拖人物　移重心','右键环视　滚轮缩放'],
  places:['镜湖','草原','铁路','云端'],
  hints:['拖动黄色杆','拖动红色端点旋转','拖动红色端点旋转','拖动黄色杆移动','拖动黄色杆移动 · 拖动人物移重心','拖动人物移重心','拖动黄色杆 · 拖动红色端点旋转','拖动黄色杆 · 拖动红色端点旋转 · 拖动人物移重心'],
  main:['继续游戏','开始新游戏','选择关卡','关于游戏']
 }
}
TEXT.en.hints.splice(6,2,'Rotate the striped beam','Slide the brace · touch the button','Key lifts the barrier · rod presses switch','Three branches · collect with rider')
TEXT.zh.hints.splice(6,2,'旋转红白杆','移杆碰按钮','人取钥匙开闸 · 杆碰按钮','三路取件 · 斜搭断轨')
TEXT.zh.help.push('拖动金杆平移 · 红白杆旋转','重叠时按 Shift 选活动杆','T 俯视 · R 重试 · M 返回')
TEXT.en.help.push('Slide brass rails · rotate striped arms','Shift selects a rail under the player','T top view · R retry · M menu')
const touchUI=matchMedia('(pointer: coarse)').matches
TEXT.en.help[3]=touchUI?'Drag empty space to look · Pinch to zoom':'Drag empty space to look · Scroll to zoom'
TEXT.zh.help[3]=touchUI?'拖动空白处转视角 · 双指缩放':'拖动空白处转视角 · 滚轮缩放'
TEXT.en.about[4]=TEXT.en.help[3]
TEXT.zh.about[4]=TEXT.zh.help[3]
if(touchUI){
 TEXT.en.help.length=TEXT.zh.help.length=5
}
const defaultLang=document.documentElement.lang.startsWith('zh')?'zh':'en'
const languageKey='skyrod.lang.'+defaultLang
let lang=defaultLang
try{const saved=localStorage.getItem(languageKey);if(saved==='en'||saved==='zh')lang=saved}catch{}
let places=TEXT[lang].places,hints=TEXT[lang].hints
const FAIL_ZH={'Out of bounds':'越界','Not enough support':'支点不足','Center of gravity out of range':'重心越界'}
const tr=key=>TEXT[lang][key]
function failText(text){return lang==='zh'?FAIL_ZH[text]||text:text}
function setButtonLabel(e,text){
 e.setAttribute('aria-label',text)
 if(touchUI||navigator.maxTouchPoints>0)e.removeAttribute('title')
 else e.title=text
}
function applyLanguage(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en'
 $('helpbox').textContent=tr('help').join('\n')
 $('done').querySelector('h2').textContent=tr('doneTitle')
 $('demoNote').textContent=tr('finalNote')
 const label=(id,text)=>setButtonLabel($(id),text)
 label('home',tr('home'));label('look',tr('look'));label('reset',tr('retry'));label('help',tr('controls'));label('again',tr('again'))
 updateSoundLabel()
 $('fallLabel').textContent=lang==='zh'?'关闭坠落':'Disable falling'
 $('debugGrid').querySelector('strong').textContent=tr('testLevels')
 label('debugToggle',tr('testLevels'));$('debugToggle').dataset.label=tr('testTag')
 for(const key of $('debugGrid').querySelectorAll('button'))
  key.setAttribute('aria-label',places[Math.floor(+key.value/3)]+' '+key.dataset.num)
 const spans=$('debugGrid').querySelectorAll('span')
 for(let i=0;i<spans.length;i++)spans[i].textContent=places[i]
 $('place').textContent=places[Math.floor(stage/3)]
}
function updateSoundLabel(){
 const m=SkyAudio.muted(),b=$('sound'),text=tr(m?'soundOff':'sound')
 setButtonLabel(b,text);b.setAttribute('aria-pressed',String(m))
}
function setLanguage(code){
 lang=code==='zh'?'zh':'en';places=TEXT[lang].places;hints=TEXT[lang].hints
 try{localStorage.setItem(languageKey,lang)}catch{}
 applyLanguage()
}
const seen=new Set()
let previousView=null,travel=0,facing=PI
function topView(){
 if(mode!=='play')return
 cancelGrip();focus=false;until=0
 if(el>PI/2-.01){[az,el,zoom]=previousView||[startAz,startEl,startZoom];previousView=null}
 else{previousView=[az,el,zoom];zoom=.97;el=PI/2;az=0}
}
function tip(t,d=2){notify=t;until=now+d}
function resetView(){previousView=null;az=startAz;el=startEl;zoom=startZoom;focus=false;cancelGrip()}
function init(n,pose=home(),keepView=false){
  touches.clear();pinch=null
  const savedView=keepView?[az,el,zoom,previousView]:null
  document.body.classList.remove('crossing');camera.near=2;rod.visible=true
  if(n>=3&&n<=5)lakeOffset=(n-3)*12.3
  arrival=0;stage=n;p=pose;hud.style.cursor='default';facing=PI+pose.a;drop=0;mode='play';timer=0;drag=null;resetView()
  if(n>=6)zoom=n>=9?.68:n===8?.65:.60
  if(savedView){[az,el,zoom]=savedView;previousView=savedView[3]}
  hud.style.opacity=0;map=course(n);status=check(p,map);build();travel=0;resetMotion();$('veil').style.opacity=0
   $('num').textContent=numberOf(n)
  $('place').textContent=places[Math.floor(n/3)];document.body.classList.remove('opening')
  $('done').hidden=true;until=0;target.copy(aim())
  if(!seen.has(n)){tip(hints[n],2.6);seen.add(n)}
}
function aim(){
  const [x,z]=point(p,p.c)
  if(focus)return new V(x,.49,-z)
  const ahead=min(4.45,max(.55,(map.finish-p.z)*.49))/max(1,zoom)
  // Keep the rider below centre and leave space for the route on the right.
  const oblique=clamp(sin(az)/sin(startAz),-1,1)*min(1,cos(el)/cos(startEl))
  const side=endOfScene()?p.x*.8+(meadow()?-.8:.57)/max(1,zoom):p.x*.82
  return new V(mix(side,p.x*.9,abs(oblique))-.36*ahead*oblique,0,-p.z-ahead*(1-.22*abs(oblique)))
}
function resize(){
  const r=min(devicePixelRatio,2)
  if(W===innerWidth&&B===innerHeight&&renderer.getPixelRatio()===r)return
  if(W&&B)clearInput()
  W=max(1,innerWidth);B=max(1,innerHeight)
  renderer.setPixelRatio(r);renderer.setSize(W,B)
  hud.width=renderer.domElement.width;hud.height=renderer.domElement.height
  hud.style.width=W+'px';hud.style.height=B+'px'
  g.setTransform(hud.width/W,0,0,hud.height/B,0,0)
  resizeControls()
  if(mode==='play')orbit()
}
function orbit(){
  const baseFov=focus?12.7:46/zoom
  const fov=min(115,360/PI*Math.atan(Math.tan(baseFov*PI/360)*max(1,.8*B/W)))
  camera.fov=fov;camera.aspect=W/B
  // Reserve clearance for the near plane even at maximum FOV.
  el=clamp(el,Math.max(minPitch,Math.asin(clamp((lakeY+3.2-target.y)/16,0,1))),PI/2)
  camera.position.set(16*sin(az)*cos(el),16*sin(el),16*cos(az)*cos(el)).add(target)
  camera.up.set(-sin(az)*sin(el),cos(el),-cos(az)*sin(el))
  camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  scale=(B/2)/(16*Math.tan(fov*PI/360))
}
function screen(x,z,y=.18){
  const v=new V(x,y,-z).project(camera);return [(1+v.x)*W/2,(1-v.y)*B/2]
}
function plane(x,y,height=.18){
  const ndc=new V((x/W)*2-1,1-(y/B)*2,.5)
  const dir=ndc.unproject(camera).sub(camera.position).normalize()
  const t=(height-camera.position.y)/dir.y
  return [camera.position.x+dir.x*t,-(camera.position.z+dir.z*t)]
}
function pos(s){return screen(...point(p,s),.18+drop)}
function pick(x,y,touch=false){
  const dst=([a,b])=>hypot(x-a,y-b)
  const [cx,cy]=pos(p.c),k=pilotSize()
  if(dst([cx,cy])<(touch?20:15))return 'shift'
  if(min(dst(pos(H)),dst(pos(-H)))<(touch?25:19))return 'turn'
  if(abs(x-cx)<12*k&&y>cy-31*k&&y<cy+6*k)return 'shift'
  const [a,b]=pos(-H),[c,d]=pos(H),u=c-a,v=d-b
  const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1)
  return dst([a+t*u,b+t*v])<(touch?20:17)?'move':''
}
function pushUp(delta){
 if(mode!=='climb')return
 summit.request=clamp(summit.request+delta,0,1)
}
const touches=new Map()
let pinch=null
function zoomView(value){
 zoom=clamp(value,.58,2.1)
 target.copy(aim())
}
function fingerDistance(){
 const [a,b]=touches.values()
 return max(8,hypot(a.x-b.x,a.y-b.y))
}
function startPinch(){
 cancelGrip()
 pinch={distance:fingerDistance(),zoom}
}
function endTouch(e){
 if(!touches.delete(e.pointerId)||!pinch)return false
 if(touches.size>=2)startPinch()
 else{
   pinch=null
   // Rebase on the remaining finger without grabbing a rod underneath it.
   const [finger]=touches.values()
   if(finger&&mode==='play')drag={kind:'orbit',...finger,az,el}
 }
 return true
}
function clearInput(){
 touches.clear();pinch=null;cancelGrip()
}
// Embedded mobile browsers can open a native callout on a held canvas or icon.
function preventCallout(e){if(e.cancelable)e.preventDefault()}
for(const event of ['contextmenu','selectstart','dragstart']){
 document.addEventListener(event,preventCallout,{capture:true,passive:false})
}
// Keep native taps on buttons and scrolling in the help panel.
for(const event of ['touchstart','touchmove']){
 hud.addEventListener(event,preventCallout,{passive:false})
}
hud.onpointerdown=e=>{
  SkyAudio.unlock()
  const touch=e.pointerType==='touch'
  if(touch&&!e.isPrimary&&mode!=='play')return
  if(mode==='menu'){menuDown(e);return}
  if(mode==='climb'){
    drag={kind:'climb',y:e.clientY}
    hud.setPointerCapture(e.pointerId);return
  }
  if(mode!=='play')return
  $('helpbox').hidden=true
  const x=e.clientX,y=e.clientY
  if(e.button===1){resetView();return}
  if(touch){
    touches.set(e.pointerId,{x,y})
    hud.setPointerCapture(e.pointerId)
    if(touches.size>1){startPinch();return}
  }
  const main=e.button===2||focus?'orbit':pick(x,y,touch)
  const hit=main!=='orbit'&&(!main||e.shiftKey)?barPick(x,y):null
  const kind=hit?.kind||main||'orbit'
   if(kind!=='orbit'&&abs(sin(el))<.12){tip(tr('viewFlat'));return}
  const bar=hit?.bar,base=bar?bar.pose:p,height=bar?barHeight(bar):.18
  const [a,b]=plane(x,y,height),[u,v]=point(base,base.c)
  const hub=bar?.control==='rotate'&&hypot(a-u,b-v)<.46
  drag={kind,x,y,az,el,a,b,base,bar,height,u,v,hub,pending:touch,angle:Math.atan2(b-v,a-u)}
  hud.setPointerCapture(e.pointerId)
}
hud.onpointermove=e=>{
  if(e.pointerType==='touch'){
    if(mode==='play'){
      const finger=touches.get(e.pointerId)
      if(!finger)return
      finger.x=e.clientX;finger.y=e.clientY
      if(pinch){zoomView(pinch.zoom*fingerDistance()/pinch.distance);return}
    }else if(!e.isPrimary)return
  }else if(touches.size)return
  if(mode==='menu'){menuMove(e);return}
  const x=e.clientX,y=e.clientY,d=drag
  if(mode==='climb'){
    if(d?.kind==='climb'){pushUp((d.y-y)/(B*2.5));d.y=y}
    return
  }
  if(mode!=='play')return
  hud.style.cursor=d?'grabbing':pick(x,y)||barPick(x,y)||focus?'grab':'default'
  if(!d)return
  if(d.pending){
    if(hypot(x-d.x,y-d.y)<4)return
    d.pending=false
  }
  if(d.kind==='orbit'){az=d.az-(x-d.x)*.009;el=clamp(d.el+(y-d.y)*.008,minPitch,PI/2);return}
  const [a,b]=plane(x,y,d.height),q={...d.base},dx=a-d.a,dz=b-d.b
  if(d.kind==='shift')q.c=clamp(q.c+dx*cos(q.a)+dz*sin(q.a),-H,H)
  if(d.kind==='move'){q.x+=dx;q.z+=dz}
  if(d.kind==='turn'){
    if(hypot(a-d.u,b-d.v)<.12)return
    const ang=Math.atan2(b-d.v,a-d.u)
    q.a=d.hub?d.base.a+.5*Math.atan2(sin(2*(ang-d.base.a)),cos(2*(ang-d.base.a))):
      (d.bar?(d.q||d.base).a:p.a)+Math.atan2(sin(ang-d.angle),cos(ang-d.angle))
    d.angle=ang
  }
  SkyAudio.slide(d.kind,stage,Math.min(1,Math.hypot(dx,dz)*5))
  if(d.bar){updateBar(d,q);return}
  const out=sweep(p,q,map)
  if(out.hayHit){p=out.pose;loseSupport(true);return}
  if(debugNoFall&&out.status.fail&&!out.blocked){
    p=q;collect(p,map);updateSwitches(p,map);status=check(p,map)
  }else{p=out.pose;status=out.status}
  until=0
  refreshSignals(map)
  if(!objectivesMet(map)&&status.s.length>1&&p.z>map.finish-1.2&&!map.reminded){
    tip(lang==='zh'?'还有目标未完成':'Check the remaining targets',1.5);map.reminded=true
  }
  if(out.blocked){out.blocked.hot=.22;SkyAudio.hit(stage)}
  if(out.triggered&&map.lift)map.lift.active=true
  if(status.fail&&!status.goal)loseSupport()
  else if(status.goal){dockNow();if(mode==='climb')drag={kind:'climb',y}}
}
function cancelGrip(){
 if(drag?.bar){
   showBar(drag.bar,drag.bar.pose,stack(map));map.extra=stack(map).extra
   updateSwitches(p,map);refreshSignals(map)
 }
 drag=null
}
function loseSupport(hay=false){
   if(debugNoFall)return
   cancelGrip();mode='fall';timer=0;falls++;saveRun(stage);if(!hay)tip(failText(status.fail),.8);SkyAudio.fall(stage)
}
function dockNow(){
 cancelGrip()
  if(cloudWorld()&&mode==='play'){
    mode='climb';timer=0;snap={...p};until=0;hud.style.cursor='n-resize'
    return
  }
  hud.style.cursor='default'
  completeLevel();mode='dock';drag=null;timer=0;snap={...p};until=0;if(endOfScene())SkyAudio.doorPass();else SkyAudio.crossing(stage)
}
hud.onlostpointercapture=hud.onpointercancel=e=>{
 if(e.pointerType==='touch'){
   if(!touches.has(e.pointerId)&&(!e.isPrimary||touches.size))return
   if(endTouch(e))return
 }
 cancelGrip()
}
hud.onpointerup=e=>{
 if(e.pointerType==='touch'){
   if(!touches.has(e.pointerId)&&!e.isPrimary)return
   if(endTouch(e))return
 }
 if(mode==='menu'){menuUp(e);return}
 const d=drag;drag=null
 if(d?.bar)releaseBar(d)
}
hud.onwheel=e=>{e.preventDefault();if(mode==='climb'){pushUp(-e.deltaY*(e.deltaMode?30:1)/2400);return}if(mode==='play'&&!drag&&!exiting()){zoomView(zoom*Math.exp(-e.deltaY*.001))}}
$('help').onclick=()=>{$('helpbox').hidden=!$('helpbox').hidden}
$('reset').onclick=()=>{if(mode!=='dock')init(stage)}
$('look').onclick=()=>{if(mode==='play'){focus=!focus;preview=0;cancelGrip();target.copy(aim())}}
$('home').onclick=()=>opening()
$('again').onclick=()=>opening()
$('sound').onclick=()=>{SkyAudio.unlock();SkyAudio.toggleMute();updateSoundLabel();SkyAudio.click()}
window.onkeydown=e=>{
  if(mode==='climb'&&['ArrowUp','KeyW'].includes(e.code)){e.preventDefault();pushUp(.045);return}
  if(e.repeat)return
  if(e.code==='Escape'&&!debugGrid.hidden){showDebug(false);return}
  if($('debug').contains(e.target)&&['Enter','Space'].includes(e.code))return
  if(e.code==='KeyS'){$('sound').click();return}
  if(mode==='done'){if(e.code==='Enter'||e.code==='KeyM')opening();return}
  if(mode==='menu'){menuKey(e);return}
  if(e.code==='KeyM'){opening();return}
  if(e.code==='KeyT')topView()
  if(e.code==='KeyH')$('help').click()
  if(e.code==='KeyR'&&mode!=='dock')init(stage)
  if(focus&&e.code==='KeyF')preview=(preview+1)%6; if(e.code==='KeyC')$('look').click()
  if(!exiting()&&(e.code==='Space'||e.key==='Escape')){e.preventDefault();resetView()}
}
window.onblur=clearInput
applyLanguage()
