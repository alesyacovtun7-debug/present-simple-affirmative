const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8').trim()
const assets='../assets/images/',img={}
for(const f of fs.readdirSync(assets))img[f.split('.')[0]]='data:image/webp;base64,'+fs.readFileSync(assets+f).toString('base64')
const js=['data','robot','report','examples','game'].map(n=>read(n+'.js')).join('\n').replace(/^[ \t]+/gm,'')
new Function(js)
const css=n=>read(n+'.css').replace(/\s*([{};,])\s*/g,'$1').replace(/;}/g,'}')
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Magic S — Homework Mission | GURU</title><style id="paper">${css('paper')}</style><style>${css('game')}</style></head><body><main id="root"></main><dialog id="modal"></dialog><script>'use strict';const images=${JSON.stringify(img)};\n${js}\n</script></body></html>`
fs.writeFileSync('../GURU_Magic_S_Homework.html',html)
console.log(Buffer.byteLength(html), 'bytes',new Set(Object.values(img)).size,'unique images')
