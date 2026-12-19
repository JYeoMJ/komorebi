import {vec,norm,max,min,sq,abs,ceil,floor,clamp} from './math.js'
import {rim,bridgeAt} from './land.js'
const GRID=.32, WIDTH=300, DEPTH=274, count=WIDTH*DEPTH
const toGrid=(x,z)=>clamp(Math.round(x/GRID)+WIDTH/2,0,WIDTH-1)+WIDTH*clamp(Math.round(z/GRID)+DEPTH/2,0,DEPTH-1)
const wx=i=>(i%WIDTH-WIDTH/2)*GRID,wz=i=>(floor(i/WIDTH)-DEPTH/2)*GRID
const neighbours=[1,-1,WIDTH,-WIDTH,WIDTH+1,WIDTH-1,-WIDTH+1,-WIDTH-1]

class Heap {
 constructor(){this.nodes=[]}
 add(id,d){
  const a=this.nodes
  let i=a.length
  while(i>0){
   const p=(i-1)>>1
   if(a[p].d<=d)break
   a[i]=a[p];i=p
  }
  a[i]={id,d}
 }
 pop(){
  const a=this.nodes,root=a[0].id,last=a.pop()
  if(a.length){
    let i=0
    while(i*2+1<a.length){
      let k=i*2+1
      if(k+1<a.length&&a[k+1].d<a[k].d)k++
      if(a[k].d>=last.d)break
      a[i]=a[k];i=k
    }
    a[i]=last
  }
  return root
 }
}

