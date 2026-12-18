import {test} from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../server/api.js'
import {database} from '../tools/localdb.mjs'
import {pack,restore,multiplayer,execute} from '../docs/arena.js'
const proof='a'.repeat(64)
function client(db){
 let token='',cookie=''
 return async(op,b={},status=200)=>{
  let r=await api(new Request('https://arena.test/api/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Rift-Guest':token,cookie},body:JSON.stringify(b)}),db)
  let data=await r.json()
  if(data.token)token=data.token
  if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
  assert.equal(r.status,status,op+' '+data.error)
  return data
 }
}
test('registro, sessão, nomes únicos e senha',async()=>{
 const db=database(),alice=client(db),other=client(db)
 await alice('signup',{name:'Lua',proof})
 assert.equal((await alice('profile')).name,'Lua')
 await other('signup',{name:'lua',proof},409)
 await alice('logout');assert.equal((await alice('profile')).name,null)
 await alice('login',{name:'Lua',proof:'b'.repeat(64)},401)
 assert.equal((await alice('login',{name:'lua',proof})).name,'Lua')
 db.close()
})
test('sala por convite, dez participantes, comandos simultâneos e resultado persistente',async()=>{
 let time=Date.now(),orig=Date.now
 const db=database(),[a,b,c,d,e,f,h,i,j,k,other]=Array.from({length:11},()=>client(db))
 try{
  Date.now=()=>time
  await a('signup',{name:'Azul',proof});await b('signup',{name:'Vermelho',proof})
  const {code}=await a('create',{hero:1})
  await a('start',{code},409)
  await b('join',{code,hero:2});await b('start',{code},403)
  for(let u of [c,d,e,f,h,i,j,k,other])await u('guest')
  await Promise.all([c,d,e,f,h,i,j,k].map(u=>u('join',{code,hero:3})))
  await other('join',{code},409);await other('sync',{code},403)
  let s=await a('start',{code});assert.equal(s.members.length,10)
  time+=3200
  await Promise.all([a('sync',{code,seq:1,commands:[['buy',0],['cast',1]]}),b('sync',{code,seq:1,commands:[['buy',2],['move',10,2]]})])
  time+=300
  let x=await a('sync',{code}),y=await b('sync',{code})
  assert.deepEqual(x.board,y.board)
  assert.equal(x.board.units[x.slot].pilot.bought[0],1)
  assert.equal(x.board.units[y.slot].pilot.bought[2],2)
  assert.equal(x.board.units[y.slot].name,'Vermelho')
  assert.ok(x.board.units[x.slot].shield>0)
  assert.ok(!JSON.stringify(x).includes('"uid":'))
  await a('sync',{code,seq:1,commands:[['buy',1]]})
  await c('leave',{code});await c('sync',{code},403)
  for(let n=0;n<360&&x.phase!=='end';n++){time+=1000;x=await a('sync',{code});await b('sync',{code})}
  assert.equal(x.phase,'end')
  await other('chat',{code},403);await c('chat',{code},403)
  await a('chat',{code,line:'Revanche?'})
  assert.deepEqual((await b('chat',{code})).lines,[{name:'Azul',line:'Revanche?'}])
  assert.equal((await b('profile')).wins,Number(x.board.end===2))
  assert.equal((await a('profile')).games,1);assert.equal((await b('profile')).games,1)
  assert.equal((await b('ranking')).rows.length,2)
 }finally{Date.now=orig;db.close()}
})
test('fila, troca de time e saída do líder',async()=>{
 const db=database(),a=client(db),b=client(db)
 await a('guest');await b('guest')
 let {code}=await a('quick')
 assert.equal((await b('quick')).code,code)
 assert.equal((await b('switch',{code})).slot,1)
 await a('leave',{code});assert.equal((await b('poll',{code})).host,true);db.close()
})
test('os dez heróis preservam vínculos e habilidades após serialização',()=>{
 let members=Array.from({length:10},(_,slot)=>({slot,name:'Hero'+slot,hero:slot%6})),g=multiplayer(members)
 for(let i=0;i<600;i++){
  if(i%33===0)for(let m of members)execute(g,m.slot,['cast',Math.floor(i/33)%4])
  g.step(1/30)
  if(i%3===0)g=restore(JSON.parse(JSON.stringify(pack(g))),3)
 }
 assert.equal(g.heroes[3],g.player)
 assert.equal(g.heroes.filter(h=>h.pilot).length,10)
})
test('buscas simultâneas entram na mesma partida e iniciam sozinhas',async()=>{
 const db=database(),users=Array.from({length:10},()=>client(db))
 let now=Date.now(),orig=Date.now
 try{
  Date.now=()=>now
  await Promise.all(users.map(u=>u('guest')))
  const rooms=await Promise.all(users.map(u=>u('quick')))
  const code=rooms[0].code
  assert.ok(rooms.every(r=>r.code===code))
  now+=3100
  assert.equal((await users[1]('poll',{code})).phase,'playing')
  await users[0]('sync',{code:[code]},400)
  assert.equal((await users[0]('sync',{code})).members.length,10)
 }finally{Date.now=orig;db.close()}
})
test('envio antecipado é idempotente e limitado a participantes da sala',async()=>{
 const db=database(),a=client(db),b=client(db),other=client(db)
 let now=Date.now(),orig=Date.now
 try{
  Date.now=()=>now
  await a('guest');await b('guest');await other('guest')
  let {code}=await a('create')
  await b('join',{code});await a('start',{code});now+=3200
  let data={code,seq:1,commands:[['buy',3]]}
  await other('input',data)
  assert.equal(db.prepare('SELECT count(*) AS n FROM rb_inputs').first().n,0)
  await a('input',data);await a('input',data)
  await b('sync',{code})
  let x=await a('sync',data)
  assert.equal(x.ack,1)
  assert.equal(x.board.units[0].pilot.bought[3],3)
  await a('leave',{code});await a('input',{...data,seq:2})
  assert.equal(db.prepare('SELECT count(*) AS n FROM rb_inputs').first().n,0)
 }finally{Date.now=orig;db.close()}
})
