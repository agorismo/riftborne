import {routes,preferred,faceslot,champions,kits,restore,execute,clamp} from './arena.js?v=3.0.0'
import {renderModel} from './models.js?v=3.0.0'
const el=id=>document.getElementById(id),body=el('lobbyBody'),overlay=el('overlay'),heroPrefs='rb:hero',stored='rb:room'
const home=el('home'),error=el('error')
const root=new URL('.',location.href)
const live='https://riftborne-arena.workspace-527307.chatgpt.site/'
const pages=location.hostname.endsWith('.github.io')

let hero=clamp(Number(localStorage.getItem(heroPrefs))||0,0,5),profile={},mode='',room=null,lock=false,timeout=0,generation=0,handlers={},afterAuth=null
let sequence=0,seen=0,out=[],net=false,sessionCode='',inputTimer=0
const icon=i=>'<span class="art a'+i+'"></span>'
const codeOK=x=>/^[A-Z2-9]{6}$/.test(x)
let lane=null
const laneIndex=()=>lane??preferred[hero]
const selector=()=>'<div class="routePicker" aria-label="Escolha a rota">'+routes.map((r,i)=>'<button data-lane="'+i+'" aria-pressed="'+(i===laneIndex())+'">'+r+'</button>').join('')+'</div>'
function bindRoutes(roomMode){
 const buttons=body.querySelectorAll('[data-lane]')
 buttons.forEach(b=>b.onclick=()=>{
  lane=Number(b.dataset.lane)
  buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
  if(roomMode)run(()=>actionRoom('hero',{hero,lane}))
 })
}
const heroLabel=h=>champions[h].name+' · '+champions[h].role
const format=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')

