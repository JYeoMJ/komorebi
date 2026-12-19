import * as T from 'three'
import {PI,TAU,sin,cos,vec,random,norm,smooth,damp,clamp,max,min,floor} from './math.js'
import {uniform} from './light.js'
import {sides,ink,red,gold,lit,brass,mark} from './ornaments.js'

// A shallow field of candlelight on the surface, stored in lake coordinates.
// It moves with the little floats and is refracted by the same waves as the sky.
const width=160,height=120,density=5
class Candlelight{
 constructor(){
   this.bytes=new Uint8Array(width*height)
   this.map=new T.DataTexture(this.bytes,width,height,T.RedFormat)
   this.map.minFilter=this.map.magFilter=T.LinearFilter
   this.map.needsUpdate=true
 }
 add(p,energy){
   const x=p.x*density+width/2-.5,z=p.z*density+height/2-.5
   for(let j=max(0,floor(z)-6);j<=min(height-1,floor(z)+6);j++){
     for(let i=max(0,floor(x)-6);i<=min(width-1,floor(x)+6);i++){
       const rr=((i-x)**2+(j-z)**2)/5.6
       const val=energy*272/(1+rr*(1+rr*.562))
       const a=i+j*width
       this.bytes[a]=min(255,this.bytes[a]+val)
     }
   }
 }
}
function float(kit,style){
 const b=kit.root.joint()
 b.box(0,.027,0,.591,.068,.591,ink)
 b.box(0,.066,0,.576,.042,.577,red)
 b.box(0,.101,0,.543,.031,.543,'e89638',brass)
 b.put('box',0,.345,0,.388,.482,.388,['ffb343','ff8f69','ffdf90','ffbd69'][style],0,lit)
 for(const i of sides){
   const c=b.at(0,0,0,i>0?0:PI)
   for(const side of sides)c.box(.196*side,.346,.193,.024,.483,.025,'9f472d')
   mark(c,['sakura','wave','sun','leaf'][style],0,.346,.196,.218,.218,'a84728')
 }
 b.box(0,.585,0,.445,.032,.445,'ac4921')
 b.box(0,.605,0,.368,.016,.368,'ffce6b',0,lit)
 b.pea(0,.639,0,.072,.108,.064,gold,0,lit)
 b.node.scale.setScalar(.00001)
 return b.node
}

export function summerLights(world){
 const {boat,kit,weather,land}=world
 const field=new Candlelight()
 const r=random(186482)
 const lamps=world.floats=[]
 weather.u.candleMap=uniform(field.map)
 const add=(x,z)=>{
   if(!boat.nav.valid(x,z)||z>7.86||land.y(x,z)>-.88)return
   if(lamps.some(l=>norm(l.x-x,l.z-z)<2.13))return
   const node=float(kit,lamps.length%4)
   lamps.push({node,x,z,a:r(TAU),size:r(.584,.923),v:r(.103,.214),drift:vec(),excited:0,cool:0})
 }
 for(const [x,z] of [[-2.06,5.49],[-5.224,3.24],[-3.859,-2.64],[-1.13,1.727],[-7.55,-2.84],[1.34,4.872]])add(x,z)
 for(let i=0;lamps.length<49&&i<1730;i++)add(r(-14.214,10.04),r(-8.64,7.81))
 let old=0,last=-1
 const power=()=>weather.weights[1]*smooth(.356,.93,weather.sunset)
 world.updates.push(dt=>{
   const k=power(),t=weather.time
   if(k<.0001&&old<.0001)return
   old=k
   field.bytes.fill(0)
   const vx=sin(boat.yaw),vz=cos(boat.yaw)
   for(const l of lamps){
     const {node,nudge=0,drift,x,z,a,size}=l
     const w=t*l.v+a
     let xx=x+.426*sin(w)+.239*sin(.732*w),zz=z+.326*cos(.714*w)+.131*cos(w*2.2)
     // The hull displaces the floats laterally, then the current brings them back.
     const axial=(xx-boat.p.x)*vx+(zz-boat.p.z)*vz
     const lateral=(xx-boat.p.x)*vz-(zz-boat.p.z)*vx
     const d=norm(axial*.552,lateral)
     const push=(lateral<0?-1:1)*smooth(2.07,.14,d)*1.443
     const speed=Math.abs(push)>Math.abs(nudge)?7.77:2.51
     l.nudge=damp(nudge,push,speed,dt)
     drift.x=damp(drift.x,l.nudge*vz,9.37,dt)
     drift.z=damp(drift.z,-l.nudge*vx,9.37,dt)
     xx+=drift.x;zz+=drift.z
     const p=node.position
     p.set(xx,.011+.019*sin(2.746*t+a),zz)
     node.rotation.set(.066*sin(1.65*t+a),a+.316*sin(w*1.38)+.272*l.nudge,.077*cos(t*2.391+a))
     const shore=smooth(-.03,-.47,land.y(xx,zz))
     const gap=norm((xx-boat.p.x)*vz-(zz-boat.p.z)*vx,axial*.51)
     const fade=k*shore*smooth(.711,1.064,gap)
     node.scale.setScalar(max(.00001,size*fade))
     l.excited=max(0,l.excited-dt)
     if(d<1.76&&boat.aboard&&boat.speed>.34&&t>l.cool&&t>last+.678&&k>.81){
       l.cool=t+11.09;last=t;l.excited=2.728
       world.sfx.play('candle',p)
     }
     l.light=fade*(.927+.053*sin(7.541*t+a)+.08*cos(4.871*t+a)+l.excited*.193)
     field.add(p,l.light)
   }
   field.map.needsUpdate=true
 })
 world.specialFX.push(({luminous,ground})=>{
   if(power()<.001)return
   const t=weather.time
   for(const {node,a,excited,light} of lamps){
     const {x,y,z}=node.position,s=node.scale.x
     const f=1+weather.u.overview.value*.53
     luminous.add(0,x,y+.347*s,z,2.612*s*f,2.52*s*f,1,.495,.076,light*.801)
     luminous.add(0,x,y+.634*s,z,.442*s,.653*s,1,.843,.472,light)
     const phase=(t*.269+a)%1,sz=.44+phase*1.168
     ground.add(9,x,.017,z,sz,sz,1,.788,.493,(1-phase)*light*.257)
     if(excited>0)for(let i=0;i<9;i++){
       const u=clamp(1-excited/2.728),b=a+u*3.73+i*2.4
       const d=.247+.774*u+.419*u*sin(i*7.248)
       const energy=Math.sin(u*PI)*light
       const at=x+d*sin(b),az=z+d*cos(b),h=y+.6*s+u*(1.47+.632*sin(i*2.169))
       luminous.add(11,at,h,az,.097,.143,1,.904,.356,energy)
       luminous.add(0,at,h,az,.48,.48,1,.704,.218,energy*.78)
     }
   }
 })
}
