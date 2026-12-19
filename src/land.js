import * as T from 'three'
import {vec,sin,cos,PI,clamp,mix,smooth,noise,fbm,abs,min,max,oval,sdfRect,smin,smax,sq,norm,floor,ceil} from './math.js'

export const N=512, EXT=50, STEP=EXT*2/N, RX=47, RZ=43
const stride=N+1, size=stride*stride
export const rim=(x,z)=>norm(x/RX,z/RZ)
export const streamX=z=>6.35+4.8*smooth(15,25,z)+3.3*smooth(23,30,z)-2.6*smooth(30,42,z)+.72*sin((z-9)*.7)
export const brookZ=x=>3.3+1.65*sin((x+23)*-.37)+.34*sin(x*.8)
export const villageY=1.32
export const regions={
 castle:[13.6,-20,6.8], onsen:[-28,-8,3.65], peak:[-4.5,-35.2,19.5],
 falls:[-14.2,-13,7.75], overlook:[26,11.5,3.45], temple:[-25,-21,7.1],
 grove:[28,-20,5.6], pier:[-1.5,11.2,1.05]
}

const pathways=[
 [2.55,[0,31],[-.45,25.2],[.15,20.4],[0,16.4],[-1.5,13.75],[-1.55,12]],
 [2.24,[-.1,16.4],[3,14.8],[6,14.3],[10,14.3],[13.8,14.2],[17.8,12],[19.5,9.5],[19.6,4],[18.8,-2.8],[16.4,-6.5],[14.7,-8.3],[14.7,-14.75]],
 [1.58,[-1.45,13.75],[-6.6,13.55],[-11.9,11.1],[-15.8,8.3],[-19,6.35],[-19,2],[-19,-2.4],[-19,-6.8],[-20.4,-9.3]],
 [2.1,[-19,6.3],[-23.8,7.55],[-27.4,8.6],[-30,9.7],[-34.5,10.3]],
 [1.78,[-30,9.7],[-30,5],[-30,.8],[-30,-1.4],[-29,-3.2],[-28,-4.8]],
 [1.65,[-19,-2.4],[-22,-2.45],[-26.1,-1.25],[-30,-1.4],[-33.7,-2.8]],
 [1.48,[-20.4,-9.3],[-22,-10.1],[-24.5,-8.7],[-25.5,-6.4],[-28,-4.8]],
 [1.42,[-29,-5],[-31.45,-8.6],[-31,-13.3],[-27,-17.7],[-25,-19.5]],
 [1.35,[-24,-8.7],[-23,-12],[-22,-15.7],[-24,-18.9],[-25,-19.5]],
 [1.5,[-28,8.9],[-26.45,12.4],[-23.8,16],[-19,18.4],[-16.9,22.8],[-14.9,25.35],[-11.45,26.7]],
 [1.85,[0,21.9],[-3.4,21.75],[-10,20],[-14.5,17.3],[-15.8,8.3]],
 [1.48,[-14.3,17.3],[-19,18.4],[-24.5,21.5],[-28.7,24.65]],
 [2.08,[.05,26.9],[-5.9,26.95],[-10,26.8],[-14.4,29.15],[-16.2,31.8],[-18.6,33.45]],
 [1.45,[0,30],[-1,33.2],[-5.2,36.8],[-10,36.3],[-16.2,31.8]],
 [1.72,[0,30],[2,33.9],[5.55,35],[9.34,34.4]],
 [1.65,[.1,26.9],[4.5,26.25],[8.7,25.4],[14.5,25.4],[17.65,25.4],[21.2,24.8],[23.5,21.35],[23.5,16.8],[25.7,14.7]],
 [1.52,[17.6,25.4],[17.65,21.65],[15.35,18.8],[13.8,14.2]],
 [1.65,[10.25,14.3],[12.1,10.4],[13.8,7.4],[14.1,4.2],[13.6,1.5],[13.8,-2.8],[14.7,-5.9],[16.4,-6.5]],
 [1.68,[13.9,5.4],[16,5.35],[19.6,5.3],[23.5,5.2],[29,4.4],[33.4,2.35],[37.7,2.4]],
 [1.92,[19.5,.4],[23.8,.5],[27.1,-.7],[31.45,-1.3],[34.5,-1.5]],
 [1.63,[18.8,-2.8],[21,-6],[25.1,-7.8],[28.8,-8.4],[32,-8.3],[35.8,-8.3]],
 [1.72,[28.8,-8.4],[29.7,-12.3],[29.4,-15.8],[28,-18.2]],
 [1.45,[14.7,-14.75],[17.6,-14.9],[21.8,-16.1],[24.6,-17.6],[28,-18.2]],
 [1.55,[14.65,-14.8],[9.3,-14.8],[7.35,-16.7],[6.8,-19.3],[7.7,-23.4]],
 [1.75,[17.8,12],[21.55,12.5],[23.6,14.4],[25.7,14.7],[26.15,11.3]],
 [1.26,[25.7,14.7],[29.4,13.5],[32.2,9.6],[33.4,2.35]],
 [1.26,[14.7,-8.3],[10.6,-8.8],[7.6,-10.75],[3.25,-12.25],[.9,-13.6],[-4.5,-13.4],[-8.9,-12.4]],
 [1.3,[37.7,2.4],[39.2,-1],[39.15,-6],[35.8,-8.3]],
 [1.28,[-33.7,-2.8],[-37,-1.05],[-39,1],[-39,6],[-36,8.75],[-34.5,10.3]]
]
export const railWaypoints=[
 [0,1.83,30],[10,1.84,30.1],[18,1.97,28.7],[25.2,2.08,24.5],[32.2,2.15,18.6],[36.2,2.02,9],[36.45,1.98,0],[35.85,2.15,-6],[32.8,2.52,-12],[27.4,2.8,-16.6],[20,3,-20],[13.5,3.2,-20.4],[6.6,3.28,-18.6],[1,3.3,-16.5],[-6.7,3.40,-16.0],[-14,3.56,-17.75],[-21.5,3.48,-16.95],[-28.6,2.94,-13.3],[-34,2.35,-7],[-36.25,1.96,.2],[-35.75,1.96,7],[-31,1.93,14.4],[-23,1.88,21.5],[-14.7,1.84,27.3],[-8,1.81,29.8]
]
export const rail=new T.CatmullRomCurve3(railWaypoints.map(p=>vec(...p)),true)
rail.arcLengthDivisions=1600

