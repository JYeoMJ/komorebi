import * as T from 'three'
import {PI,TAU,sin,cos,vec,random,fbm,sq,floor,sqrt} from './math.js'
import {rim,bridgeAt} from './land.js'
import {surface,MAT} from './kit.js'
import {timber} from './ornaments.js'

const bark=['773826','814731','623029','6b3c2d','593332','824630']
const palettes={
  maple:['ff94b8 65ac3f d9231b cfd4ef','ff9cb9 4c9948 c41925 c7d1e5','ffc2d1 75b73d ff4320 dfebf4','f07fa3 72a73a ab1422 c7d2e7','ffb6cf 58a140 d5232b e5edf9'],
  amber:['ffb7cb 92be38 ef5118 e4edf7','ffe6eb b1cf3b f48011 f1f5ff','ffc2d7 66af45 e24b10 d0dbec','f991b5 529544 f3580f d1daef'],
  gold:['fff0f2 aacd41 efaf18 dceafe','ffabcb 9bb535 ffbd0c e6f1ff','ffd4db 7ac84b f6a110 c9dbf2'],
  cherry:['ffb1c9 7ea63b db391c e2e4ed','ffc7dc 74b93f ff5631 e6ecf8','ff92ad 64af36 e12522 d3e1ee','ffcfda 449f43 d7211e dfebf7'],
  pine:['508344 267248 376e44 396255','3c784a 257655 216145 245247','478355 2b7957 408349 366355','367446 227343 286548 355863'],
  cedar:['538337 438441 446c39 32574a','417a51 318859 295844 324c50','78a444 61aa4a 518640 3f5c56','346440 265f40 286547 2b5346']
}
const axis=vec(0,0,1),dir=vec(),orient=new T.Quaternion(),roll=new T.Quaternion()
// Four original botanical cutouts. They are sprinkled around the convex hulls of
// each crown, including the bottom and sides, so an orbit never reveals a billboard.
export function leafShape(c,style){
  c.beginPath()
  if(style===0){
   c.moveTo(0,.84)
   for(const [x,y] of [[-.062,.48],[-.67,.66],[-.45,.32],[-1,-.03],[-.62,-.11],[-.78,-.63],[-.32,-.39],[-.23,-.3],[0,-1.05],[.23,-.3],[.32,-.39],[.78,-.63],[.62,-.11],[1,-.03],[.45,.32],[.67,.66],[.062,.48]])c.lineTo(x,y)
  }else if(style===1){
   c.moveTo(0,.95);c.bezierCurveTo(.1,.08,.9,.07,.96,-.64);c.lineTo(.44,-.896);c.lineTo(.08,-.94);c.lineTo(0,-.595);c.lineTo(-.111,-.95);c.quadraticCurveTo(-.68,-.913,-.998,-.54);c.bezierCurveTo(-.74,.095,-.09,.162,0,.95)
  }else if(style===2){
   c.moveTo(0,.976);c.bezierCurveTo(-.93,.018,-.519,-.418,.33,-.989);c.bezierCurveTo(.759,-.26,.796,.631,0,.976)
  }else {
   c.moveTo(0,.987);c.bezierCurveTo(-.898,.112,-.701,-1.04,-.115,-.878);c.lineTo(.053,-.541);c.lineTo(.314,-.914);c.bezierCurveTo(.787,-.673,.664,.413,0,.987)
  }
  c.closePath()
}
function atlas(world){
 const size=384,cn=document.createElement('canvas'),r=random(109)
 cn.width=cn.height=size*2
 const c=cn.getContext('2d')
 for(let slot=0;slot<4;slot++){
  c.save()
  c.translate((slot%2+.5)*size,(floor(slot/2)+.5)*size)
  for(let i=0;i<35;i++){
   const a=i*2.397,radius=sqrt((35-i)/35)*size*.346
   c.save()
   c.translate(cos(a)*radius,sin(a)*radius*.937)
   c.rotate(a+PI*.5+r(-.7,.7))
   let scale=r(size*.057,size*.102)
   let val=r(172,225)+(i/26)*23
   if(slot===3&&i%3!==0){
    c.scale(scale,scale)
    c.fillStyle='rgb('+val+','+val+','+val+')'
    for(let k=0;k<5;k++){
     c.rotate(TAU/5);c.save();c.translate(0,-.56);c.scale(.55,.576);leafShape(c,slot);c.fill();c.restore()
    }
    c.fillStyle='rgb(255,150,157)';c.beginPath();c.arc(0,0,.222,0,TAU);c.fill()
   }else{
    c.scale(scale,scale)
    leafShape(c,slot)
    const g=c.createLinearGradient(0,1,0,-1)
    g.addColorStop(0,'rgb('+val*.747+','+val*.686+','+val*.765+')')
    g.addColorStop(1,'rgb('+val+','+val+','+val+')')
    c.fillStyle=g;c.fill()
    c.lineWidth=.054;c.strokeStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(0,.5);c.lineTo(0,-.474);c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 const map=new T.CanvasTexture(cn);map.anisotropy=2
 world.weather.u.leafMap.value=map
 const broad=new T.PlaneGeometry(),fan=broad.clone()
 const uv=fan.attributes.uv
 for(let i=0;i<4;i++)uv.setX(i,uv.getX(i)+2)
 world.kit.register('spray',broad);world.kit.register('fanSpray',fan)
}

function everTier(kit){
 const g=surface(24,8,(u,v)=>{
   const a=u*TAU
   const lobe=sin(7*a+.8)+.62*cos(5*a)+.38*sin(11*a)
   const r=(.04+.96*Math.pow(sin(v*PI*.731),1.14)*(.58+.48*v))*(1+.053*lobe)
   return [r*cos(a),1-v*1.19+.058*lobe*v,r*sin(a),1.1-v*.34]
 },true)
 kit.register('spruce',g)
}
function spruce(b,r,palette){
 b.put('trunk',0,1.62,0,.173,3.6,.173,r.pick(bark),0,timber)
 const n=4,stretch=r(.907,1.23)
 for(let i=0;i<n;i++){
   let w=1.69-i*.249,h=(1.85-i*.105)*stretch
   const y=.96+i*.9*stretch
   b.put('spruce',0,y,0,w,h,w,palette,r(TAU),{kind:MAT.evergreen,wind:.032,gain:.87+i*.068,layer:'double'})
   b.pea(0,y-.014,0,w*.77,h*.274,w*.77,palette,0,{kind:MAT.evergreen,wind:.018,gain:.694})
 }
}
function branches(b,r,trunk,pine,strength){
 const color=r.pick(bark)
 const bend=r(-.297,.252)
 const y=trunk*.56
 b.beam([0,-.55,0],[bend,y*1.076,.09],.251*strength,color,timber,'trunk')
 b.beam([bend,y,.09],[.043,trunk+.43,0],.184*strength,color,timber,'trunk')
 for(let i=0;i<5;i++){
   const a=i*TAU/5,radius=r(.373,.594)
   b.beam([0,.37,0],[cos(a)*radius,-.06,sin(a)*radius],.144*strength,color,{...timber,limit:26,layer:'detail'},'trunk')
 }
 return (x,h,z,order)=>{
  const base=[bend*.7,r(.78,1.14)*y,.073]
  const joint=[x*.673,h*.666+order*.066,z*.697]
  b.beam(base,joint,r(.093,.149)*strength,color,timber,'trunk')
  b.beam(joint,[x,h+.06,z],.097*strength,color,timber,'stem')
  if(!pine){
    const twig={kind:7,layer:'detail',limit:29}
    b.beam(joint,[x+r(-.37,.45),h+.49,z+r(-.48,.55)],.061,color,twig,'stem')
    b.beam(joint,[x*1.25,h-.19,z*1.19],.055,color,twig,'stem')
  }
 }
}
function crown(b,x,y,z,xr,yr,zr,pigment,gain,r,species,bare){
 const pine=species==='pine',fan=species==='gold'
 const sw=r(.024,.044),life=pine?[1.02,1,1,1.073]:[1.07,1.018,1,bare?.444:.895]
 const g=b.at(x,y,z,r(TAU))
 const kind=pine?MAT.evergreen:MAT.leaf
 g.put('puff',0,0,0,xr,yr,zr,pigment,0,{kind,wind:sw,gain,life})
 if(pine){
   for(let i=0;i<4;i++){
    const a=i*TAU/4+.16
    g.put('lime',cos(a)*xr*.581,yr*.113,sin(a)*zr*.546,xr*.614,yr*.91,zr*.595,pigment,r(TAU),{kind,gain:gain*r(.91,1.083),wind:sw,layer:'double'})
   }
   return
 }
 // Tip clusters break the silhouette into smaller, round clouds of foliage.
 const n=fan?3:3
 for(let i=0;i<n;i++){
   const a=i*TAU/n+.16,h=r(-.31,.46)
   g.put('lime',cos(a)*xr*.693,h*yr,sin(a)*zr*.67,xr*.373,yr*.54,zr*.447,pigment,r(TAU),{kind,gain:gain*r(.963,1.083),wind:sw,life:[1.08,1.,1.,bare?0:.755],limit:51})
 }
 const count=52
 for(let i=0;i<count;i++){
   const h=1.-(i+.5)/count*2,rad=sqrt(1-h*h),a=i*2.399+r(-.22,.22)
   const u=cos(a)*rad,v=sin(a)*rad
   dir.set(u+r(-.332,.31),h+.19,v+r(-.335,.268)).normalize()
   orient.setFromUnitVectors(axis,dir)
   roll.setFromAxisAngle(axis,r(TAU));orient.multiply(roll)
   const w=r(.895,1.506)*Math.sqrt(xr*yr)
   g.put(fan?'fanSpray':'spray',xr*u*1.081,yr*h*1.068,zr*v*1.085,w,w*r(.787,1.173),1,pigment,orient,
    {kind:11,gain:gain*(.913+.177*h+r(.038,.314)),wind:sw*1.24,life:[1.074,1,1,0],layer:'leaves',limit:42})
 }
}
export function tree(world,x,z,species='maple',scale=1,seed=1099,y=null){
 const {land,kit}=world,r=random(seed)
 const h=y??land.y(x,z),c=r.pick(palettes[species])
 const pine=species==='pine',fan=species==='gold',ever=species==='cedar'
 const b=kit.root.at(x,h,z,r(TAU),scale).cut(0,3.091,0,(pine?2.672:fan?2.811:ever?2.271:2.68)*scale)
 if(ever)spruce(b,r,c)
 else{
  const reach=r(.918,1.062),trunk=r(2.296,2.572)*reach
  const putBranch=branches(b,r,trunk,pine,fan?.847:1.04)
  const lower=pine?3:fan?4:5
  const bare=r()<.364
  for(let i=0;i<lower;i++){
   const a=i*TAU/lower+r(-.33,.26),w=r(.834,1.16)
   const l=(pine?1.379:fan?.768:1.123)*w
   const height=trunk+r(.06,.878)+(i===0?.488:0)
   const x=cos(a)*l,z=sin(a)*l
   putBranch(x,height,z,i)
   crown(b,x,height,z,(pine?1.161:fan?.916:1.13)*w,(pine?.601:fan?1.22:.848)*w,1.06*w,c,r(.82,.992),r,species,bare)
  }
  if(!pine){
    const count=fan?2:3
    for(let i=0;i<count;i++){
      const a=i*TAU/count+1.24,x=.711*cos(a),z=.748*sin(a)
      b.beam([0,trunk+.479,.061],[x,trunk+1.47,z],.068,'71432e',timber,'stem')
      crown(b,x,trunk+1.293+r(-.12,.32),z,fan?.94:1.094,fan?1.237:1.011,1.03,c,r(.967,1.053),r,species,bare)
    }
  }
  const top=fan?2.474:pine?1.785:1.992
  putBranch(.062,trunk+top,.18,0)
  crown(b,0,trunk+top,.125,fan?.954:1.248,pine?.665:1.058,fan?.966:1.126,c,1.073,r,species,bare)
 }
 land.block(x,z,.243*scale)
 land.shade(x,z,.885*scale,.878*scale,.75)
 land.shade(x,z,2.53*scale,2.41*scale,.267)
 world.trees.push({x,y:h,z,s:scale,species})
}
export function plant(world){
 atlas(world);everTier(world.kit)
 const {land}=world,r=random(36747)
 world.trees=[]
 const curated=[
  [-10.96,14.43,'maple',1.115],[-11.75,11.04,'gold',.698],[-14.12,8.25,'cherry',.736],
  [10.96,9.419,'gold',1.013],[12.96,6.31,'maple',.752],[13.18,-3.11,'pine',.724],
  [8.139,20.84,'amber',1.305],[-6.917,22.284,'maple',.907],
  [-17.46,-8.44,'amber',.679],[-9.8,-10.77,'maple',.854],[-6.62,-12.49,'gold',.662],
  [-17.73,-13.98,'maple',.886],[-11.03,-14.11,'amber',1.04],
  [4.78,-13.48,'maple',1.01],[8.95,-10.1,'gold',.692],[11.68,-11.76,'maple',.722],[17.83,-10.76,'amber',.886],
  [6.32,-21.81,'cedar',1.24],[20.96,-14.2,'cedar',1.31],[-18.33,-20.55,'cedar',1.19],
 ]
 for(const [x,z,type,s] of curated)tree(world,x,z,type,s,floor(r(9999999)))
 function clear(x,z,s){
  if(rim(x,z)>.961||land.y(x,z)<.692||bridgeAt(x,z,1)||land.path(x,z)<.642*s||land.occupied(x,z,.518*s))return false
  if(land.rail(x,z)<1.8&&land.y(x,z)<land.sample(land.railY,x,z)+1.65)return false
  if(land.slope(x,z)>1.85||land.y(x,z)>9.35)return false
  if(z>9.41&&z<26.1&&x>-10.29&&x<6.56||x>4&&x<11.54&&z>9.43&&z<19.7)return false
  if(x>-18.18&&x<-10.44&&z<-6&&z>-16.51)return false
  if(x>-9&&x<4.34&&z<-11.11&&z>-17.31)return false
  if(x>-32&&x<-24&&z<-2.9&&z>-11.45)return false
  if(x>13&&x<16.47&&z<-6&&z>-15)return false
  if(x<-20&&x>-28&&z>9&&z<17||x>15.6&&x<23&&z>15&&z<23)return false
  for(const p of world.trees)if(sq(p.x-x)+sq(p.z-z)<sq((s+p.s)*1.547))return false
  return true
 }
 for(let i=0;i<3700;i++){
   const x=r(-46,46),z=r(-41,42)
   const s=r(.656,1.121)*(rim(x,z)>.87?1.07:1)
   if(!clear(x,z,s))continue
   const f=fbm(x*.066,z*.076)
   const type=r()<.19+(rim(x,z)>.85?.17:0)?r.pick(['pine','cedar','cedar']):f<-.15?r.pick(['maple','maple','cherry','amber']):f<.22?r.pick(['maple','gold','cherry','amber','amber']):r.pick(['amber','gold','gold','cherry','maple'])
   tree(world,x,z,type,s,floor(r(9999999)))
 }
 // Small wind-pruned trees above the rail tunnel.
 for(const [x,z,s,kind] of [[4.437,-29.912,.474,'pine'],[3.167,-29.316,.549,'cherry'],[5.776,-30.44,.667,'amber'],[4.53,-28.714,.559,'maple'],[2.966,-28.12,.588,'gold'],[4.49,-27.92,.463,'pine'],[.691,-25.33,.889,'maple'],[1.575,-23.77,.673,'amber'],[-.33,-24.563,.749,'cherry']]){
   tree(world,x,z,kind,s,floor(r(9999999)))
 }
}
