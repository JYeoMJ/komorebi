import {TAU,sin,exp,clamp,smooth,random,min,max,floor} from './math.js'

// Original score. The numbers in the four melody lines are MIDI pitches.
// A dot is a breath. A dash lets the previous note ring for another pulse.
const chords={
 D:[38,45,54,57,62,64],G:[31,43,50,54,59,62],A:[33,45,52,57,61,64],
 Bm:[35,42,50,54,59,62],Em:[40,47,55,59,62,66],Fs:[30,42,49,57,61,66],
 C:[36,43,52,55,59,62],Ds:[38,45,52,55,57,62],As:[33,45,52,55,59,62],
 Df:[30,42,50,57,62,64],G6:[31,43,50,55,59,64],Bm9:[35,47,54,57,61,62],
 Am:[33,45,52,55,60,64],F:[29,41,48,55,57,60],C6:[36,43,50,55,57,64],
 D7:[38,45,52,54,60,64],Em9:[28,40,52,55,59,66],Af:[33,45,52,57,62,64]
}
export const pieces=[
 {
  title:'The First Pink Light',pulses:6,bpm:83,
  sequence:'G A Fs Bm Em A D D G G6 Df Bm9 Em As D D',
  lead:[
   '71 - 74 76 - 78','76 - - 74 73 69','69 - 66 69 - 73','71 - - - . 66',
   '67 - 71 74 - 76','73 71 69 - . 64','66 - 69 74 - 78','76 - 74 - - .',
   '79 - 78 74 71 -','76 - - 74 - 71','69 - 74 76 - 78','73 - 71 - . 66',
   '67 69 71 - 74 76','81 - 79 76 74 73','74 - - 69 - 66','62 - - - - .'
  ],
  tune:'harp',answer:'reed',arp:'felt'
 },
 {
  title:'River of Fireflies',pulses:8,bpm:97,
  sequence:'C G Am Em F C6 D7 G C D7 Bm Em Am Ds G G',
  lead:[
   '. 67 72 74 76 - 79 76','74 - . 71 67 - 64 67','69 - 72 76 - 74 72 -','71 - - . . 67 64 62',
   '65 - 69 72 - 76 74 72','67 - - 64 67 . 69 -','69 71 74 - 76 74 69 66','67 - - - . 62 64 67',
   '72 - 71 72 76 - 79 83','81 - . 78 74 - 76 78','78 76 74 - - 71 69 71','67 - 64 67 71 - . 67',
   '69 72 76 - 74 72 69 -','74 - 76 79 - 76 74 69','71 - 67 62 64 - 62 .','67 - - - - - . .'
  ],
  tune:'mallet',answer:'reed',arp:'harp'
 },
 {
  title:'The Last Train to Momiji',pulses:8,bpm:72,
  sequence:'Em9 C G Ds Em C6 Bm As G Df Em Bm C D7 Em9 Em9',
  lead:[
   '71 - - 74 76 - 79 78','76 - - - 74 - 71 .','67 - 69 71 - 74 - 71','69 - - - . 64 66 69',
   '71 - 74 76 - - 71 69','67 - - 64 62 - 64 67','66 - 62 - 59 - 62 64','69 - - - - - . .',
   '74 - 71 74 79 - 78 76','74 - - 69 74 - 76 78','79 - 83 79 78 - 76 74','71 - - - . 66 69 71',
   '72 - 71 67 64 - 67 69','74 - 76 - 78 76 74 69','71 - - 67 66 - 62 -','64 - - - - - . .'
  ],
  tune:'felt',answer:'reed',arp:'harp'
 },
 {
  title:'Snow on the Bell Rope',pulses:6,bpm:59,
  sequence:'D Df G As Bm9 G6 Em Af D G Bm9 Fs G A D D',
  lead:[
   '. 78 81 - 76 -','74 - - - . .','71 - 74 78 - 79','76 - - 74 - .',
   '73 - 74 - - 71','69 - 67 - . 62','66 - 67 71 - 74','69 - - - - .',
   '81 - - 78 - 76','79 - 78 74 - .','76 - - 74 - 73','69 - - - . 66',
   '67 - 71 74 - 78','76 - - 73 - .','74 - 69 66 - .','62 - - - - .'
  ],
  tune:'glass',answer:'felt',arp:'felt'
 }
]

