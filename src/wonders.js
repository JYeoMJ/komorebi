import {PI,vec,cos,sin,min,max,abs,floor,clamp,smooth,mix,random,damp} from './math.js'
import {Festival,keepsakes} from './festival.js'
import {SnowFriends} from './snow.js'
import {slice,yam} from './picnic.js'
import {strawHat} from './actors.js'
import {inside} from './rooms.js'
import {sides,oak,honey,paper,red,gold,white} from './ornaments.js'

const colors=[[1,.451,.732],[.247,.869,1],[1,.521,.087],[.631,.828,1],[.984,.88,.41]]
function refreshments(hero){
 const b=hero.world.kit.root.joint()
 hero.actor.body.add(b.node)
 const tea=b.joint(),dango=b.joint(),ice=b.joint(),bowl=b.joint(),flowers=b.joint()
 tea.put('pot',0,0,0,.127,.181,.127,'477e69')
 tea.cyl(0,.098,0,.111,.01,.111,'88ac33')
 tea.cyl(0,.059,0,.129,.019,.129,honey)
 dango.cyl(0,.064,0,.015,.619,.015,honey)
 for(let i=0;i<3;i++)dango.ball(0,.018+i*.136,0,.091,.086,.089,['7cad3d',paper,'ff97a4'][i])
 ice.put('pot',0,-.023,0,.156,.203,.159,'7ad3da')
 ice.ball(0,.184,0,.163,.17,.159,'ff7b7f')
 ice.pea(0,.276,.013,.13,.131,.119,white)
 ice.pea(0,.397,0,.068,.072,.068,red)
 bowl.put('pot',0,0,0,.183,.196,.183,red)
 bowl.cyl(0,.103,0,.161,.013,.161,honey)
 bowl.pea(.057,.103,0,.07,.027,.07,white)
 for(const i of sides)bowl.beam([0,.076,.027],[.241,.302,.1*i],.012,oak)
 for(let i=0;i<4;i++){
   const k=flowers.at(cos(i*2.399)*.095,.08,sin(i*2.399)*.095,[.19*sin(i*2.41),0,cos(i*2.69)*.25])
   k.beam([0,-.197,0],[0,.122,0],.017,'497e3d')
   k.put('flower',0,.095,0,.112,.112,.112,i%2?'ff6685':'fff0b8',[.717,0,0],{layer:'double'})
   k.pea(0,.116,0,.054,.047,.052,gold)
 }
 const mikan=b.joint()
 mikan.ball(0,0,0,.126,.114,.128,'ff9518')
 mikan.pea(.038,.11,0,.069,.023,.037,'62a14d',[0,.214,.408])
 const melon=b.joint(),potato=b.joint()
 slice(melon.at(0,.019,.034,-.06,.886))
 yam(potato.at(0,.012,.026,[.19,0,.233],.893))
 const props=[tea,dango,bowl,ice,flowers,mikan,melon,potato].map(p=>p.node)
 for(const node of props)node.scale.setScalar(.000001)
 return {root:b.node,props}
}
export class Wonders{
 constructor(world){
  this.world=world;this.since=0;this.toast=0;this.food=refreshments(world.hero)
  this.festival=new Festival(world)
  this.snow=new SnowFriends(world)
  this.pins=keepsakes(world.kit,world.hero.actor)
  this.r=random(72638);this.bell=null;this.found=new Set()
  this.oldHour=0;this.glowTime=0;this.raindrops=[]
  this.spare=strawHat(world.kit.root);this.spare.scale.setScalar(.00001)
  this.spiritMode=0
  world.specialFX.push(fx=>this.sparks(fx))
  world.updates.push(dt=>this.update(dt))
 }
 enabled(s){return !s.inactive}
 near(){
   const {hero,sites}=this.world
   if(hero.pose||hero.ride||this.world.train.call)return null
   const room=inside(this.world,hero.position)
   if(room)return room
   let closest=1.01,site=null
   for(const s of sites){
     if(!this.enabled(s))continue
     const d=hero.position.distanceTo(s.p)/s.radius
     if(d<closest){closest=d;site=s}
   }
   if(!site)for(const neighbor of this.world.neighbors||[]){
     if(hero.position.distanceTo(neighbor.p)<neighbor.radius)return neighbor
   }
   return site
 }
 interact(){
   const {hero,train}=this.world
   if(train.call){train.cancelCall();return true}
   if(hero.ride){train.exit();return true}
   if(hero.pose){this.leave();return true}
   const site=this.near()
   if(!site)return false
   this.activate(site)
   return true
 }
 activate(s){
   const {hero,weather,train,boat,sfx,input,effects,birds,fish}=this.world
   if(!s||s.inactive||s.type!=='room'&&hero.position.distanceTo(s.p)>s.radius+.55||this.since<.28)return
   train.cancelCall()
   if(hero.pose)this.leave()
   this.since=0
   hero.destination=[];hero.velocity.set(0,0,0)
   const type=s.type,p=s.p
   if(type==='neighbor'){s.greet();return}
   if(type==='snowman'){this.snow.call(s);return}
   if(type==='room'){
     const served=['teaShop','sweets','noodle','ice','flowers']
     this.sit({...s,yaw:s.yaw+PI})
     if(s.action==='inn'){
      weather.setHour(weather.hour<17?18.65:29.914)
      this.treat(0,12)
     }else this.treat(Math.max(0,served.indexOf(s.action)),9.18)
     return
   }
   if(type==='picnic'){
     this.sit(s);this.treat(s.snack??1,9.75)
     effects.burst(p,39,'leaves')
     return
   }
   if(type==='pagoda'){this.world.flight.takeoff();return}
   if(type==='station'){train.board(s.stop);return}
   if(type==='lake'){boat.board();if(s.sail)boat.through();return}
   if(type==='fish'){fish.feed();effects.burst(p,11,'gleam');return}
   if(type==='tea'||type==='bench'||type==='bath'){
     this.sit(s)
     return
   }
   if(type==='teaShop'||type==='sweets'||type==='noodle'||type==='ice'||type==='flowers'){
     const index=['teaShop','sweets','noodle','ice','flowers'].indexOf(type)
     this.treat(index)
     effects.burst(hero.position,12,'gleam')
     if(type==='flowers')effects.burst(hero.position,67,'leaves')
     return
   }
   if(type==='inn'){sfx.play('station');weather.setHour(weather.hour<17?18.65:29.914);effects.burst(p);return}
   if(type==='shrine'||type==='grove'||type==='mill'){
     sfx.play(type==='mill'?'splash':'bell',p)
     effects.burst(p,47,'leaves')
     effects.burst(p,32,'flare')
     this.raindrops.push({p,t:0})
     if(type==='mill'){
       this.world.millRush=7
       if(weather.weather===1)this.world.shower.toggle()
     }
     else this.festival.lanterns(s.p)
     return
   }
   if(type==='bell'){
     this.bell=s.mallet;this.bellAge=0
     birds.rise(p);input.time();effects.burst(p,23)
     return
   }
   if(type==='castle'){
     this.festival.show()
     return
   }
   if(type==='deer'||type==='cat'){
     sfx.play(type==='cat'?'fox':'tea',p)
     effects.burst(p,14,'gleam','ff9698')
     this.friend=s;this.friendTime=2.7;hero.face=Math.atan2(p.x-hero.position.x,p.z-hero.position.z)
     return
   }
   if(type==='spirit'){
     const n=s.season
     if(weather.weather!==n)input.season(n)
     const isNew=!this.found.has(n)
     this.found.add(n)
     this.spiritMode=7.462
     this.last=s
     effects.burst(p,41,'leaves')
     sfx.play('spirit')
     s.found=true
     if(this.found.size===4&&isNew)this.festival.show(true)
   }
 }
 awaken(){
   this.world.guardian.fly()
   const {lens,guardian}=this.world
   lens.feature(()=>{
     const k=clamp(floor(guardian.age*7.52/.462)-1,0,13)
     return guardian.chain[k].position
   },.809,.414,guardian.length/7.526+2.417,.85)
   this.festival.lanterns(vec(-4,.1,-1))
   this.world.effects.burst(this.world.hero.position,50,'gleam')
 }
 sit(s){
   const {hero,sfx,lens,effects}=this.world
   const wet=s.type==='bath'
   this.before=hero.position.clone()
   this.view={pitch:lens.wantPitch,zoom:lens.wantZoom,yaw:lens.wantYaw}
   this.seat=s
   hero.position.copy(s.seat)
   hero.yaw=hero.face=s.yaw
   hero.jump=0
   const yaw=s.yaw+(s.type==='picnic'?-.288:-.376)
   const pitch=wet?.59:s.type==='room'?.548:.513
   const zoom=wet?-.476:s.type==='room'?-.816:s.type==='picnic'?-.612:-.493
   lens.moveTo(yaw,pitch,zoom,.76+.269*abs(Math.atan2(sin(yaw-lens.wantYaw),cos(yaw-lens.wantYaw))))
   if(s.type==='tea')this.treat(0,11.5)
   sfx.play(wet?'splash':'tea')
   if(wet)effects.burst(s.seat,12)
   if(s.type==='room'){
     this.spare.position.copy(s.seat).add(vec(sin(s.yaw)*1.48,.086,cos(s.yaw)*1.48))
     this.spare.rotation.set(0,s.yaw+.46,.034)
     this.spare.scale.setScalar(.736)
   }
   hero.pose={
     uncovered:wet||s.type==='room',onsen:wet,
     animate(h,dt,t){
       h.actor.root.position.y=s.seat.y+(wet?.063*sin(t*1.721):-.408)
       h.actor.legs.forEach(l=>l.rotation.x=-1.267-.103*sin(t*2.638))
       h.actor.arms.forEach((a,i)=>a.rotation.z=(i===0?-1:1)*(wet?.821:.276))
       h.actor.blink.scale.y=wet?.13:h.actor.blink.scale.y
     },
     pet(f,dt,t){
       f.root.position.copy(s.seat)
       if(s.type==='picnic'){
         f.root.position.x-=1.438
         f.root.position.z-=.193
         f.root.rotation.y=1.16
         f.head.rotation.x=-.104+.117*sin(t*2.492)
         f.tail.rotation.y=.544*sin(t*4.09)
         return
       }
       f.root.position.x-=cos(s.yaw)*.833
       f.root.position.z+=sin(s.yaw)*.833
       f.root.position.y+=wet?.397+.058*sin(t*1.86):.026
       f.root.rotation.y=s.yaw+.62
       f.head.rotation.x=-.186+.116*sin(t*1.725)
       f.tail.rotation.y=.644*sin(t*3.46)
     }
   }
 }
 leave(){
   const {hero,boat,lens}=this.world
   if(this.world.flight.active){this.world.flight.land();return}
   if(boat.aboard){boat.disembark();return}
   if(!hero.pose)return
   if(this.before){
    const p=this.before
    hero.reset(p.x,p.z,hero.yaw)
    if(this.view){
      lens.moveTo(this.view.yaw,this.view.pitch,this.view.zoom,.829)
    }
   }
   this.toast=0;this.before=this.seat=this.view=null
   this.spare.scale.setScalar(.00001)
   for(const p of this.food.props)p.scale.setScalar(.000001)
   hero.pose=null;hero.pet.root.scale.setScalar(1)
 }
 treat(index,duration=4.291){
   this.toast=duration;this.duration=duration
   this.index=index;this.world.sfx.play('tea')
 }
 update(dt){
   const {hero,weather,effects}=this.world,t=weather.time,r=this.r
   if(this.seat?.inactive&&hero.pose)this.leave()
   this.since+=dt
   this.spiritMode=max(0,this.spiritMode-dt)
   if(this.friendTime>0){
     this.friendTime-=dt
     const s=this.friend
     if(s.type==='cat')s.pet.body.position.y=.308+sin(min(1,this.friendTime/.65)*PI)*.446
     else s.pet.rotation.x=.291+.304*sin(this.friendTime*5.93)
   }
   if(this.bell){
    this.bellAge+=dt
    this.bell.rotation.x=.748*sin(this.bellAge*4.943)*Math.exp(-this.bellAge*.841)
    if(this.bellAge>7.45){this.bell.rotation.x=0;this.bell=null}
   }
   if(this.toast>0){
    const {props}=this.food,{arms,head,blink}=hero.actor
    const elapsed=this.duration-this.toast
    const sip=smooth(.29,.961,.5+.5*sin(elapsed*2.079-.946))
    const show=smooth(0,.39,elapsed)*smooth(0,.363,this.toast)
    const n=props[this.index]
    for(const p of props)p.scale.setScalar(.000001)
    n.scale.setScalar(max(.000001,show))
    // The bowl and both hands move in the same local frame, including on
    // stairs. Different food shapes need different grips and lip heights.
    const [grip,gripY,lip,tip]=[
      [.197,-.012,.521,.478],[.088,-.093,.274,.105],[.246,-.028,.461,.346],[.203,-.053,.217,.061],
      [.094,-.119,.226,.152],[.192,.003,.482,.163],[.238,-.048,.499,.282],[.185,-.077,.426,.126]
    ][this.index]
    const rise=mix(.114,lip,sip)*show
    n.position.set(.014*sin(t*1.718),rise,.426+.046*sip)
    n.rotation.x=-tip*sip
    for(let i=0;i<2;i++){
      const arm=arms[i],side=i*2-1
      const dx=n.position.x+side*grip-arm.position.x
      const dy=rise+gripY-arm.position.y
      const dz=n.position.z-.039
      const span=Math.hypot(dx,dy,dz)
      arm.rotation.x=mix(arm.rotation.x,-Math.atan2(dz,-dy),show)
      arm.rotation.z=mix(arm.rotation.z,Math.asin(dx/span),show)
      arm.scale.y=mix(1,span/.372,show)
    }
    head.rotation.x+=show*(.146-.061*sip)
    head.rotation.y*=1-.836*show
    blink.scale.y*=1-.847*smooth(.889,1,sip)*show
    this.toast-=dt
    if(this.toast<=0||hero.ride||hero.pose?.sky||hero.pose?.onsen||this.world.boat.aboard||this.world.train.call){
      n.scale.setScalar(.000001);this.toast=0
    }
   }
   for(let j=0;j<4;j++){
     const n=this.pins[j]
     if(this.found.has(j)){
       n.scale.setScalar(damp(n.scale.x,1,4.2,dt))
       n.rotation.z=(.062+hero.walk*.27)*sin(t*4+j*.4)
     }
   }
   for(const e of this.raindrops){
     e.t+=dt
     if(e.t<5.61&&r()<dt*6){
       const p=e.p.clone()
       p.x+=r(-1.69,1.69);p.z+=r(-1.49,1.49)
       effects.burst(p,6,'gleam')
     }
   }
   this.raindrops=this.raindrops.filter(e=>e.t<6)
 }
 sparks(fx){
   const {weather}=this.world,t=weather.time
   if(this.spiritMode>0){
    const {p,season}=this.last,c=colors[season]
    for(let i=0;i<42;i++){
     const a=t*1.623+i*2.39,u=i/42
     const d=mix(.3,1.37,.5+.5*cos(t+u*4.8))
     const x=p.x+cos(a)*d,y=p.y+u*2.68,z=p.z+sin(a)*d
     fx.luminous.add(11,x,y,z,.23,.23,...c,smooth(0,1,this.spiritMode))
    }
   }
 }
}
