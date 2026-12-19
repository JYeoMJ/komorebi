import * as T from 'three'
import {PI,TAU,vec,cos,sin,abs,smooth,mix,max,min,damp,random} from './math.js'
import {common} from './light.js'
import {inside} from './rooms.js'
import {dark,ink,gold,honey,white,mark,brass} from './ornaments.js'

// A single instanced sheet of streaks. Placement stays in world coordinates
// when the lens turns or pulls back. Each streak collapses to a bright splash
// on its own patch of roof, grass or lake.
const dropVert=common+`
attribute vec4 rain;
attribute vec2 speed;
varying vec2 st;
varying vec4 tint;
void main(){
 float phase=fract(rain.w+t*speed.x);
 float depth=1.-smoothstep(23.,64.,distance(cameraPosition,rain.xyz));
 float width=.023+.027*(1.-depth);
 float windLean=.143+.033*sin(t*.93);
 float high=23.65-rain.y;
 float progress=phase*1.073;
 float h=high*max(0.,1.-progress);
 vec3 p=rain.xyz+vec3(-h*windLean,h,h*.041);
 st=uv-.5;
 vec3 span=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
 float alpha=smoothstep(.0,.096,phase)*shower.x*(.246+.278*speed.y)*smoothstep(2.13,6.,distance(cameraPosition,p));
 alpha*=1.-smoothstep(.08,.81,overview);
 if(progress<1.){
    float streak=(.313+speed.y*.279)*min(1.,h*3.47);
    p+=span*(position.x*width)+vec3(-windLean,1.,.041)*position.y*streak;
    alpha*=.73+depth*.27;
 }else{
    float v=(progress-1.)/.073;
    float splash=.056+v*.155;
    p.y+=.036+sin(v*3.14159)*.059;
    p+=span*position.x*splash+vec3(0.,position.y*.045,0.);
    alpha*=(1.-v)*1.45;
 }
 tint=vec4(mix(vec3(.811,.963,1.),vec3(.471,.665,.911),night),alpha);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const dropFrag=`
