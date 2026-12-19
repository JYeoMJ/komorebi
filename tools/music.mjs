import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
const args=process.argv.slice(2)
const full=args.includes('album'),rate=full?44100:24000
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage()
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
try{
 await page.goto('http://127.0.0.1:4263/',{waitUntil:'load'})
 await page.waitForFunction(()=>window.ready)
 await mkdir('artifacts',{recursive:true})
 for(const season of [2,0,1,3]){
  if(!full&&args.length&&!args.includes(String(season)))continue
  const result=await page.evaluate(async ({season,rate,full})=>{
    const {Orchestra,compose,reverb,gainNode}=await import('/src/score.js')
    const piece=compose(season)
    const duration=full?piece.duration+2.411:18.1
    const ctx=new OfflineAudioContext(2,Math.round(rate*duration),rate)
    const bus=reverb(ctx,ctx.destination,2.76,.42)
    const orch=new Orchestra(ctx,gainNode(ctx,bus,.82))
    const events=piece.notes.filter(e=>e.time<duration-1)
    for(const e of events)orch.schedule(e,.037)
    const wave=await ctx.startRendering()
    const l=wave.getChannelData(0),r=wave.getChannelData(1)
    let peak=0,rms=0,dc=0
    for(let i=0;i<wave.length;i++){
     rms+=l[i]*l[i]+r[i]*r[i]
     peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));dc+=l[i]+r[i]
    }
    const gain=.91/peak
    const size=wave.length*4
    const buffer=new ArrayBuffer(size+44),v=new DataView(buffer)
    const str=(i,t)=>{for(let j=0;j<t.length;j++)v.setUint8(i+j,t.charCodeAt(j))}
    const u32=(i,n)=>v.setUint32(i,n,true),u16=(i,n)=>v.setUint16(i,n,true)
    str(0,'RIFF');u32(4,size+36);str(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,2);u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);str(36,'data');u32(40,size)
    for(let i=0;i<wave.length;i++){
     const fade=Math.min(1,(wave.length-i)/rate)
     v.setInt16(44+i*4,l[i]*32766*gain*fade,true);v.setInt16(46+i*4,r[i]*32766*gain*fade,true)
    }
    window.wave=new Uint8Array(buffer)
    return {title:piece.title,notes:events.length,length:wave.length,peak,rms:Math.sqrt(rms/(wave.length*2)),dc:dc/(wave.length*2),bytes:buffer.byteLength}
  },{season,rate,full})
  console.log(result)
  const chunks=[]
  for(let offset=0;offset<result.bytes;offset+=1024*1024){
    const chunk=await page.evaluate(start=>{
      const end=Math.min(window.wave.length,start+1024*1024)
      let s=''
      for(let i=start;i<end;i+=32768)s+=String.fromCharCode(...window.wave.subarray(i,Math.min(i+32768,end)))
      return btoa(s)
    },offset)
    chunks.push(Buffer.from(chunk,'base64'))
  }
  await writeFile('artifacts/'+(full?(season+1)+' '+result.title:'music'+season)+'.wav',Buffer.concat(chunks))
 }
}finally{await browser.close()}
