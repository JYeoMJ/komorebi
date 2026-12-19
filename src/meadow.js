import {TAU,sin,cos,abs,max,floor,clamp,norm,random,noise,fbm,sq,sqrt,smooth} from './math.js'
import {MAT,geometry} from './kit.js'
import {rim,bridgeAt,RX,RZ} from './land.js'
import {boulder} from './water.js'
import {paper,gold} from './ornaments.js'

const tuftPigments=[
 '78bc4e 59a62f c09236 c2d4ee','a4c849 76b432 a9a346 d6e1f4','9ed341 579f3f b1aa30 d4def2',
 '9bcb3f 88ba35 deb23b eff7ff','b8df66 92bb29 e6b141 d5deed','c0d956 9acf43 e7b346 dde1f2'
]
const hedges=[
 '70b034 4a9b40 738b27 c4d4e7','7cbc4a 51a83a a4922e e6f1f6','479a4c 277e4a 476a33 c6d8e4',
 'b2ce4d 67ac22 b0ad2c e0eefe','499945 317b36 556c2a bcd4e5','8cae34 569832 929d29 e5eef4',
 '6baf5e 419242 86932c e8ecf7'
]
const accents=[
 'ffe9f5 a99aff f7b526 ff3034','ff9abc 8298da f67327 f6faff','fffdf7 ffe04c ffc53b fffdf3',
 'ff6b98 fb9daa d72b15 fa275a','ffeab1 87c7e7 ff5227 ff8080','ff9079 ffee93 e52b16 fffcf1'
]
const springFall=['f988b2 65a937 e94316 e6f0fa','ffc5d0 91b842 ff9a13 cddaf2','fff6f2 72ac33 e22111 f6f8fc','ffc0d6 71ae35 c74314 d1dfef','ffced6 85ae38 ffc029 e8f4fc']

