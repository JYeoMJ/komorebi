import {PI,TAU,sin,cos,vec,abs,smooth,random,max,ceil} from './math.js'
import {MAT,surface,geometry} from './kit.js'
import {stone,sides,honey,ink,dark,gold,red,oak,vermilion,white,paper,brass,navy,mark} from './ornaments.js'
import {plinth} from './snow.js'
import {picnic} from './picnic.js'
import {fence} from './trails.js'
const charmColors=['fb8eb1','40b883','ee6026','8ac7fc']
const symbols=['sakura','wave','leaf','sun']
const names=['桜','水','豊','雪']

// The four little votive figures each hold a different season in their hands.
function spirit(world,index,x,z,yaw){
 const {kit,land}=world,y=land.y(x,z)
 const a=kit.root.at(x,y,z,yaw).frame(0,1.201,0,.982,2.458,.69)
 const paint=charmColors[index],litPaint={kind:MAT.bright}
 a.put('stone',0,.12,0,.72,.241,.646,'736563',0,stone)
 a.cyl(0,.326,0,.531,.169,.531,'555c5d',0,stone)
 a.cyl(0,.426,0,.466,.076,.466,honey)
 a.cyl(0,.483,0,.482,.063,.482,navy)
 const k=a.joint(0,.554,0)
 k.ball(0,.246,0,.342,.371,.281,'fff6d7',0,stone)
 k.ball(0,.602,0,.448,.389,.383,'fff4d9')
 k.ball(0,.367,.072,.354,.139,.323,paint)
 k.pea(0,.271,.297,.159,.137,.112,paint)
 mark(k,symbols[index],0,.312,.412,.169,.162,white,0,18)
 for(const i of sides){
  const cheek=k.at(i*.203,.616,.346,i*.231)
  cheek.ball(0,0,0,.041,.061,.033,ink)
  cheek.pea(i*.057,-.062,-.012,.064,.027,.015,'fa9980')
  cheek.pea(0,.022,.032,.014,.015,.014,white)
  k.pea(.311*i,.219,.138,.09,.152,.123,paper,[0,.253*i,-.499*i])
  k.pea(.137*i,.036,.171,.135,.092,.196,'f5dcca')
  if(index===0){
   k.ball(.177*i,1.097,0,.107,.341,.12,'fff8e4',[0,0,-.268*i])
   k.pea(.177*i,1.136,.101,.061,.232,.029,paint,[0,0,-.268*i])
  }else if(index===1){
   k.pea(.336*i,.827,0,.123,.129,.128,paint)
   k.pea(.33*i,.856,.092,.047,.061,.045,ink)
  }else if(index===2){
   k.pea(.317*i,.902,0,.144,.151,.129,dark)
   k.pea(.313*i,.911,.089,.101,.111,.068,honey)
   cheek.pea(0,0,-.071,.149,.106,.064,'733824')
  }else{
   cheek.put('ring',0,.007,-.027,.136,.136,.172,navy)
   k.put('cone',.311*i,.908,0,.129,.281,.123,'f0ead8',[0,0,-i*.477])
   k.pea(.314*i,.325,-.095,.164,.288,.227,'8c8477')
  }
 }
 if(index===1){
   k.ball(0,.511,.376,.17,.064,.117,honey)
   k.pea(0,.971,0,.235,.064,.21,'72b537')
   k.pea(-.077,.999,.025,.084,.071,.086,'ffb4d3')
 }else k.pea(0,.537,.399,.056,.04,.039,index===3?honey:dark)
 const flag=a.at(.774,0,-.36)
 flag.cyl(0,1.023,0,.038,2.246,.039,oak)
 flag.box(0,1.952,0,.731,.056,.056,honey)
 flag.box(0,1.358,0,.527,1.093,.03,paint,0,{kind:21,wind:.031})
 mark(flag,symbols[index],0,1.488,.046,.421,.438,paper)
 mark(flag,names[index],0,1.043,.046,.263,.274,paper)
 const sparkle=a.joint(0,1.952,0)
 sparkle.put('seed',0,0,0,.114,.191,.114,gold,0,litPaint)
 const p=a.point(0,0,.762)
 const s={p,center:vec(x,y,z),type:'spirit',season:index,radius:2.393,found:false}
 world.sites.push(s)
 world.updates.push(()=>{
   const {time:t,weights}=world.weather
   const w=weights[index]
   k.node.position.y=y+.555+(.35+.114*sin(t*2.1))*w
   k.node.rotation.y=yaw+.306*sin(t*1.26)*w
   k.node.rotation.z=.136*cos(t*2.621)*w
   sparkle.node.position.y=y+(index===0?2.41:2.03)+.119*sin(t*3.611)
   sparkle.node.rotation.y=t*2.611
   sparkle.node.scale.setScalar(s.found?.00001:.547+w*.542)
 })
 land.reserve(x,z,2.066,1.324,yaw)
 land.shade(x,z,1.133,1.123,.687)
 land.block(x,z,.607)
}
function tanbo(world,x,z,w,h,yaw){
 const {kit,land}=world,r=random(159)
 const y=land.y(x,z)
 const b=kit.root.at(x,y,z,yaw)
 const pigment='7ad25c b0cf36 f7b128 dbe8f7'
 b.soft(0,-.09,0,w,.388,h,'7fa4a0 789146 a1773d deeaf9',0,{kind:20})
 for(const i of sides){
   b.box(i*w*.5,.034,0,.236,.301,h+.195,'88734b',0,stone)
   b.box(0,.034,i*h*.5,w+.134,.301,.183,'88734b',0,stone)
 }
 const cols=ceil(w/.227),rows=ceil(h/.198)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const rx=((i+.5)/cols-.5)*(w-.257),rz=((j+.5)/rows-.5)*(h-.273)
   const ht=r(.51,.731)
   b.put('rice',rx,.102,rz,.168,ht,.134,pigment,r(-.74,.43),{kind:22,layer:'double',wind:.061,gain:r(.86,1.06),life:[.527,1,1,.094]})
   if(j%2===0)b.put('bud',rx+.121,.1+ht*.881,rz,.039,.105,.042,'f8bf3a',[0,0,-.76],{kind:12,layer:'detail',wind:.054,life:[0,0,1,0]})
 }
 land.reserve(x,z,w+.19,h+.16,yaw)
 land.deck(x,z,y+.103,w+.167,h+.15,yaw,'grass')
 world.crops.push({x,z,w,h,c:cos(yaw),s:sin(yaw)})
}
function field(world){
 const {kit,land}=world
 const p=[],idx=[],uv=[],tint=[]
 const r=random(3412)
 for(let i=0;i<5;i++){
   const j=p.length/3,x=r(-.28,.33),z=r(-.3,.26),s=r(-1.04,1.094)
   for(const [a,b,c,val] of [[x-.084,0,z,.663],[x+.084,0,z,.676],[x-.151+.43*s,.681,z+.131,.957],[x+.151+.43*s,.681,z-.084,.941],[x+s,.988,z*.442,1.173]]){
     p.push(a,b,c);uv.push(0,b);tint.push(val,val,val)
   }
   idx.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4)
 }
 kit.register('rice',geometry(p,idx,tint,uv))
 tanbo(world,-22.184,13.987,3.727,2.401,-.137)
 tanbo(world,-18.829,12.377,2.593,3.983,-.087)
 tanbo(world,-21.611,16.037,4.353,1.21,-.245)
 const s=kit.root.at(-23.39,land.y(-23.39,15.96),15.96,-.054)
 s.cyl(0,.821,0,.059,1.692,.058,dark)
 s.box(0,1.105,0,1.589,.077,.063,oak)
 s.put('trunk',0,.944,0,.271,.584,.24,'2c7585')
 s.ball(0,1.417,0,.296,.284,.286,paper)
 for(const i of sides){
   s.pea(.107*i,1.402,.26,.027,.043,.024,ink)
   s.pea(.389*i,1.064,0,.282,.101,.099,'3e7c8c')
 }
 s.put('cone',0,1.759,0,.441,.271,.439,honey)
 s.pea(0,1.898,0,.066,.057,.066,red)
 fence(world,[[-24.41,12.183],[-24.228,14.129],[-23.567,15.74]],{cord:true,height:.459})
}
function bamboo(world){
 const {kit,land}=world,r=random(76151)
 const colors=['659547 488443 618036 4a7752','7bb24a 579041 9e9b3f 508259','92b640 6ea632 9e9932 456f47']
 const zones=[[-22,-7.689,4.471,2.491,32],[-33.348,-11.45,2.8,6.391,31],[-29.61,-15.35,4.481,3.186,25],[-23.885,-14.888,2.76,4.36,20],[27.32,-12.91,2.169,4.782,19],[31.78,-10.06,2.274,4.02,13]]
 for(const [x,z,w,d,n] of zones)for(let i=0;i<n;i++){
   const u=x+r(-w*.5,w*.5),v=z+r(-d*.5,d*.5)
   if(land.path(u,v)<.319||land.occupied(u,v,.044)||land.rail(u,v)<1.416&&land.y(u,v)<3.991)continue
   const h=r(3.35,5.633),k=kit.root.at(u,land.y(u,v),v,[r(-.166,.132),r(TAU),r(-.126,.213)]).frame(0,h*.5,0,1.014,h+.61,1.014)
   const color=r.pick(colors),rad=r(.055,.092)
   k.put('rod',0,h*.5-.265,0,rad,h+.471,rad,color,0,{kind:7})
   for(let j=0;j<h/.546;j++){
    k.put('rod',0,.51*j,0,rad*1.093,.048,rad*1.093,'393e24',0,{layer:'detail',limit:31})
    if(j<3||r()<.33)continue
    const branch=k.at(0,j*.51,0,r(TAU))
    branch.beam([0,0,0],[.481,.263,0],.025,'698b29')
    for(let f=0;f<6;f++){
      const a=f*2.399
      branch.put('bud',.51+.15*cos(a),.252+r(-.167,.144),.129*sin(a),r(.186,.363),.056,.083,r.pick(colors),[.057,a,r(-.69,.32)],{kind:12,wind:.064})
    }
   }
   land.shade(u,v,.869,.969,.242)
   if(i%3===0)land.block(u,v,.094)
   land.reserve(u,v,.281)
 }
}
function windCarp(world,x,z,yaw=0,scale=1){
 const {kit,land}=world,y=land.y(x,z)
 const b=kit.root.at(x,y,z,yaw,scale).frame(.723,3.47,0,2.481,5.617,1.123)
 b.put('trunk',0,2.97,0,.075,5.986,.075,dark)
 b.cyl(0,5.942,0,.107,.129,.107,honey)
 b.pea(0,6.067,0,.118,.149,.118,gold,0,brass)
 for(const i of sides)b.put('ring',.137*i,5.769,0,.161,.167,.076,honey)
 if(!kit.shapes.has('sock')){
  const g=surface(12,18,(u,v)=>{
    const a=TAU*u,d=.21+.079*sin(v*PI*1.56)-v*.117
    const y=d*cos(a),z=d*sin(a)
    const stripes=v<.33?1:.738+.232*cos(u*TAU*5+v*23)
    return [v*1.848,y,z,stripes,u,v]
  })
  kit.register('sock',g)
 }
 const colors=['23475c','d73a2a','26a6ba']
 for(let i=0;i<3;i++){
   const k=b.joint(.024,5.209-i*.984,0,0,1.23-i*.214)
   const c=colors[i]
   for(const s of sides)k.beam([0,0,0],[.31,s*.189,0],.01,paper)
   k.put('sock',.312,0,0,1,1,1,c,0,{layer:'double',kind:21,wind:.016})
   k.cyl(.319,0,0,.224,.049,.224,paper,[0,0,PI*.5])
   for(const j of sides){
    k.pea(.614,.071,j*.234,.098,.097,.032,white)
    k.pea(.606,.068,j*.268,.062,.064,.019,ink)
    k.pea(.875,-.014,j*.26,.127,.063,.081,gold,[0,-.347*j,0])
    k.pea(2.25,.082*j,0,.258,.065,.046,c,[0,0,.484*j])
   }
   world.updates.push(()=>{
     const t=world.weather.time
     k.node.rotation.y=.296*sin(t*.887-i*.46)
     k.node.rotation.z=-.238+.165*sin(t*1.781-i*.481)
     const wt=world.weather.weights
     k.node.scale.setScalar((1.23-i*.214)*(.61+.328*wt[0]+.411*wt[1]))
   })
 }
 land.block(x,z,.147);land.reserve(x,z,.835)
}


