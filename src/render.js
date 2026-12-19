import * as T from 'three'
import {vec,min,max} from './math.js'
import {common,uniform} from './light.js'
import {paint} from './paint.js'
import {makeSky,makeLake} from './sky.js'

const postVert=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const bloomFrag=common+`
varying vec2 st;
uniform sampler2D frame,depthMap;
uniform mat3 cone;
uniform vec3 mainEye;
uniform highp sampler2DShadow shadeMap;
float sunlightInMist(){
 if(overview>.75||night>.94)return .35;
 float v=texture(depthMap,st).x;
 float z=lens.x*lens.y/(lens.y-v*(lens.y-lens.x));
 vec3 ray=cone*vec3(st*2.-1.,-1.);
 float extent=min(43.,z);
 float seed=ign(gl_FragCoord.xy);
 float scatter=0.;
 for(int i=0;i<24;i++){
   float depth=extent*(float(i)+seed)/24.;
   vec3 p=mainEye+ray*depth;
   vec3 proj=(shadowMat*vec4(p,1.)).xyz*.5+.5;
   float sky=texture(shadeMap,proj);
   float density=.31+.69*(1.-smoothstep(1.,11.,p.y));
   scatter+=density*(sky-.644);
 }
 return sat(.35+scatter*.071*smoothstep(3.,16.,extent));
}
void main(){
 vec3 sum=vec3(0.);
 for(int i=0;i<4;i++)for(int j=0;j<4;j++){
  vec3 c=texture(frame,st+(vec2(float(i),float(j))-1.5)*1.8/screen).rgb;
  float v=dot(c,vec3(.39,.48,.13));
  sum+=c*smoothstep(.685,1.,v);
 }
 gl_FragColor=vec4(sum/16.,sunlightInMist());
}`
const postFrag=common+`
uniform sampler2D frame, depthMap, brights;
uniform float aperture;
uniform mat3 cone;
varying vec2 st;
float depth(vec2 uv){
 float z=texture(depthMap,uv).x;
 return lens.x*lens.y/(lens.y-z*(lens.y-lens.x));
}
float horizonTap(vec2 uv,float z,float stepSize,float edge){
 float dz=z-depth(uv);
 float s=dz*inversesqrt(dz*dz+stepSize*stepSize);
 return s*(1.-smoothstep(edge*.28,edge,abs(dz)));
}
float aoAt(vec2 uv,float z,float noise,float units){
 float radius=clamp((.72+.014*z)/units,3.5,57.);
 vec2 dir=vec2(cos(noise*3.14),sin(noise*3.14));
 float occ=0.;
 for(int i=0;i<7;i++){
  float u=(float(i)+noise)*.143;
  float d=1.35+radius*u*u;
  vec2 delta=dir*d/screen;
  float edge=.46+units*29.;
  float h=horizonTap(uv+delta,z,d*units,edge)+horizonTap(uv-delta,z,d*units,edge);
  occ+=max(0.,h-.077)*(.94-u*.42);
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 return min(.5,occ*.086);
}
vec4 glow(vec2 uv){
 vec4 sum=vec4(0.);
 vec2 d=vec2(0.,.0028);
 for(int i=0;i<12;i++){
   sum+=texture(brights,uv+d*float(i));
   d=mat2(-.73737,.67549,-.67549,-.73737)*d;
 }
 return sum/12.;
}
vec3 curve(vec3 c){
 vec3 a=max(c-.82,vec3(0.));
 return min(c,vec3(.82))+.193*(1.-exp(-5.75*a));
}
void main(){
 float z=depth(st);
 float noise=ign(gl_FragCoord.xy);
 float units=z*aperture/screen.y;
 float ao=z>lens.y*.92?0.:aoAt(st,z,noise,units);
 vec3 col=texture(frame,st).rgb;
 float defocus=abs(z-focus)/max(z,.1);
 float coc=clamp((defocus-.182)*.00192,0.,.0051);
 coc+=.0024*smoothstep(.26,.55,abs(st.y-.48))*smoothstep(.01,.32,defocus);
 coc*=1.-overview*.77;
 if(coc*screen.y>.42){
   vec2 dir=vec2(cos(noise*6.28),sin(noise*6.28));
   float s=1.;
   for(int i=0;i<13;i++){
     vec2 uv=st+dir*coc*screen.y/screen*sqrt((float(i)+.1)*.077);
     float d=depth(uv);
     float weight=smoothstep(-.35,-.055,(d-z)/z)+.09;
     col+=texture(frame,uv).rgb*weight;s+=weight;
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   col/=s;
   ao*=mix(1.,.25,smoothstep(.0005,.004,coc));
 }
 col*=1.-ao*vec3(.93,1.,.89);
 vec4 bloom=glow(st);
 col+=bloom.rgb*(.126+night*.227);
 vec3 ray=normalize(cone*vec3(st*2.-1.,-1.));
 float through=sat(dot(sun,ray)),nearSun=sat(dot(orbDir,ray));
 vec3 rays=mix(vec3(1.,.873,.646),vec3(1.,.601,.275),twilight*.851+season.z*.21);
 float shaft=(texture(brights,st).a*.64+bloom.a*.36)-.35;
 float phase=.13+pow(through,1.93)*.277+.17*pow(nearSun,7.);
 float light=shaft*(1.-night)*(1.-smoothstep(.16,.75,overview));
 col+=rays*phase*light*(1.-col*.684);
 col+=rays*(1.-night)*pow(nearSun,32.)*.089*(1.-overview);
 vec2 v=st*2.-1.;
 col*=1.042-.073*dot(v,v);
 col=mix(vec3(dot(col,vec3(.28,.61,.11))),col,1.071);
 col=(col-.43)*1.046+.43;
 col=curve(col);
 col+=vec3(.009,.005,.015)+vec3((noise-.5)*.009);
 gl_FragColor=vec4(col,1.);
}`
function fullPass(u,fragmentShader){
 const scene=new T.Scene()
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:postVert,fragmentShader,depthTest:false,depthWrite:false})
 const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);m.frustumCulled=false
 scene.add(m)
 return scene
}