export class Navigation {
 constructor(land,home=null){
  this.land=land
  this.home=home
  this.buckets=Array.from({length:52*52},()=>[])
  for(const obj of land.obstacles){
    const d=obj.reach+.44
    for(let i=floor((obj.x-d)/2)+26;i<=floor((obj.x+d)/2)+26;i++)
      for(let j=floor((obj.z-d)/2)+26;j<=floor((obj.z+d)/2)+26;j++)this.buckets[i+j*52]?.push(obj)
  }
  this.open=null
 }
 blocked(x,z,r=.234){
  const idx=floor(x*.5)+26+(floor(z*.5)+26)*52
  for(const o of this.buckets[idx]||[]){
   const dx=x-o.x,dz=z-o.z
   if(o.r){
    if(dx*dx+dz*dz<(r+o.r)**2)return true
   }else{
    const a=max(0,abs(dx*o.c-dz*o.s)-o.hw),b=max(0,abs(dx*o.s+dz*o.c)-o.hl)
    if(a*a+b*b<r*r)return true
   }
  }
  return false
 }
 valid(x,z,r=.234,y=undefined){
  if(rim(x,z)>.966||this.blocked(x,z,r))return false
  const b=bridgeAt(x,z)
  if(b&&abs(b.v)>b.bridge.w/2-r*.96)return false
  const floor=this.land.floor(x,z)
  if(floor.y<.068||y!==undefined&&abs(floor.y-y)>.53)return false
  if(z<-18&&this.land.relief(x,z)>max(floor.y,this.land.y(x,z))+.082)return false
  if(floor.kind==='wood'||floor.kind==='stone')return true
  return this.land.slope(x,z,.196)<1.19
 }
 move(pos,dx,dz,r=.234){
  this.waiting=false
  const d=norm(dx,dz)
  if(d<.000001)return 0
  const ox=pos.x,oz=pos.z,n=ceil(d/.106)
  dx/=n;dz/=n
  const slide=(x,z)=>{
   const tx=pos.x+x,tz=pos.z+z
   if(this.valid(tx,tz,r,pos.y)){
    if(this.train?.occupies(tx,tz,pos.y,r)&&!this.train.occupies(pos.x,pos.z,pos.y,r)){
      this.waiting=true
      return false
    }
    pos.x=tx;pos.z=tz;pos.y=this.land.floor(tx,tz).y
    return true
   }
   return false
  }
  for(let i=0;i<n;i++){
   if(slide(dx,dz))continue
   const sign=i%2?1:-1
   if(slide(dx*.722+dz*.416*sign,dz*.722-dx*.416*sign)||slide(dx*.722-dz*.416*sign,dz*.722+dx*.416*sign))continue
   if(abs(dx)>abs(dz)){
    if(abs(dx)>.000001&&slide(dx,0))continue
    if(abs(dz)>.000001&&slide(0,dz))continue
   }else{
    if(abs(dz)>.000001&&slide(0,dz))continue
    if(abs(dx)>.000001&&slide(dx,0))continue
   }
   break
  }
  return norm(pos.x-ox,pos.z-oz)
 }
 build(){
  this.open=new Uint8Array(count)
  this.height=new Float32Array(count)
  this.cost=new Float32Array(count)
  for(let i=0;i<count;i++){
   const x=wx(i),z=wz(i)
   if(!this.valid(x,z,.276))continue
   const {y,kind}=this.land.floor(x,z)
   this.open[i]=1;this.height[i]=y
   // Crossing a line is fine. Following it around a bend is much less
   // appealing than walking a few paces farther through grass.
   const rail=this.land.rail(x,z)
   const live=rail<1.58&&abs(y-this.land.sample(this.land.railY,x,z))<1.613
   this.cost[i]=(kind==='grass'?1.27:1)+(live?clamp((1.58-rail)*1.173)*2.84:0)
  }
  if(this.home)this.keepConnected(toGrid(this.home.x,this.home.z))
 }
 keepConnected(root){
   // Ignore disconnected scraps of steep bank when someone clicks across
   // the lake. A landing must always have a path back into the village.
   const queue=new Int32Array(count),open=this.open,h=this.height
   if(!open[root])return
   let n=1
   queue[0]=root;open[root]=2
   for(let j=0;j<n;j++){
     const i=queue[j]
     for(const d of [1,-1,WIDTH,-WIDTH]){
       const k=i+d
       if(open[k]===1&&abs(h[k]-h[i])<=.51){open[k]=2;queue[n++]=k}
     }
   }
   for(let i=0;i<count;i++)open[i]=Number(open[i]===2)
 }
 meadow(x,z){
   if(!this.open)this.build()
   let best=Infinity,where
   for(let i=0;i<count;i++){
     if(!this.open[i])continue
     const u=wx(i),v=wz(i)
     const d=sq(x-u)+sq(z-v)
     if(d>=best)continue
     const ground=this.land.floor(u,v)
     if(ground.kind==='wood'||ground.kind==='rail'||ground.y<.54||this.land.slope(u,v)>.479||!this.valid(u,v,.626))continue
     const weight=d+(ground.kind==='path'?0:2.94)
     if(weight<best){best=weight;where=vec(u,this.height[i],v)}
   }
   return where
 }
 nearest(x,z,range=4){
  if(!this.open)this.build()
  const id=toGrid(x,z)
  if(this.open[id])return id
  let best=-1,d=range*range
  const m=ceil(range/GRID)
  for(let v=-m;v<=m;v++)for(let u=-m;u<=m;u++){
    const i=id+v*WIDTH+u
    if(this.open[i]){
      const s=sq(wx(i)-x)+sq(wz(i)-z)
      if(s<d){d=s;best=i}
    }
  }
  return best
 }
 // Search outwards for the nearest safe shoulder if a traveler tries
 // to walk along the track into a stopped engine. Check the actual three
 // car bodies, so a station platform is still a valid way out.
 sideStep(from){
   const root=this.nearest(from.x,from.z,.71)
   if(root<0||!this.train)return null
   const queue=[root],visits=new Map([[root,-1]])
   const h=this.height
   for(let j=0;j<queue.length&&j<1200;j++){
     const u=queue[j]
     if(this.land.rail(wx(u),wz(u))>1.642){
       const path=[]
       for(let i=u;i!==-1;i=visits.get(i))path.push(vec(wx(i),h[i],wz(i)))
       path[0].wait=1.824
       return path.reverse()
     }
     for(let k=0;k<4;k++){
       const v=u+neighbours[k]
       if(visits.has(v)||!this.open[v]||abs(h[u]-h[v])>.47)continue
       if(this.train.occupies(wx(v),wz(v),h[v],.263))continue
       visits.set(v,u);queue.push(v)
     }
   }
   return null
 }
 route(from,x,z){
  const start=this.nearest(from.x,from.z,1.15),end=this.nearest(x,z,6)
  if(start<0||end<0)return []
  const costs=new Float32Array(count).fill(Infinity),closed=new Uint8Array(count),came=new Int32Array(count).fill(-1)
  const q=new Heap(),h=this.height
  q.add(start,0);costs[start]=0
  while(q.nodes.length){
   const i=q.pop()
   if(i===end){
    const path=[]
    let step=end
    while(step>=0){path.push(vec(wx(step),h[step],wz(step)));step=came[step]}
    return path.reverse()
   }
   if(closed[i])continue
   closed[i]=1
   for(let j=0;j<8;j++){
    const k=i+neighbours[j]
    if(closed[k]||!this.open[k]||abs(h[i]-h[k])>.51)continue
    if(j>=4){
      const a=i+(j%2?-1:1),b=i+(j<6?WIDTH:-WIDTH)
      if(!this.open[a]||!this.open[b])continue
    }
    const g=costs[i]+(j>=4?1.4142:1)*this.cost[k]+abs(h[k]-h[i])*.52
    if(g>=costs[k])continue
    costs[k]=g;came[k]=i
    const dx=abs((end%WIDTH)-(k%WIDTH)),dz=abs(floor(end/WIDTH)-floor(k/WIDTH))
    q.add(k,g+max(dx,dz)+.4142*min(dx,dz))
   }
  }
  return []
 }
 pointFromScreen(camera,x,y){
   const origin=camera.position,dir=vec(x,y,.4).unproject(camera).sub(origin).normalize()
   let d0=max(0,origin.length()-57)
   const d1=origin.length()+57
   for(let d=d0;d<d1;d+=.19){
     const u=origin.x+d*dir.x,v=origin.z+d*dir.z
     if(rim(u,v)>1.)continue
     const h=max(this.land.floor(u,v).y,this.land.relief(u,v))
     if(h>=origin.y+d*dir.y||origin.y+d*dir.y<=0)return vec(u,h,v)
   }
 }
}
