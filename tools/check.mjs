// Exercise the file a player actually opens. No HTTP server or network connection.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir,readFile} from 'node:fs/promises'
import sharp from 'sharp'

const entry=pathToFileURL(resolve('Komorebi.html')).href
const source=await readFile('Komorebi.html','utf8')
assert.doesNotMatch(source,/<script [^>]*src=|<script type="importmap"/)
const errors=[],network=[]
const options=process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}
const browser=await chromium.launch({...options,headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
const args=process.argv.slice(2)
const run=name=>args.length===0||args.includes(name)
await mkdir('artifacts',{recursive:true})
async function setup(options={}){
 const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,offline:true,acceptDownloads:true,...options})
 const p=await context.newPage()
 p.on('pageerror',e=>errors.push(e.stack))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 return p
}
async function open(page,test=false){
 await page.goto(entry+(test?'?test':''),{waitUntil:'load'})
 await page.waitForFunction(()=>window.ready||window.failed,null,{timeout:17000})
 assert.equal(await page.evaluate(()=>!!window.failed),false,errors.join('\n'))
}
async function launch(){
 const page=await setup()
 await open(page)
 await page.waitForFunction(()=>!document.querySelector('#veil'))
 assert.equal(await page.evaluate(()=>typeof window.game),'undefined')
 const canvas=page.locator('#view')
 const before=await canvas.boundingBox()
 assert.equal(before.width,1440)
 assert.equal(before.height,900)
 assert.equal((await page.locator('body').innerText()).trim(),'')
 await page.screenshot({path:'artifacts/launch.png'})
 if(await page.evaluate(()=>document.fullscreenEnabled)){
   await page.keyboard.press('Enter')
   await page.waitForFunction(()=>!!document.fullscreenElement)
   await page.keyboard.press('Enter')
   await page.waitForFunction(()=>!document.fullscreenElement)
 }
 const saved=page.waitForEvent('download',{timeout:20000})
 await page.keyboard.press('p')
 const photo=await saved
 assert.match(photo.suggestedFilename(),/Komorebi - Autumn - .*\.png/)
 await photo.saveAs('artifacts/postcard.png')
 const shot=sharp('artifacts/postcard.png')
 const {width,height}=await shot.metadata()
 assert.ok(width>=3200&&Math.abs(width/height-1.6)<.002)
 const stats=await shot.stats()
 assert.ok(stats.channels.every((c,i)=>i===3||c.stdev>27))
 console.log('Offline autumn launch and photo',width,height)
 assert.deepEqual(await canvas.boundingBox(),before)
 await page.keyboard.press('x')
 await page.waitForTimeout(2250)
 await page.screenshot({path:'artifacts/release-island.png'})
 await page.keyboard.press('1')
 await page.waitForTimeout(5570)
 await page.screenshot({path:'artifacts/release-spring.png'})
 assert.equal(await page.evaluate(()=>document.querySelector('#view').getContext('webgl2').isContextLost()),false)
 await page.context().close()
}
try{
 if(run('launch'))await launch()
 if(run('pointer'))await pointer()
 if(run('touch'))await touch()
 if(run('crossing'))await crossing()
 if(run('keyboard'))await keyboard()
 if(run('rail'))await rail()
 if(run('spirits'))await spirits()
 if(run('seasonal'))await seasonal()
 if(run('recovery'))await recovery()
 if(run('summer'))await summer()
 if(run('pond'))await pond()
 assert.deepEqual(network,[])
 assert.deepEqual(errors,[])
 console.log('✓ No external requests or runtime errors')
}finally{
 if(errors.length)console.error(errors.slice(0,3))
 await browser.close()
}


