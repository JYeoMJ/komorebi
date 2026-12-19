import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const test=process.argv.includes('test')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--autoplay-policy=no-user-gesture-required']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
 page.on('pageerror',e=>console.log(e.message))
 await page.goto(pathToFileURL(resolve(test?'artifacts/sample.mp4':'Komorebi.mp4')).href)
 const video=page.locator('video')
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
 const info=await video.evaluate(v=>{
   v.pause();v.muted=true;v.controls=false
   return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,audio:v.webkitAudioDecodedByteCount,video:v.webkitVideoDecodedByteCount,error:v.error?.message}
 })
 console.log(info)
 assert.equal(info.width,1920);assert.equal(info.height,1080)
 assert(Math.abs(info.duration-(test?3:56))<.168)
 assert(info.audio>0)
 await mkdir('artifacts',{recursive:true})
 for(let t=0;t<(test?3:56);t++){
  await video.evaluate(async (v,t)=>{
    await new Promise(resolve=>{v.onseeked=resolve;v.currentTime=t+.39})
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  },t)
  const data=await page.screenshot({path:'artifacts/reel'+t+'.png'})
  const stats=await sharp(data).resize(180).raw().toBuffer()
  if(Math.max(...stats)-Math.min(...stats)<64)throw Error('Blank frame '+t)
 }
 console.log('All seeks decoded')
}finally{await browser.close()}