export function compose(season,round=0){
 const song=pieces[season],sequence=song.sequence.split(' ')
 const r=random(427+season*111+round*17)
 const pulse=30/song.bpm,n=song.pulses,notes=[]
 const add=(type,when,key,length,gain,pan)=>{
    const swing=season===1&&floor(when)%2!==0?.086:0
    notes.push({type,time:max(0,(when+swing)*pulse+r(-.014,.014)),key,
       length:max(.09,length*pulse),gain:gain*r(.909,1.067),pan})
 }
 const playLine=(line,time,type,vol,pan,shift=0)=>{
   const a=line.split(' ')
   for(let i=0;i<a.length;i++){
     const key=Number(a[i])
     if(!key)continue
     let duration=1
     while(a[i+duration]==='-')duration++
     add(type,time+i,key+shift,duration-.078,vol*(i===0?1.08:1),pan)
   }
 }
 const phrases=[0,1,2,3,...Array.from({length:16},(_,i)=>i),12,13,14,15,
  ...Array.from({length:16},(_,i)=>i),4,5,6,7,12,13,14,15]
 for(let bar=0;bar<phrases.length;bar++){
   const index=phrases[bar],chord=chords[sequence[index]],u=bar*n
   const intro=bar<4,first=bar>=4&&bar<20,breakdown=bar>=20&&bar<24
   const second=bar>=24&&bar<40,coda=bar>=40
   const soft=season===3?.772:1
   const weight=(intro?.82:breakdown?.74:coda?.83:1)*soft
   const arp=n===6?[1,3,4,5,4,2]:bar%2?[1,2,3,5,4,2,3,4]:[1,3,4,5,2,3,5,4]
   add('bass',u,chord[0],n*.944,.243*weight,-.071)
   if(!intro&&!breakdown&&season!==3)add('felt',u+n*.5,chord[1],n*.61,.127*weight,.201)
   if(!intro&&(!coda||bar<44)||bar>1){
     add('pad',u+.04,chord[2],n+.21,.074*weight,-.43)
     add('pad',u+.17,chord[3],n+.373,.058*weight,.442)
     if(second)add('pad',u+.21,chord[4],n+.27,.038*weight,.08)
   }
   for(let p=0;p<n;p++){
     if(p%2&&r()<(season===3?.76:season===1?.123:.32))continue
     if(coda&&bar>44&&p>2)continue
     const i=arp[p]
     const volume=(p%2?.089:.132)*weight*(i===5?.85:1)
     add(song.arp,u+p+.037,chord[i],2.89,volume,-.203+.241*sin(.91*bar+p*.3))
     if(season===1&&p%2===0){
       add('pizz',u+p+.061,chord[i]+12,1.27,.054*weight,.375)
       if(second)add('tap',u+p+.028,p===0?47:55,.956,.106*weight,.127)
     }
   }
   if(first||second){
     const reverse=round%2!==0
     const lead=first!==reverse?song.tune:song.answer
     playLine(song.lead[index],u,lead,(lead==='reed'?.133:lead==='glass'?.113:.201)*soft,first?.117:-.187)
     if(second){
       if(index%4===3){
         const echo=song.lead[index-1].split(' ').filter(x=>Number(x)).slice(-3)
         for(let i=0;i<echo.length;i++)add('harp',u+n*.5+i*.754,Number(echo[i]),1.6,.097*soft,.488)
       }else if(index%4===0||index%4===2){
         add('glass',u+1.742,chord[4]+12,3.5,.053,.533)
         add('glass',u+3.7,chord[5]+12,3.4,.046,.561)
       }
       if(season!==3)for(let j=2;j<5;j++)add('felt',u+j*.068,chord[j],3.6,.062,-.342)
     }
   }else if(intro){
     const lead=song.lead[index].split(' ').filter(x=>Number(x))
     add('felt',u+.021,Number(lead[0]),4.8,.172*soft,.163)
     if(bar%2===0){
       add('harp',u+n*.556,Number(lead[1]),2.67,.125*soft,.25)
       add('glass',u+n*.739,Number(lead[2]||lead[0]),2.56,.084*soft,.393)
     }
   }else if(breakdown){
     add('glass',u+.04,chord[5]+12,n*.58,.067,.264)
     add('harp',u+n*.69,chord[3]+12,2.9,.099,-.181)
   }else if(coda&&bar>=44)playLine(song.lead[index],u,'felt',.18*soft,.122)
   else if(coda){
     for(let j=0;j<3;j++)add('harp',u+j*.171,chord[3+j]+12,4.58,.085,-.24+j*.25)
   }
 }
 notes.sort((a,b)=>a.time-b.time)
 return {notes,duration:phrases.length*n*pulse,title:song.title}
}

