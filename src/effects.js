import * as T from 'three'
import {PI,TAU,sin,cos,vec,random,mix,abs,sq,clamp,floor,mod,smooth,min,max,norm} from './math.js'
import {common,uniform,color} from './light.js'
import {leafShape} from './forest.js'
import {rim} from './land.js'

const pVert=common+`
attribute vec4 point,params,rgba;
varying vec2 st;
varying vec4 col;
varying float which;
void main(){
 float type=params.x;
 vec3 center=point.xyz;
 float sx=point.w,sy=params.y;
 float angle=params.z,roll=params.w;
 st=uv-.5;
 vec2 offset=position.xy;
 float a=sin(angle),b=cos(angle);
 offset=mat2(b,a,-a,b)*offset;
 vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
 vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
 if(type==2.||type==3.||type==9.||type==10.){
   right=vec3(1.,0.,0.);up=vec3(0.,0.,1.);
 }
 if(type==4.)offset.x*=.25+.75*abs(cos(roll));
 vec3 p=center+right*offset.x*sx+up*offset.y*sy;
 if(type==2.)p.y+=offset.y*roll;
 if(type==3.||type==13.||type==14.){
   // Rotate in the plane of the ground, then match the slope under the toes.
   vec2 sole=mat2(b,a,-a,b)*(position.xy*vec2(sx,sy));
   p=center+vec3(sole.x,0.,sole.y);
   if(type>12.){
     vec2 slope=(vec2(mod(roll,512.),floor(roll/512.))-256.)/128.;
     p.y+=dot(slope,sole);
   }
 }
 if(type==4.)p.z+=position.y*sy*.36*sin(roll);
 col=rgba;which=type;
 if(type==4.||type==5.||type==8.){
   col.a*=smoothstep(.9,3.2,distance(center,cameraPosition));
   col.rgb=fog(col.rgb,center);
 }
 if(type==4.){
   col.rgb*=mix(vec3(1.),vec3(.425,.479,.725),night);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const pFrag=common+`
