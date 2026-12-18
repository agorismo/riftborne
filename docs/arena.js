export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const spells=[
 ['Lança estelar','Perfura e desacelera. Na Turma do Dia, também atordoa por 0,72 s.',4,32],
 ['Égide lunar','Escudo por 4 s. Cura aliados próximos e acalma Nix.',11,55],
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
],[
 ['Fio do vazio','Uma lâmina atravessa a rota e marca os inimigos. Seus ataques contra alvos marcados ficam mais fortes por 4 s.',4,33],
 ['Véu de névoa','Escudo e velocidade por 4 s. Revela por onde passaram os rivais.',12,50],
 ['Rasgo umbral','Corta o caminho à frente e recupera mana por inimigo atingido.',7,30],
 ['Selo da noite','Invoca dois pulsos em sequência. O segundo consome as marcas para causar dano adicional.',25,90],...spells.slice(4)
],[
 ['Martelo de luz','Um raio curto desacelera alvos e enfraquece seus golpes por 3 s.',4,34],
 ['Coro de jade','Escudo pessoal e cura em área para os aliados próximos.',11,64],
 ['Travessia','Avança e concede proteção aos aliados no ponto de chegada.',8,35],
 ['Santuário','Cura aliados e causa dano na área após um breve intervalo.',26,100],...spells.slice(4)
]]
export const shop=[
 ['Orbe celeste','+25% de dano em golpes e magias',350,8],
 ['Passos do vento','+18% de velocidade de movimento',250,9],
 ['Coração rubro','+320 de vida máxima e +5 de regeneração por segundo',300,10],
 ['Poção vital','Uma carga extra para curar durante o combate',100,11]
]
export const champions=[
 {name:'Astra',role:'Suporte',style:'No Dia, protege a dupla e atordoa com gelo. Ao despertar, troca de lado e ganha vida e dano.',model:0,range:5.75,speed:4.8,hp:1100,atk:77,delay:.88,q:1,w:1,e:1,r:1},
 {name:'Bastion',role:'Guardião',style:'Protege aliados com W. Perto do próprio núcleo, recebe 520 de escudo contra invasores a cada 19 s.',model:1,range:1.85,speed:4.35,hp:1630,atk:125,delay:.91,q:.82,w:1.8,e:1.1,r:.86},
 {name:'Nix',role:'Atiradora',style:'No Dia, a sede drena sua vida. Com a barra cheia, ataca aliados por 4 s. Use poção ou a cura de Astra.',model:2,range:6.32,speed:5.1,hp:925,atk:68,delay:.62,q:1.1,w:.74,e:1.18,r:.8},
 {name:'Kael',role:'Duelista',style:'Atravessa a defesa com um salto incendiário e golpes de perto.',model:3,range:1.98,speed:5.25,hp:1290,atk:122,delay:.76,q:.89,w:.9,e:1.94,r:.98},
 {name:'Vesper',role:'Controle',style:'Revela inimigos com W. Na Noite, pode quebrar o selo de Astra com R após 1min05.',model:4,range:3.6,speed:5.52,hp:1030,atk:90,delay:.79,q:.93,w:.69,e:1.27,r:.95},
 {name:'Orion',role:'Suporte',style:'Cura os aliados próximos e enfraquece o ataque dos adversários.',model:5,range:2.12,speed:4.71,hp:1365,atk:95,delay:.88,q:.82,w:1.12,e:1,r:.75}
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
export const home=t=>t?37:-37
export const edge=31
export const night=g=>g.truce||g.t%80>=32
export const eclipseTime=155
export const preferred=[2,1,2,0,0,3]
export const faceslot=i=>i<4?i:i+8
export const routes=['Meio','Topo','Inferior','Selva']
export const tracks=[
 [[-34,0],[-24,0],[-12,0],[0,0],[12,0],[24,0],[34,0]],
 ...[-1,1].map(s=>[[-34,0],[-29,5*s],[-24,10*s],[-12,21*s],[-5,25*s],[0,26*s],[5,25*s],[12,21*s],[24,10*s],[29,5*s],[34,0]])
]
export const groves=[],brush=[]
for(let i of [-1,1])for(let j of [-1,1]){
 for(let [x,z,r] of [[6.9,5.9,2.1],[11,13.3,2.35],[17.9,5.25,1.7],[5.4,17.6,1.82],[18.7,10.1,1.56]]){
  groves.push({x:x*i,z:z*j,r})
 }
 for(let [x,z] of [[4.1,8.9],[10,3.45],[8.7,20.45],[22.2,5.1]])brush.push({x:x*i,z:z*j,r:1.56})
}
export function bound(x,z){
 x=clamp(x,-39,39);z=clamp(z,-edge,edge)
 let d=Math.max(0,Math.abs(x)+Math.abs(z)-40)*.5
 return {x:x-Math.sign(x)*d,z:z-Math.sign(z)*d}
}
function shove(u,c,r){
 const x=u.x-c.x,z=u.z-c.z
 if(Math.abs(x)>r||Math.abs(z)>r)return
 const d=Math.sqrt(x*x+z*z)
 if(d<r){u.x=c.x+(d?x/d:1)*r;u.z=c.z+(d?z/d:0)*r}
}
function clearLine(from,to,r,blocks){
 const dx=to.x-from.x,dz=to.z-from.z
 for(let b of blocks){
  const t=clamp(((b.x-from.x)*dx+(b.z-from.z)*dz)/(dx*dx+dz*dz||1),0,1)
  if((from.x+dx*t-b.x)**2+(from.z+dz*t-b.z)**2<(b.r+r-.025)**2)return false
 }
 return true
}
// Each circle gets an octagonal ring of detours. The graph is shared by all heroes.
const graphs=new Map()
function detour(from,to,r){
 if(clearLine(from,to,r,groves))return null
 if(!graphs.has(r)){
  const nodes=groves.flatMap(b=>Array.from({length:8},(_,i)=>{
   const a=i*Math.PI/4,l=(b.r+r)*1.115
   return {x:b.x+l*Math.cos(a),z:b.z+l*Math.sin(a)}
  })).filter(p=>groves.every(b=>dist(p,b)>b.r+r))
  const edges=nodes.map(n=>nodes.map((m,i)=>i).filter(i=>dist(n,nodes[i])<14&&clearLine(n,nodes[i],r,groves)))
  graphs.set(r,{nodes,edges})
 }
 const {nodes,edges}=graphs.get(r)
 const cost=nodes.map(n=>clearLine(from,n,r,groves)?dist(from,n):Infinity)
 const first=nodes.slice(),visited=new Set()
 for(let k=0;k<nodes.length;k++){
  let best=-1,v=Infinity
  for(let i=0;i<nodes.length;i++)if(!visited.has(i)&&isFinite(cost[i])){
   let w=cost[i]+dist(to,nodes[i])
   if(w<v){best=i;v=w}
  }
  if(best<0)break
  visited.add(best)
  if(clearLine(nodes[best],to,r,groves))return first[best]
  for(let i of edges[best]){
   const w=cost[best]+dist(nodes[i],nodes[best])
   if(w<cost[i]){cost[i]=w;first[i]=first[best]}
  }
 }
 return null
}
export function routePoint(lane,x){
 const path=tracks[lane]||tracks[0]
 for(let j=1;j<path.length;j++)if(x<=path[j][0]){
  const [a,b]=path[j-1],[c,d]=path[j]
  return {x,z:b+(d-b)*clamp((x-a)/(c-a),0,1)}
 }
 return {x,z:0}
}
export function sightRadius(a){return a.ward?8:a.hero?10.5:a.base?9:6.6}
export function visibleTo(g,t,team){
 if(g.truce||t.team===team||t.base)return true
 const bush=brush.find(b=>Math.abs(b.x-t.x)<b.r&&dist(b,t)<b.r)
 const sees=a=>{
  if(a.team!==team||a.hp<=0||a.neutral)return false
  const radius=sightRadius(a)
  if(Math.abs(t.x-a.x)>radius||Math.abs(t.z-a.z)>radius)return false
  return (!bush||a.ward||dist(a,bush)<2.2||g.t-t.reveal<1.5)&&dist(a,t)<=radius
 }
 return g.units.some(sees)||g.wards.some(sees)
}
export class Battle {
 constructor(){
  this.t=0;this.score=[0,0];this.end=-1;this.next=16;this.n=0;this.wave=1
  this.units=[];this.shots=[];this.zones=[];this.events=[];this.wards=[]
  this.blessings=[{sun:0,tide:0},{sun:0,tide:0}]
  this.map=3
  for(let team=0;team<2;team++)for(let i=0;i<5;i++){
   const x=(team?1:-1)*(i===0?28.5:30.4),lane=(team?[0,1,2,3,2]:[2,1,2,0,3])[i]
   const u=this.add((team?[4,1,0,5,3]:[0,1,2,3,5])[i],team,x,routePoint(lane,x).z+(i===4?-1.4:0))
   u.lane=lane
  }
  this.heroes=this.units.slice();this.slot=0
  this.select(0,0,null,2)
  this.towers=[]
  for(let tier=0;tier<2;tier++)for(let lane=0;lane<3;lane++)for(let team=0;team<2;team++){
   const x=(tier?24:12)*(team?1:-1)
   const tower=this.add(8,team,x,routePoint(lane,x).z+(lane===0?(team?1.15:-1.15):lane===1?-1:1))
   Object.assign(tower,{tier,lane,hp:tier?2450:2100,max:tier?2450:2100,range:6.3})
   this.towers.push(tower)
  }
  this.cores=[this.add(9,0,-34,0),this.add(9,1,34,0)]
  for(const s of [-1,1]){
   this.camp(0,s*13,s===1?'tide':'sun')
   for(let d of [-1,1])this.camp(13.3*d,s*8.3,'stone')
  }
  this.spawn(true)
 }
 camp(x,z,prize){
  const boss=prize!=='stone',m=this.add(6,2,x,z)
  Object.assign(m,{neutral:true,prize,nest:{x,z},boss,r:boss?1.13:.81,atk:boss?94:53,range:boss?3.2:1.5,speed:2.9,
   hp:boss?2440:830,max:boss?2440:830,name:boss?(prize==='sun'?'Matriarca rubra':'Arauto da névoa'):'Exilado · Nível E'})
 }
 get player(){return this.heroes[this.slot]}
 varyBots(){
  for(let t of [0,1]){
   const side=this.heroes.filter(h=>h.team===t)
   const chosen=side.filter(h=>h.pilot),taken=new Set(chosen.map(h=>h.skin))
   const lanes=[0,1,2,3,2]
   const pool=t?[4,1,0,5,3,2]:[0,2,1,3,5,4]
   const reserve=h=>{
    const i=lanes.indexOf(h.lane)
    if(i>=0)lanes.splice(i,1)
    else if(!h.pilot)h.lane=lanes.shift()??0
    let point=routePoint(h.lane,h.x)
    h.z=point.z
    if(h.lane===3){h.x=t?25:-25;h.z=t?5:-5}
    else if(h.lane===2&&h.id%5===0)h.z-=1.17
   }
   for(const p of chosen)reserve(p)
   for(const h of side)if(!h.pilot){
    let kind=taken.has(h.kind)?pool.find(i=>!taken.has(i)):h.kind
    if(!t)h.lane=preferred[kind]
    reserve(h)
    taken.add(kind)
    const [name,hp,atk,range,speed,delay]=stats[kind]
    Object.assign(h,{kind,name,hp,max:hp,atk,range,speed,delay})
   }
   if(t)for(const u of side)if(!u.equipped){
    u.equipped=true;u.power=1.25;u.max+=320;u.hp=u.max;u.speed*=1.18
    if(u.pilot)u.pilot.bought=[1,1,1,2]
   }
  }
 }
 select(index,hero,nick,lane){
  let p=this.heroes[index],c=champions[hero]
  Object.assign(p,{lane:Number.isInteger(lane)&&lane>=0&&lane<=3?lane:preferred[hero],cs:0,wardAt:0,mana:420,maxMana:420,xp:0,power:1,pilot:controls(),nick:nick||'',name:nick||c.name,skin:hero,range:c.range,speed:c.speed,hp:c.hp,max:c.hp,atk:c.atk,delay:c.delay,human:true})
 }
 add(kind,team,x,z){
  const [name,hp,atk,range,speed,delay]=stats[kind],hero=kind<6,base=kind>=8
  let u={kind,team,x,z,name,hp,max:hp,atk,range,speed,delay,hero,base,id:++this.n,r:base?(kind===9?1.36:1.09):hero?.53:.34,lane:z,dir:team?-1:1,angle:team?-1.88:1.25,
   cd:.32+((this.n*13)%6)*.08,spell:2+(kind%3)*.7,walk:0,moving:false,swing:0,flash:0,slow:0,stun:0,respawn:0,guard:0,shield:0,level:1,k:0,d:0,a:0,aggro:0,last:-100,lastHero:null,assists:new Map()}
  this.units.push(u);return u
 }
 spawn(first=false){
  for(let team=0;team<2;team++)for(let lane=0;lane<3;lane++){
   const d=team?1:-1
   const siege=this.wave%3===0||this.wave>=10
   for(let i=0;i<(siege?4:3);i++){
    const x=d*((first?18:31)+i*.81)
    const u=this.add(i===2?7:6,team,x,routePoint(lane,x).z+(i%2?.48:-.48))
    u.lane=lane;u.max=u.hp*=.76+Math.min(14,this.wave-1)*.068;u.atk*=1+.094*(this.wave-1)
    if(i===3){u.max=u.hp*=1.94;u.atk*=1.65;u.r=.5;u.elite=true}
   }
  }
 }
 protected(t){
  if(t.kind===9)return !this.towers.some(b=>b.team===t.team&&b.tier===1&&b.hp<=0)
  return t.kind===8&&t.tier===1&&this.towers.some(b=>b.team===t.team&&b.lane===t.lane&&!b.tier&&b.hp>0)
 }
 ward(aim){
  const p=this.player
  if(this.truce||!p.hp||this.t<p.wardAt||this.end>=0)return false
  const dir=aim||p,k=Math.min(1,5/(dist(p,dir)||1))
  const pt=bound(p.x+(dir.x-p.x)*k,p.z+(dir.z-p.z)*k)
  this.wards.push({...pt,team:p.team,ward:true,hp:1,until:this.t+42})
  p.wardAt=this.t+55;this.event('level',pt,{team:p.team})
  return true
 }
 navigate(u,pt,dt){
  if(!u.via||dist(u,u.via)<.24||u.repath<this.t){
   u.via=detour(u,pt,u.r)
   u.repath=this.t+.75
  }
  const dest=u.via||pt
  this.walk(u,dest.x-u.x,dest.z-u.z,dt)
 }
 event(type,u,more={}){this.events.push({type,x:u.x,z:u.z,team:u.team,...more})}
 say(text,team=0){this.event('text',this.player,{text,team,only:/^(Mana|Vida|Compre|Destrua)/.test(text)?this.player.id:0})}
 awaken(){
  if(this.awake||this.truce)return
  this.awake=true
  const a=this.heroes.find(h=>!h.team&&(h.skin??h.kind)===0)
  if(!a)return
  Object.assign(a,{team:1,dir:-1,awakened:true,max:a.max+510,atk:a.atk+54,power:(a.power||1)*1.28,via:null})
  if(a.hp>0)a.hp=a.max
  if(a.pilot)Object.assign(a.pilot,{recall:0,focus:null,goal:null,dash:null})
  a.assists.clear();a.lastHero=null
  this.event('blast',a,{big:true,r:4})
  this.say('Despertar · '+a.name+' se uniu à Noite',1)
 }
 eclipse(){
  this.truce=true;this.deadline=this.t+70
  this.shots=[];this.zones=[];this.wards=[]
  this.units=this.units.filter(h=>h.hero||h.base)
  const b=this.add(6,2,0,0)
  const hp=42500-950*this.towers.filter(t=>!t.hp).length
  Object.assign(b,{name:'Regente das Cinzas',neutral:true,boss:true,epic:true,range:10,r:1.68,atk:168,spell:3,delay:1.28,hp,max:hp})
  for(let p of this.heroes){
   p.retreat=false;p.via=null;p.rage=0;p.stun=0;p.thirst=0
   if(p.pilot){p.pilot.focus=null;p.pilot.goal=null;p.pilot.recall=0;p.mana=p.maxMana}
   p.respawn=0
  }
  this.say('Trégua · Unam-se contra o Regente no meio!',1)
 }
 blood(u,dt,safe){
  const role=u.skin??u.kind
  if(this.truce)return
  if(role===1&&this.cores[u.team].hp&&dist(u,this.cores[u.team])<11&&this.heroes.some(h=>h.team!==u.team&&h.hp&&dist(h,u)<9)&&!(u.vigil>this.t)){
   u.vigil=this.t+19;u.guard=5;u.shield=Math.max(u.shield,520);this.event('level',u)
  }
  if(u.team===1){
   if(!night(this)&&!safe&&!brush.some(b=>dist(u,b)<=b.r)&&!this.towers.some(t=>t.hp&&t.team===1&&dist(u,t)<4.6))
    u.hp=Math.max(1,u.hp-u.max*.019*dt)
   return
  }
  if(role===0&&!u.pilot&&this.t>=(u.cure||0)){
   for(const a of this.heroes)if(a.hp&&!a.team&&dist(u,a)<6&&a.thirst>30){
    a.thirst=0;a.hp=Math.min(a.max,a.hp+143);u.cure=this.t+11;this.event('level',a)
   }
  }
  if(role!==2)return
  u.thirst=clamp((u.thirst||0)+dt*(safe?-25:u.feast>this.t?-5:3.4),0,100)
  if(!safe)u.hp=Math.max(1,u.hp-dt*(u.thirst>65?19:6))
  if(u.thirst>=100){
   u.rage=this.t+4;u.thirst=18;this.say(u.name+' perdeu o controle!',1)
  }
  if(u.rage>this.t&&!u.cd){
   const a=this.heroes.find(h=>h!==u&&h.hp>1&&!h.team&&dist(h,u)<6.2)
   if(a){
    a.hp=Math.max(1,a.hp-u.atk*.66);a.flash=.1;u.cd=u.delay;u.swing=.3
    u.angle=Math.atan2(a.x-u.x,a.z-u.z);this.event('impact',a,{team:1})
   }
  }
 }
 valid(u,t){
  if(this.truce)return t&&t.hp>0&&((u.epic&&t.hero)||(u.hero&&t.epic))
  return t&&t.hp>0&&t.team!==u.team&&!(t.base&&this.protected(t))&&(!t.neutral||u.hero)&&(!u.neutral||t.hero)}
 target(u,range=u.range,prefer=false){
  let best=null,score=Infinity
  for(let t of this.units){
   if(Math.abs(t.x-u.x)>range+1.5||Math.abs(t.z-u.z)>range+1.5||!this.valid(u,t))continue
   if(t.neutral&&!t.epic&&t.hunter!==u.id)continue
   if((t.hero||t.neutral)&&!visibleTo(this,t,u.team))continue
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

  if(t.neutral&&u.hero)t.hunter=u.id
  if(u.hero&&t.hero)u.marked=this.t+2.4
  if(u.hero&&u.skin===4&&t.brand===u.id&&t.branded>this.t)raw*=1.22
  if(u.weakened>this.t)raw*=.76
  if(u.team<2&&this.blessings[u.team].sun>this.t)raw*=1.18
  if(t.base&&u.hero&&!this.units.some(m=>m.team===u.team&&!m.hero&&!m.base&&m.hp>0&&dist(m,t)<7))raw*=.38
  let dmg=raw*(u.power||1)*(u.kind>=6&&u.kind<8&&t.base?2.2:1)
  if(t.epic){
   if(u.pilot&&!u.autoplay&&!t.open){
    t.open=true
    this.say(u.name+' quebrou o selo do Regente!')
   }
   if(!t.open)dmg=Math.min(dmg,Math.max(0,t.hp-t.max*.20))
   u.contribution=(u.contribution||0)+Math.min(t.hp,dmg)
  }
  let block=Math.min(t.shield,dmg);t.shield-=block;dmg-=block
  if(u.hero&&t.hero){t.assists.set(u,this.t);t.lastHero=u}
  if(u.skin===3&&u.fury>0&&u.hp>0&&!t.base)u.hp=Math.min(u.max,u.hp+.24*Math.min(t.hp,dmg))
  if(u.hero&&u.hp>0&&!t.base&&(u.feast>this.t||u.team===1&&night(this)))u.hp=Math.min(u.max,u.hp+Math.min(t.hp,dmg)*(u.feast>this.t?.26:.095))
  t.hp=Math.max(0,t.hp-dmg);t.last=this.t;t.flash=.105
  if(t.pilot||u.pilot||u.base||t.base)this.event('number',t,{source:u.id,victim:t.id,value:Math.round(dmg),block:block>0,heavy:raw>100})
  if(t.hp>0)return
  this.event('death',t,{big:t.base||t.hero})
  if(t.neutral){
   if(t.epic){this.end=2;this.event('end',u);return}
   u.feast=this.t+33;u.thirst=0
   t.respawn=t.boss?98:45;t.hunter=null
   if(t.boss){
    this.blessings[u.team][t.prize]=this.t+70
    this.say((u.team?'Vermelhos':'Azuis')+' · '+(t.prize==='sun'?'Dano +18%':'Velocidade +15%')+' por 70 s',u.team)
   }
   this.reward(u,t,u);return
  }
  if(t.hero){
   t.respawn=6+Math.min(8,this.t*.04);t.d++;if(u.team<2)this.score[u.team]++
   let credit=u.hero?u:(this.t-t.assists.get(t.lastHero)<6?t.lastHero:null)
   if(credit)credit.k++
   for(let [a,ts] of t.assists)if(a!==credit&&this.t-ts<7)a.a++
   this.say((credit||u).name+' eliminou '+t.name,u.team)
   this.reward(u,t,credit)
   if(t.pilot)Object.assign(t.pilot,{goal:null,focus:null,recall:0,dash:null,mv:{x:0,z:0}})
  }else if(t.kind===9){
   this.breach=true
  }else if(t.kind===8){
   this.reward(u,t)
   this.say(t.team?'Torre vermelha destruída!':'Torre azul destruída!',u.team)
  }else this.reward(u,t)

 }
 reward(u,t,credit){
  let saved=this.slot
  for(let i=0;i<this.heroes.length;i++){
   let h=this.heroes[i]
   if(!h.pilot||h.team!==u.team)continue
   this.slot=i
   if(t.neutral){
    if(t.boss||u===h)this.earn(t.boss?205:124,t.boss?172:135,t)
    if(h===u)h.cs++
   }
   else if(t.hero)this.earn(credit===h?170:90,125,t)
   else if(t.base)this.earn(320,205,t)
   else if(dist(t,h)<11&&h.hp>0){
    if(u===h)h.cs++
    this.earn(u===h?(h.team?63:85):7,u===h?57:31,t)
   }
  }
  this.slot=saved
 }
 attack(u,t){
  u.reveal=this.t;u.angle=Math.atan2(t.x-u.x,t.z-u.z);u.cd=u.delay*(u.haste>0?.62:1);u.swing=.32
  if(u.range<2){this.hurt(t,u.atk,u);this.event('slash',u,{angle:u.angle})}
  else this.shots.push({u,t,x:u.x,z:u.z,y:u.base?3.1:u.hero?1.48:.84,speed:u.base?9:12,dmg:u.atk})
  if(u.pilot||u.base)this.event('shot',u,{big:u.base})
 }
 move(x,z,focus){
  let p=this.player
  if(p.hp<=0||this.end>=0)return
  if(focus?.base&&this.protected(focus)){this.say(focus.kind===9?'Derrube as duas torres de uma rota':'Derrube a torre externa primeiro',1);return}
  if(focus&&!visibleTo(this,focus,p.team))focus=null
  p.via=null
  this.focus=focus||null;this.goal=focus?null:bound(x,z)
  if(this.goal)for(const b of groves)shove(this.goal,b,b.r+p.r+.07)
  this.recall=0
 }
 cast(i,aim){
  let p=this.player,s=kits[p.skin][i],c=champions[p.skin]
  if(!s||this.end>=0||p.hp<=0||this.cd[i]>0||p.stun>0||this.dash)return false
  if(i===3&&p.level<5){this.event('text',p,{text:'R disponível no nível 5',only:p.id});return false}
  if(p.mana<s[3]){this.say('Mana insuficiente',1);return false}
  if(i===5&&!this.bought[3]){this.say('Compre poções na loja');return false}
  if(i===5&&p.hp>=p.max&&p.mana>=p.maxMana&&!p.thirst){this.say('Vida e mana completas');return false}
  let t=aim||(this.valid(p,this.focus)?this.focus:this.target(p,8.4,true))||{x:p.x+4*p.dir,z:p.z}
  if(i===2&&!aim)t=Math.hypot(this.mv.x,this.mv.z)>.1?{x:p.x+4*this.mv.x,z:p.z+4*this.mv.z}:this.goal||{x:p.x+4*p.dir,z:p.z}
  let l=dist(p,t)||1,dx=(t.x-p.x)/l,dz=(t.z-p.z)/l
  if([0,2,3].includes(i)){p.angle=Math.atan2(dx,dz);p.swing=.32}
  if(i<4)p.reveal=this.t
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
   if(hero===0)for(const a of this.heroes)if(a.hp>0&&(this.truce||a.team===p.team)&&dist(a,p)<6){
    a.hp=Math.min(a.max,a.hp+85+p.level*15);a.thirst=0;a.rage=0;this.event('level',a)
   }
   if(hero===1)for(let ally of this.heroes){
    if(ally===p||(!this.truce&&ally.team!==p.team)||ally.hp<=0||dist(p,ally)>5.5)continue
    ally.guard=4;ally.shield=Math.max(ally.shield,p.shield*.55)
    this.event('level',ally)
   }
   if(hero===2)p.haste=4
   if(hero===3)p.fury=4
   if(hero===4){
    p.sprint=this.t+4
    for(const a of this.heroes)if(a.team!==p.team)this.wards.push({x:a.x,z:a.z,hp:1,team:p.team,ward:true,until:this.t+4})
   }
   if(hero===5)for(let a of this.heroes)if(a.hp>0&&(this.truce||a.team===p.team)&&dist(p,a)<5.5){
    a.hp=Math.min(a.max,a.hp+120+20*p.level);this.event('level',a)
   }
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
   else if(hero===4){if(p.team&&this.t>=65)this.awaken();place(Math.min(l,7.6),2.55,.44,dmg*.49,'echo');place(Math.min(l,7.6),2.55,1.14,dmg*.69,'mark')}
   else if(hero===5)place(Math.min(l,8.4),3.62,.71,dmg,'heal')
   else place(Math.min(l,8.4),3.24,.86,dmg,'stars')
  }
  if(i===4){this.recall=3;this.goal=null;this.focus=null}
  if(i===5){p.thirst=0;p.rage=0;p.hp=Math.min(p.max,p.hp+.35*p.max);p.mana=Math.min(p.maxMana,p.mana+100);this.bought[3]--}
  return true
 }
 walk(u,x,z,dt){
  let l=Math.hypot(x,z)
  if(l<.08||u.stun>0)return
  for(let b of [...this.towers,...this.cores]){
   if(b.hp<=0||Math.abs(b.x-u.x)>2.8||Math.abs(b.z-u.z)>2.8)continue
   const dx=b.x-u.x,dz=b.z-u.z,span=b.r+u.r
   if(dx*x+dz*z>0&&Math.abs(dx*z-dz*x)<span*l&&dist(u,b)<span+.57){
    const side=(dx*z-dz*x>=0?1:-1)
    x=-dz*side;z=dx*side;l=Math.hypot(x,z)||1
   }
  }
  let d=Math.min(l,u.speed*dt*(u.slow>0?.47:1)*(u.sprint>this.t?1.3:1)*(this.blessings[u.team]?.tide>this.t?1.15:1))
  u.angle=Math.atan2(x,z);u.x+=x/l*d;u.z+=z/l*d;u.walk+=d*4.4;u.moving=true
 }
 control(p,dt){
  this.cd=this.cd.map(c=>Math.max(0,c-dt))
  if(p.stun>0)return
  if(this.dash){
   let d=this.dash,k=Math.min(d.left,dt*25);d.left-=k
   p.x+=d.dx*k;p.z+=d.dz*k;this.event('trail',p)
   for(let t of this.units)if(this.valid(p,t)&&!d.hit.has(t)&&dist(p,t)<1.1+t.r){d.hit.add(t);if(p.skin===4)p.mana=Math.min(p.maxMana,p.mana+18);if(p.skin===1&&!t.base)t.stun=Math.max(t.stun,.6);this.hurt(t,(115+p.level*14)*champions[p.skin].e,p)}
   if(d.left<=0){
    if(p.skin===5)for(let a of this.heroes)if(a.hp>0&&(this.truce||a.team===p.team)&&dist(a,p)<3.8){a.shield=Math.max(a.shield,142);a.guard=Math.max(a.guard,3)}
    this.dash=null
   }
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
  if(!this.valid(p,this.focus)||!visibleTo(this,this.focus,p.team))this.focus=null
  let f=this.focus
  if(this.goal){
   if(dist(p,this.goal)<.1)this.goal=null
   else this.navigate(p,this.goal,dt)
  }else if(f&&!p.moving&&dist(p,f)-f.r>p.range-.04)this.navigate(p,f,dt)
  if(p.cd<=0&&p.stun<=0){
   let t=f&&dist(p,f)-f.r<=p.range?f:this.target(p,p.range,true)
   if(t)this.attack(p,t)
  }
 }
 monster(u,dt){
  if(u.epic){
   const nearby=this.heroes.filter(p=>p.hp>0&&dist(p,u)<u.range).sort((a,b)=>dist(a,u)-dist(b,u))
   if(!u.cd&&nearby.length)this.attack(u,nearby[0])
   if(!u.spell&&nearby.length){
    u.spell=u.hp<u.max*.45?3.2:4.6
    for(const a of nearby.filter((_,i)=>i%3===0))
     this.zones.push({u,x:a.x,z:a.z,r:2.45,delay:1.45,total:1.45,dmg:265,effect:'fire'})
   }
   return
  }
  if(!u.hunter){
   const victim=this.heroes.find(h=>h.hp&&dist(u,h)<3.45)
   if(victim){u.hunter=victim.id;u.last=this.t}
  }
  const target=this.heroes.find(p=>p.id===u.hunter&&p.hp>0)
  if(target&&dist(target,u.nest)<6.8&&this.t-u.last<5){
   if(dist(u,target)<u.range+target.r){if(!u.cd)this.attack(u,target)}
   else this.walk(u,target.x-u.x,target.z-u.z,dt)
  }else{
   u.hunter=null;this.walk(u,u.nest.x-u.x,u.nest.z-u.z,dt)
   if(this.t-u.last>4)u.hp=Math.min(u.max,u.hp+u.max*.18*dt)
  }
 }
 bot(u,dt){
  if(u.neutral){this.monster(u,dt);return}
  const hero=u.hero
  if(this.truce){
   if(!hero)return
   const b=this.units.find(m=>m.epic)
   if(!b||b.hp<=0)return
   if(dist(u,b)>u.range+b.r){this.navigate(u,b,dt);return}
   if(!u.cd)this.attack(u,b)
   return
  }
  if(hero&&(u.hp<u.max*.21||u.retreat&&u.hp<u.max*.84)){
   u.retreat=true;this.navigate(u,{x:home(u.team),z:0},dt);return
  }
  u.retreat=false
  let t=this.target(u,u.range,hero)
  if(u.base){
   const aggressor=this.heroes.find(h=>h.team!==u.team&&h.hp>0&&h.marked>this.t&&dist(h,u)<u.range+h.r&&visibleTo(this,h,u.team))
   if(aggressor)t=aggressor
  }
  if(hero&&u.lane===3&&!t){
   let nearest=null,d=Infinity
   for(const m of this.units)if(m.neutral&&m.hp>0&&(!m.boss||this.t>32)&&(m.boss||m.x*u.dir<0)){
    const k=dist(u,m)
    if(k<d){d=k;nearest=m}
   }
   if(nearest&&d>u.range+nearest.r){this.navigate(u,nearest,dt);return}
   if(nearest)t=nearest
  }
  if(hero&&this.wave<12){
   const tower=this.towers.find(b=>b.team!==u.team&&b.hp>0&&dist(b,u)<b.range+1)
   if(tower&&!this.units.some(a=>a.team===u.team&&a.hp>0&&!a.hero&&!a.base&&dist(a,tower)<tower.range+.22)){
    this.walk(u,u.x-tower.x,u.z-tower.z,dt);return
   }
  }
  if(t){
   if(!u.cd)this.attack(u,t)
   if(hero&&!u.spell&&!t.base){
    if((u.skin??u.kind)===4&&u.team&&this.t>=74)this.awaken()
    u.spell=6.9+u.kind%3
    this.zones.push({u,x:t.x,z:t.z,r:1.72,delay:.81,total:.81,dmg:92+u.level*12})
   }
   return
  }
  if(u.base)return
  const enemy=this.target(u,hero?6.7:4.3,hero)
  if(enemy){this.walk(u,enemy.x-u.x,enemy.z-u.z,dt);return}
  const lane=u.lane===3?0:u.lane
  const ahead=routePoint(lane,clamp(u.x+2.7*u.dir,-34,34))
  if(hero&&Math.abs(u.z-ahead.z)>4.6)this.navigate(u,ahead,dt)
  else this.walk(u,ahead.x-u.x,ahead.z-u.z,dt)
 }
 step(dt){
  if(this.end>=0)return
  this.t+=dt;const saved=this.slot;for(let h of this.heroes)if(h.pilot)h.pilot.gold+=3.5*dt
  this.wards=this.wards.filter(w=>w.until>this.t)
  if(!this.awake&&this.t>=90)this.awaken()
  if(!this.truce&&(this.breach||this.t>=eclipseTime))this.eclipse()
  if(this.truce&&this.t>=this.deadline){this.end=3;this.event('end',this.player);return}
  if(!this.truce&&this.t>=this.next){
   this.wave++
   if(this.wave===11)this.say('Tropas de cerco nas duas equipes!')
   this.spawn()
   this.next+=this.wave>=11?13:16
  }
  for(let u of this.units){
   if(u.pilot)this.slot=u.id-1
   u.moving=false
   for(let k of ['cd','swing','flash','slow','stun','guard','spell'])u[k]=Math.max(0,u[k]-dt)
   if(!u.guard)u.shield=0
   if(u.haste>0)u.haste-=dt
   if(u.fury>0)u.fury-=dt
   if(u.hp<=0){
    if(u.neutral){
     if(!u.epic&&(u.respawn-=dt)<=0){u.hp=u.max;u.x=u.nest.x;u.z=u.nest.z}
     continue
    }
    if(u.hero&&(u.respawn-=dt)<=0){
     u.hp=u.max;u.x=home(u.team);u.z=(u.id%5-2)*.77;u.via=null;u.retreat=false;u.assists.clear();u.lastHero=null;u.angle=u.team?-1.6:1.6
     if(u.pilot)u.mana=u.maxMana
     this.event('level',u)
    }else{if(u.pilot)this.cd=this.cd.map(c=>Math.max(0,c-dt));continue}
   }
   if(u.hero){
    let safe=Math.hypot(u.x-home(u.team),u.z)<4.1
    if(!u.pilot&&u.level<Math.min(10,1+Math.floor(this.t/(u.team?23:17)))){u.level++;u.max+=92;u.hp+=92;u.atk+=8}
    u.hp=Math.min(u.max,u.hp+(safe?u.max*(this.t-u.last>2?.28:.04):(this.t-u.last>4?u.max*.015:1)+(u.pilot?this.bought[2]*5:0))*dt)
    this.blood(u,dt,safe)
    if(u.pilot)u.mana=Math.min(u.maxMana,u.mana+(safe?138:7)*dt)
   }
   if(u.pilot&&!u.autoplay)this.control(u,dt)
   else if(u.stun<=0)this.bot(u,dt)
  }
  for(let u of this.units){
   if(u.hp<=0||u.base||u.epic)continue
   for(let v of this.units){
    if(u===v||v.hp<=0||Math.abs(u.x-v.x)>3||Math.abs(u.z-v.z)>3)continue
    let d=dist(u,v),s=(u.r+v.r)*(v.base?.96:.94)
    if(d<s&&d>0){
     let k=(s-d)/d*(v.base?1:Math.min(.5,dt*12))
     u.x+=(u.x-v.x)*k;u.z+=(u.z-v.z)*k
    }
   }
   for(const b of groves)shove(u,b,u.r+b.r)
   const pt=bound(u.x,u.z);u.x=pt.x;u.z=pt.z
  }
  this.slot=saved
  this.shots=this.shots.filter(s=>{
   let a=s.speed*dt,t=s.t
   if(s.pierce){
    let old={x:s.x,z:s.z};s.x+=a*s.dx;s.z+=a*s.dz
    for(let v of this.units)if(this.valid(s.u,v)&&!s.pierce.has(v)&&lineDist(old,s,v)<v.r+.49){
     s.pierce.add(v)
     if(s.u.skin===0||s.u.skin===5)v.slow=2.1
     if(s.u.skin===0&&!s.u.team&&!v.base)v.stun=Math.max(v.stun,.72)
     if(s.u.skin===4){v.branded=this.t+4;v.brand=s.u.id}
     if(s.u.skin===5)v.weakened=this.t+3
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
   if(a.effect==='heal')for(const ally of this.heroes)if(ally.hp>0&&(this.truce||ally.team===a.u.team)&&dist(ally,a)<a.r){ally.hp=Math.min(ally.max,ally.hp+260+a.u.level*21);this.event('level',ally)}
   for(let t of this.units)if(this.valid(a.u,t)&&dist(a,t)<a.r+t.r*.55){
    const finish=a.effect==='execute'&&t.hero&&t.hp<t.max*.4
    if(a.effect==='mark'&&t.brand===a.u.id&&t.branded>this.t){t.branded=0;this.hurt(t,160,a.u)}
    this.hurt(t,a.dmg*(t.base?.68:finish?1.65:1),a.u)
    if(!t.base&&a.effect==='snare')t.slow=Math.max(t.slow,1.72)
    else if(!t.base&&a.u.pilot&&!['execute','heal','echo','mark'].includes(a.effect))t.stun=Math.max(t.stun,a.u.skin===1?1.85:1.45)
   }
   return false
  })
  this.units=this.units.filter(u=>u.hp>0||u.hero||u.base||u.neutral)
 }
}

for (let key of Object.keys(controls()))Object.defineProperty(Battle.prototype,key,{
 get(){return this.player.pilot[key]},set(value){this.player.pilot[key]=value}
})
// Entity references are compact IDs on the wire, including projectiles and delayed spells.
export function pack(g){
 const fields=['t','score','end','next','n','wave','breach','truce','awake','deadline','map','wards','blessings']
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
 g.heroes=g.units.slice(0,10);g.towers=g.units.slice(10,22);g.cores=g.units.slice(22,24)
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
 for(let member of players)g.select(member.slot,member.hero,member.name,member.lane)
 g.varyBots()
 g.slot=players[0].slot
 return g
}
export function execute(g,slot,cmd){
 const save=g.slot
 if(!g.heroes[slot]?.pilot||!Array.isArray(cmd))return
 g.slot=slot
 const [op,x,z,id]=cmd
 if(op==='ward'&&Number.isFinite(x)&&Number.isFinite(z))g.ward({x,z})
 else if(op==='dir'&&Number.isFinite(x)&&Number.isFinite(z)){
   let len=Math.max(1,Math.hypot(x,z));g.mv={x:x/len,z:z/len}
 }else if(op==='move'&&Number.isFinite(x)&&Number.isFinite(z)){
  let focus=g.units.find(u=>u.id===id&&u.team!==g.player.team)
  g.move(x,z,focus)
 }else if(op==='cast'&&Number.isInteger(x)&&x>=0&&x<6){
   g.cast(x,Number.isFinite(z)&&Number.isFinite(id)?{x:clamp(z,-44,44),z:clamp(id,-39,39)}:null)
 }else if(op==='buy'&&Number.isInteger(x)&&x>=0&&x<4)g.buy(x)
 g.slot=save
}
