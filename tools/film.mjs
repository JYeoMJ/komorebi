import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {mkdir,writeFile} from 'node:fs/promises'
import {movie} from './mux.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const args=process.argv.slice(2)
const preview=args.includes('strip'),test=args.includes('test')
const [width,height]=preview?[864,486]:[1920,1080]
const duration=test?3:56,fps=60,total=duration*fps
const entry=pathToFileURL(resolve('Komorebi.html')).href+'?test'
const options=process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}
const browser=await chromium.launch({...options,headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
try{
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,offline:true})
 page.on('pageerror',e=>console.error(e.stack))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,480))})
 await page.goto(entry)
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>window.game.pause())
 if(args.includes('capabilities')){
   console.log(await page.evaluate(async()=>{
     const {world,advance}=window.game
     advance(.032)
     const a=await AudioEncoder.isConfigSupported({codec:'mp4a.40.2',bitrate:192000,sampleRate:44100,numberOfChannels:2})
     const config={codec:'avc1.64002a',width:1920,height:1080,framerate:60,bitrate:18000000,latencyMode:'realtime',avc:{format:'avc'}}
     const v=await VideoEncoder.isConfigSupported(config)
     const status=[]
     if(v.supported){
       const encoder=new VideoEncoder({output:(chunk,meta)=>status.push([chunk.type,chunk.byteLength,meta.decoderConfig?.description?.byteLength]),error:e=>status.push(e.message)})
       encoder.configure(config)
       for(let i=0;i<7;i++){
         advance(1/60)
         const f=new VideoFrame(world.studio.canvas,{timestamp:Math.round(i*1e6/60)})
         encoder.encode(f,{keyFrame:i===0});f.close()
       }
       await encoder.flush()
       encoder.close()
     }
     return {aac:a.supported,avc:v.supported,status}
   }))
 }

 else{
  await mkdir('artifacts',{recursive:true})
  const code=await build({entryPoints:['tools/direction.js'],write:false,bundle:true,format:'iife',target:'es2021'})
  await page.addScriptTag({content:code.outputFiles[0].text})
  if(preview){
   for(let i=0;i<56;i++){
    const info=await page.evaluate(index=>{
     const {lens,hero,train}=window.game.world
     for(let j=0;j<5;j++)window.drawAt(index+j*.17)
     return [hero.position.x,hero.position.z,lens.yaw,lens.pitch,lens.zoom,train.s].map(n=>n.toFixed(2)).join(' ')
    },i)
    await page.screenshot({path:`artifacts/film${i}.png`})
    if(args.includes('detail'))console.log(i,info)
   }
   console.log('56 previews ready')
  }else{
   const video={rate:60000,delta:1000,width,height,bitrate:23200000,keys:[],samples:[]}
   const audio={rate:44100,delta:1024,width:0,height:0,bitrate:192000,keys:[],samples:[]}
   function absorb(track,batch){
    if(batch.extra)track.extra=Buffer.from(batch.extra,'base64')
    for(const [timestamp,key,data] of batch.packets){
      if(track===video&&Math.abs(timestamp-Math.round(track.samples.length*1e6/fps))>1)throw Error('Unexpected video timestamp '+timestamp+' after '+track.samples.length)
      if(key)track.keys.push(track.samples.length+1)
      track.samples.push(Buffer.from(data,'base64'))
    }
   }
   absorb(audio,await page.evaluate(t=>window.movieSound(t),duration))
   if(!audio.extra)audio.extra=Buffer.from([0x12,0x10])
   console.log(audio.samples.length,'AAC packets',audio.extra.toString('hex'))
   await page.evaluate(config=>window.openMovie(config),{width,height,bitrate:video.bitrate,codec:'avc1.64002a',framerate:fps,latencyMode:'realtime',bitrateMode:'variable',avc:{format:'avc'}})
   for(let start=0;start<total;start+=60){
    const end=Math.min(total,start+60)
    absorb(video,await page.evaluate(opts=>window.record(opts),{start,end,total,fps}))
    if(start%240===0)console.log('Frame',end,'of',total)
   }
   if(video.samples.length!==total||!video.extra)throw Error('Incomplete video '+video.samples.length)
   const mp4=movie(video,audio)
   const file=test?'artifacts/sample.mp4':'Komorebi.mp4'
   await writeFile(file,mp4)
   console.log(file,(mp4.length/1e6).toFixed(2)+' MB',video.keys.length,'sync frames')
  }
 }
}finally{await browser.close()}
