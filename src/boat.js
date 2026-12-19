import {PI,TAU,vec,sin,cos,abs,norm,min,sq,mix,damp,clamp,delta,floor} from './math.js'
import {surface} from './kit.js'
import {sides,ink,cedar,dark,oak,honey,paper,vermilion,gold,timber,brass,lit,mark} from './ornaments.js'
import {Navigation} from './navigation.js'

class Lagoon extends Navigation{
 valid(x,z){
   if(x<-15.23||x>10.492||z>9.18||z<-9.361||x>6.786&&abs(z-.04)<1.418||x>-3.22&&x<.44&&z>7.31)return false
   if(this.land.y(x,z)>-.614)return false
   for(const i of sides)if(sq(x+3.95-2.294*i)+sq(z+.48-.284*i)<1.19)return false
   for(let i=0;i<6;i++)if(this.land.y(x+cos(i*TAU/6)*.91,z+sin(i*TAU/6)*.91)>.008)return false
   return true
 }
}

function canoe(world){
 const {kit}=world,b=kit.root.joint()
 const wood=b.style(timber)
 const w=v=>.731*(1-.938*v*v)
 const y=v=>.477+.332*Math.pow(abs(v),3)
 const length=1.731
 const shape=(u,v,s)=>[s*w(u)*(.66+v*.34),mix(-.134,y(u),v),u*length]
 kit.register('hull',surface(24,5,(u,v)=>shape(2*u-1,v,1)))
 kit.register('board',surface(16,1,(u,v)=>[(2*v-1)*w(2*u-1)*.871,.178,(2*u-1)*length]))
 wood.put('board',0,0,0,1,1,1,oak,0,{layer:'double'})
 const oars=[]
 for(const i of sides){
   const k=wood.at(0,0,0,i===1?0:PI)
   k.put('hull',0,0,0,1,1,1,cedar,0,{layer:'double'})
   for(let j=0;j<16;j++){
     const u=j/8-1
     k.beam(shape(u,1,1),shape(u+.125,1,1),.063,'e6aa5b')
     k.beam(shape(u,.68,1),shape(u+.125,.68,1),.025,'40252b')
     k.beam(shape(u,.43,1),shape(u+.125,.43,1),.034,'cc4e23')
   }
   b.pea(0,.562,1.707*i,.076,.318,.079,dark)
   b.cyl(0,.815,1.708*i,.065,.057,.067,gold,0,brass)
   const paddle=wood.joint(.68*i,.527,.031,[0,0,-i*.39])
   paddle.beam([-.437*i,0,0],[1.07*i,0,0],.042,oak)
   paddle.soft(1.263*i,0,0,.626,.072,.164,honey)
   paddle.box(1.34*i,.001,0,.076,.076,.17,'7d4531')
   oars.push(paddle.node)
 }
 for(const v of [-.983,-.211,.838])wood.soft(0,.354,v,w(v/length)*1.951,.093,.357,'cc8248')
 wood.soft(0,.413,-.299,.91,.109,.566,vermilion)
 wood.beam([.192,.317,1.293],[.192,1.545,1.293],.036,dark)
 wood.beam([.192,1.54,1.293],[-.284,1.633,1.293],.037,dark)
 const lamp=b.joint(-.145,1.576,1.293)
 lamp.put('ball',0,-.266,0,.136,.196,.136,'ff6528',0,lit)
 for(const i of sides)lamp.cyl(0,-.266+i*.177,0,.104,.047,.104,ink)
 lamp.cyl(0,-.05,0,.012,.077,.012,ink)
 mark(lamp,'月',0,-.26,.14,.147,.172,paper)
 return {root:b.node,oars,lamp:lamp.node}
}

