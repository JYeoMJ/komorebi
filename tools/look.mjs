import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const [what='start',size='1440x900',...extra]=process.argv.slice(2)
const [width,height]=size.split('x').map(Number)
const options=process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}
const browser=await chromium.launch({...options,headless:true,args:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
 page.on('pageerror',e=>console.log('ERROR',String(e),e.stack))
 page.on('console',m=>{if(!['debug'].includes(m.type())&&!m.text().includes('useProgram: program not valid'))console.log(m.type(),m.text().slice(0,4000))})
 await mkdir('artifacts',{recursive:true})
 const url=what==='release'?pathToFileURL(resolve('Komorebi.html')).href:'http://127.0.0.1:4263/?test'
 await page.goto(url,{waitUntil:'load'})
 await page.waitForFunction(()=>window.ready||window.failed,null,{timeout:15000})
 if(await page.evaluate(()=>window.failed))throw Error('failed to initialize')
 for(const word of [what,...extra]) {
   const [name,...params]=word.split(':')
   if(what!=='release') await page.evaluate(args=>{
     const [name,zoom,yaw,pitch,season,hour,x,z,change,fraction]=args
     const {world,preview}=window.game
     preview(name,zoom,yaw,pitch,season,hour,x,z)
     if(change>=0){
       world.weather.change(change)
       world.weather.blend=fraction||0
       world.weather.update(0)
     }
   },[name,...params.map(Number)])
   await page.waitForTimeout(what==='release'?1800:450)
   await page.screenshot({path:'artifacts/'+name+'.png',timeout:15000})
   console.log('Saved',name,await page.evaluate(()=>window.game?.info?.()))
 }
}finally{await browser.close()}
