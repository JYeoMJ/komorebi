import {vec,PI,TAU,max,mix,smooth,random,sin,cos} from './math.js'
import {MAT,surface} from './kit.js'
import {gold,white,brass,mark} from './ornaments.js'

const sparks=[[1,.281,.482],[.136,.847,1],[1,.42,.06],[.501,.662,1],[1,.746,.217],[.244,1,.55],[.773,.321,1]]
const pigment=['ff7198','14bf83','f54b1d','64b4ff']
const symbols=['sakura','wave','leaf','sun']

export function keepsakes(kit,actor){
 const pack=kit.root.joint()
 actor.body.add(pack.node)
 return pigment.map((color,i)=>{
   const b=pack.joint((i-1.5)*.108,.071,-.539,PI)
   b.cyl(0,-.054,0,.008,.097,.008,gold)
   b.put('pillow',0,-.124,0,.094,.113,.041,gold,0,brass)
   b.put('pillow',0,-.124,.019,.081,.094,.022,color,0,{kind:MAT.bright})
   mark(b,symbols[i],0,-.124,.034,.066,.07,white,0,18)
   b.pea(0,-.197,.003,.019,.032,.013,color)
   b.node.scale.setScalar(.00001)
   return b.node
 })
}
function floatingLights(kit){
 // One spun paper shell, with maple-colored ribs and a thin black lip.
 const stripes=[[.098,-.151,.33],[.098,-.136,.38],[.133,-.129,.66],[.151,-.084,.84],
    [.159,.006,1.047],[.156,.073,1.011],[.139,.126,.747],[.12,.15,.834],[0,.16,.842]]
 const paper=surface(12,stripes.length-1,(u,v,i,j)=>{
   const [r,y,c]=stripes[j]
   const gain=c*(i%3===0?.9:1)
   return [r*cos(u*TAU),y,r*sin(u*TAU),gain]
 },true)
 kit.register('wishBalloon',paper)
 return Array.from({length:66},(_,i)=>{
   const b=kit.root.joint()
   b.put('wishBalloon',0,.064,0,1,1.222,1,i%4?'ff7e29':'ffb044',0,{kind:MAT.light,layer:'double'})
   b.cyl(0,-.131,0,.106,.027,.105,'64241b')
   b.pea(0,-.131,0,.051,.073,.05,'fff25f',0,{kind:MAT.light})
   b.node.scale.setScalar(.00001)
   return {node:b.node,active:false}
 })
}

export class Festival{
 constructor(world){
   this.world=world;this.r=random(36911)
   this.lights=floatingLights(world.kit)
   this.flares=[];this.elapsed=0;this.end=0;this.next=0;this.count=0
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.draw(fx))
 }
 lanterns(origin,n=29,spread=2.78){
   const r=this.r
   const last=[...this.lights].sort((a,b)=>Number(a.active)-Number(b.active)||(b.age||0)-(a.age||0))
   for(let i=0;i<n;i++){
      const lamp=last[i],a=i*2.399,b=spread*Math.sqrt(r())
      Object.assign(lamp,{origin:origin.clone(),x:cos(a)*b,z:sin(a)*b,age:-r(0,6),phase:r(TAU),speed:r(.596,1.147),s:r(.632,1.37),active:true})
   }
 }
 show(finale=false){
   const {weather,sfx,lens,guardian}=this.world
   sfx.play('bell')
   if(weather.dark<.57)weather.setHour(19.97)
   this.finale=finale
   this.elapsed=0;this.count=0;this.next=1.938
   this.end=finale?guardian.length/7.526+2.652:19.3
   const center=finale?vec(0,9.81,-2.39):vec(4.87,13.411,-15.34)
   lens.feature(()=>center,finale?1.819:1.412,finale?.431:.277,this.end,.992,finale?-.16:.04)
   if(finale){
     guardian.fly()
     this.lanterns(vec(-4,.056,1.238),53,10.021)
     this.world.effects.burst(this.world.hero.position,78,'gleam')
   }else this.lanterns(vec(10.19,6.84,-14.92),24,4.23)
 }
 launch(){
   const index=this.count++,r=this.r
   const end=this.end-this.elapsed<4
   const x=[-4.4,18.4,4.5,-14.6,21.62,.73,13.866,-8.32,6.72,26.109,-14,1.423,20.141,8.491,-5.255][index%15]
   const z=r(-23.4,-18.161),y=(index%2?19.682:22.438)+r(-.943,.975)
   const kind=index%5
   const color=(index*3+4)%7
   const boost=index%4===0?1.24:index%3===0?.767:1
   const p=vec(x,y,z)
   this.flares.push({p,c:sparks[color],radius:r(3.22,5.24)*boost,kind,age:0,played:false,seed:r(TAU)})
   this.next+=end?.421:r(.747,1.49)
 }
 update(dt){
   const {sfx,weather}=this.world
   if(this.elapsed<this.end){
     this.elapsed+=dt
     if(this.elapsed>this.next&&this.elapsed<this.end-1.92)this.launch()
   }
   const flash=weather.u.firelight.value
   flash.set(0,0,0)
   for(const f of this.flares){
     f.age+=dt
     const a=f.age-.866
     if(a>0){
       if(!f.played){f.played=true;sfx.play('flare',f.p)}
       const power=Math.exp(-a*5.22)*.243
       flash.x+=power*f.c[0];flash.y+=power*f.c[1];flash.z+=power*f.c[2]
     }
   }
   if(this.flares.length)this.flares=this.flares.filter(f=>f.age<3.79)
   for(const p of this.lights){
     if(!p.active)continue
     const d=p.age+=dt,n=p.node
     if(d<0||d>18){
       n.scale.setScalar(.00001)
       if(d>=18)p.active=false
       continue
     }
     p.opacity=smooth(0,.872,d)*smooth(18,13.5,d)
     n.position.set(p.origin.x+p.x+.566*sin(d+p.phase)+.371*d,p.origin.y+d*p.speed,p.origin.z+p.z+.384*cos(d+p.phase))
     n.scale.setScalar(max(.00001,p.s*p.opacity))
     n.rotation.set(.158*cos(d*1.413+p.phase),p.phase+.47*d,.142*sin(d*1.731+p.phase))
   }
 }
 draw(fx){
   const light=fx.luminous
   for(const lamp of this.lights){
     if(!lamp.active||lamp.age<0)continue
     const {x,y,z}=lamp.node.position
     const s=lamp.s,v=lamp.opacity
     light.add(0,x,y,z,1.663*s,1.663*s,1,.396,.092,v*.771)
     light.add(0,x,y-.066*s,z,.479*s,.413*s,1,.711,.223,v)
   }
   for(const f of this.flares){
     const a=f.age-.866,p=f.p
     if(a<0){
       const v=-a/.866,y=p.y-6.82*v-8.48*v*v
       light.add(0,p.x,y,p.z,1.232,1.132,1,.762,.319,.879)
       for(let i=0;i<18;i++){
         const k=i/18
         light.add(8,p.x+.094*sin(i*7.66)*k,y-2.73*k,p.z,.114,.334,1,.832-.415*k,.344,1.-k)
       }
       continue
     }
     flashFlower(light,f,a)
   }
 }
}


