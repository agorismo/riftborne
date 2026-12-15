import {api} from './api.js'
export async function handle(request,env,assets){
 const path=new URL(request.url).pathname
 if(path.startsWith('/api/'))return api(request,env.DB)
 const file=Object.hasOwn(assets,path==='/'?'/index.html':path)&&assets[path==='/'?'/index.html':path]
 if(!file)return new Response('Não encontrado',{status:404})
 const headers={'Content-Type':file[0],'Cache-Control':path.startsWith('/art/')||path.startsWith('/vendor/')?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}
 if(path.endsWith('.mjs'))headers['Content-Disposition']='attachment; filename="riftborne-fal.mjs"'
 return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers})
}
