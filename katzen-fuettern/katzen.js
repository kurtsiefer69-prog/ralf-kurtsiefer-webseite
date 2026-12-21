const cats='Minka Luna Flocke Mochi Pünktchen Nala Lotte Minou Keks Wolke Suki Nelli Zimt Pippa Bella Tiffy Momo Cleo Mila Rosie'.split(' ').map(name=>({name}))
const atlas={},rows={kit:[0,270,546,822,1097,1402],adult:[0,276,552,832,1111,1402],eat:[0,286,564,846,1130,1402],lick:[0,286,564,846,1130,1402],sleep:[0,280,552,828,1108,1402],mouse:[0,278,553,827,1102,1402],meow:[0,271,548,824,1096,1402]}
const cols={kit:[0,263,540,818,1122],adult:[0,267,546,817,1122],sleep:[0,285,560,835,1122],eat:[0,263,536,819,1122],lick:[0,263,536,819,1122],meow:[0,262,545,819,1122],mouse:[0,276,545,824,1122]}
Object.assign(rows,{smallCry:rows.kit,smallNap:[0,278,547,813,1096,1402],smallEat:[0,292,565,844,1123,1402],smallLick:[0,292,565,844,1123,1402]})
Object.assign(cols,{smallCry:cols.kit,smallNap:[0,277,550,827,1122],smallEat:[0,273,544,816,1122],smallLick:[0,273,544,816,1122]})
const loaded=Promise.all(Object.keys(rows).map(name=>new Promise(resolve=>{
 const img=new Image()
 img.onload=()=>{atlas[name]=img;resolve()}
 img.onerror=()=>resolve()
 img.src=name+'.webp'
})))
const reactions=[
 {msg:'Schnurrr … genau unter dem Kinn!',frames:[[0,-1],[.12,2],[.29,0],[.76,2],[.9,-1]]},
 {msg:'Gib mir fünf!',frames:[[0,-1],[.14,1],[.45,-1],[.61,1],[.9,-1]]},
 {msg:'Oh ja, hinter den Ohren!',frames:[[0,-1],[.15,2],[.41,0],[.58,2],[.9,-1]]},
 {msg:'Ein Küsschen für dich!',frames:[[0,-1],[.11,2],[.32,3],[.49,-1],[.64,3],[.84,0]]},
 {msg:'Erst mal ausgiebig strecken …',frames:[[0,-1],[.12,0],[.31,4],[.86,0]]}
]
const pendingImages={}
const poseCuts={
 adult0:[280,554,835,1110],adult1:[277,552,834,1107],adult2:[277,554,832,1107],adult3:[277,553,835,1110],adult4:[286,564,843,1129],
 kit0:[270,546,822,1097],kit1:[272,548,824,1100],kit2:[275,557,836,1118],kit3:[270,546,822,1097],kit4:[282,554,832,1104]
}
function loadReactions(stage){
 return Promise.all(reactions.map((_,n)=>{
  const key=stage+n
  if(atlas[key])return true
  if(!pendingImages[key])pendingImages[key]=new Promise(resolve=>{
    const img=new Image()
    img.onload=()=>{atlas[key]=img;resolve(true)}
    img.onerror=()=>{delete pendingImages[key];resolve(false)}
    img.src=key+'.webp'
  })
  return pendingImages[key]
 }))
}
function nextReaction(cat,stage){
 if(!cat.strokes)cat.strokes={}
 let history=cat.strokes[stage]||(cat.strokes[stage]={bag:[],last:-1})
 if(!history.bag.length){
  let ids=reactions.map((_,i)=>i)
  while(ids.length){
   let choices=ids.filter(i=>history.bag.length||i!==history.last)
   const pick=choices[Math.floor(Math.random()*choices.length)]
   history.bag.push(pick);ids.splice(ids.indexOf(pick),1)
  }
 }
 history.last=history.bag.shift()
 return history.last
}

