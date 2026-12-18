import {preferred,multiplayer,pack,restore,execute} from '../docs/arena.js'
const alpha='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const key=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),c=>alpha[c%32]).join('')
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')
const encode=s=>new TextEncoder().encode(s)
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',encode(s)))
const idHero=x=>Number.isInteger(x)&&x>=0&&x<=5?x:0
const idLane=(x,h)=>Number.isInteger(x)&&x>=0&&x<=3?x:preferred[idHero(h)]
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
const json=(data,headers={},status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}})
const sessionCookie=(value,ttl,secure)=>'rb_session='+value+'; HttpOnly; Path=/; SameSite=Strict; Max-Age='+ttl+(secure?'; Secure':'')
async function secureHash(proof,salt){
 const k=await crypto.subtle.importKey('raw',encode(proof),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode(salt),iterations:100000},k,256))
}
function equal(a,b){
 if(a.length!==b.length)return false
 let v=0
 for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i)
 return v===0
}
function freeSlot(members,side=null){
 const order=side===null?[0,5,1,6,2,7,3,8,4,9]:side?[5,6,7,8,9]:[0,1,2,3,4]
 return order.find(i=>!members.some(p=>p.slot===i))
}
function visible(r,uid,now,extra={}){
 const me=r.members.find(u=>u.uid===uid)
 return {code:r.code,quick:!!r.quick,phase:r.phase,slot:me?.slot,host:r.members[0]?.uid===uid,
  members:r.members.map(({slot,name,hero,lane,last,guest,left})=>({slot,name,hero,lane,guest:!!guest,online:!left&&now-last<8500})),
  revision:r.revision,start:r.start?Math.max(0,r.start-now):null,ack:me?.ack||0,...extra}
}
function roomRow(row){
 if(!row)fail(404,'Sala encerrada ou código incorreto.')
 return {...row,members:JSON.parse(row.members)}
}
function player(me,slot,hero,now,lane){
 return {uid:me.uid,name:me.name,guest:me.guest,slot,hero:idHero(hero),lane:idLane(lane,hero),last:now,ack:0}
}
async function throttle(q,scope,limit,now){
 const bucket=scope+':'+Math.floor(now/60000)
 const row=await q('INSERT INTO rb_throttle VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 RETURNING n',bucket,now+125000).first()
 if(row.n>limit)fail(429,'Muitas tentativas. Aguarde um minuto.')
}
async function auth(op,b,q,db,request,now){
 const secure=new URL(request.url).protocol==='https:'
 const ip=await digest(request.headers.get('cf-connecting-ip')||'dev')
 await throttle(q,op+ip,op==='guest'?60:14,now)
 const guest=op==='guest',nick=String(b.name||'').trim()
 if(!guest&&!/^[a-zA-Z0-9_]{3,16}$/.test(nick))fail(400,'Use de 3 a 16 letras sem acento, números ou _.')
 if(!guest&&(typeof b.proof!=='string'||!/^[0-9a-f]{64}$/.test(b.proof)))fail(400,'Senha inválida.')
 let uid=key(25),name=nick
 if(guest)name='Viajante'+key(4)
 else if(op==='signup'){
  const salt=key(30),hash=await secureHash(b.proof,salt)
  const created=await q('INSERT OR IGNORE INTO rb_accounts VALUES(?,?,?,?,?) RETURNING uid',uid,name,salt,hash,now).first()
  if(!created)fail(409,'Esse nome já está em uso.')
 }else{
  const row=await q('SELECT * FROM rb_accounts WHERE nick=?',name).first()
  const proof=await secureHash(b.proof,row?.salt||key(30))
  if(!row||!equal(row.verifier,proof))fail(401,'Jogador ou senha incorretos.')
  uid=row.uid;name=row.nick
 }
 const token=key(48),ttl=guest?86400:1209600
 await db.batch([q('INSERT INTO rb_sessions VALUES(?,?,?,?,?)',await digest(token),uid,name,+guest,now+ttl*1000),
  q('DELETE FROM rb_sessions WHERE expires<?',now),q('DELETE FROM rb_throttle WHERE expires<?',now),
  q('DELETE FROM rb_rooms WHERE stamp<?',now-1800000)])
 return json({name,guest,token:guest?token:undefined},guest?{}:{'Set-Cookie':sessionCookie(token,ttl,secure)})
}
async function make(q,me,b,quick,now){
 let code=key(6),members=[player(me,0,b.hero,now,b.lane)]
 let r={code,phase:'lobby',members,quick,revision:1,start:0}
 const made=await q(`INSERT INTO rb_rooms
 SELECT ?, 'lobby', ?, 1, ?, ?, 1, 0, NULL WHERE ?=0 OR NOT EXISTS
 (SELECT 1 FROM rb_rooms WHERE quick=1 AND phase='lobby' AND size<10 AND stamp>?)
 RETURNING code`,code,+quick,JSON.stringify(members),now,+quick,now-12000).first()
 if(!made)return null
 return visible(r,me.uid,now)
}
async function quickRoom(q,me,b,now){
 for(let i=0;i<4;i++){
  const row=await q("SELECT code FROM rb_rooms WHERE quick=1 AND phase='lobby' AND size<10 AND stamp>? ORDER BY size DESC, stamp ASC LIMIT 1",now-12000).first()
  if(row)return row
  const made=await make(q,me,b,true,now)
  if(made)return made
 }
 fail(409,'A fila mudou. Tente novamente.')
}
async function lobby(op,b,q,db,me,now){
 let code=b.code
 if(op==='create'||op==='quick'){
  await throttle(q,'create'+me.uid,10,now)
  if(op==='create')return make(q,me,b,false,now)
  const row=await quickRoom(q,me,b,now)
  if(row.members)return row
  code=row.code
 }
 for(let i=0;i<13;i++){
  let r=roomRow(await q('SELECT * FROM rb_rooms WHERE code=?',code).first())
  if(now-r.stamp>1800000)fail(404,'Sala expirada.')
  const joining=op==='join'||op==='quick'
  const known=r.members.find(p=>p.uid===me.uid)
  if(r.phase!=='lobby'){
   if(op==='quick'&&(!known||known.left)){
    const target=await quickRoom(q,me,b,now)
    if(target.members)return target
    code=target.code
    continue
   }
   if(!known||known.left)fail(known?.left?403:409,'Essa partida já começou.')
   if(op==='leave'){
    known.left=true
    let row=await q('UPDATE rb_rooms SET members=?,revision=revision+1 WHERE code=? AND revision=? RETURNING code',JSON.stringify(r.members),code,r.revision).first()
    if(!row)continue
    return {left:true}
   }
   return visible(r,me.uid,now)
  }
  if(!known&&!joining)fail(403,'Você não está nesta sala.')
  const before=r.members.length
  r.members=r.members.filter(m=>m.uid===me.uid||now-m.last<18000)
  let u=known
  if(!u){
   const slot=freeSlot(r.members)
   if(slot===undefined){
    if(op!=='quick')fail(409,'Essa sala já tem dez jogadores.')
    const target=await quickRoom(q,me,b,now)
    if(target.members)return target
    code=target.code
    continue
   }
   u=player(me,slot,b.hero,now,b.lane);r.members.push(u)
  }
  if(op==='leave')r.members=r.members.filter(p=>p!==u)
  if(op==='switch'){
   let slot=freeSlot(r.members,u.slot<5?1:0)
   if(slot===undefined)fail(409,'O outro time está completo.')
   u.slot=slot
  }
  if(op==='hero'){u.hero=idHero(b.hero);u.lane=idLane(b.lane,b.hero)}
  const eligible=r.members.some(p=>p.slot<5)&&r.members.some(p=>p.slot>=5)
  if(op==='start'&&r.members[0]!==u)fail(403,'Apenas o líder pode iniciar.')
  if(op==='start'&&!eligible)fail(409,'É preciso um jogador de cada lado.')
  if(!eligible)r.start=0
  if(eligible&&r.quick&&!r.start)r.start=now+12000
  if(eligible&&r.members.length===10&&r.quick)r.start=Math.min(r.start,now+3000)
  const launch=eligible&&(op==='start'||r.start&&r.start<=now)
  if(!launch&&op==='poll'&&before===r.members.length&&now-u.last<3500)return visible(r,me.uid,now)
  u.last=now
  let state=null
  if(launch){
   r.phase='playing';r.start=now+3000
   const game=multiplayer(r.members)
   state=JSON.stringify({board:pack(game),at:r.start,serial:0,fx:[]})
  }
  if(!r.members.length)r.phase='closed'
  const row=await q('UPDATE rb_rooms SET members=?,size=?,revision=revision+1,stamp=?,start=?,phase=?,state=? WHERE code=? AND revision=? RETURNING revision',JSON.stringify(r.members),r.members.length,now,r.start,r.phase,state,r.code,r.revision).first()
  if(!row)continue
  r.revision=row.revision
  return op==='leave'?{left:true}:visible(r,me.uid,now)
 }
 fail(409,'A sala mudou. Tente novamente.')
}
function simulate(r,state,inputs,now){
 const g=restore(state.board,r.members[0].slot),step=1000/30
 let next=Math.min(now,state.at+2200)
 function tick(time){
  while(state.at+step<=time&&g.end<0){
   for(let m of r.members){
    let h=g.heroes[m.slot]
    h.autoplay=!!m.left||state.at-m.last>8000
    if(state.at-m.last>2200)h.pilot.mv={x:0,z:0}
   }
   g.step(1/30);state.at+=step
  }
 }
 for(let item of inputs){
  const m=r.members.find(u=>u.uid===item.uid)
  if(!m||m.left||item.seq<=m.ack)continue
  tick(Math.min(next,item.created));m.last=Math.max(item.created,m.last);m.ack=item.seq
  if(item.created>=r.start&&g.end<0)for(let cmd of JSON.parse(item.commands))execute(g,m.slot,cmd)
 }
 tick(next)
 if(now-state.at>2500)state.at=now
 for(let e of g.events)if(e.type!=='trail'||state.serial%2===0)state.fx.push({...e,no:++state.serial})
 state.fx=state.fx.slice(-60)
 state.board=pack(g)
 if(g.end>=0)r.phase='end'
}
// Fetch the session, game and pending commands in a single round trip to D1.
// A second writer can win the CAS. In that case, acknowledge only persisted inputs.
async function battle(q,db,hash,b,now){
 if(typeof b.code!=='string'||!/^[A-Z2-9]{6}$/.test(b.code))fail(400,'O código tem seis caracteres.')
 const [session,snapshot,pending]=await db.batch([
  q('SELECT uid FROM rb_sessions WHERE hash=? AND expires>?',hash,now),
  q('SELECT * FROM rb_rooms WHERE code=?',b.code),
  q('SELECT * FROM rb_inputs WHERE code=? ORDER BY created,rowid LIMIT 60',b.code)
 ])
 const me=session.results[0]
 if(!me)fail(401,'Entre novamente para jogar.')
 const code=b.code
 let r=roomRow(snapshot.results[0])
 const user=r.members.find(u=>u.uid===me.uid)
 if(!user||user.left)fail(403,'Você não faz parte desta partida.')
 if(r.phase==='closed'||now-r.stamp>1800000)fail(410,'Partida encerrada.')
 if(r.phase==='lobby')return visible(r,me.uid,now)
 const incoming=Array.isArray(b.commands)&&b.commands.length>0&&b.commands.length<=10
 const fresh=incoming&&Number.isSafeInteger(b.seq)&&b.seq>user.ack&&b.seq<user.ack+1000
 if(fresh&&r.phase==='playing'){
  const cmds=JSON.stringify(b.commands)
  const inserted=await q('INSERT OR IGNORE INTO rb_inputs(code,uid,seq,created,commands) VALUES(?,?,?,?,?) RETURNING seq',code,me.uid,b.seq,now,cmds).first()
  if(inserted)pending.results.push({code,uid:me.uid,seq:b.seq,created:now,commands:cmds})
 }
 for(let i=0;i<4;i++){
  let state=JSON.parse(r.state),u=r.members.find(p=>p.uid===me.uid)
  if(state.board.map!==3)fail(410,'Partida de uma versão antiga. Crie outra sala.')
  const payload=()=>visible(r,me.uid,now,{board:state.board,fx:state.fx.filter(e=>e.no>(b.seen||0)),serial:state.serial})
  if(r.phase==='end')return payload()
  if(!fresh&&!pending.results.length&&now-state.at<115&&now-u.last<1800)return payload()
  const inputs=i===0?pending.results:(await q('SELECT * FROM rb_inputs WHERE code=? ORDER BY created,rowid LIMIT 60',code).all()).results
  u.last=Math.max(u.last,now)
  simulate(r,state,inputs,now)
  let saved=await q('UPDATE rb_rooms SET members=?,phase=?,stamp=?,state=?,revision=revision+1 WHERE code=? AND revision=? RETURNING revision',JSON.stringify(r.members),r.phase,now,JSON.stringify(state),code,r.revision).first()
  if(saved){
   r.revision=saved.revision
   const writes=[]
   if(inputs.length)for(let p of r.members)if(p.ack)writes.push(q('DELETE FROM rb_inputs WHERE code=? AND uid=? AND seq<=?',code,p.uid,p.ack))
   if(r.phase==='end')for(let p of r.members){
    if(p.guest)continue
    const h=state.board.units[p.slot]
    writes.push(q('INSERT OR IGNORE INTO rb_results VALUES(?,?,?,?,?,?,?,?,?)',code+'-'+r.start,p.uid,+(!p.left&&(state.board.end===2||h.team===state.board.end)),h.k,h.d,h.a,p.hero,Math.round(state.board.t),now))
   }
   if(writes.length)await db.batch(writes)
   return payload()
  }
  r=roomRow(await q('SELECT * FROM rb_rooms WHERE code=?',code).first())
  if(now-r.members.find(x=>x.uid===me.uid).last<1700){
   state=JSON.parse(r.state);return payload()
  }
 }
 fail(409,'Sincronizando a sala…')
}
export async function api(request,db){
 try{
  if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json'))fail(405,'Método inválido.')
  const url=new URL(request.url),origin=request.headers.get('origin')
  if(origin&&origin!==url.origin)fail(403,'Origem inválida.')
  const op=url.pathname.split('/').pop(),raw=await request.text()
  if(raw.length>2500)fail(413,'Pedido muito grande.')
  let b
  try{b=JSON.parse(raw)}catch{fail(400,'Dados inválidos.')}
  if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Dados inválidos.')
  const q=(statement,...args)=>args.length?db.prepare(statement).bind(...args):db.prepare(statement)
  const now=Date.now()
  if(['signup','login','guest'].includes(op))return await auth(op,b,q,db,request,now)
  if(op==='ranking'){
   const rows=await q('SELECT nick AS name,SUM(won) wins, COUNT(*) games, SUM(kills) kills FROM rb_results JOIN rb_accounts USING(uid) GROUP BY uid ORDER BY wins DESC,kills DESC, games ASC LIMIT 30').all()
   return json({rows:rows.results})
  }
  const token=request.headers.get('X-Rift-Guest')||request.headers.get('cookie')?.match(/(?:^|;\s*)rb_session=([A-Z0-9]+)/)?.[1]||''
  const hash=await digest(token)
  if(op==='input'){
   if(!token)fail(401,'Sessão inválida.')
   if(typeof b.code!=='string'||!/^[A-Z2-9]{6}$/.test(b.code)||!Number.isSafeInteger(b.seq)||
      !Array.isArray(b.commands)||!b.commands.length||b.commands.length>10)fail(400,'Comando inválido.')
   await q(`INSERT OR IGNORE INTO rb_inputs(code,uid,seq,created,commands)
    SELECT r.code,s.uid,?,?,? FROM rb_rooms r JOIN rb_sessions s ON s.hash=?
    JOIN json_each(r.members) AS m ON json_extract(m.value,'$.uid')=s.uid
    WHERE r.code=? AND r.phase='playing' AND s.expires>? AND r.stamp>?
    AND coalesce(json_extract(m.value,'$.left'),0)=0
    AND ?=json_extract(m.value,'$.ack')+1`,
    b.seq,now,JSON.stringify(b.commands),hash,b.code,now,now-1800000,b.seq).run()
   return json({})
  }
  if(op==='sync')return json(await battle(q,db,hash,b,now))
  const me=token&&await q('SELECT uid,name,guest FROM rb_sessions WHERE hash=? AND expires>?',hash,now).first()
  if(op==='logout'){
   if(me)await q('DELETE FROM rb_sessions WHERE hash=?',hash).run()
   return json({}, {'Set-Cookie':sessionCookie('',0,url.protocol==='https:')})
  }
  if(op==='profile'){
   if(!me)return json({name:null})
   const s=await q('SELECT COUNT(*) games, COALESCE(SUM(won),0) wins, COALESCE(SUM(kills),0) kills FROM rb_results WHERE uid=?',me.uid).first()
   const history=(await q('SELECT won,kills,deaths,assists,hero,duration,played FROM rb_results WHERE uid=? ORDER BY played DESC LIMIT 10',me.uid).all()).results
   return json({name:me.name,guest:!!me.guest,...s,history})
  }
  if(!me)fail(401,'Entre novamente para jogar.')
  if(!['quick','create'].includes(op)&&(typeof b.code!=='string'||!/^[A-Z2-9]{6}$/.test(b.code)))fail(400,'O código tem seis caracteres.')
  if(op==='chat'){
   const line=typeof b.line==='string'?b.line.replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,140):''
   if(line)await throttle(q,'chat'+me.uid,16,now)
   for(let i=0;i<5;i++){
    const row=roomRow(await q("SELECT * FROM rb_rooms WHERE code=? AND phase='end'",b.code).first())
    if(!row.members.some(m=>m.uid===me.uid&&!m.left))fail(403,'Você não participou desta partida.')
    if(now-row.stamp>600000)fail(410,'O bate-papo terminou.')
    const state=JSON.parse(row.state),lines=state.chat||[]
    if(!line)return json({lines})
    lines.push({name:me.name,line})
    state.chat=lines.slice(-26)
    if(await q("UPDATE rb_rooms SET state=?,revision=revision+1 WHERE code=? AND revision=? RETURNING revision",JSON.stringify(state),b.code,row.revision).first())return json({lines:state.chat})
   }
   fail(409,'O chat mudou. Tente novamente.')
  }
  if(['join','poll','quick','create','start','hero','leave','switch'].includes(op))return json(await lobby(op,b,q,db,me,now))
  fail(404,'Rota desconhecida.')
 }catch(err){
  if(!err.status)console.error('Riftborne API',err.message)
  return json({error:err.status?err.message:'Erro no servidor. Tente novamente.'},{},err.status||500)
 }
}
