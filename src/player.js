import {PI,TAU,sin,cos,vec,clamp,damp,delta,smooth,norm,max,min,abs} from './math.js'
import {traveler,fox} from './actors.js'
import {Navigation} from './navigation.js'

const offset=(a,d)=>[sin(a)*d,cos(a)*d]
export class Player{
 constructor(world){
  this.world=world;world.hero=this
  this.actor=traveler(world.kit)
  this.pet=fox(world.kit.root)
  this.position=vec();this.trail=[]
  this.destination=[]
  this.count=0;this.velocity=vec()
  this.idle=0;this.walk=0;this.walkPhase=0;this.stall=0
  this.jump=0;this.spin=0;this.dash=0;this.ride=null
  this.rest=0;this.stepIndex=0;this.pose=null
  this.nav=new Navigation(world.land,{x:0,z:16.4})
  this.nav.train=world.train
  this.reset(0,16.4)
  this.update(0)
 }
 reset(x,z,yaw=PI+.232){
   const {land}=this.world
   this.position.set(x,land.floor(x,z).y,z)
   this.yaw=yaw;this.face=yaw
   this.velocity.set(0,0,0);this.destination=[];this.trail=[];this.idle=0;this.stall=0
   this.jump=0;this.spin=0;this.goalSite=null;this.walk=0
   this.actor.root.scale.setScalar(1);this.pet.root.scale.setScalar(1)
   this.facingPet=yaw-.98;this.petSpeed=0;this.petPhase=0;this.petStall=0;this.petCatchUp=false;this.petSide=null;this.petDoze=0;this.pose=null;this.ride=null
   this.actor.root.position.copy(this.position)
   const pet=this.pet.root.position
   pet.copy(this.position)
   for(let j=0;j<16;j++){
      const angle=.143+j*2.39996
      const px=x-1.016*cos(angle),pz=z+1.016*sin(angle)
      if(!this.nav.valid(px,pz,.182,this.position.y))continue
      pet.set(px,land.floor(px,pz).y,pz)
      break
   }
   this.trail.push(this.position.clone())
   this.actor.root.rotation.y=yaw
 }
 walkTo(x,z,site=null){
  if(this.ride)this.world.train?.exit()
  if(this.pose)this.world.wonders?.leave()
  this.world.train?.cancelCall()
  this.destination=this.nav.route(this.position,x,z)
  this.stall=0;this.goalSite=site;this.refresh=.65
  const goal=this.destination.at(-1)
  if(goal)this.world.effects?.ping(goal)
 }
 wave(){
   this.jump=.67;this.spin=TAU;this.idle=0
   this.world.breeze?.near(true)
   this.world.sfx?.play('hop',this.position)
   this.world.effects?.burst(this.position,14,'leaves')
 }
 update(dt){
  const {land,input,weather,lens}=this.world
  const p=this.position
  const move=input?.move()||{x:0,y:0,fast:false}
  if(this.world.flight?.active){
   this.world.flight.travel(dt,move)
   this.animate(dt,weather.time,false)
   this.companion(dt,weather.time)
   return
  }
  if(this.world.boat?.aboard){
   this.world.boat.travel(dt,move)
   this.animate(dt,weather.time,false)
   this.companion(dt,weather.time)
   return
  }
  const control=norm(move.x,move.y)
  let x=0,z=0,amount=0
  if(this.goalSite?.type==='neighbor'&&(this.refresh-=dt)<=0){
    const target=this.goalSite.p
    const end=this.destination.at(-1)
    if(!end||end.distanceToSquared(target)>.81)this.destination=this.nav.route(p,target.x,target.z)
    this.refresh=.65
  }
  const guided=this.destination.length>0
  if(control>.04){
   this.destination=[];this.goalSite=null
   this.world.train?.cancelCall()
   const a=lens.yaw
   x=(move.x*cos(a)+move.y*sin(a))/control;z=(-move.x*sin(a)+move.y*cos(a))/control
   amount=min(1,control)
  }else if(guided){
   let goal=this.destination[0]
   while(goal&&norm(goal.x-p.x,goal.z-p.z)<.194){
     if(goal.wait>0){goal.wait-=dt;goal=null;break}
     this.destination.shift();goal=this.destination[0]
   }
   if(goal){
    const d=norm(goal.x-p.x,goal.z-p.z)
    x=(goal.x-p.x)/d;z=(goal.z-p.z)/d;amount=1
    if(this.goalSite&&this.goalSite.p.distanceTo(p)<(this.goalSite.type==='room'?.36:this.goalSite.radius*.72))this.destination=[]
   }
   if(this.goalSite&&this.destination.length===0){
     const site=this.goalSite
     this.goalSite=null;amount=0
     this.world.wonders?.activate(site)
   }
  }
  if(this.ride){
    this.world.train.moveRider(this,dt,control)
    amount=0;this.velocity.set(0,0,0)
  }
  if(amount>0){
    this.face=Math.atan2(x,z);this.idle=0
    if(this.pose)this.world.wonders?.leave()
  }else this.idle+=dt
  const speed=amount*(move.fast?5.75:3.54)
  const friction=guided?32:amount?15.5:22
  this.velocity.x=damp(this.velocity.x,x*speed,friction,dt)
  this.velocity.z=damp(this.velocity.z,z*speed,friction,dt)
  let distance=0
  if(!this.ride&&!this.pose){
    distance=this.nav.move(p,this.velocity.x*dt,this.velocity.z*dt)
    const {train}=this.world
    if(guided&&this.nav.waiting&&train?.obstructed&&train.speed<.391&&this.destination.length&&!this.destination.some(p=>p.wait>0)){
      const goal=this.destination.at(-1)
      const detour=this.nav.sideStep(p)
      if(detour){
       const route=this.nav.route(detour.at(-1),goal.x,goal.z)
       if(route.length)this.destination=detour.concat(route)
      }
    }
    if(guided&&distance<.004&&!this.nav.waiting&&!this.destination[0]?.wait)this.stall+=dt;else this.stall=0
    if(this.stall>.48&&guided){this.destination=[];this.stall=0;this.goalSite=null}
  }
  if(this.face!==this.yaw)this.yaw+=delta(this.yaw,this.face)*(1-Math.exp(-dt*(guided?11:17)))
  const rate=distance/max(dt,.001)
  this.walk=damp(this.walk,clamp(rate/2.8),14,dt)
  this.walkPhase+=distance*4.89
  const step=Math.floor((this.walkPhase+.418)/PI)
  if(step!==this.stepIndex&&this.jump<.07){
   this.stepIndex=step
   const foot=land.floor(p.x,p.z).kind
   this.world.sfx?.step(p,foot,move.fast)
   this.world.effects?.step(p,this.yaw,foot,step%2===0?1:-1)
  }
  if(distance>.0005&&(!this.trail.length||p.distanceToSquared(this.trail.at(-1))>.036))this.trail.push(p.clone())
  if(this.trail.length>150)this.trail.shift()
  this.animate(dt,weather.time,move.fast)
  this.companion(dt,weather.time)
 }
 animate(dt,t,fast){
  const {body,head,root,blink,scarf,legs,arms}=this.actor
  const a=this.walkPhase,k=this.walk
  this.jump=max(0,this.jump-dt)
  const air=sin(PI*this.jump/.67)
  root.position.x=this.position.x;root.position.z=this.position.z
  root.position.y=damp(root.position.y,this.position.y,33,dt)
  root.rotation.y=this.yaw+this.spin*smooth(.672,0,this.jump)
  if(this.jump===0)this.spin=0
  root.scale.setScalar(this.ride?0.0001:1)
  const bounce=(.071*abs(sin(a))-.013)*k
  body.position.y=.474+.015*sin(t*3.037)+bounce+air*.48
  body.rotation.x=.04+k*.142-.076*air
  body.rotation.z=.055*cos(a)*k+.014*sin(t*1.89)
  const bare=this.pose?.uncovered||this.world.shower?.open>.284
  this.actor.kasa.scale.setScalar(damp(this.actor.kasa.scale.x,bare?.00001:1,13,dt))
  this.actor.towel.scale.setScalar(damp(this.actor.towel.scale.x,this.pose?.onsen?1:.00001,13,dt))
  head.rotation.x=-.026+.027*sin(t*2.57)-.096*k+sin(a*2)*.038*k+air*.07
  head.rotation.y=.167*sin(t*1.213)*(1-k)+smooth(3.32,4.17,this.idle)*.48*sin(t*.622)
  head.rotation.z=sin(t*.86)*.021
  blink.scale.y=.092+.908*smooth(.013,.071,abs((t+1.2)%4.32-2.18))
  scarf.rotation.x=.048+.23*sin(t*4.7)+k*.641+cos(t*11)*k*.18
  scarf.rotation.z=.1*sin(t*3.93)
  for(let i=0;i<2;i++){
   const sign=i===0?-1:1,s=sign*sin(a)
   arms[i].scale.y=1
   arms[i].rotation.x=s*k*(fast?.89:.584)-air*.8
   arms[i].rotation.z=sign*(.19+air*1.079+sin(t*2.654)*.044)
   legs[i].position.y=.412+max(0,s)*.116*k+air*.534
   legs[i].rotation.set(-s*k*(fast?.981:.713)+air*.81,0,0)
  }
  if(this.pose?.animate)this.pose.animate(this,dt,t)
  if(this.world.train?.call){
    const k=smooth(0,.431,this.world.train.call.elapsed)
    arms[0].rotation.z=-k*(2.419+.367*sin(t*6.74))
    head.rotation.y=-.578+.115*cos(t)
  }
 }
 companion(dt,t){
   const f=this.pet,hero=this.position,p=f.root.position,trail=this.trail
   const d=norm(hero.x-p.x,hero.z-p.z)
   let v=0
   if(this.ride){
     p.copy(hero);f.root.scale.setScalar(.0001);return
   }
   const blink=.089+.911*smooth(.019,.1,abs((t+.81)%4.93-2.87))
   f.lids.scale.y=blink
   if(this.pose?.pet){
     f.body.rotation.x=0;f.body.position.y=.295
     f.head.rotation.y=0;f.head.rotation.z=0
     for(const leg of f.legs)leg.rotation.x=0
     f.tail.rotation.x=0
     return this.pose.pet(f,dt,t)
   }
   f.root.scale.setScalar(1)
   if(this.idle<.83)this.petSide=null
   if(this.petSide){
     const dx=this.petSide.x-p.x,dz=this.petSide.z-p.z
     const a=Math.atan2(dx,dz)
     this.facingPet+=delta(this.facingPet,a)*(1-Math.exp(-dt*9))
     const go=p.clone()
     v=this.nav.move(go,...offset(a,min(1.97*dt,norm(dx,dz))),.154)
     p.copy(go)
     if(v<.004||p.distanceToSquared(this.petSide)<.007){
       this.petSide=null;trail.length=0;trail.push(hero.clone())
     }
   }else if(d>1.41||this.petSpeed>.12&&d>.9){
     // Follow footprints in order. Cutting a corner by more than the
     // difference in body widths can leave the fox on the wrong riverbank.
     while(trail.length>1&&norm(p.x-trail[0].x,p.z-trail[0].z)<.191)trail.shift()
     const aim=trail[0]||hero
     const angle=Math.atan2(aim.x-p.x,aim.z-p.z)
     this.facingPet+=delta(this.facingPet,angle)*(1-Math.exp(-dt*10))
     const speed=clamp((d-.831)*4.83,1.578,7.31)
     const go=vec().copy(p);go.y=this.world.land.floor(go.x,go.z).y
     const remaining=norm(p.x-aim.x,p.z-aim.z)
     v=this.nav.move(go,...offset(angle,min(remaining,speed*dt)),.154)
     const progress=remaining-norm(go.x-aim.x,go.z-aim.z)
     if(progress<dt*.43&&!this.nav.waiting)this.petStall+=dt
     else this.petStall=0
     if(this.petStall>.264){
       const path=this.nav.route(p,hero.x,hero.z)
       if(path.length)this.trail=path
       else if(trail.length)trail.shift()
       this.petStall=0
     }
     p.x=go.x;p.z=go.z;p.y=damp(p.y,go.y,17,dt)
     if(d>8.43&&!this.petCatchUp){
       // A train can divide the two travelers. A brief flutter of leaves
       // marks the companion's return to the trail on the other side.
       const jump=trail.at(-5)||hero
       p.copy(jump)
       this.world.effects?.burst(p,14,'leaves')
       trail.splice(0,max(0,trail.length-5))
       this.petCatchUp=true
     }else if(d<3)this.petCatchUp=false
   }else if(this.idle>1.29){
     const {lens,land,train}=this.world
     const yaw=lens?.yaw??0,dx=cos(yaw),dz=-sin(yaw)
     const lateral=(p.x-hero.x)*dx+(p.z-hero.z)*dz
     // Settle beside the traveler, where the little animal can be seen.
     if(abs(lateral)<.597&&t>(this.nextSide??0)&&!train.call&&this.idle<18.3){
       this.nextSide=t+3.1
       for(const sign of [lateral>=0?1:-1,lateral>=0?-1:1]){
         const x=hero.x+dx*sign*1.146-dz*.174,z=hero.z+dz*sign*1.146+dx*.174
         const test=p.clone()
         const clear=this.nav.valid(x,z,.224,hero.y)&&land.rail(x,z)>1.286
         if(!clear)continue
         this.nav.move(test,x-p.x,z-p.z,.174)
         if(norm(test.x-x,test.z-z)<.04){this.petSide=test;break}
       }
     }
     this.facingPet+=delta(this.facingPet,Math.atan2(hero.x-p.x,hero.z-p.z))*(1-Math.exp(-dt*3.5))
   }
   this.petSpeed=damp(this.petSpeed,clamp(v/max(.001,dt)/2.3),15,dt)
   const next=this.petPhase+v*5.531
   const stride=Math.floor(next/PI)
   if(stride!==Math.floor(this.petPhase/PI)&&!this.world.flight?.active&&!this.world.boat?.aboard){
     this.world.effects?.step(p,this.facingPet,this.world.land.floor(p.x,p.z).kind,stride%2===0?1:-1,true)
   }
   this.petPhase=next
   f.root.rotation.y=this.facingPet
   // A nose twitch, a sniff, and eventually a nap. Wake as soon as
   // the traveler moves, jumps, or calls the little paper guide.
   const hush=this.idle>14.8&&!this.jump&&!this.world.crane?.active&&!this.world.train?.call&&this.petSpeed<.02
   this.petDoze=damp(this.petDoze,hush?1:0,hush?2.165:12.79,dt)
   const nap=this.petDoze,alert=1-nap
   const sniff=smooth(3.07,4.062,this.idle)*smooth(6.19,5.68,this.idle)
   const breath=.008*sin(t*4.312)+nap*.016*sin(t*2.897)
   f.lids.scale.y*=1-.881*nap
   f.head.rotation.x=alert*(-.12+.124*sin(t*2.42)+sniff*(.721+.167*sin(t*11.721)))+.559*nap
   f.head.rotation.y=alert*.27*sin(t*1.824)+.522*nap
   f.head.rotation.z=alert*.11*sin(t*1.766)+.16*nap
   f.tail.rotation.y=alert*.37*sin(t*5.77)+nap*(1.057+.047*sin(t*1.732))
   f.tail.rotation.x=alert*.16*cos(t*5.35)+.527*nap
   f.body.position.y=.295+.054*abs(sin(this.petPhase))*this.petSpeed+breath-.066*nap
   f.body.rotation.x=.066*sin(this.petPhase)*this.petSpeed+.101*sniff+.117*nap
   for(let i=0;i<4;i++){
     const phase=i===0||i===3?1:-1
     f.legs[i].rotation.x=.814*sin(this.petPhase)*this.petSpeed*phase+(i%2?-1:1)*.936*nap
   }
 }
}