export const bridges=[
 {x:6.46,z:14.3,l:8.25,w:2.48,angle:0,base:1.36,arch:1.08,red:true},
 {x:12,z:25.4,l:8.2,w:2.18,angle:0,base:1.42,arch:.48,red:false},
 {x:-19,z:1.55,l:7.7,w:2.2,angle:-PI/2,base:1.34,arch:.66,red:false},
 {x:-30,z:4.48,l:7.75,w:2.06,angle:-PI/2,base:1.37,arch:.55,red:true},
 {x:-39,z:3.1,l:6.15,w:1.47,angle:-PI/2,base:1.46,arch:.15,red:false}
]
export const bridgeY=(b,d)=>b.base+b.arch*max(0,1-sq(d*2/b.l))
export function bridgeAt(x,z,pad=0){
 for(const b of bridges){
   const u=b.angle===0?x-b.x:z-b.z,v=b.angle===0?z-b.z:b.x-x
   if(abs(u)<b.l*.5+pad&&abs(v)<b.w*.5+pad)return {bridge:b,h:bridgeY(b,u),u,v}
 }
}
export function lakeEdge(x,z){
 let d=(oval(x,z,-2.1,.75,14.32,10.52)-1)*11.4
 d=smin(d,(oval(x,z,-4.5,-6.5,8.55,5.28)-1)*5.7,3.44)
 d=smin(d,(oval(x,z,-12.5,-4.14,5.2,5.62)-1)*5,2.65)
 d=smin(d,(oval(x,z,-13.8,-8.4,3.9,3.22)-1)*3.5,2)
 d=smin(d,max(6.7-z,abs(x-streamX(z))-1.84-.22*sin(z*.65)),3.8)
 d=smin(d,max(x+12.6,-42.3-x,abs(z-brookZ(x))-1.48-.33*sin(x*.96)),2.7)
 return d+fbm(.26*x+17,.26*z)*.69+.12*noise(x*1.9,z*1.7)
}

function terrace(x,z,cx,cz,w,d,r,e=1.5,j=0){return 1-smooth(-e*.5,e*.5,sdfRect(x,z,cx,cz,w,d,r)+j)}
function mountain(x,z,cx,cz,rx,rz,h,g,shape=1.32) {
 const d=oval(x,z,cx,cz,rx,rz)
 return h*powPositive(1-d+.105*g,shape)
}
function powPositive(x,p){return x<=0?0:Math.pow(x,p)*smooth(0,.3,x)}