function art(c,id,age,mode,t=0,portrait=false,reaction=0){
 const w=c.canvas.width,h=c.canvas.height
 c.setTransform(w/400,0,0,h/400,0,0);c.clearRect(0,0,400,400)
 const phase=(t/(Math.PI*2))%1
 function sprite(key,i,x,y,size,shade=true){
  if(!atlas[key])key=main
  if(!atlas[key])return
  const img=atlas[key],col=i%4,row=i>>2,X=cols[key]||cols[main],Y=rows[key]||rows[main]
  let a=X[col],b=Y[row],r=X[col+1],d=Y[row+1]
  if(poseCuts[key]){
   const by=[0,...poseCuts[key],1402],bx=key==='kit4'?[0,288,560,835,1122]:[0,276,550,830,1122]
   a=bx[col];r=bx[col+1];b=by[row];d=by[row+1]
   if(key==='kit4'||key==='adult4'){a=[0,286,560,835][col];r=[286,560,835,1122][col]}
   if(key==='adult2'&&col===1&&row===3)d=1103
   if(key==='adult2'&&col===1&&row===4)b=1103
  }
  if(key==='eat'&&col===1&&row===4)a=255
  if(key==='kit'&&row===4)b=1097
  if(key==='meow'&&row===4&&col===1)b=1091
  if(key==='meow'&&row===1&&col===1)d=556
  if(key==='meow'&&row===2&&col===1)b=556
  if(key==='meow'&&row===3&&col===1)d=1091
  if(key==='adult'&&row===1&&col===1)d=547
  if(key==='adult'&&row===2&&col===1)b=547
  if(key==='mouse'&&row===3&&col===1)d=1106
  const sw=r-a,sh=d-b,scale=size/280,dx=x-sw*scale/2,dy=y-sh*scale
  if(shade){
   c.save();c.translate(x,y-size*(key==='sleep'||key==='smallNap'?.105:.043));c.scale(size*.49,size*.085)
   const gr=c.createRadialGradient(0,0,0,0,0,1)
   gr.addColorStop(0,'#3f210f91');gr.addColorStop(.7,'#6e391a45');gr.addColorStop(1,'#65351900')
   c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.drawImage(img,a,b,sw,sh,dx,dy,sw*scale,sh*scale)
 }
 function heart(x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);c.fillStyle='#ed6569';c.strokeStyle='#fff7e2';c.lineWidth=2
  let path=new Path2D('M0 10 C-27 -7 -8 -19 0 -7 C9 -19 26 -6 0 10')
  c.fill(path);c.stroke(path);c.restore()
 }
 const baby=age<1,main=baby?'kit':'adult',size=baby?202:275
 if(portrait){sprite(main,id,194,385,353,false);return}
 if(mode==='pet'){
 const frames=reactions[reaction].frames
 let k=-1
 for(const [at,n] of frames)if(phase>=at)k=n
 const key=k<0||!atlas[main+k]?main:main+k
 sprite(key,id,200,334,size)
 for(let j=0;j<4;j++){
  const f=(phase*1.6+j/4)%1
  c.globalAlpha=Math.sin(f*Math.PI)*Math.min(1,phase*9,(1-phase)*10)
  const side=j%2?1:-1
  heart(200+side*(size*.42+8+Math.sin(7*f+j)*12),285-size*.15-128*f,.45+f*.42)
 }
 c.globalAlpha=1
 return
 }
 if(mode==='family'){
 sprite('adult',id,200,291,226)
 for(let j=0;j<5;j++){
 const i=(id+3*j)%20
 sprite('kit',i,52+j*74,335+9*Math.sin(j),86)
 }
 }else if(mode==='eat'){
 sprite(baby?(phase>.62?'smallLick':'smallEat'):(phase>.62?'lick':'eat'),id,200,337,size)
 }else if(mode==='nap'){
 sprite(baby?'smallNap':'sleep',id,200,341,size)
 }else if(mode==='mouse'){
 sprite('mouse',id,200,317,251)
 }else if(mode==='hungry'&&phase>.64){
 sprite(baby?'smallCry':'meow',id,200,334,size)
 c.save();c.translate(303,136+Math.sin(t)*5);c.fillStyle='#fff9eb';c.beginPath();c.ellipse(0,0,40,22,0,0,7);c.fill()
 c.fillStyle='#56352a';c.font='bold 20px system-ui';c.textAlign='center';c.fillText('Miau!',0,7);c.restore()
 }else sprite(main,id,200,334,size)
 if(['family','pet','nap','mouse'].includes(mode)){
 for(let i=0;i<3;i++){let f=(phase+i/3)%1;c.globalAlpha=Math.sin(f*Math.PI);heart(292+15*Math.sin(i*3+f*4),197-96*f,.6+f*.42)}c.globalAlpha=1
 }
}