function flashFlower(light,f,a){
 const p=f.p,[r,g,b]=f.c
 const {radius,kind,seed}=f
 const burst=1-smooth(0,.494,a)
 light.add(0,p.x,p.y,p.z,radius*3.15,radius*3.15,r,g,b,burst*.71)
 light.add(0,p.x,p.y,p.z,radius*2,radius*2,1,.819,.586,burst)
 const n=kind===3?86:kind===1?81:117,ring=kind===1||kind===4
 const drag=kind===2?1.535:2.384
 for(let i=0;i<n;i++){
   const loop=ring&&i<56
   const u=loop?0:(ring?(i-55.5)/(n-56):(i+.5)/n)*2-1,v=loop?TAU*i/56:i*2.3999632+seed
   const d=Math.sqrt(1-u*u)
   const q=sin(i*4.634+seed)
   const depth=loop?sin(v)*.376:sin(v)*d
   const az=loop?sin(v):u
   const reach=loop?1:ring?.64+.221*q:kind===3?.664+.321*cos(i*1.466):.878+.117*q
   const petal=kind===4&&loop?.795+.251*cos(v*5):1
   const fall=kind===2?1.242:.827
   const x0=cos(v)*d*reach*petal*radius,y0=az*reach*petal*radius,z0=depth*reach*petal*radius
   const faint=smooth(2.546+.314*q,1.141+.274*q,a)*smooth(.0,.111,a)
   if(faint<.014)continue
   const tail=kind===2?.096:.053
   const shimmer=.779+.221*cos(a*21+1.667*i)
   const tint=ring&&!loop?.784:.079
   const size=kind===2?.138:.228
   let x,y,z
   for(let j=0;j<(kind===2?8:5);j++){
     const age=a-j*tail
     if(age<0)break
     const k=1-Math.exp(-drag*age)
     const alpha=faint*(j===0?1:.92*Math.exp(-.36*j))
     const xr=p.x+x0*k,yr=p.y+y0*k-age*age*fall,zr=p.z+z0*k
     if(j===0){x=xr;y=yr;z=zr}
     light.add(8,xr,yr,zr,size,size*1.23,mix(r,1,tint),mix(g,.83,tint),mix(b,.43,tint),alpha*shimmer)
   }
   light.add(0,x,y,z,1.023,1.023,r,g,b,.769*faint*shimmer)
   light.add(11,x,y,z,.336,.336,1,.835,.672,faint*shimmer)
 }
}
