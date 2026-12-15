export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const spells=[
 ['Lança estelar','Uma rajada de gelo atravessa os inimigos e reduz a velocidade deles.',4,32],
 ['Égide lunar','Absorve dano por 4 s e recupera parte da sua vida.',11,55],
 ['Salto astral','Avança rapidamente na direção escolhida e fere quem estiver no caminho.',7,35],
 ['Supernova','Após um breve sinal, uma estrela explode na área escolhida e atordoa os inimigos.',26,100],
 ['Retorno','Volta à sua base após 3 s. Movimento e dano interrompem o retorno.',0,0],
 ['Poção vital','Restaura 35% da vida máxima e 100 de mana. Compre mais na loja.',15,0]
]
export const kits=[spells,[
 ['Abalo','Lança uma onda curta que atordoa por 0,65 s.',5,35],
 ['Muralha solar','Protege Bastion e concede um escudo aos aliados próximos por 4 s.',12,60],
 ['Investida','Avança e atordoa oponentes no caminho por 0,6 s.',8,35],
 ['Queda do sol','Atinge uma área larga e atordoa por 1,85 s.',28,95],...spells.slice(4)
],[
 ['Leque de sombras','Dispara três flechas em leque que podem acertar o mesmo alvo.',4,35],
 ['Pulso veloz','Cria uma barreira e acelera os ataques básicos por 4 s.',11,50],
 ['Passo do eclipse','Salta até 5 unidades e deixa uma armadilha que causa lentidão.',7,35],
 ['Chuva de ametista','Três ondas de energia varrem a rota e desaceleram os inimigos.',25,95],...spells.slice(4)
],[
 ['Corte ardente','Golpe em arco que fere todos os adversários à frente.',3,28],
 ['Pacto de cinzas','Ganha uma barreira e recupera 24% do dano causado por 4 s.',12,55],
 ['Rastro de fogo','Dispara em frente e queima os inimigos pelo caminho.',6,40],
 ['Última brasa','Explode após 0,48 s. Causa 65% mais dano contra heróis com menos de 40% de vida.',24,100],...spells.slice(4)
]]
export const shop=[
 ['Orbe celeste','+25% de dano em golpes e magias',350,8],
 ['Passos do vento','+18% de velocidade de movimento',250,9],
 ['Coração rubro','+320 de vida máxima e +5 de regeneração por segundo',300,10],
 ['Poção vital','Uma carga extra para curar durante o combate',100,11]
]
export const champions=[
 {name:'Astra',role:'Maga',style:'Congela a rota à distância e atordoa grupos com a Supernova.',model:0,range:5.75,speed:4.8,hp:1100,atk:77,delay:.88,q:1,w:1,e:1,r:1},
 {name:'Bastion',role:'Guardião',style:'Protege a linha de frente com armadura pesada e escudo reforçado.',model:1,range:1.85,speed:4.35,hp:1630,atk:125,delay:.91,q:.82,w:1.8,e:1.1,r:.86},
 {name:'Nix',role:'Atiradora',style:'Combina disparos velozes com saltos de longo alcance.',model:2,range:6.32,speed:5.1,hp:925,atk:68,delay:.62,q:1.1,w:.74,e:1.18,r:.8},
 {name:'Kael',role:'Duelista',style:'Atravessa a defesa com um salto incendiário e golpes de perto.',model:3,range:1.98,speed:5.25,hp:1290,atk:122,delay:.76,q:.89,w:.9,e:1.94,r:.98}
]
function controls(){return {gold:350,bought:[0,0,0,2],cd:spells.map(()=>0),mv:{x:0,z:0},goal:null,focus:null,recall:0,dash:null}}
const stats=[ // nome, vida, dano, alcance, velocidade, intervalo
 ['Astra',1100,77,5.75,4.8,.88],['Bastion',1260,69,1.26,3.35,1.02],['Nix',805,56,4.55,3.52,1.05],
 ['Kael',1020,72,1.65,3.75,.95],['Vesper',835,54,4.65,3.52,1.05],['Orion',1220,67,1.25,3.33,1.02],
 ['Guarda',315,25,1.1,2.35,1.15],['Místico',205,22,3.65,2.18,1.32],['Torre',2650,150,5.35,0,1.17],['Núcleo',3400,105,4.6,0,1.28]
]
const lineDist=(a,b,t)=>{
 let x=b.x-a.x,z=b.z-a.z,k=clamp(((t.x-a.x)*x+(t.z-a.z)*z)/(x*x+z*z||1),0,1)
 return Math.hypot(a.x+x*k-t.x,a.z+z*k-t.z)
}
export const home=t=> t?19.5:-19.5
export const edge=4.46
export class Battle {
 constructor(){
  this.t=0;this.score=[0,0];this.end=-1;this.next=6;this.n=0;this.wave=1
  this.units=[];this.shots=[];this.zones=[];this.events=[]
  this.add(0,0,-3.26,1.13)
  this.add(1,0,-5.15,-2.15);this.add(2,0,-6.38,2.53)
  this.add(3,1,3.23,-1.13);this.add(4,1,5.96,-2.5);this.add(5,1,5.1,2.2)
  this.heroes=this.units.slice()
  this.select(0,0)
  this.slot=0
  this.towers=[this.add(8,0,-9,-1.18),this.add(8,1,9,1.18)]
  this.cores=[this.add(9,0,-17.4,0),this.add(9,1,17.4,0)]
  this.spawn(true)
 }
 get player(){return this.heroes[this.slot]}
 varyBots(){
  const taken=new Set(this.heroes.filter(h=>h.pilot).map(h=>h.skin))
  const spare=[0,1,2,3,4,5].filter(i=>!taken.has(i)&&this.heroes[i].pilot)
  for(const h of this.heroes){
   if(h.pilot||!taken.has(h.kind)||!spare.length)continue
   // Keep the bot's combat role, only change the duplicated appearance and name.
   const look=spare.shift()
   h.appearance=look;h.name=stats[look][0]
  }
 }
 select(index,hero,nick){
  let p=this.heroes[index],c=champions[hero]
  Object.assign(p,{mana:420,maxMana:420,xp:0,power:1,pilot:controls(),nick:nick||'',name:nick||c.name,skin:hero,range:c.range,speed:c.speed,hp:c.hp,max:c.hp,atk:c.atk,delay:c.delay,human:true})
 }
 add(kind,team,x,z){
  const [name,hp,atk,range,speed,delay]=stats[kind],hero=kind<6,base=kind>=8
  let u={kind,team,x,z,name,hp,max:hp,atk,range,speed,delay,hero,base,id:++this.n,r:base?(kind===9?1.36:1.09):hero?.53:.34,lane:z,dir:team?-1:1,angle:team?-1.88:1.25,
   cd:.32+((this.n*13)%6)*.08,spell:2+(kind%3)*.7,walk:0,moving:false,swing:0,flash:0,slow:0,stun:0,respawn:0,guard:0,shield:0,level:1,k:0,d:0,a:0,aggro:0,last:-100,lastHero:null,assists:new Map()}
  this.units.push(u);return u
 }
 spawn(first=false){
  for(let team=0;team<2;team++){
   let d=team?1:-1
   const siege=!first&&(this.towers[1-team].hp<=0||this.wave>=11);for(let i=0;i<(siege?4:3);i++){
    let z=(first?[-2.6,-.35,2.54]:[-1.85,1.85,0,.7])[i]*-d
    let min=this.add((first?i===0:i===2)?7:6,team, d*(first?[2.9,.91,1.12][i]:[15.48,15.48,16,14.2][i]),z)
    min.max=min.hp*=1+Math.min(this.wave-1,12)*.08;min.atk*=1+(this.wave-1)*.13;if(i===3){
     min.max=min.hp*=this.towers[1-team].hp<=0?2.65:2.2
     min.atk*=1.8;min.r=.5;min.elite=true
    }
   }
  }
 }
 event(type,u,more={}){this.events.push({type,x:u.x,z:u.z,team:u.team,...more})}
 say(text,team=0){this.event('text',this.player,{text,team,only:/^(Mana|Vida|Compre|Destrua)/.test(text)?this.player.id:0})}
 valid(u,t){return t&&t.hp>0&&t.team!==u.team&&!(t.kind===9&&this.towers[t.team].hp>0)}
 target(u,range=u.range,prefer=false){
  let best=null,score=Infinity
  for(let t of this.units){
   if(!this.valid(u,t))continue
   let d=dist(u,t)-t.r
   if(d>range)continue
   let w=d+(t.base?.48:0)-(u.base&&!t.hero?5:0)-(prefer&&t.hero?5:0)+(t.hp/t.max)*.32
   if(w<score){score=w;best=t}
  }
  return best
 }
 buy(i){
  if(!shop[i]||this.end>=0||this.gold<shop[i][2]||this.bought[i]>=(i===3?5:3))return false
  let p=this.player
  this.gold-=shop[i][2];this.bought[i]++
  if(i===0)p.power+=.25
  if(i===1)p.speed+=champions[p.skin].speed*.18
  if(i===2){p.max+=320;if(p.hp>0)p.hp+=320}
  return true
 }
 earn(g,xp,u){
  this.gold+=g;let p=this.player
  if(p.level>=10)return
  p.xp+=xp
  while(p.xp>=this.needed()&&p.level<10){
   p.xp-=this.needed();p.level++;p.atk+=9;p.max+=112;p.maxMana+=24;p.mana=p.maxMana
   if(p.hp>0){p.hp=Math.min(p.max,p.hp+230);this.event('level',p)}
   this.event('text',p,{text:'Nível '+p.level+'  ·  '+p.name,only:p.id})
  }
 }
 needed(){return this.player.level*65+85}
 hurt(t,raw,u){
  if(this.end>=0||!this.valid(u,t))return
  const p=this.player
  if(t.pilot)t.pilot.recall=0
  let dmg=raw*(u.power||1)*(u.kind>=6&&u.kind<8&&t.base?2.2:1)
  let block=Math.min(t.shield,dmg);t.shield-=block;dmg-=block
  if(u.hero&&t.hero){t.assists.set(u,this.t);t.lastHero=u}
  if(u.skin===3&&u.fury>0&&u.hp>0&&!t.base)u.hp=Math.min(u.max,u.hp+.24*Math.min(t.hp,dmg))
  t.hp=Math.max(0,t.hp-dmg);t.last=this.t;t.flash=.105
  if(t.pilot||u.pilot||u.base||t.base)this.event('number',t,{source:u.id,victim:t.id,value:Math.round(dmg),block:block>0,heavy:raw>100})
  if(t.hp>0)return
  this.event('death',t,{big:t.base||t.hero})
  if(t.hero){
   t.respawn=6+Math.min(8,this.t*.04);t.d++;this.score[u.team]++
   let credit=u.hero?u:(this.t-t.assists.get(t.lastHero)<6?t.lastHero:null)
   if(credit)credit.k++
   for(let [a,ts] of t.assists)if(a!==credit&&this.t-ts<7)a.a++
   this.say((credit||u).name+' eliminou '+t.name,u.team)
   this.reward(u,t,credit)
   if(t.pilot)Object.assign(t.pilot,{goal:null,focus:null,recall:0,dash:null,mv:{x:0,z:0}})
  }else if(t.kind===9){
   this.end=u.team;this.event('end',u)
  }else if(t.kind===8){
   this.reward(u,t)
   this.say(t.team?'Torre vermelha destruída!':'Torre azul destruída!',u.team)
  }else this.reward(u,t)
  if(this.siege&&!t.base){
   const target=this.towers[t.team].hp>0?this.towers[t.team]:this.cores[t.team]
   this.hurt(target,t.hero?610:105,this.cores[u.team])
  }
 }
 reward(u,t,credit){
  let saved=this.slot
  for(let i=0;i<6;i++){
   let h=this.heroes[i]
   if(!h.pilot||h.team!==u.team)continue
   this.slot=i
   if(t.hero)this.earn(credit===h?170:90,125,t)
   else if(t.base)this.earn(320,205,t)
   else if(dist(t,h)<11&&h.hp>0)this.earn(u===h?48:26,u===h?45:34,t)
  }
  this.slot=saved
 }
 attack(u,t){
  u.angle=Math.atan2(t.x-u.x,t.z-u.z);u.cd=u.delay*(u.haste>0?.62:1);u.swing=.32
  if(u.range<2){this.hurt(t,u.atk,u);this.event('slash',u,{angle:u.angle})}
  else this.shots.push({u,t,x:u.x,z:u.z,y:u.base?3.1:u.hero?1.48:.84,speed:u.base?9:12,dmg:u.atk})
  if(u.pilot||u.base)this.event('shot',u,{big:u.base})
 }
 move(x,z,focus){
  let p=this.player
  if(p.hp<=0||this.end>=0)return
  if(focus?.kind===9&&!this.valid(p,focus)){this.say('Destrua a torre primeiro',1);return}
  this.focus=focus||null;this.goal=focus?null:{x:clamp(x,-20,20),z:clamp(z,-edge,edge)}
  this.recall=0
 }
 cast(i,aim){
  let p=this.player,s=kits[p.skin][i],c=champions[p.skin]
  if(!s||this.end>=0||p.hp<=0||this.cd[i]>0||p.stun>0||this.dash)return false
  if(p.mana<s[3]){this.say('Mana insuficiente',1);return false}
  if(i===5&&!this.bought[3]){this.say('Compre poções na loja');return false}
  if(i===5&&p.hp>=p.max&&p.mana>=p.maxMana){this.say('Vida e mana completas');return false}
  let t=aim||(this.valid(p,this.focus)?this.focus:this.target(p,8.4,true))||{x:p.x+4*p.dir,z:p.z}
  if(i===2&&!aim)t=Math.hypot(this.mv.x,this.mv.z)>.1?{x:p.x+4*this.mv.x,z:p.z+4*this.mv.z}:this.goal||{x:p.x+4*p.dir,z:p.z}
  let l=dist(p,t)||1,dx=(t.x-p.x)/l,dz=(t.z-p.z)/l
  if([0,2,3].includes(i)){p.angle=Math.atan2(dx,dz);p.swing=.32}
  this.cd[i]=s[2];p.mana-=s[3];this.recall=0
  this.event('cast',p,{i})
  let hero=p.skin
  const zone=(x,z,r,delay,dmg,effect)=>this.zones.push({u:p,x,z,r,delay,total:delay,dmg,effect})
  if(i===0){
   const dmg=(174+20*p.level)*c.q
   if(hero===3){
    this.event('slash',p,{angle:p.angle})
    for(let v of this.units)if(this.valid(p,v)&&dist(p,v)<3.1+v.r&&((v.x-p.x)*dx+(v.z-p.z)*dz)>.08*dist(p,v)){
     this.hurt(v,dmg*1.32,p);this.event('impact',v,{team:p.team})
    }
   }else for(let a of hero===2?[-.243,0,.243]:[0]){
    let speed=hero===1?13:hero===2?19:16
    this.shots.push({x:p.x,z:p.z,y:1,dx:dx*Math.cos(a)-dz*Math.sin(a),dz:dz*Math.cos(a)+dx*Math.sin(a),life:hero===1?.43:hero===2?.51:.61,speed,u:p,pierce:new Set(),dmg:dmg*(hero===2?.57:1)})
   }
  }
  if(i===1){
   p.guard=4;p.shield=(235+p.level*32)*c.w
   if(hero===0)p.hp=Math.min(p.max,p.hp+85+p.level*15)
   if(hero===1)for(let ally of this.heroes){
    if(ally===p||ally.team!==p.team||ally.hp<=0||dist(p,ally)>5.5)continue
    ally.guard=4;ally.shield=Math.max(ally.shield,p.shield*.55)
    this.event('level',ally)
   }
   if(hero===2)p.haste=4
   if(hero===3)p.fury=4
  }
  if(i===2){
   this.goal=null;this.focus=null
   this.dash={dx,dz,left:Math.min(hero===2?5:3.85,l),hit:new Set()}
   if(hero===2)zone(p.x,p.z,1.94,.61,66+7*p.level,'snare')
  }
  if(i===3){
   const dmg=(395+p.level*50)*c.r
   const place=(d,r,duration,amount,effect)=>zone(p.x+dx*d,p.z+dz*d,r,duration,amount,effect)
   if(hero===2){
    const center=clamp(l,2.2,8.4)
    for(let j=-1;j<=1;j++)place(center+j*2.16,2.19,.69+.23*j,dmg*.61,'snare')
   }else if(hero===3)place(Math.min(l,5.8),2.7,.48,dmg,'execute')
   else if(hero===1)place(Math.min(l,7.4),3.8,.91,dmg,'sun')
   else place(Math.min(l,8.4),3.24,.86,dmg,'stars')
  }
  if(i===4){this.recall=3;this.goal=null;this.focus=null}
  if(i===5){p.hp=Math.min(p.max,p.hp+.35*p.max);p.mana=Math.min(p.maxMana,p.mana+100);this.bought[3]--}
  return true
 }
 walk(u,x,z,dt){
  let l=Math.hypot(x,z)
  if(l<.08||u.stun>0)return
  if(!u.pilot||this.goal||this.focus&&!this.mv.x&&!this.mv.z){for(let b of [this.towers[u.team],this.cores[u.team]])if(b.hp>0&&dist(b,u)<b.r+u.r+.52&&(b.x-u.x)*x>0&&Math.abs(u.z-b.z)<b.r+u.r){z=(u.z>b.z?1:-1)*Math.abs(x)*1.5;l=Math.hypot(x,z)}}
  let d=Math.min(l,u.speed*dt*(u.slow>0?.47:1))
  u.angle=Math.atan2(x,z);u.x+=x/l*d;u.z+=z/l*d;u.walk+=d*4.4;u.moving=true
 }
 control(p,dt){
  this.cd=this.cd.map(c=>Math.max(0,c-dt))
  if(p.stun>0)return
  if(this.dash){
   let d=this.dash,k=Math.min(d.left,dt*25);d.left-=k
   p.x+=d.dx*k;p.z+=d.dz*k;this.event('trail',p)
   for(let t of this.units)if(this.valid(p,t)&&!d.hit.has(t)&&dist(p,t)<1.1+t.r){d.hit.add(t);if(p.skin===1&&!t.base)t.stun=Math.max(t.stun,.6);this.hurt(t,(115+p.level*14)*champions[p.skin].e,p)}
   if(d.left<=0)this.dash=null
   return
  }
  if(Math.hypot(this.mv.x,this.mv.z)>.05){
   this.goal=null;this.focus=null;this.recall=0;this.walk(p,this.mv.x,this.mv.z,dt)
  }
  if(this.recall>0){
   this.recall-=dt
   if(this.recall<=0){p.x=home(p.team);p.z=0;this.event('level',p);this.recall=0}
   return
  }
  if(!this.valid(p,this.focus))this.focus=null
  let f=this.focus
  if(this.goal){
   if(dist(p,this.goal)<.1)this.goal=null
   else this.walk(p,this.goal.x-p.x,this.goal.z-p.z,dt)
  }else if(f&&!p.moving&&dist(p,f)-f.r>p.range-.04)this.walk(p,f.x-p.x,f.z-p.z,dt)
  if(p.cd<=0&&p.stun<=0){
   let t=f&&dist(p,f)-f.r<=p.range?f:this.target(p,p.range,true)
   if(t)this.attack(p,t)
  }
 }
 bot(u,dt){
  let h=u.hero,weak=h&&u.hp<u.max*.23,homeX=home(u.team)
  if(h&&(weak||u.retreat&&u.hp<u.max*.84)){
   u.retreat=true;this.walk(u,homeX-u.x,u.lane*.66-u.z,dt);return
  }
  u.retreat=false
  let t=this.target(u,u.range,h)
  if(!u.base&&h){
   let b=this.towers[1-u.team].hp>0?this.towers[1-u.team]:this.cores[1-u.team]
   let off=dist(u,b)-b.range
   if(this.wave<11&&off<.76&&!this.units.some(a=>a.team===u.team&&a.hp>0&&!a.hero&&!a.base&&dist(a,b)<b.range+.18)&&u.hp<u.max*.8){
    this.walk(u,-u.dir*2,u.lane-u.z,dt);return
   }
  }
  if(t){
   if(u.cd<=0)this.attack(u,t)
   if(h&&u.spell<=0&&!t.base){
    u.spell=7.3+(u.kind%3)
    this.zones.push({u,x:t.x,z:t.z,r:1.53,delay:.95,total:.95,dmg:78+u.level*11})
   }
  }else if(!u.base){
   let enemy=this.target(u,h?6.4:4.8,h)
   if(enemy)this.walk(u,enemy.x-u.x,enemy.z-u.z,dt)
   else this.walk(u,u.dir*3,u.lane-u.z,dt)
  }
 }
 step(dt){
  if(this.end>=0)return
  this.t+=dt;const saved=this.slot;for(let h of this.heroes)if(h.pilot)h.pilot.gold+=3.5*dt
  if(this.t>=180&&!this.siege){this.siege=true;this.say('Cerco final! Abates atingem estruturas.')}
  if(this.t>=this.next){
   this.wave++
   if(this.wave===11)this.say('Tropas de cerco nas duas equipes!')
   this.spawn()
   this.next+=this.wave>=11?10:13.5
  }
  for(let u of this.units){
   if(u.pilot)this.slot=u.id-1
   u.moving=false
   for(let k of ['cd','swing','flash','slow','stun','guard','spell'])u[k]=Math.max(0,u[k]-dt)
   if(!u.guard)u.shield=0
   if(u.haste>0)u.haste-=dt
   if(u.fury>0)u.fury-=dt
   if(u.hp<=0){
    if(u.hero&&(u.respawn-=dt)<=0){
     u.hp=u.max;u.x=home(u.team);u.z=u.lane*.64;u.assists.clear();u.lastHero=null;u.angle=u.team?-1.6:1.6
     if(u.pilot)u.mana=u.maxMana
     this.event('level',u)
    }else{if(u.pilot)this.cd=this.cd.map(c=>Math.max(0,c-dt));continue}
   }
   if(u.hero){
    let safe=Math.abs(u.x-home(u.team))<2.9
    if(!u.pilot&&u.level<Math.min(10,1+Math.floor(this.t/23))){u.level++;u.max+=92;u.hp+=92;u.atk+=8}
    u.hp=Math.min(u.max,u.hp+(safe?u.max*(this.t-u.last>2?.28:.04):(this.t-u.last>4?u.max*.015:1)+(u.pilot?this.bought[2]*5:0))*dt)
    if(u.pilot)u.mana=Math.min(u.maxMana,u.mana+(safe?138:7)*dt)
   }
   if(u.pilot&&!u.autoplay)this.control(u,dt)
   else if(u.stun<=0)this.bot(u,dt)
  }
  for(let u of this.units){
   if(u.hp<=0||u.base)continue
   for(let v of this.units){
    if(u===v||v.hp<=0)continue
    let d=dist(u,v),s=(u.r+v.r)*(v.base?.96:.94)
    if(d<s&&d>0){
     let k=(s-d)/d*(v.base?1:Math.min(.5,dt*12))
     u.x+=(u.x-v.x)*k;u.z+=(u.z-v.z)*k
    }
   }
   u.x=clamp(u.x,-20,20);u.z=clamp(u.z,-edge,edge)
  }
  this.slot=saved
  this.shots=this.shots.filter(s=>{
   let a=s.speed*dt,t=s.t
   if(s.pierce){
    let old={x:s.x,z:s.z};s.x+=a*s.dx;s.z+=a*s.dz
    for(let v of this.units)if(this.valid(s.u,v)&&!s.pierce.has(v)&&lineDist(old,s,v)<v.r+.49){
     s.pierce.add(v)
     if(s.u.skin===0)v.slow=2.1
     if(s.u.skin===1&&!v.base)v.stun=Math.max(v.stun,.65)
     this.hurt(v,s.dmg,s.u);this.event('impact',v,{ice:s.u.skin===0,team:s.u.team})
    }
    return (s.life-=dt)>0
   }
   if(!this.valid(s.u,t))return false
   let l=dist(s,t)
   if(l<=a+.14){this.hurt(t,s.dmg,s.u);this.event('impact',t,{team:s.u.team});return false}
   s.x+=(t.x-s.x)*a/l;s.z+=(t.z-s.z)*a/l;s.y+=((t.base?2:t.hero?1:.47)-s.y)*a/l;return true
  })
  this.zones=this.zones.filter(a=>{
   if((a.delay-=dt)>0)return true
   this.event('blast',a,{big:a.u===this.player,team:a.u.team,r:a.r})
   for(let t of this.units)if(this.valid(a.u,t)&&dist(a,t)<a.r+t.r*.55){
    const finish=a.effect==='execute'&&t.hero&&t.hp<t.max*.4
    this.hurt(t,a.dmg*(t.base?.68:finish?1.65:1),a.u)
    if(!t.base&&a.effect==='snare')t.slow=Math.max(t.slow,1.72)
    else if(!t.base&&a.u.pilot&&a.effect!=='execute')t.stun=Math.max(t.stun,a.u.skin===1?1.85:1.45)
   }
   return false
  })
  this.units=this.units.filter(u=>u.hp>0||u.hero||u.base)
 }
}