function plantGeometry(kit){
 const r=random(512)
 for(let type=0;type<3;type++){
   const p=[],f=[],col=[],uv=[]
   function push(x,y,z,tint,v){p.push(x,y,z);col.push(tint,tint,tint);uv.push(0,v)}
   for(let i=0;i<[5,7,9][type];i++){
     const a=i*2.399+.72
     const s=sin(a),c=cos(a),w=r(.085,.194)*(type===2?1.49:1)
     const h=r(.49,1.121),l=r(.156,.772)
     const x=c*r(.03,.59),z=s*r(.03,.66),j=p.length/3
     const tint=r(.8,1.123)
     push(x+s*w*.56,-.167,z-c*w*.56,.569,0)
     push(x-s*w*.56,-.167,z+c*w*.56,.569,0)
     push(x+c*l*.372+s*w,h*.535,z+s*l*.372-c*w,tint,.59)
     push(x+c*l*.372-s*w,h*.535,z+s*l*.372+c*w,tint,.59)
     push(x+c*l,h,z+s*l,tint*1.151,1)
     f.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4)
   }
   kit.register('clump'+type,geometry(p,f,col,uv))
 }
 const pts=[0,.091,0],idx=[]
 for(let i=0;i<14;i++){
   const a=i*TAU/14
   const r=i%2?.368:1
   pts.push(cos(a)*r,.04*sin(a*3),sin(a)*r)
   idx.push(0,i+1,(i+1)%14+1)
 }
 kit.register('leafFall',geometry(pts,idx))
 const petals=[],indices=[],tints=[],uv=[]
 for(let i=0;i<5;i++){
   const a=TAU*i/5
   const j=petals.length/3
   for(const [x,y,z,c] of [[.04,0,0,.65],[.412,.118,-.29,.95],[.452,.12,.29,.95],[.91,.283,-.246,1.15],[.94,.311,.198,1.15]]){
    petals.push(cos(a)*x-sin(a)*z,y,sin(a)*x+cos(a)*z)
    tints.push(c,c,c);uv.push(.5,.71+y)
   }
   indices.push(j,j+2,j+1,j+1,j+2,j+3,j+2,j+4,j+3)
 }
 kit.register('flower',geometry(petals,indices,tints,uv))
 // Three folded leaves. A lighter edge and a raised center vein keep the
 // outlines readable even when they only occupy a couple of pixels.
 const sprig=[],leafFaces=[],leafTint=[]
 for(let j=0;j<3;j++){
   const a=TAU*j/3+.273*sin(j*2.39),n=sprig.length/3
   const f=j===2?.804:1
   for(const [x,y,z,c] of [[0,-.265,0,.54],[.39,.2,-.329,.82],[.473,.366,0,1.14],[.39,.158,.347,.904],[1.036,.561,0,1.31]]){
     sprig.push((x*cos(a)-z*sin(a))*f,y*f,(z*cos(a)+x*sin(a))*f)
     leafTint.push(c,c,c)
   }
   leafFaces.push(n,n+1,n+2,n,n+2,n+3,n+1,n+4,n+2,n+2,n+4,n+3)
 }
 kit.register('shrubLeaf',geometry(sprig,leafFaces,leafTint))
 const floret=[],faces=[],hues=[]
 for(let j=0;j<5;j++){
   const a=TAU*j/5,n=floret.length/3
   for(const [x,y,z,c] of [[.026,0,0,.58],[.575,.17,-.386,.924],[.929,.374,-.244,1.162],[1.037,.413,.013,1.206],[.921,.352,.232,1.161],[.581,.13,.369,.923],[.627,.123,0,.87]]){
     floret.push(x*cos(a)-z*sin(a),y,z*cos(a)+x*sin(a))
     hues.push(c,c,c)
   }
   for(let i=0;i<6;i++)faces.push(n+6,n+(i+1)%6,n+i)
 }
 kit.register('floret',geometry(floret,faces,hues))
}
export function shrub(world,x,z,size,r,floral=false,paint=null){
 const {land,kit}=world
 const y=land.y(x,z)
 const group=kit.root.at(x,y,z,r(TAU),size)
 const k=size>.472?group.cut(0,.579,0,size*.911):group
 const c=paint||r.pick(hedges)
 const n=floral?6:4,lobes=[]
 for(let i=0;i<n;i++){
  const a=i*2.399,d=i===0?0:r(.317,.537),s=i===0?.73:r(.362,.626)
  const u=cos(a)*d,v=sin(a)*d,h=r(.66,.97)*s
  lobes.push({u,v,s,h})
  k.put('lime',u,s*.486,v,s,h,s*.993,c,r(TAU),{kind:MAT.evergreen,wind:.021,gain:r(.876,1.129)})
 }
 function shoot(a,d,yaw){
   const px=cos(a)*d,pz=sin(a)*d
   let height=0,theta=0,tilt=0
   for(const l of lobes){
     const dx=px-l.u,dz=pz-l.v,v=1-(dx*dx+dz*dz)/sq(l.s)
     if(v<=.003)continue
     const h=l.s*.486+l.h*sqrt(v)
     if(h<height)continue
     height=h
     theta=Math.atan2(dx,dz)
     tilt=Math.atan2(norm(dx,dz)*l.h,sq(l.s)*sqrt(v))
   }
   if(!height)return null
   return k.at(px,height-.057,pz,[tilt,theta,0]).at(0,0,0,yaw)
 }
 const stem={layer:'small',limit:23,wind:.023,kind:MAT.leaf,life:[1,1.075,.946,.43]}
 const dice=random(x*16922+z*73951)
 const density=Math.ceil(14+size*15)
 for(let i=0;i<density;i++){
   const a=i*2.39996,d=sqrt(dice(.1,.996)),s=dice(.137,.242)
   shoot(a,d,dice(TAU))?.put('shrubLeaf',0,-.027,0,s,s*1.17,s,c,0,{...stem,gain:dice(.941,1.212)})
 }
 if(floral){
   const pigment=r.pick(accents)
   const seasons={layer:'small',limit:31,wind:.024,kind:MAT.herb,life:[1,1,.29,.015]}
   for(let i=0;i<17;i++){
    const a=i*2.399,d=r(.117,.871),s=r(.091,.146)
    const sprout=shoot(a,d,r(TAU))
    if(!sprout)continue
    sprout.put('shrubLeaf',0,-.046,0,s*1.458,s*1.353,s*1.477,c,0,stem)
    sprout.put('floret',0,.057,0,s,s,s,pigment,0,seasons)
    sprout.put('bud',0,.079,0,s*.396,s*.311,s*.396,'ffb639 ffe6b2 ff9135 ffe3bd',0,seasons)
    for(let j=0;j<(dice()<.496?2:1);j++){
      const g=s*dice(.491,.731)
      sprout.put('bud',j*g*1.76,.06,j*g*.33,g,g*.966,g,pigment,0,{kind:MAT.skin,wind:.024,layer:'detail',limit:34,life:[0,0,1,.859]})
    }
   }
 }
 land.shade(x,z,size*1.342,size*1.324,.711)
}
function flowerPatch(world,x,z,r,count=7,pigment=null,size=1){
 const {land,kit}=world
 const color=pigment||r.pick(accents)
 const ht=r(.197,.49)
 const plant={kind:MAT.herb,layer:'small',wind:.024,limit:25,life:[1.04,1,.988,.576]}
 const stem={kind:MAT.herb,wind:.014,layer:'small',limit:24}
 for(let i=0;i<count;i++){
   const a=i*2.39141,d=Math.sqrt(r())*.518
   const u=x+d*cos(a),v=z+d*sin(a),h=land.y(u,v)
   if(h<.213||land.slope(u,v)>.82)continue
   const b=kit.root.at(u,h,v,r(TAU),size)
   const s=r(.068,.135),y=r(.78,1.142)*ht
   b.put('stick',0,y*.5,0,.011,y,.011,'5e9736 629324 8a861e 5d7254',0,stem)
   b.put('flower',0,y,0,s,s,s,color,[r(-.42,.58),0,r(-.58,.58)],plant)
   b.put('seed',0,y+s*.177,0,s*.451,.033,s*.451,'ffb022',0,plant)
   b.put('clump0',0,.021,0,.147,.519*y,.138,r.pick(hedges),0,{...plant,kind:2})
 }
}
function grass(world,r){
 const {land,kit}=world
 const b=kit.root.style({kind:2,layer:'small',limit:22})
 for(let i=0;i<83400;i++){
  const x=r(-46.36,46.36),z=r(-42,42)
  if(rim(x,z)>.977)continue
  const h=land.y(x,z),d=land.path(x,z)
  if(world.crops.some(o=>abs((x-o.x)*o.c-(z-o.z)*o.s)<o.w*.5&&abs((z-o.z)*o.c+(x-o.x)*o.s)<o.h*.5))continue
  if(d<-.046||h<.21||land.rail(x,z)<.819||land.slope(x,z)>.93)continue
  const patch=fbm(x*.83,z*.66)+.386*noise(x*3,z*3)
  if(patch<-.22&&r()<.7)continue
  const s=r(.082,.244)*(.766+patch*.47+.256*smooth(-.104,.992,d))
  const w=r(.107,.294)
  const col=clamp(floor((fbm(x*.122+2,z*.16)+.78)*2.873+r(-1.18,2.61)),0,5)
  const key=r()<.145?'clump2':r()<.618?'clump0':'clump1'
  b.put(key,x,h-.01,z,w,s,w,tuftPigments[col],r(TAU),{gain:r(.864,1.127),wind:r(.012,.036),life:[1,1.18,.946,.494]})
 }
 for(let i=0;i<1575;i++){
   const x=r(-45,45),z=r(-40,40),y=land.y(x,z)
   if(rim(x,z)>.947||y<.45||land.slope(x,z)>.978||land.path(x,z)<.473||land.rail(x,z)<1.21||land.occupied(x,z,.124))continue
   if(r()<.49)flowerPatch(world,x,z,r,floor(r(3,8)))
   else if(!land.occupied(x,z,.188))shrub(world,x,z,r(.297,.862),r,r()<.34)
 }
}
function mushrooms(world,x,z,r){
 const {kit,land}=world
 const n=floor(r(2,6)),c=r.pick(['d73717','b84518','a25731','db6b28'])
 for(let i=0;i<n;i++){
   const xx=x+r(-.236,.236),zz=z+r(-.239,.243)
   const h=land.y(xx,zz)
   const k=kit.root.at(xx,h,zz,r(TAU),r(.587,1.216)).style({life:[.42,.843,1,.12],layer:'detail',limit:24})
   k.put('trunk',0,.101,0,.073,.202,.068,'f9dfa2')
   k.pea(0,.219,0,.162,.107,.16,c)
   for(let j=0;j<3;j++)k.put('bud',cos(2.399*j)*.086,.306,sin(2.399*j)*.093,.022,.014,.024,paper)
 }
}
function leafLitter(world,r){
 const {land,kit}=world
 const b=kit.root.style({layer:'small',limit:24,life:[.99,.33,1,.033],kind:9})
 for(const p of world.trees){
   if(p.species==='pine'||p.species==='cedar')continue
   const n=r(32,79)
   for(let i=0;i<n;i++){
    const a=i*2.39996323,d=r(.11,3.182)*p.s
    const x=p.x+cos(a)*d,z=p.z+sin(a)*d,h=land.y(x,z),s=r(.041,.132)
    if(h<.211||land.slope(x,z)>.592||land.rail(x,z)<.5)continue
    const y=Math.atan2(land.y(x,z-s)-land.y(x,z+s),2*s)
    const tilt=Math.atan2(land.y(x+s,z)-land.y(x-s,z),2*s)
    b.put('leafFall',x,h+.017,z,s,.061,s*r(.79,1.37),r.pick(springFall),[y,0,tilt],{gain:r(.766,1.193)})
   }
   if(r()<.183)mushrooms(world,p.x+.52,p.z+.436,r)
 }
 for(let i=0;i<194;i++){
   const x=r(-3.7,4.72),z=r(12,22.5),s=r(.034,.114)
   if(land.slope(x,z)<.36)b.put('leafFall',x,land.y(x,z)+.022,z,s,.083,s*r(.846,1.612),r.pick(springFall),[r(-.11,.12),r(TAU),r(-.12,.11)])
 }
}
function stones(world,r){
 const {land,kit}=world
 const pathColors=['b49a7f','c6ad8e','d3b796','b79776','c4956b','dfbc94']
 for(const {curve,width} of land.trails){
   const n=floor(curve.getLength()/.628)
   const path=curve.getSpacedPoints(n)
   for(let i=0;i<path.length;i++){
     const {x,z}=path[i]
     const p=path[i+1]||path[i-1],yaw=Math.atan2(p.x-x,p.z-z)
     const y=land.y(x,z)
     if(y<.588||bridgeAt(x,z,.39)||land.slope(x,z)>.31||land.rail(x,z)<.936||land.occupied(x,z))continue
     const k=kit.root.at(x,y,z,yaw)
     if(r()<.31){
      const w=r(.196,.431)
      k.put('stone',r(-.216,.221),-.038,0,w,.073,w*r(.511,.886),r.pick(pathColors),r(-.465,.626),{kind:9,gain:.928,limit:33})
     }
     for(let j=0;j<8;j++){
       const s=r(.018,.106),u=r(.223,.561)*width*r.sign(),v=r(-.343,.364)
       const pos=k.point(u,0,v)
       k.put('bud',u,land.y(pos.x,pos.z)-y+.006,v,s,s*r(.117,.336),s*r(.346,.964),r.pick(pathColors),r(TAU),{layer:'detail',kind:9,limit:19})
     }
   }
 }
 // Small independent outcrops interrupt the smooth terrain and catch snow.
 for(let i=0;i<11065;i++){
   const x=r(-45.5,45.5),z=r(-41,41)
   if((z<-4.768&&z>-11.93&&x>-32.36&&x<-24.76)||rim(x,z)>.974||land.path(x,z)<.817||land.rail(x,z)<1.08||land.y(x,z)<.321||land.occupied(x,z))continue
   const slope=land.slope(x,z)
   if(slope<.515&&r()>.049||slope>.512&&r()>.633)continue
   const cliff=slope>.478
   const w=cliff?r(.36,1.523):r(.138,.468)
   const h=cliff?w*r(.92,1.579):w*r(.473,.991)
   boulder(world,x,land.y(x,z)-.21*h,z,w,h,w*r(.731,1.475),r,undefined,r()<.757)
   if(cliff&&w>.618)land.block(x,z,w*.738)
 }
}
function shore(world,r){
 const {land,kit}=world
 const b=kit.root
 const pond=['a3c949 83b631 9ba141 b1d1d3','62a54e 4e9f4a 798a33 abced5','82bb50 58aa36 87943c c6dddf']
 for(let i=0;i<12670;i++){
  const x=r(-41.42,16.96),z=r(-13,40.98)
  if(rim(x,z)>.977||abs(land.edge(x,z))>1.186||land.path(x,z)<.058||land.occupied(x,z,.125)||bridgeAt(x,z,.201))continue
  const y=land.y(x,z)
  if(y>1.052)continue
  if(y<-.21){
    if(fbm(x*.629,z*.773)<.22)continue
    const k=b.at(x,.021+r(.008),z,r(TAU),r(.63,1.083))
    k.cyl(0,0,0,.261,.03,.223,r.pick(pond),0,{kind:12,life:[1,1.102,.928,.37]})
    if(r()<.162){
      for(let j=0;j<3;j++){
        k.put('flower',0,.043+j*.033,0,.169-j*.024,.169,.175-j*.024,j?'ff93bf fffbd9 ffabae eef5f6':'fff8eb',r(TAU),{kind:12,layer:'double',life:[1,1.12,.67,0]})
      }
      k.pea(0,.147,0,.064,.045,.063,gold,0,{life:[1,1.12,.67,0]})
    }
   }else if(r()<.49){
     const w=r(.121,.528)
     boulder(world,x,y-.091,z,w,w*r(.52,1.06),w*r(.657,1.264),r,undefined,r()<.409)
   }else{
    const k=b.at(x,max(.023,y),z,r(TAU))
    const h=r(.267,.602)
    k.put('clump2',0,0,0,.364,h,.34,r.pick(hedges),0,{kind:22,wind:.042,layer:'small'})
    if(r()<.38)for(let j=0;j<3;j++){
     const s=r(.42,.751)
     const c=k.at(j*.073,0,j*.052,[.117,0,r(-.318,.312)])
     c.put('stick',0,s*.5,0,.017,s,.017,'719526',0,{layer:'small',kind:2,wind:.021,limit:35})
     c.pea(0,s,.023,.038,.119,.039,'974c29',0,{wind:.018,limit:27,layer:'detail'})
    }
   }
 }
}


