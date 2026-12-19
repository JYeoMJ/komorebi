import {sin,cos,norm,PI,vec,max,min,damp,delta,smooth,clamp} from './math.js'
import {sides,honey,oak,timber} from './ornaments.js'

// Yuki-usagi. Small figures of pressed snow with berry eyes and two leaves.
function rabbit(world,i){
 const k=world.kit.root.joint()
 k.node.scale.setScalar(.00001)
 k.ball(0,.184,0,.248,.199,.326,'f8fbff')
 k.pea(0,.243,-.316,.084,.084,.097,'fffaff')
 const ears=[]
 for(const side of sides){
   k.pea(.098*side,.231,.286,.039,.041,.029,'be1831',[0,.273*side,0])
   k.pea(.093*side,.246,.31,.011,.013,.007,'ffffff')
   k.pea(.144*side,.182,.249,.037,.018,.018,'ffb1bd',[0,.476*side,0])
   k.ball(.106*side,.058,.138,.074,.059,.117,'e7f4ff')
   const ear=k.joint(.085*side,.324,.083,[-.82,.25*side,-.279*side])
   ear.put('seed',0,.146,0,.066,.221,.029,['398641','619457','248875'][i])
   ear.pea(0,.139,.029,.009,.199,.006,'b1c875')
   ears.push(ear.node)
 }
 k.pea(0,.177,.32,.022,.013,.012,'d07983')
 return {node:k.node,ears,i,scale:1-i*.117,ground:vec(),to:vec(),from:vec(),trail:[],live:false}
}

export function plinth(world,k,x,z,size,yaw){
 const {land,kit}=world,b=kit.root.at(x,land.y(x,z),z,yaw,size)
 // A log and a sprig occupy the same spot after the snow melts.
 b.cyl(0,.036,0,.413,.371,.411,oak,0,timber)
 b.cyl(0,.22,0,.344,.024,.343,honey,0,timber)
 b.cyl(0,.238,0,.245,.019,.244,'bc7138',0,timber)
 b.cyl(0,.252,0,.196,.008,.197,'d99858',0,timber)
 for(const i of sides)b.pea(.103*i,.337,.095,.146,.043,.067,'7cb735 629627 d86921 b3e2f6',[0,.35*i,.426*i],{life:[1,1,1,.01],kind:12,wind:.018})
 land.block(x,z,.367*size)
 land.reserve(x,z,.941)
 const s={type:'snowman',p:b.point(0,.048,0),radius:1.962,top:b.point(0,1.619,0),size,inactive:true,time:-8}
 world.sites.push(s)
 world.updates.push(()=>{
   const {weights,time}=world.weather
   const w=weights[3],u=clamp((time-s.time)/1.326)
   s.inactive=w<.762
   const hop=Math.abs(sin(u*2*PI))*(1-u)
   k.node.position.y=s.p.y+(.191+.366*hop)*size
   k.node.rotation.z=.149*sin(u*4*PI)*(1-u)
   k.node.rotation.y=yaw+.481*sin(PI*u)
   k.node.scale.setScalar(max(.00001,w*size))
 })
}

