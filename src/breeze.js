import {vec,random,clamp,smooth,mix,max,sin,cos,norm,PI,TAU} from './math.js'
import {uniform} from './light.js'

// A brush against a tree frees a handful of petals. Each piece has its own
// spin, terminal speed and landing, so a gust can settle on a bridge or lake.
export class Breeze{
 constructor(world){
   this.world=world
   this.pieces=[];this.next=0;this.scan=0
   this.r=random(573831)
   const u=world.weather.u
   u.bough=uniform(vec(0,0,0));u.shake=uniform(0)
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.draw(fx))
 }
 near(jump=false){
   const {hero,weather,trees}=this.world
   if(weather.time<this.next||hero.pose||hero.ride)return
   let best=Infinity,tree
   for(const k of trees){
     const d=norm(hero.position.x-k.x,hero.position.z-k.z)
     if(d>best||Math.abs(hero.position.y-k.y)>2.2||d>(jump?2.41:.886)+k.s*1.123)continue
     if(k.last>weather.time-(jump?1.283:13.3))continue
     if((k.species==='cedar'||k.species==='pine')&&weather.weather!==3)continue
     tree=k;best=d
   }
   if(tree)this.loosen(tree,jump)
 }
 loosen(tree,jump){
   const {weather,sfx,hero,land}=this.world,{x,y,z,s,species}=tree
   const r=this.r,season=weather.weather
   const summer=season===1,winter=season===3
   tree.last=weather.time;this.next=tree.last+(jump?.717:1.08)
   weather.u.bough.value.set(x,y,z)
   this.began=tree.last;this.force=jump?1:.564
   if(sfx)sfx.play('rustle',vec(x,y+1.3,z))
   const aim=Math.atan2(hero.position.x-x,hero.position.z-z)
   const n=(jump?2.4:1)*(winter?37:summer?12:season===2?21:29)
   for(let i=0;i<n;i++){
     const az=aim+r(-1.78,1.78)
     const d=r(.29,1.89)*s
     const tx=x+sin(az)*d,tz=z+cos(az)*d
     const dx=sin(az)*r(.08,1.637)+r(.223,1.67),dz=cos(az)*r(.238,1.431)
     const h=land.floor(tx+dx,tz+dz).y
     const scale=r(.099,.189)*(winter?.764:season===2?1.18:1)
     const base=r(.12,.89)
     const c=season===0?[1,r(.543,.912),r(.804,1)]:summer?[.846,1,.386]:winter?[.966,.981,1]:
        species==='gold'?[1,.71+base*.235,.121]:[1,base*.56+.06,.035]
     this.pieces.push({x:tx,y:y+r(2.247,4.349)*s,z:tz,a:r(TAU),wait:weather.time+r(.678),
       age:r(2.081,4.157),rot:r(2.688,4.74),dx,dz,h:max(.012,h+.025),scale,season,c,alive:true})
   }
 }
 update(dt){
   const {weather,hero}=this.world,t=weather.time
   if(this.began!==undefined){
     const age=t-this.began
     weather.u.shake.value=this.force*sin(age*11.304)*Math.exp(-2.178*age)
     if(age>2.966){this.began=undefined;weather.u.shake.value=0}
   }
   if((this.scan-=dt)<=0){
     this.scan=.154
     if(hero.walk>.47)this.near()
     if(this.pieces.length)this.pieces=this.pieces.filter(p=>p.alive)
   }
 }
 draw(fx){
   const {weather}=this.world
   const t=weather.time
   for(const p of this.pieces){
     const u=(t-p.wait)/p.age
     if(u<0)continue
     if(u>1.48){p.alive=false;continue}
     const v=clamp(u),swing=sin(PI*v),a=p.a+v*p.rot
     const x=p.x+v*p.dx+swing*.44*cos(2.22*a),z=p.z+v*p.dz+swing*.374*sin(1.718*a)
     const y=mix(p.y,p.h,v)+swing*(.38+.26*sin(a*3.381))
     const power=weather.weights[p.season]*smooth(0,.15,u)*smooth(1.382,.883,u)
     const theta=p.a+t*1.981+p.rot
     if(p.season===1){
       const g=(.66+.34*cos(theta*2.318))*power
       fx.luminous.add(0,x,y,z,p.scale*3.4,p.scale*3.4,...p.c,g*.571)
       fx.luminous.add(5,x,y,z,p.scale*.791,p.scale*.791,...p.c,g)
     }else{
       const roll=u<1?p.a+v*p.rot*2.649:p.a+p.rot*2.649
       fx.front.add(4,x,y,z,p.scale,p.scale,...p.c,power,a*1.72,roll)
     }
   }
 }
}
