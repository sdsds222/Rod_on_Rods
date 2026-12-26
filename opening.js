const saveKey='skyrod.progress.v1'
let replay=false,testing=false
const debugGrid=$('debugGrid'),debugToggle=$('debugToggle')
function showDebug(open){
 $('debug').classList.toggle('expanded',open)
 debugGrid.hidden=!open
 debugToggle.setAttribute('aria-expanded',String(open))
 for(const key of debugGrid.querySelectorAll('button'))key.setAttribute('aria-current',String(mode!=='menu'&&stage===+key.value))
}
$('noFall').onchange=e=>{
 debugNoFall=e.target.checked
 SkyAudio.click()
 if(!debugNoFall&&mode==='play'){
   status=check(p,map)
   if(status.fail)loseSupport()
 }
}
// A WebView may retarget the second tap's click to the newly revealed panel.
let openingTap=null
document.addEventListener('click',e=>{
 const t=openingTap
 openingTap=null
 if(t&&e.detail&&e.timeStamp-t.time<400&&hypot(e.clientX-t.x,e.clientY-t.y)<12){
  e.preventDefault()
  e.stopImmediatePropagation()
 }
},true)
debugToggle.onclick=()=>showDebug(debugGrid.hidden)
// Observe taps without intercepting swipes or a second pointer used for zoom.
let cornerTouch=null,lastCornerTap=null
document.addEventListener('pointerdown',e=>{
 openingTap=null
 const bottom=B-e.clientY
 const inCorner=mode==='menu'?bottom<=74:mode==='play'&&bottom>=52&&bottom<=120
 if(e.pointerType!=='touch'||!e.isPrimary||e.target!==hud||!debugGrid.hidden||
    e.clientX<W-74||!inCorner){
   cornerTouch=lastCornerTap=null
   return
 }
 cornerTouch={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,mode}
},true)
document.addEventListener('pointermove',e=>{
 const t=cornerTouch
 if(t&&e.pointerId===t.id&&hypot(e.clientX-t.x,e.clientY-t.y)>10)cornerTouch=lastCornerTap=null
},true)
document.addEventListener('pointercancel',()=>{cornerTouch=lastCornerTap=null},true)
document.addEventListener('pointerup',e=>{
 const t=cornerTouch,prev=lastCornerTap
 cornerTouch=null
 if(!t||t.id!==e.pointerId||mode!==t.mode||e.timeStamp-t.time>290||
    hypot(e.clientX-t.x,e.clientY-t.y)>10){lastCornerTap=null;return}
 if(prev&&prev.mode===mode&&e.timeStamp-prev.time<420&&hypot(t.x-prev.x,t.y-prev.y)<32){
   lastCornerTap=null
   $('helpbox').hidden=true
   openingTap={x:e.clientX,y:e.clientY,time:e.timeStamp}
   showDebug(true)
   SkyAudio.click()
 }else lastCornerTap={...t,time:e.timeStamp}
})
for(let i=0;i<levelCount;i++){
 const place=places[Math.floor(i/3)]
 if(i%3===0){
   const row=document.createElement('span');row.textContent=place;debugGrid.append(row)
 }
 const key=document.createElement('button')
 key.value=i;key.dataset.num=numberOf(i)
 key.setAttribute('aria-label',place+' '+key.dataset.num)
 key.onclick=()=>{
   testing=true;document.body.classList.add('testing')
   $('helpbox').hidden=true;showDebug(false)
   lakeOffset=0;falls=0;hud.style.cursor='default';init(i)
 }
 debugGrid.append(key)
}
document.addEventListener('pointerdown',e=>{if(!debugGrid.hidden&&!$('debug').contains(e.target))showDebug(false)})

