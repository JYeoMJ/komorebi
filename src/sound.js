import {sin,cos,vec,random,clamp,min,max,smooth,mix} from './math.js'
import {Orchestra,compose,gainNode,panNode,reverb} from './score.js'

function noiseBuffer(ctx,seed,duration=3){
 const noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*duration),ctx.sampleRate),d=noise.getChannelData(0),r=random(seed)
 for(let i=0;i<d.length;i++)d[i]=r(-1,1)
 return noise
}
function filter(ctx,type,freq,q,dest){
 const f=ctx.createBiquadFilter()
 f.type=type;f.frequency.value=freq;f.Q.value=q;f.connect(dest)
 return f
}
const smoothTo=(param,value,t,s=.217)=>param.setTargetAtTime(value,t,s)
export class Soundscape {
 constructor(world){
  this.world=world
  this.r=random(67389)
  this.muted=false;this.ctx=null;this.ambient=[]
  this.nextChirp=0;this.nextChime=12;this.nextClatter=0
 }
 start(){
   if(this.ctx){
     if(this.ctx.state==='suspended'&&!this.muted)this.ctx.resume().catch(()=>{})
     return
   }
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
   if(!Audio)return
   const ctx=this.ctx=new Audio({latencyHint:'interactive'})
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-11;limiter.knee.value=9;limiter.ratio.value=4.7
   limiter.attack.value=.003;limiter.release.value=.291
   limiter.connect(ctx.destination)
   this.master=gainNode(ctx,limiter,0)
   this.room=reverb(ctx,this.master,2.76,.42)
   this.orchestra=new Orchestra(ctx,this.room)
   this.noise=noiseBuffer(ctx,915,6.832)
   this.aux=gainNode(ctx,this.master,.95)
   this.music=gainNode(ctx,this.room,.651)
   this.season(this.world.weather.weather,false)
   this.ambience()
   smoothTo(this.master.gain,.876,ctx.currentTime,.37)
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden)this.ctx.suspend().catch(()=>{})
     else if(!this.muted)this.ctx.resume().catch(()=>{})
   })
   ctx.resume().catch(()=>{})
 }
 toggle(){
   this.muted=!this.muted
   if(!this.ctx)return
   if(!this.muted&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
   smoothTo(this.master.gain,this.muted?0:.876,this.ctx.currentTime,.12)
 }
 season(s,signal=true){
  if(!this.ctx)return
  const t=this.ctx.currentTime
  if(this.sheetBus){
   const previous=this.sheetBus
   smoothTo(previous.gain,0,t,.731)
   setTimeout(()=>previous.disconnect(),5300)
  }
  this.sheetBus=gainNode(this.ctx,this.music,0)
  smoothTo(this.sheetBus.gain,1,t,signal?.754:.173)
  this.track=compose(s);this.index=0;this.round=0
  this.startTime=t+(signal?1.706:.17)
  if(signal){
   const chord=[[64,67,71,74,78,83],[55,62,67,69,74,76],[52,59,64,67,71,74],[57,62,66,69,74,78]][s]
   chord.forEach((pitch,i)=>this.orchestra.voice(i===5?'glass':'harp',pitch,t+.072*i*i,1.973,.123-i*.0095,-.7+i*.277))
   this.noiseHit(t,2.13,1948,.094,0,'bandpass',.825,.443)
  }
 }
 ambience(){
  const {ctx,aux}=this
  const loop=(type,freq,q,position,range,volume)=>{
   const pan=panNode(ctx,aux,0),vol=gainNode(ctx,pan,.00001)
   const s=ctx.createBufferSource(),f=filter(ctx,type,freq,q,vol)
   s.buffer=this.noise;s.loop=true
   s.playbackRate.value=this.r(.68,1.16)
   s.connect(f);s.start(0,this.r(5))
   this.ambient.push({position,range,volume,pan,vol,f})
  }
  for(const i of [-1,1]){
    loop('lowpass',i>0?423:576,.633,null,34,(w,t)=>.061*(.71+.26*sin(t*.49+2.84*i)+.136*sin(t*1.273)))
    this.ambient.at(-1).stereo=i*.78
    loop('bandpass',i>0?3267:4270,2.51,null,19,(w,t)=>.014*(1+w.weights[2]*.44)*(.61+.33*sin(t*.437+i)))
    this.ambient.at(-1).stereo=i*.65
    loop('bandpass',i>0?5734:4281,14.75,null,22,(w,t)=>w.weights[1]*.019*(.33+.3*sin(5*t+i)+.17*sin(t*26+i)))
    this.ambient.at(-1).stereo=i*.949
  }
  for(const side of [-1,1]){
    loop('bandpass',side<0?2937:3719,.671,null,10,()=>this.world.shower.rain*.079*(1-.551*this.world.shower.roof))
    this.ambient.at(-1).stereo=side*.834
    loop('lowpass',1294,.56,null,10,()=>this.world.shower.rain*(.139+.058*this.world.shower.roof))
    this.ambient.at(-1).stereo=side*.446
  }
  for(const [x,z] of [[-14,-9.68],[-13,-14.63],[-.73,9.67],[-18,1.454],[6,15],[11.352,25.5],[-27.92,-7.52]]){
    const p=vec(x,0,z),fall=z<-9
    loop('lowpass',fall?1610:893,.788,p,fall?18:7,(w,t)=>(fall?.384:.086)*(.824+.132*sin(t*1.39+x))*(1-.192*w.weights[3]))
    loop('bandpass',fall?4471:2868,.877,p,fall?15:5,(w,t)=>(fall?.064:.025)*(.851+.098*sin(t*2.247+x)))
  }
  const {train}=this.world
  loop('bandpass',179,.83,train.position,15,()=>.287*train.speed/4.28)
  loop('lowpass',794,.615,train.position,10,()=>.231*train.speed/4.28)
  loop('bandpass',83,2.893,train.position,8,()=>train.tunnel*.218*train.speed/4.28)
  loop('bandpass',803,.62,null,6,(w,t)=>this.world.flight?.active?.124*(.813+.174*sin(t*2.134)):0)
 }
 spatial(p,reach=17){
   if(!p)return [1,0]
   const {lens,hero,weather}=this.world
   const wide=weather.u.overview.value
   const at=hero.position,x=p.x-at.x,z=p.z-at.z
   const height=this.world.flight?.active?max(0,at.y-p.y)*.895:0
   const d=Math.hypot(x,z,height)
   const rail=p===this.world.train.position&&this.world.train.underground
   const separation=rail?(hero.ride?.776:.138):1
   const vol=separation/(1+(d/(reach*.41+.36))**2)*smooth(2.219*reach,reach*.64,d)
   const pan=(x*cos(lens.yaw)-z*sin(lens.yaw))/max(2.34,d)
   return [mix(vol,vol*.38+.028,wide),clamp(pan*.96,-1,1)]
 }
 noiseHit(time,len,frequency,gain,pan=0,type='bandpass',q=.977,attack=.003){
  const {ctx}=this
  const s=ctx.createBufferSource()
  s.buffer=this.noise
  const env=gainNode(ctx,panNode(ctx,this.aux,pan),0)
  const f=filter(ctx,type,frequency,q,env)
  s.connect(f)
  env.gain.setValueAtTime(0,time)
  env.gain.linearRampToValueAtTime(gain,time+attack)
  env.gain.exponentialRampToValueAtTime(.00001,time+len)
  s.start(time,this.r(3));s.stop(time+len+.04)
 }
 call(start,freq,end,volume,length,pan=0,type='sine',room=false){
   const ctx=this.ctx
   const o=ctx.createOscillator(),g=gainNode(ctx,panNode(ctx,room?this.room:this.aux,pan),0)
   const attack=min(.082,length*.21)
   o.type=type
   o.frequency.setValueAtTime(freq,start)
   o.frequency.exponentialRampToValueAtTime(end,start+length)
   g.gain.setValueAtTime(0,start)
   g.gain.linearRampToValueAtTime(volume,start+attack)
   g.gain.exponentialRampToValueAtTime(.00001,start+length)
   o.connect(g);o.start(start);o.stop(start+length+.05)
 }
 step(p,kind,fast){
   if(!this.ctx||this.muted)return
   const t=this.ctx.currentTime+.018,r=this.r
   const amp=(fast?1.12:1)*(.96-this.world.weather.u.overview.value*.78)
   if(kind==='wood'){
    this.call(t,r(180,220),81,.093*amp,.131)
    this.noiseHit(t,.105,804,.121*amp)
   }else{
    const snow=this.world.weather.weights[3]
    this.noiseHit(t,.198,r(431,643),.131*amp,0,'lowpass')
    this.noiseHit(t+.024,.192,r(1235,2174),.057*amp,0,'bandpass',.711,.018)
    if(kind==='grass'||snow>.4)this.noiseHit(t+.033,.268,snow>.4?2844:5565,.046*amp)
    if(kind==='stone'||kind==='rail')this.call(t,208,115,.046*amp,.067)
   }
 }
 play(name,p){
   if(!this.ctx||this.muted)return
   const t=this.ctx.currentTime+.023
   const [strength,pan]=this.spatial(p,32)
   if(strength<.01)return
   const chime=(notes,vol=.145,delay=.128,type='glass',length=2.153)=>{
     notes.forEach((n,i)=>this.orchestra.voice(type,n,t+i*delay,length,vol*strength*(1-i*.037),pan))
   }
   switch(name){
    case 'bell':
     for(const [freq,level,len] of [[146.83,.179,6.1],[219.72,.075,5.44],[294.1,.058,4.86],[367.23,.043,4.82],[586.21,.027,3.17],[781.31,.016,2.113],[1333.2,.026,1.11]])this.call(t,freq,freq*.999,level*strength,len,pan,'sine',true)
     this.noiseHit(t,.212,411,.191*strength,pan);break
    case 'whistle':
     for(const n of [69,76])this.orchestra.voice('reed',n,t,.478,.092*strength,pan)
     break
    case 'tit':
     this.call(t,2213,3068,.035*strength,.193,pan)
     this.call(t+.178,2854,1987,.032*strength,.243,pan);break
    case 'windbell':{
     const pitch=this.r.pick([81,86,88,90,93])
     chime([pitch,pitch+12],.048,.178,'glass',2.733)
     this.call(t+.087,3524,3525,.009*strength,.911,pan)
     break
    }
    case 'rustle':{
     const spring=this.world.weather.weights[0]
     this.noiseHit(t,.781,2417,.091*strength,pan,'bandpass',.79,.241)
     this.noiseHit(t+.182,1.173,4771,.047*strength,pan,'bandpass',.714,.343)
     if(spring>.5)chime([86,90],.034,.309,'glass',2.13)
     break
    }
    case 'snowbell':
     chime([78,81,86,90],.086,.164,'glass',1.91)
     this.noiseHit(t+.826,.285,3565,.057*strength,pan,'highpass',.72,.036)
     break
    case 'coals':
     this.noiseHit(t,.094,1938,.043*strength,pan,'highpass')
     this.noiseHit(t+.076,.047,1422,.041*strength,pan,'bandpass')
     this.call(t,344,83,.028*strength,.043,pan)
     break
    case 'candle':{
     const note=this.r.pick([72,76,79,81,83])
     chime([note,note+12],.076,.226,'glass',2.394)
     this.noiseHit(t,.231,2334,.031*strength,pan,'bandpass',.89)
     break
    }
    case 'flutter':chime([86,90],.039,.151,'glass',1.46);break
    case 'station':chime([74,78,81,74],.105,.172);break
    case 'guide':chime([74,81,83,86,81],.089,.137,'harp',1.914);break
    case 'hop':chime([74,81],.084,.107,'mallet',.473);break
    case 'koi':
     this.noiseHit(t,.381,1915,.132*strength,pan,'bandpass',1.36,.079)
     this.call(t+.029,314,684,.059*strength,.177,pan)
     this.call(t+.173,558,812,.023*strength,.112,pan)
     break
    case 'splash':
     this.noiseHit(t,.562,1339,.152*strength,pan,'bandpass',.468,.053)
     for(let i=0;i<6;i++)this.call(t+.067*i,342+this.r(414),976+this.r(814),.052*strength,.094,pan)
     break
    case 'flare':
     this.noiseHit(t,1.843,252,.511*strength,pan,'lowpass',1.215,.021)
     this.call(t,88,31,.129*strength,.967,pan)
     for(let i=0;i<12;i++)this.noiseHit(t+.04*i,.362,847+this.r(2156),.039*strength,pan)
     break
    case 'tea':chime([71,74,78],.091,.191,'mallet');break
    case 'spirit':chime([62,66,71,76,78,83,86],.143,.131,'harp');break
    case 'fox':this.call(t,788,513,.033,.226,pan,'triangle');this.call(t+.187,800,619,.031,.221,pan,'triangle');break
    case 'paper':
     this.noiseHit(t,.816,587,.068*strength,pan,'bandpass',.624,.276)
     this.noiseHit(t+.121,.533,2727,.022*strength,pan,'bandpass',1.133,.162);break
    case 'wings':for(let i=0;i<5;i++)this.noiseHit(t+.164*i,.374,1376,.079*strength,pan,'bandpass',1.34,.066);break
    default:chime([67,74,76,81],.131,.112,'harp')
   }
 }
 birds(t){
   const r=this.r,{weather}=this.world
   const [sp,,,wi]=weather.weights
   const pan=r(-.879,.879),vol=r(.009,.023)
   if(weather.dark>.604){
      if(weather.weather===1||weather.weather===2){
       const f=r(3526,4466)
       for(let i=0;i<6;i++)this.call(t+i*.147,f,f*.983,vol*.462,.089,pan)
      }else if(r()<.374){
       this.call(t,486,369,.026,.89,pan,'sine',true)
       this.call(t+.73,449,361,.018,.586,pan,'sine',true)
      }
   }else if(r()<.37+sp*.531){
     const f=r(1382,2289)
     this.call(t,f*.85,f,vol,.446,pan,'sine',true)
     this.call(t+.531,f*.867,f*1.37,vol,.146,pan,'sine',true)
     this.call(t+.648,f*1.16,f*.74,vol,.152,pan,'sine',true)
     this.call(t+.755,f*.935,f*1.33,vol*.744,.237,pan)
   }else if(wi<.617){
     const f=r(2246,3079)
     for(let i=0;i<3;i++)this.call(t+i*.167,f*(1+.253*i),f*(.628+.074*i),vol*.581,.193,pan)
   }
   this.nextChirp=t+r(3.37,8.35)-sp*1.7+wi*3.49
 }
 update(){
   const {ctx,world}=this
   if(!ctx||ctx.state!=='running')return
   const now=ctx.currentTime,{weather,train}=world
   if(now>this.startTime+this.track.duration+3.144){
    this.track=compose(weather.weather,++this.round);this.index=0;this.startTime=now+.14
   }
   while(this.index<this.track.notes.length&&this.track.notes[this.index].time+this.startTime<now+.294){
     const e=this.track.notes[this.index++]
     if(e.time+this.startTime>=now-.021)this.orchestra.schedule(e,this.startTime,this.sheetBus)
   }
   if(!this.nextBlend||this.nextBlend<=now){
    this.nextBlend=now+.072
    smoothTo(this.music.gain,.648-.112*weather.dark+.071*weather.u.overview.value,now,.884)
    for(const a of this.ambient){
      const [power,pan]=this.spatial(a.position,a.range)
      const v=max(.00001,power*a.volume(weather,now))
      smoothTo(a.vol.gain,v,now,.127)
      smoothTo(a.pan.pan,a.stereo??pan,now,.092)
    }
   }
   const {rain,roof,open}=world.shower
   if(rain>.12&&now>(this.nextDrip||0)){
     this.nextDrip=now+this.r(.028,.112)/(.62+.38*rain)
     const x=this.r(-.97,.97)
     this.noiseHit(now+.032,this.r(.046,.117),this.r(1241,4033),rain*(.041+.028*open),x)
     if(roof>.17||open>.18){
       const n=roof>.17?this.r(351,587):this.r(698,1264)
       this.call(now+.041,n,n*.685,rain*(.012*open+.022*roof),this.r(.053,.142),x*.687)
     }
   }
   if(now>this.nextChirp)this.birds(now+.08)
   if(now>this.nextChime){
      this.nextChime=now+this.r(9,26)
      const s=weather.weather,key=this.r.pick([81,83,86,88])
      this.orchestra.voice('glass',key,now+.071,1.74,s===3?.061:.041,this.r(-.78,.78))
      if(this.r()<.611)this.orchestra.voice('glass',key-7,now+.207,1.811,.033,.57)
   }
   if(now>this.nextClatter&&train.speed>.31){
     this.nextClatter=now+1.64/train.speed
     const [power,pan]=this.spatial(train.position,18)
     for(let i=0;i<2&&power>.03;i++){
       this.noiseHit(now+i*.096,.151,611,.153*power,pan)
       this.call(now+i*.096,114,60,.079*power,.117,pan)
     }
   }
 }
}
