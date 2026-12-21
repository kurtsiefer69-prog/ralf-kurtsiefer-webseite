'use strict'
const $=id=>document.getElementById(id),day=86400000,key='samtpfoten-1'
const periods=[['Morgens',6,10],['Mittags',11,15],['Abends',17,21]]
let db={active:null,pets:{}},pick=0,anim='',until=0,timer,enabled=false,soundAt=0
try{db=JSON.parse(localStorage.getItem(key))||db}catch{$('saveAlert').hidden=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{$('saveAlert').hidden=false}}
const current=()=>db.pets[db.active]
function stamp(d){return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function clockTime(t){return new Date(t).toTimeString().slice(0,5)}
function historyFor(cat,date){
 if(cat.date!==date)return []
 if(cat.meals)return cat.meals
 // Older saves only know the last time and the three attendance flags.
 const entries=[]
 for(let i=0;i<3;i++)if(cat.mask&(1<<i))entries.push({slot:i})
 if(cat.last&&stamp(new Date(cat.last))===date){
  const d=new Date(cat.last),m=d.getHours()*60+d.getMinutes()
  const slot=periods.findIndex(([,a,b])=>m>=a*60&&m<=b*60)
  const entry=entries.find(e=>e.slot===slot)
  if(entry)entry.time=clockTime(cat.last)
  else entries.push({slot:-1,time:clockTime(cat.last)})
 }
 return entries
}
function schedule(cat,now){
 const d=new Date(now),date=stamp(d),age=Math.max(0,now-cat.start)
 const meals=historyFor(cat,date)
 let slots=periods.map(([name,a,b],i)=>{
  let start=new Date(d).setHours(a,0,0,0),end=new Date(d).setHours(b,1,0,0),fed=cat.date===date&&!!(cat.mask&(1<<i))
  return {i,name,a,b,start,end,fed,time:meals.find(e=>e.slot===i)?.time,active:start<=now&&now<end,miss:!fed&&end<=now&&end>cat.start}
 })
 const due=slots.find(v=>v.active&&!v.fed)
 const prev=new Date(d);prev.setDate(d.getDate()-1);prev.setHours(21,1,0,0)
 const hungry=!cat.last||!!due||slots.some(v=>v.miss&&v.end>cat.last)||
 (cat.last<+prev&&!(cat.date===stamp(prev)&&(cat.mask&4)))
 const next=slots.find(v=>v.start>now)
 return {age,date,slots,due,hungry,meals,next:next?next.a+' Uhr':'morgen 6 Uhr',grown:age>=4*day,ready:age>=5*day}
}
function serve(cat,now){
 const s=schedule(cat,now)
 if(!s.hungry||cat.score>=100)return false
 if(cat.date!==s.date){cat.date=s.date;cat.mask=0;cat.earned=0}
 cat.meals=[...s.meals,{slot:s.due?s.due.i:-1,time:clockTime(now)}]
 cat.last=now
 if(s.due){
 cat.mask|=1<<s.due.i
 if(s.ready){
 const n=Math.min(100-cat.score-cat.pending,cat.mask===7?2:1,4-cat.earned)
 cat.pending+=n;cat.earned+=n
 }}
 return true
}
const noises={hungry:new Audio('miau.m4a'),happy:new Audio('schnurr.m4a')}
function hush(){Object.values(noises).forEach(n=>n.pause())}
function play(kind){
 if(!enabled||document.hidden||$('album').open||$('rules').open)return
 hush();const a=noises[kind];a.volume=.45;a.currentTime=0;a.play().catch(()=>{});soundAt=Date.now()+32000
}
function note(t){clearTimeout(timer);$('note').textContent=t;$('note').hidden=false;timer=setTimeout(()=>$('note').hidden=true,2100)}
function animate(m,ms){anim=m;until=Date.now()+ms;refresh()}
const petDuration=2800
let reaction=0,requestNo=0
function warmup(){
 if(current())loadReactions(schedule(current(),Date.now()).grown?'adult':'kit')
}
function state(cat,s,now){
 if(anim==='pet'&&now<until)return 'pet'
 if(cat.score>=100)return 'family'
 if(now<until)return anim
 if(s.hungry)return 'hungry'
 if(cat.pending)return 'mouse'
 return 'nap'
}
function refresh(){
 const cat=current();if(!cat)return
 const now=Date.now(),s=schedule(cat,now),m=state(cat,s,now),win=m==='family'
 $('score').textContent=cat.score+' / 100'
 $('name').textContent=cats[db.active].name
 $('age').textContent=win?'Fünf Babys ♥':(s.grown?'Erwachsen':'Kätzchen')+' · Tag '+(1+Math.floor(s.age/day))
 $('today').textContent=win?'Geschafft!':s.slots.filter(r=>r.fed).length+' / 3 Mahlzeiten'
 $('log').hidden=win
 const snacks=s.meals.filter(e=>e.slot===-1)
 $('log').textContent='Heute '+s.meals.length+'× gefüttert'+(snacks.length?' · Snacks: '+snacks.map(e=>e.time).join(', '):'')
 $('times').hidden=win
 const markup=s.slots.map(v=>'<div class="slot '+(v.fed?'done':v.active?'now':v.miss?'miss':'')+'">'+(v.fed?'✓ ':v.active?'● ':'')+v.name+'<span>'+(v.time?v.time:v.a+' – '+v.b)+' Uhr</span></div>').join('')
 if($('times').innerHTML!==markup)$('times').innerHTML=markup
 $('take').hidden=m!=='mouse'
 $('take').textContent='🐭 Maus einsammeln'+(cat.pending>1?' ('+cat.pending+')':'')
 $('feed').disabled=!win&&(!s.hungry||m==='eat')
 $('feed').textContent=win?'Nächste Katze':m==='eat'?'Guten Appetit!':!s.hungry?'Schon satt':!s.due?'Snack geben':'Katze füttern'
 $('status').textContent=win?'100 Mäuse! Schau, hier sind meine fünf Babys.':m==='eat'?'Mmmh, das schmeckt!':m==='mouse'?'Für dich! Tippe auf die Maus im Maul.':m==='pet'?reactions[reaction].msg:s.hungry?(s.due?'Miau! Zeit für mein Futter.':'Miau! Hast du einen Snack für mich?'):'Satt und zufrieden. Nächstes Futter ab '+s.next+'.'
 $('foot').textContent=win?'Familie im Katzenalbum gespeichert':s.ready?'Heute gebracht · '+(cat.date===s.date?cat.earned:0)+' / 4 Mäuse':s.grown?'Nach 5 Tagen beginnt die Mäusejagd.':'Nach 4 Tagen erwachsen · Nach 5 Tagen auf Mäusejagd'
 if(m==='hungry'&&now>=soundAt)play('hungry')
}
async function stroke(){
 const cat=current()
 if(!cat||Date.now()<until&&anim==='eat')return
 const seq=++requestNo
 const stage=schedule(cat,Date.now()).grown?'adult':'kit'
 const ready=await loadReactions(stage)
 if(seq!==requestNo||cat!==current()||$('album').open||$('rules').open||anim==='eat'&&Date.now()<until)return
 if(!ready.every(Boolean)){note('Bilder laden … bitte erneut tippen.');return}
 reaction=nextReaction(cat,stage);save()
 animate('pet',petDuration);play('happy')
}
function collect(){
 let cat=current();if(!cat||state(cat,schedule(cat,Date.now()),Date.now())!=='mouse')return
 cat.score++;cat.pending--;save();refresh();play('happy')
 if(cat.score===100)note('100 Mäuse · Willkommen, ihr fünf!')
}
$('pet').onclick=()=>{if(!$('take').hidden)collect();else stroke()}
$('take').onclick=collect;$('stroke').onclick=stroke
$('feed').onclick=()=>{
 const cat=current(),now=Date.now()
 if(!cat||cat.score===100){album();return}
 if(now<until&&anim==='eat')return
 requestNo++;if(!serve(cat,now)){note('Schon satt · Futter ab '+schedule(cat,now).next);return}
 save();animate('eat',3500);play('happy')
}
$('sound').onclick=()=>{
 enabled=!enabled;$('sound').textContent=enabled?'🔊':'🔇';$('sound').setAttribute('aria-label',enabled?'Ton ausschalten':'Ton einschalten')
 if(enabled&&current())play(schedule(current(),Date.now()).hungry?'hungry':'happy');else hush()
}
$('help').onclick=()=>{hush();$('rules').showModal()}
function select(id){
 pick=id;const cat=db.pets[id]
 Array.from($('grid').children).forEach((el,i)=>el.classList.toggle('chosen',i===id))
 $('choose').textContent=cats[id].name+(cat?cat.score===100?' · Familie ansehen':' · Weiterspielen':' adoptieren')
}
function album(){
 hush();$('grid').replaceChildren()
 cats.forEach((v,i)=>{
 let b=document.createElement('button'),pic=document.createElement('canvas')
 pic.width=pic.height=168;loaded.then(()=>art(pic.getContext('2d'),i,db.pets[i]&&schedule(db.pets[i],Date.now()).grown?1:0,'',0,true))
 let saved=db.pets[i]
 b.append(pic,v.name+(saved?saved.score===100?' ♥':' •':''))
 b.onclick=()=>select(i);$('grid').append(b)
 })
 $('close').hidden=!current()
 const first=cats.findIndex((v,i)=>!db.pets[i])
 select(current()&&current().score===100&&first>=0?first:db.active??0)
 $('album').showModal()
}
$('all').onclick=album
$('album').oncancel=e=>{if(!current())e.preventDefault()}
$('close').onclick=()=>$('album').close()
$('choose').onclick=()=>{
 db.active=pick
 if(!current())db.pets[pick]={start:Date.now(),last:0,mask:0,date:'',score:0,pending:0,earned:0}
 save();until=0;soundAt=0;warmup();$('album').close();$('note').hidden=true;refresh()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else {refresh();warmup()}})
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){db=JSON.parse(e.newValue);until=0;refresh()}})
let lastFrame=-100
function frame(t){
 if(t-lastFrame>50){
 const cat=current(),now=Date.now(),s=cat?schedule(cat,now):null
 const m=cat?state(cat,s,now):'idle'
 const g=s&&s.grown?1:0
 if(m==='pet'){
 const progress=Math.max(0,1-(until-now)/petDuration)
 art($('pet').getContext('2d'),db.active,g,m,progress*Math.PI*2,false,reaction)
 }else art($('pet').getContext('2d'),db.active??0,g,m,t*.001*(m==='eat'?4.8:m==='hungry'?3.3:2.1))
 lastFrame=t
 }
 requestAnimationFrame(frame)
}
if(!current())album();else {refresh();warmup()}
setInterval(refresh,450);requestAnimationFrame(frame)