// Project a world-space point into the current viewport, then send an
// ordinary mouse event so the ray picking and the walk both get exercised.
async function point(page,xyz){
 const [x,y]=await page.evaluate(xyz=>{
   const {hero,studio}=window.game.world
   const p=hero.position.clone().fromArray(xyz).project(studio.camera)
   return [(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight]
 },xyz)
 assert.ok(x>0&&x<1440&&y>0&&y<900,'Object must be in frame')
 await page.mouse.click(x,y)
}
async function pointer(){
 const page=await setup()
 await open(page,true)
 await page.evaluate(()=>{window.game.pause();window.game.advance(.49)})
 await point(page,[-3.934,4.561,-.48])
 const boat=await page.evaluate(()=>{
   const {advance,world:{hero,boat,guardian}}=window.game
   const target=hero.goalSite
   advance(3.4,40)
   const boarded=boat.aboard
   advance(3.1,40)
   return [target?.type,!!target?.sail,boarded,!guardian.dormant,hero.position.toArray()]
 })
 console.log('Walk to pier, board and sail',boat)
 await page.screenshot({path:'artifacts/check-gate.png'})
 assert.deepEqual(boat.slice(0,4),['lake',true,true,true])
 await page.keyboard.press('Space')
 await page.evaluate(()=>window.game.advance(4.43,40))
 assert.equal(await page.evaluate(()=>window.game.world.boat.aboard),false)
 for(const [what,target] of [['castle',[13.6,13.75,-20.1]],['station',[-5.47,4.13,27.69]],['bath',[-28.336,3.96,-7.48]],['room',[-8.084,4.427,18.612]]]){
   await page.evaluate(()=>{window.game.preview('all',0,0,.484);window.game.advance(.73)})
   await point(page,target)
   const info=await page.evaluate(()=>{
     const {hero}=window.game.world
     return [hero.goalSite?.type,hero.destination.length,hero.goalSite?.p.toArray()]
   })
   console.log('Clicked',what,info)
   assert.equal(info[0],what)
   assert.ok(info[1]>1)
   if(what==='room'){
     const inside=await page.evaluate(()=>{
       const {advance,world:{hero,wonders}}=window.game
       advance(6.8,35)
       return [!!hero.pose,wonders.seat?.action]
     })
     assert.deepEqual(inside,[true,'teaShop'])
   }
 }
 await page.context().close()
}


async function touch(){
 const page=await setup({viewport:{width:412,height:857},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 await open(page,true)
 const device=await page.context().newCDPSession(page)
 const send=(type,points=[])=>device.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({id,x,y,radiusX:3,radiusY:3,force:.56}))})
 const start=(...pts)=>send('touchStart',pts),move=(...pts)=>send('touchMove',pts),end=()=>send('touchEnd')
 await start([62,614])
 await move([69,552])
 await page.waitForTimeout(630)
 await end()
 const z=await page.evaluate(()=>window.game.world.hero.position.z)
 assert.ok(z<15.65,'Left thumb should move the traveler')
 await start([73,629])
 await move([73,563])
 await start([73,563],[341,642])
 await move([73,546],[274,643])
 await page.waitForTimeout(246)
 const dual=await page.evaluate(()=>{
   const {hero,lens}=window.game.world
   return {z:hero.position.z,yaw:lens.wantYaw,zoom:lens.wantZoom}
 })
 assert.ok(dual.z<z-.37&&dual.yaw>.279&&Math.abs(dual.zoom)<.004,JSON.stringify(dual))
 await end()
 await start([310,620])
 await move([210,652])
 await end()
 const angle=await page.evaluate(()=>window.game.world.lens.wantYaw)
 assert.ok(angle>.4)
 await start([90,411],[322,414])
 await move([145,410],[274,412])
 await end()
 const zoom=await page.evaluate(()=>window.game.world.lens.wantZoom)
 assert.ok(zoom>.4)
 await start([90,411],[322,414])
 await end()
 assert.equal(await page.evaluate(()=>window.game.world.lens.wantZoom),2.69)
 await page.waitForTimeout(2062)
 await page.screenshot({path:'artifacts/touch-wide.png'})
 await start([174,337])
 await page.waitForTimeout(620)
 await end()
 await page.waitForTimeout(321)
 assert.equal(await page.evaluate(()=>window.game.world.input.dial.active),true)
 await page.screenshot({path:'artifacts/touch-dial.png'})
 await page.touchscreen.tap(174,259)
 assert.equal(await page.evaluate(()=>window.game.world.weather.weather),0)
 await start([204,408])
 await page.waitForTimeout(602)
 await end()
 await page.touchscreen.tap(204,408)
 const after=await page.evaluate(()=>window.game.world.weather.targetHour)
 assert.ok(after>18&&after<19)
 await page.setViewportSize({width:857,height:412})
 await page.waitForTimeout(470)
 await page.screenshot({path:'artifacts/touch-turned.png'})
 assert.ok((await page.evaluate(()=>window.game.world.studio.camera.aspect))>2)
 console.log('Touch movement, simultaneous walking and orbit, pinch, two-finger zoom, seasons, sun, screen rotation OK')
 await page.context().close()
}


