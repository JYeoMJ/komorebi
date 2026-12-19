// Small, nonfragmented ISO BMFF writer for the in-engine short. AVC without
// reordered frames, AAC-LC, one chunk per second, fast-start movie header.
const concat=(...parts)=>Buffer.concat(parts)
const ascii=s=>Buffer.from(s,'ascii')
const zero=n=>Buffer.alloc(n)
function u32(...values){
 const b=zero(values.length*4)
 for(let i=0;i<values.length;i++)b.writeUInt32BE(values[i]>>>0,i*4)
 return b
}
function u16(...values){
 const b=zero(values.length*2)
 for(let i=0;i<values.length;i++)b.writeUInt16BE(values[i]&65535,i*2)
 return b
}
function box(type,...payload){
 const len=8+payload.reduce((n,b)=>n+b.length,0)
 return concat(u32(len),ascii(type),...payload)
}
const full=(type,flags,...data)=>box(type,u32(flags),...data)
const identity=u32(65536,0,0,0,65536,0,0,0,1073741824)
function desc(tag,...payload){
 const len=payload.reduce((n,b)=>n+b.length,0)
 if(len>=128)throw new Error('AAC config unexpectedly long')
 return concat(Buffer.from([tag,len]),...payload)
}
function description(t){
 const ref=concat(zero(6),u16(1))
 if(t.video){
   const label=ascii('Komorebi')
   return box('avc1',ref,zero(16),u16(t.width,t.height),u32(72*65536,72*65536,0),u16(1),Buffer.from([label.length]),label,zero(31-label.length),u16(24,-1),box('avcC',t.extra))
 }
 const config=desc(4,Buffer.from([64,21,0,8,0]),u32(t.bitrate*2,t.bitrate),desc(5,t.extra))
 const es=desc(3,Buffer.from([0,2,0]),config,desc(6,Buffer.from([2])))
 return box('mp4a',ref,zero(8),u16(2,16,0,0),u32(t.rate*65536),full('esds',0,es))
}
function track(t){
 const header=full('tkhd',7,u32(0,0,t.id,0,t.duration),zero(8),u16(0,0,t.video?0:256,0),identity,u32(t.width*65536,t.height*65536))
 const media=full('mdhd',0,u32(0,0,t.rate,t.samples.length*t.delta),u16(0x55c4,0))
 const handler=full('hdlr',0,u32(0),ascii(t.video?'vide':'soun'),zero(12),ascii(t.video?'Komorebi\0':'The Last Train to Momiji\0'))
 const info=t.video?full('vmhd',1,zero(8)):full('smhd',0,zero(4))
 const refs=box('dinf',full('dref',0,u32(1),full('url ',1)))
 const n=t.samples.length
 const codecs=full('stsd',0,u32(1),description(t))
 const time=full('stts',0,u32(1,n,t.delta))
 const keys=t.video?full('stss',0,u32(t.keys.length,...t.keys)):zero(0)
 const chunks=[]
 let last=0
 for(const [i,c] of t.chunks.entries()){
   if(c.count!==last)chunks.push(i+1,c.count,1)
   last=c.count
 }
 const map=full('stsc',0,u32(chunks.length/3,...chunks))
 const sizes=full('stsz',0,u32(0,n,...t.samples.map(b=>b.length)))
 const positions=full('stco',0,u32(t.chunks.length,...t.chunks.map(c=>c.offset)))
 const table=box('stbl',codecs,time,keys,map,sizes,positions)
 const container=box('minf',info,refs,table)
 return box('trak',header,box('mdia',media,handler,container))
}
export function movie(video,audio){
 const ftyp=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'))
 const tracks=[video,audio],order=[]
 for(const [id,t] of tracks.entries()){
   t.video=id===0
   t.id=id+1
   t.chunks=[]
   t.duration=Math.ceil(t.samples.length*t.delta*1000/t.rate)
   for(let i=0;i<t.samples.length;){
     const count=Math.min(Math.floor(t.rate/t.delta),t.samples.length-i)
     const chunk={time:i*t.delta/t.rate,bytes:concat(...t.samples.slice(i,i+count)),count,offset:0}
     t.chunks.push(chunk)
     order.push(chunk)
     i+=count
   }
 }
 const header=full('mvhd',0,u32(0,0,1000,Math.max(video.duration,audio.duration),65536),u16(256),zero(10),identity,zero(24),u32(3))
 const moov=()=>box('moov',header,...tracks.map(track))
 let cursor=ftyp.length+moov().length+8
 order.sort((a,b)=>a.time-b.time)
 for(const c of order){c.offset=cursor;cursor+=c.bytes.length}
 return concat(ftyp,moov(),box('mdat',...order.map(c=>c.bytes)))
}
