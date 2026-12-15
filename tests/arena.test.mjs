import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Battle, dist, edge} from '../docs/arena.js'
import {generate} from '../docs/riftborne-fal.mjs'
function advance(g,n){for(let i=0;i<n;i++)g.step(1/60)}
test('o núcleo só fica vulnerável depois da queda da torre',()=>{
 const g=new Battle(),c=g.cores[1]
 g.hurt(c,1e6,g.player);assert.equal(c.hp,c.max)
 g.hurt(g.towers[1],1e6,g.player);g.hurt(c,1e6,g.player)
 assert.equal(g.end,0);advance(g,60);assert.equal(g.t,0)
})
test('loja limita pilhas, saldo e poções',()=>{
 const g=new Battle();assert.ok(g.buy(0));assert.equal(g.gold,0);assert.equal(g.buy(1),false)
 g.gold=4000;g.buy(0);g.buy(0);assert.equal(g.buy(0),false);assert.equal(g.player.power,1.75)
 assert.equal(g.cast(5),false);g.player.hp=200;assert.equal(g.cast(5),true);assert.equal(g.bought[3],1)
 assert.equal(g.cast(5),false);assert.ok(g.player.hp>500)
})
test('tempo de recarga, custo, escudo e colisão do salto',()=>{
 const g=new Battle(),p=g.player
 g.cast(1);assert.equal(g.cast(1),false);g.hurt(p,30,g.heroes[4]);assert.equal(p.hp,p.max)
 p.mana=0;assert.equal(g.cast(3),false)
 p.mana=200;let start={x:p.x,z:p.z};assert.ok(g.cast(2,{x:p.x+10,z:p.z}));advance(g,15)
 assert.ok(dist(start,p)>3);assert.ok(g.cd[2]>6)
})
test('retorno para a base, interrupção e renascimento',()=>{
 const g=new Battle(),p=g.player
 g.cast(4);g.hurt(p,10,g.heroes[3]);assert.equal(g.recall,0)
 p.x=-12;g.cast(4);advance(g,182);assert.ok(p.x<-19)
 g.hurt(p,2000,g.heroes[3]);assert.equal(p.d,1);assert.equal(g.score[1],1)
 advance(g,420);assert.ok(p.hp>0&&p.x<-18)
})
test('as tropas avançam, o campo tem limites e a partida termina nos dois lados',()=>{
 for(let active of [false,true]){
  let g=new Battle()
  for(let i=0;i<60*300&&g.end<0;i++){
   if(active&&i%30===0){
    let b=g.towers[1].hp>0?g.towers[1]:g.cores[1]
    if(g.player.x<b.x-5)g.move(b.x-5.4,0)
    if(g.target(g.player,7)){g.cast(0);g.cast(1);g.cast(3);g.buy(0)}
   }
   g.step(1/60);g.events.length=0
   if(i%60===0)for(let u of g.units){
    assert.ok(Math.abs(u.z)<=edge&&Math.abs(u.x)<=20)
    assert.ok(u.hp>=0&&u.hp<=u.max)
   }
  }
  assert.ok(g.wave>2);assert.equal(g.end,active?0:1)
  assert.equal(g.cores[1-g.end].hp,0)
 }
})
test('fal envia o pedido correto e recebe a imagem em memória',async()=>{
 for(let slot of ['astra','arena','q','w','e','r']){
  const data=await generate(slot,'sunset','test',async(url,req)=>{
   assert.equal(url,'https://fal.run/fal-ai/flux/dev');assert.equal(req.headers.Authorization,'Key test')
   let opts=JSON.parse(req.body)
   assert.equal(opts.image_size.width/opts.image_size.height,slot==='arena'?1.5:1)
   assert.ok(opts.sync_mode&&opts.enable_safety_checker&&opts.prompt.includes('sunset'))
   return {ok:true,json:async()=>({images:[{url:'data:image/jpeg;base64,/9j/2Q=='}]})}
  })
  assert.equal(data.length,4)
 }
})
test('fal com chave ausente, erro de autenticação, conteúdo rejeitado ou resposta inválida',async()=>{
 await assert.rejects(()=>generate('astra','',''),/FAL_KEY/)
 await assert.rejects(()=>generate('astra','','test',async()=>({ok:false,status:401})),/401/)
 for(const data of [{has_nsfw_concepts:[true]}, {images:[{url:'https://example.org/'}]}]){
  await assert.rejects(()=>generate('arena','','test',async()=>({ok:true,json:async()=>data})))
 }
})
test('Bastion protege aliados e Nix abre o leque de três disparos',()=>{
 const g=new Battle()
 g.select(0,1);g.cast(1)
 assert.ok(g.heroes[1].shield>0);assert.equal(g.heroes[3].shield,0)
 g.select(0,2);g.cast(0,{x:4,z:1})
 assert.equal(g.shots.length,3)
 assert.equal(new Set(g.shots.map(v=>v.dz)).size,3)
 g.cast(1);assert.equal(g.player.haste,4)
 g.cast(3);assert.equal(g.zones.length,3)
})
test('Kael recupera vida no arco frontal e ignora alvos atrás',()=>{
 const g=new Battle()
 g.select(0,3)
 const [k,,,a,b]=g.heroes
 k.x=k.z=a.z=b.z=0;a.x=2;b.x=-2;k.hp=100
 g.cast(1);g.cast(0,{x:5,z:0})
 assert.ok(a.hp<a.max);assert.equal(b.hp,b.max);assert.ok(k.hp>100)
})