export class Studio{
 constructor(canvas,land,kit,weather){
   this.canvas=canvas
   const renderer=this.renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
   renderer.info.autoReset=false
   renderer.autoClear=true
   this.scene=new T.Scene()
   this.weather=weather;this.u=weather.u
   this.kit=kit
   const u=this.u
   this.camera=new T.PerspectiveCamera(45,1,.1,520)
   this.below=new T.PerspectiveCamera()
   const mat=this.paint=paint(u)
   u.landMap.value=land.texture()
   u.pigments.value=kit.paletteTexture()
   u.visibleParts=uniform(kit.visibilityMap())
   const world=this.scene
   this.sky=makeSky(u)
   this.ground=new T.Mesh(land.geometry(),mat.ground)
   this.ground.name='Mountains'
   this.ground.renderOrder=-12
   this.lake=makeLake(u,land);this.lake.renderOrder=-9
   world.add(this.sky,this.ground,this.lake)
   kit.bake(world,mat)
   // Reuse the live skeleton buffers on both sides of the surface. Only the
   // handful of miniatures beneath the lake need a second color pass.
   this.pond=new T.Scene()
   for(const mesh of kit.layers.fish||[]){
     const m=new T.Mesh(mesh.geometry,mat.beneath)
     m.frustumCulled=false;this.pond.add(m)
   }
   this.pondBounds=new T.Box3(vec(-14,-1,-9),vec(8,1.53,8))
   this.koi=new T.WebGLRenderTarget(1,1)
   u.koiMap=uniform(this.koi.texture);u.showKoi=uniform(0)
   this.extras=new T.Group();world.add(this.extras)
   this.shadowResolution=min(4096,renderer.capabilities.maxTextureSize)
   this.makeShadow()
   const samples=Math.min(4,renderer.capabilities.maxSamples)
   this.target=new T.WebGLRenderTarget(1,1,{samples,depthTexture:new T.DepthTexture(1,1)})
   this.reflection=new T.WebGLRenderTarget(1,1)
   this.brights=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
   u.reflectMap.value=this.reflection.texture
   u.frame=uniform(this.target.texture)
   u.depthMap=uniform(this.target.depthTexture)
   u.brights=uniform(this.brights.texture)
   u.aperture=uniform(1)
   u.cone=uniform(new T.Matrix3());u.mainEye=uniform(this.camera.position)
   this.post=fullPass(u,postFrag)
   this.bloom=fullPass(u,bloomFrag)
   this.screenCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
   this.resolution=1
   this.handheld=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<850
   this.frameWindow={n:0,total:0,until:1.4,good:0}
   this.steps=0;this.sinceReflection=9
   this.refEye=vec();this.refDir=vec()
   this.stats={}
   this.resize()
 }
 resize(photo=false){
   const w=window.innerWidth||1,h=window.innerHeight||1
   const long=min(this.renderer.capabilities.maxTextureSize,this.handheld?2048:3840)
   const target=photo?(this.handheld?2950000:8270000):(this.handheld?1220000:3350000)
   const limit=photo?long/max(w,h):min(window.devicePixelRatio||1,2)
   const dpr=min(limit,Math.sqrt(target/(w*h)))*(photo?1:this.resolution)
   const x=max(1,Math.round(w*dpr)),y=max(1,Math.round(h*dpr))
   this.renderer.setSize(x,y,false)
   this.target.setSize(x,y);this.reflection.setSize(Math.ceil(x*.53),Math.ceil(y*.53))
   const ratio=min(.657,1632/max(x,y))
   this.koi.setSize(Math.ceil(x*ratio),Math.ceil(y*ratio))
   this.brights.setSize(Math.ceil(x/7),Math.ceil(y/7))
   this.u.screen.value.set(x,y)
   this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
   this.sinceReflection=9
 }
 adapt(dt){
   const sample=this.frameWindow
   if(document.hidden||dt<.001||dt>.4)return
   if(sample.until>0){sample.until-=dt;return}
   sample.total+=dt;sample.n++
   if(sample.total<2.7)return
   const fps=sample.n/sample.total
   sample.total=0;sample.n=0
   sample.good=fps>56?sample.good+1:0
   const current=this.resolution
   if(fps<42)this.resolution=max(.61,current-(fps<28?.19:.102))
   else if(sample.good>4){this.resolution=min(1,current+.06);sample.good=0}
   if(current!==this.resolution){this.resize();sample.until=1.67}
 }
 photo(){
   if(this.photographing||this.renderer.getContext().isContextLost())return
   this.photographing=true
   const season=['Spring','Summer','Autumn','Winter'][this.weather.weather]
   this.frameWindow.until=1.626
   try{
     this.resize(true)
     this.render(0)
     this.canvas.toBlob(blob=>{
       this.photographing=false
       if(!blob)return
       const link=document.createElement('a')
       const url=URL.createObjectURL(blob)
       link.href=url
       link.download='Komorebi - '+season+' - '+new Date().toISOString().slice(0,19).replace(/[T:]/g,'-')+'.png'
       document.body.appendChild(link)
       link.click();link.remove()
       setTimeout(()=>URL.revokeObjectURL(url),60000)
     },'image/png')
   }finally{
     this.resize()
     this.render(0)
   }
 }
 makeShadow(){
   const {u,shadowResolution:n}=this
   const buffer=n=>{
    const d=new T.DepthTexture(n,n)
    d.compareFunction=T.LessEqualCompare
    d.minFilter=T.LinearFilter;d.magFilter=T.LinearFilter
    return new T.WebGLRenderTarget(n,n,{depthTexture:d,format:T.RedFormat})
   }
   this.shadow=buffer(n)
   this.actorShadow=buffer(1024)
   this.sunCam=new T.OrthographicCamera(-49,49,46,-46,.1,166)
   this.followCam=new T.OrthographicCamera(-12,12,12,-12,.1,96)
   this.oldSun=vec()
   this.shadowAge=100
   this.lastSeason=-1
   u.shadeMap.value=this.shadow.depthTexture
   u.actorDepth.value=this.actorShadow.depthTexture
 }
 shadows(dt){
   const {u,weather,kit,renderer}=this
   this.shadowAge+=dt
   const changing=weather.blend<1
   const sunlightMoved=this.oldSun.distanceToSquared(u.sun.value)>.000004
   const rebake=this.lastSeason!==weather.weather||(!changing&&this.changing)||sunlightMoved||changing&&this.shadowAge>.187
   this.changing=changing
   const close=u.overview.value<.966
   if(!close&&!rebake)return
   this.sky.visible=this.lake.visible=this.extras.visible=false
   this.ground.material=this.paint.groundDepth
   if(rebake){
     this.shadowAge=0
     this.oldSun.copy(u.sun.value);this.lastSeason=weather.weather
     const cam=this.sunCam
     cam.position.copy(u.sun.value).multiplyScalar(84)
     cam.lookAt(0,0,0);cam.updateMatrixWorld(true)
     u.shadowMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
     kit.cull(cam,true)
     for(const batch of kit.batches.values()){
       const m=batch.mesh
       m.visible=!batch.dynamic&&batch.layer!=='leaves'&&batch.layer!=='small'&&batch.layer!=='detail'&&batch.layer!=='print'
       m.material=this.paint.depth
     }
     renderer.setRenderTarget(this.shadow)
     renderer.render(this.scene,cam)
   }
   // A smaller light camera covers just the actors in the nearby valley.
   // Quantize the camera center to prevent shadow crawl when standing still.
   if(close){
     const cam=this.followCam
     const p=u.focusPt.value
     const center=vec(Math.round(p.x),Math.round(p.y),Math.round(p.z))
     cam.position.copy(center).addScaledVector(u.sun.value,47)
     cam.lookAt(center);cam.updateMatrixWorld(true)
     u.actorMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
     this.ground.visible=false
     for(const batch of kit.batches.values()){
       batch.mesh.visible=batch.dynamic&&batch.layer!=='print'
       if(batch.dynamic)batch.mesh.material=this.paint.movingDepth
     }
     renderer.setRenderTarget(this.actorShadow)
     renderer.render(this.scene,cam)
   }
   for(const batch of kit.batches.values()){
     batch.mesh.visible=true
     batch.mesh.material=this.paint[batch.layer]||this.paint.solid
   }
   this.ground.material=this.paint.ground
   this.sky.visible=this.lake.visible=this.extras.visible=this.ground.visible=true
 }
 reflect(dt){
   const {renderer,kit,camera:cam,u,below:c}=this
   this.sinceReflection+=dt
   const dir=cam.getWorldDirection(vec())
   const change=this.refEye.distanceToSquared(cam.position)+this.refDir.distanceToSquared(dir)*43
   if(this.sinceReflection<(u.overview.value>.4?.14:.071)&&change<.0006)return
   this.sinceReflection=0
   this.refEye.copy(cam.position);this.refDir.copy(dir)
   c.copy(cam)
   c.position.y*=-1
   dir.y*=-1
   c.up.set(0,-1,0);c.lookAt(c.position.clone().add(dir))
   c.updateMatrixWorld(true)
   u.reflectMat.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
   this.lake.visible=false;u.mirror.value=1
   for(const key of ['leaves','small','detail'])for(const mesh of kit.layers[key]||[])mesh.visible=false
   renderer.setRenderTarget(this.reflection)
   renderer.render(this.scene,c)
   for(const key of ['leaves','small','detail'])for(const mesh of kit.layers[key]||[])mesh.visible=true
   this.lake.visible=true;u.mirror.value=0
 }
 render(dt){
   const {renderer,camera:cam,kit,u}=this
   this.steps++
   renderer.info.reset()
   cam.updateMatrixWorld()
   u.lens.value.set(cam.near,cam.far)
   u.aperture.value=2/cam.projectionMatrix.elements[5]
   const cone=u.cone.value.setFromMatrix4(cam.matrixWorld)
   const c=cone.elements
   for(let j=0;j<3;j++){
     c[j]/=cam.projectionMatrix.elements[0];c[j+3]/=cam.projectionMatrix.elements[5]
   }
   kit.update()
   kit.reveal(cam.position,u.player.value,dt,u.overview.value,this.steps===1)
   this.shadows(dt)
   const cast=renderer.info.render.triangles
   kit.cull(cam)
   this.reflect(dt)
   u.showKoi.value=u.overview.value<.93&&kit.frustum.intersectsBox(this.pondBounds)?1:0
   if(u.showKoi.value){
      const saved=renderer.getClearAlpha()
      renderer.setClearAlpha(0);renderer.setRenderTarget(this.koi)
      renderer.render(this.pond,cam)
      renderer.setClearAlpha(saved)
   }
   const refl=renderer.info.render.triangles-cast
   renderer.setRenderTarget(this.target)
   renderer.render(this.scene,cam)
   renderer.setRenderTarget(this.brights)
   renderer.render(this.bloom,this.screenCamera)
   renderer.setRenderTarget(null)
   renderer.render(this.post,this.screenCamera)
   const {calls,triangles}=renderer.info.render
   this.stats={calls,triangles:triangles-refl-cast,reflected:refl,cast,parts:kit.count,steps:this.steps}
 }
}
