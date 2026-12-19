import * as T from 'three'
import {TAU,random,cos,sin,vec,min} from './math.js'
import {common,uniform} from './light.js'

// Hanaikada. Scattered spring petals collect in long, gently moving ribbons.
// The same flow carries smaller groups of maple leaves in the fall.
const driftVert=common+`
attribute vec4 seed,spin;
uniform vec4 wakes[6];
uniform vec2 birds[6];
varying vec2 st;
varying float spring;
varying vec4 hue;
vec2 pushAway(vec2 d,float r){
 float u=dot(d,d);
 return d*(max(0.,r*inversesqrt(.0004+u)-1.));
}
void main(){
 vec2 p=seed.xy;
 vec4 climate=seasonAt(p);
 float warm=climate.x+climate.z;
 spring=climate.x/max(.001,warm);
 float load=smoothstep(seed.w-.044,seed.w+.089,warm*mix(.247,1.,spring));
 if(load<.009){gl_Position=vec4(2.);return;}
 float flow=t*.234+spin.x;
 p.x+=sin(p.y*1.427+flow)*.189+sin(flow*.61+seed.x*.377)*.34;
 p.y+=cos(seed.x*.526+flow*.81)*.173+.123*sin(flow*.524+seed.z);
 float bend=0.;
 // The hull and successive positions of the stern cut a path through the
 // blossoms. The wake closes behind the oars, never ahead of them.
 for(int i=5;i>=0;i--){
    vec2 dir=wakes[i].zw;
    vec2 d=p-wakes[i].xy;
    vec2 off=d-dir*clamp(dot(d,dir),-.92,.92);
    vec2 shift=pushAway(off,(1.017-.101*float(i))*(.936+spin.y*.256));
    p+=shift;
    bend+=length(shift);
 }
 for(int i=0;i<6;i++){
    vec2 off=pushAway(p-birds[i],.279+spin.y*.263);
    p+=off;
    bend+=length(off);
 }
 float a=spin.z+t*(.116+.21*spin.y)+sin(flow+seed.z)*.462+bend*2.;
 float size=seed.z*mix(1.69,1.,spring)*load;
 vec2 offset=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*size);
 vec3 pos=vec3(p.x+offset.x,.023+.007*sin(t*2.+spin.z)+.022*position.x*cos(a*2.),p.y+offset.y);
 st=uv*.5;
 vec3 pink=mix(vec3(1.,.429,.625),vec3(1.,.915,.943),spin.w);
 vec3 red=mix(vec3(.968,.112,.028),vec3(1.,.681,.049),smoothstep(.457,.891,spin.w));
 vec3 col=mix(red,pink,spring);
 col*=mix(vec3(.956,.854,.899),vec3(.999,.962,1.018),spin.y);
 col*=mix(vec3(1.),vec3(.382,.478,.766),night);
 col+=.17*twilight*vec3(.821,.372,.133);
 hue=vec4(fog(col,pos),load*(.81+spin.w*.19));
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const driftFrag=`
uniform sampler2D motes;
varying vec2 st;
varying vec4 hue;
varying float spring;
void main(){
 vec4 a=texture(motes,st+vec2(0.,.5));
 vec4 b=texture(motes,st+vec2(.5,.5));
 vec4 c=hue*mix(a,b,spring);
 if(c.a<.041)discard;
 gl_FragColor=c;
}`

export function rafts(world){
 const {boat,fish,weather,land,studio}=world
 const r=random(641637),seed=[],spin=[]
 const add=(x,z,phase,size=1)=>{
   if(land.y(x,z)>-.004)return
   seed.push(x,z,r(.087,.192)*size,r(.001,.917))
   spin.push(phase+r(-.335,.335),r(),r(TAU),r())
 }
 // Quiet backwaters on the lee side of the lake and along the creek.
 for(const [x,z,w,d,count] of [
   [-11.89,4.47,2.55,1.18,470],[-8.567,7.1,3.17,.916,624],
   [4.67,7.341,3.28,1.14,538],[8.77,3.82,1.59,2.51,383],
   [4.76,-6.41,3.899,.77,352],[-14.418,-6.8,1.78,1.08,351],
   [-17.84,1.94,2.743,.661,374],[-4.77,-8.451,2.215,.881,327],
   [-2.09,5.33,1.967,.584,167],[6.793,14,.866,5.24,361]
 ]){
   const phi=r(TAU),lean=r(-.355,.355)
   for(let i=0;i<count;i++){
     const a=r(TAU),f=Math.pow(r(),.637),dx=w*f*cos(a)
     add(x+dx,z+d*f*sin(a)+lean*dx,phi)
   }
 }
 for(let i=0;i<2389;i++){
   const v=r(),a=TAU*v,x=v*25.17-16.55,z=2.69*sin(1.386*a+.36)+.284*cos(3.38*a)+.882
   const spread=r(-1,1)*r(.204,1.34)*(.863+.41*sin(4.9*a))
   add(x,z+spread,a*.248,1.007)
 }
 for(let i=0;i<1128;i++)add(r(-17,11),r(-10.2,9.8),r(TAU),1.18)
 const geo=new T.InstancedBufferGeometry(),base=new T.PlaneGeometry()
 geo.index=base.index
 for(const [k,a] of Object.entries(base.attributes))geo.setAttribute(k,a)
 geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),4))
 geo.setAttribute('spin',new T.InstancedBufferAttribute(new Float32Array(spin),4))
 geo.instanceCount=seed.length/4
 const wakes=Array.from({length:6},()=>new T.Vector4(boat.p.x,boat.p.z,sin(boat.yaw),cos(boat.yaw)))
 const birds=Array.from({length:6},()=>new T.Vector2())
 const u={...weather.u,wakes:uniform(wakes),birds:uniform(birds)}
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:driftVert,fragmentShader:driftFrag,depthWrite:false,transparent:true,side:T.DoubleSide})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.renderOrder=4
 studio.extras.add(mesh)
 let last=vec(boat.p.x,0,boat.p.z),since=0
 world.updates.push(dt=>{
   const p=boat.p
   since+=dt
   if(since>.284||last.distanceToSquared(p)>.44){
     for(let i=wakes.length-1;i>0;i--)wakes[i].copy(wakes[i-1])
     last.copy(p);since=0
   }
   wakes[0].set(p.x,p.z,sin(boat.yaw),cos(boat.yaw))
   for(const [i,b] of fish.ducks.entries())birds[i].set(b.wake.x,b.wake.z)
   mesh.visible=weather.weights[0]+weather.weights[2]>.016&&weather.u.overview.value<.933
   geo.instanceCount=Math.floor(seed.length/4*min(1,1.775-weather.u.overview.value))
 })
}
