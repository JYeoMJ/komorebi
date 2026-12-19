import * as T from 'three'
import {vec,clamp,noise,toRGB,floor,max} from './math.js'

// All finishes are authored in display space. A row can carry four different pigments.
// Groups inherit a finish, an animation joint, and an optional camera cutaway volume.
export const MAT={plain:0,leaf:1,grass:2,gold:3,rock:4,glass:5,light:6,wood:7,tile:8,snow:9,
 fuji:10,petals:11,herb:12,cloud:13,print:14,skin:15,evergreen:16,ink:17,bright:18,ice:19,train:20,cloth:21,reed:22,window:23,lacquer:24}
const m=new T.Matrix4(),temp=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),up=vec(0,1,0)
const v=vec(),s=vec(),a=vec()
export function quaternion(rot){
 if(typeof rot==='number')return q.setFromAxisAngle(up,rot)
 if(rot.isQuaternion)return rot
 return q.setFromEuler(euler.set(rot[0]||0,rot[1]||0,rot[2]||0,'YXZ'))
}
function transform(x,y,z,sx,sy,sz,rot){
 return m.compose(v.set(x,y,z),quaternion(rot),s.set(sx,sy,sz))
}
export function surface(nu,nv,fn,flip=false){
 const pos=[],uv=[],tint=[],idx=[]
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const u=i/nu,v=j/nv,p=fn(u,v,i,j),k=j*(nu+1)+i
  pos.push(p[0],p[1],p[2]);uv.push(p[4]??u,p[5]??v)
  const c=p[3]??1
  if(Array.isArray(c))tint.push(...c);else tint.push(c,c,c)
  if(i<nu&&j<nv){
   if(!flip) idx.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)
   else idx.push(k,k+nu+1,k+1,k+1,k+nu+1,k+nu+2)
  }
 }
 return geometry(pos,idx,tint,uv)
}
export function geometry(p,idx,tint=null,uv=null){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 if(tint)geo.setAttribute('tint',new T.Float32BufferAttribute(tint,3))
 if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(idx)geo.setIndex(idx)
 geo.computeVertexNormals()
 return geo
}
function rounded(r=.1){
 const g=new T.BoxGeometry(1,1,1,3,3,3)
 const {position:p,normal:n}=g.attributes
 for(let i=0;i<p.count;i++){
   const pt=v.fromBufferAttribute(p,i),inner=.5-r
   a.set(Math.sign(pt.x),Math.sign(pt.y),Math.sign(pt.z)).multiplyScalar(inner)
   pt.set(Math.abs(pt.x)>.4?Math.sign(pt.x):0,Math.abs(pt.y)>.4?Math.sign(pt.y):0,Math.abs(pt.z)>.4?Math.sign(pt.z):0).normalize()
   n.setXYZ(i,pt.x,pt.y,pt.z)
   pt.multiplyScalar(r).add(a);p.setXYZ(i,pt.x,pt.y,pt.z)
 }
 return g
}
function pebble(n,d,seed,amp) {
 const g=new T.SphereGeometry(1,n,d)
 const {position:p,normal:no}=g.attributes
 for(let i=0;i<p.count;i++){
   const pt=v.fromBufferAttribute(p,i)
   const t=noise(pt.x*2+pt.y*1.73+seed,pt.z*2.3-pt.y*2.2)*amp
   pt.multiplyScalar(1+t)
   if(seed===7){pt.y=Math.sign(pt.y)*Math.pow(Math.abs(pt.y),.73);pt.x+=.19*pt.y}
   p.setXYZ(i,pt.x,pt.y,pt.z)
 }
 // Retain some of the sculpt's soft original normals.
 const old=no.clone()
 g.computeVertexNormals()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(no,i).lerp(a.fromBufferAttribute(old,i),.36).normalize()
  no.setXYZ(i,v.x,v.y,v.z)
 }
 return g
}
const primitive={
 box:()=>new T.BoxGeometry(),soft:()=>rounded(.085),pillow:()=>rounded(.235),
 orb:()=>new T.SphereGeometry(1,20,14),ball:()=>new T.SphereGeometry(1,12,8),
 pea:()=>new T.SphereGeometry(1,8,5),bud:()=>new T.SphereGeometry(1,6,4),seed:()=>new T.OctahedronGeometry(),
 stone:()=>pebble(9,6,7,.18),rock:()=>pebble(12,8,7,.19),puff:()=>pebble(10,7,1,.115),
 cloud:()=>pebble(16,11,12,.095),lime:()=>pebble(7,5,4,.15),
 cyl:()=>new T.CylinderGeometry(1,1,1,12),round:()=>new T.CylinderGeometry(1,1,1,24),
 rod:()=>new T.CylinderGeometry(1,1,1,7),stick:()=>new T.CylinderGeometry(1,1,1,5,1,true),
 trunk:()=>new T.CylinderGeometry(.67,1,1,8),stem:()=>new T.CylinderGeometry(.52,1,1,6,1,true),
 pot:()=>new T.CylinderGeometry(1,.73,1,12),cone:()=>new T.CylinderGeometry(.01,1,1,12),
 disk:()=>new T.CircleGeometry(1,20),ring:()=>new T.TorusGeometry(.932,.068,6,24),
 plane:()=>new T.PlaneGeometry()
}
const STRIDE=24
class Batch {
 constructor(name,dynamic,layer){
  this.name=name;this.dynamic=dynamic;this.layer=layer
  this.data=[];this.bind=[];this.zones=null
 }
 add(matrix,rig,pigment,gain,kind,wind,anchor,life,limit){
  const data=this.data,index=data.length
  const t=matrix.elements
  data.push(t[0],t[4],t[8],t[12],t[1],t[5],t[9],t[13],t[2],t[6],t[10],t[14],
   pigment,gain,kind,wind,anchor[0],anchor[1],anchor[2],anchor[3],life[0],life[1],life[2],life[3])
  if(rig)this.bind.push({index,rig,mat:matrix.clone(),plane:anchor[3]<0?anchor:null})
  if(limit||!rig) {
   this.limits??=[]
   this.limits.push(limit||0)
  }
 }
 create(source,material){
   const g=new T.InstancedBufferGeometry()
   g.index=source.index
   for(const key in source.attributes)g.setAttribute(key,source.attributes[key])
   const arr=new Float32Array(this.data)
   this.count=arr.length/STRIDE;this.data=null
   if(!this.dynamic&&this.count>56){
    // Pack nearby objects together so entire invisible groves can be skipped with a
    // frustum test per cell, without traversing gameplay objects every frame.
    const cells=new Map()
    source.computeBoundingSphere()
    const sph=source.boundingSphere
    for(let i=0;i<this.count;i++){
     const k=i*STRIDE,x=arr[k+3],y=arr[k+7],z=arr[k+11],limit=this.limits[i]
     const key=(floor(x/7)+16)+32*(floor(z/7)+16)+limit*2048
     let c=cells.get(key)
     if(!c){c={box:new T.Box3(),idx:[],limit};cells.set(key,c)}
     const r=(sph.radius+sph.center.length())*Math.sqrt(max(arr[k]**2+arr[k+4]**2+arr[k+8]**2,
       arr[k+1]**2+arr[k+5]**2+arr[k+9]**2,arr[k+2]**2+arr[k+6]**2+arr[k+10]**2))+.2
     c.box.expandByPoint(a.set(x-r,y-r,z-r));c.box.expandByPoint(a.set(x+r,y+r,z+r))
     c.idx.push(k)
    }
    this.zones=[]
    const packed=new Float32Array(arr.length)
    let start=0
    for(const c of cells.values()){
     const zone={sph:c.box.getBoundingSphere(new T.Sphere()),from:start,to:0,limit:c.limit,shown:true}
     for(const offset of c.idx){packed.set(arr.subarray(offset,offset+STRIDE),start);start+=STRIDE}
     zone.to=start;this.zones.push(zone)
    }
    arr.set(packed)
    this.packed=packed
   }
   this.limits=null
   this.stream=new T.InstancedInterleavedBuffer(arr,STRIDE)
   if(this.dynamic||this.zones)this.stream.setUsage(T.DynamicDrawUsage)
   ;['mx','my','mz','finish','anchor','life'].forEach((key,i)=>{
     g.setAttribute(key,new T.InterleavedBufferAttribute(this.stream,4,i*4,false))
   })
   g.instanceCount=this.count
   this.mesh=new T.Mesh(g,material)
   this.mesh.frustumCulled=false
   this.mesh.name=this.name
   this.mesh.renderOrder=this.layer==='leaves'?2:0
   return this.mesh
 }
 cull(frustum,eye,all){
  if(!this.zones)return
  let dirty=false
  for(const z of this.zones){
   const shown=all||frustum.intersectsSphere(z.sph)&&(!z.limit||z.sph.distanceToPoint(eye)<z.limit)
   if(z.shown!==shown){z.shown=shown;dirty=true}
  }
  if(!dirty)return
  let k=0
  for(const z of this.zones)if(z.shown){
    this.stream.array.set(this.packed.subarray(z.from,z.to),k)
    k+=z.to-z.from
  }
  this.mesh.geometry.instanceCount=k/STRIDE
  this.stream.needsUpdate=true
 }
 update(){
  if(!this.dynamic)return
  const d=this.stream.array
  for(const b of this.bind){
    const t=temp.multiplyMatrices(b.rig.matrixWorld,b.mat).elements
    const i=b.index
    if(b.plane){d[i+16]=b.plane[0];d[i+17]=b.plane[1];d[i+18]=b.plane[2]}
    d[i]=t[0];d[i+1]=t[4];d[i+2]=t[8];d[i+3]=t[12]
    d[i+4]=t[1];d[i+5]=t[5];d[i+6]=t[9];d[i+7]=t[13]
    d[i+8]=t[2];d[i+9]=t[6];d[i+10]=t[10];d[i+11]=t[14]
  }
  this.stream.needsUpdate=true
 }
}
const white=[1,1,1,1],noAnchor=[0,0,0,0]
export class Builder {
 constructor(kit,matrix=new T.Matrix4(),node=null,opts={}){this.kit=kit;this.mat=matrix;this.node=node;this.opts=opts}
 at(x=0,y=0,z=0,rot=0,scale=1,opts=null){
  const dims=typeof scale==='number'?[scale,scale,scale]:scale
  return new Builder(this.kit,this.mat.clone().multiply(transform(x,y,z,...dims,rot)),this.node,opts?{...this.opts,...opts}:this.opts)
 }
 style(o){return new Builder(this.kit,this.mat,this.node,{...this.opts,...o})}
 point(x,y,z){return vec(x,y,z).applyMatrix4(this.mat)}
 shelter(w,d,h){
   const base=this.point(0,0,0)
   this.kit.roofs.push({base,across:this.point(w*.5,0,0).sub(base),along:this.point(0,0,d*.5).sub(base),rise:this.point(0,h,0).y-base.y})
 }
 cut(x,y,z,r){const p=this.point(x,y,z);const id=this.kit.cutaways.push({p,r,alpha:1,hidden:false});return this.style({anchor:[p.x,p.y,p.z,id]})}
 // Local boxes let an eave hide independently of the wall it shelters.
 frame(x,y,z,w,h,d){
   const p=this.point(x,y,z)
   const inverse=this.mat.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).invert()
   const half=vec(w,h,d).multiplyScalar(.5)
   const box=new T.Box3(half.clone().negate(),half)
   const id=this.kit.cutaways.push({p,box,inverse,alpha:1,hidden:false})
   return this.style({anchor:[p.x,p.y,p.z,id]})
 }
 joint(x=0,y=0,z=0,rot=0,scale=1){
  const group=new T.Object3D()
  this.mat.clone().multiply(transform(x,y,z,scale,scale,scale,rot)).decompose(group.position,group.quaternion,group.scale)
  group.rotation.order='YXZ'
  ;(this.node||this.kit.skeleton).add(group)
  return new Builder(this.kit,new T.Matrix4(),group,this.opts)
 }
 put(key,x,y,z,sx,sy,sz,col,rot=0,opts){
  const b=opts?{...this.opts,...opts}:this.opts,{gain=1,kind=0,wind=0,anchor=noAnchor,life=white,limit=0,layer='solid'}=b
  const batch=this.kit.batch(key,!!this.node,layer)
  temp.multiplyMatrices(this.mat,transform(x,y,z,sx,sy,sz,rot))
  batch.add(temp,this.node,this.kit.pigment(col),gain,kind,wind,anchor,life,limit)
  return this
 }
 box(...args){return this.put('box',...args)}
 soft(...args){return this.put('soft',...args)}
 ball(...args){return this.put('ball',...args)}
 pea(...args){return this.put('pea',...args)}
 cyl(...args){return this.put('cyl',...args)}
 beam(a,b,r,col,opts={},shape='rod',width=r){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.sqrt(dx*dx+dy*dy+dz*dz)||.00001
  const rot=q.setFromUnitVectors(up,v.set(dx/length,dy/length,dz/length))
  return this.put(shape,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,length,width,col,rot,opts)
 }
 bar(a,b,w,d,col,opts){
  return this.beam(a,b,w,col,opts,'box',d)
 }
}
export class Kit{
 constructor(){
  this.shapes=new Map();this.palette=new Map();this.batches=new Map()
  this.cutaways=[]
  this.roofs=[]
  this.skeleton=new T.Object3D()
  this.root=new Builder(this)
  this.layers={}
  this.frustum=new T.Frustum()
  this.ray=new T.Ray()
  this.box=new T.Box3()
 }
 register(key,g){this.shapes.set(key,g);return key}
 pigment(col){
  const key=Array.isArray(col)?col.join(' '):col
  let id=this.palette.get(key)
  if(id===undefined){id=this.palette.size;this.palette.set(key,id)}
  return id
 }
 batch(key,dynamic,layer){
   const id=(dynamic?'!':'')+key+'_'+layer
   if(!this.batches.has(id))this.batches.set(id,new Batch(key,dynamic,layer))
   return this.batches.get(id)
 }
 visibilityMap(){
  const data=new Uint8Array(this.cutaways.length+1).fill(255)
  const tex=this.visibility=new T.DataTexture(data,data.length,1,T.RedFormat)
  tex.needsUpdate=true
  return tex
 }
 reveal(eye,target,dt,wide,instant){
  const data=this.visibility.image.data
  const dir=v.copy(eye).sub(target),distance=dir.length()
  dir.normalize()
  let dirty=false,id=0
  for(const item of this.cutaways){
    id++
    const d=a.copy(item.p).sub(target)
    const depth=d.dot(dir)
    const dist=d.addScaledVector(dir,-clamp(depth,0,distance)).length()
    let blocked=false
    if(wide<.225){
     if(item.box){
       const box=this.box.copy(item.box).expandByScalar(item.hidden?.624:.457)
       box.min.y-=.412
       const ray=this.ray
       // Start in front of the traveler. The padded box of an object
       // we are touching should not hide it when looking right at it.
       ray.origin.copy(target).addScaledVector(dir,.621).applyMatrix4(item.inverse)
       ray.direction.copy(eye).applyMatrix4(item.inverse).sub(ray.origin)
       const length=ray.direction.lengthSq()
       ray.direction.normalize()
       blocked=box.containsPoint(ray.origin)||!!ray.intersectBox(box,a)&&a.distanceToSquared(ray.origin)<=length
     }else{
       blocked=depth>(item.hidden?-.724:-.556)&&dist<item.r+(item.hidden?.57:.381)+(this.passenger?1.094:0)
     }
    }
    item.hidden=blocked
    const next=blocked?0:1
    if(item.alpha!==next){
      item.alpha=instant?next:clamp(item.alpha+(blocked?-1:1)*dt*(blocked?6.45:3.81))
      data[id]=Math.round(item.alpha*255)
      dirty=true
    }
  }
  if(dirty)this.visibility.needsUpdate=true
 }
 paletteTexture(){
  const data=new Uint8Array(4*4*this.palette.size)
  for(const [col,id] of this.palette){
   if(col===undefined)throw Error('Undefined pigment')
   const parts=String(col).split(' ')
   for(let s=0;s<4;s++)data.set([...toRGB(parts[s]||parts[0]),255],16*id+4*s)
  }
  const tex=new T.DataTexture(data,4,this.palette.size)
  tex.needsUpdate=true
  return tex
 }
 bake(scene,materials){
  let count=0
  for(const batch of this.batches.values()){
    const name=batch.name,layer=batch.layer
    if(!this.shapes.has(name))this.shapes.set(name,primitive[name]())
    const mesh=batch.create(this.shapes.get(name),materials[layer]||materials.solid)
    ;(this.layers[layer]??=[]).push(mesh)
    scene.add(mesh);count+=batch.count
  }
  this.count=count
  this.update()
 }
 cull(camera,all=false){
  this.frustum.setFromProjectionMatrix(temp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const b of this.batches.values())b.cull(this.frustum,camera.position,all)
 }
 update(){
  this.skeleton.updateMatrixWorld()
  for(const b of this.batches.values())b.update()
 }
}
