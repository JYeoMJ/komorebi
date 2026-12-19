import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-backgrounding-occluded-windows','--disable-background-timer-throttling']})
const args=process.argv.slice(2)
const errors=[]
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.on('pageerror',e=>errors.push(e.stack))
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text())})
await mkdir('artifacts',{recursive:true})
try{
 await page.goto('http://127.0.0.1:4263/?test')
 await page.waitForFunction(()=>window.ready||window.failed)
 if(args.includes('routes')){
  const result=await page.evaluate(()=>{
   const {hero,sites,land,kit,trees}=window.game.world
   const home=hero.position.clone()
   const n=hero.nav
   const data=[]
   const start=performance.now()
   n.build()
   const ms=performance.now()-start
   for(const site of sites){
     const route=n.route(home,site.p.x,site.p.z)
     const endpoint=route.at(-1)
     const sim=home.clone()
     let stuck=null
     for(const a of route){
       n.move(sim,a.x-sim.x,a.z-sim.z)
       if(sim.distanceTo(a)>.29){stuck=[sim.x.toFixed(2),sim.z.toFixed(2)];break}
     }
     const info={name:site.type,x:+site.p.x.toFixed(2),z:+site.p.z.toFixed(2),y:+site.p.y.toFixed(2),distance:+(route.length*.32).toFixed(2),close:endpoint?+endpoint.distanceTo(site.p).toFixed(2):null,limit:site.radius,stuck}
     data.push(info)
   }
   return {data,ms,obstacles:land.obstacles.length,trees:trees.length,parts:kit.count}
  })
  console.table(result.data)
  console.log('navigation',Math.round(result.ms)+'ms',result.obstacles,'obstacles',result.trees,'trees',result.parts,'instances')
  await writeFile('artifacts/routes.json',JSON.stringify(result,null,2))
 }
 if(args.includes('survey')){
  const survey=await page.evaluate(()=>{
    const {hero,sites,rooms,land,neighbors,trees}=window.game.world
    const close=[...sites,...rooms].map((s,i)=>[i,s.type,+land.rail(s.p.x,s.p.z).toFixed(2)]).filter(s=>s[2]<1.82)
    const spots=[]
    for(let z=29;z<33;z+=.49)for(let x=-17;x<=-7.5;x+=.41){
      if(land.rail(x,z)<2.29||land.slope(x,z)>.42||land.y(x,z)>3.7||land.occupied(x,z,.3)||!hero.nav.valid(x,z,.882))continue
      spots.push([+x.toFixed(2),+z.toFixed(2),+land.y(x,z).toFixed(2),+land.path(x,z).toFixed(2)])
    }
    const paths=neighbors.map(n=>[n.p.toArray(),Object.keys(n)])
    const first=trees[0]
    return {close,spots:spots.slice(0,28),paths:paths.slice(0,1),tree:Object.keys(first)}
  })
  console.log('Sites near track and nearby meadow',survey)
 }
 if(args.includes('rooms')){
  await page.evaluate(()=>window.game.pause())
  const rooms=await page.evaluate(()=>window.game.world.rooms.map(r=>r.action))
  for(const name of rooms){
    const q=await page.evaluate(name=>{
      const {preview,world,advance}=window.game
      const {hero,wonders,input,rooms}=world
      const r=rooms.find(x=>x.action===name)
      preview('room',0,0,.354,2,16,0,16.4)
      hero.walkTo(r.p.x,r.p.z)
      const n=hero.destination.length
      let time=0
      while(hero.destination.length&&time++<1400){hero.update(1/40);world.train.update(1/40)}
      advance(2.36)
      const from=hero.position.toArray()
      const type=wonders.near()?.type
      input.act()
      advance(1.726)
      return [n,time,from,type,!!hero.pose,r.p.toArray()]
    },name)
    console.log(name,q)
    await page.screenshot({path:'artifacts/room_'+name+'.png'})
    console.log('after',await page.evaluate(()=>{
       const {world,advance}=window.game
       const {input,hero}=world
       input.act()
       hero.walkTo(0,16.4)
       advance(21,35)
       return hero.position.toArray()
    }))
  }
  await page.evaluate(()=>window.game.pause(false))
 }
 if(args.includes('chains')){
   const report=await page.evaluate(()=>{
     const {hero,sites,rooms,train}=window.game.world
     const stops=[...sites,...rooms]
     const failures=[],lost=[]
     const centers=stops.map(s=>hero.nav.route(hero.position,s.p.x,s.p.z).at(-1))
     for(let i=0;i<stops.length;i++)for(let j=0;j<stops.length;j++){
        const s=stops[j],from=centers[i]
        if(i===j)continue
        if(!from){failures.push([i,j,'no origin']);continue}
        hero.reset(from.x,from.z)
        hero.walkTo(s.p.x,s.p.z)
        const hz=30+(i%3)*30
        let k=0
        while(hero.destination.length&&k++<hz*48){hero.update(1/hz);train.update(1/hz)}
        const gap=hero.pet.root.position.distanceTo(hero.position)
        if(gap>3.05){
          const waiting=hero.nav.waiting
          for(let n=0;n<9*hz;n++){hero.update(1/hz);train.update(1/hz)}
          const end=hero.pet.root.position.distanceTo(hero.position)
          if(end>2.34)lost.push([i,j,+gap.toFixed(1),waiting,+end.toFixed(1)])
        }
        if(hero.position.distanceTo(s.p)>(s.type==='room'?.5:s.radius)){
          failures.push([i,j,...hero.position.toArray().map(n=>+n.toFixed(2)),k,+train.s.toFixed(2),train.obstructed,hero.nav.waiting])
        }
     }
     return {count:stops.length*(stops.length-1),bad:failures.length,failures:failures.slice(0,12),fox:lost.length,worst:lost.sort((a,b)=>b[2]-a[2]).slice(0,10)}
   })
   console.log('Walking the network',report)
 }
 if(args.includes('walk')){
  const report=await page.evaluate(()=>{
    const {hero,sites,train}=window.game.world
    const results=[]
    for(const fps of [30,60,90]){
     for(const site of sites){
      hero.reset(0,16.4);hero.walkTo(site.p.x,site.p.z)
      let s=0
      while(hero.destination.length&&s++<fps*50){hero.update(1/fps);train.update(1/fps)}
      const d=hero.position.distanceTo(site.p)
      if(d>site.radius)results.push({fps,type:site.type,goal:site.p.toArray().map(Math.round),x:+hero.position.x.toFixed(2),z:+hero.position.z.toFixed(2),d:+d.toFixed(2)})
     }
    }
    return results
  })
  console.log('Walk failures',report)
 }
 if(args.includes('actions')){
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(700)
  console.log('Audio',await page.evaluate(()=>{const s=window.game.world.sfx;return [s.ctx?.state,s.ctx?.currentTime,s.index,s.track?.title]}))
  const pose=async(type,wait=700,postfix='')=>{
    console.log(type,await page.evaluate(type=>{
     const {hero,wonders,sites,train,boat}=window.game.world
     wonders.leave()
     if(hero.ride)train.exit()
     const s=sites.find(s=>s.type===type)
     window.game.preview('action',-.23,0,.527,2,15.678,s.p.x,s.p.z)
     wonders.since=2;wonders.activate(s)
     return [hero.ride!==null,!!hero.pose,boat.aboard,boat.nav.valid(boat.p.x,boat.p.z)]
    },type))
    await page.waitForTimeout(wait)
    await page.screenshot({path:'artifacts/use_'+type+postfix+'.png'})
  }
  await pose('lake')
  await page.keyboard.down('w')
  await page.waitForTimeout(3140)
  await page.keyboard.up('w')
  console.log('Sailed',await page.evaluate(()=>{const {hero,guardian}=window.game.world;return {p:hero.position.toArray(),awake:!guardian.dormant}}))
  await page.screenshot({path:'artifacts/use_dragon.png'})
  await page.keyboard.press('Space')
  await page.waitForTimeout(3200)
  console.log('Disembarked',await page.evaluate(()=>!window.game.world.boat.aboard))
  for(const p of ['tea','bath','station','shrine','bell'])await pose(p,940)
  await pose('castle',4760)
  await page.keyboard.press('Digit4')
  await page.waitForTimeout(1900)
  console.log('transition',await page.evaluate(()=>window.game.world.weather.weights))
 }
 if(args.includes('train')){
   await page.keyboard.press('ArrowLeft')
   const shot=async(label,seconds)=>{
    await page.waitForTimeout(seconds*1000)
    console.log(label,await page.evaluate(()=>{
      const {hero,train}=window.game.world
      return {ride:!!hero.ride,call:!!train.call,p:hero.position.toArray(),s:train.s,next:train.next,wait:train.wait}
    }))
    await page.screenshot({path:'artifacts/'+label+'.png'})
   }
   await page.evaluate(()=>{
    const {wonders,train}=window.game.world
    const p=train.stops[0].p
    window.game.preview('test',0,0,.4,2,17.76,p.x,p.z)
    wonders.since=1
   })
   await page.keyboard.press('Space')
   for(const [label,seconds] of [['call1',.75],['call2',2.26],['arrive',1.68],['board',.83],['train1',2.057],['train2',3.5],['train3',3.04],['train4',5.83],['passenger',4.51]])await shot(label,seconds)
 }
 if(args.includes('camera')){
   const report=await page.evaluate(()=>{
     const {world,preview}=window.game,{hero,studio,lens,trees}=world,cam=studio.camera
     const sample=[]
     const put=(x,y,z)=>sample.push(hero.position.clone().set(x,y,z))
     for(let j=0;j<144;j++){
       const t=j/144*2*Math.PI
       put(Math.cos(t)*47.95,-5.933,Math.sin(t)*43.86)
       put(Math.cos(t)*47.48,.279,Math.sin(t)*43.55)
     }
     for(const tree of trees)put(tree.x,tree.y+5.77*tree.s,tree.z)
     for(const v of [[-5,19.9,-35],[14,18,-21],[-25,17.7,-22],[12,-5.51,45.28],[13.9,-5.15,45.22]])put(...v)
     const results=[]
     for(const aspect of [.432,.565,1,1.28,1.6,2.43,3.6]){
       const max=[0,0],worst=[]
       studio.camera.aspect=aspect
       preview('all')
       for(let j=0;j<64;j++){
         lens.wantYaw=j/64*Math.PI*2
         for(let k=0;k<27;k++){
           lens.wantPitch=.14+1.18*k/26
           lens.update(0,true)
           for(const p of sample){
             const q=p.clone().project(cam)
             const x=Math.abs(q.x),y=Math.abs(q.y)
             if(x>max[0])max[0]=x
             if(y>max[1]){
               max[1]=y;worst.splice(0,worst.length,j,k,...p.toArray().map(Math.round))
             }
           }
         }
       }
       results.push({aspect,x:max[0].toFixed(4),y:max[1].toFixed(4),worst})
     }
     return results
   })
   console.table(report)
 }
 if(args.includes('perf')){
  const result=await page.evaluate(async()=>{
   const stats=[]
   for(const arg of [['start'],['all'],['town',-.45,0,.5,2,15,19,8]]){
    const {world,preview}=window.game
    preview(...arg)
    const t=[]
    for(let i=0;i<145;i++){
     await new Promise(requestAnimationFrame)
     if(i>14)t.push(performance.now())
     world.lens.wantYaw+=.006
    }
    const dt=t.slice(1).map((x,i)=>x-t[i]).sort((a,b)=>a-b)
    stats.push({arg:arg[0],avg:Math.round(1000*(t.length-1)/(t.at(-1)-t[0])),median:dt[65],p95:dt[123],...world.studio.stats})
   }
   return stats
  })
  console.table(result)
 }
}finally{
 console.log('Errors',errors.slice(0,12))
 await browser.close()
}
