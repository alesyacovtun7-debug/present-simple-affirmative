const {chromium}=require('playwright'),path=require('path'),url=require('url'),sharp=require('sharp')
;(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:1366,height:768}})
p.on('pageerror',console.error)
await p.goto(url.pathToFileURL(path.resolve('GURU_Magic_S_Homework.html')).href)
async function shot(key,width=1024){
 await p.waitForTimeout(200)
 await p.evaluate(()=>document.getAnimations().forEach(a=>a.finish()))
 await sharp(await p.screenshot({fullPage:true})).resize({width,withoutEnlargement:true}).png().toFile(path.join(require('os').tmpdir(),'Magic-S-'+key+'.png'))
}
await shot('start')
await p.setViewportSize({width:390,height:844});await shot('phone')
await p.fill('#name','Mary');await p.click('form button')
await shot('mobile')
await p.setViewportSize({width:1366,height:768})
for(const i of [0,10,16,26,34,40]){
 await p.evaluate(i=>{state.answers=Array(i).fill('a');state.draft={};view='example';render()},i)
 await shot('play'+i,860)
}
}finally{await b.close()}
})()