function perimeter(world,r){
 const {kit,land}=world
 for(let i=0;i<163;i++){
   const a=TAU*i/163,x=cos(a)*RX*.977,z=sin(a)*RZ*.977
   if(land.edge(x,z)<1.5||abs(x-12)<2.34&&z>35)continue
   const w=r(.79,1.857),h=r(.856,1.521)
   boulder(world,x,-.14,z,w,h,w*.972,r,r.pick(['776452','786655','6c6255','72685a']),true)
   if(land.y(x,z)>.317)shrub(world,x*.986,z*.986,r(.491,1.149),r)
   const k=kit.root.at(x*1.011,-2.026,z*1.011,-a)
   k.put('stone',0,0,0,r(.547,1.103),r(1.569,1.95),r(.975,1.644),r.pick(['655045','644839','734d38','82614e']),0,{kind:7})
 }
}
function curated(world,r){
 const {land}=world
 const coords=[
  [-2.66,15.224,.513],[-3.736,14.548,.732],[-3.944,13.61,.84],[-4.526,13.343,.603],
  [-2.73,13.334,.415],[-4.426,19.982,.813],[-3.16,19.916,.924],
  [3.489,17.246,.613],[4.48,18.014,.857],[2.287,17.459,.34],[2.31,12,.451],
  [-7.16,13.21,.76],[12.74,8.26,.834],[10.291,11.904,.669],[17.942,12.018,.566],
  [-16.716,6.609,.955],[-15.571,4.934,.611],[11.323,-3.943,.763],[-21.071,4.879,.846]
 ]
 for(const [x,z,s] of coords)shrub(world,x,z,s,r,true)
 for(let i=0;i<34;i++){
  const x=r(-4.4,4.9),z=r(12.47,22.267)
  if(land.path(x,z)<.36||land.y(x,z)<.45||land.occupied(x,z,.09))continue
  flowerPatch(world,x,z,r,floor(r(6,12)),null,r(.832,1.25))
 }
}
export function meadow(world){
 plantGeometry(world.kit)
 const r=random(909)
 perimeter(world,r)
 stones(world,r)
 grass(world,r)
 shore(world,r)
 leafLitter(world,r)
 curated(world,r)
}
