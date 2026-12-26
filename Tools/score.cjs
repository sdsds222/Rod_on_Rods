// Render four movements of the in-game score to a stereo WAV.
const {chromium}=require('playwright'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage()
 await page.addScriptTag({path:process.argv[3]==='felt'?'Tools/felt.js':process.argv[3]==='sanctuary'?'Tools/sanctuary.js':'theme.js'})
 const rate=44100
 const frames=await page.evaluate(async rate=>{
  const music=typeof FeltTheme!=="undefined"?FeltTheme:typeof Sanctuary==='undefined'?CloudTheme:Sanctuary
  const dur=music.bar*32+6
  const ctx=new OfflineAudioContext(2,rate*dur,rate)
  const score=music.create(ctx,ctx.destination)
  for(let i=0;i<32;i++)score.playBar(i,Math.floor(i/8),.17+i*music.bar)
  const audio=await ctx.startRendering()
  const l=audio.getChannelData(0),r=audio.getChannelData(1)
  let peak=0
  for(let i=0;i<l.length;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
  if(!(peak>0))throw Error('No audio')
  window.pcm=new Int16Array(l.length*2)
  for(let i=0;i<l.length;i++){
   const gain=28700/peak*Math.min(1,(l.length-i)/(rate*2))
   pcm[2*i]=Math.round(l[i]*gain);pcm[2*i+1]=Math.round(r[i]*gain)
  }
  return {peak,len:l.length}
 },rate)
 console.log(frames)
 const bytes=frames.len*4,header=Buffer.alloc(44)
 header.write('RIFF');header.writeUInt32LE(bytes+36,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16)
 header.writeUInt16LE(1,20);header.writeUInt16LE(2,22);header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*4,28)
 header.writeUInt16LE(4,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(bytes,40)
 const path=process.argv[2]||'Thread-of-Sky.wav'
 fs.writeFileSync(path,header)
 for(let start=0;start<bytes;start+=524288){
   const data=await page.evaluate(start=>{
    const a=new Uint8Array(pcm.buffer).subarray(start,start+524288)
    let s=''
    for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192))
    return btoa(s)
   },start)
   fs.appendFileSync(path,Buffer.from(data,'base64'))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
