'use strict';
function sentence(x,audio=true){
 const [s,v,t]=x,word=`<span class="verb">${v}${third(s)?'<span class="suffix">s</span>':''}</span>`;
 return `<div class="sentence"><span><em>${s}</em> ${word} ${possess(s,t)}.</span> ${audio&&vocabulary.includes(phrase(x))?listen(phrase(x)):''}</div>`
}
const wordsBtn=()=>btn('words',task.words?'Hide words':'Show words');
const support=(first=false)=>btn('support','Speaking Help')+(task.support?`<div class="hint">${first?'My name is… · I like… · I play… · I read… · I listen to… · I help… · I visit… · I collect…':'He likes… · She likes… · He plays… · She plays… · He reads… · She reads… · He listens to… · She listens to…'}</div>`:'');
const tiles=(list,words=task.words,presents=false)=>`<div class="tiles">${list.map(k=>{
 const label=presents?giftNames[gifts.indexOf(k)]:objects[k];
 return btn('say:'+vocabulary.indexOf(label),pic(art(k),'thing',label)+(words?`<small>${label}</small>`:''),'object',label)
}).join('')}</div>`;
function table(interactive=true){
 let side=(label,a)=>`<section class="rule card"><h3>${label}</h3>${subjects.slice(a,a+4).map((s,i)=>row(btn('say:'+vocabulary.indexOf(s),s,'pronoun'),btn('say:'+vocabulary.indexOf(a?'likes':'like'),a?'like<span class="suffix">s</span>':'like','base'),interactive?btn('subject:'+(i+a),icon('play'),task.subject===(i+a)?'chosen circle':'circle','Example with '+s):'')).join('')}</section>`;
 return `<div class="pair rules">${side('No S',0)}${side('Magic S',4)}</div><p>He, she, it or one name? Add <strong class="suffixText">s</strong> to the verb.</p>`
}
function story(n,t){
 const symbol=['✦','✦','✦','♪','✦','♡'][n];
 return `<div class="story frame${n}">${pic('s'+n,'scene',t)}<i aria-hidden="true">${symbol}</i><i aria-hidden="true">${symbol}</i></div>`
}
function subjectGroup(i){
 let faces=[[0],[1],[0,2],[3,4,5],[0],[3],[],[1]][i];
 return `<div class="people">${i===6?pic('s8','avatar'):faces.map(avatar).join('')}</div>`
}
function laboratory(){
 if(idx===6)return cue(13)+table()+row(magic(),task.subject!=null?subjectGroup(task.subject)+sentence(itSentence(subjects[task.subject])):'')+row(navNext('Catch the S'));
 let x=lab[idx],shown=task.reveal||task.answer;
 return `<div class="lab pair"><div class="card"><h3>About me</h3>${story(idx,phrase(about(x)))}${sentence(about(x))}</div>
 <div class="card friend"><h3>About my friend</h3>${magic()}${shown?avatar(x[0]==='He'?0:1)+sentence(x):'<div class="mystery">?</div>'+cue(0)}
 ${row(shown?btn('reveal',icon('repeat')+'Replay animation'):btn('reveal','Reveal','primary'),shown?navNext(idx===5?'Grammar table':'Next example'):'' )}</div></div>`
}
function catchGame(){
 let x=bank[idx],[s,v,t,a]=x,right=parts(x)[1],options=[v,v+'s'];
 if(task.reverse)options.reverse();
 if(task.summary)return `<div class="center">${magic()}<h2>You caught the Magic S!</h2>${row(btn('retry','Play again'),navNext('Next adventure','go:gallery'))}</div>`;
 return `<div class="split">${pic(a<9?'s'+a:art(a),'scene')}<div class="stack">
 ${cue(1)}${magic()}${task.correct||task.answer?sentence(x):`<div class="sentence"><span><em>${s}</em> <span class="gap">___</span> ${t}.</span></div>`}
 ${row(...options.map(w=>`<div class="option">${btn('pick:'+w,w,'optionText '+(task.correct&&w===right?'good':task.wrong===w?'wrong':''),'',task.correct?'disabled':'')}${listen(w)}</div>`))}
 ${task.correct?row('<strong class="success">Great work!</strong>',navNext('Confirm &amp; Next','confirm')):task.wrong?`<strong class="retry">Try again! ${task.errors>=2?(third(s)?s+' + Magic S':s+' · No S'):''}</strong>`:''}
 <small>Grammar Player · ${name(active)} &nbsp; / &nbsp; Grammar Detective · ${name(1-active)}</small></div></div>`
}
function roomCards(a){
 return `<div class="rooms">${rooms.map((items,j)=>`<div class="room card">${btn(a+':'+j,pic('r'+j,'roomPic')+people[j],'portrait',people[j])}${tiles(items)}</div>`).join('')}</div>`
}
function opened(j){
 return `<div class="split">${pic('r'+j,'scene')}<div class="stack">${sub(people[j])}${listen(people[j])}${tiles(rooms[j])}${task.answer?rooms[j].map(k=>sentence(sayItem(actor(j),k))).join(''):''}</div></div>`
}
function gallery(){
 if(id==='gallery')return row(cue(2),wordsBtn(),navNext('Guess who!','finish'))+roomCards('room');
 return opened(idx)+row(goBtn('gallery','All rooms'),wordsBtn(),support(),navNext('Guess who!','go:q0'))
}
function guess(){
 let j=task.secret;
 if(task.done||task.answer&&j!=null)return opened(j)+row(btn('retry','Play again'),navNext(idx===3?'Grammar Telephone':'Next round'));
 if(j==null)return row(sub(name(1-active)+', close your eyes!'),listen(cues[17]),cue(16),wordsBtn())+roomCards('secret');
 if(!task.hidden)return opened(j)+row(btn('retry','Choose again'),btn('ready',"I'm ready!",'primary'));
 return row(cue(3),sub(name(1-active)+', guess who!'),listen(cues[4]),wordsBtn(),support(),task.wrong!=null?'<b class="retry">Try again!</b>':'')+roomCards('guess')
}
function telephone(){
 let [p,a,...items]=phone[task.card],reveal=task.answer||(task.done&&!task.hide);
 return row(...phone.map(([n],j)=>btn('card:'+j,n,task.card===j?'chosen':'')))+`<div class="pair tel">
 <section class="card"><h3>The Caller · ${name(active)}</h3>
 ${!task.air||reveal?avatar(a)+sub(p)+tiles(items)+row(wordsBtn(),!task.air?row(listen(cues[5]),navNext('Pass the message','air')):''):`<div class="mystery">?</div>${btn('air','Listen again')}`}</section>
 <section class="card"><h3>The Reporter · ${name(1-active)}</h3>${!task.air&&!reveal?cue(14)+pic('o23','headphones'):`<strong class="live">ON AIR</strong>${cue(15)}${items.map((k,j)=>`<div class="grading">${reveal?sentence(sayItem(actor(a),k)):sub('Sentence '+(j+1))}${btn('grade:'+j,task.graded?.[j]?icon('check')+'Correct':'Correct',task.graded?.[j]?'good':'')}</div>`).join('')}`}
 </section></div>`+row(btn('answer',reveal?'Hide answer':'Reveal answer'),btn('again','Try again'),task.checked?navNext(idx===3?'My Mini World':'Next round'):navNext('Finish round','phoneDone'))
}
function character(i,show=true,received=true){
 let w=world(i),gift=world(1-i).basket;
 return `<section class="doll"><div class="house">${avatar(w.a)}<strong>${who(i)}</strong>${show?tiles(interests(i),!!task.words):''}</div>
 ${received&&state.tasks['p'+(1-i)]?.done?tiles(gift,task.words,true):''}</section>`
}
function creator(){
 let i=idx%2,j=idx>>1,w=world(i),isBoy=boys.includes(w.a),set=isBoy?boys:girls;
 return row(...[0,1].map(n=>goBtn('w'+(j*2+n),avatar(world(n).a)+name(n)+"’s World",n===i?'chosen':'')))+
 `<div class="split create">${character(i,false,false)}<section class="stack">
 ${row(sub(groups[j]),j?'':listen(cues[6]))}${!j?field('w'+i,w.name,people[w.a])+row(btn('gender:0','Boy',isBoy?'chosen':''),btn('gender:1','Girl',!isBoy?'chosen':''))+row(...colors.map((c,k)=>btn('hair:'+k,avatar(set[k])+c,w.a===set[k]?'chosen':''))):
 `<div class="choices">${choices[j].map(k=>btn('item:'+k,pic(art(k),'thing')+objects[k]+icon('sound'),w.items[j-1]===k?'chosen':'')).join('')}</div>`}
 ${row(j?btn('previousGroup','Previous category'):'',navNext(j===5?'My character is ready!':'Continue'))}
 </section></div>`+tiles(w.items.filter(x=>x!=null),true)
}
const facts=(i,report)=>{let s=report?actor(world(i).a):'I';return [sub((report?(s==='He'?'His':'Her'):'My')+' name is '+who(i)+'.'),...interests(i).map(k=>sentence(sayItem(s,k),false))]};
function introduce(){
 return `<div class="split">${character(idx)}<div class="stack">${cue(7)}${sub(name(1-idx)+', listen and remember.')}${row(wordsBtn(),support(true))}${task.answer?facts(idx,false).join(''):''}${navNext('Memory challenge!')}</div></div>`
}
function memory(){
 let s=actor(world(idx).a),r=task.answer||(task.done&&!task.hide);
 return `<div class="split memory">${r?character(idx):`<div class="doors">${avatar(world(idx).a)}<b>${s}</b></div>`}
 <div class="stack">${cue(8)}${row(btn('memminus','−','round','Remove a star'),sub((task.points||0)+' / 6 '+star()),btn('memplus','+','round','Add a star'))}
 ${row(btn('hint','Grammar hint'),btn('fact','Reveal one fact'),btn('answer',r?'Hide character':'Reveal character'))}
 ${task.hint?row(s+' + ',magic()):''}${facts(idx,true).slice(0,r?6:task.facts||0).join('')}
 ${row(goBtn('i'+idx,'Review example'),navNext(task.done?(idx?'Find a Present':'Switch players'):'Finish round','memoryDone'))}</div></div>`
}
function presents(){
 let i=idx,w=world(i),count=w.basket.length;
 if(task.done)return `<div class="split delivered">${character(1-i)}<div class="stack">${sub('Presents for '+who(1-i)+'!')}${pic('o35','box','Wrapped presents')}${row(btn('retry','Choose again'),navNext(i?'My results':'Switch players'))}</div></div>`;
 return `<div class="shop"><div class="shelf">${gifts.map((k,n)=>btn('gift:'+k,pic(art(k),'thing')+giftNames[n],w.basket.includes(k)?'chosen':'')).join('')}</div>
 <aside class="stack">${avatar(world(1-i).a)}${sub('For '+who(1-i))}${cue(count===3?10:9)}${sub('Basket · '+count+' / 3')}
 ${row(...w.basket.map(k=>btn('gift:'+k,pic(art(k),'thing'),'object','Remove '+giftNames[gifts.indexOf(k)])))}
 ${btn('support','Speaking Help')}${task.support?'<div class="hint">A book. '+actor(world(1-i).a)+' reads books.</div>':''}
 ${count===3?navNext('Wrap &amp; deliver','wrap'):''}</aside></div>`
}
function finalScene(){
 return `<h2>Congratulations!</h2>${row(magic(),'<h3>You are Magic S Masters!</h3>',listen(cues[12]))}<div class="pair results">${[0,1].map(i=>`<div class="card">${score(i)}${character(i)}</div>`).join('')}</div>${row(btn('reset','Play again'),goBtn('map','Back to the map'),btn('print','Save my character · PDF','primary'))}`
}


