import {mkdirSync,readFileSync,writeFileSync,cpSync} from 'node:fs'
import {loadAssets} from './assets.mjs'
const source=['docs/arena.js','server/api.js','server/http.js'].map(path=>readFileSync(path,'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
mkdirSync('dist/server',{recursive:true})
cpSync('drizzle','dist/.openai/drizzle',{recursive:true})
writeFileSync('dist/server/index.js',source+'\nconst assets='+JSON.stringify(loadAssets())+';\nexport default {fetch(request,env){return handle(request,env,assets)}}\n')
