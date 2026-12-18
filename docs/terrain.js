// All roads, shadows and barriers use the same world coordinates as pathfinding.
import {groves,brush,tracks} from './arena.js?v=3.0.0'
const tau=Math.PI*2
export function terrain(garden){
 const field=document.createElement('canvas'),s=innerWidth<850?24:32
 field.width=112*s;field.height=96*s
 const c=field.getContext('2d',{alpha:false}),kx=garden.width/1536,ky=garden.height/1024
 let seed=472
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 const stamp=(sx,sy,w,h,...pos)=>c.drawImage(garden,kx*sx,ky*sy,w*kx,h*ky,...pos)
 const disc=(x,y,r,fill,stroke,w=.04)=>{
  c.beginPath();c.arc(x,y,r,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 const shine=(x,y,r,color)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g)
 }
 const path=(points,width,col,close=false)=>{
  c.beginPath();for(const p of points)c.lineTo(...p)
  if(close)c.closePath()
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 c.scale(s,s);c.translate(56,48);c.lineJoin=c.lineCap='round'
 c.fillStyle='#131f30';c.fillRect(-56,-48,112,96)
 // A continuous bed of mirrored, hand-painted foliage under the courtyards.
 for(let i=-4;i<4;i++)for(let j=-6;j<6;j++){
  c.save();c.translate(16*i,8*j);c.scale(i%2?-1:1,j%2?-1:1)
  stamp(15,6,526,269,i%2?-16:0,j%2?-8:0,16.04,8.04);c.restore()
 }
 c.fillStyle='#1b1630b0';c.fillRect(-56,-48,112,96)
 const border=[[-40,0],[-9,-31],[9,-31],[40,0],[9,31],[-9,31]]
 path(border,1.6,'#070c1999',true);path(border,.68,'#575267',true);path(border,.09,'#d29788',true)
 c.save();c.clip()
 c.fillStyle='#293348be';c.fillRect(-42,-32,84,64)
 for(let i=0;i<3500;i++){
  let x=rng()*80-40,y=rng()*62-31
  disc(x,y,rng()**4*.95+.02,i%4?'#aaa1c40d':'#05122121')
 }
 // Channels, rose gardens and ritual grounds.
 for(let j=-6;j<=6;j++){
  c.save();c.translate(0,j*5.9);c.scale(1,j%2?-1:1)
  stamp(624,0,288,272,-3,j%2?-5.9:0,6,5.93);c.restore()
 }
 for(let i of [-1,1]){
  path([[3*i,-32],[3*i,32]],.33,'#171a31')
  path([[3.18*i,-32],[3.18*i,32]],.06,'#a49488')
  for(let j of [-1,1]){
   let x=i*13.3,y=j*8.3
   disc(x,y,2.55,'#27142f99','#a16c73',.06)
   disc(x,y,2.19,null,'#cc96a344',.11)
   for(let k=0;k<12;k++)disc(x+2.36*Math.cos(k*tau/12),y+2.36*Math.sin(k*tau/12),.069,'#fdba85')
  }
  disc(0,13*i,3.4,'#1b1b36','#deb181',.13)
  disc(0,13*i,3.14,'#432039','#6c4555')
  for(let a=0;a<tau;a+=tau/8)path([a,a+.785,a+1.57].map((v,k)=>[Math.cos(v)*(k===1?3:1.4),13*i+Math.sin(v)*(k===1?3:1.4)]),.05,'#f17589')
 }
 c.fillStyle='#2d0529a3';c.fillRect(-2.94,-33,5.88,66)
 for(const points of tracks){
  path(points,7.45,'#0e0f2199');path(points,6.65,'#262238');path(points,6.35,'#998076');path(points,6.27,'#414253')
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[a,b]=points[i],d=Math.hypot(a-x,b-y)
   c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x))
   c.beginPath();c.roundRect(-2.97,-2.97,d+5.94,5.94,2.96);c.clip()
   const count=Math.ceil((d+6)/9)
   for(let j=0;j<count;j++){
    let k=(d+6)/count
    stamp(80,299,461,383,j*k-3,-3,k+.025,6)
   }
   c.restore()
  }
 }
 for(const [x,y] of [[0,0],[0,26],[0,-26],[34,0],[-34,0]]){
  let r=x?4.6:y?3.3:4.18
  c.save();disc(x,y,r,null,'#36223b',.21);c.clip();stamp(553,279,430,430,x-r,y-r,2*r,2*r);c.restore()
 }
 c.fillStyle='#18143177';c.fillRect(-42,-32,84,64)
 for(const {x,z,r} of groves){
  shine(x+.55,z+.65,r*1.64,'#050817')
  c.save();disc(x,z,r,'#151625','#0e1324',.19);c.clip()
  stamp(rng()>.5?13:1185,35,232,234,x-r,z-r,2*r,2*r)
  c.fillStyle='#200c3694';c.fillRect(x-r,z-r,2*r,2*r)
  c.restore()
  for(let j=0;j<20;j++){
   const a=j*tau/20,k=r*(.89+.13*rng()),u=x+k*Math.cos(a),v=z+k*Math.sin(a)
   disc(u,v,.085+.23*rng(),j%3?'#243247':'#495165','#121a2d',.037)
   if(j%4===0){shine(u,v,.78,'#ff923985');disc(u,v,.075,'#ffe6a4')}
  }
  for(let j=0;j<19;j++){
   const a=j*1.66,u=x+rng()*r*.82*Math.cos(a),v=z+rng()*r*.82*Math.sin(a)
   disc(u,v,.05+rng()*.085,j%3?'#c83b63':'#ff9389')
  }
 }
 for(const {x,z,r} of brush){
  disc(x,z,r,'#071932cf','#80d2ca66',.06)
  for(let j=0;j<245;j++){
   let a=rng()*tau,d=rng()**.55*r*.91,u=x+d*Math.cos(a),v=z+d*Math.sin(a)
   path([[u,v],[u+rng()*.37-.13,v-rng()*.48]],.033+rng()*.044,['#2c8288','#82c0a6','#436775','#133341'][j%4])
  }
 }
 // A few weathered petals on the paving.
 for(let i=0;i<900;i++){
  const x=rng()*78-39,y=rng()*61-30
  c.beginPath();c.ellipse(x,y,rng()*.10+.026,.038,rng()*6,0,tau);c.fillStyle=i%3?'#8c203a9c':'#eda8719c';c.fill()
 }
 c.restore()
 // Project the floor once. Runtime rendering only samples the visible rectangle.
 const atlas=document.createElement('canvas')
 atlas.width=atlas.height=s*92
 const o=atlas.getContext('2d',{alpha:false})
 o.fillStyle='#0b0a1b';o.fillRect(0,0,atlas.width,atlas.height)
 o.translate(46*s,46*s);o.rotate(-Math.PI/4)
 o.drawImage(field,-56*s,-48*s)
 const mini=document.createElement('canvas');mini.width=mini.height=400
 mini.getContext('2d').drawImage(atlas,200-46*6.56,200-46*6.56,92*6.56,92*6.56)
 field.width=field.height=1
 return {atlas,mini}
}
