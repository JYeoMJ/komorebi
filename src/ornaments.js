import * as T from 'three'
import {PI,TAU,mix,norm,abs} from './math.js'
import {MAT} from './kit.js'
export const ink='302733', cedar='904733', dark='592e26', oak='b36c3b', honey='dda359', paper='ffedc2', vermilion='e63e19', red='b72313', gold='ffbd3c', navy='30405a', slate='425473', jade='396864', white='fff9ea'
export const timber={kind:MAT.wood},brass={kind:MAT.gold},tile={kind:MAT.tile},stone={kind:MAT.rock},lit={kind:MAT.light},lamp={kind:MAT.glass}
export const sides=[-1,1]
const symbols=['木','湯','茶','宿','氷','寿','山','福','森','そば','酒','駅','魚','縁','神','桜','豊','川','月','祭','鈴','大','鳥','水','本','日','菓','子','稲','荷','米','星','梅','珈','琲','屋','温','泉','村','食','堂','組','花','社','城','風','光','雲','夢','峠','鯛','山神','本丸','青','秋','空','切','符','蕎','麦','里','川辺','望','湖','守','神社','切','符','畔','桃','雪']

// A single cut-paper atlas holds the travelers' seals, crests and shop calligraphy.
export function makeMarks({kit,weather}){
 const node=document.createElement('canvas'),cols=10,size=128
 node.width=node.height=size*cols
 const ctx=node.getContext('2d')
 ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle'
 const image=new T.CanvasTexture(node)
 const create=(name,painter)=>{
  const i=kit.stampCount++,ix=i%cols,iy=Math.floor(i/cols)
  ctx.save()
  ctx.translate((ix+.5)*size,(iy+.5)*size)
  painter(ctx);ctx.restore()
  const g=new T.PlaneGeometry()
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(ix+.015+uv.getX(i)*.97)/cols,1-(iy+.985-uv.getY(i)*.97)/cols)
  kit.register('mark'+name,g)
 }
 kit.stampCount=0
 for(const name of symbols)create(name,c=>{
    c.font='bold '+(name.length>1?'54':'106')+'px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP",serif'
    c.fillText(name,0,9,114)
 })
 function ring(c,r,weight){c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=weight;c.strokeStyle='white';c.stroke()}
 create('sakura',c=>{
   for(let i=0;i<5;i++){
    c.rotate(TAU/5)
    c.beginPath();c.moveTo(0,-6);c.bezierCurveTo(-20,-9,-35,-47,-8,-56);c.lineTo(0,-43);c.lineTo(8,-56);c.bezierCurveTo(35,-47,20,-9,0,-6);c.fill()
   }
 })
 create('sun',c=>{ring(c,57,5);for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.ellipse(0,-28,6.1,21,0,0,TAU);c.fill()}ring(c,6,3)})
 create('leaf',c=>{
   const points=[[0,-58],[9,-23],[33,-43],[26,-12],[58,-27],[46,-4],[57,3],[23,13],[37,29],[5,20],[1,51],[-3,51],[-5,20],[-37,29],[-23,13],[-57,3],[-46,-4],[-58,-27],[-26,-12],[-33,-43],[-9,-23]]
   c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.fill()
 })
 create('hotspring',c=>{
   c.lineWidth=8;c.strokeStyle='white';c.lineCap='round'
   c.beginPath();c.ellipse(0,16,49,24,0,-.78,PI+.78);c.stroke()
   for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*23,9);c.bezierCurveTo(i*23+18,-16,i*23-18,-21,i*23,-43);c.stroke()}
 })
 create('wave',c=>{
   c.strokeStyle='white';c.lineWidth=6
   for(let i=0;i<4;i++){c.beginPath();c.arc(0,26,16+i*12,PI,TAU);c.stroke()}
 })
 create('cat',c=>{
   c.beginPath();c.arc(0,4,48,0,TAU);c.fill()
   for(const i of sides){c.beginPath();c.moveTo(46*i,3);c.lineTo(45*i,-55);c.lineTo(7*i,-36);c.fill()}
   c.globalCompositeOperation='destination-out'
   for(const i of sides){c.beginPath();c.ellipse(i*21,4,5,8,0,0,TAU);c.fill()}
 })
 image.anisotropy=4
 image.needsUpdate=true;weather.u.stampMap.value=image
}
export function mark(b,s,x,y,z,w,h,col=white,rot=0,kind=0){
 b.put('mark'+s,x,y,z,w,h,1,col,rot,{layer:'print',kind})
}
export function glow(world,b,x,y,z,r=1,color='ff9d3a',power=1){
 const p=b.point(x,y,z)
 world.glows.push({p,r,color,power,anchor:b.opts.anchor?.[3]})
}
export function chime(world,b,type,radius=2.4,options={}){
 const p=b.point(0,0,0)
 world.sites.push({p,type,radius,...options})
}
export function lantern(world,b,x,y,z,size=1,col='ff5b26',symbol='祭'){
 const k=b.at(x,y,z,0,size)
 k.put('ball',0,0,0,.243,.346,.243,col,0,lit)
 for(const i of sides){
   k.cyl(0,.302*i,0,.157,.069,.157,ink)
   k.cyl(0,.259*i,0,.174,.018,.174,gold,0,brass)
   k.cyl(0,.19*i,0,.205,.011,.205,'d16731',0,{layer:'detail',limit:19})
 }
 k.cyl(0,.38,0,.027,.14,.027,ink)
 if(symbol)mark(k,symbol,0,0,.248,.279,.307,'5b211c')
 glow(world,k,0,.01,0,size*1.2,'ff6726',.77)
}
export function toro(world,x,z,size=1,style='stone',height=null,yaw=0){
 const {kit,land}=world
 const y=height??land.y(x,z)
 const b=kit.root.at(x,y,z,yaw,size).frame(0,1.477,0,.667,1.755,.667)
 const rock=style==='stone',c=rock?'87857c':style==='red'?vermilion:dark,c2=rock?'63645f':ink
 const k=b.style(rock?stone:timber)
 k.soft(0,.08,0,.71,.24,.68,c2)
 k.soft(0,.22,0,.51,.105,.51,c)
 k.cyl(0,.635,0,.144,.85,.144,c)
 if(!rock)k.box(0,.68,0,.274,.9,.274,c)
 k.put('pot',0,1.06,0,.33,.226,.33,c)
 k.soft(0,1.19,0,.686,.114,.686,c2)
 k.soft(0,1.47,0,.443,.517,.443,'ffca69',0,lamp)
 for(const i of sides)for(const j of sides)k.box(.229*i,1.47,.229*j,.056,.56,.056,c2)
 k.box(0,1.76,0,.66,.101,.66,c)
 k.put('cone',0,1.937,0,.617,.326,.617,c2,0,{kind:MAT.snow})
 k.pea(0,2.128,0,.119,.153,.119,c)
 k.put('cone',0,2.267,0,.068,.141,.068,c)
 glow(world,b,0,1.5,0,size*2.12,'ffae43')
 land.block(x,z,.254*size)
 land.shade(x,z,.77*size,.77*size,.62)
 land.reserve(x,z,.71*size)
}
export function rope(b,from,to,sag,r=.035,color='dfa353',count=18){
 const path=u=>[mix(from[0],to[0],u),mix(from[1],to[1],u)-sag*4*u*(1-u),mix(from[2],to[2],u)]
 for(let i=0;i<count;i++)b.beam(path(i/count),path((i+1)/count),r,color)
 return path
}
export function sacred(b,w,y,z,scale=1){
 const p=rope(b,[-w,y,z],[w,y,z],.52*scale,.061*scale,'e9bb6c',26)
 for(let i=1;i<=9;i++){
  const [x,h]=p(i/10)
  const k=b.at(x,h,z,0,scale)
  if(i%2===0){
   k.box(-.018,-.107,0,.109,.217,.019,white,[0,0,-.16],{kind:21,wind:.032})
   k.box(.053,-.258,0,.107,.161,.022,white,[0,0,.33],{kind:21,wind:.04})
   k.box(.004,-.398,0,.107,.167,.019,white,[0,0,-.25],{kind:21,wind:.045})
  }else {
   k.put('cone',0,-.205,0,.097,.43,.097,honey)
   k.cyl(0,-.106,0,.068,.046,.068,'fff1a9')
  }
 }
}
export function torii(world,x,y,z,scale=1,yaw=0,{water=false,rope=true}={}){
 const {land,kit}=world
 const a=kit.root.at(x,y,z,yaw,scale)
 const b=a.frame(0,4.597,0,7.555,2.731,.642).style(timber)
 for(const i of sides){
    const post=b.at(i*2.15,0,0,[0,0,.046*i])
    const k=post.frame(0,2.436,0,.512,5.296,.512)
    k.put('round',0,2.56,0,.267,5.36,.267,vermilion)
    k.cyl(0,.26,0,.311,.78,.311,ink)
    k.cyl(0,.61,0,.331,.106,.331,'432330')
    k.cyl(0,.69,0,.29,.041,.29,gold,0,brass)
    k.cyl(0,4.978,0,.37,.15,.37,red)
    k.cyl(0,4.893,0,.314,.045,.314,gold,0,brass)
    b.box(i*2.843,4.005,0,.1,.286,.255,ink)
    b.soft(i*2.468,4.206,0,.45,.11,.14,gold,0,brass)
    const p=k.point(0,0,0)
    if(!water){
      land.block(p.x,p.z,.275*scale)
      land.shade(p.x,p.z,.79*scale,.79*scale,.7)
      land.reserve(p.x,p.z,.95*scale)
    }else world.ripples.push({x:p.x,z:p.z,radius:.91,offset:i*2.24})
 }
 b.soft(0,4.005,0,5.66,.296,.261,vermilion)
 b.box(0,4.53,0,.336,1.1,.255,vermilion)
 const curve=(span,uplift,y,h,depth,col,kind=7)=>{
   const n=22
   let last
   for(let j=0;j<=n;j++){
    const u=j/n*2-1
    const p=[u*span,y+uplift*Math.pow(abs(u),3.25),0]
    if(last){
     const diff=p[1]-last[1]
     b.box((last[0]+p[0])*.5,(p[1]+last[1])*.5,0,norm(diff,p[0]-last[0])+.027,h,depth,col,[0,0,Math.atan2(diff,p[0]-last[0])],{kind})
    }
    last=p
   }
 }
 curve(3.49,.343,5.201,.297,.52,vermilion)
 curve(3.61,.374,5.346,.069,.603,'ffc25a',3)
 curve(3.742,.435,5.481,.241,.692,'2e3039',8)
 for(const i of sides)b.soft(3.729*i,5.89,0,.177,.279,.727,ink,[0,0,.33*i])
 b.soft(0,4.613,.282,.597,1.006,.171,gold,0,brass)
 b.soft(0,4.613,.375,.502,.907,.049,ink)
 mark(b,'山',0,4.806,.407,.372,.37,gold)
 mark(b,'神',0,4.427,.407,.38,.37,gold)
 if(rope)sacred(b,1.96,3.77,.043)
}