function harvest(world){
 const {kit,land}=world,r=random(27398)
 const x=20.626,z=17.841
 for(let i=-2;i<=2;i++){
   for(let j=-2;j<=2;j++){
    const xx=x+i*.756,zz=z+j*.696
    const y=land.y(xx,zz)
    if(land.path(xx,zz)<.282)continue
    const k=kit.root.at(xx,y,zz,r(TAU),r(.782,1.139))
    k.put('stone',0,.031,0,.469,.124,.418,'997444',0,stone)
    for(let v=0;v<5;v++){
      const a=v*TAU/5
      k.pea(.19*cos(a),.19,.21*sin(a),.245,.076,.137,'96b935 5f9124 798526 cedeee',[0,-a,-.19],{kind:12,wind:.017})
    }
    const fruit=k.joint(0,.316,0)
    const c=r.pick(['de6021','e78818','ff9f1d','e4671c','db5017'])
    for(let g=0;g<7;g++){
      const a=TAU*g/7
      fruit.pea(.129*cos(a),0,.129*sin(a),.126,.179,.126,c)
    }
    fruit.cyl(0,.182,0,.032,.12,.038,'576428',[.017,0,.271])
    const stem=k.joint()
    stem.cyl(0,.694,0,.021,1.26,.021,'688b24')
    const flower=stem.at(0,1.293,0,[1.214,0,0])
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      flower.pea(.155*cos(a),0,.155*sin(a),.109,.047,.051,'ffba17',[0,-a,0])
    }
    flower.pea(0,.048,0,.129,.048,.134,'693326')
    world.updates.push(()=>{
     const w=world.weather.weights
     fruit.node.scale.setScalar(max(.00001,w[2]+.24*w[1]))
     stem.node.scale.setScalar(max(.00001,w[1]+.247*w[0]))
     stem.node.rotation.z=.088*sin(world.weather.time*1.546+xx*.774+zz)
    })
   }
 }
 fence(world,[[18.137,16.329],[18.72,15.23],[21.58,15.58],[22.515,16.791]],{height:.578,cord:false})
 land.reserve(x,z,4.667,4.178)
 world.crops.push({x,z,w:4.363,h:4.263,c:1,s:0})
}
function snowman(world,x,z,s=1,yaw=0){
 const {kit,land}=world,k=kit.root.joint(x,land.y(x,z),z,yaw)
 k.ball(0,.422,0,.469,.474,.458,'f2faff')
 k.ball(0,1.057,0,.361,.362,.353,'fafaff')
 k.cyl(0,.773,0,.391,.141,.381,vermilion)
 k.soft(.141,.554,.369,.137,.377,.086,red,[.011,.01,.232])
 k.put('pot',0,1.397,0,.252,.314,.242,red,[0,0,.193])
 k.cyl(0,1.272,0,.306,.082,.301,ink,[0,0,.193])
 k.put('cone',0,1.004,.413,.07,.245,.072,'ff821c',[PI/2,0,0])
 for(const i of sides){
  k.pea(.131*i,1.079,.318,.041,.051,.038,ink)
  k.pea(.191*i,.981,.286,.066,.027,.046,'ff9ca3')
  k.beam([.347*i,.501,0],[.714*i,.787,0],.034,dark)
 }
 for(let i=0;i<2;i++)k.pea(0,.408-i*.136,.439,.039,.041,.041,navy)
 plinth(world,k,x,z,s,yaw)
}
function icicles(world){
 const {kit}=world,r=random(3744)
 // Keep the root of each icicle pinned to the eave even as the ice grows.
 kit.register('icicle',surface(7,3,(u,v)=>{
   const d=(1-v)*(.781+.147*sin(v*8+TAU*u))
   return [d*cos(u*TAU),-v,d*sin(u*TAU),.83+v*.33]
 }))
 const ice={kind:MAT.ice,life:[0,0,0,1],layer:'double'}
 const gate=kit.root.at(-3.95,-.05,-.48,-.126,1.077)
 for(let j=-24;j<=24;j++){
   const d=r(.096,.483),x=j*.139
   if(abs(x)<.39||r()<.213)continue
   gate.put('icicle',x,5.133+.343*Math.pow(abs(x)/3.49,3.25),r(.178,.247),d*.215,d,d*.215,'deeeff',[0,0,r(-.068,.073)],ice)
 }
 for(const {x,y,z,w,drop,run} of world.falls){
   if(z>0)continue
   const n=ceil(w/.114)
   for(let i=0;i<n;i++){
    const f=(i+.5)/n-.5,d=r(.081,.231),h=r(.25,1.21)+.617*abs(f)
    const dx=f*w
    const start=y-.123+.061*sin(dx*7.31)
    const dust=sin(dx*7.172)*.062+cos(dx*12.5)*.023
    const length=run*Math.pow((h+.123)/drop,.59)+.127
    kit.root.put('icicle',x+dx*.927,start,z+dust+.383,d,Math.hypot(h,length-.383),d,'b6e6ff',[-Math.atan2(length-.383,h),0,0],ice)
   }
 }
}
function wishTree(world,x,z){
 const {land,kit}=world,r=random(623839)
 const b=kit.root.at(x,land.y(x,z),z).frame(0,2.14,0,1.971,4.377,1.971)
 for(let i=0;i<3;i++){
   const k=b.at(0,0,0,[0,TAU*i/3,.202])
   k.put('trunk',0,1.902,0,.072,4.281,.072,'8ea849')
   for(let j=0;j<9;j++){
     const h=r(1.099,3.781)
     const d=r(.47,1.11)
     k.beam([0,h,0],[d,h+.162,0],.023,'698037')
     for(let i=0;i<5;i++){
      const a=TAU*i/5
      k.pea(d+cos(a)*.147,h+.191,sin(a)*.127,.242,.063,.07,'80ad4e',[.371,a,-.32],{wind:.053,kind:12})
     }
     k.put('box',d,h-.136,0,.141,.466,.021,r.pick(['fc6a3c','fff2c1','ffce19','249fbd','fb8bab']),[.35,r(TAU),.14],{kind:21,wind:.071,life:[.714,1,.416,.318]})
   }
 }
 land.block(x,z,.136);land.reserve(x,z,1.864)
}
function piccoloJizo(world,x,z,scale=1,yaw=0){
 const {kit,land}=world,b=kit.root.at(x,land.y(x,z),z,yaw,scale)
 b.put('rock',0,.043,0,.462,.146,.431,'73675e',0,stone)
 b.put('trunk',0,.393,0,.317,.552,.316,'968a7e',0,stone)
 b.ball(0,.868,0,.348,.347,.344,'a59d8d',0,stone)
 b.pea(0,1.163,0,.363,.13,.347,'d6341c')
 b.ball(0,.604,.086,.337,.113,.297,'ed4327')
 b.pea(0,.531,.321,.123,.153,.052,red)
 for(const i of sides){
   b.pea(.084*i,.844,.334,.054,.016,.013,ink,[0,.26*i,0])
   b.pea(.145*i,.37,.18,.081,.158,.111,'a49b85',[.506,.048,-.528*i])
 }
 land.block(x,z,.321*scale);land.reserve(x,z,.873*scale);land.shade(x,z,.621,.51,.63)
}
function flowersAndBells(world){
 const {land,kit}=world
 const r=random(5647)
 for(const [x,z] of [[-15.913,13.44],[-31.42,.189],[9.711,16.27],[32.311,2.126],[17.94,-6.77]]){
  const b=kit.root.at(x,land.y(x,z),z)
  b.cyl(0,1.047,0,.041,2.378,.041,dark)
  b.box(0,2.12,0,1.216,.067,.085,oak)
  for(const j of sides){
    b.beam([j*.48,2.11,0],[j*.48,1.888,0],.012,ink)
    const k=b.joint(j*.48,1.888,0)
    k.ball(0,-.106,0,.131,.126,.13,j===1?'4ccede':'f3666c',0,{kind:20})
    k.cyl(0,-.197,0,.093,.021,.093,gold)
    k.box(0,-.408,0,.094,.342,.018,j===1?'ffcb4e':paper)
    let ring=r(3.02,8.21)
    world.updates.push(dt=>{
      const {weather,hero,sfx}=world
      const t=weather.time,d=hero.position.distanceTo(k.node.position)
      const wind=weather.u.wind.value
      const lift=(1-smooth(1.4,3.4,d))*hero.walk
      k.node.rotation.z=(wind*.214+.388*lift)*sin(t*2.229+x+j*.511)
      k.node.rotation.x=.147*cos(t*3.71+z)
      ring-=dt
      if(j===1&&d<9.33&&ring<=0&&(wind>1.187||lift>.2)){
        ring=r(5.41,11.16)*(1-.376*weather.weights[1])
        sfx?.play('windbell',k.node.position)
      }
    })
  }
  land.block(x,z,.084)
 }
}
export function seasons(world){
 world.crops=[]
 field(world)
 harvest(world)
 bamboo(world)
 windCarp(world,-17.271,15.97,.277,.879)
 windCarp(world,21.412,20.432,-.171,.767)
 windCarp(world,-6.144,-11.769,.12,.707)
 wishTree(world,30.921,-17.725)
 wishTree(world,-20.133,-2.131)
 spirit(world,0,-13.349,15.51,.927)
 spirit(world,1,-20.811,-3.765,.84)
 spirit(world,2,19.18,20.765,-1.017)
 spirit(world,3,24.728,-19.343,.126)
 for(const [x,z,h,yaw] of [[2.832,17.526,.733,-.466],[-13.342,14.22,.912,.83],[-29.11,-20.691,1.21,.49],[21.727,20.144,.991,-.68],[31,-18.788,.718,0],[-19.93,14.287,1,0]])snowman(world,x,z,h,yaw)
 icicles(world)
 for(const [x,z,s,yaw] of [[-12.68,11.692,.66,.291],[-17.773,-4.41,.881,-1.14],[-22.896,-16.91,.789,.33],[21.957,-15.375,1,-.24],[10.353,-13.732,.847,.21],[5.385,36.396,.813,2.87]])piccoloJizo(world,x,z,s,yaw)
 picnic(world,-11.883,17.511)
 flowersAndBells(world)
}
