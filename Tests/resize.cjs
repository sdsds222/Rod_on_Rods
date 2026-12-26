const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:960,height:640},deviceScaleFactor:1.25})
 page.on('pageerror',e=>console.log(e.message.slice(0,120)))
 page.on('console',e=>{if(e.text().includes('INVALID_'))console.log(e.text().slice(0,120))})
 await page.addInitScript(()=>window.requestAnimationFrame=()=>0)
 await page.goto(require('url').pathToFileURL(require('path').resolve('SkyRod-Meadow.html')).href)
 await page.evaluate(async()=>{await atlas.decode();init(0);tick(.01)})
 for(const [width,height] of [[960,640],[680,415],[1040,680],[390,844],[844,390],[960,640]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(([x,y])=>W===x&&B===y,[width,height],{polling:30,timeout:3000})
   const result=await page.evaluate(()=>{
     tick(.02)
     const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
     const pixels=new Uint8Array(w*h*4)
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     const supports=status.s.map(s=>{
       const [x,y]=pos(s)
       let d=Infinity
       for(let j=0;j<pixels.length;j+=4){
         if(pixels[j]!==255||pixels[j+1]!==253||pixels[j+2]!==244)continue
         d=Math.min(d,Math.hypot((j/4%w+.5)*W/w-x,(h-1-Math.floor(j/4/w)+.5)*B/h-y))
       }
       return Math.round(d*10)/10
     })
     return [W,B,gl.getError(),...supports]
   })
   console.log(result)
   assert.equal(result[2],0)
   assert.equal(result.length,5)
   assert.ok(result.slice(3).every(d=>d<=1),'Support markers must align within one CSS pixel')
 }
 }finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,160));process.exitCode=1})
