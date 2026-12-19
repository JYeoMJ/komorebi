import {PI,TAU,sin,cos,max,mod,smooth,floor} from './math.js'
import {sides,ink,navy,lit,gold,paper,oak,honey,brass,dark} from './ornaments.js'
import {geometry} from './kit.js'

// The slice is a solid fan with a thin ivory edge and green rind.
function cutMelon(kit){
 const pos=[],idx=[],tint=[]
 const point=(x,y,z,c)=>{
   pos.push(x,y,z)
   tint.push(...c)
   return pos.length/3-1
 }
 const plate=(a,b,c,d)=>{
   const i=point(...a),j=point(...b),k=point(...c),l=point(...d)
   idx.push(i,j,k,i,k,l)
 }
 for(let i=0;i<14;i++){
   const a=(i/14-.5)*2.244,b=((i+1)/14-.5)*2.244
   const v=(t,r,z,c)=>[sin(t)*r,.123-cos(t)*r,z*.054,c]
   const colors=[[1,.184,.182],[.965,.926,.71],[.267,.596,.214]]
   const radii=[0,.201,.218,.246]
   for(let n=0;n<3;n++){
     const c=colors[n],r=radii[n],R=radii[n+1]
     for(const s of sides){
       const x=s===1?a:b,y=s===1?b:a
       plate(v(x,r,s,c),v(x,R,s,c),v(y,R,s,c),v(y,r,s,c))
     }
     if(i===0)plate(v(a,r,-1,c),v(a,R,-1,c),v(a,R,1,c),v(a,r,1,c))
     if(i===13)plate(v(b,r,1,c),v(b,R,1,c),v(b,R,-1,c),v(b,r,-1,c))
   }
   plate(v(a,.246,1,colors[2]),v(a,.246,-1,colors[2]),v(b,.246,-1,colors[2]),v(b,.246,1,colors[2]))
 }
 kit.register('suika',geometry(pos,idx,tint))
}
export function slice(b){
 b.put('suika',0,0,0,1,1,1,'ffffff',0,{layer:'double',kind:20})
 for(const i of [-2,-1,0,1,2])for(const s of sides){
   const a=.362*i,r=i%2?.119:.158
   b.pea(r*sin(a),.123-r*cos(a),s*.055,.011,.018,.005,'462732',[0,0,-a])
 }
}
export function yam(b,open=true){
 b.ball(0,0,0,.113,.207,.102,'8a3242')
 b.pea(-.009,-.138,0,.096,.097,.087,'903647',[0,0,-.233])
 for(const i of [-1,0,1])b.pea(.046*sin(i*8.52),.073*i,.097,.021,.006,.006,'c46149')
 if(open){
  b.cyl(0,.146,0,.097,.067,.093,'9e3f48',[0,0,-.093])
  b.pea(.006,.185,0,.091,.046,.089,'ffc134',[.137,0,-.11])
  b.pea(-.028,.21,.017,.052,.026,.048,'ffdd65')
  b.soft(0,-.104,.021,.236,.192,.207,'f2dbac',[0,0,.066])
  b.box(.034,-.084,.127,.036,.191,.006,'b36140',[0,0,.066])
 }
}

