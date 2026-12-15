import {renderModel,pitch,lift} from './models.js?v=2.1.1'
import {clamp,dist} from './arena.js?v=2.1.1'
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,team=['#4bdcff','#ff4b59'],hp=['#2ec9ff','#ff4351'],gold='#ffe08f'
const initialGarden=new Image();let garden=initialGarden;garden.src='./art/garden.webp'
export const ready=garden.decode()
export function setGround(img){garden=img||initialGarden}
const mist=document.createElement('canvas');mist.width=mist.height=192
let m=mist.getContext('2d'),fog=m.createRadialGradient(96,96,0,96,96,96)
fog.addColorStop(0,'#ffffffff');fog.addColorStop(.27,'#ffffff7d');fog.addColorStop(.6,'#ffffff22');fog.addColorStop(1,'#ffffff00')
m.fillStyle=fog;m.fillRect(0,0,192,192)
let lights=new Map()
function aura(color){
 if(lights.has(color))return lights.get(color)
 let img=mist.cloneNode(),c=img.getContext('2d')
 c.drawImage(mist,0,0);c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,192,192);lights.set(color,img)
 return img
}
export class Display{
 constructor(canvas,map){
  this.canvas=canvas;this.map=map;this.ctx=canvas.getContext('2d',{alpha:false});this.mini=map.getContext('2d')
  this.focus=0;this.centerZ=0;this.fx=[];this.shake=0;this.time=0;this.resize()
 }
 resize(){
  let W=this.w=innerWidth,H=this.h=innerHeight,r=W/H
  this.dpr=Math.min(devicePixelRatio,1.85,Math.sqrt(3600000/(W*H)))
  this.canvas.width=Math.round(W*this.dpr);this.canvas.height=Math.round(H*this.dpr)
  this.mobile=matchMedia('(pointer: coarse)').matches||W<850||H<560
  this.portrait=r<.92
  this.yaw=this.portrait?1.34:r<1.23?.48:.305
  this.cs=cos(this.yaw);this.sn=sin(this.yaw)
  this.s=this.portrait?Math.min(W/12.95,H/22.9):Math.min(W/24.9,H/13.55)*clamp(1+(1.6-r)*.2,.96,1.2)
  this.ox=W/2;this.oy=H*.51
  this.gradient=this.ctx.createRadialGradient(W*.5,H*.47,Math.min(W,H)*.22,W*.5,H*.5,Math.hypot(W,H)*.525)
  this.gradient.addColorStop(0,'rgba(1,12,26,0)');this.gradient.addColorStop(.67,'rgba(3,17,30,.12)');this.gradient.addColorStop(1,'rgba(0,9,21,.76)')
 }
 world(x,z,y=0){x-=this.focus;z-=this.centerZ;return [this.ox+this.s*(x*this.cs+z*this.sn),this.oy+this.s*((z*this.cs-x*this.sn)*pitch-y*lift)]}
 inverse(x,y){let a=(x-this.ox)/this.s,b=(y-this.oy)/(this.s*pitch);return {x:this.focus+a*this.cs-b*this.sn,z:this.centerZ+a*this.sn+b*this.cs}}
 direction(x,y){return {x:x*this.cs-y*this.sn,z:x*this.sn+y*this.cs}}
 ring(x,y,r,color,width=1,alpha=1,f=1){
  let c=this.ctx;c.save();c.globalAlpha=alpha;c.beginPath();c.ellipse(x,y,r,r*pitch,0,-Math.PI*.5,tau*f-Math.PI*.5);c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore()
 }
 glow(x,y,r,color,opacity=1,ratio=1,additive=true){
  let c=this.ctx;c.save();c.globalAlpha=opacity;if(additive)c.globalCompositeOperation='lighter'
  c.drawImage(aura(color),x-r,y-r*ratio,r*2,r*2*ratio);c.restore()
 }
 sparkle(x,y,r,color){
  let c=this.ctx;c.beginPath();c.moveTo(x-r,y);for(let i=0;i<8;i++){let a=Math.PI*i/4,l=r*(i%2?.24:1);c.lineTo(x+l*cos(a),y+l*sin(a)*1.27)}
  c.fillStyle=color;c.fill()
 }
 floor(){
  let {ctx:c,s,cs,sn,time:t,w,h}=this
  c.fillStyle='#061b25';c.fillRect(0,0,w,h)
  c.save()
  c.translate(this.ox,this.oy);c.transform(cs*s,-sn*pitch*s,sn*s,cs*pitch*s,0,0);c.translate(-this.focus,-this.centerZ)
  const H=40*garden.height/garden.width,top=-H*.476
  c.drawImage(garden,-20,top,40,H)
  for(let d of [-1,1]){
   c.save();c.translate(d*40,0);c.scale(-1,1);c.drawImage(garden,-20,top,40,H);c.restore()
   let bg=c.createLinearGradient(d*19.5,0,d*29,0);bg.addColorStop(0,'#00142200');bg.addColorStop(1,'#021726fc');c.fillStyle=bg;c.fillRect(d===1?19.5:-40,top,20.5,H)
  }
  for(let d of [-1,1]){
   c.save();let y=d<0?top:top+H;c.translate(0,y*2);c.scale(1,-1);c.drawImage(garden,-20,top,40,H)
   for(let j of [-1,1]){c.save();c.translate(j*40,0);c.scale(-1,1);c.drawImage(garden,-20,top,40,H);c.restore()}
   let bg=c.createLinearGradient(0,y,0,y-d*5);bg.addColorStop(0,'#02172600');bg.addColorStop(1,'#021726ff');c.fillStyle=bg;c.fillRect(-60,top,120,H)
   c.restore()
  }
  c.fillStyle='rgba(12,42,52,.095)';c.fillRect(-35,-17,70,34)
  c.restore()
  for(let i=0;i<76;i++){
   let a=(i*.654+t*.099)%1,b=(i%2?1:-1),x=sin(i*3214)*1.69,z=b*(5.68+a*7.86),[X,Y]=this.world(x,z)
   let f=sin(t*3+i)**8*sin(Math.PI*a)
   if(f>.12)this.sparkle(X,Y,f*5,'#c1fffa')
  }
  for(let i=0;i<128;i++){
   let x=sin(i*176.7)*26+.27*sin(t+i),z=(i%2?-1:1)*(4.58+5*(sin(i*876.45)+1)),a=.5+.5*sin(i+t*1.7)
   let [X,Y]=this.world(x,z,a*1.35+.25)
   if(X<0||X>w||Y<0||Y>h)continue
   this.glow(X,Y,a*11,'#ffb822',.68)
   c.fillStyle='#fff8ae';c.beginPath();c.arc(X,Y,1.65*a,0,tau);c.fill()
  }
  for(let i=0;i<20;i++){
   let f=(i*.235+t*.103)%1,[x,y]=this.world(sin(12.87*i)*22+3*f+.32*sin(t*2+i),cos(i*78.35)*6+f*1.7,3.9-f*3.9)
   c.save();c.globalAlpha=sin(f*Math.PI)*.93;c.fillStyle=i%2?'#ffa139':'#e8ea54';c.beginPath();c.ellipse(x,y,s*.086,s*.033,t+i,0,tau);c.fill();c.restore()
  }
 }
 spawn(e){
  let p={...e,age:0,life:.38}
  if(e.type==='number')Object.assign(p,{life:.76,offset:Math.random()*.76-.38})
  if(e.type==='blast'||e.type==='death'){p.life=.67;if(e.big&&this.motion!==false)this.shake=5}
  if(e.type==='level'||e.type==='cast')p.life=.72
  if(e.type==='trail')p.life=.24
  if(e.type==='slash')p.life=.21
  this.fx.push(p)
 }
 label(u,g,x,y){
  let {ctx:c,s,mobile}=this,me=u===g.player,b=u.base,h=u.hero
  let f=clamp(s/52,mobile?.58:.77,1.24),w=(b?103:h?me?100:78:38)*f,hh=(b?9:h?8:5.5)*f
  c.save();c.translate(Math.round(x),Math.round(y))
  let left=-w/2
  c.shadowColor='#000a';c.shadowBlur=4;c.shadowOffsetY=2
  c.fillStyle='#090e19';c.fillRect(left-2,-2,w+4,hh+4);c.shadowBlur=0;c.shadowOffsetY=0
  if(h||b){
   c.strokeStyle=me||b?'#d3b16e':'#6b6460';c.lineWidth=1;c.strokeRect(left-1.5,-1.5,w+3,hh+3)
  }
  let col=me?'#65ee72':hp[u.team],fill=c.createLinearGradient(0,0,0,hh)
  fill.addColorStop(0,me?'#c3ff90':u.team?'#ff9384':'#92ebff');fill.addColorStop(.36,col);fill.addColorStop(1,me?'#17b755':u.team?'#dc2038':'#008fe3')
  c.fillStyle=fill;c.fillRect(left,0,Math.max(1,w*u.hp/u.max),hh)
  if(h||b){
   c.fillStyle='#0007';for(let i=1;i<10;i++)c.fillRect(left+i*w*.1,0,1,hh)
   if(u.shield>0){c.fillStyle='#c5ffff';c.fillRect(left,0,w*u.shield/u.max,hh*.57)}
  }
  if(h){
   c.textAlign='center';c.textBaseline='bottom';c.font='800 '+Math.max(mobile?10:12,13*f)+'px Inter'
   c.lineWidth=3;c.strokeStyle='#0a1121';c.lineJoin='round'
   c.strokeText(u.name,0,-4,w*1.35);c.fillStyle='#fff';c.fillText(u.name,0,-4,w*1.35)
   let r=10.7*f;c.beginPath();c.arc(left-4,hh/2,r,0,tau);c.fillStyle='#081628';c.fill()
   c.lineWidth=1.6;c.strokeStyle=me?gold:team[u.team];c.stroke()
   c.textBaseline='middle';c.font='800 '+Math.max(9,12*f)+'px Inter';c.fillStyle='#fff7d8';c.fillText(u.level,left-4,hh/2+.5)
   if(me){
    c.translate(0,-33*f+Math.sin(this.time*3)*2)
    c.beginPath();c.moveTo(-9*f,-4*f);c.lineTo(0,-1*f);c.lineTo(9*f,-4*f);c.lineTo(0,7*f);c.closePath()
    c.strokeStyle='#735017';c.lineWidth=2;c.stroke();c.fillStyle='#ffe58d';c.fill()
   }
  }
  c.restore()
 }
 model(kind,team,a,x,y,scale,stride=0,hit=0,flash=0){
  let {image,size,origin}=renderModel(kind,team,a,stride,hit),c=this.ctx
  let w=size*scale
  c.drawImage(image,x-w/2,y-origin*scale,w,w)
  if(flash>0){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=flash*5;c.drawImage(image,x-w/2,y-origin*scale,w,w);c.restore()
  }
 }
 draw(g,dt){
  let c=this.ctx,p=g.player,t=this.time+=dt,s=this.s,w=this.w,h=this.h
  let goal=this.portrait?p.x+3.55*p.dir:Math.sign(p.x)*Math.max(0,Math.abs(p.x)-3.3)
  let slide=1-Math.exp(-dt*6)
  this.focus+=(clamp(goal,-17.45,17.45)-this.focus)*slide
  this.centerZ+=((this.portrait?p.z*.52:p.z*.29)-this.centerZ)*slide
  this.shake=Math.max(0,this.shake-dt*24)
  this.ox=w/2+sin(t*120)*this.shake;this.oy=h*(this.portrait?.494:.52)+cos(t*184)*this.shake
  c.setTransform(this.dpr,0,0,this.dpr,0,0);this.floor()
  let visible=[]
  for(let u of g.units){
   if(u.drawX||u.drawZ){const decay=Math.exp(-dt*18);u.drawX*=decay;u.drawZ*=decay}
   let [x,y]=this.world(u.x+(u.drawX||0),u.z+(u.drawZ||0))
   if(x<-3*s||x>w+3*s||y<-2*s||y>h+5*s)continue
   let b=u.base
   if(u.hp<=0){
    if(b){this.glow(x,y,1.95*s,'#230f17',.99,.76,false);this.ring(x,y,s*1.26,'#413e39',s*.14,.7)}
    continue
   }
   let q=u.hero?u===p?1.12:1:b?1:u.elite?1.35:.93
   let radius=s*(b?2.64:u.hero?1.18:.74)*q
   this.glow(x+radius*.22,y+radius*.1,radius,'#0b0c1a',.99,.6,false)
   this.glow(x,y,radius*.73,'#120b1c',.92,.57,false)
   if(b){
    this.glow(x,y,s*2.7,team[u.team],.25,.8)
    this.ring(x,y,s*(u.kind===9?1.87:1.57),team[u.team],1.9,.7)
    if(u.team!==p.team&&dist(p,u)<u.range+1.5&&p.hp>0){
     this.ring(x,y,u.range*s,'#fd3433',2.2,.78);c.fillStyle='#f5383221';c.beginPath();c.ellipse(x,y,u.range*s,u.range*s*pitch,0,0,tau);c.fill()
    }
   }
   if(u===p){
    this.glow(x,y,s*1.6,'#00bcff',.5,pitch)
    this.ring(x,y,s*.986,'#003552',4,.82)
    this.ring(x,y,s*.985,'#5bffff',2.6);this.ring(x,y,s*1.078,'#f5ffff',1.3)
    for(let i=0;i<4;i++)this.sparkle(x+s*1.04*cos(t+i*1.57),y+s*.82*sin(t+i*1.57),4,gold)
    if(g.recall>0){this.ring(x,y,1.35*s,'#fff1bc',5,1,1-g.recall/3);this.glow(x,y-s,1.2*s,'#01eeff',.55,2)}
   }else if(u===g.focus||u===this.hover)this.ring(x,y,s*(u.r+.27),'#ff242c',3)
   if(u.hero&&u.slow>0)this.ring(x,y,s*.72,'#41eeff',3,.86)
   visible.push({u,x,y,q})
  }
  if(g.goal&&p.hp>0){
   let [x,y]=this.world(g.goal.x,g.goal.z)
   this.ring(x,y,s*.35,'#73ff97',2.4);this.sparkle(x,y,8,'#aeff75')
  }
  for(let a of g.zones){
   let [x,y]=this.world(a.x,a.z),col=a.u===p?['#67e2ff','#ffc45f','#d279ff','#ff6836'][p.skin]:team[a.u.team],r=a.r*s
   c.beginPath();c.ellipse(x,y,r,r*pitch,0,0,tau);c.fillStyle=col+'4a';c.fill()
   this.ring(x,y,r,col,3);this.ring(x,y,r*(1-a.delay/a.total),col,4)
   this.glow(x,y,r,col,.58)
  }
  if(this.aim&&p.hp>0){
   let [x,y]=this.world(p.x,p.z),[x2,y2]=this.world(this.aim.x,this.aim.z)
   c.strokeStyle='#c9ffffaa';c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
   this.ring(x2,y2,s*(this.aim.i===3?[3.24,3.8,2.19,2.7][p.skin]:.45),'#fff',2)
  }
  visible.sort((a,b)=>a.y-b.y)
  for(let {u,x,y,q} of visible){
   let stride=u.moving?sin(u.walk):0
   let yy=y-(Math.abs(stride)*.091+.025*sin(t*3+u.id))*s
   this.model(u.skin??u.appearance??u.kind,u.team,u.angle+this.yaw,x,u.base?y:yy,s*q,stride,u.swing,u.flash)
   if(u.base){
    let core=u.kind===9,cy=y-(core?3.02:4.06)*lift*s+sin(t*2+u.id)*s*.085,r=s*(core?1.39:1)
    this.glow(x,cy,r*1.31,u.team?"#ff273d":"#14abff",.88)
    this.model(10,u.team,t*.69,x,cy,r)
    this.glow(x,cy-r*.16,r*.62,u.team?'#ff4a29':'#42eaff',.77)
    this.sparkle(x-r*.12,cy-r*.46,5+3*sin(t*2), '#fff')
    for(let j=0;j<9;j++){
     let f=(t*.48+j*.271)%1
     this.sparkle(x+cos(j*17+t)*r*.74,cy+r*(.6-1.62*f),sin(f*Math.PI)*3,team[u.team])
    }
   }
   if(u.shield>0){
    this.ring(x,y-.83*s,1.19*s,'#59ffec',2.7)
    this.glow(x,y-.8*s,1.56*s,'#1ef4e3',.49)
   }
   if(u.stun>0)for(let j=0;j<3;j++)this.sparkle(x+s*.41*cos(t*5+j*2),y-s*1.74+s*.1*sin(t*5+j*2),6,gold)
  }
  for(let a of g.shots){
   let [x,y]=this.world(a.x,a.z,a.y),angle=a.t?Math.atan2(a.t.x-a.x,a.t.z-a.z):Math.atan2(a.dx,a.dz)
   let [X,Y]=this.world(a.x-sin(angle),a.z-cos(angle),a.y),col=a.pierce?['#65dfff','#ffc75f','#da85ff','#ff6732'][a.u.skin]:team[a.u.team]
   let width=s*(a.pierce?.166:a.u.base?.119:.079)
   c.save();c.globalCompositeOperation='lighter'
   let gr=c.createLinearGradient(X,Y,x,y);gr.addColorStop(0,col+'00');gr.addColorStop(1,col)
   c.lineWidth=width*1.38;c.strokeStyle=gr;c.beginPath();c.moveTo(X,Y);c.lineTo(x,y);c.stroke()
   this.glow(x,y,width*4,col,.76)
   c.fillStyle='#fff';c.beginPath();c.arc(x,y,width*.8,0,tau);c.fill();c.restore()
  }
  this.fx=this.fx.filter(a=>(a.age+=dt)<a.life)
  for(let e of this.fx)if(e.type!=='number')this.effect(e)
  c.fillStyle=this.gradient;c.fillRect(0,0,w,h)
  if(p.hp<p.max*.29&&p.hp>0){c.strokeStyle='#c51b30ab';c.shadowBlur=46;c.shadowColor='#ff1531';c.lineWidth=9;c.strokeRect(0,0,w,h);c.shadowBlur=0}
  const labels=[]
  const scale=clamp(s/52,this.mobile?.58:.77,1.24)
  for(let {u,x,y,q} of visible.slice().reverse()){
   let baseY=y-s*(u.base?3.55:(u.hero?2.04:1.14)*q)
   let width=(u.base?108:u.hero?u===p?120:100:42)*scale,high=(u.hero?31:13)*scale
   let edge=width/2+4
   if(x<0||x>w||baseY<0)continue
   x=clamp(x,edge,w-edge)
   let shift=baseY
   for(let l of labels)if(Math.abs(x-l.x)<(width+l.w)*.5&&shift<l.y+high*.44&&shift>l.y-l.high)shift=l.y-l.high-2
   if(!u.hero&&!u.base&&baseY-shift>s*.44)continue
   this.label(u,g,x,shift)
   labels.push({x,y:shift,w:width,high})
  }
  for(let e of this.fx)if(e.type==='number')this.effect(e)
  this.minimap(g)
 }
 effect(e){
  let {ctx:c,s}=this,k=e.age/e.life,[x,y]=this.world(e.x,e.z),col=team[e.team]
  c.save();c.globalAlpha=1-k
  if(e.type==='number'){
   let text=e.block?'Escudo':e.value
   c.font='800 '+(e.heavy?21:16)+'px Inter';c.lineWidth=3.4;c.strokeStyle='#231421';c.fillStyle=e.block?'#aaffff':e.team?e.heavy?'#ffe580':'white':'#ff8776'
   c.textAlign='center';x+=s*e.offset;y-=s*(1.36+k*1.43);c.strokeText(text,x,y);c.fillText(text,x,y)
  }else if(e.type==='slash'){
   let a=e.angle+this.yaw,r=s*(.66+k*.67)
   c.translate(x,y-.65*s);c.scale(1,pitch);c.beginPath();c.arc(0,0,r,Math.PI/2-a-1.21+k,Math.PI/2-a+.21+k)
   c.lineWidth=6*(1-k);c.strokeStyle=col;c.stroke();c.lineWidth=2;c.strokeStyle='#fff';c.stroke()
  }else if(e.type==='trail'){this.glow(x,y-s*.91,s*1.24,'#ad54ff',1-k)}
  else {
   if(e.type==='level'||e.big&&e.type==='blast')col='#ffb22c'
   if(e.type==='impact'||e.type==='shot')y-=s*.7
   if(e.type==='cast')col=['#55dbff','#31ffe9','#bd46ff','#ffbe4b','#68bbff','#65ff7e'][e.i]
   let r=s*(e.r||((e.type==='death'||e.type==='level'||e.type==='cast')?1.42:.64))
   this.glow(x,y,r*(1+k),col,1-k)
   if(e.type!=='shot'){
    this.ring(x,y,r*Math.sqrt(k),col,4*(1-k),1-k)
    for(let i=0;i<13;i++){let a=i*2.4,d=(i%4+2)*.29*r*k
     this.sparkle(x+cos(a)*d,y+sin(a)*d*.77-k*r*.76,6*(1-k),i%2?'#fff':col)}
   }
  }
  c.restore()
 }
 minimap(g){
  let c=this.mini;c.setTransform(2,0,0,2,0,0);c.fillStyle='#062c30';c.fillRect(0,0,200,200)
  c.save();c.translate(100,100);c.rotate(-.735)
  c.drawImage(garden,-133,-94,266,196)
  c.fillStyle='#031d26a9';c.fillRect(-150,-150,300,300)
  c.fillStyle='#bda96a66';c.fillRect(-108,-18,216,36)
  for(let u of [...g.units].sort((a,b)=>Number(a.hero)-Number(b.hero)||(a===g.player?1:-1))){
   if(u.hp<=0)continue
   let x=u.x*5.13,y=u.z*5.13,col=u===g.player?'#7fff69':team[u.team],r=u.base?(u.kind===9?11:7):u.hero?6:2.75
   c.fillStyle=col;c.strokeStyle='#001729';c.lineWidth=u.hero?2.3:1.4
   c.beginPath();if(u.base)c.rect(x-r,y-r,r*2,r*2);else c.arc(x,y,r,0,tau);c.fill();c.stroke()
   if(u===g.player||u.base){c.beginPath();c.arc(x,y,r*.48,0,tau);c.fillStyle='white';c.fill()}
  }
  c.strokeStyle='#fff9';c.lineWidth=1.5;c.translate(this.focus*5.13,this.centerZ*5.13);c.rotate(this.yaw)
  let w=this.w/this.s*5.13,h=this.h/(pitch*this.s)*5.13;c.strokeRect(-w/2,-h/2,w,h);c.restore()
 }
}
