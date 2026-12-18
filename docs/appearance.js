import {setGround} from './view.js?v=3.0.0'
const slots={astra:0,q:4,w:5,e:6,r:7,arena:-1}
const applied=new Map()
function refresh(){
 let style=document.getElementById('theme')
 if(!style){style=document.createElement('style');style.id='theme';document.head.appendChild(style)}
 style.textContent=''
 for(let [k,v] of applied)if(k!=='arena')style.textContent+='.art.a'+slots[k]+'{background-image:url("'+v.src+'");background-size:cover;background-position:center}'
 setGround(applied.get('arena'))
}
export function appearance(panel,addButton,onBack,draw){
 panel.innerHTML='<p>Troque o retrato de Astra, a arena ou as artes das magias nesta sessão. As imagens ficam no navegador.</p><p><b>Arte com fal</b></p><p>Baixe o gerador para computador. Com Node.js 20 ou superior e <code>FAL_KEY</code> no ambiente local, execute o comando abaixo. Cada imagem pode consumir créditos da sua conta no fal.</p><code class="command">node riftborne-fal.mjs astra "lua cheia"</code><p>Substitua <b>astra</b> por <b>arena</b>, <b>q</b>, <b>w</b>, <b>e</b> ou <b>r</b> para escolher outra arte. Importe o JPG com o nome original.</p><a class="btn" href="./riftborne-fal.mjs" download="riftborne-fal.mjs">Baixar gerador fal</a>'
 const file=document.createElement('input')
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true
 panel.appendChild(file)
 const feedback=document.createElement('small');feedback.setAttribute('role','status')
 panel.appendChild(feedback)
 file.onchange=async()=>{
  const f=file.files[0]
  if(!f)return
  const key=f.name.toLowerCase().match(/^riftborne-(astra|arena|q|w|e|r)(?:-\d+)?\.(jpg|jpeg|webp|png)$/)?.[1]
  if(!key){feedback.textContent='Use o nome original do gerador, como riftborne-astra.jpg.';return}
  if(f.size>8000000||!/^image\/(jpeg|png|webp)$/.test(f.type)){feedback.textContent='Use um JPG, PNG ou WebP de até 8 MB.';return}
  let img=new Image();img.src=URL.createObjectURL(f)
  try{
   await img.decode()
   if(Math.abs(img.width/img.height-(key==='arena'?1.5:1))>.045||img.width>4096||img.height>4096)throw Error()
   if(applied.has(key))URL.revokeObjectURL(applied.get(key).src)
   applied.set(key,img);refresh();draw()
   feedback.textContent='Arte aplicada · '+key.toUpperCase()
  }catch{URL.revokeObjectURL(img.src);feedback.textContent='Confira a imagem. A arena usa a proporção 3 × 2 e as outras artes são quadradas.'}
  file.value=''
 }
 addButton('Importar imagem',()=>file.click(),true)
 addButton('Restaurar artes originais',()=>{for(let v of applied.values())URL.revokeObjectURL(v.src);applied.clear();refresh();draw();feedback.textContent='Artes originais restauradas.'})
 addButton('Voltar',onBack)
}
