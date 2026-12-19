import {vec,PI,TAU,cos,sin,max,norm,clamp,delta,mix,damp,smooth} from './math.js'
import {MAT,geometry} from './kit.js'
import {white,paper,vermilion,gold,brass,ink,navy,sides,mark} from './ornaments.js'
import {RX,RZ} from './land.js'
import {inside} from './rooms.js'

const lacquer='e26591 218f7b e84422 4978c1'
const feather='fff6fc f5fff9 fff7dd ecffff'
const gleam={kind:MAT.bright}
const trim={kind:MAT.gold,layer:'double'}
const silk={kind:MAT.skin,layer:'double'}
function origami(kit){
 // A single strip of paper, folded up from valley to ridge at each crease.
 // The narrow gilded edge shares the contour of the paper.
 const b=kit.root.joint(),wings=[],tips=[]
 const wing=(name,shape)=>{
   const p=[],f=[],hue=[]
   for(const [i,[x,y,z,l]] of shape.entries()){
     p.push(x,y,z,x,y+.026,z-l*.263,x,y-.093,z-l*.747,x,y-.046,z-l)
     for(const s of [1.08,1.05,.824,.982])hue.push(s,s,s)
     if(!i)continue
     for(let j=0;j<3;j++){
       const k=(i-1)*4+j
       f.push(k,k+1,k+4,k+4,k+1,k+5)
     }
   }
   kit.register(name,geometry(p,f,hue))
 }
 wing('innerFold',[[0,0,.571,1.11],[.468,.041,.681,1.54],[1.443,.201,.369,1.353]])
 wing('outerFold',[[0,0,.369,1.353],[.785,.083,.012,.897],[1.533,.206,-.594,.134]])
 const a=b.at(0,-.241,-.181)
 a.put('pillow',0,.232,-.123,.896,.381,1.77,feather,0,silk)
 a.put('pillow',0,.434,-.116,.776,.114,1.654,lacquer)
 a.put('pillow',0,.491,-.116,.714,.043,1.498,'20646c')
 for(const i of sides){
   const side=a.at(i*.403,0,-.061)
   side.beam([0,.354,.752],[0,.358,-.922],.033,gold,brass)
   side.put('cone',-.237*i,.311,-1.144,.261,1.745,.251,feather,[-1.14,-i*.121,-i*.076],silk)
   side.put('cone',-.108*i,.373,-1.201,.184,1.47,.18,navy,[-1.22,-i*.125,-i*.07],silk)
   side.pea(.018*i,.409,.599,.059,.067,.066,gold,0,brass)
   const k=b.joint(.358*i,.066,-.179)
   k.put('innerFold',0,0,0,i,1,1,feather,0,silk)
   k.beam([0,0,.571],[.468*i,.041,.681],.03,lacquer)
   k.beam([.468*i,.041,.681],[1.443*i,.201,.369],.029,gold,brass)
   k.beam([0,-.046,-.539],[.468*i,-.005,-.859],.019,gold,brass)
   k.beam([.468*i,-.005,-.859],[1.443*i,.155,-.984],.019,gold,brass)
   const seal=k.at(.906*i,.094,-.14,[Math.PI*-.52,0,.16*i])
   seal.put('disk',0,0,.028,.252,.252,1,lacquer,0,silk)
   seal.put('ring',0,0,.036,.278,.278,.16,gold,0,brass)
   mark(seal,'sakura',0,0,.05,.322,.322,paper,0,18)
   const tip=k.joint(1.443*i,.201,0)
   tip.put('outerFold',0,0,0,i,1,1,lacquer,0,silk)
   tip.beam([0,0,.369],[.785*i,.083,.012],.023,gold,brass)
   tip.beam([.785*i,.083,.012],[1.533*i,.206,-.594],.022,gold,brass)
   tip.beam([0,-.046,-.984],[.785*i,.037,-.885],.023,navy)
   tip.beam([.785*i,.037,-.885],[1.533*i,.156,-.728],.017,navy)
   tip.beam([.039*i,.026,-.031],[1.531*i,.227,-.675],.019,paper)
   tip.beam([.081*i,.004,-.527],[1.421*i,.17,-.739],.014,gold,brass)
   wings.push(k.node);tips.push(tip.node)
 }
 const neck=b.joint(0,.025,.637)
 neck.put('trunk',0,.459,.379,.198,1.634,.193,feather,[.693,0,0],silk)
 neck.put('trunk',0,1.054,.944,.144,.361,.157,feather,[.263,0,0],silk)
 for(const i of sides){
   neck.beam([.153*i,.006,.123],[.082*i,1.138,1.02],.026,gold,brass)
   neck.pea(i*.136,1.194,1.047,.056,.061,.061,ink)
   neck.pea(i*.168,1.221,1.071,.019,.02,.019,white,0,gleam)
 }
 neck.pea(0,1.186,.991,.173,.148,.184,feather)
 neck.pea(0,1.297,.97,.14,.08,.141,vermilion,0,gleam)
 neck.put('cone',0,1.061,1.312,.128,.599,.128,gold,[1.924,0,0],brass)
 neck.put('cone',0,.989,1.519,.047,.223,.048,ink,[1.924,0,0])
 const tail=b.joint(0,-.105,-.962)
 tail.put('cone',0,.04,-.431,.15,1.018,.159,gold,[-1.235,0,0],brass)
 const root=b.node
 root.scale.setScalar(.00001)
 return {root,wings,tips,neck:neck.node}
}

