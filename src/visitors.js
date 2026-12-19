import {PI,TAU,sin,cos,smooth,max,abs,mix,damp,norm,random,vec} from './math.js'
import {MAT} from './kit.js'
import {sides,white,ink,paper,oak} from './ornaments.js'

// The pair of snow monkeys keep their own corner of the spring.
function macaque(world,x,z,young){
 const {kit}=world
 const scale=young?.712:1
 const k=kit.root.joint(x,3.949,z,young?-.736:-.293,scale)
 const fur=young?'ad7347':'926952',frill=young?'e6bd83':'d1ad8c',face='f58b73'
 const head=k.joint(0,.429,.01)
 k.ball(0,-.08,0,.426,.466,.358,fur)
 k.ball(0,.065,.15,.264,.243,.25,frill)
 head.ball(0,0,0,.411,.39,.338,fur)
 head.ball(0,-.03,.091,.387,.34,.306,frill)
 head.pea(-.081,.311,-.019,.157,.118,.155,fur,[.07,0,.821])
 for(const i of sides){
  const ear=head.at(.365*i,.025,.047,i*.567)
  ear.ball(0,0,0,.139,.152,.096,fur)
  ear.pea(0,0,.05,.113,.116,.067,face)
  head.ball(.128*i,.022,.294,.176,.182,.103,face)
  head.pea(.212*i,-.062,.358,.062,.039,.03,'ed675b')
  const eye=head.at(.136*i,.027,.401,i*.101)
  for(const j of sides)eye.pea(j*.024,0,0,.033,.014,.013,ink,[0,0,j*.424])
  eye.pea(0,-.009,0,.027,.015,.015,ink)
  k.ball(.251*i,.036,.238,.138,.125,.193,fur,[0,-i*.332,0])
  k.pea(.183*i,.049,.385,.101,.073,.088,'efa682')
  for(let j=-1;j<=1;j++)k.pea(.183*i+j*.049,.036,.418,.029,.049,.059,'f7aa87')
 }
 head.ball(0,-.1,.356,.18,.142,.083,'ffb18f')
 for(const i of sides)head.pea(i*.026,-.046,.437,.011,.013,.008,'873d35')
 head.pea(0,-.135,.437,.039,.012,.008,'933132')
 if(young){
   const orange=head.at(.024,.463,-.013)
   orange.ball(0,0,0,.149,.128,.148,'ffaf1c')
   orange.pea(.056,.124,0,.088,.029,.063,'7aa12a',[0,.721,.576])
   orange.cyl(0,.129,0,.012,.068,.011,oak)
 }else{
   const towel=head.at(.033,.399,0,[-.044,-.17,-.15])
   towel.put('pillow',0,0,0,.416,.086,.278,white)
   towel.put('pillow',0,.056,0,.418,.069,.273,paper)
   for(const i of sides)towel.box(i*.123,.091,0,.022,.006,.227,'6da097')
 }
 world.ripples.push({x,y:3.966,z,radius:.893*scale,offset:young?.137:.824})
 world.updates.push(()=>{
   const t=world.weather.time*(young?1.06:.893)+(young?1.3:0)
   const nod=smooth(.69,1,cos(.631*t))
   k.node.position.y=3.946+.034*sin(1.917*t)-.069*nod
   head.node.rotation.y=.13*sin(t*.788)
   head.node.rotation.x=-.119+.055*sin(1.571*t)+.237*nod
   head.node.rotation.z=.113*sin(1.103*t)
 })
}
export function visitors(world){
 macaque(world,-27.234,-8.217,false)
 macaque(world,-26.933,-7.287,true)
 flight(world)
 perch(world)
}


