// Read the real solid depth buffer at the traveler's head and body. Terrain,
// tree cutaways and the doors of the inns all participate in this test.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
const options=process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}
const browser=await chromium.launch({...options,headless:true,args:['--enable-gpu']})
const errors=[]
await mkdir('artifacts',{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:512,height:320}})
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:4263/?test')
 await page.waitForFunction(()=>window.ready)
 const result=await page.evaluate(async args=>{
   const T=await import('three')
   window.game.pause()
   const {world}=window.game
   const {hero,lens,kit,sites,rooms,studio}=world
   const {camera,renderer,u}=studio
   const points=Array.from({length:9},()=>new T.Vector3())
   const sample=new T.WebGLRenderTarget(9,1,{depthBuffer:false})
   const pixel=new Uint8Array(36)
   const read=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
     uniforms:{depth:u.depthMap,clip:u.lens,points:{value:points}},
     vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:`
       uniform sampler2D depth;
       uniform vec2 clip;
       uniform vec3 points[9];
       void main(){
         vec3 ray=points[int(gl_FragCoord.x)];
         float z=texture(depth,ray.xy).x;
         float d=clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
         float gap=ray.z-d;
         gl_FragColor=vec4(step(.836,gap),step(1.46,gap),step(d,.38),1.);
       }
     `
   }))
   read.frustumCulled=false
   const spectator=new T.OrthographicCamera(-1,1,1,-1,0,1)
   const scene=new T.Scene();scene.add(read)
   const home=hero.position.clone(),samples=[{x:0,z:16.4,type:'pier'}]
   const locations=[...sites,...rooms]
   for(const s of locations){
     const path=hero.nav.route(home,s.p.x,s.p.z)
     const p=path.at(s.type==='room'?-1:-2)||path.at(-1)
     samples.push({x:p.x,z:p.z,type:s.action||s.type})
   }
   for(const [x,z] of [[6.4,14.3],[12,25.4],[-30,4.48],[-19,1.55],[-39,3.1],[19,4],[-29,0],[14,-6],[-3,25],[27.6,13.82],[-26,-13],[-13,30],[18,17.4],[29,-10.51],[-28,14.4]]){
     const p=hero.nav.route(home,x,z).at(-1)
     if(p)samples.push({x:p.x,z:p.z,type:'path'})
   }
   const results=[],t0=performance.now()
   const material=new T.MeshBasicMaterial({side:T.DoubleSide})
   function blocker(){
     const head=hero.position.clone();head.y+=1.18
     const eye=camera.position,ray=new T.Raycaster(eye,head.clone().sub(eye).normalize(),.054,eye.distanceTo(head)-.82)
     const list=[]
     const terrain=ray.intersectObject(studio.ground)
     if(terrain.length)list.push({name:'terrain',d:terrain[0].distance})
     const center=new T.Vector3()
     for(const b of kit.batches.values()){
       const a=b.stream.array,g=b.mesh.geometry,mesh=new T.Mesh(g,material)
       if(!g.boundingSphere)g.computeBoundingSphere()
       const bound=g.boundingSphere.radius+g.boundingSphere.center.length()
       for(let i=0;i<g.instanceCount;i++){
         const j=i*24,id=a[j+19]
         if(id>0&&kit.cutaways[id-1].alpha<.01)continue
         const s=a[j+22]
         if(s<.01)continue
         center.set(a[j+3],a[j+7],a[j+11])
         const r2=Math.max(a[j]**2+a[j+4]**2+a[j+8]**2,a[j+1]**2+a[j+5]**2+a[j+9]**2,a[j+2]**2+a[j+6]**2+a[j+10]**2)*bound*bound*s*s
         if(ray.ray.distanceSqToPoint(center)>r2)continue
         mesh.matrixWorld.set(a[j]*s,a[j+1]*s,a[j+2]*s,a[j+3],a[j+4]*s,a[j+5]*s,a[j+6]*s,a[j+7],a[j+8]*s,a[j+9]*s,a[j+10]*s,a[j+11],0,0,0,1)
         const hits=[]
         mesh.raycast(ray,hits)
         if(hits.length)list.push({name:b.name,kind:a[j+14],x:+center.x.toFixed(2),y:+center.y.toFixed(2),z:+center.z.toFixed(2),id,d:+Math.min(...hits.map(h=>h.distance)).toFixed(2)})
       }
     }
     return list.sort((a,b)=>a.d-b.d).slice(0,2)
   }
   let cases=0,hits=0,clips=0
   const turns=+args[0]||10,views=args.slice(1)
   if(!views.length)views.push('0:.354','-.82:.364')
   for(const [index,{x,z,type}] of samples.entries()){
     hero.reset(x,z)
     hero.animate(0,0,false)
     kit.update()
     for(const view of views){
       const [zoom,pitch]=view.split(':').map(Number)
       lens.wantZoom=zoom;lens.wantPitch=pitch
       for(let i=0;i<turns;i++){
         const yaw=i*Math.PI*2/turns
         lens.wantYaw=yaw
         lens.update(0,true)
         u.lens.value.set(camera.near,camera.far)
         kit.reveal(camera.position,u.player.value,0,u.overview.value,true)
         kit.cull(camera)
         renderer.setRenderTarget(studio.target)
         renderer.render(studio.scene,camera)
         let n=0
         for(const h of [.569,1.183,1.458])for(const off of [-.191,0,.191]){
           const ray=points[n++].copy(hero.position)
           ray.y+=h;ray.x+=off*Math.cos(yaw);ray.z-=off*Math.sin(yaw)
           ray.applyMatrix4(camera.matrixWorldInverse)
           const depth=-ray.z
           ray.applyMatrix4(camera.projectionMatrix)
           ray.set(.5+.5*ray.x,.5+.5*ray.y,depth)
         }
         renderer.setRenderTarget(sample)
         renderer.render(scene,spectator)
         renderer.readRenderTargetPixels(sample,0,0,9,1,pixel)
         let hidden=0,bad=0,inside=0
         for(let j=0;j<9;j++){hidden+=pixel[j*4]/255;bad+=pixel[j*4+1]/255;inside+=pixel[j*4+2]/255}
         if(pixel[3]!==255)throw Error('WebGL depth readback failed')
         if(hidden>=5||inside>0){
           results.push({index,type,x,z,zoom,pitch,yaw:+yaw.toFixed(3),hidden,bad,inside,blocker:hidden>=6?blocker():[]})
           if(hidden>=7)hits++
           if(inside)clips++
         }
         cases++
       }
     }
   }
   return {time:(performance.now()-t0)/1000,cases,hits,clips,results}
 },process.argv.slice(2))
 await writeFile('artifacts/sight.json',JSON.stringify(result,null,2))
 const {results,...stats}=result
 const grouped={}
 for(const {type,index,hidden} of results){
   const k=index+type
   ;(grouped[k]??=[]).push(hidden)
 }
 console.log(stats,Object.fromEntries(Object.entries(grouped).map(([k,v])=>[k,v.length])))
 if(errors.length)throw Error(errors[0])
}finally{await browser.close()}
