const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
 const page=await b.newPage()
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.on('console',e=>console.log(e.text().slice(0,100)))
 await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   window.plays=[]
   window.AudioContext=class extends AudioContext{constructor(...a){super(...a);window.audioCtx=this}}
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.buffer?.duration>80)plays.push([mode,this.buffer.duration]);if(this.buffer?.duration>80)console.log(mode)
     return start.apply(this,args)
   }
 })
 await page.goto(require('url').pathToFileURL(require('path').resolve('SkyRod-Meadow.html')).href)
 await page.waitForFunction(()=>AudioContext.prototype && window.audioCtx?.state==='running',null,{polling:50,timeout:4000})
 await page.waitForTimeout(250)
 const step=async cb=>page.evaluate(cb)
 await step(()=>tick(.02))
 await page.waitForFunction(()=>plays.length===1,null,{polling:100,timeout:6000})
 await step(()=>{testing=true;for(const n of [0,3,6,9]){init(n);tick(.1)}})
 await step(()=>{map.tokens.forEach(t=>t.taken=true);p={x:0,z:map.finish,c:0,a:0};dockNow();tick(1)})
 await page.waitForFunction(()=>plays.length===2,null,{polling:100,timeout:6000})
 await step(()=>{summit.request=1;tick(5);tick(4);tick(1)})
 assert.equal(await step(()=>mode),'done')
 assert.equal(await step(()=>plays.length),2)
 await step(()=>{opening();tick(.1)})
 await page.waitForFunction(()=>plays.length===3,null,{polling:100,timeout:6000})
 const out=await step(()=>plays)
 assert.deepEqual(out.map(x=>Math.round(x[1]*10)),[1084,960,1084])
 console.log(out)
 assert.deepEqual(out.map(x=>x[0]),['menu','climb','menu'])
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
