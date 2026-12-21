const cats='Minka Luna Flocke Mochi Pünktchen Nala Lotte Minou Keks Wolke Suki Nelli Zimt Pippa Bella Tiffy Momo Cleo Mila Rosie'.split(' ').map(name=>({name}))
const atlas={},rows={kit:[0,270,546,822,1097,1402],adult:[0,276,552,832,1111,1402],eat:[0,286,564,846,1130,1402],lick:[0,286,564,846,1130,1402],sleep:[0,280,552,828,1108,1402],mouse:[0,278,553,827,1102,1402],meow:[0,271,548,824,1096,1402]}
const cols={kit:[0,263,540,818,1122],adult:[0,267,546,817,1122],sleep:[0,285,560,835,1122],eat:[0,263,536,819,1122],lick:[0,263,536,819,1122],meow:[0,262,545,819,1122],mouse:[0,276,545,824,1122]}
const loaded=Promise.all(Object.keys(rows).map(name=>new Promise(resolve=>{
 const img=new Image()
 img.onload=()=>{atlas[name]=img;resolve()}
 img.onerror=()=>resolve()
 img.src=name+'.webp'
})))
function art(c,id,age,mode,t=0,portrait=false){
 const w=c.canvas.width,h=c.canvas.height
 c.setTransform(w/400,0,0,h/400,0,0);c.clearRect(0,0,400,400)
 const phase=(t/(Math.PI*2))%1
 function sprite(key,i,x,y,size,shade=true){
  if(!atlas[key])key='kit'
  if(!atlas[key])return
  const img=atlas[key],col=i%4,row=i>>2,X=cols[key],Y=rows[key]
  let a=X[col],b=Y[row],r=X[col+1],d=Y[row+1]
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
   c.save();c.translate(x,y-size*(key==='sleep'?.105:.043));c.scale(size*.49,size*.085)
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
 if(portrait){sprite('kit',id,194,385,353,false);return}
 let main=age<1?'kit':'adult',size=198+77*age
 if(mode==='family'){
 sprite('adult',id,200,291,226)
 for(let j=0;j<5;j++){
 const i=(id+3*j)%20
 sprite('kit',i,52+j*74,335+9*Math.sin(j),86)
 }
 }else if(mode==='eat'){
 sprite(phase>.62&&atlas.lick?'lick':'eat',id,200,337,size)
 }else if(mode==='nap'){
 sprite('sleep',id,200,341,size+25)
 }else if(mode==='mouse'){
 sprite('mouse',id,200,317,251)
 }else if(mode==='hungry'&&phase>.64){
 sprite('meow',id,200,334,size)
 c.save();c.translate(303,136+Math.sin(t)*5);c.fillStyle='#fff9eb';c.beginPath();c.ellipse(0,0,40,22,0,0,7);c.fill()
 c.fillStyle='#56352a';c.font='bold 20px system-ui';c.textAlign='center';c.fillText('Miau!',0,7);c.restore()
 }else sprite(main,id,200,334,size)
 if(['family','pet','nap','mouse'].includes(mode)){
 for(let i=0;i<3;i++){let f=(phase+i/3)%1;c.globalAlpha=Math.sin(f*Math.PI);heart(292+15*Math.sin(i*3+f*4),197-96*f,.6+f*.42)}c.globalAlpha=1
 }
}