varying vec2 st;
varying vec4 tint;
void main(){
 float edge=1.-smoothstep(.183,.507,length(st));
 gl_FragColor=vec4(tint.rgb,tint.a*edge);
}`

// A small protective charm for the mill. Its paper skirt swings in the gusts.
function charms({kit,sites}){
 const mill=sites.find(s=>s.type==='mill')
 const {x,z}=mill.p
 const hanger=kit.root.at(x-.436,mill.p.y+2.248,z-.561)
 hanger.beam([-.68,0,0],[2.3,0,0],.043,dark)
 hanger.beam([.72,.024,0],[1.86,-.632,0],.046,dark)
 hanger.beam([-.64,-.03,0],[.62,-.03,0],.012,honey)
 const dolls=[]
 for(const [i,c] of ['df452d','2261a2','e97479'].entries()){
   const b=hanger.joint((i-1)*.511,0,0)
   b.cyl(0,-.157,0,.006,.333,.006,honey)
   const d=b.at(0,-.348-(i%2)*.063,0,-.28+(i%2)*.6)
   d.ball(0,0,0,.119,.117,.119,white)
   for(const side of [-1,1])d.pea(.039*side,0,.111,.014,.021,.011,ink)
   d.put('cone',0,-.162,0,.149,.276,.147,white)
   d.cyl(0,-.111,0,.073,.029,.071,c)
   d.pea(.025,-.144,.051,.038,.04,.024,c)
   dolls.push(b.node)
 }
 return dolls
}
function parasol(hero,kit){
 const k=kit.root.joint()
 hero.actor.body.add(k.node)
 k.cyl(0,.814,0,.019,2.146,.019,honey)
 k.cyl(0,-.115,0,.037,.325,.037,ink)
 for(const y of [.045,-.28])k.cyl(0,y,0,.044,.025,.044,gold,0,brass)
 const cloth=k.joint(0,1.384,0)
 cloth.put('wagasa',0,0,0,.773,.829,.773,'d9241c',0,{layer:'double',kind:9})
 for(let i=0;i<32;i++){
   const a=i*TAU/32,x=sin(a),z=cos(a)
   cloth.beam([0,.362,0],[x*1.011,-.006,z*1.011],.008,i%4===0?ink:dark,{},'stick')
   cloth.pea(x*1.011,.002,z*1.011,.016,.016,.016,i%4===0?gold:honey)
   if(i%4===0)mark(cloth,'sakura',x*.663,.215,z*.663,.189,.189,'ffead8',[-1.103,a,.731])
 }
 for(const [r,y,c] of [[1.008,.001,ink],[.943,.041,gold],[.897,.075,'ffedcc'],[.837,.116,'ffe3b6'],[.477,.287,'fc9552'],[.288,.353,gold],[.24,.365,ink]]){
    cloth.put('ring',0,y+.009,0,r,r,c===gold?.326:.439,c,[PI/2,0,0])
 }
 cloth.cyl(0,.428,0,.087,.112,.087,ink)
 cloth.pea(0,.493,0,.072,.071,.072,gold)
 k.node.scale.setScalar(.00001)
 return {root:k.node,cloth:cloth.node}
}
function roofLevel(roofs,x,z,base=-2){
 let top=base
 for(const k of roofs){
    const dx=x-k.base.x,dz=z-k.base.z
    if(abs(dx)>k.range||abs(dz)>k.range)continue
    const u=abs(k.xx*dx+k.xz*dz),v=abs(k.zx*dx+k.zz*dz)
    if(u>1||v>1)continue
    top=max(top,k.base.y+k.rise*min(1-v,1.63*(1-u)))
 }
 return top
}
function makeRain({kit,land,weather}){
 const n=47682,r=random(7917)
 const g=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry()
 for(const [key,a] of Object.entries(plane.attributes))g.setAttribute(key,a)
 g.index=plane.index
 const rain=new Float32Array(n*4),speed=new Float32Array(n*2)
 for(let i=0;i<n;i++){
   const angle=r(TAU),radius=Math.sqrt(r())*.975,x=cos(angle)*47*radius,z=sin(angle)*43*radius
   const y=roofLevel(kit.roofs,x,z,max(.022,land.relief(x,z)))
   rain.set([x,y,z,r()],i*4)
   speed.set([r(12.46,16.7)/max(5,23.65-y),r()],i*2)
 }
 g.setAttribute('rain',new T.InstancedBufferAttribute(rain,4))
 g.setAttribute('speed',new T.InstancedBufferAttribute(speed,2))
 g.instanceCount=n
 const mat=new T.ShaderMaterial({uniforms:weather.u,vertexShader:dropVert,fragmentShader:dropFrag,depthWrite:false,transparent:true,side:T.DoubleSide})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(g,mat)
 mesh.frustumCulled=false;mesh.renderOrder=13;mesh.visible=false
 return mesh
}
export class Sunshower{
 constructor(world){
   this.world=world
   this.rain=0;this.wet=0;this.bow=0;this.roof=0;this.open=0
   this.next=67;this.forced=false;this.remaining=0;this.rainbow=0
   for(const k of world.kit.roofs){
     const {across:x,along:z}=k,det=x.x*z.z-x.z*z.x
     k.xx=z.z/det;k.xz=-z.x/det;k.zx=-x.z/det;k.zz=x.x/det
     k.range=x.length()+z.length()
   }
   this.mesh=makeRain(world)
   this.paper=parasol(world.hero,world.kit)
   this.dolls=charms(world)
   this.grip=vec();this.tick=0
   world.updates.push(dt=>this.update(dt))
 }
 toggle(){
   this.remaining=this.remaining>0?0:31.72
   this.forced=true;this.next=217
   this.rainbow=this.remaining?0:46
   this.world.sfx?.play('windbell')
 }
 update(dt){
   const {weather,hero,kit,flight,boat,train,wonders}=this.world
   const t=weather.time,summer=weather.weights[1]
   if(weather.weather!==1){
     this.remaining=0;this.rainbow=0;this.next=67;this.forced=false
   }else if(summer>.88&&weather.hour>=6.22&&weather.hour<17.34&&(this.next-=dt)<=0){
     this.next=217;this.remaining=29.3;this.forced=false
   }
   if(this.remaining>0){
      this.remaining-=dt
      if(this.remaining<=0)this.rainbow=46
      if(!this.forced&&weather.dark>.21)this.remaining=0
   }
   const raining=this.remaining>0
   this.rain=damp(this.rain,raining?summer:0,raining?.829:1.26,dt)
   this.wet=damp(this.wet,raining?summer:0,raining?.378:.072+1.18*(1-summer),dt)
   this.rainbow=max(0,this.rainbow-dt)
   this.bow=damp(this.bow,smooth(0,7.24,this.rainbow)*summer*(1-weather.dark),1.023,dt)
   if(this.rain<.001&&!raining)this.rain=0
   if(this.wet<.001&&!raining)this.wet=0
   if(this.bow<.001&&!this.rainbow)this.bow=0
   weather.u.shower.value.set(this.rain,this.wet,this.bow)
   this.mesh.visible=this.rain>.003&&weather.u.overview.value<.845
   for(const [i,d] of this.dolls.entries()){
     d.rotation.z=.16*sin(t*2.6+i)+.294*this.rain+.136*this.rain*cos(t*4.2+i)
     d.rotation.y=.737+.51*sin(t*1.36+i)
     d.scale.setScalar(max(.00001,summer))
   }
   if(!this.rain&&this.open<.0001)return
   const p=hero.position
   if((this.tick-=dt)<=0){
     this.tick=.084
     this.sheltered=!!(hero.ride||inside(this.world,p)||roofLevel(kit.roofs,p.x,p.z)>p.y+1.314)
   }
   this.roof=damp(this.roof,this.sheltered?1:0,8.34,dt)
   const needs=this.rain>.279&&!this.sheltered&&!flight.active&&!boat.aboard&&!hero.pose&&!hero.ride&&!train.call&&!wonders.toast&&t-this.world.fish.feedTime>1
   this.open=damp(this.open,needs?1:.00001,needs?5.989:11.227,dt)
   const u=this.open
   const arm=hero.actor.arms[1]
   const {root,cloth}=this.paper
   if(u<.001){root.scale.setScalar(.00001);return}
   arm.rotation.x=mix(arm.rotation.x,-1.071,u)
   arm.rotation.z=mix(arm.rotation.z,.932,u)
   this.grip.set(0,-.372,.008).applyQuaternion(arm.quaternion)
   root.position.copy(arm.position).add(this.grip)
   root.rotation.set(-.175-.103*hero.walk,.19*sin(t*.922),.093+.034*cos(t*2.9),'YXZ')
   root.scale.setScalar(smooth(0,.57,u))
   const spread=max(.0001,smooth(.274,.945,u))
   cloth.scale.set(spread*1.134,.613+.496*spread,spread*1.134)
   cloth.rotation.y=.084*t+.091*sin(t*1.777)
 }
}