function passPage(intent,code=''){
 if(!pages)return false
 const target=new URL(live)
 target.searchParams.set('acao',intent);target.searchParams.set('heroi',hero);target.searchParams.set('rota',laneIndex())
 if(code)target.searchParams.set('sala',code)
 location.assign(target.href)
 return true
}
async function call(path,payload={}){
 const headers={'Content-Type':'application/json'},guest=sessionStorage.getItem('rb:guest')
 if(guest)headers['X-Rift-Guest']=guest
 const res=await fetch(new URL('api/'+path,root),{method:'POST',headers,credentials:'same-origin',cache:'no-store',body:JSON.stringify(payload),signal:AbortSignal.timeout(9000)})
 let data
 try{data=await res.json()}catch{throw Error('Servidor indisponível. Tente novamente.')}
 if(!res.ok)throw Object.assign(Error(data.error||'Falha ao conectar.'),{status:res.status})
 return data
}
function fail(e){
 if(e.status===401){profile={};sessionStorage.removeItem('rb:guest');el('identity').textContent='Entrar'}
 error.textContent=e.status||e.message&&!['TypeError','TimeoutError'].includes(e.name)?e.message:'Conexão interrompida. Tente novamente.'
}
async function run(f){
 if(lock)return
 lock=true;error.textContent=''
 try{await f()}catch(e){if(overlay.hidden)show('problem','Falha ao conectar');fail(e)}finally{lock=false}
}
function show(id,title,wide=false){
 mode=id;el('heading').textContent=title;el('eyebrow').textContent='Riftborne'
 body.replaceChildren();error.textContent='';overlay.hidden=false
 document.querySelector('.sheet').classList.toggle('wide',wide)
 document.querySelector('.sheet').scrollTop=0
}
function close(){
 if(mode==='loading')return
 if(room){run(leave);return}
 mode='';overlay.hidden=true;afterAuth=null;body.replaceChildren()
}
function btn(text,act,style='btn',parent=body){
 let b=document.createElement('button');b.className=style;b.type='button';b.textContent=text
 b.onclick=()=>run(act);parent.append(b);return b
}
function picks(dest,fn){
 dest.innerHTML=''
 champions.forEach((h,i)=>{
  let b=document.createElement('button');b.className='pick'+(hero===i?' active':'')
  b.title=h.name+' · '+h.role;b.setAttribute('aria-label',b.title)
  b.setAttribute('aria-pressed',String(hero===i));b.innerHTML=icon(faceslot(i))
  b.onclick=()=>{choose(i);fn?.(i)}
  dest.appendChild(b)
 })
}
function choose(i){
 hero=idHero(i);localStorage.setItem(heroPrefs,String(hero));picks(el('picks'))
 el('chosen').textContent=champions[hero].name;el('role').textContent=champions[hero].role
}
function idHero(i){return Number.isInteger(i)&&champions[i]?i:0}
let inspectFace=true
function roster(){
 show('heroes','Heróis',true)
 const c=champions[hero]
 body.innerHTML='<div class="heroPreview"><canvas width="700" height="630" aria-label="Modelo 3D de '+c.name+'"></canvas><button class="zoom" type="button"></button></div><div class="heroRow"></div><b>'+heroLabel(hero)+'</b><p>'+c.style+'</p><div class="attributes"><strong>'+c.hp+' PV</strong><span>Ataque '+c.atk+'</span><span>Alcance '+c.range.toFixed(1)+'</span></div>'
 const skills=document.createElement('div')
 skills.className='kit';skills.dataset.hero=hero
 const strip=document.createElement('div'),detail=document.createElement('aside')
 skills.append(strip,detail);body.append(skills)
 const skill=(i)=>{
  const [name,desc,cd,mana]=kits[hero][i]
  strip.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  detail.innerHTML='<b>'+name+'</b><small>'+cd+' s · '+mana+' mana</small><div>'+desc+'</div>'
 }
 for(let i=0;i<4;i++){
  let b=document.createElement('button')
  b.setAttribute('aria-label','QWER'[i]+' · '+kits[hero][i][0])
  b.innerHTML=icon(i+4)+'<span>'+'QWER'[i]+'</span>'
  b.onclick=b.onfocus=()=>skill(i);strip.append(b)
 }
 skill(0)
 picks(body.querySelector('.heroRow'),roster)
 const canvas=body.querySelector('canvas'),ctx=canvas.getContext('2d')
 let spin=.08,touch=null,auto=true,last=''
 ctx.scale(2,2)
 let swap=body.querySelector('.zoom')
 const toggle=()=>{
  swap.textContent=inspectFace?'Corpo inteiro':'Ver rosto'
  canvas.setAttribute('aria-label',(inspectFace?'Rosto de ':'Modelo de ')+c.name+'. Arraste para girar.')
 }
 swap.onclick=()=>{inspectFace=!inspectFace;toggle();last=''}
 toggle()
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touch=e.clientX;auto=false}
 canvas.onpointermove=e=>{if(touch!==null){spin+=(e.clientX-touch)*.016;touch=e.clientX;auto=false}}
 canvas.onlostpointercapture=()=>touch=null
 const draw=ms=>{
  if(!canvas.isConnected)return
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const yaw=spin+(!reduced&&auto?Math.sin(ms*.00056)*(inspectFace?.32:.85):0)
  const blink=inspectFace&&!reduced&&ms%4680<118
  const key=Math.round(yaw*90/Math.PI)+'-'+blink
  if(key===last){requestAnimationFrame(draw);return}
  last=key
  ctx.clearRect(0,0,350,315)
  let {image,size,origin}=renderModel(c.model,1,yaw,0,0,inspectFace?'face':true,blink)
  if(inspectFace){
   ctx.drawImage(image,0,-10,350,350)
   const shadow=ctx.createLinearGradient(0,241,0,315)
   shadow.addColorStop(0,'#08173000');shadow.addColorStop(1,'#0b1b30')
   ctx.fillStyle=shadow;ctx.fillRect(0,240,350,75)
   requestAnimationFrame(draw);return
  }
  const gl=ctx.createRadialGradient(175,272,1,175,272,125)
  gl.addColorStop(0,'#09101f');gl.addColorStop(.67,'#2d7a95');gl.addColorStop(1,'#0b1d29')
  ctx.beginPath();ctx.ellipse(175,272,119,28,0,0,Math.PI*2);ctx.fillStyle=gl;ctx.fill()
  ctx.lineWidth=2;ctx.strokeStyle='#f3d58e';ctx.stroke()
  ctx.beginPath();ctx.ellipse(175,272,104,23,0,0,Math.PI*2);ctx.strokeStyle='#6ccfeb';ctx.stroke()
  let w=size*88;ctx.drawImage(image,175-w/2,267-origin*88+2*Math.sin(ms*.004),w,w)
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
 btn('Selecionar '+c.name,close,'btn primary')
}
async function refresh(){
 if(pages){el('connection').textContent='GitHub Pages';return}
 profile=await call('profile')
 if(!profile.name)sessionStorage.removeItem('rb:guest')
 el('identity').textContent=profile.name&&!profile.guest?profile.name:'Entrar'
 el('connection').textContent='Servidor online';el('connection').classList.add('live')
}
function login(signup=false){
 if(passPage('conta'))return
 show('login',signup?'Criar conta':'Entrar')
 body.innerHTML='<form id="form"><label>Nome de jogador<input id="nick" required autocomplete="username" minlength="3" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" placeholder="Seu apelido" spellcheck="false" autocapitalize="none"></label><label>Senha<input id="pwd" required type="password" minlength="10" maxlength="120" autocomplete="'+(signup?'new-password':'current-password')+'" placeholder="Mínimo de 10 caracteres"></label>'+(signup?'<label>Confirmar senha<input type="password" id="confirmPwd" required autocomplete="new-password"></label><p class="muted">Seu apelido e placar serão públicos. Guarde sua senha. Ainda não há recuperação por e-mail.</p>':'')+'<button type="submit" class="btn primary">'+(signup?'Criar conta':'Entrar')+'</button></form>'
 btn(signup?'Já tenho uma conta':'Criar conta',()=>login(!signup),'plain')
 if(afterAuth)btn('Jogar como visitante',async()=>{
  const a=await call('guest');sessionStorage.setItem('rb:guest',a.token);await refresh();const then=afterAuth;afterAuth=null;await then?.()
 })
 el('form').onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
   let name=el('nick').value.trim(),pw=el('pwd').value
   if(signup&&el('confirmPwd').value!==pw)throw Error('As senhas não coincidem.')
   let s=el('form').querySelector('button');s.disabled=true;s.textContent='Conectando…'
   try{
    let enc=new TextEncoder()
    const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits'])
    const raw=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('riftborne/v2/'+name.toLowerCase()),iterations:600000},k,256)
    const proof=Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')
    await call(signup?'signup':'login',{name,proof});sessionStorage.removeItem('rb:guest');await refresh()
    if(!profile.name)throw Error('Ative os cookies para entrar.')
    const then=afterAuth;afterAuth=null
    if(then)await then()
    else account()
   }finally{s.disabled=false;s.textContent=signup?'Criar conta':'Entrar'}
  })
 }
}
function account(){
 if(!profile.name||profile.guest)return login()
 show('profile',profile.name)
 el('eyebrow').textContent='Meu perfil'
 body.innerHTML='<div class="attributes"><b>'+profile.games+' jogos</b><span>'+profile.wins+' vitórias</span><span>'+profile.kills+' abates</span></div><p><b>Últimas partidas</b></p>'
 for(let h of profile.history)body.insertAdjacentHTML('beforeend','<div class="podium"><span>'+champions[h.hero].name+' · '+(h.won?'Vitória':'Derrota')+'</span><span>'+h.kills+'/'+h.deaths+'/'+h.assists+'</span><span>'+format(h.duration)+'</span></div>')
 if(!profile.history.length)body.insertAdjacentHTML('beforeend','<p class="muted">Jogue online para começar o histórico.</p>')
 btn('Sair da conta',async()=>{await call('logout');sessionStorage.removeItem(stored);el('reconnect').hidden=true;el('quick').hidden=false;await refresh();close()})
}
async function ranking(){
 if(passPage('ranking'))return
 show('rank','Ranking')
 const {rows}=await call('ranking')
 if(mode!=='rank')return
 body.innerHTML='<div class="podium"><b>Jogador</b><span>Vitórias</span><span>Abates</span></div>'
 rows.forEach((r,i)=>body.insertAdjacentHTML('beforeend','<div class="podium"><span>'+(i+1)+' · '+r.name+'</span><span>'+r.wins+'</span><span>'+r.kills+'</span></div>'))
 if(!rows.length)body.innerHTML='<p class="muted">A primeira partida online entre contas registradas vai inaugurar o ranking.</p>'
 btn('Voltar',close)
}
function enter(code=''){
 show('enter','Entrar na sala')
 body.innerHTML='<form id="enterForm"><label>Código da sala<input id="code" autocomplete="off" required maxlength="6" minlength="6" placeholder="ABC234" value="'+(codeOK(code)?code:'')+'"></label><button class="btn primary" type="submit">Entrar na sala</button></form>'
 el('enterForm').onsubmit=e=>{e.preventDefault();const code=el('code').value.trim().toUpperCase()
  if(!codeOK(code)){error.textContent='Confira o código de seis caracteres.';return}
  run(()=>connect('join',code))
 }
}
async function connect(action,code=''){
 if(passPage(action,code))return
 if(!profile.name){afterAuth=()=>connect(action,code);login();return}
 let gen=++generation
 show('loading','Conectando…')
 try{
  const r=await call(action,{code,hero,lane:laneIndex()})
  if(gen!==generation||mode!=='loading')return
  room=r;sessionStorage.setItem(stored,r.code)
  renderRoom(r);if(!net)poll(gen)
 }catch(e){if(action==='poll'&&[404,403,409,410].includes(e.status)){sessionStorage.removeItem(stored);el('reconnect').hidden=true;el('quick').hidden=false}show('problem','Sala indisponível');throw e}
}
async function leave(){
 let code=room?.code;generation++;clearTimeout(timeout);net=false;room=null;sessionStorage.removeItem(stored);el('reconnect').hidden=true;el('quick').hidden=false;close()
 if(code)await call('leave',{code})
}
async function actionRoom(action,extra={}){
 if(!room)return
 const code=room.code,r=await call(action,{code,...extra})
 if(room?.code===code)renderRoom(r)
}
function renderRoom(r){
 if(r.revision<room.revision||net)return
 room=r
 if(r.phase!=='lobby'){launch(r);return}
 if(mode!=='room'){
  show('room',r.quick?'Partida rápida':'Sala de batalha',true)
  body.innerHTML='<button class="invite" id="copy"><small>'+r.code+'</small>Copiar convite</button><div class="teams"></div><p id="line" class="muted"></p><div class="heroRow"></div>'+selector()+'<div class="pairs" id="roomActions" ></div>'
  el('copy').onclick=async()=>{
   let link=new URL(root);link.searchParams.set('sala',r.code)
   try{await navigator.clipboard.writeText(link.href);el('copy').textContent='Convite copiado · '+r.code}
   catch{el('copy').textContent='Código da sala · '+r.code}
  }
  btn('Trocar de time',()=>actionRoom('switch'),'',el('roomActions'))
  btn('Sair da sala',leave,'',el('roomActions'))
  bindRoutes(true)
  btn('Começar partida',()=>actionRoom('start'),'btn primary').id='startGame'
  picks(body.querySelector('.heroRow'),h=>{picksInRoom();run(()=>actionRoom('hero',{hero:h,lane:laneIndex()}))})
 }
 for(const b of body.querySelectorAll('[data-lane]'))b.setAttribute('aria-pressed',String(Number(b.dataset.lane)===laneIndex()))
 body.querySelector('.teams').innerHTML=[0,1].map(team=>{
  let html='<div class="side '+(team?'red':'')+'">'+(team?'Turma da Noite':'Turma do Dia')
  for(let i=team*5;i<team*5+5;i++){
   let m=r.members.find(p=>p.slot===i)
   html+=m?'<div class="member '+(i===r.slot?'me':'')+'">'+icon(faceslot(m.hero))+'<div>'+m.name+(i===r.slot?' · você':'')+'<small>'+(m.online?champions[m.hero].name+' · '+routes[m.lane]:'Reconectando…')+'</small></div></div>':'<div class="member bot">'+icon(faceslot([0,1,2,3,5,4,1,0,5,3][i]))+'<div>Vaga livre<small>Bot se faltar jogador</small></div></div>'
  }
  return html+'</div>'
 }).join('')
 const enough=r.members.some(p=>p.slot<5)&&r.members.some(p=>p.slot>=5)
 el('startGame').hidden=!r.host;el('startGame').disabled=!enough
 el('line').textContent=r.start?'Começa em '+Math.ceil(r.start/1000)+' s':!enough?r.quick?'Buscando adversários…':'Convide pelo menos um adversário.':r.host?'Sua sala está pronta. As vagas livres serão preenchidas por bots.':'Aguardando o líder começar.'
}
function picksInRoom(){picks(body.querySelector('.heroRow'),h=>{picksInRoom();run(()=>actionRoom('hero',{hero:h,lane:laneIndex()}))})}
function poll(gen){
 clearTimeout(timeout)
 timeout=setTimeout(async()=>{
  if(!room||gen!==generation||net)return
  try{if(!lock){await actionRoom('poll');error.textContent=''}}
  catch(e){if([401,403,404,410].includes(e.status)){room=null;show('lost','Sala encerrada');fail(e);return}fail(e)}
  if(gen===generation&&!net)poll(gen)
 },1050)
}
function launch(r){
 clearTimeout(timeout);net=true;room=r;sessionCode=r.code;lastDir={x:0,z:0};sequence=Math.max(r.ack||0,0);seen=0;out=[];clearTimeout(inputTimer)
 show('loading','Entrando na arena')
 sync(generation)
}
let syncPending=false,immediate=false,lastDir={x:0,z:0}
function schedule(delay){
 if(!net)return
 if(syncPending){immediate=true;return}
 clearTimeout(timeout);const gen=generation;timeout=setTimeout(()=>sync(gen),delay)
}
async function sync(gen){
 if(!net||generation!==gen||syncPending)return
 syncPending=true;immediate=false
 let gap=156
 const start=performance.now()
 if(out.length&&!out[0].seq){
   let seq=++sequence
   for(let item of out.slice(0,10))item.seq=seq
 }
 const seq=out[0]?.seq,commands=out.filter(c=>c.seq===seq).map(c=>c.cmd)
 try{
  let r=await call('sync',{code:sessionCode,seen,seq,commands})
  if(!net||gen!==generation)return
  const latency=Math.floor(performance.now()-start)
  room=r;out=out.filter(c=>!c.seq||c.seq>r.ack);sequence=Math.max(sequence,r.ack)
  if(!r.board)throw Error('Sincronização interrompida.')
  const g=restore(r.board,r.slot),first=home.hidden===false
  const fx=r.fx.filter(e=>(!e.only||e.only===g.player.id)&&(e.type!=='number'||e.source===g.player.id||e.victim===g.player.id))
  seen=r.serial
  if(first){home.hidden=true;overlay.hidden=true;mode='';el('arena').hidden=false;el('network').hidden=false}
  el('network').textContent=r.code+' · '+latency+' ms'
  const remaining=Math.ceil(r.start/1000)
  el('countdown').hidden=!remaining;el('countdown').textContent=remaining||''
  for(let item of out)execute(g,r.slot,item.cmd)
  if(g.end>=0){
   net=false;room=null;sessionStorage.removeItem(stored);el('reconnect').hidden=true
  }
  handlers.sync(g,first,fx,r.start)
  gap=Math.max(30,160-latency)
 }catch(e){
  if(generation!==gen)return
  if([401,403,404,410].includes(e.status)||!home.hidden){
   net=false;room=null;handlers.exit();show('lost','Conexão interrompida');fail(e);return
  }
  el('network').textContent='Reconectando…';gap=650
 }finally{
  syncPending=false
  if(net)schedule(immediate?14:gap)
 }
}
// If a snapshot is already in flight, deliver the controls without waiting
// for its response. The next sync retransmits until the simulation confirms them.
function sendAhead(gen){
 if(!net||gen!==generation||!syncPending||!out.length||out[0].seq)return
 const seq=++sequence,batch=out.slice(0,10)
 for(const item of batch)item.seq=seq
 call('input',{code:sessionCode,seq,commands:batch.map(c=>c.cmd)}).catch(()=>{})
}
export function send(cmd){
 if(!net)return
 if(cmd[0]==='dir'){
  const [_,x,z]=cmd
  if(Math.abs(x-lastDir.x)<.018&&Math.abs(z-lastDir.z)<.018)return
  lastDir={x,z}
  if(out.at(-1)?.cmd[0]==='dir'&&!out.at(-1)?.seq)out.pop()
 }
 if(out.length<36)out.push({cmd})
 if(syncPending&&!out[0].seq){
  const gen=generation
  clearTimeout(inputTimer);inputTimer=setTimeout(()=>sendAhead(gen),12)
 }
 schedule(8)
}
export function goHome(){
 const old=room?.code
 generation++;net=false;room=null;clearTimeout(timeout);mode=''
 if(old)call('leave',{code:old}).catch(()=>{})
 el('network').hidden=true;el('countdown').hidden=true;el('arena').hidden=true;home.hidden=false
 sessionStorage.removeItem(stored);overlay.hidden=true;el('reconnect').hidden=true
 el('quick').hidden=false;refresh().catch(()=>{})
}
export async function initLobby(api){
 handlers=api
 let params=new URLSearchParams(location.search),action=params.get('acao'),code=params.get('sala')||''
 if(/^[0-3]$/.test(params.get('rota')))lane=Number(params.get('rota'))
 choose(params.has('heroi')?Number(params.get('heroi')):hero)
 for(let i=0;i<44;i++){
  const ember=document.createElement('i')
  ember.style.cssText='--size:'+(i%3+1)+'px;--left:'+(Math.random()*105-7)+'%;--duration:'+(8+Math.random()*17)+'s;--delay:-'+Math.random()*23+'s'
  document.querySelector('.embers').appendChild(ember)
 }
 el('account').onclick=account;el('roster').onclick=el('details').onclick=roster
 el('homePlay').onclick=()=>{el('quick').focus();el('quick').animate([{filter:'brightness(1.65)'},{filter:'none'}],500)}
 el('leaders').onclick=()=>run(ranking)
 el('homeAudio').onclick=api.audio;el('how').onclick=api.guide
 el('practice').onclick=()=>{
  show('train','Academia do Eclipse')
  body.innerHTML='<div class="duo">'+icon(faceslot(hero))+'<b>'+heroLabel(hero)+'</b></div><p>'+champions[hero].style+'</p>'+selector()+'<p>Avance na sua rota. Aos 2min35 ou na queda de um núcleo, as duas turmas têm 70 s para derrotar o Regente no meio. Acerte-o para romper o selo.</p>'
  bindRoutes(false)
  for(const side of [0,1])btn(side?'Noite · Começar com equipamento':'Dia · Ganhar mais ouro por tropa',()=>{
   close();home.hidden=true;el('arena').hidden=false;api.solo(hero,laneIndex(),side)
  },side?'btn blood':'btn primary')
 }
 el('quick').onclick=()=>run(()=>connect('quick'))
 el('createRoom').onclick=()=>run(()=>connect('create'))
 el('joinRoom').onclick=()=>enter()
 el('dismiss').onclick=close;overlay.onclick=e=>{if(e.target===overlay&&!room)close()}
 el('reconnect').onclick=()=>run(()=>connect('poll',sessionStorage.getItem(stored)))
 window.addEventListener('keydown',e=>{
  if(!home.hidden&&!overlay.hidden&&e.key==='Escape'){e.preventDefault();close()}
 })
 try{await refresh()}catch{el('connection').textContent='Servidor indisponível'}
 if(codeOK(sessionStorage.getItem(stored))&&profile.name&&!net){el('reconnect').hidden=false;el('quick').hidden=true}
 if(codeOK(code)&&action==='join')run(()=>connect('join',code))
 else if(codeOK(code))enter(code)
 else if(action==='conta')account()
 else if(action==='ranking')run(ranking)
 else if(['quick','create'].includes(action))run(()=>connect(action))
 if(params.size)history.replaceState(null,'',root.pathname)
}

