import {readdirSync,readFileSync} from 'node:fs'
import {extname,join,relative} from 'node:path'
export function loadAssets(){
 const root='docs',assets={}
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8'}
 function collect(d){
  for(let e of readdirSync(d,{withFileTypes:true})){
   let file=join(d,e.name)
   if(e.isDirectory())collect(file)
   else assets['/'+relative(root,file).replaceAll('\\','/')]=[mime[extname(file)],readFileSync(file).toString('base64')]
  }
 }
 collect(root);return assets
}