export const hz=key=>440*Math.pow(2,(key-69)/12)
export const gainNode=(ctx,dest,level=1)=>{
 const g=ctx.createGain();g.gain.value=level;g.connect(dest);return g
}
export function panNode(ctx,dest,pan){
 const n=ctx.createStereoPanner()
 n.pan.value=clamp(pan,-1,1)
 n.connect(dest)
 return n
}
export function reverb(ctx,dest,seconds=2.61,wet=.27){
 const c=ctx.createConvolver(),length=Math.floor(ctx.sampleRate*seconds),buffer=ctx.createBuffer(2,length,ctx.sampleRate),r=random(597)
 for(let j=0;j<2;j++){
  const a=buffer.getChannelData(j)
  let lo=0
  for(let i=0;i<a.length;i++){
   const t=i/ctx.sampleRate
   lo=lo*.68+r(-.32,.32)
   a[i]=lo*exp(-t*2.96)*smooth(.009,.055,t)
  }
  for(const dt of [.023,.04,.063,.128,.151])a[floor((dt+r(.007))*ctx.sampleRate)]+=1.15
 }
 c.buffer=buffer
 const tail=gainNode(ctx,dest,wet)
 c.connect(tail)
 const bus=gainNode(ctx,dest,.911)
 bus.connect(c)
 return bus
}

