'use strict';
const key='guru.magic-s.1',root=document.getElementById('game'),$=s=>document.querySelector(s);
const seq=(p,n)=>Array.from({length:n},(_,i)=>p+i);
const routes=[seq('l',7),order.map(i=>'c'+i),['gallery',...seq('g',6),...seq('q',4)],seq('t',4),[...seq('w',12),'i0','m0','i1','m1','p0','p1']];
const normal=[...routes[0],...routes[1].slice(0,12),'gallery',...seq('q',4),...routes[3],...routes[4],'end'];
const fresh=()=>({page:'home',names:['',''],faces:[0,1],stars:[0,0],world:[{a:0,name:'',items:[],basket:[]},{a:1,name:'',items:[],basket:[]}],tasks:{},awards:{},mute:false,music:false,started:false});
let state=fresh(),overlay='',panel=0,active,task,id,idx,level,kind,focusCard=-1,noticeTimer;
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{notice('Progress is saved for this tab only.')}}
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const name=i=>esc(state.names[i].trim()||'Player '+(i+1));
const world=i=>state.world[i],who=i=>esc(world(i).name.trim()||people[world(i).a]);
const defaults=[[3,6,14,36,26],[0,7,18,37,27]];
const interests=i=>defaults[i].map((x,j)=>world(i).items[j]??x);
function notice(t){clearTimeout(noticeTimer);$('#notice').textContent=t;noticeTimer=setTimeout(()=>$('#notice').textContent='',2400)}
const icons={
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17',
 play:'M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z',
 star:'M12 2l3.2 6.4 7 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7-1z',
 help:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
 tool:'M3 6h5m5 0h8M3 18h10m5 0h3 M8 3h5v6H8z M13 15h5v6h-5z',
 repeat:'M4 11a8 8 0 1 1 1 6M4 4v7h7',check:'M4 12l5 5L20 6',
 music:'M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
const icon=k=>`<svg class="icon ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(a,t,c='',label='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${label?'title="'+esc(label)+'" aria-label="'+esc(label)+'"':''} ${extra}>${t}</button>`;
const goBtn=(k,t,c='')=>btn('go:'+k,t,c);
const imageURL=k=>'assets/images/'+k+'.webp';
const pic=(k,c='',alt='')=>`<img class="${c}" src="${imageURL(k)}" alt="${esc(alt)}" draggable="false">`;
const avatar=a=>`<span class="avatar">${pic('r'+a)}</span>`;
const art=i=>i<36?'o'+i:i<=41?'s'+[2,3,6,4,5,7][i-36]:['o18','r5','o4','o0','s4','s5'][i-42];
const listen=(text,label='')=>btn('say:'+vocabulary.indexOf(text),icon('sound')+label,'listen','Listen · '+text);
const cue=n=>`<div class="cue">${cues[n]} ${listen(cues[n])}</div>`;
const star=()=>icon('star');
const magic=()=>'<b class="magic" aria-hidden="true">S</b>';
const navNext=(t,a='finish')=>btn(a,t+icon('next'),'primary');
const field=(p,v,placeholder)=>`<input maxlength="18" data-field="${p}" aria-label="${placeholder}" value="${esc(v)}" placeholder="${placeholder}" autocomplete="off">`;
const mark=k=>state.tasks[k]?.done?'✓ ':state.tasks[k]?'• ':'';
const status=k=>k===id?'current':state.tasks[k]?.done?'done':'';
const sub=(t)=>`<h3>${t}</h3>`;
const row=(...a)=>`<div class="row">${a.join('')}</div>`;
const score=i=>btn('player:'+i,avatar(state.faces[i])+`<span>${name(i)}</span>${star()}${state.stars[i]}`,'score '+(active===i?'on':''),'Select '+(state.names[i]||'Player '+(i+1)));
const switcher=()=>score(0)+score(1);
function header(){
 const bare=['home','setup'].includes(id);
 return `<header>${btn('go:home',pic('guru','brand','GURU'),'logo','Home')}
 ${bare?'':`<div class="scores">${switcher()}</div>`}
 <nav>${btn('tasks',icon('grid')+'All tasks','tasks')}
 ${bare?'':btn('go:map',icon('map'),'round','Back to map')}
 ${btn('mute',icon(state.mute?'mute':'sound'),'round',state.mute?'Enable sound':'Mute audio')}
 ${btn('full',icon('full'),'round','Fullscreen')}
 ${bare?'':btn('tools',icon('tool'),'round','Teacher Mode')}</nav></header>`
}
function home(){
 return `<main class="home"><div class="title"><h1>THE MAGIC <span>S</span></h1><h2>Welcome to My Mini World!</h2></div>
 <div class="launch">${goBtn(state.started?'map':'setup',icon('play')+(state.started?'Continue':"Let's play!"),'big') }${state.started?btn('reset','New game','small'):''}</div></main>`
}
function setup(){
 return `<h2>Meet the players</h2><p>Choose your names and avatars.</p>
 <div class="pair">${[0,1].map(i=>`<div class="player card">${avatar(state.faces[i])}${field('n'+i,state.names[i],'Player '+(i+1))}
 <div class="faces">${people.map((p,j)=>btn('face:'+i+':'+j,avatar(j),state.faces[i]===j?'chosen':'',p)).join('')}</div></div>`).join('')}</div>
 ${row(goBtn('home','Back'),navNext('Explore the town','go:map'))}`
}
function mapView(){
 return `<main class="map"><h2>Choose an adventure</h2><div class="locations">${levels.map((t,i)=>{
 let keys=normal.filter(k=>routes[i].includes(k)),n=keys.filter(k=>state.tasks[k]?.done).length;
 return btn('go:'+routes[i][0],`<b>${i+1}</b><span>${t}<small>${n} / ${keys.length} complete</small></span>`,'pin pin'+i)
 }).join('')}</div>${row(goBtn('setup','Edit players'),goBtn('end','My results '+star()))}</main>`
}
function taskMenu(){
 let link=(k,t)=>goBtn(k,mark(k)+t,status(k));
 let links=[
 ()=>lab.map((x,i)=>link('l'+i,(i+1)+' · '+x[2])).join('')+link('l6','Who needs the Magic S?'),
 ()=>bank.map(([s,v,t],i)=>link('c'+i,(i+1)+' · '+s+' ___ '+t)).join(''),
 ()=>link('gallery','Explore the characters')+rooms.map((_,i)=>link('g'+i,people[i])).join('')+sub('Guess who!')+seq('q',4).map((k,i)=>link(k,'Round '+(i+1))).join(''),
 ()=>seq('t',4).map((k,i)=>link(k,'Round '+(i+1))).join('')+sub('Choose a card for round '+(kind==='t'?idx+1:1))+phone.map((x,j)=>btn('card:'+j,'Card '+(j+1)+' · '+x[0])).join(''),
 ()=>[0,1].map(i=>sub('Player '+(i+1)+' · Create your character')+groups.map((g,j)=>link('w'+(2*j+i),g)).join('')+link('i'+i,'Introduce yourself')+link('m'+i,'Memory Challenge')+link('p'+i,'Find a Present')).join('')
 ];
 return `<div class="directory"><div class="levels">${levels.map((l,i)=>btn('panel:'+i,`<b>${i+1}</b>${l}`,panel===i?'current':'')).join('')}</div><div class="list">${links[panel]()}</div></div>
 ${row(goBtn('map',icon('map')+'Back to map'),goBtn('end','My results'),btn('reset','New game'))}`
}
function teacher(){
 let actions=[btn('prev','Back'),btn('next','Next'),btn('switch','Switch players'),btn('plus','Add star'),btn('minus','Remove star'),btn('help','Grammar Help'),btn('music','Music '+(state.music?'off':'on')),goBtn('setup','Edit players'),btn('reset','New game')];
 if(level>=0){
 if(['g','q','t','i'].includes(kind)||kind==='m'&&task.answer||kind==='p'&&task.done)actions.push(btn('words',task.words?'Hide words':'Show words'));
 if(kind==='l'&&idx!==6&&!task.reveal||kind==='c'&&!task.correct||kind==='g'&&id!=='gallery'||kind==='q'&&!task.done&&task.secret!=null||['i','t','m'].includes(kind))actions.push(btn('answer',task.answer||task.done&&['t','m'].includes(kind)&&!task.hide?'Hide answer':'Show answer'));
 if(kind==='l'||kind==='c'&&task.correct||kind==='p'&&task.done)actions.push(btn('repeat','Repeat animation'));
 actions.push(btn('retry','Repeat task'));
 }
 return row(switcher())+`<div class="list">${actions.join('')}</div>`
}
function modal(){
 let labels={tasks:'All tasks',tools:'Teacher Mode',help:'Grammar Help',reset:'Start a new game?'};
 let inner=overlay==='tasks'?taskMenu():overlay==='tools'?teacher():overlay==='help'?table(false):`<p>This clears both players’ progress and stars.</p>${row(btn('close','Cancel'),btn('clear','New game','primary'))}`;
 return `<div class="shade"><section role="dialog" aria-modal="true" aria-label="${labels[overlay]}" class="popup ${overlay}"><div class="pophead"><h2>${labels[overlay]}</h2>${btn('close',icon('close'),'round','Close')}</div>${inner}</section></div>`
}
function footer(){
 return `<footer>${btn('prev',icon('back')+'Back') }${btn('help',icon('help')+'Grammar Help')}
 ${btn('tools',icon('tool')+'Teacher Mode','desktop')}${btn('next','Next'+icon('next'))}</footer>`
}
const voice=new Audio();let audioContext,musicTimer,note=0,playing=[],lastVoice;
function stopEffects(){for(let x of playing)try{x.stop()}catch{}playing=[]}
function stop(){voice.pause();stopEffects();document.querySelectorAll('.flight,.spark,.parcel').forEach(x=>x.remove());document.querySelectorAll('.landing').forEach(x=>x.classList.remove('landing'))}
function speak(k){
 if(state.mute){notice('Sound is off');return}
 if(k<0||!voices[k])return;
 voice.pause();stopEffects();lastVoice=k;voice.src='assets/audio/'+voices[k];voice.play().catch(e=>{if(e.name!=='AbortError')notice(vocabulary[k])})
}
function fx(tones=[740,988,1318],vol=.055){
 if(state.mute||!window.AudioContext||document.hidden)return;
 audioContext??=new AudioContext();let c=audioContext;
 if(c.state==='suspended')c.resume();
 tones.forEach((f,i)=>{let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.1;
 o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.4);
 o.connect(g).connect(c.destination);o.start(t);o.stop(t+.42);playing.push(o);o.onended=()=>playing=playing.filter(q=>q!==o)})
}
function music(){clearInterval(musicTimer);if(state.music&&!state.mute)musicTimer=setInterval(()=>{if(voice.paused&&!overlay)fx([[392,494,587,659,587,494,440,330][note++%8]],.012)},700)}
function fly(from,to,letter=false){
 if(!from||!to||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/2;
 let el=to.cloneNode(true);el.classList.add('flight');el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',fontSize:getComputedStyle(to).fontSize,lineHeight:getComputedStyle(to).lineHeight});
 document.body.append(el);to.classList.add('landing');
 let anim=el.animate([{transform:`translate(${x}px,${y}px) scale(${letter?2:1}) rotate(-24deg)`},{transform:`translate(${x*.45}px,${y*.5-55}px) scale(1.45) rotate(12deg)`},{transform:'none'}],{duration:730,easing:'cubic-bezier(.3,.15,.25,1)'});
 anim.onfinish=()=>{el.remove();to.classList.remove('landing');if(!letter||!to.isConnected)return;
 for(let j=0;j<9;j++){let s=document.createElement('i');s.className='spark';s.style.cssText=`top:${b.top+10}px;left:${b.left+8}px`;document.body.append(s);
 s.animate([{transform:'none'},{transform:`translate(${52*Math.cos(7*j)}px,${52*Math.sin(7*j)}px)`,opacity:0}],450).onfinish=()=>s.remove()}
 }
}
function animateS(sound=true){if(sound)fx();if($('.sentence .suffix'))fly($('.magic'),$('.sentence .suffix'),true);else if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.magic')?.animate([{rotate:'0deg'},{rotate:'-24deg'},{rotate:'22deg'},{rotate:'0deg'}],600)}

