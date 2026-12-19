import {TAU,cos,sin,noise,fbm,smooth,mix,max} from './math.js'
import {surface,MAT} from './kit.js'
import {rim,RX,RZ,regions} from './land.js'

export function addMountains({kit,land}){
 const b=kit.root
 // A tiny turned, lacquered stand. Its thin rings are modeled, including the bevels.
 const rings=[
  [-3.13,.969,'423122'],[-3.27,1.002,'56272b'],[-3.41,1.012,'9b5228'],[-3.49,1.015,'fdc753'],
  [-3.65,1.019,'de8f23'],[-3.74,1.018,'7f391b'],[-3.86,1.011,'542329'],
  [-4.01,1.008,'231725'],[-4.14,1.006,'d48637'],[-4.21,1.006,'542234'],
  [-5.48,1.006,'cc772e'],[-5.55,1.006,'31192b'],[-5.69,1.011,'713826'],
  [-5.83,1.017,'fcca72'],[-6.04,1.018,'a35828'],[-6.17,1.015,'4a2225'],[-6.35,1.003,'2c1c27'],
  [-6.69,.987,'331827'],[-6.718,0,'291c28']]
 for(let i=0;i<rings.length-1;i++){
  const [a,r,c]=rings[i],[d,s]=rings[i+1]
  const g=surface(256,1,(u,v)=>[RX*mix(r,s,v)*cos(u*TAU),mix(a,d,v),RZ*mix(r,s,v)*sin(u*TAU),1,112*u,v])
  kit.register('plinth'+i,g)
  b.put('plinth'+i,0,0,0,1,1,1,c,0,{kind:i===9?MAT.lacquer:i===3||i===8||i===13?MAT.gold:MAT.train,layer:'double'})
 }
 // Carved, asymmetric volcanic ridges and a scalloped snow line.
 const [cx,cz,top]=regions.peak
 const g=surface(192,68,(u,v)=>{
  const a=TAU*u
  const f=fbm(cos(a)*8+v*1.4,sin(a)*8+v*.4)
  const h=fbm(cos(a)*22+v*.91,sin(a)*22+v)
  const ridge=.52*f+.3*h+.078*sin(a*51+v*6.2)
  let r=(.12+.88*Math.pow(v,1.313))*(1.+.081*ridge)
  let x=cx+22.44*r*cos(a),z=cz+15.26*r*sin(a)
  const clip=max(1,rim(x,z)/.977)
  x/=clip;z/=clip
  const altitude=top-19.6*(v*1.04-.04*v*v)+ridge*(.15+v*1.08)+.136*noise(x*.78,z*.71)
  const y=mix(altitude,-2.86,smooth(.895,.977,rim(x,z))*smooth(.095,.52,v))
  const ice=1.-smooth(.349,.391,v+.144*f+.083*h+.046*noise(x,z))
  const brightness=1.+ridge*.123+.042*noise(x*2,z*2)
  return [x,y,z,[(.02+.97*ice)*brightness,(.28+.72*ice)*brightness,(.52+.48*ice)*brightness]]
 },true)
 land.traceSurface(g)
 kit.register('fuji',g)
 b.put('fuji',0,0,0,1,1,1,'fffaff',0,{kind:MAT.fuji,layer:'double'})
 kit.register('caldera',surface(96,16,(u,v)=>{
   const x=cos(TAU*u)*v,z=sin(TAU*u)*v
   const lip=1-smooth(.795,1,v)
   const y=top-.441+lip*(.571+.179*noise(x*3,z*3))-.514*(1-smooth(.43,.782,v))
   return [cx+x*2.979,y,cz+z*1.991,.811+.19*v]
 }))
 b.put('caldera',0,0,0,1,1,1,'fffafd',0,{kind:MAT.fuji,layer:'double'})
 land.traceSurface(kit.shapes.get('caldera'))
 land.block(cx,cz,10.6)
 land.reserve(cx,cz,22,18)
}
