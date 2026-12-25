const fs=require('fs')
// Local file images taint the WebGL sprite canvas. Embed the same PNG in both entry points.
const png=fs.readFileSync('mist.png').toString('base64')
fs.writeFileSync('mist.js',"const pilotSheet='data:image/png;base64,"+png+"'\n")
let html=fs.readFileSync('index.html','utf8')
 .replace(/<script src="(.*?)"><\/script>/g,(_,file)=>'<script>\n'+fs.readFileSync(file,'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>')

fs.writeFileSync('SkyRod-Meadow.html',html+'\n<!--\n'+fs.readFileSync('THREE-LICENSE.txt','utf8')+'\n-->')