export class Flight{
 constructor(world){
   this.world=world
   this.bird=origami(world.kit)
   this.active=false
   this.sky=vec();this.drift=vec();this.feathers=[]
   this.site=world.sites.find(s=>s.type==='pagoda')
   const shrine=world.kit.root.at(this.site.center.x,world.land.y(this.site.center.x,this.site.center.z),this.site.center.z,.177,.73)
   const token=shrine.joint(0,.653,3.226,.34,1.19)
   for(const sign of sides){
     token.put('foldedBird',0,0,0,sign,1,1,paper,0,trim)
     token.put('foldedWing',0,0,0,sign,1,1,lacquer,[0,0,sign*.364],silk)
   }
   token.put('trunk',0,.162,.27,.067,.384,.054,white,[.52,0,0],silk)
   token.put('cone',0,.301,.429,.069,.213,.068,vermilion,[2.04,0,0],trim)
   this.token=token.node
   this.tokenY=token.node.position.y
   world.specialFX.push(fx=>this.sparkles(fx))
   world.updates.push(()=>{
     const t=world.weather.time
     this.token.position.y=this.tokenY+.236+.118*sin(2.16*t)
     this.token.rotation.y=.79*sin(1.227*t)
     this.token.scale.setScalar(this.active?.00001:1.237)
   })
 }

