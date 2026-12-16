const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({offline:true})
 const problems=[]
 p.on('pageerror',e=>problems.push(e.message))
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled')}}))
 await p.goto(url.pathToFileURL(path.resolve('GURU_Magic_S_Homework.html')).href)
 await p.fill('#name','Sasha');await p.click('form button')
 await p.click('[data-act=begin]')
 await p.click('.card');await p.click('.monster:first-of-type');await p.click('[data-act=next]')
 await p.waitForFunction(()=>count()===1)
 const checks=await p.evaluate(async()=>{
 let total=0
 const check=(m,i,answer,expect)=>{
 const r=assess(m,task(m,i),answer);total++
 if(!(expect==='ok'?r.ok:expect==='review'?r.review:!r.ok&&!r.review&&expect.every(x=>r.errors.includes(x))))throw Error(JSON.stringify({m,i,answer,expect,r}))
 }
 check(3,0,' he   Likes  chocolate   ','ok')
 check(3,0,'Ben like chocolate.',['Missing -s'])
 check(3,0,'He liks chocolate.',['Spelling'])
 check(3,0,'I likes chocolate.',['Extra -s'])
 check(3,2,'He helps my mum.',['Possessive adjectives'])
 check(3,2,'He help my mum.',['Possessive adjectives','Missing -s'])
 check(3,3,'She visits his grandma.',['Possessive adjectives'])
 check(3,5,'She listens music.',['Missing words'])
 check(4,1,'He football plays.',['Word order'])
 check(4,3,'Tom listen to music.',['Missing -s'])
 for(const profile of ['Mia','Alex']){
 state.profile=profile
 for(let i=0;i<5;i++){
 const [who,...other]=profiles[profile][i].slice(0,-1).split(' ')
 const action=other.join(' ')
 for(const subject of [who,profile]){
 for(const version of [action,...(alternatives[action]||[])])check(5,i,subject+' '+version,'ok')
 check(5,i,subject+' '+action.replace('s ',' '),['Missing -s'])
 }
 check(5,i,'wrong answer',['Other'])
 }
 }
 state.profile='Mia'
 check(5,0,'Mia loves chocolate.','review')
 check(5,1,'She reads a story in a chair.','review')
 check(5,1,'She read a book.',['Missing -s'])
 check(5,1,'He reads books.',['Other'])
 check(5,1,'She reads book.',['Missing words'])
 check(5,3,'She listen music.',['Missing words','Missing -s'])
 check(5,4,'She helps my mum.',['Possessive adjectives'])
 check(5,4,'She helps Mum.','ok')
 check(5,4,'Mia helps mom in the kitchen.','ok')
 check(5,4,'She help mum.',['Missing -s'])
 check(3,2,'Sam helps Mum.',['Possessive adjectives'])
 for(let i=0;i<studio.length;i++){
 const [name,,key]=studio[i]
 check(3,i,key,'ok')
 check(3,i,key.replace(/^\w+/,name),'ok')
 }
 state.profile='Alex'
 check(5,4,'He visits Grandma.','ok')
 check(5,4,'Alex visits granny.','ok')
 check(5,4,'Alex visits her grandma.',['Possessive adjectives'])
 check(5,2,'He paints pictures.','ok')
 check(5,2,'Alex paints a picture.','ok')
 check(5,2,'Alex paint pictures.',['Missing -s'])
 check(5,2,'He draw pictures.',['Missing -s'])
 const legacy=attempt('Old')
 delete legacy.order;delete legacy.examples
 legacy.answers=Array(29).fill('test')
 setRoute(legacy)
 if(starts[3]!==28||starts[4]!==34)throw Error('Legacy order')
 setRoute(state)
 if(starts[3]!==34||starts[4]!==10)throw Error('Current order')
 await Promise.all(Object.values(images).map(src=>{let im=new Image();im.src=src;return im.decode()}))
 return {total,assets:Object.keys(images).length}
 })
 console.log(checks)
 for(const width of [320,375,570,768,851,1024,1440]){
 await p.setViewportSize({width,height:800})
 const overflow=await p.evaluate(()=>{
 const errors=[]
 for(const n of [-1,0,10,16,26,34,40,41,45]){
 state=attempt('Annie');view=n<0?'home':'task'
 if(n<0)state=null
 else{
 state.answers=Array(Math.min(n,40)).fill('wrong')
 if(n===26)state.draft={mode:'edit',text:'Hi'}
 if(n===34)state.draft={photo:true}
 if(n===10)state.draft={words:['Emma','likes','chocolate']}
 if(n===41)state.draft={open:true}
 if(n===45){view='results';state.end=Date.now();state.answers=Array(45).fill('wrong')}
 }
 render()
 if(document.documentElement.scrollWidth>innerWidth)errors.push([n,innerWidth,document.documentElement.scrollWidth])
 if(n>=0&&n<=40){
 view='example';render()
 if(document.documentElement.scrollWidth>innerWidth)errors.push(['example',n,innerWidth,document.documentElement.scrollWidth])
 }
 }
 return errors
 })
 assert.deepEqual(overflow,[])
 }
 assert.deepEqual(problems,[]);console.log('Storage denied, image decoding, grading and 105 layout checks passed')
 }finally{await b.close()}
})()
