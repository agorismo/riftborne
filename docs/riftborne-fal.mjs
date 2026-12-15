/**
 * Riftborne • Arte opcional com fal
 * Requer Node.js 20+ e a variável de ambiente FAL_KEY.
 * node riftborne-fal.mjs astra "aurora boreal"
 * node riftborne-fal.mjs arena "floresta outonal"
 * Cada execução com chave envia uma geração ao fal e pode gerar cobrança.
 * Selecione o JPG no jogo em Pausa > Aparência.
 */
import { writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const subjects={
 astra:'Square close-up portrait of Astra, a heroic adult moon mage with long white hair, sapphire eyes, blue gold tiara and ornate azure cloak, looking to the right. Center her face in the icon. Cyan backlight.',
 arena:'Top down orthographic 3:2 map texture. An empty broad pale limestone road spans the FULL WIDTH horizontally across the center. It extends from 29 percent down to 66 percent down. Flat engraved circular compass set in the road in the center. Turquoise river runs vertically under the road at the exact middle. Lush forest, stone ruins, flowers and mossy rocks fill the top and bottom. Empty lane. No towers, units, or characters.',
 q:'Square spell icon. A bright cyan ice comet shoots diagonally up to the right, long trails of shining blue shards.',
 w:'Square spell icon. A faceted turquoise magic shield with a shining white diamond surrounded by waves of sea green energy.',
 e:'Square spell icon. A mage dashing to the right in a trail of dazzling violet light.',
 r:'Square spell icon. A huge golden white star igniting in a radial burst of brilliant orange fire.'
}
export async function generate(slot,theme,key,request=fetch){
 if(!Object.hasOwn(subjects,slot))throw new Error('Escolha astra, arena, q, w, e ou r. Exemplo: node riftborne-fal.mjs astra "lua cheia"')
 if(!key)throw new Error('Defina FAL_KEY no ambiente local do Node.js. A geração usa créditos do fal.')
 const prompt=[subjects[slot],'High quality hand painted fantasy MOBA game art, vivid highlights, painterly shapes, intricate lighting. Full bleed, no borders, text, letters, UI or watermarks.',theme?'Color and atmosphere: '+theme.slice(0,360):''].join(' ')
 const response=await request('https://fal.run/fal-ai/flux/dev',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(155000),
   headers:{Authorization:'Key '+key,'Content-Type':'application/json'},
   body:JSON.stringify({prompt,image_size:slot==='arena'?{width:1344,height:896}:{width:768,height:768},num_images:1,sync_mode:true,output_format:'jpeg',enable_safety_checker:true})
 })
 if(!response.ok)throw new Error('O fal retornou HTTP '+response.status+'. Confira sua conta e sua chave.')
 const data=await response.json()
 if(data.has_nsfw_concepts?.some(Boolean))throw new Error('O fal recusou a imagem.')
 const raw=data.images?.[0]?.url?.match(/^data:image\/jpe?g;base64,([0-9a-z+/=]+)$/i)?.[1]
 if(!raw)throw new Error('O fal não retornou o JPG esperado.')
 const image=Buffer.from(raw,'base64')
 if(image.length>8000000||image[0]!==255||image[1]!==216)throw new Error('JPG inválido ou grande demais.')
 return image
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const slot=process.argv[2],jpg=await generate(slot,process.argv.slice(3).join(' '),process.env.FAL_KEY)
  const name='riftborne-'+slot+'-'+Date.now()+'.jpg'
  await writeFile(name,jpg,{flag:'wx'})
  console.log('Imagem salva em '+name+'. No jogo, abra Pausa > Aparência e importe esse arquivo.')
 }catch(err){console.error(err.message);process.exitCode=1}
}
