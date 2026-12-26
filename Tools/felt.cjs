const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 await p.goto(require('url').pathToFileURL(require('path').resolve('THREE-LICENSE.txt')).href)
 await p.addScriptTag({path:'Tools/felt.js'})
 const packets=await p.evaluate(async()=>{
   const ctx=new OfflineAudioContext(2,48000*108.4,48000)
   const score=FeltTheme.create(ctx,ctx.destination)
   for(let i=0;i<32;i++)score.playBar(i,0,.17+i*3.2)
   const buf=await ctx.startRendering(),arr=[]
   const enc=new AudioEncoder({output:c=>{let bytes=new Uint8Array(c.byteLength);c.copyTo(bytes);arr.push(btoa(String.fromCharCode(...bytes)))},error:e=>{throw e}})
   enc.configure({codec:'opus',sampleRate:48000,numberOfChannels:2,bitrate:144000})
   const l=buf.getChannelData(0),r=buf.getChannelData(1)
   for(let i=0;i<l.length;i+=960){
     const data=new Float32Array(1920)
     for(let j=0;j<960;j++){data[j*2]=4*l[i+j];data[j*2+1]=4*r[i+j]}
     const a=new AudioData({format:'f32',sampleRate:48000,numberOfChannels:2,numberOfFrames:960,timestamp:i/48000*1e6,data})
     enc.encode(a);a.close()
   }
   await enc.flush();enc.close();return arr
 })
 const pages=[]
 function page(data,flags,pos){
  const sizes=[]
  for(const v of data){let n=v.length;while(n>=255){sizes.push(255);n-=255}sizes.push(n)}
  const hdr=Buffer.alloc(27)
  hdr.write('OggS');hdr[5]=flags;hdr.writeUInt32LE(pos,6);hdr.writeUInt32LE(2516,14);hdr.writeUInt32LE(pages.length,18);hdr[26]=sizes.length
  const a=Buffer.concat([hdr,Buffer.from(sizes),...data])
  let crc=0
  for(const c of a){crc^=c<<24;for(let i=0;i<8;i++)crc=(crc<<1)^((crc<0)?0x04c11db7:0)}
  a.writeUInt32LE(crc>>>0,22);pages.push(a)
 }
 page([Buffer.concat([Buffer.from('OpusHead'),Buffer.from([1,2,56,1,128,187,0,0,0,0,0])])],2,0)
 page([Buffer.concat([Buffer.from('OpusTags'),Buffer.alloc(8)])],0,0)
 for(let i=0;i<packets.length;i+=25){
  const end=Math.min(i+25,packets.length),last=end===packets.length
  page(packets.slice(i,end).map(v=>Buffer.from(v,'base64')),last?4:0,last?Math.min(end*960,5203200+312):end*960)
 }
 const file=Buffer.concat(pages)
 fs.writeFileSync('dist/Thread-Felt.ogg',file)
 const dur=await p.evaluate(async s=>(await new OfflineAudioContext(2,1,48000).decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)).duration,file.toString('base64'))
 console.log(dur)
 if(Math.abs(dur-108.4)>.03)throw Error('Unexpected duration')
 const src=fs.readFileSync('bookends.js','utf8')
 fs.writeFileSync('bookends.js',src.replace(/"opening":"[^"]+"/,()=>'"opening":"'+file.toString('base64')+'"'))
 }finally{await browser.close()}
})().catch(e=>{console.log(e.message.slice(0,200));process.exitCode=1})
