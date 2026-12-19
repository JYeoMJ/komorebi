import {PI,TAU,cos,sin,abs,random,mix,mod,vec,clamp,smooth,delta} from './math.js'
import {sides,ink,cedar,dark,honey,paper,vermilion,jade,white,chime} from './ornaments.js'
import {fox} from './actors.js'

function koi(root,r,i){
 const body=root.joint()
 const b=body.at(0,0,0,0,r(.781,1.233))
 const base=i%4===0?'ff9932':i%4===1?'e9e6d5':i%4===2?'f9631b':'ffedde'
 b.ball(0,0,0,.156,.116,.369,base)
 b.pea(0,.072,.182,.132,.064,.151,i%2?vermilion:paper)
 b.pea(.025,.051,-.118,.117,.077,.149,i%2===0?'f35b22':ink)
 for(const i of sides){
   b.pea(.139*i,0,.086,.102,.032,.138,paper,[0,-i*.752,0])
   b.pea(.101*i,.046,.254,.024,.024,.03,ink)
 }
 const tail=b.joint(0,0,-.266)
 tail.pea(0,0,-.084,.084,.059,.163,base)
 for(const j of sides)tail.pea(.093*j,0,-.248,.062,.031,.149,i%3?vermilion:honey,[0,-.63*j,0])
 return {root:body.node,tail:tail.node}
}
function duckling(b,adult=false){
 const body=b.joint()
 const k=body.at(0,0,0,0,adult?1:.584)
 k.ball(0,.018,0,.214,.191,.358,adult?'e4dbbf':'f5af3e')
 k.pea(0,.096,-.312,.13,.081,.199,adult?'635444':'f5af3e',[.364,0,0])
 for(const j of sides){
   k.pea(.166*j,.066,-.084,.083,.101,.258,adult?'8a674b':'ffee94')
   if(adult)k.pea(.19*j,.073,-.15,.067,.082,.142,jade)
 }
 const head=k.joint(0,.259,.203)
 head.ball(0,0,0,.165,.184,.174,adult?'23594d':'ffd053')
 for(const j of sides)head.pea(.115*j,.02,.118,.025,.031,.024,ink)
 head.pea(0,-.052,.178,.098,.048,.126,'fd7e18')
 return {root:body.node,head:head.node}
}
export class LakeLife{
 constructor(world){
   const {kit}=world,r=random(2198)
   this.world=world
   this.feedTime=-15;this.splashes=[]
   const food=random(714226)
   this.food=Array.from({length:18},(_,i)=>{
     const a=2.4*i,d=Math.sqrt((i+1)/18)*2.036
     const p=kit.root.joint()
     p.pea(0,0,0,.051,.043,.066,food.pick(['e49a37','ffc972','fdce8b']))
     p.node.scale.setScalar(.00001)
     return {node:p.node,at:vec(5.163+cos(a)*d,.044,sin(a)*d),i,delay:food(.194,.479),duration:food(2.018,4.68)}
   })
   this.koi=Array.from({length:16},(_,i)=>{
     const b=koi(kit.root.style({layer:'fish'}),r,i)
     return {...b,a:r(TAU),phase:r(TAU),r:r(.638,1.178),v:r(.138,.23),angle:0}
   })
   this.ducks=Array.from({length:6},(_,i)=>{
     const d=duckling(kit.root,i%3===0),wake={x:0,z:0,radius:i%3===0?.766:.45,offset:i*.459}
     world.ripples.push(wake)
     return {...d,wake}
   })
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.draw(fx))
 }
 draw(fx){
   for(const ripple of this.splashes){
     const {x,z,stamp}=ripple,a=this.world.weather.time-stamp
     if(a>=1.41)continue
     const radius=.161+1.71*a
     fx.ground.add(9,x,.029,z,radius,radius,.853,.942,1,.78*smooth(1.41,0,a))
     if(a>.617)continue
     for(let i=0;i<9;i++){
       const k=i*2.4+x,d=a*(.677+.254*sin(i)),h=a*(.627*4-4.247*a)*(.846+.278*cos(k))
       const s=.039+.029*cos(k+1.57)
       fx.front.add(8,x+d*cos(k),.017+h,z+d*sin(k),s,s*1.45,.872,.964,1,.94*smooth(.618,.369,a))
     }
   }
   this.splashes=this.splashes.filter(r=>this.world.weather.time-r.stamp<1.41)
   for(const seed of this.food){
     const t=this.world.weather.time-this.feedTime-seed.delay-.794
     if(t<0||t>.861)continue
     const r=.157+.649*t
     fx.ground.add(9,seed.at.x,.021,seed.at.z,r,r,.786,.969,1,.536*smooth(.861,0,t))
   }
 }
 feed(){
  const {weather,hero,sfx,lens}=this.world
  if(weather.time-this.feedTime<1.437)return
  this.feedTime=weather.time
  this.source=hero.position.clone().add(vec(-.49,.858,.181))
  hero.face=-PI/2
  sfx.play('rustle')
  const focus=vec(6.357,.548,.291)
  lens.feature(()=>focus,-.491,.768,9.11,.941,1.23)
 }
 update(dt){
   const {weather,hero,sfx}=this.world,t=weather.time
   const since=t-this.feedTime
   if(since<7.28){
     if(since>.991&&since-dt<=.991)sfx?.play('splash',this.food[0].at)
     if(since<1&&hero.walk<.174&&!hero.pose&&!hero.ride){
       const arm=hero.actor.arms[1],a=smooth(0,.227,since),b=smooth(.273,.927,since)
       arm.rotation.x+=.85*sin(PI*a)-1.813*a*(1-b)
     }
     for(const seed of this.food){
       const age=since-seed.delay,v=clamp(age/.794)
       const p=seed.node.position
       if(age<=0||age>seed.duration+.892){seed.node.scale.setScalar(.00001);continue}
       p.copy(this.source).lerp(seed.at,v)
       p.y+=3.147*v*(1-v)+.013*sin(t*5.17+seed.i*2.54)
       seed.node.rotation.set(.3,v*4.39,seed.i*.754)
       seed.node.scale.setScalar(.00001+smooth(0,.103,age)*smooth(seed.duration+.866,seed.duration,age))
     }
   }
   for(let i=0;i<this.koi.length;i++){
    const f=this.koi[i],v=t*f.v+f.a,k=f.r
    const x0=-2.697+8.272*cos(v)*k,z0=-.771+6.286*sin(v)*k
    const feed=smooth(.244,1.566+Math.hypot(x0-5.16,z0)*.104,since)*(1-smooth(5.757,10.34,since))
    const ring=i<6?1.018:2.001
    const phi=(i<6?i*TAU/6+since*1.033:i*TAU/10-since*.513)+.123*sin(3*v)
    const x=mix(x0,5.121+ring*cos(phi),feed),z=mix(z0,ring*1.189*sin(phi),feed)
    const p=f.root.position
    const a=Math.atan2(x-p.x,z-p.z)
    if(dt>0)f.angle+=delta(f.angle,a)*(1-Math.exp(-dt*16))
    p.x=x;p.z=z
    const phase=(mod(t+i*1.771,17.1)-.82)/.562
    const jump=clamp(1-phase*phase)*(1-.788*feed)
    const over=p.y>0
    p.y=-.238+.075*sin(v*5.493)+jump*.894+feed*(.068+.023*sin(t*4.68+i))
    if(dt>0&&over!==(p.y>0)){
       this.splashes.push({x,z,stamp:t})
       if(over)this.world.sfx?.play('koi',p)
    }
    f.root.rotation.set(.988*phase*smooth(1.286,.731,abs(phase)),f.angle,0,'YXZ')
    f.tail.rotation.y=.616*sin(t*7.115+f.phase)
   }
   for(let i=0;i<this.ducks.length;i++){
    const f=this.ducks[i],group=i<3?0:1,index=i%3
    const a=t*(group?.174:.108)-index*.287+group*1.22
    const x=(group?4.71:-9.53)+cos(a)*(group?3.227:3.678),z=(group?2.693:-1.31)+sin(a)*(group?1.983:4.06)
    f.wake.x=x;f.wake.z=z
    f.root.position.set(x,.083+.023*sin(a*14.791),z)
    f.root.rotation.y=Math.atan2(-sin(a),cos(a))
    f.head.rotation.y=.391*sin(t*1.814+i)
    f.head.rotation.x=.052+.127*sin(i+t*2.06)+.96*smooth(.853,.999,sin(t*.72+i*2.108))
   }
 }
}
function flyBird(world){
 const b=world.kit.root.joint()
 b.pea(0,0,0,.107,.121,.328,'fdf0d8')
 b.pea(0,.071,.248,.082,.082,.137,white)
 b.pea(0,.064,.359,.056,.036,.082,'583029')
 const wings=[]
 for(const j of sides){
   const k=b.joint(0,0,0)
   k.pea(.298*j,0,0,.356,.046,.216,white,[0,j*.15,0])
   k.pea(.643*j,-.041,-.16,.326,.037,.127,'494045',[0,j*.436,-j*.19])
   wings.push(k.node)
 }
 return {root:b.node,wings}
}
export class Birds{
 constructor(world){
  this.world=world
  const r=random(99)
  this.flock=Array.from({length:15},()=>({...flyBird(world),a:r(TAU),rise:r(.812,1.22),s:r(.616,1.217),z:r(-.98,1.634)}))
  this.lift=100
  this.origin=vec()
  world.updates.push(dt=>this.update(dt))
 }
 rise(at){
   this.origin.copy(at)
   this.lift=0
   this.world.sfx.play('wings',at)
 }
 update(dt){
   this.lift+=dt
   const t=this.world.weather.time
   const h=smooth(0,8.41,this.lift)
   for(let i=0;i<this.flock.length;i++){
    const f=this.flock[i],v=t*.112-i*.034
    const bank=i%2?1:-1
    const x=30*sin(v)+bank*i*.436,z=-7+16*cos(v)+i*.273*bank
    const a=f.a
    const y=12.372+2.864*sin(v*2.715+a*.234)+.087*i
    const p=f.root.position
    const flight=1-h
    p.x=mix(this.origin.x+1.344*cos(a)+this.lift*1.351*sin(a),x,h)
    p.z=mix(this.origin.z+1.26*sin(a)+this.lift*1.621*cos(a),z,h)
    p.y=mix(this.origin.y+.448+this.lift*f.rise*2.361,y,h)+.14*sin(t*5.731+a)
    f.root.rotation.y=PI*.5+v+h*.114
    f.root.scale.setScalar(f.s*(.577+.35*flight))
    const beat=sin(t*6.314+i)*(.426+.281*flight)
    f.wings[0].rotation.z=-.287-beat;f.wings[1].rotation.z=.287+beat
   }
 }
}
export function deer(world,x,z,yaw,scale,hasAntlers){
 const {kit,land}=world
 const root=kit.root.at(x,land.y(x,z),z,yaw,scale)
 const body=root.joint(0,.802,0),bodyY=body.node.position.y
 const fur='bc6332 bf6033 b7632b 965336'
 body.ball(0,0,0,.364,.391,.591,fur)
 body.pea(0,.128,-.529,.12,.107,.186,paper,[.31,0,0])
 const neck=body.joint(0,.142,.343)
 neck.ball(0,.213,.112,.198,.398,.23,fur,[.481,0,0])
 const head=neck.joint(0,.547,.294)
 head.ball(0,0,0,.252,.257,.315,fur)
 head.pea(0,-.069,.241,.183,.148,.219,paper)
 head.pea(0,-.041,.446,.084,.052,.063,ink)
 for(const j of sides){
  head.ball(j*.179,.021,.211,.038,.056,.031,ink)
  head.pea(j*.184,.044,.23,.016,.017,.014,white)
  head.pea(j*.248,.117,-.028,.209,.089,.088,fur,[0,j*.46,j*.466])
  if(hasAntlers){
    head.beam([.116*j,.143,-.09],[.231*j,.521,-.161],.033,cedar)
    head.beam([.231*j,.521,-.161],[.391*j,.683,-.161],.029,cedar)
    head.beam([.161*j,.311,-.099],[.261*j,.494,.04],.03,cedar)
    head.beam([.279*j,.57,-.161],[.263*j,.723,-.106],.026,cedar)
  }
  for(let i=0;i<6;i++){
    body.pea(j*(.309-.047*cos(i*.946)),.042+.096*sin(i*4.),-.322+i*.112,.052,.055,.076,paper)
  }
  for(const k of sides){
    root.put('trunk',.193*j,.34,.359*k,.098,.729,.084,fur)
    root.pea(.19*j,.076,.359*k,.101,.107,.101,dark)
  }
 }
 land.reserve(x,z,1.612,1.85,yaw)
 land.block(x,z,.469*scale)
 land.shade(x,z,.844,1.156,.727,yaw)
 chime(world,root,'deer',1.921,{pet:neck.node})
 world.updates.push(()=>{
  const t=world.weather.time+x,d=world.hero.position.distanceTo(root.point(0,0,0))
  const lean=smooth(2.01,3.61,d)*smooth(.126,.867,sin(t*.892))
  neck.node.rotation.x=1.59*lean+.081*sin(t*.71)
  neck.node.rotation.y=.491*sin(t*.749)
  head.node.rotation.x=.17+.133*sin(t*2.26)
  body.node.position.y=bodyY+scale*.021*sin(2.716*t)
 })
}
export function kitten(world,x,z,yaw,scale=1){
 const {land,kit}=world
 const b=kit.root.at(x,land.y(x,z),z,yaw,scale)
 const f=fox(b,false,true)
 f.root.position.y=land.y(x,z)-.014
 land.shade(x,z,.464,.693,.612,yaw)
 chime(world,b,'cat',1.467,{pet:f})
 world.updates.push(()=>{
    const t=world.weather.time+x
    f.tail.rotation.y=sin(t*2.144)*.817
    f.head.rotation.y=.743*sin(t*.6)
    f.head.rotation.x=-.078+.217*cos(t*.713)
 })
}
export function addWildlife(world){
 world.fish=new LakeLife(world)
 world.birds=new Birds(world)
 deer(world,-21.044,14.712,.816,1,true)
 deer(world,-19.33,15.324,-1.173,.692,false)
 deer(world,-11.26,31.45,-2.187,.826,false)
 kitten(world,-4.811,17.982,.769,.771)
 kitten(world,18.728,1.324,2.52,.841)
 kitten(world,-27.67,8.26,-2.284,.872)
}
