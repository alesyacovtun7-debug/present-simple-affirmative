'use strict';
function role(){
 if(kind==='c')return order.indexOf(idx)%2;
 if(kind==='q'||kind==='t'||kind==='w'||kind==='i'||kind==='p')return idx%2;
 return kind==='m'?1-idx:0
}
function init(){
 id=state.page;kind=id[0];idx=Number(id.slice(1));level=routes.findIndex(a=>a.includes(id));
 if(id==='home'||id==='map'||id==='end'||id==='setup')kind='';
 task=state.tasks[id]??={player:role()};
 active=task.player;
 if(kind==='c')task.reverse??=Math.random()>.5;
 if(kind==='t')task.card??=idx;
}
function heading(){
 let texts={l:idx===6?'Who needs the Magic S?':'Meet the Magic S',c:levels[1],g:'Explore the characters',q:'Guess who!',t:levels[3],w:'Create your character',i:'Introduce yourself',m:'Memory Challenge',p:'The Little Gift Shop'};
 let group=kind==='c'?routes[1]:routes[level].filter(k=>k[0]===kind&&k!=='gallery');
 let step=id==='gallery'?'Six rooms':(kind==='c'?'Card '+(idx+1)+' · '+(order.indexOf(idx)<12?'Round '+(order.indexOf(idx)+1)+' / 12':'Extra practice'):kind==='w'?groups[idx>>1]+' · '+((idx>>1)+1)+' / 6':['i','m','p'].includes(kind)?'Player '+(idx+1):(kind==='q'||kind==='t'?'Round ':'')+(group.indexOf(id)+1)+' / '+group.length);
 return `<div class="heading"><span>Level ${level+1} · ${levels[level]}</span><h2>${texts[kind]}</h2><span>${step}</span></div>`
}
const screens={l:laboratory,c:catchGame,g:gallery,q:guess,t:telephone,w:creator,i:introduce,m:memory,p:presents};
function render(top=false){
 init();let page=id==='home'?home():id==='map'?mapView():`<main class="sheet ${kind||id}">${level>=0?heading()+screens[kind]():id==='setup'?setup():finalScene()}</main>`;
 document.body.className=(level>=0?'inside':id)+'Page'+(overlay?' modalOpen':'');
 root.innerHTML=header()+`<div class="page" ${overlay?'inert':''}>${page}${level>=0?footer():''}</div>`+(overlay?modal():'');
 if(top)scrollTo(0,0);
 if(overlay){
 $('.popup .round')?.focus({preventScroll:true});
 if(overlay==='tasks'){
 let l=$('.levels'),c=$('.levels .current'),r=$('.list'),a=$('.list .current');
 l.scrollLeft=c.offsetLeft-l.offsetLeft-10;
 if(a)r.scrollTop=a.offsetTop-r.offsetTop-r.clientHeight/2
 }
 }
 save()
}
function go(k){
 stop();overlay='';$('#notice').textContent='';
 if(id==='setup'||k==='map'||k==='end'||routes.some(r=>r.includes(k)))state.started=true;
 if(state.tasks[k]?.summary)state.tasks[k].summary=false;state.page=k;render(true);
 let n=normal[normal.indexOf(k)+1];if(n?.startsWith('l')&&n!=='l6')new Image().src=imageURL('s'+n.slice(1));
 if(n?.startsWith('c')){let a=bank[+n.slice(1)][3];new Image().src=imageURL(a<9?'s'+a:art(a))}
}
function adjacent(d=1){
 if(id==='map')return d<0?'setup':'l0';
 if(kind==='c'&&order.indexOf(idx)>=12)return routes[1][order.indexOf(idx)+d]||'gallery';
 if(kind==='g'&&id!=='gallery')return routes[2][routes[2].indexOf(id)+d]||'gallery';
 return normal[normal.indexOf(id)+d]||'map'
}
function give(tag,i=active){
 let code=id+':'+tag;
 if(Object.hasOwn(state.awards,code))return;
 state.awards[code]=i;state.stars[i]++;fx([880,1175,1568])
}
function togglePoint(tag,i){
 let code=id+':'+tag,owner=state.awards[code];
 if(owner!=null){state.stars[owner]=Math.max(0,state.stars[owner]-1);delete state.awards[code]}
 else give(tag,i)
}
function chooseCard(n){
 let route=kind==='t'?id:'t0',t=state.tasks[route]??={player:0,card:0};
 t.saved??={};let {saved,...rest}=t;saved[t.card]=rest;
 state.tasks[route]={player:t.player,...saved[n],card:n,saved};go(route)
}
function newAttempt(){
 let {player,card,saved,reverse,points,graded}=task;
 state.tasks[id]={player,card,saved,reverse,points,graded};go(id)
}
root.addEventListener('input',e=>{
 let f=e.target.dataset.field;if(!f)return;
 if(f[0]==='n')state.names[+f[1]]=e.target.value;
 else {world(+f[1]).name=e.target.value;$('.house strong').textContent=e.target.value.trim()||people[world(+f[1]).a]}
 save()
});
root.addEventListener('click',e=>{
 let b=e.target.closest('button');
 if(!b){if(e.target.classList.contains('shade')){overlay='';render()}return}
 let [a,v,z]=b.dataset.act.split(':'),n=+v,was=overlay,w=world(idx%2),j=idx>>1;
 if(a==='say'){speak(n);return}
 if(kind==='m'&&was==='tools'&&(a==='plus'||a==='minus'))a=a==='plus'?'memplus':'memminus';
 if(a==='full'){
 let p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
 p?.catch(()=>notice('Use F11 for fullscreen.'));return
 }
 if(a==='mute'){stop();state.mute=!state.mute;music();render();return}
 stop();overlay='';
 if(['go','tasks','panel','help','tools','close','face','hair','gender'].includes(a))fx([650],.014);
 switch(a){
 case 'go':return go(v);
 case 'close':break;
 case 'tasks':if(was!=='tasks'){panel=Math.max(level,0);overlay='tasks'}break;
 case 'panel':panel=n;overlay='tasks';break;
 case 'reset':case 'tools':case 'help':overlay=a;break;
 case 'clear':state=fresh();music();return go('setup');
 case 'music':state.music=!state.music;music();overlay='tools';break;
 case 'player':case 'switch':task.player=a==='player'?n:1-active;overlay=was;break;
 case 'plus':case 'minus':state.stars[active]=Math.max(0,state.stars[active]+(a==='plus'?1:-1));if(a==='plus')fx();overlay=was;break;
 case 'face':state.faces[n]=+z;break;
 case 'prev':return go(adjacent(-1));
 case 'next':return go(adjacent());
 case 'finish':
 if(kind==='w'&&j&&!w.items[j-1]&&w.items[j-1]!==0)w.items[j-1]=defaults[idx%2][j-1];
 task.done=true;return go(adjacent());
 case 'retry':return newAttempt();
 case 'words':case 'answer':case 'support':case 'hint':
 if(a==='answer'&&kind==='q'&&task.secret==null){notice('Choose a character first.');break}
 if(a==='answer'&&task.done&&['t','m'].includes(kind)){task.hide=!task.hide;task.answer=false;break}
 task[a]=!task[a];break;
 case 'repeat':case 'reveal':
 if(kind==='l'&&idx!==6)task.reveal=true;
 render();if(kind==='p'&&task.done)wrapFX();else if($('.magic'))animateS();else $('.sheet img')?.animate([{opacity:.35},{opacity:1}],400);return;
 case 'subject':task.subject=n;render();animateS(false);speak(vocabulary.indexOf(phrase(itSentence(subjects[n]))));return;
 case 'pick':
 if(task.correct)return;
 if(v===parts(bank[idx])[1]){task.correct=true;task.wrong='';give('correct');render();animateS();return}
 task.wrong=v;task.errors=(task.errors||0)+1;break;
 case 'confirm':task.done=true;if(order.indexOf(idx)===11){task.summary=true;fx();break}return go(adjacent());
 case 'room':return go('g'+n);
 case 'secret':task.secret=n;task.wrong=null;break;
 case 'ready':task.hidden=true;task.answer=false;break;
 case 'guess':if(n===task.secret){task.done=true;give('guess',1-active);notice('Great guess!')}else task.wrong=n;break;
 case 'card':return chooseCard(n);
 case 'air':task.air=!task.air;task.answer=false;task.hide=true;break;
 case 'phoneDone':task.checked=true;task.answer=true;task.done=true;task.hide=false;fx();break;
 case 'again':task.checked=false;task.air=true;task.answer=false;task.hide=true;break;
 case 'grade':task.graded??={};task.graded[n]=!task.graded[n];togglePoint('card'+task.card+'-'+n,1-active);break;
 case 'gender':w.a=(n?girls:boys)[(boys.includes(w.a)?boys:girls).indexOf(w.a)];break;
 case 'hair':w.a=(boys.includes(w.a)?boys:girls)[n];break;
 case 'previousGroup':return go('w'+(idx-2));
 case 'item':w.items[j-1]=n;render();speak(vocabulary.indexOf(objects[n]));fly($('.choices .chosen img'),$('.create ~ .tiles img[alt="'+objects[n]+'"]'));return;
 case 'fact':task.facts=Math.min(6,(task.facts||0)+1);break;
 case 'memplus':case 'memminus':{
 overlay=was;let count=task.points||0,d=a==='memplus'?1:-1;
 if(count+d>=0&&count+d<=6){task.points=count+d;togglePoint('fact'+Math.max(count,count+d),active)}
 break}
 case 'memoryDone':if(task.done)return go(adjacent());task.done=true;task.hide=false;task.answer=true;fx();break;
 case 'gift':{
 let k=w.basket.indexOf(n);if(k!==-1)w.basket.splice(k,1);
 else if(w.basket.length<3)w.basket.push(n);else{notice('Remove a present first.');return}
 render();speak(vocabulary.indexOf(giftNames[gifts.indexOf(n)]));if(k===-1)fly($('[data-act="gift:'+n+'"] img'),$('aside .object:last-child img'));return}
 case 'wrap':if(w.basket.length!==3)return;task.done=true;render(true);wrapFX();return;
 case 'print':window.print();return;
 default:return
 }
 render()
});
function wrapFX(){
 fx([392,523,659,784,1047]);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let gift=$('.box'),dest=$('.delivered .house');
 if(!gift||!dest)return;
 let holder=document.createElement('div');holder.className='parcel';
 holder.innerHTML='<div class="parcels">'+world(idx).basket.map(k=>pic(art(k),'thing')).join('')+'</div><div class="carton"><div class="lid"></div></div>';
 document.body.append(holder);
 const mid=holder.getBoundingClientRect(),to=dest.getBoundingClientRect();
 const dx=to.left+to.width/2-mid.left-mid.width/2,dy=to.top+to.height/2-mid.top-mid.height/2;
 let trip=holder.animate([{transform:'scale(.7)',opacity:0},{offset:.12,transform:'scale(1)',opacity:1},{offset:.53,transform:'scale(1)'},{offset:.74,transform:`translate(${dx}px,${dy}px) scale(.8)`},{offset:.92,opacity:1,transform:`translate(${dx}px,${dy}px) scale(.85)`},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.75)`}],{duration:2800,easing:'ease-in-out'});
 trip.onfinish=()=>holder.remove();
 gift.animate([{opacity:0},{offset:.85,opacity:0},{opacity:1}],2800);
 $('.delivered .doll > .tiles')?.animate([{opacity:0},{offset:.8,opacity:0},{opacity:1}],2800)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay){overlay='';render()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();document.documentElement.classList.toggle('paused',document.hidden)});
init();render();music();


