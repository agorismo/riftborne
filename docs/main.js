import {appearance} from './appearance.js?v=3.0.0'
import {initLobby,send,goHome,aftermath} from './lobby.js?v=3.0.0'
import {visibleTo,multiplayer,faceslot,routes,night,eclipseTime,Battle,champions,kits,spells,shop,clamp,dist} from './arena.js?v=3.0.0'
import {Display,ready} from './view.js?v=3.0.0'
const $=id=>document.getElementById(id),time=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':')
const keys=['Q','W','E','R','B','F'],pressed=new Set(),modal=$('modal'),panel=$('content')
let g=new Battle(),v=new Display($('game'),$('map')),started=false,menu='',stamp=0,acc=0,noticeUntil=0,aim=null,held=null,pad=null
let online=false,freeze=0,behind=0,networkPeriod=.20
function setHero(){
 const h=g.player.skin||0
 $('arena').dataset.hero=h
 for(let [i,button] of [...$('spells').children].entries()){
  button.setAttribute('aria-label',keys[i]+' · '+kits[h][i][0])
 }
 $('portrait').firstElementChild.className='art a'+faceslot(h)
 $('champName').textContent=champions[h].name
 $('pauseBtn').setAttribute('aria-label',online?'Menu da partida':'Pausar')
 $('pauseBtn').title=online?'Menu da partida':'Pausar (Esc)'
}
let soloLane=2,soloSide=0
function launchSolo(h,lane,side){
 soloLane=lane;soloSide=side;online=false;restart(h);resize();setHero();unlock()
}
function exitMatch(){
 resetPad();online=false;started=false;menu='';modal.hidden=true;freeze=0;behind=0;goHome();$('notice').style.opacity=0
}
function syncMatch(board,first,fx,wait){
 if(first){
  online=true;started=true;menu='';modal.hidden=true;v.focus=board.player.x;v.centerZ=board.player.z;v.fx=[];acc=0
  $('hint').hidden=true;noticeUntil=0;lastNetworkMotion={x:0,z:0}
 }else{
  networkPeriod=.52*networkPeriod+.48*behind
  for(let u of board.units){
   let o=g.units.find(old=>old.id===u.id)
   if(!o||o.hp<=0||u.hp<=0||Math.hypot(o.x-u.x,o.z-u.z)>2.8)continue
   u.drawX=(o.drawX||0)+o.x-u.x;u.drawZ=(o.drawZ||0)+o.z-u.z
  }
  if(v.hover)v.hover=board.units.find(u=>u.id===v.hover?.id)
  board.mv=g.mv
 }
 g=board;behind=0;freeze=performance.now()+wait
 if(first){setHero();resize();unlock();chord([392,587,784]);message((g.player.team?'Turma da Noite':'Turma do Dia')+' · '+routes[g.player.lane])}
 g.events=fx.filter(e=>e.type!=='end')
 if(g.end>=0)g.events.push({type:'end',team:g.end})
 events()
}
function cast(i,pos){
 if(online&&performance.now()<freeze)return
 if(online)send(['cast',i,pos?.x??null,pos?.z??null])
 g.cast(i,pos)
}
function moveTo(x,z,target){
 if(online&&performance.now()<freeze)return
 if(online)send(['move',x,z,target?.id||0])
 g.move(x,z,target)
}
let lastNetworkMotion={x:0,z:0}
let sound=true,ctx,master,prevSound=-1,frameTime=0,activeStore=-1
function unlock(){
 if(!sound)return
 try{
  if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.22;master.connect(ctx.destination)}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{sound=false}
}
function tone(start,end,dur,gain=.28,type='sine',offset=0){
 if(!ctx||!sound)return
 let osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+offset
 osc.type=type;osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur)
 vol.gain.setValueAtTime(.001,t);vol.gain.linearRampToValueAtTime(gain,t+.013);vol.gain.exponentialRampToValueAtTime(.0001,t+dur)
 osc.connect(vol);vol.connect(master);osc.start(t);osc.stop(t+dur+.01)
}
function chord(notes){notes.forEach((hz,i)=>tone(hz,hz,.78,.3,'triangle',.12*i))}
function play(e){
 if(!sound||!ctx)return
 if(e.type==='cast'){tone(225,925,.35,.37,'triangle');tone(690,1290,.38,.16,'sine',.08)}
 if(e.type==='shot')tone(e.big?201:600,e.big?69:300,.17,e.big?.22:.13,'triangle')
 if(e.type==='level')chord([440,659,880])
 if(e.type==='impact'&&ctx.currentTime-prevSound>.115){prevSound=ctx.currentTime;tone(190,59,.084,.13,'triangle')}
 if(e.type==='blast'||e.type==='death'&&e.big){tone(133,35,.56,e.big?.57:.24,'triangle');tone(85,40,.66,.22)}
 if(e.type==='end')chord(g.end!==2&&g.end!==g.player.team?[392,330,277,196]:[392,493,587,784,988])
}
function message(text,enemy=false){
 $('notice').textContent=text;$('notice').style.color=enemy?'#ffb1af':'#fff0bd'
 $('notice').style.opacity=1;noticeUntil=frameTime+2.35
}
function events(){
 for(let e of g.events){
  if(e.only&&e.only!==g.player.id)continue
  if(e.type==='text')message(e.text,e.team)
  else if(e.type==='end')open('end')
  else v.spawn(e)
  play(e)
 }
 g.events.length=0
}
function paint(id,value){let el=$(id);if(el.textContent!==String(value))el.textContent=value}
function hud(){
 let p=g.player,skills=kits[p.skin]
 const boss=g.truce&&g.units.find(u=>u.epic)
 const thirst=!p.team&&p.skin===2&&!g.truce
 const buff=p.feast>g.t?' · Cura '+Math.ceil(p.feast-g.t)+'s':''
 paint('phase',boss?'Trégua · '+Math.ceil(100*boss.hp/boss.max)+'%':(night(g)?'☾ Noite':'☀ Dia')+' · '+(p.awakened?'Despertou':p.team?'Vampiros':'Humanos'))
 paint('objectiveText',boss?(boss.open?'Regente · ':'Acerte o Regente no meio · ')+time(Math.max(0,g.deadline-g.t)):(thirst?(p.rage>g.t?'FÚRIA':'Sede '+Math.floor(p.thirst||0)+'%'):routes[p.lane]+' · '+p.cs)+' · Chefe '+time(Math.max(0,eclipseTime-g.t))+buff)
 $('objective').classList.toggle('danger',!!boss||thirst&&p.thirst>=70)
 paint('wardCD',g.t<p.wardAt?Math.ceil(p.wardAt-g.t):'D')
 $('ward').disabled=g.t<p.wardAt||g.truce||!p.hp
 paint('hp',Math.ceil(p.hp)+' / '+p.max);paint('mp',Math.floor(p.mana)+' / '+p.maxMana)
 paint('level',p.level);paint('gold',Math.floor(g.gold));paint('clock',time(g.t));paint('ally',g.score[0]);paint('enemy',g.score[1])
 paint('stock',g.bought[3]);paint('kda',p.k+' / '+p.d+' / '+p.a)
 $('lifeFill').style.width=100*p.hp/p.max+'%';$('manaFill').style.width=100*p.mana/p.maxMana+'%'
 $('xp').style.width=p.level===10?'100%':Math.floor(100*p.xp/g.needed())+'%'
 $('dead').style.display=p.hp<=0?'flex':'none';if(p.hp<=0)paint('dead','Renascimento em '+Math.ceil(p.respawn)+' s')
 if(frameTime>noticeUntil)$('notice').style.opacity=0
 for(let i=0;i<6;i++){
  let b=$('cool'+i),time=i===4?g.recall:g.cd[i],low=p.mana<skills[i][3]||i===5&&!g.bought[3]
  if(i===3&&p.level<5){b.style.background='#050710bf';paint('cool'+i,'Nv. 5');continue}
  let percent=Math.ceil(100*time/(i===4?3:skills[i][2]))
  b.style.background=time?'conic-gradient(#06131be0 '+percent+'%,#070e1380 0)':low||p.hp<=0?'#051624a8':'transparent'
  paint('cool'+i,time?(time<1?time.toFixed(1):Math.ceil(time)):'')
 }
}
function begin(){
 unlock()
 if(menu||g.end>=0)return false
 if(!started){started=true;$('hint').hidden=true;message((g.player.team?'Turma da Noite':'Turma do Dia')+' · '+routes[g.player.lane]);chord([392,587,784])}
 return g.player.hp>0
}
function resetPad(){
 pressed.clear();pad=null;held=null;aim=null;v.aim=null;$('nub').style.transform='';g.mv={x:0,z:0}
}
function close(){
 if(menu==='end')return
 menu='';modal.hidden=true;resetPad();activeStore=-1;stamp=performance.now()
 $('game').focus({preventScroll:true})
}
function restart(hero=g.player.skin||0){
 g=multiplayer([{slot:soloSide*5,hero,lane:soloLane}]);setHero();started=false;v.focus=g.player.x;v.centerZ=g.player.z;v.fx=[];v.hover=null;noticeUntil=-1;acc=0;menu=''
 $('hint').hidden=false;close();hud();v.draw(g,0)
}
function addButton(text,action,primary=false){
 let b=document.createElement('button');b.textContent=text;b.className='btn'+(primary?' primary':'')
 b.onclick=action;panel.appendChild(b);return b
}
function store(){
 let p=g.player
 panel.innerHTML='<p class="balance"><i class="coin"></i> '+Math.floor(g.gold)+' de ouro</p>'
 shop.forEach(([name,desc,cost,ico],i)=>{
  let box=document.createElement('div');box.className='purchase'
  box.innerHTML='<span class="art a'+ico+'"></span><div><b>'+name+'</b><small>'+desc+' · '+g.bought[i]+'/'+(i===3?5:3)+'</small></div>'
  let btn=document.createElement('button'),max=g.bought[i]>=(i===3?5:3)
  btn.className='btn';btn.disabled=g.gold<cost||max;btn.setAttribute('aria-label','Comprar '+name+' por '+cost+' de ouro')
  btn.innerHTML=max?'Máx.':'<i class="coin"></i>'+cost
  btn.onclick=()=>{if(g.buy(i)){if(online)send(['buy',i]);activeStore=i;chord([659,988]);hud();store()}}
  box.appendChild(btn);panel.appendChild(box)
 })
 if(activeStore!==-1)panel.insertAdjacentHTML('beforeend','<p class="balance">'+shop[activeStore][0]+' em uso</p>')
 addButton('Voltar à arena',close,true)
}
function score(){
 const panel=$('results')
 panel.innerHTML='<p class="balance">Dia '+g.score[0]+' × '+g.score[1]+' Noite · '+time(g.t)+'</p><small>Herói · Nível &nbsp; / &nbsp; Abates · Mortes · Assistências</small>'
 g.heroes.forEach(u=>{
  panel.insertAdjacentHTML('beforeend','<div class="result"><div class="art a'+faceslot(u.skin??u.kind)+'"></div><strong style="color:'+(u.team?'#ff96a4':'#8bdfff')+'">'+u.name+' · '+u.level+'</strong><span>'+u.k+' / '+u.d+' / '+u.a+'</span></div>')
 })
}
function open(id){
 if(menu==='end')return
 menu=id;resetPad();modal.hidden=false;$('close').hidden=id==='end'
 $('tip').style.display='none';panel.innerHTML=''
 $('caption').textContent=({appearance:'Aparência',pause:online?'Partida em andamento':'Partida pausada',guide:'Como jogar',store:'Loja de itens',score:'Placar',end:g.end!==2&&g.end!==g.player.team?'Derrota':'Vitória',reset:'Reiniciar a partida?'})[id]
 if(id==='store')store()
 if(id==='appearance')appearance(panel,addButton,()=>open('pause'),()=>v.draw(g,0))
 if(id==='score'||id==='end'){
  if(id==='end'){
   panel.innerHTML=g.end===2?'<p>O Regente caiu. A Turma da Noite parte para o exílio. A academia está salva até o próximo eclipse.</p>':'<p>O Regente consumiu a academia. Na próxima trégua, siga até o meio e saia dos círculos de fogo.</p>'
   panel.insertAdjacentHTML('beforeend','<p>Dano ao Regente · '+Math.floor(g.player.contribution||0)+'</p>')
   if(online)aftermath(panel,exitMatch)
  }
  const stats=document.createElement('div');stats.id='results';panel.append(stats)
  score()
  if(id==='end'){
   if(!online)addButton('Jogar novamente',()=>restart(),true)
   addButton('Menu principal',exitMatch,online)
  }else addButton('Continuar',close,true)
 }
 if(id==='pause'){
  if(online)panel.innerHTML='<p>A partida continua enquanto o menu está aberto. Você está na Turma <b>'+(g.player.team?'da Noite':'do Dia')+'</b>.</p>'
  addButton('Continuar',close,true)
  addButton('Como jogar',()=>open('guide'));addButton('Placar',()=>open('score'))
  addButton('Aparência',()=>open('appearance'))
  addButton('Tremor de câmera · '+(v.motion===false?'Desligado':'Ligado'),()=>{v.motion=v.motion===false;open('pause')})
  if(document.fullscreenEnabled)addButton(document.fullscreenElement?'Sair da tela cheia':'Tela cheia',async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();close()}catch{close();message('Tela cheia indisponível')}
  })
  if(!online)addButton('Reiniciar partida',()=>open('reset'))
  addButton('Voltar ao menu principal',()=>open('abandon'))
 }
 if(id==='abandon'){
  $('caption').textContent='Sair da partida?'
  panel.innerHTML=online?'<p>Um bot vai assumir seu herói e a partida contará como derrota para você.</p>':'<p>Seu progresso neste treino será perdido.</p>'
  addButton('Sair da partida',exitMatch);addButton('Continuar',close,true)
 }
 if(id==='reset'){panel.innerHTML='<p>O placar, os itens e o nível serão zerados.</p>';addButton('Reiniciar',()=>restart(),true);addButton('Cancelar',()=>open('pause'))}
 if(id==='guide'){
  panel.innerHTML='<p>Academia do Eclipse · 5v5. O Dia ganha mais ouro por golpe final. A Noite começa equipada e rouba vida no escuro. À luz do dia, procure arbustos ou torres aliadas.</p><p>Derrube as duas torres de uma rota para expor o núcleo. Aos 2min35 ou na queda de um núcleo começa a trégua. As duas turmas têm 70 s para derrotar o Regente no meio. Cada torre caída tira 950 de vida do chefe. Um jogador precisa acertá-lo para romper o selo que protege os 20% finais.</p>'+
   '<p>'+(v.mobile?'Arraste o controle à esquerda para andar. Toque em um alvo ou use o botão de ataque. Toque nas magias para usar a mira automática ou arraste as magias de ataque para mirar.':'Clique no chão ou use as setas para mover. Clique em um inimigo para persegui-lo. Espaço seleciona um alvo próximo. Use Q, E e R na direção do cursor ou clique nos ícones para usar a mira automática.')+'</p>'+
   '<p>Ataques básicos automáticos. R libera no nível 5. D coloca uma sentinela por 42 s. Clique no minimapa para andar. Cace Exilados de nível E para ganhar ouro e roubar vida por 33 s.</p><p>A primeira Astra do Dia troca de turma aos 90 s ou antes com o R de Vesper da Noite após 65 s. Nix do Dia perde o controle com 100% de sede. Use F, a cura de Astra ou volte à base.</p>'
  (kits[$('home').hidden?g.player.skin:Number(localStorage.getItem('rb:hero'))]||spells).forEach(([n,d,s,c],i)=>panel.insertAdjacentHTML('beforeend','<div class="line">'+(i===4?'<svg style="width:49px;color:#98e6ff"><use href="#recall"/></svg>':'<span class="art a'+(i===5?11:i+4)+'"></span>')+'<div><b>'+keys[i]+' · '+n+'</b><small>'+d+(s?' '+s+' s de recarga.':'')+(c?' '+c+' de mana.':'')+'</small></div></div>'))
  addButton($('home').hidden?'Voltar à arena':'Voltar ao menu',close,true)
 }
 $('window').scrollTop=0
 ;(id==='end'?panel.querySelector('button'):$('close')).focus({preventScroll:true})
}
$('close').onclick=close;modal.onclick=e=>{if(e.target===modal)close()}
for(let [id,n] of Object.entries({store:'store',score:'score',guide:'guide',pauseBtn:'pause'}))$(id).onclick=()=>open(n)
$('audio').onclick=()=>{
 sound=!sound;$('audio').querySelector('use').setAttribute('href',sound?'#sound':'#muted')
 $('audio').setAttribute('aria-label',sound?'Desativar som':'Ativar som')
 $('homeAudio').querySelector('use').setAttribute('href',sound?'#sound':'#muted')
 if(sound){unlock();tone(520,850,.23)}
}
for(let i=0;i<6;i++){
 let b=document.createElement('button'),[name,desc,cd,mana]=spells[i]
 b.className='ability';b.dataset.i=i;b.setAttribute('aria-label',keys[i]+' · '+name)
 b.innerHTML=(i===4?'<span class="art"><svg><use href="#recall"/></svg></span>':'<span class="art a'+(i===5?11:i+4)+'"></span>')+
  '<span class="cool" id="cool'+i+'"></span><kbd>'+keys[i]+'</kbd>'+(i===5?'<span id="stock">2</span>':'')
 b.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||menu||v.mobile)return
  const [name,desc,cd,mana]=kits[g.player.skin][i]
  $('tip').innerHTML='<b>'+keys[i]+' · '+name+'</b>'+desc+(cd?'<small>'+cd+' s de recarga'+(mana?' · '+mana+' de mana':'')+'</small>':'')
  $('tip').style.display='block'
 }
 b.onpointerleave=()=>{$('tip').style.display='none'}
 b.onpointerdown=e=>{
  e.preventDefault();if(!begin())return
  $('tip').style.display='none';b.setPointerCapture(e.pointerId)
  held={x:e.clientX,y:e.clientY,id:e.pointerId,i}
 }
 b.onpointermove=e=>{
  if(held?.id!==e.pointerId||![0,2,3].includes(i))return
  let x=e.clientX-held.x,y=e.clientY-held.y,l=Math.hypot(x,y)
  if(l<9){v.aim=null;return}
  let dir=v.direction(x/l,y/l),reach=i===2?(g.player.skin===2?5:3.85):i===3?clamp(l/10,1,[8.4,7.4,8.4,5.8,7.6,8.4][g.player.skin]):[9.76,5.59,9.69,3.1,9.76,9.76][g.player.skin]
  v.aim={x:g.player.x+dir.x*reach,z:g.player.z+dir.z*reach,i}
 }
 b.onpointerup=e=>{if(held?.id===e.pointerId){cast(i,v.aim);held=null;v.aim=null}}
 b.onpointercancel=()=>{held=null;v.aim=null}
 b.onclick=e=>{if(!e.detail&&begin())cast(i)}
 $('spells').appendChild(b)
}
function nearest(x,y){
 let best=null,score=Infinity
 for(let u of g.units){
  if(!g.valid(g.player,u)||!visibleTo(g,u,g.player.team))continue
  let [X,Y]=v.world(u.x,u.z,u.base?1.9:u.epic?2:u.hero||u.neutral?1:.5),k=Math.hypot(x-X,(y-Y)*(u.base?.67:.89))
  if(k<Math.max(19,v.s*(u.base?1.39:u.epic?2:u.hero||u.neutral?.93:.57))&&k<score){score=k;best=u}
 }
 return best
}
function attack(){
 if(!begin())return
 let t=g.target(g.player,6.5,true)||g.target(g.player,30)
 if(t)moveTo(t.x,t.z,t)
}
$('attack').onclick=attack
$('game').onpointermove=e=>{
 if(e.pointerType!=='mouse')return
 let t=v.hover=nearest(e.clientX,e.clientY);aim=t||v.inverse(e.clientX,e.clientY)
 $('game').style.cursor=t?'pointer':'crosshair'
}
$('game').onpointerleave=()=>{aim=null;v.hover=null}
$('game').oncontextmenu=e=>e.preventDefault()
$('game').onpointerdown=e=>{
 if(!begin())return
 let pos=v.inverse(e.clientX,e.clientY),u=nearest(e.clientX,e.clientY)
 moveTo(pos.x,pos.z,u)
 if(e.pointerType==='mouse')aim=u||pos
}
$('mapBox').onclick=e=>{
 if(!begin())return
 let r=$('map').getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*200,y=((e.clientY-r.top)/r.height-.5)*200
 moveTo((x-y)*Math.SQRT1_2/3.28,(x+y)*Math.SQRT1_2/3.28)
}
function placeWard(pos){
 if(!begin()||g.truce||online&&performance.now()<freeze)return
 const pt=pos||g.player
 if(g.ward(pt)){if(online)send(['ward',pt.x,pt.z]);message('Sentinela ativa por 42 s')}
}
$('ward').onclick=()=>placeWard()
function stick(e){
 if(e.pointerId!==pad)return
 let r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,l=Math.hypot(x,y)||1,m=Math.min(l,r.width*.297)
 $('nub').style.transform='translate('+x*m/l+'px,'+y*m/l+'px)'
 g.mv=l<4?{x:0,z:0}:v.direction(x/l,y/l)
}
$('pad').onpointerdown=e=>{e.preventDefault();if(!begin())return;pad=e.pointerId;$('pad').setPointerCapture(pad);stick(e)}
$('pad').onpointermove=stick
$('pad').onpointerup=$('pad').onlostpointercapture=$('pad').onpointercancel=e=>{if(e.pointerId===pad){pad=null;$('nub').style.transform='';g.mv={x:0,z:0}}}
function motion(){
 if(pad!==null)return
 let x=Number(pressed.has('ArrowRight'))-Number(pressed.has('ArrowLeft')),y=Number(pressed.has('ArrowDown'))-Number(pressed.has('ArrowUp')),l=Math.hypot(x,y)||1
 g.mv=v.direction(x/l,y/l)
}
window.addEventListener('keydown',e=>{
 if(!$('home').hidden){if(menu&&e.key==='Escape')close();return}
 if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey)return
 let k=e.key.toUpperCase()
 if(k==='ESCAPE'||k==='P'||k==='TAB'&&!menu){
  e.preventDefault();if(e.repeat)return
  if(menu)close();else open(k==='P'?'store':k==='TAB'?'score':'pause')
  return
 }
 if(menu)return
 if(e.key.startsWith('Arrow')){e.preventDefault();if(begin()){pressed.add(e.key);motion()}return}
 if(k==='D'&&!e.repeat){placeWard(aim);return}
 if(k===' '){e.preventDefault();if(!e.repeat)attack();return}
 let i=keys.indexOf(k)
 if(!e.repeat&&i>=0&&begin()){
  let target=aim
  if(target?.hp<=0)target=null
  if(i===2&&Math.hypot(g.mv.x,g.mv.z)>.1)target=null
  cast(i,target)
 }
})
window.addEventListener('keyup',e=>{pressed.delete(e.key);motion()})
window.addEventListener('blur',resetPad)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!menu&&!online)open('pause')})
function resize(){
 v.resize();resetPad()
 $('hint').innerHTML=v.mobile?'Toque para jogar':'<svg><use href="#mouse"/></svg><span>Clique para mover e atacar</span>'
 if(menu&&$('home').hidden)v.draw(g,0)
}
window.addEventListener('resize',resize)
function frame(now){
 let dt=Math.max(0,Math.min(.25,(now-stamp)*.001))
 stamp=now
 if($('home').hidden&&(!menu||online)){
  frameTime+=dt
  if(started&&(!online||now>=freeze)){
   if(online){
    if(g.end<0){
     const {x,z}=g.mv
     if(x!==lastNetworkMotion.x||z!==lastNetworkMotion.z){send(['dir',x,z]);lastNetworkMotion={x,z}}
     behind+=dt
     if(behind<Math.min(.99,Math.max(.40,networkPeriod*1.35))){
      acc+=dt
      while(acc>=1/30&&g.end<0){g.step(1/30);acc-=1/30}
      g.events.length=0
     }
    }
   }else{
    acc+=dt
    while(acc>=1/60&&g.end<0){g.step(1/60);acc-=1/60}
    events()
   }
  }
  hud();v.draw(g,dt)
 }
 requestAnimationFrame(frame)
}
await ready
v.motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
resize();stamp=performance.now();frame(stamp);$('loading').hidden=true

initLobby({sync:syncMatch,exit:exitMatch,solo:launchSolo,audio:()=>$('audio').click(),guide:()=>open('guide')})
