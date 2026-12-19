import * as T from 'three'
import {min,max,floor,ceil} from './math.js'
import {MAT} from './kit.js'

// Diffuse light around town. Bake the *direction* as well as the amount of
// light into a 3D grid, so the eaves and the undersides of trees pick it up.
export function afterglow({weather,kit,glows}){
 const width=160, height=40, pixels=width*height*width
 const values=new Float32Array(pixels*4), center=80
 function light(x,y,z,r,power){
   const sx=x*1.6+center-.5,sy=(y+3.125)*1.6-.5,sz=z*1.6+center-.5
   const reach=r*1.6
   for(let k=max(0,floor(sz-reach));k<=min(width-1,ceil(sz+reach));k++){
    for(let j=max(0,floor(sy-reach));j<=min(height-1,ceil(sy+reach));j++){
     const a=(sz-k)/reach,b=(sy-j)/reach
     for(let i=max(0,floor(sx-reach));i<=min(width-1,ceil(sx+reach));i++){
      const c=(sx-i)/reach,d=a*a+b*b+c*c
      if(d>=1)continue
      const w=power*(1-d)**2/(1+d*5.28)
      const f=w/Math.sqrt(d+.021)
      const idx=(i+width*(j+k*height))*4
      values[idx]+=c*f;values[idx+1]+=b*f;values[idx+2]+=a*f;values[idx+3]+=w
     }
    }
   }
 }
 for(const {p,r,power,follows} of glows)if(!follows)light(p.x,p.y,p.z,2.78+r*.636,power*1.032)
 for(const b of kit.batches.values())if(!b.dynamic){
   // Each instance stores three affine rows followed by its material.
   const data=b.data
   for(let i=0;i<data.length;i+=24){
     const kind=data[i+14]
     if(kind!==MAT.glass&&kind!==MAT.window)continue
     const x=data[i+3],y=data[i+7],z=data[i+11]
     light(x,y,z,kind===MAT.window?2.71:3.234,kind===MAT.window?.478:.306)
   }
 }
 for(const sign of [-1,1])light(-3.95+sign*2.31,1.6,-.48,5.62,.887)
 light(14.68,8.71,-14.76,5.16,.81)
 const bytes=new Uint8Array(pixels*4)
 for(let i=0;i<bytes.length;i+=4){
   const lum=values[i+3]
   const f=127/max(.042,lum)
   bytes[i]=128+f*values[i];bytes[i+1]=128+f*values[i+1];bytes[i+2]=128+f*values[i+2]
   bytes[i+3]=255*(1-Math.exp(-lum))
 }
 const tex=new T.Data3DTexture(bytes,width,height,width)
 tex.format=T.RGBAFormat;tex.type=T.UnsignedByteType
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 weather.u.glowVolume.value=tex
}
