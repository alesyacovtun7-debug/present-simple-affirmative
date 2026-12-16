const missions=['Feed the Monsters','Catch the Magic S','Repair the Robot','Magic Camera','Sentence Puzzle','Secret Character']
const places=['Monster Valley','Magic S Factory','Robot Workshop','Photo Studio','Puzzle Factory','Secret Character House']
// Stable activity IDs keep the question banks independent of the route.
const sizes=[10,10,8,6,6,5], starts=[]
const newRoute=[0,4,1,2,3,5],oldRoute=[0,1,2,3,4,5]
let route
const numberOf=m=>route.indexOf(m)+1
function setRoute(session){
 if(session){
 session.examples??=[]
 if(!session.order)session.order=session.answers.length>10||session.draft?.choice&&session.answers.length===10?'original':'puzzle-first'
 }
 route=session?.order==='original'?oldRoute:newRoute
 let start=0
 for(const m of route){starts[m]=start;start+=sizes[m]}
}
const instructions=[
 'Drag the card to a monster, or tap the card and then the monster.',
 'Choose a word to complete the sentence.',
 'Read the sentence. Change it if you need to.',
 'Read. Take a photo. Write about the child.',
 'Tap or drag the words into place. Tap a word to put it back.',
 'Open the folder to meet your secret character.'
]
const groups=['I','She','Tom','They','My mum','We','He','Emma','You','My friends']
const cats=['S Monster','No-S Monster']
const factory=[
 ['I','like','chocolate'],['Emma','reads','books'],['He','plays','football'],['We','like','music'],['She','draws','pictures'],['They','play','tennis'],['My dad','likes','pizza'],['You','read','books'],['Tom','listens','to music'],['My friends','like','robots']
]
const repair=[
 ['He like chocolate.','He likes chocolate.'],['I plays football.','I play football.'],['She read books.','She reads books.'],['They likes sweets.','They like sweets.'],['Tom listen to music.','Tom listens to music.'],['We draw pictures.','We draw pictures.'],['Emma visit her grandma.','Emma visits her grandma.'],['He likes cakes.','He likes cakes.']
]
const studio=[
 ['Ben','I like chocolate.','He likes chocolate.','s0'],
 ['Mia','I play tennis.','She plays tennis.','p3'],
 ['Sam','I help my mum.','He helps his mum.','s10'],
 ['Lucy','I visit my grandma.','She visits her grandma.','s11'],
 ['Max','I read books.','He reads books.','s7'],
 ['Mia','I listen to music.','She listens to music.','p4']
]
const puzzle=[
 ['Emma likes chocolate','x1'],['He plays football','s2'],['She helps her mum','x3'],
 ['Tom listens to music','s8','listen'],['He visits his grandma','x2','visit'],['Lily draws pictures','s4','draw']
]
const profiles={
 Mia:['She likes chocolate.','She reads books.','She plays tennis.','She listens to music.','She helps her mum.'],
 Alex:['He likes pizza.','He plays football.','He draws pictures.','He listens to music.','He visits his grandma.']
}
const shuffle=list=>{
 const a=[...list]
 for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 return a
}
function attempt(name){
 return {name,order:'puzzle-first',examples:[],profile:Math.random()<.5?'Mia':'Alex',groups:shuffle(groups),
 options:factory.map(([,v])=>{let base=v.replace(/s$/,'');return shuffle([base,base+'s'])}),
 banks:puzzle.map(([phrase,,extra])=>{
 let words=phrase.split(' ');if(extra)words.push(extra)
 let bank=shuffle(words)
 if(bank.slice(0,phrase.split(' ').length).join(' ')===phrase)bank.reverse()
 return bank
 }),answers:[],draft:{},status:'task',ms:0}
}
function task(m,i){
 if(m===0){
 const card=state.groups[i],one=['She','Tom','My mum','He','Emma'].includes(card)
 return {prompt:card,key:cats[one?0:1]}
 }
 if(m===1){
 const [a,v,b]=factory[i]
 return {prompt:a+' ___ '+b+'.',key:a+' '+v+' '+b+'.',pic:'s'+i}
 }
 if(m===2)return {prompt:repair[i][0],key:repair[i][1]}
 if(m===3){
 const [name,prompt,key,pic]=studio[i]
 return {name,prompt,key,pic}
 }
 if(m===4)return {prompt:state.banks[i].join(' / ')+(i>=3?' · One word is extra.':''),key:puzzle[i][0]+'.',pic:puzzle[i][1]}
 const name=state.profile
 return {name,prompt:'Write about '+name+' · Picture '+(i+1),key:profiles[name][i],pic:'p'+((name==='Mia'?1:7)+i)}
}
const tips={
 'Missing -s':'Add -s to the verb after he, she, it or one person’s name.',
 'Extra -s':'Use the base verb after I, you, we, they or a plural subject.',
 'Subject groups':'Choose the group that matches the subject.',
 'Possessive adjectives':'Use his for a boy and her for a girl.',
 'Word order':'Start with the subject, then put the verb before the object.',
 'Missing words':'Check that all the words are there.',
 'Spelling':'Check the letters in each word.',
 'Other':'Compare your sentence with the example.'
}
const normal=s=>s.toLowerCase().trim().replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ')
const alternatives={
 'likes chocolate':['likes chocolates','likes a chocolate bar','likes chocolate bars','likes eating chocolate','likes to eat chocolate'],
 'likes pizza':['likes pizzas','likes eating pizza','likes to eat pizza','likes cheese pizza','likes pepperoni pizza'],
 'reads books':['reads a book','reads her book','reads her books','reads the book','reads storybooks','reads a storybook'],
 'plays football':['plays soccer','plays football with a ball'],
 'plays tennis':['plays tennis with a racket','plays tennis on a court','plays tennis with a racquet'],
 'draws pictures':['draws','draws a picture','draws a rocket','draws rockets','draws a picture of a rocket'],
 'listens to music':['listens to the music','listens to songs','listens to music with headphones','listens to music on headphones','listens to music in headphones'],
 'helps her mum':['helps her mother','helps her mom','helps her mummy','helps her mum in the kitchen','helps her mother in the kitchen','helps her mom in the kitchen','helps her mum cook','helps her mum to cook'],
 'visits his grandma':['visits his grandmother','visits his granny','visits his gran','visits his grandma with flowers']
}
// In the final picture task a family name can stand alone, e.g. "visits Grandma".
for(const [phrase,owner] of [['helps her mum','her'],['visits his grandma','his']]){
 const forms=alternatives[phrase]
 forms.push(...[phrase,...forms].map(s=>s.replace(' '+owner+' ',' ')))
}
const artForms=alternatives['draws pictures']
artForms.push(...['draws pictures',...artForms].map(s=>s.replace(/^draws/,'paints')))
const verbList='like play read listen help visit draw write enjoy love eat paint cook give wear'.split(' ')
const pronouns=['i','you','we','they','he','she','it']
const poss=['my','your','his','her','its','our','their']
function spelling(a,b){
 if(!a||!b||a===b||Math.min(a.length,b.length)<3||Math.abs(a.length-b.length)>1)return false
 if(a.length<b.length)return spelling(b,a)
 let j=0;while(a[j]===b[j])j++
 if(a.length>b.length)return a.slice(j+1)===b.slice(j)
 return a.slice(j+1)===b.slice(j+1)||(a[j]===b[j+1]&&a[j+1]===b[j]&&a.slice(j+2)===b.slice(j+2))
}
function assess(m,q,raw){
 const wrong=(...errors)=>({errors,ok:false}),pass={ok:true,errors:[]}
 if(m===0)return raw===q.key?pass:wrong('Subject groups')
 if(m===1)return raw===q.key?pass:wrong(factory.find(([a])=>q.prompt.startsWith(a+' '))[1].endsWith('s')?'Missing -s':'Extra -s')
 const got=normal(raw).split(' '),goal=normal(q.key).split(' ')
 if(q.name&&got[0]===normal(q.name))got[0]=goal[0]
 const sentence=got.join(' '),phrase=goal.slice(1).join(' ')
 if(sentence===goal.join(' '))return pass
 if(m===5&&got[0]===goal[0]){
 const action=got.slice(1).join(' ')
 if(alternatives[phrase]?.includes(action))return pass
 if(phrase==='listens to music'&&['on','with','through'].some(p=>action==='listens to music '+p+(goal[0]==='he'?' his':' her')+' headphones'))return pass
 }
 // Diagnose the verb independently of optional family determiners and synonyms.
 if(m===5&&phrase==='draws pictures'&&/^paints?$/.test(got[1]))goal[1]='paints'
 if(m===5&&['helps her mum','visits his grandma'].includes(phrase)&&!got.some(w=>poss.includes(w))&&
 /^(mum|mom|mother|mummy|grandma|grandmother|granny|gran)$/.test(got[2]))goal.splice(2,1)
 const issues=new Set(),add=x=>issues.add(x)
 const base=goal[1].replace(/s$/,''),work=[...got]
 const index=work.findIndex(w=>w===base||w===base+'s')
 const subject=pronouns.includes(got[0])?got[0]:goal[0]
 const singular=!['i','we','they','you'].includes(subject)
 if(index>=0){
 if(work[index]!==base+(singular?'s':''))add(singular?'Missing -s':'Extra -s')
 work[index]=goal[1]
 }
 if(pronouns.includes(got[0])&&got[0]!==goal[0]&&!goal.includes(got[0])){
 add('Other');work[0]=goal[0]
 }
 const owner=goal.find(w=>poss.includes(w))
 if(owner){
 const j=work.findIndex(w=>poss.includes(w))
 if(j>=0&&work[j]!==owner){add('Possessive adjectives');work[j]=owner}
 }
 const ordered=arr=>[...arr].sort().join(' ')
 if(work.join(' ')!==goal.join(' ')&&ordered(work)===ordered(goal))add('Word order')
 else {
 const remaining=[...work],missing=[]
 for(const word of goal){
 const j=remaining.indexOf(word)
 if(j<0)missing.push(word)
 else remaining.splice(j,1)
 }
 if(m===5&&['she reads book','he draws picture'].includes(sentence))add('Missing words')
 for(const word of [...missing]){
 if(issues.has('Missing words'))break
 const j=remaining.findIndex(w=>spelling(w,word))
 if(j>=0){add('Spelling');remaining.splice(j,1);missing.splice(missing.indexOf(word),1)}
 }
 if(missing.length&&!remaining.length)add('Missing words')
 if(missing.includes('to')&&work.includes('music')&&index>=0)add('Missing words')
 if(owner&&missing.includes(owner)&&work.includes(goal.at(-1))&&!remaining.length)add('Possessive adjectives')
 if(m===5&&!issues.size){
 const v=got[1]||''
 if(verbList.includes(v)&&singular)add('Missing -s')
 else if(!singular&&verbList.some(b=>v===b+'s'))add('Extra -s')
 else if(got[0]===goal[0]&&got.length>=2&&got.every(w=>/^[a-z][a-z'-]*$/.test(w))&&
 !got.some((w,j)=>j>0&&w===got[j-1])&&!pronouns.includes(v)&&!['is','are','am'].includes(v)&&
 !(got.length>2&&verbList.includes(got.at(-1).replace(/s$/,''))&&index===got.length-1))return {review:true,ok:false,errors:[]}
 }
 }
 return issues.size?wrong(...issues):wrong('Other')
}
