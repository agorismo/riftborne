import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Battle, dist, edge, multiplayer, visibleTo, pack, restore, groves} from '../docs/arena.js'
import {generate} from '../docs/riftborne-fal.mjs'
function advance(g,n){for(let i=0;i<n;i++)g.step(1/60)}
test('o núcleo só fica vulnerável depois da queda da torre',()=>{
 const g=new Battle(),c=g.cores[1]
 g.hurt(c,1e6,g.player);assert.equal(c.hp,c.max)
 g.hurt(g.towers[1],1e6,g.player);g.hurt(c,1e6,g.player)
 assert.equal(c.hp,c.max)
 g.hurt(g.towers[7],1e6,g.player);g.hurt(c,1e6,g.player)
 advance(g,2);assert.ok(g.truce);assert.equal(c.hp,0)
})
test('loja limita pilhas, saldo e poções',()=>{
 const g=new Battle();assert.ok(g.buy(0));assert.equal(g.gold,0);assert.equal(g.buy(1),false)
 g.gold=4000;g.buy(0);g.buy(0);assert.equal(g.buy(0),false);assert.equal(g.player.power,1.75)
 assert.equal(g.cast(5),false);g.player.hp=200;assert.equal(g.cast(5),true);assert.equal(g.bought[3],1)
 assert.equal(g.cast(5),false);assert.ok(g.player.hp>500)
})
test('tempo de recarga, custo, escudo e colisão do salto',()=>{
 const g=new Battle(),p=g.player
 g.cast(1);assert.equal(g.cast(1),false);g.hurt(p,30,g.heroes[6]);assert.equal(p.hp,p.max)
 p.mana=0;assert.equal(g.cast(3),false)
 p.mana=200;let start={x:p.x,z:p.z};assert.ok(g.cast(2,{x:p.x+10,z:p.z}));advance(g,15)
 assert.ok(dist(start,p)>3);assert.ok(g.cd[2]>6)
})
test('retorno para a base, interrupção e renascimento',()=>{
 const g=new Battle(),p=g.player
 g.cast(4);g.hurt(p,10,g.heroes[5]);assert.equal(g.recall,0)
 p.x=-18;p.z=0;g.cast(4);advance(g,182);assert.ok(p.x<-19)
 g.hurt(p,2000,g.heroes[5]);assert.equal(p.d,1);assert.equal(g.score[1],1)
 advance(g,420);assert.ok(p.hp>0&&p.x<-18)
})
test('simulação em três rotas, colisões, despertar e vitória na trégua',()=>{
 let g=multiplayer([{slot:0,hero:0,lane:2}])
 assert.equal(g.heroes.length,10);assert.equal(g.towers.length,12)
 assert.deepEqual([...new Set(g.units.filter(u=>!u.base&&!u.hero&&!u.neutral).map(u=>u.lane))],[0,1,2])
 for(let i=0;i<30*230&&g.end<0;i++){
  if(g.truce&&g.player.hp&&!g.focus)g.move(0,0,g.units.find(u=>u.epic))
  g.step(1/30);g.events.length=0
  if(i%45===0){
   g=restore(JSON.parse(JSON.stringify(pack(g))))
   for(let u of g.units){
    assert.ok(Math.abs(u.z)<=edge&&Math.abs(u.x)+Math.abs(u.z)<=40.001)
    assert.ok(u.hp>=0&&u.hp<=u.max)
    if(u.hero&&u.hp)assert.ok(groves.every(b=>dist(b,u)>b.r+u.r-.03))
   }
  }
 }
 assert.ok(g.wave>2);assert.equal(g.player.team,1);assert.ok(g.awake&&g.truce)
 assert.equal(g.end,2);assert.equal(g.units.find(u=>u.epic).hp,0)
})
test('trégua bloqueia fogo cruzado e todos perdem se o tempo acabar',()=>{
 const g=new Battle();g.eclipse()
 const p=g.player;g.hurt(p,1e6,g.heroes[6]);assert.equal(p.hp,p.max)
 const boss=g.units.find(u=>u.epic)
 g.hurt(boss,1e6,g.heroes[3]);assert.equal(boss.hp,boss.max*.2)
 g.t=g.deadline;advance(g,1);assert.equal(g.end,3)
})
test('sede, cura, equipamento, sentinela e recompensa de acampamento',()=>{
 const g=multiplayer([{slot:0,hero:0},{slot:1,hero:2},{slot:5,hero:4}]),[p,n]=g.heroes
 assert.deepEqual(g.heroes[5].pilot.bought,[1,1,1,2])
 Object.assign(n,{x:p.x+1,z:p.z,thirst:99.99,cd:0})
 g.step(1/30);assert.ok(n.rage>g.t&&p.hp<p.max)
 g.cast(1);assert.equal(n.thirst,0);assert.equal(n.rage,0)
 const e=g.heroes[5];Object.assign(e,{x:4.1,z:8.9});Object.assign(p,{x:0,z:9})
 assert.equal(visibleTo(g,e,0),false);assert.ok(g.ward(e));assert.equal(visibleTo(g,e,0),true);assert.equal(g.ward(e),false)
 const m=g.units.find(u=>u.neutral&&!u.boss)
 g.hurt(m,2000,p);assert.ok(p.feast>g.t&&g.gold>400)
 g.slot=5;e.level=5;g.t=66;g.cast(3);assert.equal(p.team,1)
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
 assert.ok(g.heroes[2].shield>0);assert.equal(g.heroes[5].shield,0)
 g.select(0,2);g.cast(0,{x:4,z:1})
 assert.equal(g.shots.length,3)
 assert.equal(new Set(g.shots.map(v=>v.dz)).size,3)
 g.cast(1);assert.equal(g.player.haste,4)
 assert.equal(g.cast(3),false);g.player.level=5;g.cast(3);assert.equal(g.zones.length,3)
})
test('Kael recupera vida no arco frontal e ignora alvos atrás',()=>{
 const g=new Battle()
 g.select(0,3)
 const [k,,,,,a,b]=g.heroes
 k.x=k.z=a.z=b.z=0;a.x=2;b.x=-2;k.hp=100
 g.cast(1);g.cast(0,{x:5,z:0})
 assert.ok(a.hp<a.max);assert.equal(b.hp,b.max);assert.ok(k.hp>100)
})
