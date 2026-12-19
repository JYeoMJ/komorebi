// Film direction only. Every actor, pose and camera angle uses the playable
// world's own update loop. The edits follow the 72 BPM autumn score.
import {compose,Orchestra,gainNode,reverb} from '../src/score.js'
import {Soundscape} from '../src/sound.js'
import {random,smooth,mix} from '../src/math.js'

const {preview,advance,world}=window.game
const {input,studio,lens,sites,train,hero,boat,wonders,flight,weather}=world
const site=type=>sites.find(s=>s.type===type)
function from(name,season,hour,zoom=0,yaw=0,pitch=.354){
 const s=site(name)
 if(boat.aboard)boat.disembark()
 preview('view',zoom,yaw,pitch,season,hour,s?.p.x,s?.p.z)
 advance(.41)
 if(s)wonders.activate(s)
}
const scenes=[
 [0,()=>{
   from(null,2,15.5,-.178,-.111,.326)
   advance(.832)
 },(t,prev)=>{
   lens.wantZoom=mix(-.178,2.69,smooth(.583,7.85,t))-.197*smooth(11.82,13.9,t)
   lens.wantPitch=.326+.051*smooth(4.3,11,t)
   lens.wantYaw=-.111+.136*smooth(-.533,2.661,t)-.322*smooth(2.16,7.647,t)+.785*smooth(6.34,15.84,t)
   if(prev<1.59&&t>=1.59)input.keys.add('KeyW')
   if(prev<3.25&&t>=3.25)input.keys.delete('KeyW')
   if(prev<6.664&&t>=6.664)input.season(0)
 }],
 [4,()=>{
   from(null,0,14.46,-.393,.181,.303)
   hero.walkTo(14.511,12.12)
   advance(.226)
 },t=>{lens.wantYaw=.177-.334*smooth(-1.14,4.674,t)}],
 [5,()=>{
   from('picnic',0,15.746,-.14)
   advance(2.28)
   lens.moveTo(-.575,.438,-1.098,.758)
   advance(.849)
 },t=>{lens.wantYaw=-.575+.281*smooth(-1.18,4.334,t);lens.wantZoom=-1.098+.198*smooth(-1,4.77,t)}],
 [6,()=>{
   from('pagoda',0,14.835)
   advance(3.911,60)
   flight.go(hero.position.clone().set(-6.3,0,-33.42))
   advance(2.482)
   lens.moveTo(-2.83,.393,-.257,.683)
   advance(1.102)
 },(t,prev)=>{
   if(prev<1.7&&t>=1.7)flight.go(hero.position.clone().set(13.6,0,-15.7))
   lens.wantYaw=-2.83+.743*smooth(.161,7.62,t)
   lens.wantPitch=.393+.17*smooth(1.655,5.7,t)
   lens.wantZoom=-.257+.207*smooth(1.667,7.07,t)
 }],
 [8,()=>{
   from('station',2,17.72)
   advance(8.372,60)
   train.s=146.68;train.next=0;train.wait=0;train.speed=4.28
   lens.automatic=null;lens.glide=null
   train.update(0)
   hero.position.copy(train.position)
   lens.wantYaw=-1.546;lens.wantZoom=.47;lens.wantPitch=.342
   lens.update(0,true)
   advance(.13)
 },t=>{
   lens.wantYaw=-1.61+1.294*smooth(-.48,7.533,t)
   lens.wantPitch=.34+.057*smooth(.872,6.3,t)
   lens.wantZoom=.47+.281*smooth(1.26,7.12,t)
 }],
 [10,()=>{
   from('lake',1,19.764,.011,.066,.359)
   input.keys.add('KeyW')
   advance(1.214)
 },(t,prev)=>{
   if(prev<1.916&&t>=1.916)input.keys.delete('KeyW')
 }],
 [12,()=>{
   from('bath',3,17.43)
   advance(2.1)
   lens.moveTo(-.124,.441,-1.047,4.81)
   advance(1.262)
 },()=>{}],
 [13,()=>{
   advance(24,24)
   from('castle',3,21.42)
   advance(2.772)
 },()=>{}],
 [14,()=>{
   wonders.festival.end=wonders.festival.elapsed
   from(null,3,21.774,2.69,-.54,.42)
   advance(.547)
 },(t,prev)=>{
   lens.wantYaw=-.54+.54*smooth(-1.52,7.2,t)
   lens.wantPitch=.422-.068*smooth(.884,7.12,t)
   lens.wantZoom=2.69*(1-smooth(1.583,7.221,t))
   if(prev<.749&&t>=.749)input.season(2)
   weather.setHour((21.774+17.726*smooth(1.019,7.372,t))%24,true)
 }]
]
let current=-1,prev=-.0001
window.drawAt=(time,record=false,number,rate)=>{
 const bar=time*.3
 const i=scenes.findLastIndex(([b])=>b<=bar+1e-7)
 const [start,init,animate]=scenes[i]
 if(current!==i){
   current=i
   prev=-.0001
   input.keys.clear()
   init()
 }
 const t=Math.max(0,time-start*10/3)
 animate(t,prev)
 advance(Math.max(0,t-Math.max(0,prev)),60)
 prev=t
 if(record){
   const f=new VideoFrame(studio.canvas,{timestamp:Math.round(number*1e6/rate)})
   video.encode(f,{keyFrame:Math.abs(t)<1e-4||number%(rate*2)===0})
   f.close()
 }
}
const error=e=>{throw e}
let video
const frames=[],audio=[]
function output(list){
 return (c,meta)=>{
   if(meta.decoderConfig?.description)list.extra=new Uint8Array(meta.decoderConfig.description)
   const bytes=new Uint8Array(c.byteLength)
   c.copyTo(bytes)
   list.push({ts:c.timestamp,key:c.type==='key',bytes})
 }
}
window.openMovie=config=>{
 video=new VideoEncoder({output:output(frames),error})
 video.configure(config)
}
function b64(bytes){
 if(!bytes)return null
 let binary=''
 for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768))
 return btoa(binary)
}
window.getPackets=kind=>{
 const l=kind==='audio'?audio:frames
 return {extra:b64(l.extra),packets:l.splice(0).map(p=>[p.ts,p.key,b64(p.bytes)])}
}
window.record=async({start,end,total,fps})=>{
 for(let i=start;i<end;i++){
   window.drawAt(i/fps,true,i,fps)
   if(video.encodeQueueSize>=3)await new Promise(resolve=>video.addEventListener('dequeue',resolve,{once:true}))
 }
 if(end===total){await video.flush();video.close()}
 return window.getPackets('video')
}
window.movieSound=async duration=>{
 const rate=44100
 const ctx=new OfflineAudioContext(2,Math.round(rate*duration),rate)
 const bus=reverb(ctx,ctx.destination,2.76,.42)
 const orch=new Orchestra(ctx,gainNode(ctx,bus,.82))
 // The first full verse, with room for the last chord to decay.
 for(const e of compose(2).notes){
   if(e.time>=4*10/3-.027&&e.time<20*10/3-.027)orch.schedule(e,.054-4*10/3)
 }
 const fx=new Soundscape(world)
 const n=ctx.createBuffer(1,rate*7,rate),d=n.getChannelData(0),r=random(1476)
 for(let i=0;i<d.length;i++)d[i]=r(-1,1)
 Object.assign(fx,{ctx,aux:gainNode(ctx,ctx.destination,.536),noise:n,room:bus,orchestra:orch})
 const gust=(t,l,f,v,p,q=.871)=>fx.noiseHit(t,l,f,v,p,'bandpass',q,l*.19)
 for(let i=0;i<17;i++)gust(i*3.18,6.137,r(400,640),r(.039,.089),r(-1,1))
 for(const [t,pan] of [[.566,-.42],[1.136,.19],[14.37,.624],[40.66,-.439],[52.194,.473]]){
   fx.call(t,2194,3024,.027,.212,pan)
   fx.call(t+.197,2819,1795,.021,.276,pan)
 }
 for(const n of [64,67,71,74,78,83]){
   const k=(n-64)/19
   orch.voice('glass',n,6.634+k*k*1.417,2.446,.054,-.632+1.315*k)
 }
 for(let i=0;i<9;i++){
   const t=13.95+.246*i
   fx.call(t,r(163,203),84,.047,.136)
   fx.noiseHit(t,.107,717,.087)
 }
 gust(19.872,4.372,740,.113,.34)
 gust(22.329,4.035,1138,.143,-.47)
 for(const key of [69,76])orch.voice('reed',key,26.379,.543,.066,-.247)
 for(let i=0;i<16;i++){
   const t=26.713+.378*i
   const x=-.36+i*.052
   for(const j of [0,.126]){
     fx.call(t+j,144,63,.066,.137,x)
     fx.noiseHit(t+j,.176,765,.134,x)
   }
   if(i%4===0)gust(t-.24,3.41,383,.129,x)
 }
 for(let i=0;i<3;i++){
   gust(33.356+i*.736,1.409,1564,.106,i%2?-.643:.643)
   orch.voice('glass',[83,86,90][i],33.441+i*.744,2,.044,i%2?-.39:.442)
 }
 gust(35.14,3.287,422,.154,-.24)
 for(const t of [40.48,41.32,41.462,42.41])fx.call(t,367,872,.033,.21,.45)
 for(const t of [43.492,44.267,45.703,46.351,47.49]){
   fx.call(t,92,35,.114,1.116,-.25)
   fx.noiseHit(t,.71,461,.243,-.35,'lowpass')
   for(let j=0;j<13;j++)fx.noiseHit(t+r(.068,.817),.243,r(1800,5100),r(.023,.051),r(-.7,.7))
 }
 for(const [f,v] of [[146.83,.134],[219.72,.063],[294.1,.053],[367.23,.042],[586.21,.023]])fx.call(50.014,f,f*.999,v,4.52,.27,'sine',true)
 const track=await ctx.startRendering()
 const data=[track.getChannelData(0),track.getChannelData(1)]
 let peak=0
 for(const c of data)for(const v of c)peak=Math.max(peak,Math.abs(v))
 const encoder=new AudioEncoder({output:output(audio),error})
 encoder.configure({codec:'mp4a.40.2',bitrate:192000,sampleRate:rate,numberOfChannels:2})
 const length=track.length
 for(let i=0;i<length;i+=8192){
   const count=Math.min(length-i,8192)
   const samples=new Float32Array(count*2)
   for(let j=0;j<count;j++){
     const gain=.914/peak*Math.min(1,(length-i-j)/rate)
     for(let k=0;k<2;k++)samples[j+k*count]=data[k][i+j]*gain
   }
   const a=new AudioData({format:'f32-planar',data:samples,timestamp:Math.round(i*1e6/rate),sampleRate:rate,numberOfFrames:count,numberOfChannels:2})
   encoder.encode(a);a.close()
 }
 await encoder.flush();encoder.close()
 return window.getPackets('audio')
}