async function crossing(){
 const page=await setup()
 await open(page,true)
 const check=await page.evaluate(()=>{
   const {world,preview,advance}=window.game
   window.game.pause()
   const {train,hero}=world
   preview('street',-.15,-.45,.526,2,17.89,0,30)
   train.s=181;train.speed=4.28;train.next=0;train.wait=0;train.update(0)
   advance(7.461)
   const stopped=train.speed<.13&&train.obstructed&&!train.occupies(hero.position.x,hero.position.z,hero.position.y)
   const head=train.cars[0].position.distanceTo(hero.position)
   const s=train.s
   hero.walkTo(0,25.6)
   advance(2.77)
   return {stopped,head,s,left:hero.position.z,resumed:train.s>s,station:train.wait}
 })
 console.log('Crossing',check)
 assert.ok(check.stopped&&check.head>2.56)
 assert.ok(check.resumed&&check.left<27&&check.station>0)
 await page.context().close()
}


async function keyboard(){
 const page=await setup()
 await open(page,true)
 const key=k=>page.keyboard.press(k)
 const wait=t=>page.evaluate(t=>window.game.advance(t,45),t)
 await page.evaluate(()=>window.game.pause())
 await page.keyboard.down('w')
 await wait(.587)
 await page.keyboard.up('w')
 const walked=await page.evaluate(()=>window.game.world.hero.position.z)
 assert.ok(walked<14.8&&walked>13.9)
 await page.keyboard.down('Shift')
 await page.keyboard.down('s')
 await wait(.641)
 await page.keyboard.up('s')
 await page.keyboard.up('Shift')
 assert.ok((await page.evaluate(()=>window.game.world.hero.position.z))-walked>2.72)
 await key('Space')
 await wait(.177)
 assert.ok(await page.evaluate(()=>window.game.world.hero.jump>.38))
 await page.keyboard.down('e')
 await page.keyboard.down(']')
 await page.keyboard.down('-')
 await wait(.447)
 for(const k of ['e',']','-'])await page.keyboard.up(k)
 const lens=await page.evaluate(()=>{
   const {lens}=window.game.world
   return [lens.yaw,lens.pitch,lens.zoom]
 })
 assert.ok(lens[0]<-.47&&lens[1]>.54&&lens[2]>.37)
 await key('0');await wait(.68)
 const middle=await page.evaluate(()=>window.game.world.lens.zoom)
 assert.ok(middle>.824&&middle<1.8)
 await page.mouse.move(400,400)
 await page.mouse.down();await page.mouse.move(369,422);await page.mouse.up()
 await wait(1.52)
 assert.ok(await page.evaluate(()=>window.game.world.lens.zoom>2.68))
 await key('x');await wait(2.05)
 assert.ok(await page.evaluate(()=>window.game.world.lens.zoom<.712))
 await page.mouse.wheel(0,-254)
 await page.waitForTimeout(60);await wait(.46)
 assert.ok(await page.evaluate(()=>window.game.world.lens.zoom<.34))
 await key('Home');await wait(1.96)
 assert.ok(await page.evaluate(()=>Math.abs(window.game.world.hero.position.z-16.4)<.001&&Math.abs(window.game.world.lens.yaw)<.01))
 await key('g');await wait(.86)
 assert.ok(await page.evaluate(()=>window.game.world.crane.active))
 await key('g');await wait(.33)
 assert.equal(await page.evaluate(()=>window.game.world.crane.active),false)
 await key('Tab')
 assert.ok(await page.evaluate(()=>window.game.world.input.dial.active))
 await key('Escape')
 assert.equal(await page.evaluate(()=>window.game.world.input.dial.active),false)
 for(const n of [1,3,4,2]){
   await key(String(n))
   await wait(1.12)
   assert.equal(await page.evaluate(()=>window.game.world.weather.weather),n-1)
 }
 await key('c');await wait(5.48)
 assert.deepEqual(await page.evaluate(()=>window.game.world.weather.weights),[0,0,1,0])
 await key('t');await wait(6)
 assert.ok(await page.evaluate(()=>window.game.world.weather.sunset>.95))
 await page.evaluate(()=>window.game.pause(false))
 await page.waitForFunction(()=>window.game.world.sfx.ctx?.state==='running'&&window.game.world.sfx.index>3,null,{timeout:9200})
 const sound=async()=>page.evaluate(async()=>{
   const {sfx}=window.game.world
   const tap=sfx.ctx.createAnalyser()
   tap.fftSize=4096
   sfx.master.connect(tap)
   let peak=0
   for(let i=0;i<12;i++){
     await new Promise(resolve=>setTimeout(resolve,24))
     const a=new Float32Array(tap.fftSize)
     tap.getFloatTimeDomainData(a)
     for(const f of a)peak=Math.max(peak,Math.abs(f))
   }
   sfx.master.disconnect(tap)
   return {peak,title:sfx.track.title,sources:sfx.ambient.length}
 })
 const playing=await sound()
 assert.ok(playing.peak>.002&&playing.sources>=5)
 assert.equal(playing.title,'The Last Train to Momiji')
 await key('m');await page.waitForTimeout(1060)
 const muted=await sound()
 assert.ok(muted.peak<.00045)
 await key('m');await key('4');await page.waitForTimeout(543)
 const winter=await sound()
 assert.equal(winter.title,'Snow on the Bell Rope')
 assert.ok(winter.peak>.001)
 console.log('Movement, run, spin, camera, shortcuts, interrupted seasons, music and mute',playing,muted.peak,winter)
 await page.context().close()
}