export class Boat {
 constructor(world){
  this.world=world
  this.model=canoe(world)
  this.nav=new Lagoon(world.land)
  this.launch=vec(-3.517,.016,8.236)
  this.p=this.model.root.position
  this.p.copy(this.launch)
  this.yaw=PI+.076;this.speed=0;this.aboard=false
  this.route=[];this.timer=0;this.stroke=0
  this.ripples=[]
  for(let i=0;i<3;i++){
    const ring={x:this.p.x,z:this.p.z,radius:1.506,offset:.76*i}
    this.ripples.push(ring);world.ripples.push(ring)
  }
  this.light={p:vec(),follows:true,r:1.097,power:1,color:'ff742c'};world.glows.push(this.light)
  world.updates.push(dt=>this.update(dt))
 }
 board(){
   const {hero,lens,sfx,effects}=this.world
   this.safe=hero.position.clone()
   this.aboard=true;this.returning=false;this.speed=0;this.route=[]
   this.yaw=PI+.091
   this.p.copy(this.launch)
   this.timer=0;this.restTime=0;this.lastGate=-100
   hero.destination=[];hero.jump=0
   hero.face=hero.yaw=this.yaw
   hero.position.copy(this.p);hero.position.y=.179
   hero.pose={animate:(h,dt,t)=>this.sit(h,t),pet:(f,dt,t)=>this.pet(f,t)}
   this.oldPitch=lens.wantPitch;this.oldZoom=lens.wantZoom
   lens.wantPitch=clamp(lens.wantPitch,.386,.89)
   lens.wantZoom=clamp(lens.wantZoom,-.47,.52)
   effects.burst(this.p,17)
   sfx.play('splash')
 }
 disembark(){
   if(!this.aboard)return
   this.world.lens.release()
   const {hero,lens,sfx,effects}=this.world
   this.aboard=false;this.returning=false;this.route=[]
   this.p.copy(this.launch);this.speed=0;this.yaw=PI+.076
   hero.reset(-1.533,8.827,.17)
   lens.wantPitch=this.oldPitch;lens.wantZoom=this.oldZoom
   effects.burst(this.p,14)
   sfx.play('splash')
 }
 through(){
   this.returning=false
   this.go(-3.82,-2.677)
 }
 go(x,z){
   const route=this.nav.route(this.p,x,z)
   if(route.length){
    this.route=route
    this.world.effects.ping(route.at(-1).clone().setY(.033))
   }
 }
 home(){
   if(this.returning||this.p.distanceTo(this.launch)<1.15)return this.disembark()
   this.returning=true;this.restTime=0
   this.go(this.launch.x,this.launch.z)
   if(!this.route.length)this.disembark()
 }
 travel(dt,move){
   const {hero,lens}=this.world
   let x=move.x*cos(lens.yaw)+move.y*sin(lens.yaw),z=-move.x*sin(lens.yaw)+move.y*cos(lens.yaw)
   if(norm(x,z)>.02){this.route=[];this.returning=false}
   else if(this.route.length){
     let p=this.route[0]
     while(p&&norm(p.x-this.p.x,p.z-this.p.z)<.441){this.route.shift();p=this.route[0]}
     if(p){
       const d=norm(p.x-this.p.x,p.z-this.p.z)
       x=(p.x-this.p.x)/d;z=(p.z-this.p.z)/d
     }
   }
   if(this.returning&&(this.p.distanceTo(this.launch)<.592||this.restTime>1.338||!this.route.length))return this.disembark()
   const amount=min(1,norm(x,z))
   let targetSpeed=0
   if(amount>.01){
    const angle=Math.atan2(x,z)
    const da=delta(this.yaw,angle)
    this.yaw+=da*(1-Math.exp(-dt*(this.route.length?12:6.154)))
    targetSpeed=(move.fast||this.returning?5.25:3.543)*amount*clamp(1-abs(da)*.62,.04,1)
   }
   this.speed=damp(this.speed,targetSpeed,this.route.length?8:3.41,dt)
   const d=this.speed*dt,dx=d*sin(this.yaw),dz=d*cos(this.yaw)
   if(this.nav.valid(this.p.x+dx,this.p.z+dz)){this.p.x+=dx;this.p.z+=dz}
   else if(this.nav.valid(this.p.x+dx,this.p.z))this.p.x+=dx
   else if(this.nav.valid(this.p.x,this.p.z+dz))this.p.z+=dz
   else {this.speed=0;if(this.route.length>1)this.route.shift()}
   this.restTime=this.speed<.036?this.restTime+dt:0
   hero.position.copy(this.p).setY(this.p.y+.129);hero.face=hero.yaw=this.yaw
   hero.walk=0;hero.velocity.set(0,0,0)
 }
 sit(h,t){
   h.actor.root.position.set(this.p.x-.257*sin(this.yaw),this.p.y+.04,this.p.z-.257*cos(this.yaw))
   h.actor.root.rotation.set(0,this.yaw,.037*sin(t*2.11))
   h.actor.body.rotation.x=.039+.071*cos(this.stroke)*this.speed*.21
   h.actor.legs.forEach(l=>l.rotation.x=-1.328)
   for(let i=0;i<2;i++)h.actor.arms[i].rotation.x=-.861+.31*sin(this.stroke)
 }
 pet(f,t){
   f.root.position.set(this.p.x+.854*sin(this.yaw),this.p.y+.399,this.p.z+.854*cos(this.yaw))
   f.root.scale.setScalar(.856);f.root.rotation.y=this.yaw+PI
   f.head.rotation.x=-.192+.196*cos(t*1.226);f.tail.rotation.y=.292*sin(t*3.924)
 }
 update(dt){
   const {weather,sfx}=this.world,t=weather.time
   const {root,oars,lamp}=this.model
   this.p.y=.015+.024*sin(t*2.147)+.014*sin(t*3.247)
   root.rotation.set(.027*sin(t*1.51),this.yaw,.031*cos(t*1.683),'YXZ')
   lamp.rotation.z=.082*sin(t*1.775)
   const gain=clamp(this.speed/2.45)
   const step=floor(this.stroke/TAU)
   this.stroke+=dt*(.421+1.361*this.speed)
   if(step<floor(this.stroke/TAU)&&this.speed>.91)sfx?.play('splash')
   for(const [idx,p] of oars.entries()){
     const j=idx?1:-1
     p.rotation.z=-j*(.311+.267*sin(this.stroke)*gain+.042*sin(t*2.63))
     p.rotation.y=j*(cos(this.stroke)*.572*gain+.18)
   }
   this.light.p.copy(this.p);this.light.p.y+=1.29
   this.light.p.x+=1.31*sin(this.yaw);this.light.p.z+=1.31*cos(this.yaw)
   for(let i=0;i<3;i++){
     const d=.262-i*.817
     this.ripples[i].x=this.p.x+d*sin(this.yaw);this.ripples[i].z=this.p.z+d*cos(this.yaw)
     this.ripples[i].radius=1.156+.32*gain
   }
   if(!this.aboard)return
   this.timer+=dt
   if(norm(this.p.x+3.95,this.p.z+.48)<1.705&&this.timer-this.lastGate>24){
     this.lastGate=this.timer
     this.world.wonders?.awaken()
   }
 }
}
