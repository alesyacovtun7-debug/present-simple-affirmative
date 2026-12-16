const $=s=>document.querySelector(s),root=$('#root'),modal=$('#modal'),storeKey='guru.magic-s.homework.v1'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let state=null,view='home',lastTick=0,sound=true,ctx,busy=false,selected=false,drag=null,clickStop=0
try{
 state=JSON.parse(localStorage.getItem(storeKey))
 if(state&&(!Array.isArray(state.answers)||!profiles[state.profile]||state.answers.length>45))state=null
 sound=localStorage.getItem(storeKey+'.sound')!=='off'
}catch{state=null}
setRoute(state)
const paths={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 flag:'M5 21V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15m6-12v15',
 save:'M12 3v12m-5-5 5 5 5-5 M4 15v6h16v-6',
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14m0-14L5 19'
}
const icon=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const img=(id,alt='',cls='')=>`<img class="${cls}" src="${images[id]}" alt="${alt}" draggable="false">`
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${t}</button>`
const count=()=>state?.answers.length||0
const level=()=>route.findLast(m=>count()>=starts[m])
const index=()=>count()-starts[level()]
const blank=x=>!x?.trim()
const draft=()=>state.draft
function tick(){
 if(!state||state.end)return
 const now=Date.now()
 if(lastTick)state.ms+=Math.max(0,now-lastTick)
 lastTick=document.hidden||view==='home'?0:now
}
function save(){
 tick()
 try{if(state)localStorage.setItem(storeKey,JSON.stringify(state))}catch{}
}
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('paused',document.hidden);save()})
window.addEventListener('pagehide',save)
setInterval(()=>{if(lastTick)save()},10000)
function tone(notes=[480]){
 if(!sound)return
 try{
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 notes.forEach((f,i)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.1
 osc.frequency.value=f;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.055,t+.016);gain.gain.exponentialRampToValueAtTime(.0001,t+.22)
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.23)
 })
 }catch{}
}
function header(title,m){
 return `<header class="top">${logo}<div class="topname">${m==null?'':'<small>Mission '+numberOf(m)+' of 6</small>'}${title}</div>
 <div class="progress"><b>Completed: ${count()} / 45</b><div><i style="width:${100*count()/45}%"></i></div></div>
 ${['task','complete','example'].includes(view)?btn('map',icon('map')+'<span>Map</span>','round','aria-label="Mission map"'):''}
 ${btn('sound',icon(sound?'sound':'mute')+'<span>Sound '+(sound?'On':'Off')+'</span>','round','aria-label="Sound '+(sound?'On':'Off')+'"')}</header>`
}
function mapView(){
 const current=level(),saved=!!state,home=view==='home'
 const points=[[20,36],[50,26],[80,37],[81,71],[50,90],[20,70]]
 const pins=route.map(n=>{
 const name=places[n]
 const done=count()>=starts[n]+sizes[n],open=saved&&n===current&&!done
 return btn('pin'+n,`<b>${numberOf(n)}</b><span>${name}</span>${done?icon('flag'):open||(!saved&&!n)?'':icon('lock')}`,
 'pin '+(done?'done':open||(!saved&&!n)?'active':''),`style="left:${points[n][0]}%;top:${points[n][1]}%" aria-label="${name}${done?', completed':open?'':', locked'}"`)
 }).join('')
 return header(home?'Homework Mission':'Mission Map',saved&&!state.end?current:null)+
 `<section class="landing"><div class="intro">
 ${img('title','THE MAGIC S','title')}
 ${!saved?`<p>Complete six missions and<br> become a Magic S Master!</p>
 <form id="signup" novalidate><label for="name">Your name:</label><div class="namefield">${icon('user')}<input id="name" maxlength="32" autocomplete="off" placeholder="First name" required aria-describedby="hint"></div><small id="hint" role="status"></small>
 <button class="primary" type="submit">START MISSION ${icon('arrow')}</button></form>`:
 `<p>${home?'Welcome back':'Your mission'}, ${esc(state.name)}!</p>
 <strong>${state.end?'My Results':missions[current]}</strong>
 ${btn('resume',(state.end?'MY RESULTS':'CONTINUE MISSION')+icon('arrow'),'primary')}
 ${btn('reset','START AGAIN','link')}`}
 </div><div class="island">${img('map','Mission map')}${pins}</div></section>`
}
function field(key,val='',label='Your sentence'){
 return `<input data-field="${key}" aria-label="${label}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="200" value="${esc(val)}">`
}
function scene(id,inner,cls=''){
 return `<div class="scene ${cls}">${img(id,'','backdrop')}${inner}</div>`
}
const photo=(id,name='')=>`<figure>${img(id,name)}${name?'<figcaption>'+name+'</figcaption>':''}</figure>`
function ready(){
 const d=draft()
 switch(level()){
 case 0:return cats.includes(d.choice)
 case 1:return !!d.choice
 case 2:return d.mode==='same'||d.mode==='edit'&&!blank(d.text)
 case 3:return d.photo&&!blank(d.text)
 case 4:return d.words?.length===puzzle[index()][0].split(' ').length
 case 5:return d.open&&[0,1,2,3,4].every(n=>!blank(d[n]))
 }
}
function next(){
 return btn('next','Next '+icon('arrow'),'primary',ready()?'':'disabled')
}
function puzzleTray(){
 const i=index(),words=draft().words||[],bank=state.banks[i],n=puzzle[i][0].split(' ').length
 const tile=w=>btn('word',w,'tile',`data-word="${w}"`)
 return `<div class="tray" data-zone="tray">${words.map(tile).join('')}${Array(n-words.length).fill('<i></i>').join('')}<b>.</b></div>
 <div class="bank" data-zone="bank">${bank.filter(w=>!words.includes(w)).map(tile).join('')}</div>
 <div class="actions">${btn('clear','Clear','soft',words.length?'':'disabled')}${next()}</div>`
}
function challenge(m,i,q){
 const d=draft()
 switch(m){
 case 0:return [`<div class="valley"><div class="categories"><b>He / She / It</b><b>I / You / We / They</b></div>
 ${scene('w0',cats.map((c,j)=>btn('feed'+j,`<span>${c}</span>`,'monster '+(d.choice===c?'chosen':''),`data-monster="${j}"`)).join(''))}</div>`,
 `<div class="feedbox">${btn('card',q.prompt,'card '+(selected?'selected':''),'aria-pressed="'+selected+'"')}
 <div class="decision">${d.choice?icon('arrow')+d.choice:'Tap or drag the card'}</div></div>${next()}`]
 case 1:return [scene('w1',photo(q.pic),'factory'),`<div class="sentence">${q.prompt.replace('___','<span id="gap">'+(d.choice||'___')+'</span>')}</div>
 <div class="options">${state.options[i].map(w=>btn('choose',w,'option '+(d.choice===w?'chosen':''),'data-word="'+w+'"')).join('')}</div>${next()}`]
 case 2:return [scene('w2',robot(i)),`<div class="bubble">${q.prompt}</div>
 <div class="edit">${btn('edit','EDIT THE SENTENCE',d.mode==='edit'?'chosen':'')}${btn('same',"IT'S CORRECT!",d.mode==='same'?'chosen':'')}</div>
 ${d.mode==='edit'?field('text',d.text):''}${next()}`]
 case 3:return [scene('w3',`<div class="subject">${photo(q.pic,q.name)}</div><div class="flash"></div>`,'studio'),
 `<div class="bubble">${q.prompt}</div>${d.photo?`<div class="snapshot">${photo(q.pic,q.name)}</div>${field('text',d.text)}${next()}`:btn('snap',icon('camera')+' Take a photo','primary')}`]
 case 4:return [scene('x0',photo(q.pic),'factory'),`<div id="puzzle">${puzzleTray()}</div>`]
 case 5:return [scene('w4',btn('open','<span>TOP SECRET</span>','folder')),btn('open','Open folder '+icon('arrow'),'primary')]
 }
}
function secret(){
 return `<div class="casefile"><div class="profile">${photo(state.profile==='Mia'?'p0':'p6',state.profile)}
 <h2>Look at the pictures. Write five sentences about ${state.profile}.</h2></div>
 <div class="clues">${profiles[state.profile].map((_,j)=>`<div class="clue"><b>${j+1}</b>${btn('zoom'+j,img(task(5,j).pic,'Picture '+(j+1)),'zoom')}${field(j,draft()[j],'Sentence '+(j+1))}</div>`).join('')}
 ${btn('finish','FINISH HOMEWORK '+icon('arrow'),'primary',ready()?'':'disabled')}</div></div>`
}
function play(){
 const m=level(),i=index(),q=task(m,i)
 const previous=count()-starts[m]?btn('history'+m,icon('back')+' Previous answers','link'):''
 let body
 if(m===5&&draft().open)body=secret()
 else{
 const [art,controls]=challenge(m,i,q)
 body=`<div class="playarea"><div class="art">${art}</div><div class="controls">
 <div class="eyebrow">${places[m]}${m<5?' · '+(i+1)+' / '+sizes[m]:''}</div>
 <h2>${instructions[m]}${m===4&&i>=3?'<strong> One word is extra.</strong>':''}</h2>${controls}</div></div>`
 }
 return header(missions[m],m)+`<section class="level m${m}">${body}<div class="helpers">${btn('example','Show example','link')}${previous}</div></section>`
}
function complete(){
 const m=route[route.indexOf(level())-1]
 return header(missions[m],m)+`<section class="level m${m}"><div class="playarea">${scene(['w0','w1','w2','w3','x0'][m],m===2?robot(8):'')}
 <div class="controls"><div class="eyebrow">${places[m]} · ${sizes[m]} / ${sizes[m]}</div><h1>Mission complete!</h1>
 <p>Next stop · ${places[level()]}</p>${btn('continue','Continue '+icon('arrow'),'primary')}${btn('history'+m,'Previous answers','link')}</div></div></section>`
}
function results(){
 return header('My Results',5)+`<div class="report"><header class="printhead">${logo}<h1>${worksheet}</h1></header>
 <section class="celebrate">${img('w5','')}<div><h1>MISSION COMPLETE!</h1><p>Great work, ${esc(state.name)}!</p></div></section>
 <div class="tools">${btn('save',icon('save')+' SAVE MY RESULTS','primary')}<p>Save your report and send it to your teacher.</p>${btn('print','PRINT / SAVE AS PDF','soft')}</div>
 ${report()}${btn('reset','START AGAIN','link restart')}</div>`
}
function render(scroll=true){
 document.body.dataset.view=view
 root.innerHTML=({home:mapView,map:mapView,task:play,example,complete,results})[view]()
 if(scroll)window.scrollTo(0,0)
 if(view==='complete'||view==='results')confetti()
 if(view==='task'&&level()<5){
 const m=level(),i=index()
 const src=i+1<sizes[m]?task(m,i+1).pic:['w0','w1','w2','w3','x0','w4'][route[numberOf(m)]]
 if(src){const preload=new Image();preload.src=images[src]}
 }
}
function switchTo(target){
 view=target==='task'&&!state.examples.includes(level())?'example':target;selected=false;busy=false
 if(state&&view!=='home')state.status=view
 save();render()
}
function confetti(){
 if(reduced.matches)return
 const div=document.createElement('div')
 div.className='sparkles'
 div.innerHTML=Array.from({length:42},(_,n)=>`<i style="left:${Math.random()*100}%;background:${['#ffd055','#ff9186','#73d0eb','#a686fa'][n%4]};animation-delay:${Math.random()*.6}s"></i>`).join('')
 root.append(div);setTimeout(()=>div.remove(),3000)
}
function popup(body){
 modal.innerHTML=btn('close',icon('close'),'close','aria-label="Close"')+body
 modal.showModal();modal.scrollTop=0
}
function historyOf(m){
 const rows=state.answers.slice(starts[m],starts[m]+sizes[m])
 popup(`<h2>${missions[m]}</h2><p>Saved answers · Read only</p>`+rows.map((raw,i)=>{
 const q=task(m,i)
 return `<div class="past"><b>${i+1}. ${q.prompt}</b><div class="raw">${esc(raw)}</div></div>`
 }).join(''))
}
function pause(ms){return new Promise(r=>setTimeout(r,reduced.matches?0:ms))}
function fly(el,target,scale=.12,x=.5,y=.5,duration=420){
 if(reduced.matches)return
 const a=el.getBoundingClientRect(),b=target.getBoundingClientRect()
 const ghost=el.cloneNode(true)
 ghost.classList.add('flying')
 Object.assign(ghost.style,{width:a.width+'px',height:a.height+'px',top:a.top+'px',left:a.left+'px'})
 document.body.append(ghost)
 const dx=b.left+b.width*x-a.left-a.width/2,dy=b.top+b.height*y-a.top-a.height/2
 ghost.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${scale})`}],{duration,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>ghost.remove()
}
function answer(){
 const m=level(),d=draft(),q=task(m,index())
 if(m===0)return d.choice
 if(m===1)return q.prompt.replace('___',d.choice)
 if(m===2&&d.mode==='same')return q.prompt
 if(m===4)return d.words.join(' ')+'.'
 return d.text
}
async function commit(){
 if(view!=='task'||!ready()||busy)return
 busy=true
 const m=level(),value=answer()
 if(m===0){
 fly($('.card'),$('.monster.chosen'),.05,draft().choice===cats[0]?.59:.44,.36)
 $('.card').style.visibility='hidden'
 await pause(450)
 }
 state.answers.push(value);state.draft={}
 const done=level()!==m
 if(done)tone([523,659,784])
 switchTo(done?'complete':'task')
}
function puzzleMove(w,toTray,position){
 const a=draft().words||[],max=puzzle[index()][0].split(' ').length
 if(toTray&&!a.includes(w)&&a.length>=max)return
 const old=a.indexOf(w)
 if(old!==-1)a.splice(old,1)
 if(toTray)a.splice(position==null?a.length:position-(old>=0&&old<position?1:0),0,w)
 draft().words=a;save();$('#puzzle').innerHTML=puzzleTray()
}
function feed(j){
 if(!selected&&!draft().choice){$('.card').focus();return}
 draft().choice=cats[j];selected=false;save();render(false)
}
function onAction(a,el){
 if(busy)return
 if(a==='sound'){
 sound=!sound
 try{localStorage.setItem(storeKey+'.sound',sound?'on':'off')}catch{}
 el.innerHTML=icon(sound?'sound':'mute')+'<span>Sound '+(sound?'On':'Off')+'</span>'
 el.setAttribute('aria-label','Sound '+(sound?'On':'Off'));tone();return
 }
 tone()
 if(a==='close')return modal.close()
 if(a==='reset')return popup('<h2>Start a new mission?</h2><p>Your current progress will be deleted.</p><div class="actions">'+btn('close','Cancel','soft')+btn('erase','Start again','primary')+'</div>')
 if(a==='erase'){
 modal.close();state=null;lastTick=0;setRoute(null)
 try{localStorage.removeItem(storeKey)}catch{}
 switchTo('home');return
 }
 if(a.startsWith('pin')){
 const n=+a.slice(3)
 if(!state){$('#name').focus();return}
 if(count()>=starts[n]+sizes[n])return historyOf(n)
 if(n===level())return switchTo('task')
 return popup('<h2>'+places[n]+'</h2><p>Complete Mission '+(numberOf(n)-1)+' to open this location.</p>'+btn('close','Back to map','soft'))
 }
 if(a==='resume')return switchTo(state.end?'results':view==='home'&&['complete','example','map'].includes(state.status)?state.status:'task')
 if(a==='example'||a==='replay')return switchTo('example')
 if(a==='begin'){
 if(!state.examples.includes(level()))state.examples.push(level())
 return switchTo('task')
 }
 if(a==='map')return switchTo('map')
 if(a==='continue')return switchTo('task')
 if(a.startsWith('history'))return historyOf(+a.at(-1))
 if(a==='save')return download()
 if(a==='print')return window.print()
 if(view!=='task')return
 const d=draft()
 if(a==='next')return commit()
 if(a==='finish'&&level()===5&&ready()){
 tick();state.end=Date.now();lastTick=0
 state.answers.push(...[0,1,2,3,4].map(n=>d[n]));state.draft={}
 tone([523,659,784,1047]);return switchTo('results')
 }
 if(a==='card'){selected=true;el.classList.add('selected');el.setAttribute('aria-pressed','true');$('.decision').textContent='Choose a monster';return}
 if(a.startsWith('feed'))return feed(+a.at(-1))
 if(a==='choose'){
 d.choice=el.dataset.word;fly(el,$('#gap'),.68,.5,.5,280);save();render(false);return
 }
 if(a==='edit'||a==='same'){
 d.mode=a;d.text??=task(2,index()).prompt
 save();render(false);if(a==='edit')$('[data-field]').focus();return
 }
 if(a==='snap'){
 busy=true;$('.flash').classList.add('show');tone([820,540])
 pause(230).then(()=>{
 d.photo=true;save();render(false)
 const snap=$('.snapshot figure')

 const source=$('.studio').getBoundingClientRect(),end=snap.getBoundingClientRect()
 const x=source.x+source.width*.28-end.x-end.width/2,y=source.y+source.height*.60-end.y-end.height/2
 if(!reduced.matches)snap.animate([{transform:`translate(${x}px,${y}px) scale(.15)`,clipPath:'inset(0 0 95% 0)'},{transform:`translate(${x}px,${y+35}px) scale(.55)`,clipPath:'inset(0)'},{transform:'rotate(3deg)'}],{duration:760,easing:'ease-in-out'})
 const input=$('[data-field]');input.style.visibility='hidden'
 pause(760).then(()=>{input.style.visibility='';busy=false})
 });return
 }
 if(a==='word')return puzzleMove(el.dataset.word,!!el.closest('.bank'))
 if(a==='clear'){d.words=[];save();$('#puzzle').innerHTML=puzzleTray();return}
 if(a==='open'){d.open=true;save();render();return}
 if(a.startsWith('zoom'))return popup(img(task(5,+a.at(-1)).pic,'Picture '+(+a.at(-1)+1),'large'))
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el&&!(e.detail&&performance.now()<clickStop))onAction(el.dataset.act,el)
})
root.addEventListener('submit',e=>{
 e.preventDefault()
 if(state)return
 if(blank($('#name').value)){$('#hint').textContent='Enter your first name.';$('#name').focus();return}
 state=attempt($('#name').value.trim());setRoute(state);tone([440,660]);switchTo('task')
})
root.addEventListener('input',e=>{
 if(e.target.id==='name'){$('#hint').textContent='';return}
 const k=e.target.dataset.field
 if(k==null||view!=='task')return
 draft()[k]=e.target.value;save()
 $('[data-act="next"],[data-act="finish"]').disabled=!ready()
})
root.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.card,.tile')
 if(!el||busy||!e.isPrimary||e.button!==0)return
 el.setPointerCapture(e.pointerId)
 drag={el,x:e.clientX,y:e.clientY,id:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {x,y,el}=drag
 if(!drag.copy&&Math.hypot(x-e.clientX,y-e.clientY)<7)return
 if(!drag.copy){
 drag.copy=el.cloneNode(true);drag.copy.classList.add('flying')
 document.body.append(drag.copy);el.classList.add('moving')
 }
 const copy=drag.copy
 copy.style.left=e.clientX-copy.offsetWidth/2+'px';copy.style.top=e.clientY-copy.offsetHeight/2+'px'
})
function drop(e){
 if(!drag||drag.id!==e.pointerId)return
 const {copy,el}=drag;drag=null
 if(!copy)return
 el.classList.remove('moving');copy.remove();clickStop=performance.now()+120
 if(e.type==='pointercancel')return
 const target=document.elementFromPoint(e.clientX,e.clientY)
 if(!target)return
 const monster=target.closest('.monster'),zone=target.closest('[data-zone]')
 if(el.matches('.card')&&monster){selected=true;feed(+monster.dataset.monster);tone()}
 if(el.matches('.tile')&&zone){
 let pos
 const tile=target.closest('.tile')
 if(tile){const b=tile.getBoundingClientRect();pos=[...zone.children].indexOf(tile)+(e.clientX>b.left+b.width/2?1:0)}
 puzzleMove(el.dataset.word,zone.dataset.zone==='tray',pos);tone()
 }
}
document.addEventListener('pointerup',drop)
document.addEventListener('pointercancel',drop)
let wasOpen=false
addEventListener('beforeprint',()=>{const a=$('#answers');if(a){wasOpen=a.open;a.open=true}})
addEventListener('afterprint',()=>{if($('#answers'))$('#answers').open=wasOpen})
render()