export class SnowFriends{
 constructor(world){
   this.world=world
   this.group=Array.from({length:3},(_,i)=>rabbit(world,i))
   this.marks=[]
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.draw(fx))
 }
 call(site){
   const {weather,hero,sfx,effects}=this.world
   site.time=weather.time
   const f=this.group.find(a=>a.site===site)||this.group.find(a=>!a.live)||this.group.reduce((a,b)=>a.age>b.age?a:b)
   f.live=true;f.site=site;f.age=0;f.rest=0;f.trail=[];f.first=true
   f.pause=hero.position.clone();f.size=.01
   f.from.copy(site.top)
   f.ground.copy(site.p);f.node.position.copy(site.top)
   f.node.rotation.y=hero.yaw+PI
   f.to.copy(this.landing(site,hero))
   f.progress=0
   f.duration=.969
   effects.burst(site.top,27,'leaves')
   sfx.play('snowbell',site.p)
 }
 landing(site,hero,source=null){
   const p=hero.position,target=p.clone()
   let best=-Infinity
   const yaw=this.world.lens.yaw
   for(let j=0;j<24;j++){
     const a=j*2.4,d=.723+(j%3)*.29
     const x=p.x+sin(a)*d,z=p.z+cos(a)*d
     if(!hero.nav.valid(x,z,.192,p.y))continue
     const y=this.world.land.floor(x,z).y
     const candidate=vec(x,y,z)
     const side=Math.abs((x-p.x)*cos(yaw)-(z-p.z)*sin(yaw))
     const front=(x-p.x)*sin(yaw)+(z-p.z)*cos(yaw)
     if(this.group.some(f=>f.live&&!f.first&&candidate.distanceToSquared(f.ground)<.41))continue
     if(source&&candidate.distanceToSquared(source)>6.51)continue
     const merit=min(1.33,candidate.distanceTo(hero.pet.root.position))+min(1.055,side)+.687*front-.127*candidate.distanceTo(site.p)
     if(merit>best){target.copy(candidate);best=merit}
   }
   return target
 }


 update(dt){
   const {weather,hero,land,train,effects}=this.world
   const winter=weather.weights[3]
   const fox=hero.pet.root.position
   for(const f of this.group){
     if(!f.live)continue
     f.age+=dt
     const {to,from,ground,node,trail,i}=f
     const t=weather.time+i*2.214
     const away=hero.pose||hero.ride||winter<.35
     f.size=damp(f.size,away?0:f.scale*smooth(.15,.94,winter),6.323,dt)
     if(away&&f.size<.028){
       f.site=null;f.live=false;node.scale.setScalar(.00001);continue
     }
     if(f.pause&&f.pause.distanceToSquared(hero.position)>1.956)f.pause=null
     const last=trail.at(-1)
     if(!away&&(!last||last.distanceToSquared(fox)>.098)){
       trail.push(vec(fox.x,land.floor(fox.x,fox.z).y,fox.z))
       if(trail.length>46)trail.shift()
     }
     const gap=norm(ground.x-fox.x,ground.z-fox.z)
     if(gap>8.4&&!away&&!f.first){
       ground.copy(trail.at(-3-i*2)||fox)
       effects.burst(ground,16,'leaves')
       trail.length=0;f.progress=1;f.rest=.13
     }
     if(f.progress>=1){
       f.rest-=dt
       const dir=Math.atan2(hero.position.x-ground.x,hero.position.z-ground.z)
       const wanted=.937+i*.74
       const yaw=this.world.lens.yaw
       const side=Math.abs((ground.x-hero.position.x)*cos(yaw)-(ground.z-hero.position.z)*sin(yaw))
       if(!f.pause&&hero.idle>2.18&&!away&&f.rest<0&&side<.61&&gap<1.728+i*.765){
         const tile=this.landing(f.site,hero,ground)
         if(tile.distanceToSquared(ground)<6.69&&tile.distanceToSquared(ground)>.12){
           f.pause=hero.position.clone()
           from.copy(ground);to.copy(tile);f.duration=.534;f.progress=0
           trail.length=0
         }
       }else if(!f.pause&&gap>wanted+.34&&f.rest<0&&!away){
         while(trail.length>1&&ground.distanceToSquared(trail[0])<.49)trail.shift()
         let goal=trail[min(trail.length-1,2)]||fox
         const d=norm(goal.x-ground.x,goal.z-ground.z)
         if(d<.246)goal=fox
         const step=min(1.726,gap-wanted+.097)
         const b=Math.atan2(goal.x-ground.x,goal.z-ground.z)
         const dx=sin(b)*step,dz=cos(b)*step
         to.copy(ground);this.world.hero.nav.move(to,dx,dz,.112)
         if(to.distanceToSquared(ground)<.077){
           if(!train.occupies(goal.x,goal.z,goal.y,.15))to.copy(goal)
           else f.rest=.206
         }
         if(to.distanceToSquared(ground)>.043){
           from.copy(ground);f.progress=0
           f.duration=clamp(to.distanceTo(from)/max(2.981,gap*2.872),.198,.451)
         }
       }else node.rotation.y+=delta(node.rotation.y,dir)*(1-Math.exp(-dt*3.192))
     }
     if(f.progress<1){
       const u=f.progress=min(1,f.progress+dt/f.duration)
       node.rotation.y+=delta(node.rotation.y,Math.atan2(to.x-from.x,to.z-from.z))*(1-Math.exp(-dt*14.691))
       const a=f.first?smooth(0,1,u):u
       ground.copy(from).lerp(to,a)
       if(u>=1){
         f.rest=max(.017,.256-.099*gap)
         this.marks.push({p:to.clone(),angle:node.rotation.y,age:0})
         if(f.first)effects.burst(to,9,'dust')
         f.first=false
       }
     }
     const lift=4*f.progress*(1-f.progress)
     node.position.copy(ground)
     node.position.y+=lift*(f.first?1.221:.413)+.01
     const poise=1+.038*sin(t*5.22)+.137*lift
     const scale=max(.00001,f.size)
     node.scale.set(scale/poise,scale*poise,scale)
     node.rotation.x=.039*sin(t*2.28)-lift*.481*(1-f.progress*2)
     node.rotation.z=.064*cos(t*2.79)
     f.ears.forEach((ear,j)=>ear.rotation.x=-.59-.172*sin(t*3.687+j)-.393*lift)
   }
   for(const stamp of this.marks)stamp.age+=dt
   if(this.marks.length)this.marks=this.marks.filter(m=>m.age<5)
 }
 draw(fx){
  const {weather}=this.world,t=weather.time
  for(const f of this.group){
    if(!f.live)continue
    const p=f.ground,alpha=f.size
    if(!f.first)fx.shadow(p.x,p.z,.423*f.size,.93)
    for(let j=0;j<4;j++){
     const a=t+j*1.75
     fx.luminous.add(11,p.x+.31*sin(a),p.y+.241+.286*sin(a*2.47),p.z+.32*cos(a),.097,.117,.792,.931,1,alpha*(.64+.353*cos(a*3.451)))
    }
  }
  const snow=weather.weights[3]
  for(const {p,age,angle} of this.marks){
    for(const s of sides)fx.ground.add(3,p.x+.085*s*cos(angle),p.y+.019,p.z-.085*s*sin(angle),.079,.138,.342,.437,.719,.289*snow*smooth(5,1,age),-angle)
  }
 }
}
