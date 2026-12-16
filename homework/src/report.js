const worksheet='THE MAGIC S — HOMEWORK MISSION'
const logo='<div class="logo">GURU</div>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function focus(row,issue){
 const {m,prompt,key}=row
 if(m===0){
 const subject=({'My friends':'They','My mum':'She',Emma:'She',Tom:'He'})[prompt]||prompt
 return (subject===prompt?subject:prompt+' = '+subject)+(key===cats[0]?' → add -s.':' → no -s.')
 }
 if(issue==='Possessive adjectives')return 'Use '+(key.includes(' his ')?'his':'her')+' here.'+(m===3?' Change my to '+(key.includes(' his ')?'his.':'her.'):'')
 if(issue==='Missing words'&&key.includes(' to ')&&!normal(row.raw).split(' ').includes('to'))return 'Use to between listen and music.'
 return tips[issue]
}
function record(r,label,full=true){
 const {m,i,prompt,key,pic,raw,name,review,errors,ok}=r
 const models=[key]
 if(name)models.push(key.replace(/^\w+/,name))
 if(m===5&&key.includes('draws'))models.push('He paints pictures.',name+' paints a picture.')
 if(m===5&&key.includes('her mum'))models.push('She helps Mum.')
 if(m===5&&key.includes('his grandma'))models.push('He visits Grandma.')
 return `<article class="record">
 <h4>${label} <span>${missions[m]} · ${i+1} / ${sizes[m]}</span></h4>
 ${pic&&m===5?`<img alt="Picture ${i+1}" src="${images[pic]}">`:''}
 <p><b>${m===0?'Card':m===3?'Original sentence':m===2?'Robot says':'Task'}:</b> ${m===3?name+' — ':''}${esc(prompt)}${m===1?' ('+state.options[i].join(' / ')+')':''}</p>
 <p><b>Your answer:</b> <span class="raw ${ok?'yes':review?'':'no'}">${esc(raw)}</span></p>
 <p><b>${m===5?'Examples':name?'Correct answers':'Correct answer'}:</b> <span class="yes">${models.join(' / ')}</span></p>
 ${review?'<strong class="pending">Needs teacher review</strong>':''}
 ${errors.length?`<p><b>Error type:</b> ${errors.join(' · ')}</p>${full?'<p><b>Focus:</b> '+errors.map(t=>focus(r,t)).join(' ')+'</p>':''}`:''}
 </article>`
}
function report(){
 const all=route.flatMap(m=>Array.from({length:sizes[m]},(_,i)=>{
 const q=task(m,i),raw=state.answers[starts[m]+i]
 return {m,i,...q,raw,...assess(m,q,raw)}
 }))
 const bad=all.filter(r=>!r.ok&&!r.review),pending=all.filter(r=>r.review),score=all.filter(r=>r.ok).length
 const totals=Object.keys(tips).map(k=>[k,bad.filter(r=>r.errors.includes(k)).length]).filter(([,n])=>n)
 const date=new Date(state.end).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
 const secs=Math.floor(state.ms/1000)
 const bar=(title,val,max)=>`<div class="resultline"><strong>${title}</strong><div><i style="width:${100*val/max}%"></i></div><b>${val} / ${max}</b></div>`
 return `<div class="paper">
 <h2>Overall result</h2>
 ${pending.length?`<p class="pending">Preliminary result · Needs teacher review: ${pending.length}. Only confirmed answers count towards the score.</p>`:''}
 <div class="facts">
 ${[['Name',esc(state.name)],['Date',date],['Time spent',Math.floor(secs/60)+' min '+secs%60+' sec'],['Score',score+' / 45'],['Result',Math.round(score/45*100)+'%'],['Correct answers',score],['Incorrect answers',bad.length],['Needs teacher review',pending.length]].map(([k,v])=>`<div>${k}:<strong>${v}</strong></div>`).join('')}
 </div>
 <section class="summary"><h2>Mission breakdown</h2>${route.map(m=>bar(missions[m],all.filter(r=>r.ok&&r.m===m).length,sizes[m])).join('')}${bar('Total',score,45)}</section>
 <section><h2>MY MISTAKES — LET'S PRACTISE!</h2>
 ${bad.map((r,j)=>record(r,'Mistake '+(j+1))).join('')||(pending.length?'No confirmed mistakes.':'Amazing! You made no mistakes!')}</section>
 ${pending.length?`<section><h2>Needs teacher review</h2>${pending.map((r,j)=>record(r,'Review '+(j+1))).join('')}</section>`:''}
 <section class="summary"><h2>Grammar Focus</h2>
 ${totals.length?'<p>One answer can have more than one error type.</p><div class="focuslist">'+totals.map(([k,n])=>`<b>${k}: ${n}</b>`).join('')+'</div>':'No confirmed errors.'}</section>
 <details id="answers"><summary>All my answers</summary>${all.map((r,j)=>record(r,'#'+(j+1),false)).join('')}</details>
 </div>`
}
function download(){
 const d=new Date(state.end),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const filename='GURU_Magic_S_'+(state.name.replace(/[^\p{L}\p{N}_-]/gu,'_')||'Student')+'_'+date+'.html'
 const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${worksheet} · ${esc(state.name)}</title><style>${document.querySelector('#paper').textContent}</style></head>
 <body class="document"><main class="report"><header>${logo}<h1>${worksheet}</h1></header>${document.querySelector('.paper').outerHTML}</main></body></html>`
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}))
 a.download=filename
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