export function aftermath(panel,exit){
 const code=sessionCode
 const box=document.createElement('form')
 box.className='after'
 box.innerHTML='<b>Chat das duas turmas · 10 min</b><div role="log"></div><div class="chatRow"><input aria-label="Mensagem" placeholder="Combinar revanche…" maxlength="140" autocomplete="off"><button type="submit" class="btn">Enviar</button></div><small></small>'
 panel.append(box)
 const log=box.querySelector('[role=log]'),field=box.querySelector('input'),err=box.querySelector('small')
 let timer,busy=false,prev=''
 async function update(line){
  clearTimeout(timer)
  if(!box.isConnected||home.hidden===false||code!==sessionCode||busy)return
  busy=true
  try{
   const {lines}=await call('chat',{code,line})
   if(line)field.value=''
   if(prev!==JSON.stringify(lines)){
    prev=JSON.stringify(lines);log.replaceChildren()
    for(const {name,line} of lines){
     const item=document.createElement('div');item.textContent=name+'  ·  '+line;log.append(item)
    }
    log.scrollTop=log.scrollHeight
   }
   err.textContent=''
  }catch(e){err.textContent=e.message;if(e.status===410||e.status===403){field.disabled=true;return}}
  finally{busy=false}
  timer=setTimeout(()=>update(),2800)
 }
 box.onsubmit=e=>{e.preventDefault();if(field.value.trim())update(field.value.trim())}
 const duel=btn('Criar sala de revanche',()=>{},'btn primary',panel)
 duel.onclick=async()=>{
  duel.disabled=true
  try{const r=await call('create',{hero,lane:laneIndex()})
   clearTimeout(timer)
   await call('chat',{code,line:'Revanche na sala '+r.code}).catch(()=>{})
   exit();room=r;sessionStorage.setItem(stored,r.code);renderRoom(r);poll(generation)
  }catch(e){duel.disabled=false;err.textContent=e.message}
 }
 update()
}
