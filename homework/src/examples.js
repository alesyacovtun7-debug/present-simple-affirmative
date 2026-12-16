function example(){
 const m=level()
 const down='<div class="demoDown">'+icon('arrow')+'</div>'
 const tag=(text,extra='')=>`<span class="demoKey ${extra}">${text}</span>`
 const line=(s,step=0)=>`<div class="demoLine step${step}">${s}</div>`
 const result=s=>line('<div class="demoResult">'+s+'</div>',2)
 const blocks=(words,build=false)=>words.map((w,j)=>`<span class="tile" ${build?'style="animation-delay:'+(1.1+j*.42)+'s"':''}>${w}</span>`).join('')
 let art,caption,example
 switch(m){
 case 0:
 art=scene('w0','<div class="demoMonsters"><b>S Monster</b><b>No-S Monster</b></div><div class="demoSnack">Lily</div>')
 caption='Tap the card. Tap a monster.'
 example=line(tag('Lily')+icon('arrow')+'She')+down+line(tag('S Monster','picked'),1)+line('<span>Lily like<em>s</em> books.</span>',2)
 break
 case 4:
 art=scene('x0',photo('s1','Zoe'),'factory')
 caption='Tap the words in order.'
 example=line(blocks(['books','read','Zoe','reads']))+down+line('<div class="demoTray">'+blocks(['Zoe','reads','books'],true)+'.</div>')+line('One word is extra. '+tag('read'),3)
 break
 case 1:
 art=scene('w1',photo('s5'),'factory')
 caption='Tap one word.'
 example=line('We ___ tennis.')+line(tag('PLAY','picked')+tag('PLAYS'),1)+down+result('We <em>play</em> tennis.')
 break
 case 2:
 art=scene('w2',robot(5))
 caption='Change it or keep it.'
 example=line('I plays tennis.')+line(tag('EDIT THE SENTENCE','picked'),1)+result('I <em>play</em> tennis.')+'<hr>'+line('We like pizza.',3)+line(tag("IT\'S CORRECT!",'picked'),3)
 break
 case 3:
 art=scene('w3','<div class="subject">'+photo('x3','Amy')+'</div><div class="flash show"></div>','studio')
 caption='Take a photo. Write one sentence.'
 example=line('I help my mum.')+line(tag(icon('camera')+' Take a photo','picked'),1)+result('<em>She</em> helps <em>her</em> mum.')+line('<small>or</small>',2)+line('<div class="demoResult"><em>Amy</em> helps <em>her</em> mum.</div>',3)
 break
 case 5:
 art=scene('w4',photo('s11','Zoe'),'factory demoFile')
 caption='One picture. One sentence.'
 example=line('Zoe + Grandma')+down+result('Zoe visits her grandma.')+line('<small>or</small>',2)+line('<div class="demoResult">She visits her grandma.</div>',3)
 break
 }
 return header(missions[m],m)+`<section class="level m${m}"><div class="playarea demo"><div class="art">${art}</div>
 <div class="controls"><div class="demoTitle">Example</div><h2>${caption}</h2>
 <div class="demoSteps">${example}</div>
 <div class="demoActions">${btn('replay','Replay','soft')}${btn('begin',(state.examples.includes(m)?'Back to task':'Your turn')+' '+icon('arrow'),'primary')}</div>
 </div></div></section>`
}