export function picnic(world,x,z){
 const {kit,land}=world,y=land.y(x,z)
 cutMelon(kit)
 const b=kit.root.at(x,y+.064,z,-.138)
 b.soft(0,.071,0,2.776,.089,1.766,'ba3530 1d7288 87402b 713439',0,{kind:20})
 const stripe='ffe8a0 f6e6b4 f2ad44 a4d8e5'
 for(const i of sides){
   b.box(1.274*i,.119,0,.061,.01,1.737,stripe)
   b.box(1.196*i,.119,0,.026,.01,1.739,stripe)
   b.soft(.728*i,.145,-.051,.689,.117,.696,'f9bab6 71ccb6 d7904e e64a37',0,{kind:20})
   b.box(0,.117,.804*i,2.528,.01,.027,stripe)
 }
 for(let j=-3;j<=3;j++)for(const i of sides)b.box(j*.314,.122,.693*i,.096,.014,.096,stripe,PI/4)

 const seasons=Array.from({length:4},()=>b.joint(0,.12,.094))
 const [spring,summer,autumn,winter]=seasons
 spring.soft(0,.046,0,.564,.174,.769,ink)
 for(let i=0;i<8;i++){
   spring.pea(.116*(i%2?1:-1),.172,.171*(floor(i/2)-1.5),.094,.083,.076,[paper,'ffb0ba','8cb342'][i%3])
 }
 summer.cyl(0,.054,0,.374,.098,.377,'4e9aa1')
 summer.cyl(0,.112,0,.349,.026,.349,paper)
 for(const j of [-1,0,1])slice(summer.at(0,.224,j*.154,[0,.071*j,.082*j],.853))
 const whole=summer.at(-.989,.235,.358)
 whole.ball(0,0,0,.232,.224,.242,'709e29')
 for(let j=0;j<7;j++){
   const a=TAU*j/7
   whole.pea(.119*sin(a),0,.119*cos(a),.046,.218,.127,'356726',a)
 }
 whole.cyl(0,.232,0,.024,.067,.024,'635121')

 // A little ceramic charcoal grill. Slats, sweet potatoes and glowing coals.
 autumn.cyl(0,.066,.097,.314,.102,.314,ink)
 autumn.put('pot',0,.209,.097,.283,.274,.282,'ae502c')
 autumn.cyl(0,.267,.097,.304,.068,.303,'ca764a')
 autumn.cyl(0,.309,.097,.28,.02,.279,dark)
 autumn.box(0,.16,.331,.172,.078,.071,ink)
 autumn.box(0,.16,.371,.127,.054,.012,'ff721b',0,lit)
 for(let i=0;i<16;i++){
   const d=.021+.061*Math.sqrt(i)
   autumn.pea(d*cos(i*2.4),.33,.097+d*sin(i*2.4),.063,.053,.06,i%3?'ff731b':'ffbd14',0,lit)
 }
 for(let i=-3;i<=3;i++)autumn.box(.079*i,.389,.097,.018,.015,.592,navy)
 for(const i of sides){
   autumn.box(0,.389,.097+i*.263,.521,.018,.02,navy)
   yam(autumn.at(.011,.461,.097+i*.101,[0,.185*i,1.48],.769),false)
 }
 for(let i=0;i<3;i++)yam(autumn.at(-1.028+i*.163,.093,.534+.059*sin(i),[1.58,.138*i,0],.768),false)

 // The quilt tucks over both cushions when winter settles in.
 const desk=winter.at(0,0,.216)
 desk.put('pillow',0,.118,0,1.276,.213,.822,'ca3026',0,{kind:20})
 desk.put('pillow',0,.245,0,.961,.213,.609,'c03324',0,{kind:20})
 for(let i=-3;i<=3;i++){
   const f=desk.at(.156*i,.211,.302)
   f.box(0,.012,0,.057,.021,.334,'f6e1bc',[.839,0,0])
 }
 for(const i of sides)desk.box(0,.219,i*.236,1.192,.019,.031,'eabc7e')
 desk.soft(0,.371,0,.847,.096,.628,oak,0,{kind:20})
 desk.box(0,.419,0,.772,.012,.566,honey,0,{kind:20})
 desk.cyl(.173,.458,.06,.174,.071,.17,'65352e')
 for(const i of [-1,0,1]){
  const a=i*TAU/3
  const f=desk.at(.173+.094*sin(a),.533,.059+.094*cos(a))
  f.pea(0,0,0,.089,.076,.084,'ff8818')
  f.pea(.013,.071,0,.034,.012,.018,'638734')
 }
 const teapot=desk.at(-.174,.558,.072)
 teapot.ball(0,0,0,.144,.121,.144,navy)
 teapot.cyl(0,.111,0,.086,.033,.086,navy)
 teapot.pea(0,.141,0,.024,.021,.021,gold,0,brass)
 teapot.beam([-.109,.014,0],[-.207,.124,0],.035,ink)
 for(let j=0;j<9;j++){
   const a=j*PI/9,q=(j+1)*PI/9
   teapot.beam([0,.039+.221*sin(a),.126*cos(a)],[0,.039+.221*sin(q),.126*cos(q)],.012,dark)
 }

 land.reserve(x,z,3.127,2.143,-.138)
 const seat=b.point(.726,.181,-.046)
 const mat={p:b.point(.671,.181,.141),type:'picnic',radius:1.485,seat,yaw:-.489}
 world.sites.push(mat)
 const coal=b.point(0,.48,.197),pot=b.point(-.381,.802,.388)
 const rations=[1,6,7,5]
 world.updates.push(()=>{
   const {weights,time}=world.weather
   for(let i=0;i<4;i++){
     seasons[i].node.scale.setScalar(max(.00001,smooth(.08,.868,weights[i])))
     if(weights[i]>.742&&mat.snack!==rations[i]){
       mat.snack=rations[i]
       if(world.wonders?.seat===mat)world.wonders.treat(mat.snack,9.75)
     }
   }
   if(weights[2]>.42&&time>(mat.nextPop||0)){
     mat.nextPop=time+1.94+.83*cos(time*7.23)
     world.sfx?.play('coals',coal)
   }
 })
 world.specialFX.push(fx=>{
   const {time,weights}=world.weather
   const a=smooth(.6,.94,weights[2]),w=smooth(.6,.94,weights[3])
   if(a>0){
     fx.luminous.add(0,coal.x,coal.y,coal.z,1.07,1.128,1,.246,.057,(.76+.193*sin(time*11))*a)
     for(let i=0;i<10;i++){
       const f=mod(.687*time+.617*i,1),d=.042*(1-f*.62)
       fx.luminous.add(5,coal.x+.201*sin(i*19.31+f),coal.y+.85*f,coal.z+.143*cos(i*4.11+f),d,d*1.413,1,.412,.068,a*(1-f))
     }
   }
   if(a+w>.01)for(let i=0;i<5;i++){
     const p=w>a?pot:coal
     const f=mod(.617*time+i*.618,1),size=.12+.24*f
     fx.front.add(1,p.x+.09*sin(2.71*time+f*3.73+i)-f*.117,p.y+.772*f,p.z,size,size*1.761,1,.94,.863,.347*(a+w)*sin(PI*f))
   }
 })
}