async function rail(){
 const page=await setup()
 await open(page,true)
 await page.evaluate(()=>{
   const {preview,world:{train},advance}=window.game
   window.game.pause()
   const p=train.stops[0].p
   preview('station',0,0,.449,2,15.72,p.x,p.z)
   advance(.5)
 })
 const key=k=>page.keyboard.press(k)
 const wait=t=>page.evaluate(t=>window.game.advance(t,40),t)
 await key('Space');await wait(.317)
 assert.ok(await page.evaluate(()=>!!window.game.world.train.call))
 await key('Space');await wait(.491)
 assert.equal(await page.evaluate(()=>!!window.game.world.train.call),false)
 for(let j=0;j<2;j++){
   await key('Space')
   await wait(7.76)
   const aboard=await page.evaluate(()=>{
     const {hero,train}=window.game.world
     return [!!hero.ride,train.passengers.scale.x,train.tour]
   })
   assert.ok(aboard[0]&&aboard[1]>.99&&aboard[2]>0,'Traveler and fox should be sitting in the train')
   await wait(j===0?17.94:37.42)
   const arrival=await page.evaluate(j=>{
     const {train,hero}=window.game.world
     const p=train.stops[1-j].p
     return [!!hero.ride,train.tour,hero.position.distanceTo(p),hero.nav.valid(p.x,p.z)]
   },j)
   assert.deepEqual(arrival,[false,0,0,true])
 }
 await key('Space');await wait(8.23)
 await key('f');await wait(.736)
 assert.ok(await page.evaluate(()=>{
   const {hero,train}=window.game.world
   return !hero.ride&&hero.position.distanceTo(train.stops[0].p)<.02
 }))
 console.log('Called and cancelled a train, rode both directions, returned early to the correct platform')
 await page.context().close()
}


