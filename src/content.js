const levels=['The Magic S Lab','Catch the S','Character Gallery','Grammar Telephone','My Mini World'];
const people=['Oliver','Emma','Jack','Sophie','Max','Lily','Ava','Alex'];
const boys=[0,2,4,7],girls=[6,5,3,1];
const colors=['Brown','Black','Blond','Red'];
const objects=['Art','PE','English','Science','Music','Maths','pizza','chocolate','cakes','bananas','ice cream','burgers','sweets','apples','robots','dolls','toy cars','toy trains','teddy bears','toy dinosaurs','building blocks','balls','books','headphones','computer games','stickers','football','tennis','basketball','volleyball','badminton','table tennis','balloons','a birthday cake','coloured pencils','a present','read books','listen to music','play computer games','help my mum','visit my grandma','collect stickers','animals','dancing','music','art','mum','grandma'];
const groups=['Appearance','School subject','Food','Toys','Activity','Sport'];
const choices=[[],[0,1,2,3,4,5],[6,7,8,9,10,11,12,13],[14,15,16,17,18,19,20,21],[36,37,38,39,40,41],[26,27,28,29,30,31]];
const gifts=[14,22,26,27,7,15,18,16,17,23,24,33,32,25,28,30,29,3,34,5,2,19,20,31];
const giftNames=['a robot','a book','a football','a tennis racket','chocolate','a doll','a teddy bear','a toy car','a toy train','headphones','a computer game','a birthday cake','balloons','stickers','a basketball','a badminton racket','a volleyball','a science kit','coloured pencils','a maths puzzle','an English picture book','a toy dinosaur','building blocks','a table tennis set'];
const rooms=[[7,26,14],[22,8,44],[17,27,6],[45,12,15],[24,16,9],[43,32,42]];
const phone=[['Alex',0,7,27,22],['Mia',1,6,44,15],['Ben',2,14,26,47],['Lucy',3,8,22,45],['Tom',4,16,24,44],['Anna',5,42,22,46],['Sam',7,9,27,17],['Kate',6,12,47,32]];
const lab=[['He','like','chocolate'],['He','play','football'],['She','read','books'],['She','listen','to music'],['He','help','my mum'],['She','visit','my grandma']];
const bank=[
 ['I','like','chocolate',0],['She','read','books',2],['He','play','tennis',27],['We','like','pizza',6],
 ['Emma','love','music',3],['They','play','football',1],['You','read','books',2],['Oliver','like','chocolate',0],
 ['She','listen','to music',3],['He','help','his mum',4],['I','visit','my grandma',5],['Lily','love','animals',42],
 ['We','help','our mum',4],['Jack','like','robots',14],['They','listen','to music',3],['He','collect','toy cars',16],
 ['I','play','computer games',6],['Sophie','visit','her grandma',5],['It','like','music',8],['You','like','balloons',32]
];
const order=[0,1,2,3,4,5,6,7,10,9,15,14,8,11,12,13,16,17,18,19];
const subjects=['I','You','We','They','He','She','It','Emma'];
const third=s=>!subjects.slice(0,4).includes(s);
const possess=(s,t)=>t.replace(/\bmy\b/,s==='He'?'his':s==='She'?'her':'my');
const parts=([s,v,t])=>[s,v+(third(s)?'s':''),possess(s,t)];
const phrase=x=>parts(x).join(' ')+'.';
const about=([s,v,t])=>['I',v,t];
const itSentence=s=>[s,'like',s==='It'?'music':'pizza'];
const actor=i=>boys.includes(i)?'He':'She';
function sayItem(s,id){
 let t=objects[id],v='like';
 if([22,44,46,47].includes(id))v=({22:'read',44:'listen',46:'help',47:'visit'})[id];
 if(id===44)t='to music';
 if(id===46||id===47)t='my '+t;
 if(id===24||id>=26&&id<=31)v='play';
 if(id>=36&&id<=41){let words=t.split(' ');v=words.shift();t=words.join(' ')}
 return [s,v,t]
}
const cues=['Tell me about your friend!','Choose the correct verb.','Explore the rooms.','Describe your character.','Guess who!','Pass the message.','Create your character.','Introduce yourself.','Remember your friend.','Choose three presents.','Why these presents?','Welcome to My Mini World!','Congratulations! You are Magic S Masters!','Choose a subject.','Listen and remember.','Tell us about your friend.','Choose a character.','Close your eyes!'];
const vocabulary=[...new Set([...cues,...subjects,...objects,...giftNames,...people,...phone.map(x=>x[0]),...lab.flatMap(x=>[phrase(x),phrase(about(x))]),...bank.flatMap(x=>[phrase(x),x[1],x[1]+'s']),...subjects.map(s=>phrase(itSentence(s))),...phone.flatMap(([,a,...list])=>list.map(i=>phrase(sayItem(actor(a),i)))),...rooms.flatMap((list,a)=>list.map(i=>phrase(sayItem(actor(a),i))))])];
const soundID=i=>'line-'+String(i+1).padStart(3,"0");

