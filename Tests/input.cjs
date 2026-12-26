const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height,mobile] of [[390,844,true],[844,390,true],[1025,758,false]]){
const page=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1})
page.on('pageerror',e=>console.log(e.message.slice(0,110)))
await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
await page.goto(require('url').pathToFileURL(require('path').resolve('SkyRod-Meadow.html')).href)
const [mx,my]=await page.evaluate(async()=>{await atlas.decode();paintMenu();return [W*.416,B*barY]})
if(mobile)await page.touchscreen.tap(mx,my);else await page.mouse.click(mx,my)
const cd=await page.context().newCDPSession(page)
const send=async(type,...args)=>cd.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:args.map(([x,y,id])=>({x,y,id}))})
const state=async()=>{await page.waitForTimeout(150);return page.evaluate(()=>{tick(.01);return [mode,az,el,zoom,p.x,p.z,p.a,p.c,touches.size,drag?.kind]})}
const init=await state()
assert.equal(init[0],'play')
if(mobile){
await send('Start',[40,111,0]);await send('Move',[105,160,0]);await send('End')
const turned=await state();assert.notEqual(turned[1],init[1]);assert.notEqual(turned[2],init[2])
const [x,y]=await page.evaluate(()=>pos(0))
await send('Start',[x,y,0]);await send('Start',[x,y,0],[x+65,y,1])
await send('Move',[x-30,y,0],[x+95,y,1])
const enlarged=await state();assert.ok(enlarged[3]>init[3])
await send('Move',[x,y,0],[x+42,y,1])
const reduced=await state();assert.ok(reduced[3]<init[3])
await send('End',[x+42,y,1]);assert.equal((await state())[9],'orbit')
await send('Move',[x-30,y-30,0]);assert.notEqual((await state())[1],turned[1]);await send('End')
const end=await state();assert.equal(end[8],0);assert.deepEqual(end.slice(4,8),init.slice(4,8))
await page.evaluate(()=>{resetView();target.copy(aim());tick(.01)})
for(const [where,kind] of [[0,'shift'],[-2.8,'turn'],[1.65,'move']]){
 const at=await page.evaluate(s=>pos(s),where)
 await send('Start',[...at,0])
 assert.equal(await page.evaluate(()=>drag?.kind),kind)
 await send('End')
}
console.log(width,turned[1],enlarged[3],reduced[3],end[1],end[8])
}else{
await page.mouse.move(100,190);await page.mouse.down();await page.mouse.move(180,235);await page.mouse.up()
const after=await state();assert.notEqual(after[1],init[1]);assert.deepEqual(after.slice(4,8),init.slice(4,8));console.log(width,after[1],after[2])
}
await page.close()
}
}finally{await b.close()}})().catch(e=>{console.log(e.stack.slice(0,350));process.exitCode=1})
