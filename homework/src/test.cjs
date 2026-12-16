const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),url=require('url')
const file=url.pathToFileURL(path.resolve('GURU_Magic_S_Homework.html')).href
const temp=path.join(require('os').tmpdir(),'Magic-S-checks')
fs.mkdirSync(temp,{recursive:true})
const errors=[]
async function run(browser,mode,profile,width){
 const mobile=width<600,ctx=await browser.newContext({viewport:{width,height:mobile?844:800},hasTouch:mobile,isMobile:mobile,acceptDownloads:true,offline:true,reducedMotion:mode==='mixed'?'no-preference':'reduce'})
 const p=await ctx.newPage()
 const info=(...args)=>console.log(mode, ...args)
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('external request')})
 const act=a=>'[data-act="'+a+'"]'
 const click=async s=>{if(mobile)await p.tap(s);else await p.click(s)}
 const tap=a=>click(act(a))
 const fast=async a=>p.locator(act(a)).first().evaluate(e=>e.click())
 const txt=s=>p.locator(s).innerText()
 const check=async()=>{
 const flags=await p.evaluate(async()=>{
 await Promise.all([...document.images].map(img=>img.decode()))
 return [document.documentElement.scrollWidth>innerWidth,!!document.querySelector('.paper'),/Score:|Incorrect answers|Grammar Focus|Needs teacher review|%/.test(document.body.innerText)]
 })
 assert.deepEqual(flags,[false,false,false])
 }
 try{
 await p.goto(file)
 info('DOM loaded (ms)',await p.evaluate(()=>performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd))
 await check()
 await click('form button')
 assert.equal(await p.locator('#name').count(),1)
 await p.fill('#name','Mary')
 await tap('sound');await tap('sound')
 assert.equal(await p.evaluate(()=>ctx.state),'running')
 await click('form button')
 await p.evaluate(v=>{state.profile=v;save()},profile)
 const snapshot=()=>p.evaluate(()=>JSON.stringify([state.answers,state.profile,state.groups,state.banks,state.options,state.draft]))
 const reload=async()=>{
 const data=await snapshot()
 await p.reload();await tap('resume')
 assert.equal(await snapshot(),data)
 }
 let right=0,review=0
 const good=n=>mode==='perfect'||mode==='mixed'&&n%3!==0
 const keys=['like','reads','plays','like','draws','play','likes','read','listens','like',
 'He likes chocolate.','I play football.','She reads books.','They like sweets.','Tom listens to music.','We draw pictures.','Emma visits her grandma.','He likes cakes.',
 '  ben   likes chocolate  ','She plays tennis.','He helps his mum.','She visits her grandma.','He reads books.','Mia listens to music.',
 'Emma likes chocolate','He plays football','She helps her mum','Tom listens to music','He visits his grandma','Lily draws pictures']
 const sequence=[...Array.from({length:10},(_,i)=>i),34,35,36,37,38,39,...Array.from({length:24},(_,i)=>10+i)]
 async function demo(step){
 await check()
 assert.equal(await txt('.topname small'),'MISSION '+step+' OF 6')
 assert.equal(await p.locator('.demoSteps').count(),1)
 const before=await snapshot()
 await tap('replay');await tap('begin')
 assert.equal(await snapshot(),before)
 }
 await demo(1)
 for(let progress=0;progress<40;progress++){
 const n=sequence[progress]
 const ok=good(n)
 if(ok)right++
 if([10,20,28,34].includes(n)){
 await check()
 assert.equal(await txt('.controls h1'),'Mission complete!')
 if(n===28)assert.equal(await p.locator('.dance .part').count(),8)
 await tap('continue')
 await demo([34,10,20,28].indexOf(n)+2)
 }
 assert.equal(await p.evaluate(()=>state.answers.length),progress)
 await check()
 if(n>=28&&n<34)assert.equal(await p.locator(act('next')).count(),0)
 else assert(await p.locator(act('next')).isDisabled())
 if(n<10){
 const word=await txt('.card'),j=(['Tom','He','She','My mum','Emma'].includes(word)===ok)?0:1
 if(n===0&&!mobile){
 await p.dragAndDrop('.card',act('feed'+j));await p.waitForTimeout(170)
 }else{await tap('card');await tap('feed'+j)}
 if(n===2){
 await reload();await tap('map');await tap('pin4');await tap('close');await tap('pin0')
 await tap('history0');assert.equal(await p.locator('.past').count(),2);assert.equal(await p.locator('dialog input').count(),0);await tap('close')
 }
 }else if(n<20){
 const w=keys[n-10],v=ok?w:w.endsWith('s')?w.slice(0,-1):w+'s'
 await click('[data-word="'+v+'"]')
 assert.equal(await txt('#gap'),v)
 }else if(n<28){
 const same=[25,27].includes(n)
 if(same===ok)await tap('same')
 else{
 await tap('edit')
 await p.fill('[data-field]',ok?keys[n-10]:'wrong')
 }
 }else if(n<34){
 await tap('snap')
 await p.locator('[data-field]').waitFor()
 assert(await p.locator(act('next')).isDisabled())
 await p.fill('[data-field]',ok?keys[n-10]:n===30?'He help my mum.':'wrong')
 if(n===30)await reload()
 }else{
 const line=keys[n-10].split(' ')
 if(!ok)line.reverse()
 if(n===34){
 if(!mobile){await p.dragAndDrop('.bank .tile:first-child','.tray');await p.waitForTimeout(170)}
 else await click('.bank .tile:first-child')
 assert.equal(await p.locator('.tray .tile').count(),1)
 await click('.tray .tile');await click('.bank .tile:first-child');await tap('clear')
 assert.equal(await p.locator('.tray .tile').count(),0)
 }
 for(const word of line)await click('.bank [data-word="'+word+'"]')
 if(n===35){await tap('example');await reload();await demo(2)}
 }
 assert(await p.locator(act('next')).isEnabled(),String(n))
 await tap('next')
 await p.waitForFunction(k=>state.answers.length===k,progress+1)
 }
 await tap('continue');await demo(6);await tap('open')
 await check()
 await tap('zoom2');await tap('close')
 const five=profile==='Mia'?['She likes chocolate.','Mia reads a book','She plays tennis.','She listens to music.','She helps Mum.']:['Alex likes pizza.','He plays football.','Alex paints a picture','He listens to music','He visits Grandma.']
 for(let i=0;i<5;i++){
 assert(await p.locator(act('finish')).isDisabled())
 const ok=good(40+i),pending=mode==='mixed'&&i===0
 if(pending)review++
 else if(ok)right++
 await p.fill('[data-field="'+i+'"]',pending?'Mia enjoys dark chocolate.':ok?five[i]:five[i].replace(/ (likes|plays|reads|draws|paints|listens|helps|visits) /,w=>w.slice(0,-2)+' '))
 if(i===2)await reload()
 }
 await check()
 assert.equal(await p.evaluate(()=>count()),40)
 await tap('finish')
 const wrong=45-right-review
 info('results',await txt('.facts'))
 assert.equal(await txt('.facts div:nth-child(4) strong'),right+' / 45')
 assert.equal(await txt('.facts div:nth-child(5) strong'),Math.round(right/45*100)+'%')
 assert.equal(await txt('.facts div:nth-child(7) strong'),String(wrong))
 assert.equal(await txt('.facts div:nth-child(8) strong'),String(review))
 assert.equal(await p.locator('.paper section .record').count(),wrong+review)
 assert.equal(await p.locator('details .record').count(),45)
 if(mode!=='perfect')assert.match(await txt('.paper section .record:has-text("He help my mum.")'),/Missing -s · Possessive adjectives/)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.reload();await tap('resume')
 const download=p.waitForEvent('download');await tap('save');const result=await download
 assert.match(result.suggestedFilename(),/^GURU_Magic_S_Mary_\d{4}-\d{2}-\d{2}.html$/)
 const out=path.join(temp,mode+'.html')
 await result.saveAs(out)
 const doc=await ctx.newPage()
 await doc.goto(url.pathToFileURL(out).href)
 assert.equal(await doc.locator('script').count(),0)
 assert.equal(await doc.locator('.paper section .record').count(),wrong+review)
 await doc.click('summary')
 assert.equal(await doc.locator('details .record:visible').count(),45)
 assert.deepEqual(await doc.locator('.resultline strong').allTextContents(),['Feed the Monsters','Sentence Puzzle','Catch the Magic S','Repair the Robot','Magic Camera','Secret Character','Total'])
 assert.equal(await doc.locator('.facts').innerText(),await txt('.facts'))
 if(mode==='mixed'){
 await p.evaluate(()=>window.print=()=>window.printCalled=true)
 await tap('print');assert(await p.evaluate(()=>window.printCalled))
 await p.pdf({path:path.join(temp,'report.pdf'),format:'A4',printBackground:true})
 await p.screenshot({path:path.join(temp,'report.png')})
 }
 await tap('reset');await tap('close');await tap('reset');await tap('erase')
 assert(await p.evaluate(()=>!state&&!localStorage.getItem(storeKey)))
 await p.reload();assert(await p.locator('#name').isVisible())
 info('passed')
 }catch(e){info('FAILED',String(e),await p.evaluate(()=>[view,count(),document.body.innerText.slice(0,400)]));throw e}
 finally{await ctx.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const results=await Promise.allSettled([run(b,'perfect','Alex',1280),run(b,'wrong','Alex',390),run(b,'mixed','Mia',1024)])
 for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
 console.log('Errors:',errors);assert.equal(errors.length,0)
 }finally{await b.close()}
})()