// A resonator bank per instrument. The phase drift, inharmonic partials, damping
// and attack transient are calculated once, then played through individual envelopes.
const voices={
 harp:{base:63,duration:4.61,attack:.0027,decay:1.89,amp:[.72,.34,.151,.099,.061,.141,.069,.042,.047,.036,.02],stretch:.00042,detune:1.0031},
 felt:{base:62,duration:5.78,attack:.0073,decay:1.16,amp:[.78,.31,.167,.057,.033,.013,.018],stretch:.000109,detune:1.0015},
 pizz:{base:67,duration:2.2,attack:.0058,decay:4.678,amp:[.82,.28,.128,.051,.029],stretch:.000221,detune:1.0022},
 bass:{base:39,duration:4.58,attack:.029,decay:1.07,amp:[.792,.38,.095,.056,.047,.022],stretch:.00011,detune:1.0001},
 mallet:{base:70,duration:2.8,attack:.0042,decay:2.891,amp:[.89,.255,.076,.034],mult:[1,3.993,9.436,14.62]},
 glass:{base:76,duration:6.2,attack:.0116,decay:1.151,amp:[.811,.126,.189,.086,.049,.027],mult:[1,1.997,2.721,4.064,5.331,7.726]},
 bell:{base:64,duration:6.163,attack:.013,decay:.966,amp:[.711,.183,.238,.106,.071,.062],mult:[1,1.413,1.995,2.842,4.381,6.298]},
 tap:{base:51,duration:.482,attack:.0016,decay:14.48,amp:[.61,.223,.053],mult:[1,1.68,2.251]}
}
function resonator(ctx,name){
 const p=voices[name],rate=32000,n=floor(p.duration*rate),base=hz(p.base),r=random(481)
 const buffer=ctx.createBuffer(1,n,rate),wave=buffer.getChannelData(0)
 for(let h=0;h<p.amp.length;h++){
   const k=h+1,rel=p.mult?.[h]||k*sqrt(1+p.stretch*k*k)
   const decay=p.decay*(1+h*.374),f=TAU*base*rel/rate
   let phase=r(-.451,.451),damp=p.amp[h],decrease=exp(-decay/rate)
   const end=min(n,floor(8*rate/decay))
   let bend=name==='tap'?1.612:name==='harp'?.00683:.0013
   const relax=exp(-(name==='tap'?39:33)/rate)
   for(let i=0;i<end;i++){
     phase+=f*(1+bend);bend*=relax
     wave[i]+=damp*(p.detune?.791*sin(phase)+.209*sin(phase*p.detune):sin(phase))
     damp*=decrease
   }
 }
 let m=0
 for(let i=0;i<n;i++){
  const t=i/rate
  m=m*.727+r(-1,1)*.273
  if(t<.18)wave[i]+=m*exp(-t*38)*(name==='tap'?.461:.046)
  wave[i]*=smooth(0,p.attack,t)*smooth(p.duration,p.duration-.135,t)
 }
 return buffer
}
function sqrt(x){return Math.sqrt(x)}
export class Orchestra{
 constructor(ctx,dest){
  this.ctx=ctx;this.dest=dest;this.samples={};this.waves={}
  for(const [k,a] of Object.entries({reed:[0,.818,.127,.073,.047,.013,.021],pad:[0,.681,.19,.147,.041,.064,.017,.019,.013]})){
   this.waves[k]=ctx.createPeriodicWave(new Float32Array(a.length),new Float32Array(a))
  }
 }
 voice(type,key,start,duration,level,pan=0,dest=this.dest){
  const {ctx}=this
  start=max(ctx.currentTime,start)
  const stereo=panNode(ctx,dest,pan),env=gainNode(ctx,stereo,0)
  const sustain=type==='pad'||type==='reed'
  if(sustain){
    const pad=type==='pad',end=start+duration,release=pad?1.656:.251
    const attack=min(pad?.884:.119,duration*.36)
    const vibrato=ctx.createOscillator(),modulator=gainNode(ctx,env,0)
    modulator.disconnect()
    vibrato.frequency.value=pad?.74:4.943+.216*sin(start)
    vibrato.connect(modulator)
    modulator.gain.setValueAtTime(.66,start)
    modulator.gain.linearRampToValueAtTime(pad?4.21:12.94,start+.432)
    vibrato.start(start);vibrato.stop(end+release)
    for(const j of pad?[-1,1]:[0]){
      const o=ctx.createOscillator()
      o.setPeriodicWave(this.waves[type]);o.frequency.value=hz(key)
      const fine=j*4.92
      o.detune.setValueAtTime(pad?fine:fine-27,start)
      o.detune.linearRampToValueAtTime(fine,start+attack*1.222)
      modulator.connect(o.detune)
      o.connect(env)
      o.start(start);o.stop(end+release)
    }
    const vol=level*(pad?.592:.823)
    env.gain.setValueAtTime(0,start)
    env.gain.linearRampToValueAtTime(vol,start+attack)
    env.gain.linearRampToValueAtTime(vol*(pad?.928:.857),end)
    env.gain.exponentialRampToValueAtTime(.00001,end+release)
  }else{
    const sample=this.samples[type]??=resonator(ctx,type)
    const s=ctx.createBufferSource()
    s.buffer=sample
    const rate=Math.pow(2,(key-voices[type].base)/12)
    s.playbackRate.value=rate
    const tail=type==='bass'?.254:type==='glass'||type==='bell'?1.99:.763
    const end=start+duration,release=end+tail
    env.gain.setValueAtTime(level,start)
    env.gain.setValueAtTime(level,end)
    env.gain.exponentialRampToValueAtTime(.00001,release)
    s.connect(env);s.start(start);s.stop(release+.03)
  }
 }
 schedule(data,offset=0,dest=this.dest){
   const {type,time,key,length,gain,pan}=data
   this.voice(type,key,time+offset,length,gain,pan,dest)
 }
}
