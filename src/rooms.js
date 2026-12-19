import {PI,sin,cos,random,min,abs,floor} from './math.js'
import {ink,cedar,dark,oak,honey,paper,red,jade,gold,timber,lamp,sides,mark} from './ornaments.js'

const mat={kind:25}
function table(b,x,z,action,accent){
 const k=b.at(x,0,z)
 k.put('pillow',0,.137,0,.884,.257,.688,accent)
 k.soft(0,.276,0,.936,.076,.727,ink)
 k.soft(0,.313,0,.909,.052,.693,'964b2c')
 const food=k.at(.094,.361,.04)
 if(action==='inn'||!action){
   food.pea(0,0,0,.263,.042,.267,'416570')
   for(let i=0;i<4;i++){
     const a=i*2.32,d=i<3?.134:.014
     food.pea(d*cos(a),i<3?.079:.189,d*sin(a),.094,.087,.094,'ff8a16')
     food.pea(d*cos(a),i<3?.158:.268,d*sin(a),.028,.012,.029,'62872a')
   }
 }else if(action==='noodle'){
   food.put('pot',0,.1,0,.216,.217,.216,red)
   food.cyl(0,.211,0,.204,.013,.204,'eacb86')
   food.pea(0,.23,.061,.089,.018,.069,paper)
   for(let i=0;i<7;i++)food.pea(.111*cos(i),.228,.11*sin(i),.033,.022,.021,'4a8d39')
   for(const i of sides)food.beam([.07,.171,.04],[.21,.534,i*.061],.014,honey)
 }else if(action==='sweets'){
   food.soft(0,.013,0,.497,.077,.424,'314950')
   for(let j=-1;j<=1;j++)for(const i of sides)food.pea(j*.142,.093,i*.079,.071,.066,.071,['92b45a',paper,'ff98ab'][j+1])
 }else if(action==='ice'){
   food.put('pot',0,.086,0,.184,.189,.184,'6ba7b0')
   food.pea(0,.217,0,.197,.201,.194,'ff9eab')
   food.pea(.023,.393,.01,.053,.069,.06,red)
 }else if(action==='flowers'){
   vase(food,0,0,.801)
 }else{
   food.ball(0,.127,0,.161,.147,.156,'506c4a')
   food.cyl(0,.259,0,.094,.031,.099,'2d5343')
   food.pea(0,.273,0,.048,.041,.049,cedar)
   food.put('trunk',-.19,.162,0,.069,.22,.066,'405c47',[0,0,.806])
   food.put('ring',.155,.136,0,.114,.114,.297,'844635')
 }
 for(const i of sides){
   k.cyl(-.289,.353,i*.194,.108,.025,.104,'44282b')
   k.put('pot',-.289,.408,i*.194,.071,.096,.071,jade)
   k.cyl(-.289,.459,i*.194,.064,.006,.066,'8ca63b')
 }
}
function vase(b,x,z,s){
 const k=b.at(x,0,z,0,s)
 k.put('pillow',0,.184,0,.312,.366,.284,'405574')
 k.cyl(0,.362,0,.107,.059,.104,'78a3a4')
 for(let j=0;j<7;j++){
  const a=j*2.41,tip=[.221*cos(a),.537+.192*sin(a*3.442),.17*sin(a)]
  k.beam([0,.344,0],tip,.015,'639242')
  k.pea(...tip,.093,.081,.082,j%2?'ff8f9f ffe052 f06b17 f8faff':'ffe6df 8292ed fcc435 eb5341')
 }
}
function display(b,x,z,action,r){
 const a=b.at(x,.139,z)
 a.soft(0,.067,0,.91,.35,.433,dark)
 a.box(0,.229,0,.966,.068,.486,'95583a')
 for(const i of sides){
  a.box(.221*i,.074,.228,.391,.21,.037,oak)
  a.pea(.221*i,.079,.269,.03,.028,.023,gold)
 }
 if(action==='teaShop'||action==='noodle'){
   for(let j=-1;j<=1;j++){
    const k=a.at(.278*j,.249,0)
    k.put('pot',0,.187,0,.119,.32,.114,j===0?'32675f':'739083')
    k.cyl(0,.352,0,.113,.041,.119,honey)
    mark(k,'茶',0,.191,.127,.127,.174,paper)
   }
 }else if(action==='inn'||!action&&r()<.43){
   for(let j=0;j<4;j++)a.put('pillow',0,.296+j*.105,0,.762,.144,.411,j%2?paper:'bd5d57')
 }else vase(a.at(0,.264,0),0,0,1.027)
}
function tatami(g,w,d){
 g.box(0,-.029,0,w,.118,d,'8e643a')
 const edge={...mat,layer:'detail',limit:30}
 const cols=w>3.5?3:2
 for(let j=0;j<cols;j++)for(const i of sides){
   const x=w*((j+.5)/cols-.5),z=.25*d*i
   g.box(x,.005,z,w/cols-.023,.078,d*.5-.045,(j+(i+1)*.5)%2?'edce7f':'e3c483',0,mat)
   for(const s of sides)g.box(x+s*(w/cols*.5-.052),.044,z,.05,.012,.5*d-.037,'364c42',0,edge)
 }
}
export function furnish(world,g,w,d,entry,yaw,scale,action){
 const {land}=world
 const center=g.point(0,.487,0)
 const b=g.at(0,.429,0)
 const r=random(floor(center.x*543+center.z*135))
 const accent=action==='teaShop'?'366a66':r.pick(['b43436','b84c2d','375f79','598570'])
 tatami(b,w,d)
 for(const s of sides){
   b.box((w*.5-.059)*s,.258,0,.115,.49,d,dark,0,timber)
   b.box((w*.5-.059)*s,.528,0,.15,.078,d+.082,oak)
   const x=(entry+(s*(w*.5+.613)))*.5
   const span=.5*w-.613-s*entry
   b.box(x,.166,d*.5,span,.363,.143,dark)
   b.box(x,.343,d*.5,span,.071,.163,honey)
 }
 b.box(0,.364,-d*.5,w,.74,.137,cedar)
 b.box(0,.78,-d*.5,w+.108,.086,.18,oak)
 b.box(0,.479,-d*.5+.084,w-.206,.456,.058,'fff0c4',0,mat)
 for(let j=0;j<11;j++)b.box((j/10-.5)*(w-.174),.496,-d*.5+.126,.045,.548,.06,dark)
 b.box(0,.486,-d*.5+.132,w-.162,.038,.059,dark)
 const tx=Math.max(.383,w*.218),tz=-.032*d
 table(b,tx,tz,action,accent,r)
 display(b,-w*.5+.694,-d*.5+.402,action,r)
 for(const i of sides){
   const c=b.at(tx,.083,tz+i*min(d*.297,.763),r(-.12,.12))
   c.put('pillow',0,.018,0,.691,.13,.553,accent)
   c.put('pillow',0,.075,0,.576,.042,.448,i===1?'d3643c':accent)
   mark(c,'sakura',0,.106,0,.192,.192,paper,[-PI/2,0,0])
 }
 const lampstand=b.at(w*.5-.331,0,-d*.5+.321)
 lampstand.soft(0,.081,0,.304,.142,.301,ink)
 lampstand.soft(0,.373,0,.257,.512,.238,'ffda86',0,lamp)
 for(const i of sides)for(const j of sides)lampstand.box(.122*i,.38,.119*j,.023,.516,.023,dark)
 lampstand.box(0,.654,0,.279,.058,.286,dark)
 if(!action)return false
 // A walkable slot through the porch, four low wall segments and a low table.
 const block=(u,v,sx,sz)=>{
   const p=g.point(u,0,v)
   land.block(p.x,p.z,sx*scale,sz*scale,yaw)
 }
 for(const i of sides){
  block(i*(w*.5-.045),0,.142,d+.23)
  const extent=w*.5-i*entry-.609
  block(entry+i*(.609+extent*.5),d*.5+.329,extent,.757)
 }
 block(0,-d*.5,w,.183)
 block(tx,tz,.914,.738)
 block(-w*.5+.689,-d*.5+.373,.943,.47)
 const porch=g.point(entry,0,d*.5+.41)
 land.deck(center.x,center.z,center.y,w*scale,d*scale,yaw,'wood')
 land.deck(porch.x,porch.z,porch.y+.283*scale,1.284*scale,.842*scale,yaw,'wood')
 const p=g.point(entry,.496,0)
 const seat=g.point(tx,.604,tz+.771)
 const home={center,yaw,w:w*scale,d:d*scale,p,seat,action,type:'room',radius:1.796,hidden:true}
 world.rooms.push(home)
 return true
}
export function inside(world,p){
 if(world.flight?.active)return null
 for(const room of world.rooms){
   const {center,yaw,w,d}=room,x=p.x-center.x,z=p.z-center.z
   if(abs(x*cos(yaw)-z*sin(yaw))<w*.5+.052&&abs(z*cos(yaw)+x*sin(yaw))<d*.5+.035)return room
 }
 return null
}
