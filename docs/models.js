// Three.js scene graph and a small orthographic software renderer.
// The camera pitch is fixed. Reuse the depth-tested poses across identical units.
import {face} from './faces.js?v=3.0.0'
import * as T from './vendor/three.module.min.js'
export const pitch=.79, lift=Math.sqrt(1-pitch*pitch)
const camera=new T.OrthographicCamera(-1,1,1,-1,.1,40)
camera.position.set(0,pitch*10,lift*10);camera.lookAt(0,0,0);camera.updateMatrixWorld()
const lamp=new T.DirectionalLight(0xfff2c3,1)
lamp.position.set(-.53,.8,.29).normalize()
const material=new Map(), geometries=new Map()
function part(g,shape,col,x,y,z,w,h,d){
 let m=material.get(col)
 if(!m){m=new T.MeshPhongMaterial({color:col&0xffffff,flatShading:true});m.userData={rgb:col&0xffffff,style:col>>>24};material.set(col,m)}
 let obj=new T.Mesh(shape,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);return obj
}
function group(g,x=0,y=0,z=0){let b=new T.Group();g.add(b);b.position.set(x,y,z);return b}
function geo(key,fn){if(!geometries.has(key))geometries.set(key,fn());return geometries.get(key)}
const ball=(g,c,x,y,z,w,h=w,d=w)=>part(g,geo('s',()=>new T.SphereGeometry(1,9,6)),c,x,y,z,w,h,d)
const box=(g,c,x,y,z,w,h,d)=>part(g,geo('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
const gem=(g,c,x,y,z,w,h,d=w)=>part(g,geo('o',()=>new T.OctahedronGeometry(1)),c,x,y,z,w,h,d)
function cyl(g,c,x,y,z,b,t,h,n=10){
 let k=t/(b||1)
 return part(g,geo('c'+k+'_'+n,()=>new T.CylinderGeometry(k,1,1,n)),c,x,y,z,b,h,b)
}
function rod(g,c,a,b,w,t=w,n=7){
 let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),mid=p.lerp(q,.5),mesh=cyl(g,c,mid.x,mid.y,mid.z,w,t,v.length(),n)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return mesh
}
const gold=0x1f9b942,light=0x1ffe69a,steel=0x1b0c8ed,dark=0x131395c,night=0x14192e,skin=0xffb78c
function palette(team){
 return team?{cloth:0xc7193b,bright:0xff4334,shade:0x640929,gem:0x2ff2037,glow:0x2ffae68}:{cloth:0x194cd6,bright:0x16acff,shade:0x1a206f,gem:0x205baff,glow:0x283ffff}
}
function fortress(team,core){
 let g=new T.Group(),{cloth,bright,shade,gem:blue,glow}=palette(team)
 const slate=0x435477,rock=0x1a3acc0,white=0x1d7d9d1
 ;[[1.38,1.4,.18,slate],[1.41,1.33,.09,gold],[1.32,1.15,.2,rock],[1.17,1.13,.085,light],[1.12,1.02,.11,dark],[1.04,.99,.09,blue]].reduce((y,[r,t,h,c])=>{cyl(g,c,0,y+h/2,0,r,t,h,12);return y+h},0)
 if(!core){
  cyl(g,slate,0,1.28,0,1,.72,1.15,12)
  cyl(g,shade,0,1.98,0,.72,.94,.45,12)
  for(let i=0;i<6;i++){
   let a=group(g);a.rotation.y=i*Math.PI/3
   let col=group(a,0,.43,1);col.rotation.x=-.24
   box(col,rock,0,.64,0,.43,1.25,.32)
   box(col,white,0,.68,.17,.23,1.29,.07)
   box(col,gold,0,.18,0,.54,.16,.47)
   box(col,light,0,1.23,0,.54,.12,.42)
   gem(a,gold,0,1.18,.91,.18,.4,.105)
   gem(a,blue,0,1.18,1,.09,.25,.07)
   gem(a,cloth,0,1.3,.79,.33,.66,.19).rotation.y=.52
  }
 }else{
  g.scale.set(1.22,1,1.22)
  cyl(g,night,0,.76,0,1.05,1.15,.24,12)
 }
 let h=core?.78:2.04
 cyl(g,gold,0,h-.15,0,.86,1.04,.16,12)
 cyl(g,slate,0,h,0,1,1.17,.23,12)
 cyl(g,light,0,h+.13,0,1.2,1.22,.085,12)
 cyl(g,rock,0,h+.26,0,1.19,1.08,.2,12)
 cyl(g,shade,0,h+.37,0,1.06,1.03,.06,12)
 cyl(g,blue,0,h+.41,0,.94,.94,.035,12)
 cyl(g,glow,0,h+.44,0,.74,.72,.035,12)
 cyl(g,shade,0,h+.46,0,.64,.6,.03,12)
 cyl(g,blue,0,h+.49,0,.43,.54,.06,12)
 cyl(g,glow,0,h+.53,0,.41,.28,.045,12)
 for(let i=0;i<6;i++){
  let a=group(g);a.rotation.y=i*Math.PI/3+.28
  let tip=core?1.8:1.44
  gem(a,gold,0,h+.32,1.09,.28,.55,.21)
  gem(a,white,0,h+.32,1.22,.17,.35,.14)
  gem(a,blue,0,h+.34,1.33,.12,.24,.07)
  rod(a,gold,[0,h+.48,1.08],[0,h+tip,1.26],.185,.018,5)
  rod(a,light,[0,h+.48,1.18],[0,h+tip,1.26],.096,.012,5)
  box(a,gold,0,h+.465,.78,.092,.04,.55)
 }
 return g
}
function crystal(team){
 let g=new T.Group(),p=palette(team),a=team?0x2ff113b:0x20375ff,b=team?0x2ff7b36:0x231faff
 cyl(g,p.cloth|0x1000000,0,-.48,0,.006,.61,1.06,6)
 cyl(g,p.gem,0,.25,0,.61,.48,.4,6)
 cyl(g,b,0,.76,0,.48,.001,.62,6)
 for(let i=0;i<6;i++){
  let l=group(g);l.rotation.y=i*Math.PI/3
  rod(l,i%2===0?b:a,[0,.05,.601],[0,-.97,0],.036,.007)
  rod(l,0x2ffffff,[0,.46,.48],[0,1.06,0],.032,.007)
  gem(l,p.glow,0,.19,.537,.14,.35,.07).rotation.x=-.28
 }
 return g
}
function actor(kind,team,close){
 const regent=kind===11
 if(regent)kind=5
 let root=new T.Group(),g=group(root),m=kind>=6,heavy=kind===1||kind===5,witch=kind===2||kind===4,fire=kind===3,me=kind===0
 let {cloth,shade,bright,gem:magic,glow}=palette(team)
 if(witch){shade=team?0x500a42:0x281368;cloth=team?0xba1862:0x7125c8;bright=team?0xff427b:0xbb5dff;magic=bright|0x2000000}
 if(kind===4){cloth=0x780d30;bright=0xff3252;shade=0x290a28;magic=0x2ff224b}
 if(kind===5){cloth=0x0f615e;bright=0x43edbf;shade=0x122e3b;magic=0x233ffcd}
 let armor=kind===5?steel:heavy?gold:fire?dark:me?0x1effbff:steel,accent=fire?0x1ff6623:gold
 if(regent){
  armor=0x13d3146;accent=0x1ffbf62;cloth=0x780922;magic=0x2ff1a33
  for(const d of [-1,1]){
   const wing=group(g,0,1.29,-.40)
   const vertex=(u,v)=>[d*(.24+u*1.55),.16+1.22*Math.sin(u*1.92)-v*(1.12-.35*u+.24*Math.cos(u*5*Math.PI)),u*.67-.39*v]
   const points=[]
   for(let i=0;i<20;i++){
    const a=i/20,b=(i+1)/20
    points.push(...vertex(a,0),...vertex(b,0),...vertex(b,1),...vertex(a,0),...vertex(b,1),...vertex(a,1))
    rod(wing,0x1bc834b,vertex(a,0),vertex(b,0),.044,.045)
    if(i%4===0)rod(wing,0x153273a,vertex(a,0),vertex(a,1),.06,.012)
   }
   let shape=new T.BufferGeometry()
   const back=[]
   for(let i=points.length-3;i>=0;i-=3)back.push(points[i],points[i+1],points[i+2])
   shape.setAttribute('position',new T.Float32BufferAttribute([...points,...back],3))
   part(wing,shape,0x9e0e30,0,0,0,1,1,1)
  }
 }
 let legs=[],arms=[]
 if(m){
  cyl(g,shade,0,.38,0,.38,.22,.39)
  cyl(g,cloth,0,.44,0,.37,.25,.32)
  cyl(g,gold,0,.31,0,.37,.36,.05)
  ball(g,night,0,.82,.042,.29,.26,.3)
  ball(g,cloth,0,.85,-.035,.35,.337,.341)
  cyl(g,gold,0,.91,0,.358,.344,.061)
  if(kind===6){
   ball(g,steel,0,1,0,.335,.2,.316)
   rod(g,cloth,[0,1.16,.06],[0,1.27,-.33],.148,.083)
   gem(g,gold,0,1,.3,.074,.21,.06)
  }else{
   rod(g,cloth,[0,1.03,-.015],[0,1.33,-.29],.28,.015)
   gem(g,gold,0,.975,.313,.095,.135,.044)
  }
  for(let i of [-1,1]){
   ball(g,glow,.107*i,.814,.326,.039,.06,.026)
   let l=group(g,i*.154,.29,0);legs.push(l);ball(l,dark,0,-.146,.053,.124,.143,.17)
   let a=group(g,i*.285,.56,0);arms.push(a);ball(a,armor,0,0,0,.157,.147,.15);ball(a,dark,.07*i,-.13,.18,.122)
   if(i>0&&kind===6){
    ball(a,accent,i*.09,-.04,.29,.25,.291,.1);ball(a,cloth,i*.09,-.04,.33,.213,.25,.096);gem(a,light,i*.09,-.04,.42,.092,.141,.04)
   }else if(i<0){
    rod(a,gold,[-.09,-.36,.06],[-.14,.33,.4],.041)
    if(kind===6){gem(a,steel,-.14,.43,.46,.133,.39,.09).rotation.x=.49;box(a,gold,-.13,.146,.323,.373,.062,.067)}
    else gem(a,magic,-.14,.39,.43,.14,.24,.14)
   }
  }
 }else{
  // Independent joints for the walk cycle, casting arm and flaring mantle.
  let cape=group(g,0,1.34,-.14);root.userData.cape=cape
  // Layered fabric panels widen from the collar into a pleated hem.
  for(let j=-3;j<=3;j++){
   let a=group(cape,j*.093,0,0);a.rotation.z=j*.138;a.rotation.x=.59+Math.cos(j*2.52)*.135
   let len=1.36-.099*Math.abs(j),tone=Math.abs(j)===3?shade:cloth
   let panel=cyl(a,tone,0,-len*.5,0,.202,.089,len,6);panel.scale.z*=.29
   let tail=gem(a,tone,0,-len,0,.181,.188,.056)
   let hem=cyl(a,accent,0,-len+.035,0,.208,.197,.049,6);hem.scale.z*=.28
   gem(a,bright,0,-len+.25,-.056,.071,.172,.021)
   if(Math.abs(j)===3)rod(a,gold,[Math.sign(j)*.078,0,-.018],[Math.sign(j)*.168,-len,-.015],.018,.027)
  }
  for(let i of [-1,1]){
   let l=group(g,i*(heavy?.22:.16),.775,i*.1);legs.push(l)
   l.rotation.z=i*.17
   cyl(l,night,0,-.28,0,.12,.164,.57)
   cyl(l,armor,0,-.495,0,.13,.16,.32)
   cyl(l,gold,0,-.38,0,.17,.174,.065)
   ball(l,dark,0,-.656,.055,.139,.144,.226)
   gem(l,accent,0,-.381,.151,.104,.154,.048)
   gem(l,armor,0,-.657,.203,.148,.1,.158)
   cyl(l,accent,0,-.599,0,.145,.149,.038)
  }
  cyl(g,shade,0,.84,0,heavy?.51:.43,.238,.54)
  cyl(g,accent,0,.606,0,heavy?.505:.426,.41,.065)
  cyl(g,cloth,0,1.188,0,.224,heavy?.536:.345,.534)
  cyl(g,accent,0,.973,0,.308,.316,.117)
  cyl(g,armor,0,1.348,0,heavy?.471:.34,heavy?.548:.379,.248)
  gem(g,accent,0,1.285,heavy?.471:.336,.234,.335,.116)
  gem(g,magic,0,1.35,heavy?.565:.428,.096,.19,.067)
  cyl(g,shade,0,1.47,0,.44,.47,.115)
  for(let i of [-1,1]){
   rod(g,light,[0,1.23,.389],[i*.315,1.435,.153],.033,.056)
   rod(g,accent,[0,.92,.274],[i*.24,.694,.29],.039,.032)
   gem(g,cloth,i*.235,.733,.276,.126,.304,.092).rotation.z=.27*i
   gem(g,light,i*.229,.714,.352,.055,.155,.044)
  }
  gem(g,gold,0,.986,.312,.146,.112,.078)
  gem(g,magic,0,.99,.372,.077,.077,.032)
  let head=group(g,0,1.922,.035)
  root.userData.head=head
  face(head,kind,close,{group,part,gem,rod,ball,light,gold,magic,vampire:team===1})
  if(team===1){
   for(let i of [-1,1]){
    rod(g,0x411124,[i*.18,1.41,-.19],[i*.66,2.18,-.43],.285,.007)
    rod(g,0x1c2846a,[i*.48,1.46,-.02],[i*.66,2.18,-.43],.058,.006)
    for(let j=0;j<3;j++){
     const x=.19+j*.108,y=2.33-j*.046
     rod(g,0x12b1a37,[i*x,y-.11,.21],[i*(x+.104),y+.32-j*.044,-.054],.083,.004)
     gem(g,0x2ec144c,i*x,y,.241,.045,.077,.037)
    }
   }
  }
  cyl(g,head.userData.skin,0,1.57,.007,.178,.14,.244)
  if(close){
   for(let i of [1,-1]){
    const a=group(g,i*.24,1.46,.04)
    a.rotation.z=-i*.513
    for(let j=0;j<4;j++){
     const y=.031*j
     rod(a,j%2?gold:shade,[0,y,.018],[i*.106,y+.124,.176],.087,.049)
     rod(a,j%2?gold:shade,[i*.106,y+.124,.176],[-i*.099,y+.032,.32],.05,.045)
     rod(a,j%2?gold:shade,[-i*.099,y+.032,.32],[-i*.202,y-.097,.394],.045,.036)
    }
   }
   gem(g,light,0,1.488,.435,.084,.133,.051)
   gem(g,magic,0,1.486,.482,.052,.082,.03)
  }
  if(heavy){
   ball(head,armor,0,.12,-.092,.401,.427,.36)
   cyl(head,light,0,.244,-.052,.414,.412,.095)
   gem(head,gold,0,.309,.357,.089,.177,.067)
   for(let i of [-1,1]){
    gem(head,gold,i*.345,-.031,.133,.093,.327,.14)
    gem(head,light,i*.335,-.061,.228,.059,.261,.093)
    for(let j=0;j<3;j++)rod(head,j%2?gold:light,[i*.329,.05-j*.052,-.048],[i*(.568+j*.046),.415-j*.11,-.39],.084,.006)
    rod(head,light,[i*.34,.08,0],[i*.635,.63,-.212],.124,.01)
   }
   rod(head,cloth,[0,.357,.12],[0,.465,-.64],.195,.12)
   gem(head,magic,0,.329,.387,.071,.127,.056)
  }else if(witch){
   ball(head,cloth,0,.134,-.125,.436,.43,.42)
   rod(head,cloth,[0,.19,-.08],[0,.424,-.623],.34,.011)
   gem(head,magic,0,.305,.333,.097,.156,.071)
   for(let i of [-1,1]){
    rod(head,shade,[i*.31,.094,.167],[i*.347,-.486,.135],.11,.021)
    rod(head,bright,[i*.318,.094,.227],[i*.393,-.419,.177],.065,.004)
    rod(head,gold,[i*.298,.126,.151],[i*.497,.331,-.176],.048,.005)
   }
   for(let i of [-1,1])rod(head,gold,[0,.30,.351],[i*.378,.158,.194],.042,.059)
  }else{
   let hair=me?0xfcfaff:0xdd1917
   ball(head,hair,0,.142,-.125,.397,.419,.41)
   for(let j=-3;j<=3;j++){
    let x=j*.091,h=me?([0xc1d5ff,0xf8faff,0xe2edff][(j+3)%3]):j%2?0xff4b10:0xae1021
    if(fire)rod(head,h,[x,.267,-.17],[x*1.82,.89-Math.abs(j)*.123,-.48],.163,.022,7)
    else{
     const mid=[x*1.43,-.224,-.504+.049*Math.abs(j)]
     rod(head,h,[x,.24,-.17],mid,.157,.126)
     rod(head,h,mid,[x*1.84+.11*Math.sin(j),-.94+Math.abs(j)*.11,-.976+.032*Math.abs(j)],.127,.004)
     rod(head,0xfffaff,[x*.97,.315,-.223],[x*1.44,-.298,-.636+.05*Math.abs(j)],.056,.008)
    }
    rod(head,h,[x,.324,.064],[x*1.49-.058,.238-.044*Math.abs(j),.34-.027*Math.abs(j)],.126,.016,6)
   }
   for(let i of [-1,1]){
    rod(head,hair,[i*.298,.137,.06],[i*.452,-.63,-.07],.108,.014)
    rod(head,accent,[i*.094,.206,.37],[i*.423,.45,-.054],.037,.073)
    rod(head,fire?dark:light,[i*.33,.259,.071],[i*.567,.671,-.195],.095,.006)
   }
   gem(head,accent,0,.296,.357,.12,.185,.07)
   gem(head,magic,0,.292,.409,.072,.13,.035)
  }
  for(let i of [-1,1]){
   let a=group(g,i*(heavy?.52:.397),1.366,.04);arms.push(a)
   let size=heavy?.35:.239
   ball(a,armor,0,0,0,size,size*.87,size)
   cyl(a,accent,0,-.048,0,size+.013,size+.04,.088,8)
   gem(a,magic,i*.03,.174,.024,.103,.125,.13)
   for(let j=0;j<3;j++){
    const y=.085-.073*j
    rod(a,j===0?accent:armor,[i*.115,y,.056],[i*(size+.162),y+.163-j*.041,-.204],.105,.012,5)
   }
   gem(a,accent,0,-.068,size,.08,.115,.048)
   gem(a,magic,0,-.068,size+.03,.041,.077,.025)
   if(heavy||fire)rod(a,light,[i*.13,.16,0],[i*.441,.5,-.151],.085,.01)
   rod(a,shade,[0,0,0],[i*.133,-.348,.066],.134)
   rod(a,armor,[i*.133,-.348,.066],[i*.189,-.257,.454],.142,.115)
   ball(a,night,i*.189,-.257,.454,.144)
   rod(a,gold,[i*.175,-.263,.323],[i*.182,-.26,.372],.144,.148)
   for(let j=-1;j<=1;j++)ball(a,armor,i*.258,-.25+.062*j,.506,.057,.048,.078)
   if(close)continue
   if(i===-1&&heavy){
    let shield=group(a,-.144,-.12,.546)
    ball(shield,accent,0,0,0,.456,.58,.154)
    ball(shield,cloth,0,0,.064,.388,.516,.153)
    gem(shield,light,0,0,.192,.254,.433,.078)
    gem(shield,magic,0,0,.251,.115,.243,.06)
   }else if(i===1||fire){
    let f=group(a,i*.189,-.257,.454)
    f.rotation.x=me||witch?.22:.75;f.rotation.z=-i*.246
    if(me||witch){
     cyl(f,gold,0,.054,0,.051,.051,1.96)
     gem(f,glow,0,-.922,0,.075,.165,.076)
     for(let d of [-1,1]){
      rod(f,light,[0,.842,0],[d*.222,1.1,0],.071,.067)
      rod(f,gold,[d*.222,1.09,0],[d*.238,1.404,0],.068,.008)
     }
     for(let j of [.3,.41,.76,-.52,-.63])cyl(f,light,0,j,0,.071,.069,.052)
     let hoop=part(f,geo('halo',()=>new T.TorusGeometry(.23,.018,5,22)),gold,0,1.27,0,1,.98,1)
     hoop.rotation.y=.55
     gem(f,magic,0,1.241,0,.204,.36,.19);gem(f,glow,0,1.3,.119,.089,.243,.076)
    }else{
     cyl(f,night,0,0,0,.064,.065,.62)
     box(f,accent,0,.23,0,.66,.092,.128)
     gem(f,fire?0x1ff4112:steel,0,.85,0,.22,.86,.08)
     gem(f,fire?0x2ffae13:light,0,.85,.064,.083,.9,.036)
    }
   }
  }
 }
 root.userData={...root.userData,g,arms,legs,m}
 return root
}
const mv=new T.Matrix4(),cache=new Map(),models=new Map()
const surf=document.createElement('canvas'),buf=surf.getContext('2d')
let Z=new Float32Array(1024*1024),pt=new Float32Array(36000),colors=new Float32Array(36000)
function triangle(p,q,r,color,N,pixels,smooth){
 let ax=pt[p],ay=pt[p+1],bx=pt[q],by=pt[q+1],cx=pt[r],cy=pt[r+1]
 let ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,D=ux*vy-uy*vx
 if(D>=-.06)return
 let az=pt[p+2],uz=pt[q+2]-az,vz=pt[r+2]-az
 let packed=0
 if(!smooth){
 let nx=uz*vy-uy*vz,ny=ux*vz-uz*vx,nz=-D
 let inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=inv;ny*=-inv;nz*=inv
 let light= lamp.position.x*nx+(lamp.position.y*lift-lamp.position.z*pitch)*ny+(lamp.position.y*pitch+lamp.position.z*lift)*nz
 let h=Math.max(0,-.28*nx+.14*ny+.95*nz)
 let k=color.style,lit=.53+.46*Math.max(0,light)+.17*light
 let spec=k===1?Math.pow(h,27)*113:k===2?Math.pow(h,6)*104:Math.pow(h,16)*38
 if(k===2)lit=.82+light*.36
 let rim=Math.pow(1-nz,3)*(.4+Math.max(0,ny))*(k?105:52)
 if(N===624){lit*=.89;spec*=.65;rim*=.73}
 let c=color.rgb,R=Math.min(255,((c>>16)*lit+spec+rim)|0),G=Math.min(255,(((c>>8)&255)*lit+spec*.94+rim+4)|0),B=Math.min(255,((c&255)*(.94*lit+.09)+spec*.91+rim+8)|0)
 packed=(0xff000000|(B<<16)|(G<<8)|R)>>>0
 }
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(N-1,Math.floor(Math.max(ax,bx,cx)))
 let y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(N-1,Math.floor(Math.max(ay,by,cy)))
 for(let y=y0;y<=y1;y++){
  let j=y*N+x0,a=(x0-ax)*vy-(y-ay)*vx,b=(y-ay)*ux-(x0-ax)*uy
  for(let x=x0;x<=x1;x++,j++,a+=vy,b-=uy){
   if(a>.0001||b>.0001||a+b<D-.0001)continue
   let z=az+(a*uz+b*vz)/D
   if(z>Z[j]){
    if(smooth){
     const u=a/D,v=b/D,w=1-u-v
     const R=colors[p]*w+colors[q]*u+colors[r]*v
     const G=colors[p+1]*w+colors[q+1]*u+colors[r+1]*v
     const B=colors[p+2]*w+colors[q+2]*u+colors[r+2]*v
     packed=(0xff000000|(B<<16)|(G<<8)|R)>>>0
    }
    Z[j]=z;pixels[j]=packed
   }
  }
 }
}
const portraitCamera=camera.clone()
portraitCamera.position.set(0,1.93,9.81);portraitCamera.lookAt(0,0,0);portraitCamera.updateMatrixWorld()
function paint(root,size,N,origin,view=camera){
 let scale=N/size
 const pic=buf.createImageData(N,N),pixels=new Uint32Array(pic.data.buffer)
 Z.fill(-1e6,0,N*N)
 root.updateMatrixWorld()
 root.traverseVisible(o=>{
  if(!o.isMesh)return
  mv.multiplyMatrices(view.matrixWorldInverse,o.matrixWorld)
  let e=mv.elements,attr=o.geometry.attributes.position.array,idx=o.geometry.index?.array
  for(let i=0;i<attr.length;i+=3){
   let x=attr[i],y=attr[i+1],z=attr[i+2]
   pt[i]=(e[0]*x+e[4]*y+e[8]*z+e[12])*scale+N*.5
   pt[i+1]=origin*scale-(e[1]*x+e[5]*y+e[9]*z+e[13])*scale
   pt[i+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*scale
  }
  const tint=o.geometry.attributes.tint?.array
  if(tint){
   const normal=o.geometry.attributes.normal?.array
   for(let i=0;i<attr.length;i+=3){
    let l=1,rim=0,spec=0
    if(normal){
     const x=normal[i],y=normal[i+1],z=normal[i+2]
     const nx=e[0]*x+e[4]*y+e[8]*z,ny=e[1]*x+e[5]*y+e[9]*z,nz=e[2]*x+e[6]*y+e[10]*z
     const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     const key=(-.47*nx+.55*ny+.69*nz)*inv
     const fill=(.91*nx+.2*ny+.12*nz)*inv
     l=.635+.397*key+.091*Math.max(0,fill)
     rim=87*Math.pow(Math.max(0,1-Math.abs(nz)*inv),3)*Math.max(0,.39+fill)
     spec=20*Math.pow(Math.max(0,(-.235*nx+.345*ny+.91*nz)*inv),17)
    }
    colors[i]=Math.min(255,tint[i]*l+rim*.62+spec+3)
    colors[i+1]=Math.min(255,tint[i+1]*l+rim*.85+spec)
    colors[i+2]=Math.min(255,tint[i+2]*(.84*l+.16)+rim+spec)
   }
  }
  let color=o.material.userData
  if(idx)for(let i=0;i<idx.length;i+=3)triangle(idx[i]*3,idx[i+1]*3,idx[i+2]*3,color,N,pixels,tint)
  else for(let i=0;i<attr.length;i+=9)triangle(i,i+3,i+6,color,N,pixels,tint)
 })
 // Contact lines between overlapping parts and a narrow silhouette.
 const outline=0xdf261321
 for(let j=N+1;j<N*N-N-1;j++){
  let depth=Z[j],near=Math.max(Z[j-1],Z[j+1],Z[j-N],Z[j+N])
  if(near-depth>scale*.23&&(!pixels[j]||size>1.8)){
   if(pixels[j]){let c=pixels[j];pixels[j]=(c&0xff000000)|((c&0xfefefe)>>>1)|0x170b0b}
   else pixels[j]=outline
  }
 }
 const image=document.createElement('canvas');image.width=image.height=N
 image.getContext('2d').putImageData(pic,0,0)
 return {image,size,origin}
}
const faceCamera=camera.clone()
faceCamera.position.set(0,.45,10);faceCamera.lookAt(0,0,0);faceCamera.updateMatrixWorld()
const portraits=new Map()
export function renderModel(kind,team,angle=0,stride=0,swing=0,preview=false,blink=false){
 const close=preview==='face',frames=preview?portraits:cache
 const small=kind===6||kind===7,building=kind===8||kind===9,stone=kind===10
 let steps=close?180:preview?100:building?1:stone?12:small?8:16
 let a=((Math.round(angle*steps/(Math.PI*2))%steps)+steps)%steps
 let walk=Math.round(stride*(small?1:2)),strike=Math.round(Math.sin(swing/.32*Math.PI)*(small?1:3))
 if(strike)walk=0
 let key=[kind,team,a,walk,strike,preview,blink].join('.')
 if(frames.has(key)){
  const stored=frames.get(key)
  frames.delete(key);frames.set(key,stored)
  return stored
 }
 let id=kind+'-'+team+'-'+close
 if(!models.has(id))models.set(id,building?fortress(team,kind===9):stone?crystal(team):actor(kind,team,close))
 let root=models.get(id);root.rotation.y=a*Math.PI*2/steps
 if(!building&&!stone){
  let {legs,arms,g,cape}=root.userData,phase=walk/(small?1:2),hit=strike/(small?1:3)
  legs[0].rotation.x=phase*.61;legs[1].rotation.x=-phase*.61
  arms[0].rotation.x=-phase*.36-hit*.4;arms[1].rotation.x=.32*phase+hit*.94
  g.rotation.x=Math.abs(phase)*.08+hit*.18;g.rotation.y=-hit*.38
  if(root.userData.head){
   const head=root.userData.head
   head.rotation.x=preview?-.036:-.20
   head.userData.eyes.visible=!blink
   head.userData.shut.visible=blink
  }
  if(cape)cape.rotation.x=Math.abs(phase)*.19+hit*.24
 }
 let res=close?paint(root,1.36,624,2.574,faceCamera):preview?paint(root,4.25,536,3.02,portraitCamera):building?paint(root,4.9,320,3.15):stone?paint(root,2.4,116,1.2):small?paint(root,2.25,104,1.52):paint(root,4.25,kind===11?310:220,2.8)
 if(frames.size>=(preview?18:174))frames.delete(frames.keys().next().value)
 frames.set(key,res)
 return res
}
