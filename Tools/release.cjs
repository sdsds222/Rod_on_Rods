const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
process.chdir(path.resolve(__dirname,'..'))
require('./pack.cjs')
const entry=fs.readFileSync('index.html','utf8')
if(!entry.includes('<html lang="en">'))throw Error('Expected English GitHub entry')
const scripts=Array.from(entry.matchAll(/<script src="([^"]+)"/g),m=>m[1])
const target=path.resolve('dist')
fs.mkdirSync(target,{recursive:true})
for(const edition of ['en','cn']){
 const name='game_'+edition+'.zip'
 const dir=fs.mkdtempSync(path.join(target,edition+'-'))
 const files=['index.html']
 if(edition==='cn'){
  // Keep the split scripts used by the mobile Toy build.
  const cn=entry.replace('<html lang="en">','<html lang="zh-CN">')
    .replace(/^<a id="homeLink".*?<\/a>.*$/gm,'')
    .replace(/^#homeLink.*$/gm,'')
  if(/<a\s|github\.com/i.test(cn))throw Error('Unexpected link in Toy build')
  fs.writeFileSync(path.join(dir,'index.html'),cn)
  for(const f of [...scripts,'THREE-LICENSE.txt']){
   // Keep source attributions in the vendor comments as plain project paths.
   const body=fs.readFileSync(f,'utf8').replaceAll('https://github.com/','')
   if(/github\.com|window\.open\s*\(/i.test(body))throw Error('Unexpected link in '+f)
   fs.writeFileSync(path.join(dir,f),body)
   files.push(f)
  }
 }else{
  fs.copyFileSync('SkyRod-Meadow.html',path.join(dir,'index.html'))
 }
 execFileSync('tar',['-a','-cf',path.resolve(name),'-C',dir,...files])
 for(const f of files)fs.unlinkSync(path.join(dir,f))
 fs.rmdirSync(dir)
 console.log(name,files.length,'files',fs.statSync(name).size,'bytes')
}
