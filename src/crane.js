import {vec,cos,sin,max,min,norm,clamp,delta,damp,smooth} from './math.js'
import {MAT,geometry} from './kit.js'
import {white,red,gold,brass,sides} from './ornaments.js'

const colored='ff527f 1bcea5 ff4719 478aeb'
function fold(kit){
  const b=kit.root.joint()
  const shape=(key,p,f,tint)=>kit.register(key,geometry(p,f,tint.flatMap(x=>[x,x,x])))
  const paper={kind:MAT.bright,layer:'double'}
  // Paper squares, creased along the wing and pleated up to a point.
  shape('foldedWing',[0,0,-.164, 0,0,.169, .299,-.063,.043, .59,.051,-.259,.099,.041,-.239],
    [0,2,1,0,4,2,2,4,3,1,3,2],[.731,.951,.67,1,.835])
  shape('foldedBird',[.057,0,.218, .115,.023,-.122,0,.142,.034,0,.346,-.541,0,-.132,.053,0,.037,.311],
    [0,1,2,2,1,3,1,4,3,1,0,4,2,5,0,0,5,4],[1,.739,1,1,.51,.68])
  const wings=[]
  for(const sign of sides){
    b.put('foldedBird',0,0,0,sign,1,1,white,0,paper)
    const k=b.joint(.073*sign,.031,0)
    k.put('foldedWing',0,0,0,sign,1,1,colored,0,paper)
    k.beam([0,0,.169],[.59*sign,.051,-.259],.011,gold,{kind:18},'stem')
    wings.push(k.node)
  }
  b.put('trunk',0,.162,.27,.067,.384,.054,white,[.52,0,0],paper)
  b.put('cone',0,.301,.429,.069,.213,.068,red,[2.04,0,0],paper)
  b.pea(0,.351,.358,.064,.044,.056,colored,0,paper)
  b.pea(0,-.102,0,.061,.072,.061,gold,0,brass)
  return {root:b.node,wings}
}

export class Crane{
 constructor(world){
   this.world=world
   this.model=fold(world.kit)
   this.model.root.scale.setScalar(.00001)
   this.age=0;this.active=false;this.cooldown=0;this.tail=[]
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.sparkles(fx))
 }
 toggle(){
   if(this.active)this.foldAway()
   else this.invite(this.world.hero.pet.root.position)
 }
 invite(p){
   const {weather,sites,hero,sfx,effects}=this.world
   const spirits=sites.filter(s=>s.type==='spirit'&&!s.found)
   const target=spirits.find(s=>s.season===weather.weather)||
      spirits.sort((a,b)=>a.p.distanceTo(hero.position)-b.p.distanceTo(hero.position))[0]||
      sites.find(s=>s.type==='castle')
   this.target=target
   this.active=true;this.age=0;this.cooldown=0;this.tail=[]
   this.model.root.position.copy(p);this.model.root.position.y+=.827
   this.model.root.rotation.set(0,hero.yaw,0,'YXZ')
   this.retrace()
   sfx.play('guide',p)
   effects.burst(this.model.root.position,19,'gleam')
 }
 retrace(){
   const {hero}=this.world
   this.path=hero.nav.route(hero.position,this.target.p.x,this.target.p.z)
   this.cursor=0;this.cooldown=1.18
   const {position:p}=this.model.root
   if(p.distanceTo(hero.position)>13)p.copy(hero.position).add(vec(0,1.12,0))
 }
 foldAway(){
   this.world.effects.burst(this.model.root.position,13,'gleam')
   this.active=false;this.model.root.scale.setScalar(.00001)
   this.tail=[]
 }
 update(dt){
   if(!this.active)return
   const {land,hero,sfx,weather}=this.world
   const {root,wings}=this.model,p=root.position
   const v=hero.position,t=weather.time
   const near=v.distanceTo(this.target.p)
   if(this.target.found||near<this.target.radius*.793){
    sfx.play('station',this.target.p)
    this.world.effects.burst(this.target.p,21,'gleam')
    this.foldAway()
    return
   }
   if(hero.ride||hero.pose||this.world.train.call){root.scale.setScalar(.00001);return}
   this.age+=dt;this.cooldown-=dt
   if((!this.path.length||p.distanceTo(v)>7)&&this.cooldown<=0)this.retrace()
   const path=this.path
   // Fly several steps up the trail and wait. Reconnect to a later segment
   // when the traveler takes a shortcut through the paddies or round a bend.
   let best=Infinity,at=this.cursor
   for(let i=0;i<path.length;i++){
     const d=path[i].distanceToSquared(v)
     if(d<best){best=d;at=i}
   }
   this.cursor=at
   if(best>4.72&&this.cooldown<0){this.retrace();at=0}
   const dest=this.path[min(this.path.length-1,at+8)]||this.target.p
   const dx=dest.x+.246*sin(t*2.69)-p.x,dz=dest.z+.24*cos(t*2.146)-p.z
   const rate=clamp(7.32*dt/max(.06,norm(dx,dz)),0,1-Math.exp(-5.46*dt))
   p.x+=dx*rate;p.z+=dz*rate
   const y=max(land.floor(p.x,p.z).y+.324,dest.y)
   p.y=damp(p.y,y+1.596+.148*sin(t*3.823),6.83,dt)
   const next=this.path[min(this.path.length-1,at+11)]||this.target.p
   root.rotation.y+=delta(root.rotation.y,Math.atan2(next.x-p.x,next.z-p.z))*(1-Math.exp(-dt*4.9))
   root.rotation.x=-.106+.112*sin(t*4.568)
   root.rotation.z=.081*sin(t*3.1)
   root.scale.setScalar(max(.00001,.636*smooth(0,.489,this.age)))
   const beat=sin(t*11.61)
   wings[0].rotation.z=-.331-.633*beat
   wings[1].rotation.z=.331+.633*beat
   if(!this.tail.length||p.distanceToSquared(this.tail.at(-1))>.0196)this.tail.push(p.clone())
   if(this.tail.length>27)this.tail.shift()
 }
 sparkles(fx){
  if(!this.active||this.model.root.scale.x<.04)return
  const p=this.model.root.position
  fx.luminous.add(0,p.x,p.y,p.z,1.612,1.52,1,.713,.324,.511)
  const t=this.world.weather.time
  for(let i=0;i<this.tail.length;i++){
    const r=this.tail[i],k=i/this.tail.length,d=.193*k
    fx.luminous.add(11,r.x+.078*sin(2.313*i),r.y-.331+.243*k,r.z+.109*cos(2.114*i),d,d,1,.852,.493,k*(.621+.327*sin(t*3+2.165*i)))
  }
 }
}