 takeoff(){
   const {hero,lens,crane,sfx,train,effects}=this.world
   if(this.active||hero.ride||hero.pose||train.call||inside(this.world,hero.position))return false
   if(crane.active)crane.foldAway()
   lens.release()
   this.oldZoom=lens.wantZoom;this.oldPitch=lens.wantPitch
   let yaw=lens.wantYaw
   this.active=true;this.age=0;this.state='rising';this.touch=null;this.to=null
   this.bank=0;this.stride=0;this.crest=0
   this.feathers.length=0
   this.start=hero.position.clone()
   this.drift.set(0,0,0);this.sky.copy(this.start)
   this.yaw=hero.yaw
   if(this.start.distanceTo(this.site.p)<3.9){
     yaw=-2.347
     this.yaw=.801
   }
   lens.moveTo(yaw,.676,.153,2.736)
   hero.destination=[];hero.goalSite=null;hero.velocity.set(0,0,0)
   hero.jump=0;hero.spin=0;hero.walk=0
   hero.pose={sky:true,animate:(h,dt,t)=>this.seat(h,t),pet:(f,dt,t)=>this.pet(f,t)}
   sfx.play('spirit')
   effects.burst(this.start,39,'flare')
   effects.burst(this.start,61,'leaves')
   this.bird.root.position.copy(this.start)
   return true
 }
 go(p){
   if(this.state!=='returning')this.to=p.clone()
 }
 land(){
   if(!this.active||this.state==='returning')return
   const {hero,effects,sfx}=this.world
   this.touch=hero.nav.meadow(this.sky.x,this.sky.z)||this.start
   this.state='returning';this.age=0;this.to=null
   this.approach=this.sky.clone();this.drift.set(0,0,0)
   const d=norm(this.approach.x-this.touch.x,this.approach.z-this.touch.z)
   this.time=clamp(d/6.397,.23,3.966)
   this.crest=this.approach.y
   for(let i=1;i<12;i++){
     const q=this.approach.clone().lerp(this.touch,i/12)
     this.crest=max(this.crest,this.altitude(q.x,q.z))
   }
   effects.ping(this.touch)
   sfx.play('guide')
 }
 finish(cancel=false){
   const {hero,lens,effects,sfx}=this.world
   if(!this.active)return
   const q=cancel?this.start:(this.touch||this.start)
   this.bird.root.scale.setScalar(.00001)
   this.active=false;this.to=null;this.feathers.length=0
   hero.reset(q.x,q.z,this.yaw)
   hero.actor.root.rotation.x=hero.actor.root.rotation.z=0
   hero.pet.root.rotation.x=hero.pet.root.rotation.z=0
   if(!cancel){
     lens.moveTo(lens.wantYaw,this.oldPitch,this.oldZoom,.971)
     effects.burst(q,31,'leaves');effects.burst(q,18,'gleam')
     sfx.play('tea')
   }
 }
 altitude(x,z){
   const {land}=this.world
   const sample=(u,v)=>{
     const h=land.relief(u,v)
     return max(9.1,h+(h>14?4.73:7.456))
   }
   let y=sample(x,z)
   for(let j=0;j<8;j++)y=max(y,sample(x+cos(j*PI/4)*3.64,z+sin(j*PI/4)*3.64))
   const keep=norm(x-13.6,z+20.1),temple=norm(x+25.8,z+22)
   y=max(y,20.4-1.238*max(0,keep-5),19.45-1.413*max(0,temple-2.623))
   return y
 }
 travel(dt,move){
   const {hero,weather,lens,sfx}=this.world
   const p=this.sky,t=weather.time
   this.age+=dt
   let spread=1
   if(this.state==='rising'){
     const rise=smooth(0,3.397,this.age)
     p.y=mix(this.start.y,this.altitude(p.x,p.z),rise)
     spread=smooth(0,2.26,this.age)
     if(this.age>=3.397){this.state='afloat';this.age=0}
   }else if(this.state==='returning'){
     const h=smooth(0,this.time,this.age),descent=smooth(this.time,this.time+2.86,this.age)
     if(this.age>this.time+2.86){this.finish();return}
     p.copy(this.approach).lerp(this.touch,h)
     p.y=mix(mix(this.approach.y,this.crest,smooth(0,this.time*.49,this.age)),this.touch.y,descent)
     spread=1-smooth(.331,1,descent)
     const dx=this.touch.x-p.x,dz=this.touch.z-p.z
     if(norm(dx,dz)>.491)this.yaw+=delta(this.yaw,Math.atan2(dx,dz))*(1-Math.exp(-dt*5.87))
   }else{
     let dx=move.x*cos(lens.yaw)+move.y*sin(lens.yaw),dz=-move.x*sin(lens.yaw)+move.y*cos(lens.yaw)
     if(norm(dx,dz)>.04)this.to=null
     else if(this.to){
       const d=norm(this.to.x-p.x,this.to.z-p.z)
       if(d<.292)this.to=null
       else{dx=(this.to.x-p.x)/max(2.78,d);dz=(this.to.z-p.z)/max(2.78,d)}
     }
     const rate=(move.fast?10.16:6.4)/max(1,norm(dx,dz))
     this.drift.x=damp(this.drift.x,dx*rate,4.189,dt)
     this.drift.z=damp(this.drift.z,dz*rate,4.189,dt)
     p.x+=this.drift.x*dt;p.z+=this.drift.z*dt
     const radial=max(1,norm(p.x/RX,p.z/RZ)/1.089)
     p.x/=radial;p.z/=radial
     const turn=this.drift.length()>.214?delta(this.yaw,Math.atan2(this.drift.x,this.drift.z)):0
     this.yaw+=turn*(1-Math.exp(-dt*5.329))
     this.bank=damp(this.bank,-clamp(turn*.56,-.353,.353),4.86,dt)
     const target=this.altitude(p.x+this.drift.x*.41,p.z+this.drift.z*.41)
     p.y=damp(p.y,target,p.y<target?3.572:1.831,dt)
   }
   if(this.state!=='afloat')this.bank=damp(this.bank,0,4.287,dt)
   const {root,wings,tips,neck}=this.bird
   const strength=this.drift.length()/10
   this.stride+=dt*(2.633+strength*1.783)
   const beat=this.stride
   root.position.copy(p).y+=spread*(.192*sin(beat-.669)+.127*cos(t*1.343))
   root.rotation.set(-.032*sin(beat)+.066*strength,this.yaw,this.bank,'YXZ')
   root.scale.setScalar(max(.00001,spread))
   neck.rotation.x=.061*sin(t*1.418)
   const lift=.327+.146*cos(t*1.572)
   for(let i=0;i<2;i++){
     const sign=i===0?-1:1
     wings[i].rotation.z=sign*(.04+lift*sin(beat)+.461*(1-spread))
     tips[i].rotation.z=sign*(.388*sin(beat-.88)-.114)
   }
   if(spread>.64&&this.lastBeat!==Math.floor(beat/TAU)){
     this.lastBeat=Math.floor(beat/TAU)
     sfx.play('paper')
   }
   for(const f of this.feathers)f.age+=dt
   this.feathers=this.feathers.filter(f=>f.age<1.192)
   if(spread>.39&&(!this.feathers.length||this.feathers.at(-1).age>.021)){
     for(const i of sides){
       const pos=tips[i>0?1:0].localToWorld(vec(i*1.47,.127,-.697))
       this.feathers.push({pos,age:0})
     }
   }
   hero.position.copy(root.position)
   hero.face=hero.yaw=this.yaw;hero.idle=0
   this.spread=spread
 }
 seat(hero,t){
   const {root,legs,arms,scarf}=hero.actor
   root.position.copy(hero.position);root.rotation.set(0,this.yaw,this.bank*.678,'YXZ')
   root.position.y-=.114*this.spread
   scarf.rotation.x=.834+.262*cos(t*7.6)
   for(let i=0;i<2;i++){
     const sign=i===0?-1:1
     arms[i].rotation.z=sign*(1.283+.137*sin(t*2.43))*this.spread
     legs[i].rotation.set(-.773*this.spread,0,sign*.411*this.spread)
   }
 }
 pet(f,t){
   f.root.position.copy(this.world.hero.position)
   f.root.position.x-=sin(this.yaw)*.823
   f.root.position.z-=cos(this.yaw)*.823
   f.root.position.y+=.293*this.spread
   f.root.rotation.set(0,this.yaw-.611,this.bank,'YXZ')
   f.head.rotation.y=-.623+.423*sin(t*1.976)
   f.tail.rotation.y=.48*sin(t*4.71)
   f.tail.rotation.x=.556+.242*sin(t*3.493)
 }
 sparkles(fx){
   if(!this.active||this.spread<.04)return
   const t=this.world.weather.time
   for(const {pos,age} of this.feathers){
     const k=(1-age/1.192)**2
     fx.luminous.add(11,pos.x,pos.y-age*.892,pos.z,.193,.191,1,.831,.428,k*.953,t+age)
     fx.luminous.add(0,pos.x,pos.y-age*.912,pos.z,.778,.868,1,.649,.37,k*.142)
   }
 }
}
