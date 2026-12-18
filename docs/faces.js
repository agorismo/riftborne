// All distances in head radii. The face and features share a continuous surface
// so their profiles survive a turn of the model, including the eye sockets.
import * as T from './vendor/three.module.min.js'
const traits=[
 // skin, blush, brow, upper lip, lower lip, iris, iris light, shadow, jaw, nose, eye lift, mouth
 [0xffceba,0xe97c79,0x574365,0xa83459,0xe06b7c,0x1641ad,0x41ebff,0x896399,.90,.88,.044,.014],
 [0xb57349,0xad4c35,0x422221,0x70372c,0xa85942,0x8b390f,0xffca53,0x6a332d,1.15,1.19,.014,-.04],
 [0xcd9eaf,0xc75373,0x311643,0x53164a,0xa32c75,0x8727cb,0xff84ed,0x5e2567,.91,.96,.081,.048],
 [0xe2966d,0xcc5137,0x60131b,0x822c2a,0xb64d3c,0xbd2614,0xffb128,0x912732,1.04,1.08,.056,.021],
 [0xab7589,0xab4273,0x2b153c,0x4b1343,0x863064,0x881ecc,0xff5e94,0x461450,.94,.88,.069,-.015],
 [0x7f4b35,0x884035,0x251a1e,0x572926,0x9b4b45,0x1c6c6a,0x68ffc7,0x352331,1.13,1.17,.012,-.032]
]
const gauss=(x,w)=>Math.exp(-x*x/(w*w)),sat=x=>Math.max(0,Math.min(1,x))
function mix(a,b,k){
 k=sat(k)
 return ((a>>16)*(1-k)+(b>>16)*k)<<16|(((a>>8)&255)*(1-k)+((b>>8)&255)*k)<<8|((a&255)*(1-k)+(b&255)*k)|0
}
// Vertical sections, from the mental eminence to the crown.
const sections=[[-1.09,.015,.05,.47],[-1.055,.18,.28,.36],[-.97,.35,.49,.25],[-.81,.56,.68,.09],[-.62,.74,.78,.034],[-.39,.86,.874,0],[-.175,.94,.92,0],[.05,.958,.935,0],[.29,.966,.947,-.01],[.6,.95,.917,-.036],[.89,.82,.80,-.07],[1.13,.57,.58,-.085],[1.25,.31,.34,-.09],[1.29,.01,.01,-.09]]
function section(y,j){
 let i=1
 while(i<sections.length-1&&sections[i][0]<y)i++
 let b=sections[i-1],c=sections[i],a=sections[i-2]||b,d=sections[i+1]||c
 const h=c[0]-b[0],t=sat((y-b[0])/h),s=1-t
 return b[j]*s*s*(1+2*t)+c[j]*t*t*(3-2*t)+h*s*t*(s*(c[j]-a[j])/(c[0]-a[0])-t*(d[j]-b[j])/(d[0]-b[0]))
}
export function face(head,kind,close,{group,part,gem,rod,ball,light,gold,magic,vampire}){
 const [skin,blush,brow,topLip,lip,iris,flare,lid,jaw,nose,slope,smile]=traits[kind]
 let wide=kind===1||kind===5,mystic=kind===2||kind===4,woman=kind===0||mystic
 head.userData.skin=skin
 const base=group(head,0,.007,.047)
 base.scale.set(.315,.321,.324)
 const G=gauss
 function radius(y){return section(y,1)*(1+(jaw-1)*G(y+.71,.41))}
 function sculpt(x,y){
  x=Math.abs(x)
  const socket=-.079*G(x-.396,.26)*G(y-.021,.158)
  const browRidge=(woman?.051:.091)*G(x-.33,.34)*G(y-.218,.13)
  const cheek=.061*G(x-.49,.25)*G(y+.221,.178)
  const bridge=nose*(.164*G(x,.104*nose)*G(y+.092,.277)+.153*G(x,.133*nose)*G(y+.277,.098)+.084*G(x-.122*nose,.062)*G(y+.315,.058))
  const mouth=.099*G(x,.32)*G(y+.56,.194)-.013*G(x,.039)*G(y+.438,.065)
  return socket+browRidge+cheek+bridge+mouth+.064*G(y+.90,.119)*G(x,.249)
 }
 function z(x,y){
  const c=Math.sqrt(sat(1-(x/radius(y))**2))
  return section(y,3)+section(y,2)*c+sculpt(x,y)*sat(2*c)
 }
 function surface(col,nu,nv,fn,reverse=false,parent=base,lit=true){
  const pos=[],rgb=[],idx=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const [x,y,d,c=col]=fn(i/nu,j/nv)
   pos.push(x,y,d);rgb.push((c>>16)&255,(c>>8)&255,c&255)
   if(i<nu&&j<nv){
    let a=i+j*(nu+1),b=a+1,q=a+nu+1,r=q+1
    if(reverse)idx.push(a,q,b,b,q,r)
    else idx.push(a,b,q,b,r,q)
   }
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  geo.setAttribute('tint',new T.Float32BufferAttribute(rgb,3))
  if(lit)geo.computeVertexNormals()
  return part(parent,geo,col,0,0,0,1,1,1)
 }
 surface(skin,close?114:36,close?78:24,(u,v)=>{
  const a=(u-.5)*Math.PI*2,y=-1.09+2.38*v,x=radius(y)*Math.sin(a),c=Math.cos(a),X=Math.abs(x)
  let tint=skin
  if(c>0){
   tint=mix(tint,blush,.46*G(X-.52,.263)*G(y+.25,.14)+.31*G(X,.17)*G(y+.29,.11))
   tint=mix(tint,lid,(woman?.61:.37)*G(X-.42,.29)*G(y-.076,.185))
   tint=mix(tint,0x642037,.51*G(y+.356,.044)*G(X,.21))
   tint=mix(tint,topLip,.32*G(y+.606,.11)*G(X,.31))
   if(wide)tint=mix(tint,0x46262a,.87*sat((-y-.51+X*.28)*5)*sat((X-.24)*6+(-y-.738)*12))
   if(kind===3&&x>.25)tint=mix(tint,0x862326,.75*G(x-.515-.28*y,.033)*G(y+.04,.39))
  }
  return [x,y,section(y,3)+section(y,2)*c+sculpt(x,y)*sat(2*c),tint]
 })
 const dark=0x190f24
 const eyes=group(base),shut=group(base)
 head.userData.eyes=eyes;head.userData.shut=shut
 for(let s of [-1,1]){
  const eyeX=.396,eyeW=woman?.261:.238,upper=woman?.147:.112,lower=woman?.106:.08
  function rim(t){
   const x=eyeX+t*eyeW,h=Math.max(0,1-t*t)**.79,line=.017+slope*t
   return {x,h,lo:line-lower*h,hi:line+upper*h}
  }
  // Both eyelids converge at the tear ducts. The iris is part of the convex cornea.
  surface(0xfff7fa,close?46:16,close?22:8,(u,v)=>{
   let t=u*2-1,{x,h,lo,hi}=rim(t),y=lo+(hi-lo)*v
   let dx=x-eyeX+.018,dy=y-.043,d=Math.hypot(dx,dy)/(woman?.132:.106)
   let color=mix(0xfffffc,0x846e90,.18+.6*v**4+.35*(1-h))
   if(d<1){
    const fleck=.12*Math.sin(29*Math.atan2(dy,dx)+4*d)
    color=mix(vampire?0x99051d:iris,vampire?0xff6251:flare,.42-4.7*dy+fleck)
    color=mix(color,dark,Math.max(sat((d-.79)*6),sat((.54-d)*14)))
    if(Math.hypot(dx+s*.041,dy-.049)<.029||Math.hypot(dx-s*.044,dy+.049)<.011)color=0xffffff
   }
   return [s*x,y,z(x,y)+.016+h*(.04+.046*4*v*(1-v)),color]
  },s<0,eyes,false)
  for(let k=0;k<3;k++){
   surface(k===0?dark:k===1?brow:lid,close?30:12,3,(u,v)=>{
    const t=u*2-1,{x,h,lo,hi}=rim(t)
    let y=k===0?hi-.008+v*(.015+.028*h+.034*u):k===1?lo+.006-(1-v)*(.006+.019*u):lo+(hi-lo)*.27+v*.022
    return [s*x,y,z(x,y)+.03+.05*h]
   },s<0,k===2?shut:eyes,false)
  }
  if(woman){
   for(let i=0;i<(close?4:1);i++){
    const {x,hi,h}=rim(.54+i*.117),d=z(x,hi)+.043+h*.04
    rod(eyes,dark,[s*x,hi+.009,d],[s*(x+.095),hi+.079-i*.006,d+.012],.025,.001,5)
   }
  }
  surface(brow,close?24:10,3,(u,v)=>{
   const x=.113+u*.595,y=(woman?.196:.131)+(.12+slope*.5)*Math.sin(u*2.21)-.058*u**5+(v-.29)*(.02+(woman?.067:.112)*(1-u**1.4))
   return [s*x,y,z(x,y)+.022,mix(brow,dark,.23*v)]
  },s<0,base,false)
  // Curved nostril openings, ears with a recessed concha and a raised outer helix.
  surface(0x642033,12,3,(u,v)=>{
   let x=(.042+.113*u)*nose,y=-.345+.01*u+.013*Math.sin(u*3.14)+(.024*v-.01)*Math.sin(u*3.14)
   return [s*x,y,z(x,y)+.009]
  },s<0,base,false)
  let ear=group(base,s*.897,-.153,.063);ear.rotation.y=s*.73;ear.rotation.z=-s*(mystic?.75:.28)
  ball(ear,skin,0,0,0,.157,mystic?.45:.254,.103)
  ball(ear,mix(skin,blush,.78),0,-.009,.04,.112,.171,.075)
  ball(ear,skin,.023*s,-.047,.094,.044,.091,.042)
  gem(ear,gold,0,-.236,.099,.075,.092,.066)
  gem(ear,magic,.015*s,-.343,.113,.049,woman?.13:.069,.057)
  if(mystic||kind===0){
   const col=mystic?0x2f4afff:0x1ffda68
   for(let i=0;i<3;i++){
    const x=.532+i*.066,y=-.206+i*.034
    gem(base,col,s*x,y,z(x,y)+.021,.017,i===0?.071:.03,.018).rotation.z=-s*.38
   }
  }
 }
 // Upper lip has a Cupid's bow. The lower lip projects forward from the chin.
 for(let k=0;k<3;k++){
  surface([lip,topLip,0x511125][k],close?42:16,close?8:3,(u,v)=>{
   const t=2*u-1,x=t*(wide?.343:.299),h=1-t*t
   const y0=-.57+smile*t*t+.01*Math.cos(6*t)+(kind===3?.031*t:0)
   let y=y0+(k===0?-(1-v)*(woman?.093:.069)*h:k===1?v*(woman?.063:.044)*h*(.68+.54*G(Math.abs(t)-.33,.24)):(v-.5)*.022*h)
   let col=k===0?mix(lip,0xffc6bd,.4*G(t,.47)*G(v-.52,.16)):k===1?topLip:0x471226
   return [x,y,z(x,y)+.017+h*(k===2?.047:.027+.029*Math.sin(Math.PI*v)),col]
  },false,base,false)
 }
 if(vampire){
  for(const s of [-1,1]){
   const x=s*(wide?.192:.164),y=-.577+smile*.31+(kind===3?s*.018:0)
   rod(base,0x1ffefd9,[x,y+.014,z(x,y)+.063],[x*.914,y-.105,z(x,y-.088)+.088],.038,.002,9)
  }
 }
 if(kind===3){
  for(let j of [-1,1])rod(base,0x1ffba74,[.542+j*.052,-.116,z(.54,-.116)],[.514+j*.036,-.172,z(.52,-.172)+.018],.013,.006)
 }
 if(wide){
  for(let j=-8;j<=8;j++){
   const x=j*.048,y=-.85+.032*Math.abs(j)
   rod(base,Math.abs(j)%2===1?0x5b3024:0x452129,[x,y,z(x,y)-.044],[x*.86,-1.216+.031*Math.abs(j),.571],.074,.008)
  }
 }
 if(close){
  // Highlight strands framing each cheek, made from tapered curved cross-sections.
  const main=[0xf4f1ff,0xc57b43,0x411363,0xc42427,0x451038,0x331723][kind]
  const highlight=[0xffffff,0xfbc46b,0xce73ff,0xff7738,0xb34b79,0xc08960][kind]
  // Hairline and temples are continuous with the back of the skull.
  if(!wide)surface(main,80,20,(u,v)=>{
   const a=(u-.5)*2*Math.PI,top=.53+.18*Math.sin(Math.abs(a)*2.9)-.99*sat(1-Math.cos(a))
   const y=top+(1.286-top)*v,r=radius(y)+.056
   const x=r*Math.sin(a),d=section(y,3)+(section(y,2)+.062)*Math.cos(a)
   return [x,y,d,mix(main,highlight,.31*Math.cos(a*19+v*4)**4)]
  })
  for(let s of [-1,1]){
   // Inlaid metal fillets curve across the hair instead of floating over it.
   for(let j=0;j<2;j++){
    const start=wide?.62:.477
    let last
    for(let i=0;i<=18;i++){
     const f=i/18,a=f*1.6,depth=(1.174+.11*Math.sin(f*3.14)-j*.022)
     const pt=[s*Math.sin(a)*depth,start+.314*Math.sin(a*1.73)+.052*j+.086*Math.sin(7*f)*j,Math.cos(a)*depth]
     if(last)rod(base,j?light:gold,last,pt,j?.016:.032,j?.017:.034)
     if(i===9||i===12||i===15)gem(base,j?light:gold,...pt,.048,.089,.044)
     last=pt
    }
   }
  }
  for(let s of [-1,1])for(let j=0;j<4;j++){
   surface(main,10,18,(u,v)=>{
    const t=1-v,a=u*Math.PI*2,r=(.143-.018*j)*(1-t**3)+.003
    const center=.31+j*.159+.474*Math.sin(t*2.67)+.224*t+.042*s
    const y=1.048-.084*j-t*(wide?1.39:kind===3?1.29:2.36-.106*j)
    const depth=(wide?.516:.692)-.126*j+.172*Math.sin(t*3.75)-.382*t**3
    const c=mix(main,highlight,.15+.5*G(u-.084,.09)+.23*Math.sin(2*a)**4)
    return [s*center+r*Math.sin(a),y,depth+r*Math.cos(a),c]
   })
  }
 }
}
