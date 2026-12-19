import * as T from 'three'
import {PI,TAU,cos,sin,mix,max,ceil,random} from './math.js'
import {MAT,surface} from './kit.js'
import {common,lit,uniform} from './light.js'
import {stone,sides} from './ornaments.js'

const waterVertex=common+`
varying vec3 P;
varying vec2 st;
uniform float speed;
void main(){
 st=uv;
 vec3 p=position;
 float wave=sin(p.x*5.71+p.z*2.+t*3.6)+.4*sin(p.x*11.32-t*4.52+p.z);
 p.z+=.037*wave*uv.y;
 p.y+=.033*wave*(1.-uv.y);
 p.x+=.026*wave;
 P=p;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const falls=lit+`
varying vec3 P;
varying vec2 st;
uniform float speed;
void main(){
 vec2 uv=st;
 float v=uv.y;
 float run=sqrt(v+.013);
 float phase=t*speed;
 vec2 coord=vec2(P.x*1.91+P.z*.053,run*1.146-phase*.65);
 vec3 noise=texture(noiseMap,coord*vec2(.29,.17)).rgb;
 vec3 fine=texture(noiseMap,coord*vec2(.78,.224)+vec2(0.,phase*-.016)).rgb;
 vec3 flow=texture(noiseMap,vec2(P.x*.146,t*.035-P.y*.033)).rgb;
 float band=sin(P.x*14.21+P.y*.54+noise.b*2.);
 float ribs=texture(noiseMap,vec2(P.x*.63,.008*phase-.032*v)).b;
 float foam=smoothstep(.59,.84,noise.g*.55+fine.b*.29+ribs*.23+band*.09);
 float edge=smoothstep(.437,.491,abs(st.x-.5)+.107*(flow.b-.5));
 float lip=1.-smoothstep(0.,.147,v+.048*(noise.g-.5));
 float surf=smoothstep(.701,1.03,v+noise.g*.167+fine.g*.051);
 vec3 body=mix(water,shallow,.689);
 body=mix(body,vec3(.635,.907,1.),.36+.32*season.w);
 body*=.935+noise.b*.187;
 body=mix(body,vec3(.817,.95,1.),ribs*.671+foam*.37);
 float sh=shade(P,vec3(0.,.6,.8));
 body=mix(body,vec3(1.),sat(foam+edge+lip*.93+surf+smoothstep(.54,.73,flow.g)*.36));
 body*=mix(vec3(.826,.888,.951),vec3(1.),sh)*mix(vec3(1.),vec3(.363,.508,.86),night);
 gl_FragColor=vec4(fog(body,P),1.);
}`
const pool=lit+`
varying vec3 P;
varying vec2 st;
uniform float speed;
void main(){
 vec3 n=texture(noiseMap,P.xz*vec2(.08,.162)+t*vec2(.004,.012)).rgb;
 vec3 p=texture(noiseMap,P.xz*vec2(.18,.326)+t*vec2(-.011,-.01)).rgb;
 vec3 col=mix(water,shallow,(n.g*.4+p.b*.41)+.33);
 col=mix(col,vec3(.92,.98,1.),smoothstep(.616,.82,n.b*.45+p.g*.71));
 float r=length(st-.5);
 col=mix(col,vec3(1.),smoothstep(.387,.512,r+n.g*.042)*.8);
 col*=mix(vec3(.79,.844,.862),vec3(1.),shade(P,vec3(0.,1.,0.)))*mix(vec3(1.),vec3(.41,.48,.8),night);
 gl_FragColor=vec4(fog(col,P),1.);
}`
function custom(world,g,frag,speed=1){
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...world.weather.u,speed:uniform(speed)},vertexShader:waterVertex,fragmentShader:frag,side:T.DoubleSide}))
 m.renderOrder=3
 world.waters.push(m)
}
export function rockPool(world,x,y,z,rx,rz){
 const g=surface(56,7,(u,v)=>{
  const a=u*TAU
  return [x+rx*cos(a)*v,y,z+rz*sin(a)*v,1,.5+cos(a)*v*.5,.5+sin(a)*v*.5]
 })
 custom(world,g,pool)
}
export function curtain(world,x,y,z,w,drop,run,seed=234,speed=1){
 const r=random(seed),segments=ceil(w*13)
 const g=surface(segments,24,(u,v)=>{
    const s=Math.pow(v,.59)
    const x0=(u-.5)*w
    const dx=sin(x0*7.172)*.062+cos(x0*12.5)*.023
    const y0=y-drop*v+.061*sin(x0*7.31)*(1-v)
    const z0=z+run*s+dx+(z>36?.632*sin(s*PI):0)
    return [x+x0*(.91+v*.136)+.041*sin(v*4.8+x0*3.25),y0,z0]
 })
 custom(world,g,falls,speed)
 const landing=y-drop
 world.mist.push({x,y:landing,z:z+run,w:w*1.04,h:.701,n:13})
 world.falls.push({x,y,z,w,drop,run,speed})
 const b=world.kit.root
 // The line of turbulence below each curtain catches sunlight.
 const lumps=[]
 for(let i=0;i<w*5;i++){
  const d=r(.182,.435)
  const u=x+r(-.56,.56)*w
  const a=b.at(u,landing+.127,z+run+r(-.223,.334))
  a.put('puff',0,0,0,d*1.17,d*.682,d*.97,'eafbff',r(TAU),{kind:MAT.skin,wind:.036})
  if(i%3===0){
    const k=a.joint()
    k.pea(0,0,0,d*.791,d*.429,d,'e1f8ff')
    lumps.push({node:k.node,y:landing+.141,phase:r(TAU)})
  }
 }
 world.updates.push(()=>{for(const {node,y,phase} of lumps){
   node.position.y=y+.076*sin(phase+world.weather.time*3.54)
   node.scale.setScalar(.935+.163*sin(phase+world.weather.time*3.237))
 }})
 for(let i=0;i<4;i++){
  world.ripples.push({x:x+(i/4-.375)*w,y:landing+.176,z:z+run+.18,radius:1.21,offset:i*.63})
 }
}
export const rocks=['6c676b','857566','827872','6f6e65','6e7674','8a8178','a7988b','635e61']
export function boulder(world,x,y,z,w,h,d,r,col=r.pick(rocks),moss=true){
 const b=h>.51?world.kit.root.cut(x,y+h*.392,z,Math.max(w,h*.751,d)*.863):world.kit.root
 const yaw=r(TAU)
 b.put(w>1.3?'rock':'stone',x,y,z,w,h,d,col,[r(-.13,.13),yaw,r(-.125,.125)],stone)
 if(moss){
  const cover=r.pick(['77a247 5e942b 7b9332 edf5ff','91b04a 6e9724 9c9435 d8e9fe','5a842e 418438 648436 dee9f2'])
  b.put('lime',x,y+h*.775,z,w*r(.588,.792),h*.287,d*r(.514,.688),cover,yaw,{kind:16})
 }
 world.land.shade(x,z,w*1.49,d*1.449,.67,yaw)
}
export function waterfalls(world){
 const {land,kit}=world
 const r=random(4019)
 rockPool(world,-14.12,7.996,-16.33,2.754,1.625)
 // Displaced side streams of unequal widths split around a shelf of mossy rock.
 curtain(world,-14.186,8.031,-15.048,3.394,4.559,2.143,777,.96)
 curtain(world,-16.295,8.026,-15.061,.426,4.552,2.243,141,1.14)
 rockPool(world,-14.201,3.538,-12.657,2.409,1.046)
 curtain(world,-15.378,3.578,-11.761,2.048,3.659,2.6)
 curtain(world,-13.448,3.581,-11.795,1.511,3.679,2.214,734,.84)
 curtain(world,-12.358,3.563,-11.92,.356,3.648,2.133,143,.96)
 for(const s of sides){
  for(let i=0;i<33;i++){
    const u=r()
    let x=-14.17+s*(r(2.526,4.938)+.245*sin(u*12)),z=mix(-9.4,-15.57,u)
    const y=land.y(x,z)-r(.357,.738)
    const w=r(.42,1.239)
    boulder(world,x,max(-.33,y),z,w,r(.926,2.31),w*r(.667,1.2),r)
  }
  for(let i=0;i<11;i++){
    const x=-14.13+s*r(2.02,3.96),z=r(-18.13,-14.94)
    boulder(world,x,7.507,z,r(.41,1.047),r(.654,1.417),r(.43,1.205),r)
  }
 }
 for(let i=0;i<10;i++){
   const x=-14.34+r(-.25,.23),w=r(.175,.411)
   boulder(world,x,r(-.05,.418),r(-9.486,-8.891),w,r(.374,.79),w,r)
 }
 for(let i=0;i<12;i++){
  const k=kit.root.at(-14.15+r(-2.23,2.23),.026,-8.67+r(-.344,.934))
  k.pea(0,0,0,r(.174,.497),.039,.16,'d3f2f7',r(TAU),{wind:.041})
 }
 land.reserve(-14.13,-13.376,6.858,8.838)
 land.block(-14.13,-13.376,6.331,8.442)
 // A small gilded catch pool projects past the lip of the round stand.
 const tray=kit.root.at(12.27,-4.359,43.53,.274)
 tray.put('round',0,-.75,0,3.113,1.148,1.844,'572633')
 tray.put('round',0,-1.293,0,3.15,.165,1.917,'e3a240',0,{kind:MAT.gold})
 tray.put('round',0,-.239,0,3.18,.301,1.888,'e89e32',0,{kind:MAT.gold})
 tray.put('round',0,-.158,0,2.94,.187,1.693,'3296a1')
 rockPool(world,12.239,-4.406,43.445,2.773,1.292)
 curtain(world,12.12,.052,39.431,3.63,4.409,4.33,445,.873)
 for(const side of sides)for(let i=0;i<4;i++){
   const x=12.021+side*(2.23+.713*i),z=42.9*Math.sqrt(1-(x/47)**2)
   boulder(world,x,-1.834,z-.44,r(.754,1.01),r(1.815,2.27),r(.687,1.01),r,undefined,false)
   boulder(world,x,-.108,z-.97,r(.699,1.124),r(.563,1.302),r(.859,1.213),r)
   boulder(world,x-.233*side,.088,z-1.849,r(.39,.71),r(.31,.63),r(.48,.926),r)
 }
}