varying vec2 st;
varying vec4 col;
varying float which;
uniform sampler2D motes;
void main(){
 vec4 c=col;
 float d=length(st);
 if(which==0.){
   float corona=exp(-d*7.)*1.42;
   c.a*=corona*smoothstep(.5,.31,d);
 }else if(which==1.){
   float g=texture(noiseMap,st*.145+t*.0062).g;
   c.a*=smoothstep(.526,.078,d+g*.079)*(.62+.42*g);
 }else if(which==2.){
   c.a*=smoothstep(.493,.071,d);
 }else if(which==3.){
   c.a*=smoothstep(.48,.355,length(st*vec2(.984,1.09)));
 }else if(which==13.||which==14.){
   vec2 p=st;
   p.x=abs(p.x);
   float heel;
   if(which==13.){
     float front=length((p-vec2(0.,.114))*vec2(.84,1.))-.321;
     heel=min(front,length((p+vec2(0.,.258))*vec2(.584,1.))-.167);
   }else{
     float toes=min(length(p-vec2(.116,.235))-.109,length(p-vec2(.312,.079))-.098);
     heel=min(toes,length((p+vec2(0.,.137))*vec2(.882,1.))-.201);
   }
   float w=clamp(fwidth(heel),.018,.12);
   float depth=1.-smoothstep(-w,w,heel);
   float rim=(1.-depth)*(1.-smoothstep(.001,.081+w,heel));
   c.rgb=mix(c.rgb,vec3(.963,.971,1.)*(1.-.47*night),rim*.919);
   c.a*=depth+rim*.77;
 }else if(which==4.){
   vec4 leaf=texture(motes,st*.5+vec2(.25,.75));
   vec4 petal=texture(motes,st*.5+vec2(.75,.75));
   vec4 star=texture(motes,st*.5+vec2(.75,.25));
   vec4 snow=texture(motes,st*.5+vec2(.25,.25));
   vec4 f=leaf*season.z+petal*season.x+snow*season.w+star*season.y;
   c*=f;
 }else if(which==5.){
   c.a*=smoothstep(.5,.064,d);
 }else if(which==6.){
   float n=texture(noiseMap,st*vec2(.382,.098)+vec2(t*.002,.0)).b;
   c.a*=smoothstep(.55,.06,d+.124*(n-.43))*(.727+.32*n);
 }else if(which==8.){
   c.a*=smoothstep(.49,.265,d);
 }else if(which==9.){
   c.a*=(1.-smoothstep(.008,.033,abs(d-.44)))*(.59+.41*sin(st.x*19.416));
 }else if(which==10.){
   c.a*=(1.-smoothstep(.015,.047,abs(d-.41)));
 }else if(which==12.){
   float rim=smoothstep(.293,.443,d);
   vec3 pearl=.656+.344*cos(13.*d+st.x*4.2+vec3(.82,2.621,4.188)+t*1.776);
   float glint=1.-smoothstep(.036,.091,length(st-vec2(-.239,.219)));
   c.rgb=mix(pearl,vec3(1.),glint+.19);
   c.a*=min(1.,.064+.694*rim+glint)*(1.-smoothstep(.425,.454,d));
 }else{
   float shine=1.-smoothstep(.007,.05,min(abs(st.x),abs(st.y)));
   c.a*=max(shine*smoothstep(.47,.043,d),smoothstep(.197,.013,d));
 }
 if(c.a<.007)discard;
 gl_FragColor=c;
}`
function motesTexture(){
 const node=document.createElement('canvas')
 node.width=node.height=256
 const c=node.getContext('2d')
 c.fillStyle='#fff'
 for(let i=0;i<4;i++){
  c.save();c.translate(i%2*128+64,floor(i/2)*128+64);c.scale(56,56)
  if(i<2){
    leafShape(c,i===0?0:3)
    c.fill()
    if(i===0){
     c.lineWidth=.038;c.strokeStyle='rgba(159,83,17,.66)'
     c.beginPath();c.moveTo(0,.71);c.lineTo(0,-.616);c.stroke()
    }
  }else{
    const grad=c.createRadialGradient(0,0,.136,0,0,1)
    grad.addColorStop(0,'white');grad.addColorStop(i===2?.54:.2,'white');grad.addColorStop(1,'transparent')
    c.fillStyle=grad;c.fillRect(-1,-1,2,2)
  }
  c.restore()
 }
 return new T.CanvasTexture(node)
}
class Sprites{
 constructor(world,cap,additive=false,order=12){
   const g=new T.InstancedBufferGeometry(),base=new T.PlaneGeometry()
   g.index=base.index
   for(const k in base.attributes)g.setAttribute(k,base.attributes[k])
   this.arr=new Float32Array(cap*12);this.cap=cap
   const stream=this.stream=new T.InstancedInterleavedBuffer(this.arr,12)
   stream.setUsage(T.DynamicDrawUsage)
   for(const [i,name] of ['point','params','rgba'].entries())g.setAttribute(name,new T.InterleavedBufferAttribute(stream,4,i*4))
   const mat=new T.ShaderMaterial({uniforms:world.weather.u,vertexShader:pVert,fragmentShader:pFrag,transparent:true,depthWrite:false,side:T.DoubleSide,blending:additive?T.AdditiveBlending:T.NormalBlending})
   mat.forceSinglePass=true
   const mesh=this.mesh=new T.Mesh(g,mat)
   mesh.frustumCulled=false;mesh.renderOrder=order
   world.studio.extras.add(mesh)
   this.count=0
 }
 add(kind,x,y,z,w,h,r,g,b,a,angle=0,roll=0){
   if(a<.01||this.count>=this.cap)return
   const d=this.arr,j=(this.count++)*12
   d[j]=x;d[j+1]=y;d[j+2]=z;d[j+3]=w
   d[j+4]=kind;d[j+5]=h;d[j+6]=angle;d[j+7]=roll
   d[j+8]=r;d[j+9]=g;d[j+10]=b;d[j+11]=a
 }
 flush(){
   this.mesh.geometry.instanceCount=this.count
   this.stream.clearUpdateRanges();this.stream.addUpdateRange(0,this.count*12)
   this.stream.needsUpdate=true;this.count=0
 }
}

export class Effects {
 constructor(world){
  this.world=world
  world.weather.u.motes=uniform(motesTexture())
  this.sky=new Sprites(world,180,false,5)
  this.front=new Sprites(world,4352)
  this.luminous=new Sprites(world,7400,true,16)
  this.ground=new Sprites(world,390,false,6)
  this.events=[]
  this.stamps=[]
  for(const g of world.glows)g.rgb=color(g.color)
  const r=this.r=random(2458)
  this.flecks=Array.from({length:2240},()=>({x:r(-48,48),y:r(12.8),z:r(-44,44),a:r(TAU),s:r(.082,.228),b:r(),v:r(.51,1.13)}))
  this.shimmer=Array.from({length:411},()=>({x:r(-44,44),z:r(-40,40),a:r(TAU),d:r(.02,1)}))
  this.haze=Array.from({length:19},()=>({x:r(-31,27),y:r(5.4,12.64),z:r(-29,-21.26),r:r(6,19),v:r(.089,.215),a:r(TAU)}))

 }
 burst(p,n=18,type='gleam',col='ffd075'){
   this.events.push({p:p.clone(),n,type,age:0,rgb:color(col),a:this.r(100),duration:type==='flare'?2.452:1.672})
 }
 ping(p){this.events.push({p:p.clone(),type:'ping',duration:1.2,age:0})}
 season(){
   const p=this.world.hero.position
   this.burst(p,62,'leaves')
   this.burst(p,36,'gleam')
 }
 step(p,yaw,kind,side,paw=false){
   const {land,weather}=this.world
   if(kind!=='wood'&&kind!=='stone'&&kind!=='rail'){
     const offset=side*(paw?.119:.137)
     const x=p.x+offset*cos(yaw),z=p.z-offset*sin(yaw)
     const at=vec(x,land.y(x,z),z)
     if(abs(at.y-p.y)>.321)return
     const pack=n=>Math.round(256+clamp(n,-1.99,1.99)*128)
     const slope=pack((land.y(x+.127,z)-land.y(x-.127,z))/.254)+512*pack((land.y(x,z+.127)-land.y(x,z-.127))/.254)
     this.stamps.push({at,yaw,age:0,paw,slope})
     if(this.stamps.length>148)this.stamps.shift()
     if(!paw&&weather.weather===2&&this.r()<.46)this.burst(at,4,'dust')
   }
 }
 shadow(x,z,r,a=.66){
   const {land}=this.world
   const y=land.floor(x,z).y
   if(y<.035)return
   const h1=land.floor(x,z+r*.41).y,h2=land.floor(x,z-r*.41).y
   const s=this.ground
   s.add(2,x,y+.034,z,r*1.98,r*1.688,.167,.065,.132,.47*a,0,2*(h1-h2))
   s.add(2,x+.084,y+.042,z+.033,r*1.56,r*1.22,.187,.064,.109,.441*a,0,1.46*(h1-h2))
 }
 update(dt){
  const {hero,land,glows,ripples,mist,falls,weather,studio}=this.world
  const {time:t,weights:w,dark,sunset}=weather
  const [sp,su,au,wi]=w,far=weather.u.overview.value,day=1-dark
  const eye=studio.camera.position,player=hero.position,front=this.front,light=this.luminous,ground=this.ground
  const u=weather.u
  hero.actor.pocket.getWorldPosition(u.pocket.value)
  u.prow.value.copy(this.world.boat.light.p)
  if(hero.ride)u.pocket.value.y=-23
  if(sunset>.3){
   const p=u.pocket.value
   if(!hero.ride)light.add(0,p.x,p.y,p.z,.793,.793,1,.645,.212,sunset*.666)
   const pt=u.trainHead.value,dir=u.trainDir.value
   for(const k of [-1,1]){
    const a=pt.clone().addScaledVector(vec(dir.z,0,-dir.x),.501*k).addScaledVector(dir,.105)
    light.add(0,a.x,a.y,a.z,1.755,1.755,1,.729,.35,sunset*.939)
   }
  }
  if(!hero.ride&&!hero.pose){
   this.shadow(player.x,player.z,.951,.95)
   this.shadow(hero.pet.root.position.x,hero.pet.root.position.z,.556,.94)
  }
  for(const item of this.stamps){
    const a=item.age+=dt,{at,yaw,paw,slope}=item
    const k=smooth(9+wi*5,2.5,a)*(.361*wi+.106*(1-wi))*(1-far)
    const r=.346-.157*wi,g=.243+.035*wi,b=.189+.384*wi
    ground.add(paw?14:13,at.x,at.y+.021,at.z,paw?.229:.251,paw?.23:.369,r,g,b,k,-yaw,slope)
    if(!paw&&wi>.09&&a<.317){
       const q=a/.317
       for(const side of [-1,1]){
         const d=side*(.097+q*.124),sz=.178+q*.175
         front.add(1,at.x+cos(yaw)*d,at.y+.062+.157*q,at.z-sin(yaw)*d,sz,sz,.923-.42*dark,.958-.41*dark,1-.32*dark,wi*.616*(1-q))
       }
    }
  }
  this.stamps=this.stamps.filter(s=>s.age<9+wi*5)
  if(this.world.wonders){
    const s=this.world.wonders.near()
    if(s&&!hero.pose&&!hero.ride&&hero.idle>.16){
      const p=s.p
      for(let i=0;i<3;i++){
        const x=p.x+.176*sin(t+i*3.48),z=p.z+.173*cos(t+i*2.22)
        light.add(11,x,p.y+.73+i*.17+.098*cos(t*2+i),z,.186,.227,1,.79,.31,.69+.293*cos(t*2.91+i*3.67))
      }
    }
  }
  // Clouds on two scales. Wisps cross Fuji's lower slopes at eye level. Beyond
  // the ridge the little island rests in an ocean of slow-moving cloud banks.
  const sky=this.sky, tint=weather.u.haze.value
  for(const p of this.haze){
    const x=mod(p.x+t*p.v+30,60)-30,alpha=smooth(29,18,abs(x))*(1-far*.62)
    const y=p.y+.26*cos(t*.21+p.a)
    sky.add(6,x,y,p.z,p.r*1.276,p.r*.254,min(1,tint.x*1.072),tint.y*1.119,tint.z*1.206,.28*alpha)
  }
  for(const g of glows){
   const {p,r,power,rgb}=g
   const intensity=(g.anchor?this.world.kit.cutaways[g.anchor-1].alpha:1)*(.146+sunset*.542+dark*.341)*power*(1+.081*sin(t*3.43+p.x*13.+p.z))
   const radius=r*(1+far*1.03)
   light.add(0,p.x,p.y,p.z,radius*1.37,radius*1.37,rgb.x,rgb.y,rgb.z,intensity)
   light.add(0,p.x,p.y,p.z,radius*.526,radius*.526,1,.77,.36,intensity*.924)
  }
  for(const p of mist){
    if(p.anchor&&this.world.kit.cutaways[p.anchor-1].hidden)continue
    for(let i=0;i<p.n;i++){
      const a=i*6.481,c=mod(t*(p.steam?.248:.58)+.615*i,1)
      const x=p.x+sin(a)*p.w*.42+c*.431+sin(3*a+t)*.133
      const z=p.z+cos(a*4.2)*.437
      const y=p.y+p.h*c
      const radius=(.644+c*.876)*(p.steam?1.47:1.045)
      front.add(1,x,y,z,radius,radius*1.066,.93-day*.02,.95,1.,sin(c*PI)*(.259-.108*dark))
    }
  }
  for(const p of falls){
    for(let i=0;i<p.w*14;i++){
     const f=mod(t*p.speed*1.27+.3423*i,1),k=sin(i*23.91),s=.032+.038*abs(k)
     front.add(8,p.x+.5*p.w*k,p.y-f*f*(p.drop-.11)+.039,p.z+Math.pow(f,1.18)*p.run+.14+.145*cos(31*i),s,s*(1+2.644*f),.93,.99,1.,.732*sin(f*PI))
    }
  }
  for(const p of ripples){
   for(let i=0;i<2;i++){
    const f=mod((t+p.offset)*.37+.5*i,1),s=(.331+.96*f)*p.radius*2
    ground.add(9,p.x,p.y??.017,p.z,s,s,.71,.93,1,(1-f)*.614)
   }
  }
  // A moving halo follows the front over the grass, rooflines and lake.
  if(weather.blend<1){
    const f=weather.front,s=weather.blend,extent=f.extent
    const hue=[[1,.794,.878],[.91,1,.482],[1,.649,.15],[.76,.926,1]][weather.weather]
    for(let i=0;i<921;i++){
     const a=i*2.39996,phase=i*.481+t*1.567
     const d=(s-.138+sin(i*1.237)*.059)/.662*extent
     if(d<=0)continue
     const x=f.origin.x+cos(a)*d,z=f.origin.z+sin(a)*d
     if(rim(x,z)>.98)continue
     const y=max(0,land.y(x,z))+.415+(1+sin(i*6.17+t))*(1.944+.519*sin(phase))
     const power=(.5+.5*sin(phase))**3*clamp(d/12)*smooth(.933,.78,s)
     const size=(.08+.172*power)*(1+far*2.68)
     light.add(11,x,y,z,size,size,...hue,power,phase)
     if(i%3===1)light.add(0,x,y,z,size*4.5,size*4.5,...hue,power*.491)
    }
  }
  // World-space drifts. Each seed wraps only at the boundary of the island.
  for(const p of this.flecks){
   if(p.b>.37+.638*wi+.279*sp+.129*au)continue
   const x=mod(p.x+t*.596+p.a+48,96)-48+.572*sin(p.a+t*p.v)+.57*weather.gust
   const z=p.z+cos(p.a*4.531+t*p.v)*.479
   if(sq(x/47)+sq(z/43)>.973)continue
   const y=mod(p.y-t*p.v,12.8)
   const d=norm(eye.x-x,eye.z-z)
   if(d>46&&far<.34)continue
   const h=land.y(x,z)
   if(y<h+.105)continue
   const size=p.s*(1-.38*wi+.28*au)*mix(1,1.43,far)
   const angle=t*p.v+p.a
   const glow=smooth(13,10.6,y)*smooth(h,h+.49,y)
   front.add(4,x,y,z,size,size,1-.13*su,.207+.6*p.b+.64*sp+.64*wi+.54*su,.044+.9*(sp+wi)+.34*su,glow*(.954-.53*su),angle,t*2.88*p.v+p.a)
  }
  for(const p of this.shimmer){
    if(rim(p.x,p.z)>.93)continue
    const a=p.a+t*.596
    const bright=1-smooth(.01,.51,abs(sin(a*1.712+p.x)))
    if(bright<.001)continue
    const x=p.x+.384*sin(a),z=p.z+.62*cos(a)+.146*sin(4*a)
    const y=max(0,land.y(x,z))+.61+.49*sin(a*1.741)+p.d*.861
    const size=.087+.157*p.d,power=bright*mix(.5,1,dark)
    light.add(11,x,y,z,size,size,1,1,.776,power)
    if(su+dark>.33){
     light.add(0,x,y,z,size*3,size*3,.873,1,.269,power*.77)
    }
  }
  for(const e of this.events){
   const s=clamp((e.age+=dt)/e.duration),{p}=e
   if(e.type==='ping'){
     const d=.278+.86*s
     ground.add(10,p.x,p.y+.064,p.z,d,d,1,.911,.641,1-s)
     light.add(0,p.x,p.y+.078,p.z,.889,.698,1,.858,.515,1-s);continue
   }
   for(let i=0;i<e.n;i++){
    const a=i*2.39996+e.a,k=cos(i*8.437+e.a),b=sin(i*4.9251),f=e.type==='flare'?2.154:e.type==='dust'?.27:1
    const spread=(1+sin(a)*.381)*s*2.84*f
    const x=p.x+spread*cos(a),z=p.z+spread*sin(a)
    const y=p.y+(sin(s*PI)*(1.89+1.194*b)+.215+1.15*s)*f
    if(e.type==='leaves'||e.type==='dust')front.add(4,x,y,z,.185,.186,1,.644+.348*(sp+wi),.19+.752*(sp+wi),1-s,a+t*2,k*3+t*2)
    else{
     const h=(.23+.108*k)*f*(1-s*.8)
     light.add(11,x,y,z,h,h,e.rgb.x,e.rgb.y,e.rgb.z,1-s*s,a+t*.526)
     light.add(0,x,y,z,h*2.63,h*2.63,e.rgb.x,e.rgb.y,e.rgb.z,.51*(1-s))
    }
   }
  }
  this.events=this.events.filter(e=>e.age<e.duration)
  for(const run of this.world.specialFX)run(this)
  for(const b of [this.front,this.luminous,this.ground,this.sky])b.flush()
 }
}
