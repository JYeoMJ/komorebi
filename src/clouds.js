import * as T from 'three'
import {random,TAU,sin,cos,mix,clamp,noise,smooth,max,min,smin,norm} from './math.js'
import {common,uniform} from './light.js'

// Small volumes of rising moist air. Pack six little cloud sculptures and
// their sky occlusion into a single texture, with air between adjacent slabs.
function vault(){
 const w=64,h=30,d=38,N=6, data=new Uint8Array(w*h*d*N*2)
 const r=random(761)
 for(let n=0;n<N;n++){
  const blobs=[], height=n<3?.87:.588
  for(let i=0;i<8;i++){
   const x=(i/7-.5)*1.423, f=1-Math.abs(x)
   const size=mix(.14,.264,f)+r(-.048,.05)
   const rise=i===3||i===4?r(.8,1.36):r(.306,.94)
   const dy=height*f*rise*.22
   blobs.push([x,-.137+dy*.42,r(-.089,.088),size,r(.049,.124)+dy*.81,r(.83,1.16)*size])
  }
  for(let i=0;i<5;i++){
   const x=r(-.71,.71),s=r(.093,.272)
   blobs.push([x,r(-.22,-.106),r(-.298,.298),s,r(.055,.152),r(.098,.235)])
  }
  for(let k=0;k<d;k++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=(i+.5)/w*2-1,y=((j+.5)/h-.5)*.97,z=((k+.5)/d-.5)*1.247
   let dist=9
   for(const [a,b,c,rx,ry,rz] of blobs){
    const f=((x-a)/rx)**2+((y-b)/ry)**2+((z-c)/rz)**2
    if(f>2.81)continue
    dist=smin(dist,(Math.sqrt(f)-1)*min(rx,ry),.054)
   }
   if(dist>.13)continue
   const airy=noise(x*6.3+y*4.47,z*7.39-y*1.74)*.042+noise(y*9.1-x*13.6,z*19.+x*4.4)*.015
   const v=smooth(.085,-.047,dist+airy)*smooth(1.,.931,Math.abs(x))*smooth(.618,.536,Math.abs(z))*smooth(.48,.39,Math.abs(y))
   const off=(i+w*(j+h*(k+n*d)))*2
   data[off]=v*255
   data[off+1]=clamp(.735+y*1.74+.227*(dist*4+airy*7))*255
  }
 }
 const tex=new T.Data3DTexture(data,w,h,d*N)
 tex.format=T.RGFormat;tex.type=T.UnsignedByteType;tex.unpackAlignment=1
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
const vertex=common+`
attribute vec4 center, radius;
varying vec3 boxPt, from;
varying vec3 group;
void main(){
 float a=radius.w;
 mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
 vec3 offset=position*radius.xyz;
 boxPt=position;
 vec3 p=center.xyz+vec3((rot*offset.xz).x,offset.y,(rot*offset.xz).y);
 vec3 o=cameraPosition-center.xyz;
 o.xz=o.xz*rot;
 from=o/radius.xyz;
 group=vec3(center.w,radius.x,length(o));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment=common+`
precision highp sampler3D;
uniform sampler3D cloudMap;
varying vec3 boxPt,from,group;
void main(){
 vec3 ray=normalize(boxPt-from);
 vec3 inv=sign(ray)/max(abs(ray),vec3(.0001));
 vec3 farSide=(.5*sign(ray)+boxPt)*inv;
 float thickness=min(min(farSide.x,farSide.y),farSide.z);
 const int M=18;
 float dist=thickness/float(M);
 vec3 p=boxPt+.5-ray*(thickness-dist*(.365+ign(gl_FragCoord.xy)*.27));
 float a=0.,soft=0.;
 float idx=floor(group.x);
 float life=fract(group.x);
 for(int i=0;i<M;i++){
  vec3 st=p;
  st.y+=.021*sin(st.z*6.2+t*.111+idx)*sin(st.x*9.2+idx-t*.13);
  st.z=(clamp(st.z,.015,.985)+idx)/6.;
  vec2 cloud=texture(cloudMap,st).rg;
  float w=cloud.r*dist*9.3*(1.-a);
  soft+=w*cloud.g;
  a+=w;
  if(a>.994)break;
  p+=ray*dist;
 }
 if(a<.007)discard;
 float scatter=soft/max(a,.03);
 vec3 underside=mix(mix(haze,top,.49),vec3(.76,.83,.9),.21*(1.-night));
 vec3 sunlit=mix(mix(vec3(1.,.983,.92),horizon,.39)*1.06,vec3(.592,.635,.91),night);
 vec3 cloudColor=mix(underside,sunlit,smoothstep(.094,.96,scatter));
 cloudColor+=.114*smoothstep(.58,.9,scatter)*vec3(.96,.71,.427)*(1.-night);
 cloudColor=mix(cloudColor,haze,.064);
 float strength=life*smoothstep(.72,1.627,group.z/group.y);
 gl_FragColor=vec4(cloudColor,a*strength);
}`

export function clouds(world){
 const r=random(5412),u=world.weather.u
 const puffs=[]
 for(let i=0;i<46;i++){
   const ring=i<28?0:i<39?1:2
   const angle=i*2.39996+r(-.28,.28),rad=ring===0?r(1.24,2.35):ring===1?r(1.11,1.48):r(.812,1.067)
   const y=ring===0?r(-18,5):ring===1?r(-10.7,7.4):r(9.97,15)
   const width=ring===0?r(14,42):ring===1?r(9,21):r(7,13)
   const height=width*r(.237,.576),breadth=width*r(.39,.721),yaw=1.52-angle+r(-.65,.72)
   puffs.push({angle,rad,y,width,height,breadth,yaw,ring,id:Math.floor(r(6)),speed:r(.001,.00281),opacity:r(.639,.937)})
 }
 for(let i=0;i<6;i++){
   const width=r(7,13)
   puffs.push({angle:i*2.39996,rad:r(.536,.844),y:r(11.84,17.46),width,height:width*.328,breadth:width*.498,
    yaw:r(TAU),ring:3,id:Math.floor(r(6)),speed:r(.0084,.0132),opacity:r(.129,.226)})
 }
 const g=new T.InstancedBufferGeometry(),cube=new T.BoxGeometry()
 g.index=cube.index;g.setAttribute('position',cube.attributes.position)
 const centers=new T.InstancedBufferAttribute(new Float32Array(4*puffs.length),4)
 const sizes=new T.InstancedBufferAttribute(new Float32Array(4*puffs.length),4)
 g.setAttribute('center',centers);g.setAttribute('radius',sizes);g.instanceCount=puffs.length
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{...u,cloudMap:uniform(vault())},depthWrite:false,transparent:true,side:T.BackSide})
 const clouds=new T.Mesh(g,mat)
 clouds.frustumCulled=false;clouds.renderOrder=4
 world.studio.extras.add(clouds)
 world.updates.push(()=>{
  const eye=world.studio.camera.position,t=world.weather.time,far=u.overview.value
  for(const p of puffs){
   const a=p.angle+t*p.speed
   p.x=47*p.rad*cos(a);p.z=43*p.rad*sin(a)
   p.h=p.y+.371*sin(a*3+t*.119)
   p.d=(eye.x-p.x)**2+(eye.y-p.h)**2+(eye.z-p.z)**2
   const azimuth=(eye.x*p.x+eye.z*p.z)/max(1,norm(eye.x,eye.z)*norm(p.x,p.z))
   const cover=smooth(.57,.981,azimuth)*smooth(.567,.096,eye.y/max(1,eye.length()))
   p.alpha=p.ring===3?p.opacity*far:p.ring===2?far*.272:p.opacity*(1-.971*cover)
  }
  puffs.sort((a,b)=>b.d-a.d)
  let count=0
  for(const p of puffs)if(p.alpha>.01){
    centers.setXYZW(count,p.x,p.h,p.z,p.id+p.alpha)
    sizes.setXYZW(count,p.width,p.height,p.breadth,p.yaw-p.speed*t)
    count++
  }
  g.instanceCount=count
  sizes.needsUpdate=centers.needsUpdate=true
 })
}