async function spirits(){
 const page=await setup()
 await open(page,true)
 await page.evaluate(()=>{window.game.pause();window.game.advance(.5)})
 const key=k=>page.keyboard.press(k)
 const wait=t=>page.evaluate(t=>window.game.advance(t,45),t)
 const arrive=async(type,slot=0)=>{
   const near=await page.evaluate(([type,slot])=>{
     const {world:{hero,wonders,sites},advance}=window.game
     const target=sites.filter(s=>s.type===type)[slot]
     hero.reset(target.p.x,target.p.z)
     advance(.604,40)
     return wonders.near()?.type
   },[type,slot])
   assert.equal(near,type)
 }
 await key('1');await wait(5.74)
 await arrive('picnic')
 await key('Space')
 await wait(.361)
 assert.ok(await page.evaluate(()=>window.game.world.hero.pose))
 for(const [season,snack] of [['2',6],['3',7],['4',5],['1',1]]){
   await key(season)
   await wait(5.412)
   assert.deepEqual(await page.evaluate(()=>{
     const {hero,wonders}=window.game.world
     return [!!hero.pose,wonders.seat?.type,wonders.index]
   }),[true,'picnic',snack])
 }
 await key('Space')
 await wait(.382)
 assert.ok(await page.evaluate(()=>!window.game.world.hero.pose))
 await arrive('bath')
 await key('Space');await wait(1.89)
 assert.ok(await page.evaluate(()=>window.game.world.hero.pose?.onsen&&window.game.world.hero.actor.towel.scale.x>.96))
 await key('Home');await wait(2.4)
 assert.ok(await page.evaluate(()=>!window.game.world.hero.pose&&window.game.world.hero.actor.kasa.scale.x>.96))
 await arrive('pagoda')
 await key('Space');await wait(4.49)
 assert.ok(await page.evaluate(()=>window.game.world.flight.state==='afloat'))
 const flight=await page.evaluate(()=>{
   const {world:{hero,flight,land},advance}=window.game
   const goal=hero.position.clone().set(-3,1,-31)
   flight.go(goal)
   advance(5.76,60)
   const p=hero.position
   const alt=p.y-land.relief(p.x,p.z)
   const summit=p.toArray()
   flight.go(goal.set(0,0,0));advance(6.69)
   return {alt,summit,lake:p.toArray()}
 })
 assert.ok(flight.alt>3&&flight.summit[1]>16&&Math.hypot(flight.lake[0],flight.lake[2])<.65)
 await key('Space');await wait(7.613)
 assert.ok(await page.evaluate(()=>{
   const {hero,flight}=window.game.world,p=hero.position
   return !flight.active&&!hero.pose&&hero.nav.valid(p.x,p.z)&&hero.nav.route(p,0,16.4).length>0
 }))
 console.log('Seasonal picnic, bath, return, takeoff, mountain crossing, landing by lake',flight)
 await key('Home');await wait(2.38)
 for(let n=0;n<4;n++){
   await key('g');await wait(.584)
   const guide=await page.evaluate(()=>{
     const {world:{crane,hero,wonders},advance}=window.game
     if(!crane.active)return null
     const s=crane.target
     hero.walkTo(s.p.x,s.p.z,s)
     advance(29.41,40)
     return [s.season,s.found,wonders.found.size,crane.active]
   })
   assert.ok(guide,'Crane should lead to an unvisited guardian')
   assert.equal(guide[1],true)
   assert.equal(guide[2],n+1)
   assert.equal(guide[3],false)
 }
 const result=await page.evaluate(()=>{
    const {hero,wonders,weather}=window.game.world
    return {charms:wonders.pins.filter(p=>p.scale.x>.99).length,fireworks:wonders.festival.count,finale:wonders.festival.finale,hour:weather.hour,walk:hero.walk}
 })
 console.log('Four successful guided walks and joint celebration',result)
 assert.ok(result.charms===4&&result.finale&&result.fireworks>7&&result.hour>=19)
 await key('g');await wait(3.712)
 assert.ok(await page.evaluate(()=>window.game.world.flight.state==='afloat'))
 await key('Home');await wait(2.82)
 assert.ok(await page.evaluate(()=>{
   const {hero,flight,wonders}=window.game.world
   return !flight.active&&!hero.pose&&wonders.found.size===4&&Math.abs(hero.position.z-16.4)<.01
 }))
 await page.context().close()
}