// Transparent-edged looking enamel wings with spots painted into the mesh.
function wings(world,style){
 const b=world.kit.root.joint(),wing=[]
 const dragon=style===2
 const border=style===1?'203650':style===0?'6d5771':'6a442b'
 const paint=style===1?'42e2ee':style===0?'fff7c5':'ff982e'
 const coat=dragon?'d82f0c':border
 const flat={kind:MAT.skin,layer:'small'}
 b.pea(0,0,0,.033,.029,dragon?.306:.162,coat,0,flat)
 b.pea(0,.009,.128,.051,.046,.061,coat,0,flat)
 for(const i of sides){
   const k=b.joint()
   b.pea(.033*i,.018,.159,.02,.019,.022,ink)
   if(dragon){
     for(let j=0;j<2;j++){
       k.pea(.206*i,.003,.089-j*.123,.211,.009,.049,'e3f5f2',[0,j*i*.193,0],flat)
       k.pea(.365*i,.009,.093-j*.152,.033,.008,.029,'d76b42',[0,j*i*.191,0],flat)
     }
   }else{
     const bright=style===1?'a4ffff':'ffb69f'
     for(let j=0;j<2;j++){
       const u=k.at(.15*i,0,.079-j*.161,[0,i*(j===0?-.376:.583),i*.122],j===0?1:.833)
       u.pea(0,0,0,.203,.019,.123,border,0,flat)
       u.pea(-.025*i,0,0,.149,.027,.102,paint,0,flat)
       u.pea(.086*i,0,.019,.037,.03,.034,bright,0,flat)
       for(let v=-1;v<2;v++)u.pea((.157-.022*abs(v))*i,0,v*.057,.014,.02,.014,white,0,flat)
     }
     b.beam([0,0,.106],[i*.081,.086,.236],.005,ink,flat,'stick')
   }
   wing.push(k.node)
 }
 b.node.scale.setScalar(.00001)
 return {root:b.node,wing,style}
}
// Small white winter visitor with a long black tail.
function bunting(world){
 const b=world.kit.root.joint(),wing=[]
 const head=b.joint(0,.236,.068)
 b.ball(0,.164,0,.18,.14,.193,'f6e5d4')
 head.ball(0,.014,0,.163,.152,.146,white)
 head.put('cone',0,0,.156,.024,.063,.022,ink,[PI/2,0,0])
 for(const i of sides){
   head.ball(.072*i,.029,.132,.017,.021,.015,ink)
   head.pea(.071*i,.037,.141,.006,.007,.007,white)
   head.pea(.099*i,.002,.111,.024,.011,.023,'f8b6a8')
   b.pea(.062*i,.033,.037,.022,.017,.048,oak)
   b.pea(.029*i,.165,-.275,.04,.036,.198,ink,[.331,.094*i,0])
   const w=b.joint(.122*i,.177,0)
   w.pea(i*.132,0,-.057,.178,.046,.081,ink,[0,.311*i,0])
   w.pea(i*.083,.023,-.024,.117,.037,.071,'9c7050',[0,.311*i,0])
   w.pea(i*.169,.033,-.057,.092,.023,.032,paper,[0,.311*i,0])
   wing.push(w.node)
 }
 b.node.scale.setScalar(.00001)
 return {root:b.node,head:head.node,wing,style:3}
}
function flutter(b,t,rest=0){
 const {wing,style}=b
 const beat=sin(t*(style===2?61.79:style===3?24.1:21.18)+.5*sin(t*6.07))
 for(let i=0;i<2;i++){
   const sign=i*2-1
   const flap=style===2?.291*beat:style===3?beat*.779:.491+beat*.833
   wing[i].rotation.z=sign*mix(flap,style===3?-.213:style===2?.059:.633+.234*sin(3.72*t),rest)
   if(style===3)wing[i].rotation.y=sign*rest*1.02
 }
 if(style===3)b.head.rotation.set(.093+.125*cos(t*3.6),.477*sin(2.745*t),.144*sin(t*3.24))
}
function flight(world){
 const r=random(498237)
 const hosts=[[-5.13,14.214],[3.42,17.31],[-1.914,19.413],[-12.71,16.318],[-20.188,13.512],[-22.621,17.441],[-15.17,6.44],[-22.19,-3.11],[21.29,19.29],[17.137,14.48],[9.87,12.53],[23.37,-8.414],[-9.766,28.57],[-6.952,22.153],[-21.14,26.88],[-28.58,6.533],[32.617,2.901],[5.66,9.19],[-7.211,4.89],[-14.05,2.244],[-18.234,4.364],[10.67,24.764],[14.121,22.624],[30.054,-5.314],[13.035,7.786],[6.63,1.793],[-3.541,10.283]]
 const locals=hosts.map(([x,z],i)=>({...wings(world,i>16?2:i%2),seed:r(TAU),speed:r(.492,1.213),size:r(.483,.739),x,z}))
 world.updates.push(dt=>{
   const {weather,land,hero}=world
   const [sp,su,au]=weather.weights
   for(const f of locals){
     const d=norm(f.x-hero.position.x,f.z-hero.position.z)
     const s=(f.style===2?.96*au+.873*su:.512*su+sp+.12*au)*(1.-weather.dark)*smooth(28,16,d)
     f.root.scale.setScalar(max(.00001,s*f.size))
     if(s<.016)continue
     const t=weather.time*f.speed+f.seed*147.91
     const a=t+.316*sin(3.611*t)
     const px=f.x+cos(a)*1.428,pz=f.z+sin(2*a)*.966
     const y=max(0,land.floor(px,pz).y)+.891+.344*sin(2.151*t)+.106*cos(6.11*t)
     f.root.position.set(px,damp(f.root.position.y,y,6,dt),pz)
     f.root.rotation.set(-.123*sin(t*3),Math.atan2(-sin(a),1.381*cos(2*a)),.312*cos(3*t),'YXZ')
     flutter(f,weather.time+f.seed)
   }
 })
}