// Cross sections of the valley are generated once. Drawing, collisions, foot placement,
// foam, and the reflection shader all share this same height field.
function elevation(x,z,edge,pd,rd,ry) {
 const t=fbm(x*.162-8,z*.153),f=fbm(x*.46,z*.49),w=t+.44*f
 let h=villageY+.21*t+.067*f
 h+=terrace(x,z,-27,-10,7.4,6.8,3.8,3.85,.42*w)*2.33
 h+=terrace(x,z,26.69,12.314,3.71,4.32,3.11,2.35,.5*w)*2.13
 const a=terrace(x,z,13.8,-20.25,8.4,7.15,3.35,2.8,.55*w)
 const c=terrace(x,z,13.85,-20.35,9.65,8.54,4.6,4.32,.75*w)
 h+=3.4*a+2.08*c
 h+=terrace(x,z,28.2,-20.7,6.2,6.9,4.6,3.8,.55*w)*4.28
 // Two separate rock shelves catch the streams below the temple.
 const l=terrace(x,z,-14.4,-17.55,6.7,6.38,3.25,1.68,.26*f)
 h+=l*2.05+terrace(x,z,-15,-19.86,6.34,5.62,3.27,1.84,.3*w)*4.38
 const g=fbm(x*.24+34,z*.23+6)+.4*t+.32*f
 let peak=0
 if(z<-3){
   peak=max(
    mountain(x,z,-33,-19,12,10,7.5,g),mountain(x,z,-20.7,-28.4,11.3,13.4,12,g),
    mountain(x,z,-13.7,-26.7,8.7,9.4,10.3,g),
    mountain(x,z,5,-30,13,11,9.3,g),mountain(x,z,18,-30,12,12,10.1,g),
    mountain(x,z,23,-25.8,9,9.7,7.6,g),mountain(x,z,33.7,-17.8,7.7,11.5,6.7,g))
   peak*=1.04+.21*g
   h=smax(h,peak+.52,1.15)
   h=mix(h,7.1+t*.12,terrace(x,z,-25.8,-21.4,5.6,5.26,3.3,3.34,.51*w))
 }
 if(x<-11||z>11||x>11){
  peak=max(mountain(x,z,-40.5,-7.7,8.5,12.5,5.6,g),mountain(x,z,-41.2,9.9,10,10,5,g),
    mountain(x,z,-28.6,26.3,12,9,4.7,g),mountain(x,z,28,25.5,10,8,4.9,g),
    mountain(x,z,40.1,10.3,7,11,4.6,g),mountain(x,z,40.4,-10.5,7,8,5.9,g),
    mountain(x,z,-16.2,35.5,11,9,3.2,g))
  h=smax(h,peak+.38,1)
 }
 // The approaches to high places always have a gently graded trail.
 const ramp=(cx,cz,hw,hl,y,fall=1.2)=>{h=mix(h,y,smooth(fall,-.38,sdfRect(x,z,cx,cz,hw,hl,.7)))}
 if(z<-6){
  ramp(14.7,-11.45,1.35,4.28,mix(1.33,6.8,clamp((-z-7.35)/7.34)),1.24)
  ramp(13.6,-19.8,6.15,5.06,6.8,.68)
  ramp(24,-16.93,4.15,1.36,mix(6.8,5.6,smooth(20,27,x)),1.3)
  ramp(29.2,-13.67,1.45,4.23,mix(1.39,5.6,clamp((-z-9.6)/6.55)))
  ramp(-30.65,-14.72,1.93,4.18,mix(3.65,7.08,smooth(10.6,18.8,-z)))
  ramp(-22.72,-14.65,1.7,4.1,mix(3.65,7.08,smooth(10.9,18.3,-z)))
  ramp(-2.9,-13.35,5.93,1.6,1.45+.17*t,1)
 }
 if(z>9)ramp(23,13.6,3.1,1.69,mix(1.38,3.45,smooth(19.8,25.9,x)),1.01)
 if(z<-1&&x<-24)ramp(-29,-3,1.52,2.49,mix(1.32,3.65,smooth(1.4,5.7,-z)))
 if(rd<2.5&&h<ry+.4&&z>-14.6&&!(x<-19&&x>-31&&z<-8.5)&&!(x>23&&x<33&&z<-11))
   h=mix(h,ry-.205,smooth(2.24,.64,rd))
 // Softly roll down to the lake. At the outer lip the ground becomes a vertical escarpment.
 h=mix(-1.37+.14*f,h,smooth(-1.9,1.54,edge))
 if(z<-9.3&&z>-14.1&&x<-9.4&&x>-18.2)h=mix(h,3.24,smooth(-9.85,-11.54,z)*smooth(-14.06,-13.24,z)*smooth(4.2,2.2,abs(x+14)))
 if(z>-1&&z<40&&x<0&&edge>1.4&&pd<.4&&h<1.5)h=mix(h,1.32,.5*smooth(.4,-.45,pd))
 for(const b of bridges) {
  const u=abs(b.angle===0?x-b.x:z-b.z),v=abs(b.angle===0?z-b.z:b.x-x)
  if(u<b.l*.5+1.7&&v<b.w*.5+1) h=mix(h,b.base-.025,smooth(1.61,.12,abs(u-b.l*.5))*smooth(b.w*.5+1,b.w*.5,v))
 }
 if(z>17&&x>18)h=max(h,.67+4.884*terrace(x,z,26.43,24.08,3.872,3.826,2.756,2.541,w*.412)-.312)
 if(x<-22&&x>-38&&z<-7)h=max(h,.811+4.751*terrace(x,z,-29.131,-13.14,4.329,3.24,2.118,3.361,w*.376))
 if(x<-24&&x>-34&&z<-5&&z>-11){
   const bench=terrace(x,z,-28.45,-7.345,3.181,2.946,1.076,1.389)
   h=mix(h,3.624,bench)
 }
 const rad=rim(x,z)
 h=mix(h,min(h,1.26+.85*t+.54*f),smooth(.919,.987,rad))
 return mix(h,-3.94,smooth(.978,1.001,rad+.004*t))
}