async function seasonal(){
 const page=await setup()
 await open(page,true)
 const verify=await page.evaluate(()=>{
   window.game.pause()
   const {preview,advance,world:{hero,wonders,weather,sites,floats,boat,input,train}}=window.game
   preview('snow',-.3,-.47,.594,3,15.43,1.26,17.991)
   advance(.667)
   input.act()
   advance(2.435)
   const rabbit=wonders.snow.group[0]
   const arrived=rabbit.live&&rabbit.size>.9&&hero.position.distanceTo(rabbit.node.position)>.57
   hero.walkTo(14.715,12.546);advance(10.7)
   const followed=hero.position.distanceTo(rabbit.node.position)
   input.season(1)
   advance(5.43)
   const asleep=!rabbit.live&&rabbit.node.scale.x<.01
   const daytime=floats.every(l=>l.node.scale.x<.01)
   const pier=sites.find(s=>s.type==='lake').p
   hero.reset(pier.x,pier.z)
   weather.setHour(20.758,true)
   advance(1.33)
   const lit=floats.filter(l=>l.light>.2).length
   input.act();boat.through()
   advance(2.87)
   const music=floats.filter(l=>l.excited>0).length
   boat.disembark()
   weather.change(2,true);advance(1.6)
   const dim=floats.every(l=>l.node.scale.x<.01)
   train.wait=0;train.next=0;train.s=187.54;train.speed=0
   hero.reset(-8.06,29.12)
   train.update(0)
   const detour=hero.nav.sideStep(hero.position)
   const safe=detour?.at(-1)
   const clear=safe&&worldRail(safe)>1.61&&!train.occupies(safe.x,safe.z,safe.y)
   function worldRail(p){return window.game.world.land.rail(p.x,p.z)}
   hero.walkTo(-11.26,31.45)
   advance(13.2)
   const passed=hero.position.distanceTo(sites.filter(s=>s.type==='deer')[2].p)<1.92
   return {arrived,followed,asleep,daytime,lit,music,dim,clear,passed}
 })
 console.log('Snow, lanterns and meeting the train on a bend',verify)
 assert.ok(verify.arrived&&verify.followed<3&&verify.asleep)
 assert.ok(verify.daytime&&verify.lit>=30&&verify.music>0&&verify.dim)
 assert.ok(verify.clear&&verify.passed)
 await page.context().close()
}