for (let key of Object.keys(controls()))Object.defineProperty(Battle.prototype,key,{
 get(){return this.player.pilot[key]},set(value){this.player.pilot[key]=value}
})
// Entity references are compact IDs on the wire, including projectiles and delayed spells.
export function pack(g){
 const fields=['t','score','end','next','n','wave','siege']
 let data=Object.fromEntries(fields.map(k=>[k,g[k]]))
 data.units=g.units.map(u=>({...u,lastHero:u.lastHero?.id||null,assists:u.hero?[...u.assists].map(([h,t])=>[h.id,t]):undefined,pilot:u.pilot?{
   ...u.pilot,focus:u.pilot.focus?.id||null,dash:u.pilot.dash?{...u.pilot.dash,hit:[...u.pilot.dash.hit].map(v=>v.id)}:null
 }:undefined}))
 data.shots=g.shots.filter(s=>s.pierce||s.t.hp>0).map(s=>({...s,u:s.u.id,t:s.t?.id,pierce:s.pierce?[...s.pierce].map(v=>v.id):undefined,owner:g.units.includes(s.u)?undefined:{id:s.u.id,team:s.u.team,kind:s.u.kind,atk:s.u.atk,hero:false,base:false}}))
 data.zones=g.zones.map(z=>({...z,u:z.u.id}))
 return data
}
export function restore(data,slot=0){
 const g=Object.assign(Object.create(Battle.prototype),data,{slot,events:[]})
 let ids=new Map(g.units.map(u=>[u.id,u])),find=id=>ids.get(id)
 g.heroes=g.units.slice(0,6);g.towers=g.units.slice(6,8);g.cores=g.units.slice(8,10)
 for(let u of g.units){
   u.lastHero=find(u.lastHero);u.assists=new Map((u.assists||[]).map(([id,t])=>[find(id),t]))
   if(u.pilot){
     u.pilot.focus=find(u.pilot.focus)
     let d=u.pilot.dash
     if(d)d.hit=new Set(d.hit.map(find).filter(Boolean))
   }
 }
 for(let s of g.shots){s.u=find(s.u)||s.owner;s.t=find(s.t);if(s.pierce)s.pierce=new Set(s.pierce.map(find).filter(Boolean))}
 for(let a of g.zones)a.u=find(a.u)
 return g
}
export function multiplayer(players){
 const g=new Battle()
 delete g.heroes[0].pilot;delete g.heroes[0].human;delete g.heroes[0].skin
 for(let [i,h] of g.heroes.entries()){
   if(i>=3){
    const base=g.heroes[i-3]
    Object.assign(h,{x:-base.x,z:-base.z,lane:-base.lane})
    h.angle=base.angle-Math.PI
   }
 }
 for(let member of players)g.select(member.slot,member.hero,member.name)
 g.varyBots()
 g.slot=players[0].slot
 return g
}
export function execute(g,slot,cmd){
 const save=g.slot
 if(!g.heroes[slot]?.pilot||!Array.isArray(cmd))return
 g.slot=slot
 const [op,x,z,id]=cmd
 if(op==='dir'&&Number.isFinite(x)&&Number.isFinite(z)){
   let len=Math.max(1,Math.hypot(x,z));g.mv={x:x/len,z:z/len}
 }else if(op==='move'&&Number.isFinite(x)&&Number.isFinite(z)){
  let focus=g.units.find(u=>u.id===id&&u.team!==g.player.team)
  g.move(x,z,focus)
 }else if(op==='cast'&&Number.isInteger(x)&&x>=0&&x<6){
   g.cast(x,Number.isFinite(z)&&Number.isFinite(id)?{x:clamp(z,-32,32),z:clamp(id,-18,18)}:null)
 }else if(op==='buy'&&Number.isInteger(x)&&x>=0&&x<4)g.buy(x)
 g.slot=save
}