let record={cleared:0,current:null,falls:0},persistent=true
try{
 const s=JSON.parse(localStorage.getItem(saveKey))
 // Old saves used three cloud levels. Keep completed runs and resume
 // unfinished cloud runs at the new finale.
 if(s&&[9,10,11,12].includes(s.cleared)&&!s.singleSky){
   s.cleared=s.cleared===12?10:9
   if(Number.isInteger(s.current)&&s.current>=9)s.current=9
 }
 if(s&&Number.isInteger(s.cleared)&&s.cleared>=0&&s.cleared<=levelCount){
   record.cleared=s.cleared
   if(s.cleared===8&&s.current===null)record.current=8
   if(Number.isInteger(s.current)&&s.current>=0&&s.current<=min(levelCount-1,record.cleared)){
     record.current=s.current;record.falls=Number.isSafeInteger(s.falls)?max(0,s.falls):0
   }
 }
}catch{persistent=false}
function saveRun(current){
 if(testing)return
 // Replaying an earlier station must not erase a later checkpoint.
 if(replay&&record.current!==null&&current!==null&&current<=record.current)return
 replay=false
 record.current=current;record.falls=falls
 try{localStorage.setItem(saveKey,JSON.stringify({...record,singleSky:true}))}catch{persistent=false}
}
function completeLevel(){
 if(testing)return
 record.cleared=max(record.cleared,stage+1)
 saveRun(stage<levelCount-1?stage+1:null)
}
const mainStops=()=>[tr('main')[0],tr('main')[1],tr('main')[2],tr('language'),tr('main')[3]]
let stop,barY,menuPage
function stations(){
 if(menuPage==='levels')return [...Array.from({length:levelCount},(_,i)=>places[Math.floor(i/3)]+ ' · '+numberOf(i)),tr('back')]
 if(menuPage==='language')return ['English','中文',tr('back')]
 return menuPage==='main'?mainStops():[tr('back')]
}
function locked(i){
 return menuPage==='main'?i===0&&record.current===null:menuPage==='levels'&&i<levelCount&&i>=record.cleared
}
function stationY(i){
 if(menuPage==='about')return .798
 const levels=menuPage==='levels',langs=menuPage==='language',t=i/(levels?levelCount:langs?2:4)
 // Keep the far rows readable even with ten stops on screen.
 return levels?.213+.645*t/(1.23-.23*t):.378+.423*t/(1.43-.43*t)
}
function railScale(y){
 const levels=menuPage==='levels',first=levels?.213:.378
 return .59+.51*(y-first)/((levels?.858:.801)-first)
}
function selectStop(i){stop=i;barY=stationY(i)}
function menuPageTo(page,index=0){menuPage=page;selectStop(index);drag=null;hud.style.cursor='grab'}
function opening(){
 testing=false;showDebug(false);document.body.classList.remove('testing')
 lakeOffset=0;init(0);mode='menu';seen.delete(0)
 document.body.classList.add('opening');$('helpbox').hidden=true
 hud.style.opacity=1;menuPageTo('main',record.current===null?1:0)
}
function begin(n,resume=false,fromList=false){
 replay=fromList
 falls=resume?record.falls:0;lakeOffset=0;hud.style.opacity=0;hud.style.cursor='default'
 saveRun(n);init(n)
}
function choose(){
 SkyAudio.menuSelect(locked(stop))
 if(locked(stop)){selectStop(stop);return}
 if(menuPage==='levels')return stop===levelCount?menuPageTo('main',2):begin(stop,false,true)
 if(menuPage==='about')return menuPageTo('main',4)
 if(menuPage==='language'){
  if(stop<2)setLanguage(stop===0?'en':'zh')
  menuPageTo('main',3)
  return
 }
 if(stop===0)begin(record.current,true)
 else if(stop===1)begin(0)
 else if(stop===2)menuPageTo('levels',record.cleared?record.cleared-1:levelCount)
 else if(stop===3)menuPageTo('language',lang==='en'?0:1)
 else menuPageTo('about')
}
function menuKey(e){
 if(e.code==='Escape'&&menuPage!=='main'){menuPageTo('main',menuPage==='levels'?2:menuPage==='about'?4:3);return}
 if(['Enter','Space'].includes(e.code)){e.preventDefault();choose();return}
 if(e.code==='ArrowDown'||e.code==='ArrowUp'){
   const n=stations().length
   SkyAudio.menuStep()
   selectStop((stop+(e.code==='ArrowUp'?-1:1)+n)%n)
 }
}
function menuScale(){return min(B/800,W/890)}
function menuDown(e){
 if(e.button!==0||abs(e.clientX-W*.416)>224*menuScale()*railScale(barY)||abs(e.clientY-B*barY)>max(28,65*menuScale()*railScale(barY)))return
 SkyAudio.menuGrip()
 drag={offset:e.clientY-B*barY};hud.setPointerCapture(e.pointerId);hud.style.cursor='grabbing'
}
function menuMove(e){
 if(!drag)return
 const n=stations().length
 const prev=barY,previous=stop
 barY=clamp((e.clientY-drag.offset)/B,stationY(0),stationY(n-1))
 const moved=Math.abs(barY-prev)*B
 if(moved>.05)SkyAudio.menuSlide(Math.min(1,moved/28+.2))
 stop=0
 while(stop+1<n&&barY>(stationY(stop)+stationY(stop+1))/2)stop++
 if(previous!==stop)SkyAudio.menuStep()
}
function menuUp(e){
 if(!drag)return
 menuMove(e);drag=null;choose()
}
function paintMenu(){
 camera.position.set(0,lakeY+13,13);camera.up.set(0,1,0);camera.lookAt(0,lakeY,0)
 camera.aspect=W/B;camera.fov=46;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 dome.position.copy(camera.position);clock.value=now;lake.position.z=0;water.material.uniforms.originZ.value=0
 renderer.autoClear=false;renderer.clear();renderer.render(lake,camera)
 g.clearRect(0,0,W,B)
 const fade=g.createLinearGradient(0,0,0,B)
 fade.addColorStop(0,'#002c6388');fade.addColorStop(.38,'#01538418');fade.addColorStop(1,'#00274fe3')
 g.fillStyle=fade;g.fillRect(0,0,W,B)
 const s=menuScale(),mid=W*.416,span=y=>s*135*railScale(y)
 function label(text,x,y,size,color='#fff',align='center'){
   g.save();g.textAlign=align;g.textBaseline='middle';g.font='900 '+size+'px "Arial Black","Microsoft YaHei",sans-serif'
   g.fillStyle=color;g.shadowColor='#002243';g.shadowBlur=8;g.shadowOffsetY=3;g.fillText(text,x,y,align==='left'?Math.max(1,W-x-9):W*.97);g.restore()
 }
  const levels=menuPage==='levels',about=menuPage==='about',langPage=menuPage==='language'
  const homeLink=$('homeLink')
  if(homeLink)homeLink.hidden=!about
 const base=levels?.156:about?.736:.29
 if(levels)label(tr('selectTitle'),W/2,B*.088,max(21,38*s))
 else if(langPage)label(tr('languageTitle'),W/2,B*.13,max(26,54*s))
 else{
   const title='Rod on Rods',titleSize=s*94,titleY=B*.13
   label(title,W/2,titleY,titleSize)
   g.save();g.font='900 '+titleSize+'px "Arial Black","Microsoft YaHei",sans-serif'
   const titleWidth=g.measureText(title).width;g.restore()
   g.save();g.font='italic 900 '+max(13,titleSize*.24)+'px "Arial Black","Microsoft YaHei",sans-serif'
   g.textAlign='right';g.textBaseline='middle';g.fillStyle='#ffdf91';g.shadowColor='#002243';g.shadowBlur=8;g.shadowOffsetY=3
   g.fillText('Demo',W/2+titleWidth/2+titleSize*.9,titleY-titleSize*.44);g.restore()
 }
  if(about){
   const lines=tr('about')
   lines.forEach((line,i)=>label(line,W/2,(.23+i*.041)*B,max(11,(i?21:30)*s),i?'#fff':'#ffdf91'))
   if(homeLink){
     const text=tr('homepage')+homeLink.href,size=max(11,21*s)
     if(homeLink.textContent!==text)homeLink.textContent=text
     homeLink.style.left=W/2+'px'
     homeLink.style.top=(.23+lines.length*.041)*B+'px'
     homeLink.style.fontSize=size+'px'
   }
  }
 for(const k of [-1,1]){
   const end=stationY(stations().length-1)+(levels?.035:.068)
   g.beginPath()
   for(const [y,side] of [[base,-1],[end,-1],[end,1],[base,1]]){
     g.lineTo(mid+k*span(y)+side*max(.7,2.1*s*railScale(y)),y*B)
   }
   g.closePath();g.fillStyle='#fffffff5';g.fill()
 }
 stations().forEach((name,j)=>{
   const y=stationY(j),c=locked(j)?'#adc7d5':stop===j?'#ffdc6f':'#fff'
   for(const k of [-1,1])disc(mid+k*span(y),y*B,6*s*railScale(y),'#fff','#fff',1)
   const size=s*railScale(y),textScale=s*(.32+.68*railScale(y))
   if(levels&&j<levelCount)label(locked(j)?'×':'◆',mid+247*size,y*B,max(10,textScale*18),c)
   else if(locked(j))label('×',mid+247*size,y*B,max(10,textScale*18),c)
   label(name,mid+275*size,y*B,max(12,(levels?19:28)*textScale),c,'left')
 })
 const y=barY*B
 g.save();g.translate(mid,y);g.scale(railScale(barY),railScale(barY));g.translate(-mid,-y)
 stroke(mid-201*s,y,mid+201*s,y,navy,25*s)
 stroke(mid-201*s,y,mid+201*s,y,'#e58a1a',17*s)
 stroke(mid-201*s,y-4*s,mid+201*s,y-4*s,'#ffe071',6*s)
 for(const k of [-1,1]){
   for(const [d,c] of [[160,'#244052'],[175,'#fff'],[190,'#e3333b']]){
     g.fillStyle=c;g.fillRect(mid+(d*k-7.5)*s,y-9*s,15*s,18*s)
   }
   disc(mid+k*201*s,y,s*13,'#ff3944',navy,3*s);disc(mid+k*201*s,y,s*5,'#fff',navy,s*1.5)
 }
 drawPilot(mid,y,(levels?1.58:3.28)*s,0,'idle',g,0)
 g.restore()
 label(tr('dragHint'),W/2,.948*B,max(13,18*s))
}