export class Land {
 constructor(){
  this.ys=new Float32Array(size)
  this.edges=new Float32Array(size)
  this.paths=new Float32Array(size).fill(12)
  this.rails=new Float32Array(size).fill(12)
  this.railY=new Float32Array(size)
  this.ao=new Uint8Array(size).fill(255)
  this.obstacles=[]; this.plots=[]; this.walkable=[];this.trails=[]
  this.decals=[]
  for(const [width,...points] of pathways){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>vec(x,0,z)))
    this.stroke(curve,width/2,this.paths)
    this.trails.push({width,curve})
  }
  this.stroke(rail,0,this.rails,this.railY)
  for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
    const x=i*STEP-EXT,z=j*STEP-EXT
    this.edges[k]=lakeEdge(x,z)
    this.ys[k]=elevation(x,z,this.edges[k],this.paths[k],this.rails[k],this.railY[k])
  }
 }
 stroke(curve,r,dist,height){
  const n=ceil(curve.getLength()*2.4), points=curve.getSpacedPoints(n)
  for(let m=0;m<n;m++){
   const a=points[m], b=points[m+1], dx=b.x-a.x,dz=b.z-a.z
   const f=1/(dx*dx+dz*dz),d=(r+4.8)/STEP,u=(a.x+EXT)/STEP,v=(a.z+EXT)/STEP
   for(let j=max(0,floor(v-d));j<=min(N,v+d);j++)
    for(let i=max(0,floor(u-d)),idx=j*stride+i;i<=min(N,u+d);i++,idx++){
     const x=i*STEP-EXT-a.x,z=j*STEP-EXT-a.z,t=clamp((x*dx+z*dz)*f)
     const sd=norm(x-dx*t,z-dz*t)-r
     if(sd<dist[idx]){dist[idx]=sd;if(height)height[idx]=mix(a.y,b.y,t)}
    }
  }
 }
 sample(arr,x,z){
  const u=clamp((x+EXT)/STEP,0,N-.0001),v=clamp((z+EXT)/STEP,0,N-.0001)
  const i=floor(u),j=floor(v),k=i+j*stride
  return mix(mix(arr[k],arr[k+1],u-i),mix(arr[k+stride],arr[k+stride+1],u-i),v-j)
 }
 // An upper surface for sculpted mountains which don't share the ground
 // tessellation. Rasterize once, so the lens and feet query the same mesh.
 traceSurface(geometry){
   const pixels=this.heights??=this.ys.slice()
   const p=geometry.attributes.position.array,indices=geometry.index.array
   for(let j=0;j<indices.length;j+=3){
     const a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3
     const x=(p[a]+EXT)/STEP,z=(p[a+2]+EXT)/STEP
     const ux=(p[b]-p[a])/STEP,uz=(p[b+2]-p[a+2])/STEP
     const vx=(p[c]-p[a])/STEP,vz=(p[c+2]-p[a+2])/STEP
     const det=ux*vz-vx*uz
     if(abs(det)<.000001)continue
     const x0=max(0,ceil(x+min(0,ux,vx))),x1=min(N,x+max(0,ux,vx))
     const z0=max(0,ceil(z+min(0,uz,vz))),z1=min(N,z+max(0,uz,vz))
     for(let i=x0;i<=x1;i++)for(let k=z0;k<=z1;k++){
       const u=((i-x)*vz-(k-z)*vx)/det,v=((k-z)*ux-(i-x)*uz)/det
       if(min(u,v,1-u-v)<-.00001)continue
       const id=i+k*stride
       pixels[id]=max(pixels[id],(1-u-v)*p[a+1]+u*p[b+1]+v*p[c+1])
     }
   }
 }
 relief(x,z){return this.sample(this.heights||this.ys,x,z)}
 y(x,z){return this.sample(this.ys,x,z)}
 path(x,z){return this.sample(this.paths,x,z)}
 rail(x,z){return this.sample(this.rails,x,z)}
 edge(x,z){return this.sample(this.edges,x,z)}
 slope(x,z,r=.36){return norm(this.y(x+r,z)-this.y(x-r,z),this.y(x,z+r)-this.y(x,z-r))/(r*2)}
 deck(x,z,y,w,d,yaw=0,kind='wood'){
   this.walkable.push({x,z,y,hw:w/2,hl:d/2,c:cos(yaw),s:sin(yaw),kind})
 }
 floor(x,z){
   const b=bridgeAt(x,z)
   if(b)return {y:b.h,kind:'wood'}
   for(const d of this.walkable){
    const u=(x-d.x)*d.c-(z-d.z)*d.s,v=(z-d.z)*d.c+(x-d.x)*d.s
    if(abs(u)<=d.hw&&abs(v)<=d.hl)return {y:typeof d.y==='function'?d.y(u,v):d.y,kind:d.kind}
   }
   const y=this.y(x,z)
   return {y,kind:this.rail(x,z)<.72?'rail':y<.42?'shore':this.path(x,z)>.1?'grass':'path'}
 }
 reserve(x,z,w,d=w,yaw=0){
  this.plots.push({x,z,hw:w/2,hl:d/2,c:cos(yaw),s:sin(yaw)})
 }
 occupied(x,z,pad=0){
  for(const p of this.plots){
   const a=x-p.x,b=z-p.z
   if(abs(a*p.c-b*p.s)<p.hw+pad&&abs(b*p.c+a*p.s)<p.hl+pad)return true
  }
  return false
 }
 block(x,z,w,d=0,yaw=0){
   this.obstacles.push({x,z,r:d?0:w,hw:w*.5,hl:d*.5,c:cos(yaw),s:sin(yaw),reach:d?(w+d)*.5:w})
 }
 shade(x,z,rx,rz=rx,strength=.48,yaw=0,square=false){
   const d=(rx+rz)/STEP,u=(x+EXT)/STEP,v=(z+EXT)/STEP, c=cos(yaw),s=sin(yaw)
   for(let j=max(0,floor(v-d));j<=min(N,v+d);j++)
    for(let i=max(0,floor(u-d)),idx=j*stride+i;i<=min(N,u+d);i++,idx++){
     const a=((i-u)*c-(j-v)*s)*STEP/rx,b=((j-v)*c+(i-u)*s)*STEP/rz
     const length=square?max(abs(a),abs(b)):norm(a,b)
     if(length<1)this.ao[idx]=max(40,this.ao[idx]*(1-strength*sq(1-length*length)))
    }
 }
 texture(){
  const pixels=new Uint8Array(4*size)
  for(let i=0;i<size;i++){
    pixels[i*4]=clamp(this.paths[i]*.28+.5)*255
    pixels[i*4+1]=clamp(this.ys[i]*.25+.5)*255
    pixels[i*4+2]=this.ao[i]
    pixels[i*4+3]=clamp(this.rails[i]*.42)*255
  }
  const tex=new T.DataTexture(pixels,stride,stride)
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
 }
 geometry(){
  const p=new Float32Array(size*3),idx=[]
  for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
    const x=i*STEP-EXT,z=j*STEP-EXT
    p.set([x,this.ys[k],z],3*k)
    if(i<N&&j<N&&rim(x+.5*STEP,z+.5*STEP)<1.007){
     idx.push(k,k+stride,k+1,k+1,k+stride,k+stride+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
 }
}