// Stand quietly and a passing creature may mistake your hat for a branch.
function perch(world){
 const guests=[wings(world,0),wings(world,1),wings(world,2),bunting(world)]
 let guest=null,duration=0,cooldown=0,away=0,landed=false,angle=0
 const anchor=vec(),flee=vec()
 world.updates.push(dt=>{
   const {hero,weather,train,sfx}=world
   const calm=!(world.shower?.open>.02)&&!hero.pose&&!hero.ride&&!train.call&&hero.jump===0&&weather.blend>.92&&weather.dark<.674&&!world.wonders?.toast
   const t=weather.time
   cooldown=max(0,cooldown-dt)
   if(!guest&&calm&&hero.idle>6.7&&cooldown===0){
     guest=guests[weather.weather]
     duration=0;away=0;landed=false;angle=hero.yaw+PI+.471
   }
   if(!guest)return
   const b=guest.root,style=guest.style
   duration+=dt
   if(away===0&&(!calm||hero.walk>.12||duration>10.57)){
     away=.0001;flee.copy(b.position)
   }
   const rest=smooth(2.341,3.216,duration)*(1-smooth(0,.154,away))
   const weight=smooth(0,.813,duration)*smooth(2.788,1.79,away)
   b.scale.setScalar(max(.00001,weight*(style===3?1.137:.892)))
   if(away>0){
     away+=dt
     b.position.copy(flee).add(vec(away*2.23,.477*away+.459*away*away+.169*sin(away*5),-away*1.32))
     b.rotation.y=2.1
     if(away>2.81){guest=null;cooldown=19.071;return}
   }else{
     anchor.set(-.231,style===3?.268:.297,-.092)
     hero.actor.kasa.localToWorld(anchor)
     const k=1-smooth(.096,3.161,duration)
     const a=duration*1.554+angle
     b.position.copy(anchor).add(vec((4.96+duration)*k*cos(a),k*(2.422+.366*sin(t*4.662)),(3.62+duration)*k*sin(a)))
     b.rotation.y=angle+k*4.97
     if(!landed&&rest>.876){landed=true;sfx.play(style===3?'tit':'flutter',b.position)}
   }
   b.rotation.x=(1-rest)*(-.221+.073*cos(t*3.29))
   b.rotation.z=.24*sin(t*2.318)*(1-rest)+.086*rest
   flutter(guest,t,rest)
 })
}