async function recovery(){
 const page=await setup()
 await open(page,true)
 await page.evaluate(()=>window.game.pause())
 const gate=await page.evaluate(()=>{
   const {hero,studio}=window.game.world
   const p=hero.position.clone().set(-3.934,4.561,-.48).project(studio.camera)
   return [(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight]
 })
 const cursor=dt=>page.evaluate(dt=>{
   window.game.world.input.cursor(dt)
   return document.getElementById('view').style.cursor
 },dt)
 await page.mouse.move(...gate)
 assert.equal(await cursor(.12),'pointer')
 await page.mouse.down()
 await page.mouse.move(gate[0]+132,gate[1])
 assert.equal(await cursor(.12),'grabbing')
 await page.mouse.up()
 assert.equal(await cursor(2.75),'none')
 const branch=await page.evaluate(()=>{
   const {world:{hero,breeze,trees,weather,wonders,input},advance}=window.game
   let p
   for(const k of trees){
     if(k.species==='cedar'||k.species==='pine')continue
     const x=k.x-.957,z=k.z+1.23
     if(!hero.nav.valid(x,z,.28,k.y))continue
     hero.reset(x,z)
     if(!wonders.near()){p=hero.position.toArray();break}
   }
   const counts=[]
   for(let i=0;i<4;i++){
     weather.change(i,true)
     input.act();advance(.156)
     counts.push(breeze.pieces.filter(p=>p.alive&&p.season===i).length)
     advance(6.73)
   }
   return {p,counts}
 })
 assert.ok(branch.p&&branch.counts.every(n=>n>=20),JSON.stringify(branch))
 const saved=await page.evaluate(async()=>{
   const {world:{studio,hero,weather},advance,preview}=window.game
   preview('view',.306,.065,.401,0,15.91,3.6,14.542)
   advance(.353)
   const c=studio.canvas
   const ext=c.getContext('webgl2').getExtension('WEBGL_lose_context')
   if(!ext)throw Error('WEBGL_lose_context unavailable')
   const lost=new Promise(resolve=>c.addEventListener('webglcontextlost',()=>resolve(),{once:true}))
   const restored=new Promise(resolve=>c.addEventListener('webglcontextrestored',()=>resolve(),{once:true}))
   ext.loseContext()
   await lost
   await new Promise(resolve=>setTimeout(resolve,176))
   ext.restoreContext()
   await restored
   window.game.pause(false)
   return [hero.position.x,hero.position.z,weather.weather]
 })
 await page.waitForFunction(()=>window.ready&&window.game.world.studio.lastSeason===0)
 await page.waitForTimeout(450)
 assert.deepEqual(await page.evaluate(()=>{
   const {hero,weather}=window.game.world
   return [hero.position.x,hero.position.z,weather.weather]
 }),saved)
 const image=await page.screenshot({path:'artifacts/restored.png'})
 const stats=await sharp(image).resize(360).stats()
 assert.ok(stats.channels[0].stdev>29&&stats.channels[1].stdev>29)
 console.log('Hover, idle cursor, seasonal branch responses and restored WebGL context',branch.counts,saved)
 await page.context().close()
}

async function summer(){
 const page=await setup()
 await open(page,true)
 await page.keyboard.press('2')
 const states=await page.evaluate(()=>{
  const {preview,advance,world:{shower,hero,rooms,sites,input,weather,effects}}=window.game
  window.game.pause()
  const s=sites.find(s=>s.type==='mill')
  preview('view',-.384,-1.247,.382,1,14.7,s.p.x,s.p.z)
  advance(.61)
  input.act()
  advance(2.434)
  const outside=[shower.rain,shower.open,shower.mesh.visible,hero.actor.kasa.scale.x]
  const room=rooms.find(room=>room.action==='teaShop')
  hero.reset(room.center.x,room.center.z);advance(1.53)
  const covered=[shower.roof,shower.open,hero.actor.kasa.scale.x]
  hero.reset(s.p.x,s.p.z);advance(1.43)
  input.act()
  hero.reset(0,16.4)
  advance(4.6)
  const after=[shower.rain,shower.bow,shower.wet]
  input.season(3)
  advance(7.6)
  const snow=[shower.bow,shower.rain,shower.wet,weather.weather,shower.mesh.visible]
  hero.walkTo(-1.533,8.827);advance(2.36)
  const trails=[effects.stamps.some(s=>s.paw),effects.stamps.some(s=>!s.paw)]
  return {outside,covered,after,snow,trails}
 })
 console.log('Summer weather at the mill, shelter, clearing, snow tracks',states)
 const {outside:o,covered:c,after:a,snow:s,trails}=states
 assert(o[0]>.77&&o[1]>.98&&o[2]&&o[3]<.01)
 assert(c[0]>.95&&c[1]<.01&&c[2]>.9)
 assert(a[0]<.05&&a[1]>.91&&a[2]>.1)
 assert(s[0]<.01&&s[1]===0&&s[2]<.01&&s[3]===3&&!s[4])
 assert.deepEqual(trails,[true,true])
 await page.context().close()
}

async function pond(){
 const page=await setup()
 await open(page,true)
 const values=await page.evaluate(()=>{
   const {preview,advance,world:{studio,sites,fish,input,hero,weather,boat}}=window.game
   window.game.pause()
   const fishSpot=sites.find(s=>s.type==='fish')
   preview('view',-.23,.38,.522,0,14.67,fishSpot.p.x,fishSpot.p.z)
   advance(1.38);input.act()
   advance(1.75)
   const food=fish.food.filter(f=>f.node.scale.x>.2).length
   advance(2.358)
   const near=fish.koi.filter(k=>k.root.position.distanceTo(fishSpot.p)<6.16).length
   const fx=studio.u.showKoi.value
   const map=studio.koi
   const rgba=new Uint8Array(map.width*map.height*4)
   studio.renderer.readRenderTargetPixels(map,0,0,map.width,map.height,rgba)
   let fishPixels=0
   for(let i=3;i<rgba.length;i+=4)if(rgba[i]>13)fishPixels++
   const dock=sites.find(s=>s.type==='lake')
   preview('view',-.43,.19,.517,0,6.15,dock.p.x,dock.p.z)
   advance(.8);input.act()
   boat.go(4.61,4.438);advance(2.428)
   const away=boat.aboard&&hero.position.distanceTo(dock.p)>4.61
   const petals=studio.extras.children.find(m=>m.material?.uniforms?.wakes)
   const wake=petals.material.uniforms.wakes.value
   const displaced=Math.hypot(wake[0].x-wake[5].x,wake[0].y-wake[5].y)
   weather.change(3,true);advance(.718)
   return {food,near,fx,fishPixels,away,displaced,clear:!petals.visible}
 })
 console.log('Koi feeding, refraction, rowboat wake and winter clearing',values)
 assert.ok(values.food>4&&values.near>=13&&values.fx===1&&values.fishPixels>350&&values.fishPixels<210000)
 assert.ok(values.away&&values.displaced>.5&&values.clear)
 await page.context().close()
}
