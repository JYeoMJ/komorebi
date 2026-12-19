import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const names=['Arrival','Island of Maples','The Mountain Line','Hanaikada','Dango for Two','The First Pink Light','Summer Rain','After the Shower','River of Fireflies','A Warm Bath','The Longest Night','Snow over the Castle']
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await mkdir('Postcards',{recursive:true})
 await mkdir('artifacts',{recursive:true})
 await page.goto(pathToFileURL(resolve('Komorebi.html')).href+'?test')
 await page.waitForFunction(()=>window.ready||window.failed)
 await page.evaluate(()=>window.game.pause())
 for(const [i,name] of names.entries()){
   const data=await page.evaluate(i=>{
     const {preview,advance,world}=window.game
     const {hero,boat,wonders,lens,train,sites,studio,shower}=world
     if(boat.aboard)boat.disembark()
     const from=(type,season,time,zoom=0,yaw=0,pitch=.354)=>{
       const site=sites.find(s=>s.type===type)
       preview('view',zoom,yaw,pitch,season,time,site?.p.x,site?.p.z)
       advance(.459)
       if(site)wonders.activate(site)
     }
     const pan=(yaw,pitch,zoom,dt=1.443)=>{
       lens.moveTo(yaw,pitch,zoom,.572);advance(dt)
     }
     switch(i){
       case 0:from(null,2,15.5,-.036,-.017,.334);advance(.647);break
       case 1:from(null,2,16.097,2.624,-.289,.313);advance(.573);break
       case 2:
         from('station',2,17.59);advance(8.472)
         train.s=150;train.next=0;train.wait=0;train.speed=4.28
         lens.glide=lens.automatic=null;train.update(0)
         hero.position.copy(train.position)
         lens.wantYaw=-1.47;lens.wantZoom=.36;lens.wantPitch=.337
         lens.update(0,true);advance(.262);break
       case 3:
         from('lake',0,6.193,-.27,.16,.43);advance(.518)
         boat.go(4.61,4.438);advance(1.036)
         lens.moveTo(.814,.457,-.417,1.477);advance(.799);break
       case 4:
         from('picnic',0,15.746,-.14);advance(2.28)
         pan(-.436,.474,-1.051,2.46);break
       case 5:
         from(null,0,14.09,2.593,.129,.344);advance(.57);break
       case 6:
         from(null,1,14.536,-.728,-1.769,.383);shower.toggle()
         advance(3.78);break
       case 7:
         shower.toggle()
         pan(0,.277,-.133,5.47);break
       case 8:
         from(null,1,20.18,-.201,-.394,.37)
         hero.reset(-1.549,8.812);advance(2.65)
         pan(-.413,.324,-.198);break
       case 9:
         from('bath',3,17.423);advance(2.51)
         pan(-.146,.465,-1.061);break
       case 10:from(null,3,22.68,-.149,0,.303);advance(1.026);break
       case 11:from('castle',3,21.86);advance(5.47);break
     }
     studio.resize(true)
     advance(.016)
     const jpg=studio.canvas.toDataURL('image/jpeg',.959).split(',')[1]
     studio.resize()
     return jpg
   },i)
   const file=`Postcards/${String(i+1).padStart(2,'0')} ${name}.jpg`
   const jpg=Buffer.from(data,'base64')
   const {width,height}=await sharp(jpg).metadata()
   assert.ok(width>=3300&&height>2000)
   await writeFile(file,jpg)
   await sharp(jpg).resize(1088).png().toFile(`artifacts/frame${i}.png`)
   console.log(file,width,height,jpg.length)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
