import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'

// Deterministic filmstrips of a moving scene for art / playability review.
const [name='sail',size='1160x720',...extra]=process.argv.slice(2)
const [width,height]=size.split('x').map(Number)
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width,height}})
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text())})
 await mkdir('artifacts',{recursive:true})
 await page.goto('http://127.0.0.1:4263/?test')
 await page.waitForFunction(()=>window.ready||window.failed)
 await page.evaluate(()=>window.game.pause())
 for(const kind of [name,...extra]){
   const base=kind.split(':')[0]
   const frames=await page.evaluate(kind=>{
     const {world,preview,advance}=window.game
     const {hero,wonders,sites,train,input,lens,boat}=world
     const [what,index='0',season='2',hour='15.5',zoom='0',yaw='0',pitch='.354']=kind.split(':')
     const list=sites.filter(s=>s.type===what)
     const site=list.length?list[Number(index)]:sites.find(s=>s.type==='lake')
     const p=site.p
     if(boat.aboard)boat.disembark()
     preview('view',+zoom,+yaw,+pitch,+season,+hour,p.x,p.z)
     advance(.35)
     if(what==='rain'||what==='shower'){
       const s=sites.find(s=>s.type==='mill')
       if(what==='shower')preview('view',-.387,-.936,.46,1,15.314,s.p.x,s.p.z)
       else preview('view',-.286,-.091,.324,1,14.511)
       advance(.43)
       if(what==='shower')wonders.activate(s)
       else world.shower.toggle()
       return [.58,.48,1.48,1.63,1.45,1.31,1.47,1.12,2.83,2.1,1.48,1.61]
     }
     if(what==='river'){
       const s=sites.find(s=>s.type==='lake')
       preview('view',-.27,.16,.43,+season,+hour,s.p.x,s.p.z)
       advance(.46)
       wonders.activate(s)
       advance(.518)
       boat.go(4.61,4.438)
       return [.362,.674,.713,.669,.599,1.025,.932,.958,1.157,.847,.821,1.038]
     }
     if(what==='traces'){
       preview('view',-.66,.338,.736,3,14.685,.1,18.87)
       advance(.33)
       hero.walkTo(-1.533,8.827)
       return [.73,.74,.47,.62,.5,.745,1.297]
     }
     if(what==='bunny'){
       preview('view',-.74,-.732,.652,3,+hour,1.271,17.99)
       advance(.6,35)
       const s=sites.filter(s=>s.type==='snowman')[+index]
       wonders.activate(s)
       return [.251,.418,.869,1.74,.362,1.742,2,1.6,2.54,1.72]
     }
     if(what==='snack'){
       const s=sites.find(s=>s.type==='picnic')
       hero.reset(s.p.x,s.p.z);wonders.activate(s)
       return [2.45,1.81,1.59,1.07,3.25,1.31,1.137,1.62,1.68]
     }
     if(what==='sail'){
      wonders.activate(site)
      input.keys.add('KeyW')
      advance(3.13)
      input.keys.delete('KeyW')
      return [0,.48,.72,1,.98,1,1.72,2.03,2.45,3.68,2.23,3.92,2.1,2.88]
     }
     if(what==='finale'){
       for(const s of sites.filter(s=>s.type==='spirit')){
         hero.reset(s.p.x,s.p.z);advance(.46);wonders.activate(s)
       }
       return [.48,1.537,1.71,1.72,1.761,1.527,2.052,1.622,1.62,1.699,1.61,1.687,1.623,1.609,1.58,2.631,2.701,2.27]
     }
     if(what==='flight'){
       const s=sites.find(s=>s.type==='pagoda')
       hero.reset(s.p.x,s.p.z);wonders.activate(s)
       return [.257,.582,.791,1.034,.835,.891,1.013,1.032,1.112,1.235,1.636,1.72,1.226,1.335,1.263,1.167,1.021,.972,1.22,.971,1.366,1.125]
     }
     if(what==='station'){
      train.s=104;train.next=0;train.wait=0;train.update(.01)
      wonders.activate(site)
      return [.4,1.9,1,1.62,.78,2.48,1.571,2.31,1.17,2.34,2.461,1.7,1.53,1.54,1.52,1.37,2.28,2.61,3.42,1.84,2.1,1.41,2.91,2.67]
     }
     if(what==='hanami'){
       const s=sites.find(s=>s.type==='picnic')
       hero.reset(s.p.x,s.p.z);wonders.activate(s)
       lens.wantZoom=-.58
       return Array.from({length:10},()=>1.21)
     }
     if(what.startsWith('rest')){
       preview('view',+zoom,+yaw,+pitch,+season,+hour)
       advance(6.87)
       return [1.64,1,1.18,2.921,4.73,2.84]
     }
     if(what==='guide'){
       preview('view',+zoom,+yaw,+pitch,+season,+hour)
       world.crane.invite(hero.pet.root.position)
       const g=world.crane.target
       hero.walkTo(g.p.x,g.p.z,g)
       return [.28,.46,.88,.921,1,1,1,1,1,1,1,1,1,1,1,1]
     }
     if(what==='walk'){
       const site=world.sites[+index]
       preview('view',+zoom,+yaw,+pitch,+season,+hour)
       hero.walkTo(site.p.x,site.p.z,site)
       return Array.from({length:16},()=>1)
     }
     wonders.activate(site)
     if(what==='castle')return [.37,1.73,2.031,2.448,2.38,2.491,2.28,2.293,2.123]
     return [.58,1.73,2.031,2.448]
   },kind)
   for(const [i,seconds] of frames.entries()){
    const stats=await page.evaluate(([sec,base,i])=>{
     const {advance,world}=window.game
     if(base==='river'){
       const {lens,boat}=world
       if(i===2)lens.moveTo(.814,.457,-.417,1.477)
       if(i===5){boat.go(-9.16,1.67);lens.moveTo(1.19,.788,-.527,1.629)}
       if(i===8)lens.moveTo(2.114,.437,-.146,2.14)
       if(i===10)lens.moveTo(.544,.363,.217,1.125)
     }
     if(base==='rain'||base==='shower'){
       const {lens,shower,hero}=world
       if(i===3)lens.moveTo(-1.396,.322,-.773,1.181)
       if(i===4)lens.moveTo(-3.383,.414,-.843,1.145)
       if(i===5)lens.moveTo(-4.84,.476,-.362,1.119)
       if(i===6){lens.moveTo(-6.24,.335,.012,1.33);if(base==='rain')hero.walkTo(-1.533,8.827)}
       if(i===7)shower.toggle()
       if(i===9)lens.moveTo(-6.535,.197,-.462,1.56)
       if(i===10)lens.moveTo(-6.406,.307,.327,1.298)
       if(i===11){hero.reset(0,16.4);lens.moveTo(-6.283,.294,-.116,.87)}
     }
     if(base==='bunny'){
       if(i===4){world.hero.walkTo(14.715,12.546);world.lens.moveTo(1.44,.623,-.396,1.028)}
       if(i===7)world.lens.moveTo(2.09,.529,-.494,1.22)
     }
     if(base==='snack'){
       if(i===1)world.lens.wantZoom=-.998
       if(i===2||i===4||i===7)world.input.season(i===2?1:i===4?2:3)
       if(i===2||i===4||i===7)advance(4.81,35)
       if(i===4)world.weather.setHour(17.45,true)
       if(i===6)world.weather.setHour(19.3,true)
       if(i===7)world.weather.setHour(15.48,true)
       if(i===8)world.lens.wantZoom=-.596
     }
     if(base==='hanami')world.lens.wantYaw=-3.14+i*.593
     if(base==='flight'){
       const {flight,hero,lens}=world
       if(i===5)flight.go(hero.position.clone().set(-4.6,0,-35.2))
       if(i===8){lens.wantYaw=-2.986;lens.wantPitch=.446;lens.wantZoom=-.156}
       if(i===10)flight.go(hero.position.clone().set(13.6,0,-20))
       if(i===11){lens.wantYaw=-1.137;lens.wantPitch=.568}
       if(i===13)flight.go(hero.position.clone().set(-7.7,0,-1.2))
       if(i===15){lens.wantYaw=-.233;lens.wantPitch=.483;lens.wantZoom=.145}
       if(i===17)flight.land()
     }
     advance(sec,35)
     const {hero,lens,guardian,train}=world
     if(base==='bunny'){
       const f=world.wonders.snow.group[0]
       return [f.live,f.age,f.size,f.node.position.toArray().map(n=>+n.toFixed(2)),f.progress,hero.pet.root.position.toArray().map(n=>+n.toFixed(2))]
     }
     return [hero.position.toArray().map(v=>+v.toFixed(1)),lens.yaw.toFixed(2),!!hero.ride,!!hero.pose,!!train.call,train.s.toFixed(2),!guardian.dormant]
    },[seconds,base,i])
    const key=base+i
    await page.screenshot({path:'artifacts/'+key+'.png'})
    console.log(key,stats.join(' '))
    if(base==='station'&&i>6&&!stats[2]&&!stats[4])break
   }
 }
}finally{
 console.log(errors.slice(0,9))
 if(errors.length)process.exitCode=1
 await browser.close()
}
