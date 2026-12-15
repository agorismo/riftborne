import {createServer} from 'node:http'
import {mkdirSync} from 'node:fs'
import {handle} from '../server/http.js'
import {database} from './localdb.mjs'
import {loadAssets} from './assets.mjs'
mkdirSync('.local',{recursive:true})
const db=database('.local/arena.db')
let param=process.argv.indexOf('--port')
let port=Number(param>0?process.argv[param+1]:process.env.PORT||5173)
createServer(async(req,res)=>{
 try{
   let data=[]
   for await(let chunk of req){data.push(chunk);if(data.length>10){res.writeHead(413);return res.end()}}
   let url='http://'+req.headers.host+req.url
   let request=new Request(url,{method:req.method,headers:req.headers,body:req.method==='POST'?Buffer.concat(data):undefined})
   let result=await handle(request,{DB:db},req.url.startsWith('/api/')?null:loadAssets())
   res.writeHead(result.status,Object.fromEntries(result.headers.entries()));res.end(Buffer.from(await result.arrayBuffer()))
 }catch(err){console.error(err.message);res.writeHead(500);res.end()}
}).listen(port,'0.0.0.0',()=>console.log('Riftborne http://localhost:'+port))
