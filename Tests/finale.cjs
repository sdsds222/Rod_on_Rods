const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{const page=await b.newPage({viewport:{width:1280,height:800}})
const errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,120)))
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;localStorage.setItem('skyrod.progress.v1',JSON.stringify({cleared:8,current:null}))})
await page.goto(require('url').pathToFileURL(require('path').resolve('SkyRod-Meadow.html')).href)
await page.evaluate(async()=>{await atlas.decode();setLanguage('zh')})

const assert=require('node:assert/strict')
assert.equal(await page.evaluate(()=>record.current),8)
assert.equal(await page.locator('#debugGrid button').count(),10)
for(const level of [3,4,5]){
 const result=await page.evaluate(level=>{
   testing=true;init(level)
   const lane=map.balers[0]
   const impact=lane.release+lane.flight-lane.time
   advanceBalers(impact-.2)
   const falling=lane.shots[0].position.y < -3 && lane.shots[0].visible
   spray.count=ripples.count=0
   advanceBalers(.36)
   if(!falling||!spray.count||!ripples.count||lane.shots[0].visible)throw Error('River impact')
   advanceBalers(3.62-impact-.16)
   p={x:0,z:lane.z,c:0,a:0}
   advanceBalers(.3)
   const safe=mode
   advanceBalers(lane.period)
   return [map.balers.length,safe,mode]
 },level)
 assert.deepEqual(result,[level===5?2:1,'play','fall'])
}
// A grazing hit outside the old radius counts, but a bare rod does not.
for(const n of [3,4,5]){
 const contacts=await page.evaluate(n=>{
   init(n);tick(.01)
   const shot=map.balers[0].shots[0]
   shot.visible=true
   function hit(x,z){
     shot.position.set(x,.45,-z)
     return inHayLane(home(),{shots:[shot],z})
   }
   return [hit(.58,0),hit(0,.9),hit(2,0),hit(0,-1)]
 },n)
 assert.deepEqual(contacts,[true,true,false,false])
}
await page.evaluate(()=>{testing=true;init(7);tick(.1);p={...home(),z:9};dockNow();tick(2.6)})
assert.deepEqual(await page.evaluate(()=>[stage,mode]),[8,'play'])
await page.evaluate(()=>opening())
await page.click('#debugToggle')
await page.click('#debugGrid button[value="8"]')
const routes=[
  [
    ["b",0,-4.05],["b",1,1.9],[0,0.46],[-2.6,0.46],[-2.6,2.24],{"c":-1.24},
    {"c":0},[-2.6,0.46],[0,0.46],["b",0,4],[0,0.46],[3.52,0.46],
    [3.52,1.24],[3.52,0.46],[0,0.46],["b",0,1.38],[0,3],[-1.04,5.5],
    [-1.04,8.3],[0,8.6],
  ]
]
for(const [i,steps] of routes.entries()){
 await page.evaluate(()=>{if(el<1.55)topView();tick(1)})
 if(i===1)assert.equal(await page.evaluate(()=>gate.visible),false)
 for(const a of steps){
   if(a[0]==='wait'){
     await page.evaluate(t=>tick((8+t-map.shuttle.time%8)%8),a[1])
     continue
   }
   if(i>0)await page.evaluate(()=>{target.copy(aim());orbit()})
   const [from,to]=await page.evaluate(a=>{
     if(a[0]==='b'){
       const b=map.bars[a[1]],q=b.pose,at=t=>screen(...point(q,t),railY)
       const d=[2.5,-2.5,1,-1].find(t=>barPick(...at(t))?.bar===b)
       return [at(d),screen(...point(b.control==='rotate'?{...q,a:a[2]}:b.slideAxis.z?{...q,z:a[2]}:{...q,x:a[2]},d),railY)]
     }
     const sign=1
     if(a.c!==undefined)return [pos(p.c),pos(a.c*sign)]
     if(a.a!==undefined)return [pos(H*sign),screen(H*cos(a.a)+p.x,H*sin(a.a)+p.z)]
     const d=[-1.8,1.8,-1.3,1.3].find(t=>pick(...pos(t))==='move')
     const [x,z]=point(p,d)
     return [pos(d),screen(x+a[0]-p.x,z+a[1]-p.z)]
   },a)
   if(a[0]==='b')await page.keyboard.down('Shift')
   await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(...to,{steps:6});await page.mouse.up()
   await page.keyboard.up('Shift')
   if(i===1&&a[0]!=='b')await page.evaluate(()=>drive(.2))
   const state=await page.evaluate(()=>({mode,p,b:map.bars.map(b=>b.pose),tokens:map.tokens.map(t=>t.taken)}))
   if(i===0&&a.c===-1.24){
     assert.deepEqual(await page.evaluate(()=>{
       tick(.6)
       const sw=map.posts.find(o=>o.switch)
       return [sw.guard.arm.rotation.z>1.5,sw.guard.lock.visible,sw.pressed,map.posts.some(o=>o.signal&&o.open)]
     }),[true,false,false,false])
   }
   if(i===1){
     const visible=await page.evaluate(()=>{gateTick();return gate.visible})
     assert.equal(visible,state.tokens.every(Boolean))
   }
   if(state.mode==='dock')break
   if(i>0&&typeof a[0]==='number')assert.ok(Math.hypot(state.p.x-a[0],state.p.z-a[1])<.02,JSON.stringify([i,a,state]))
   assert.equal(state.mode,'play',JSON.stringify([a,state]))
 }
 console.log(i+9,await page.evaluate(()=>[mode,p,map.tokens.map(t=>t.taken)]))
 assert.equal(await page.evaluate(()=>mode),'dock')
}
assert.deepEqual(await page.evaluate(()=>{
 init(9);gateTick()
 const hidden=!gate.visible
 map.tokens.forEach(t=>{t.taken=true;t.start=.01})
 p={x:0,z:map.finish,c:0,a:0};status=check(p,map);tick(0)
 const transparent=abyss.material.uniforms.fade.value===0
 tick(2.65)
 const partial=abyss.material.uniforms.fade.value
 tick(1)
 const fadeOK=transparent&&partial>0&&partial<1&&abyss.material.uniforms.fade.value===1
 const ready=fadeOK&&eye.position.y>threshold+door.scale.y*2.96&&gate.visible&&stairway.visible&&status.goal&&gate.position.y>0&&gate.rotation.x===0
 const chrome=rails.children.filter(o=>o.userData.rail.type==='end').every(o=>o.children[0].children[0].material.color.getHex()===0xffffff)&&map.bars.every(b=>b.mesh.children.some(o=>o.material===chromeSurface))&&
  map.shuttles.every(c=>rails.children[map.rails.indexOf(c.rail)].children[0].children[0].material===chromeSurface)
 dockNow();tick(1.5)
 return [hidden,ready,chrome,mode,drop]
}),[true,true,true,'climb',0])
await page.mouse.move(600,690);await page.mouse.down();await page.mouse.move(600,190);await page.mouse.up()
assert.ok(await page.evaluate(()=>{tick(2);const h=drop;tick(.7);return h>3&&h<6&&drop===h&&eye.scale.y<.96&&eye.scale.y>.5&&rod.position.z===-map.finish&&rod.position.y===.18&&rod.visible}))
for(let i=0;i<3;i++){
 await page.mouse.move(600,690);await page.mouse.down();await page.mouse.move(600,180);await page.mouse.up()
 await page.evaluate(()=>tick(2))
}
assert.deepEqual(await page.evaluate(()=>{
 const arrived=mode==='dock'&&summit.at===1
 tick(1.3)
 const closed=eye.scale.y<.07&&!pupil.visible&&drop===summit.height
 tick(2.65)
 const full=[-1,1].every(x=>[-1,1].every(y=>{
   const corner=abyss.localToWorld(new V(.96*x,1.445*y,0)).project(camera)
   return corner.x*x>1&&corner.y*y>1
 }))
 const parts=[rails,rod,machinery,stairway]
 const sinking=parts.every(o=>o.visible)&&!summit.submerged
 const y=rails.position.y
 tick(.5)
 const continued=rails.position.y<y&&parts.every(o=>o.visible)
 tick(8)
 const cleared=summit.submerged&&outsideSinkView(camera)&&outsideSinkView(mirrorCam)
 tick(.05)
 return [arrived,closed,mode,$('veil').style.opacity,full&&gate.visible&&camera.position.z>gate.position.z&&sinking&&continued&&cleared&&parts.every(o=>!o.visible)]
}),[true,true,'done','0',true])
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(saveKey)).cleared),8)
await page.click('#again')
assert.equal(await page.evaluate(()=>mode),'menu')
assert.ok(await page.evaluate(()=>{
 init(9);tick(.04)
 return rails.visible&&rails.position.y===0&&machinery.position.y===0&&rod.visible&&stairway.position.y===threshold&&!gate.visible
}))
assert.deepEqual(errors,[])
}finally{await b.close()}})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
