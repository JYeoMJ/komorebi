import * as T from 'three'
import {vec,max,min,clamp,damp,smooth,PI,TAU,sin,cos,delta,norm,abs} from './math.js'
import {MAT} from './kit.js'
import {dark,honey,paper,gold,brass,navy,red,white,mark,sides} from './ornaments.js'

const hair='3c2730',silver='cabfb5',eye='30202b',skin='ffbc8c'
const faces={kind:MAT.skin}
const dyed=[['35658e','183454','c94022'],['de6387 587ebe e15038 7f477f','ffebcd','ef9f2c'],['5e8257','475b68','935139']]
function letterHat(b){
  b.ball(0,.306,-.013,.508,.193,.49,'294971')
  b.cyl(0,.251,0,.471,.133,.462,navy)
  b.ball(0,.209,.394,.391,.046,.262,'18304b',[.114,0,0])
  b.cyl(0,.291,0,.48,.032,.463,gold)
  mark(b,'sun',0,.339,.464,.127,.129,gold,0,18)
  b.pea(0,.495,0,.074,.037,.071,gold,0,brass)
}
function comb(b){
 b.ball(0,.146,-.184,.464,.393,.436,hair)
 b.ball(0,.437,-.392,.239,.238,.229,hair)
 b.cyl(0,.371,-.349,.254,.078,.221,red)
 b.beam([-.338,.257,-.237],[.454,.431,-.198],.018,honey)
 b.ball(.479,.439,-.193,.071,.07,.074,gold)
 for(let j=0;j<5;j++){
   const a=j*TAU/5
   b.pea(.411,.231+.108*cos(a),.116+.097*sin(a),.071,.081,.078,j%2?'ff9085':white)
 }
 b.pea(.476,.24,.118,.066,.061,.068,gold)
 for(let j=0;j<3;j++)b.pea(.471,.154-.072*j,.118,.03,.044,.04,j%2?paper:'fa4e58')
}
function gardener(b){
 for(const s of sides){
   b.put('ring',s*.153,-.017,.368,.127,.127,.174,'73544c',[0,s*.298,0])
   b.pea(s*.156,.096,.357,.102,.032,.033,silver,[0,.2*s,.189*s])
 }
 b.beam([-.047,.012,.387],[.047,.012,.387],.009,'73544c')
 b.put('cone',0,.478,0,.624,.254,.629,'c99243')
 b.put('ring',0,.35,0,.656,.656,.376,honey,[PI/2,0,0])
 b.cyl(0,.576,0,.111,.076,.111,'82582f')
 b.pea(0,-.193,.327,.139,.147,.062,silver)
}
function face(b,i){
 const aged=i===2,tone=aged?'dd956b':skin,fur=aged?silver:hair
 const h=b.joint(0,.778,.028)
 h.put('orb',0,0,0,.426,.406,.388,tone,0,faces)
 h.ball(0,.043,-.103,.442,.421,.387,fur)
 if(!aged)for(let k=-2;k<=2;k++){
   const a=k*.388
   h.pea(.358*sin(a),.187,.337*cos(a),.115,.137+.049*sin(a*3.67),.081,fur,[0,a,.278])
 }
 const blink=h.joint(0,-.008,.37)
 for(const s of sides){
   h.ball(.398*s,-.062,.017,.082,.098,.082,tone,0,faces)
   h.ball(.37*s,.094,.124,.083,aged?.113:.206,.122,fur,[0,.202*s,-.216*s])
   h.pea(.256*s,-.086,.288,.073,.03,.019,'f68772',[0,.57*s,0])
   if(aged){
     blink.pea(.149*s,0,-.007,.068,.02,.019,eye,[0,.324*s,.111*s])
   }else{
     blink.ball(.149*s,0,-.008,.043,.062,.024,eye,[0,.364*s,0])
     blink.pea(.142*s,.023,.014,.014,.016,.009,white)
   }
   h.beam([0,-.142,.368],[.052*s,-.122,.367],.009,'963932')
 }
 h.pea(0,-.053,.381,.027,.023,.023,'f4926d')
 if(i===0)letterHat(h)
 else if(i===1)comb(h)
 else gardener(h)
 return [h.node,blink.node]
}
function clothes(root,i){
 const [color,trim,band]=dyed[i],y=i===1?-.063:.038
 root.put('trunk',0,.117,0,.322,.433,.269,color)
 root.put('trunk',0,y-.058,0,.341,i===1?.327:.179,.272,color)
 for(const j of sides){
   root.box(j*.106,.242,.212,.066,.329,.049,trim,[.11,0,-j*.659])
 }
 root.cyl(0,.092,0,.318,.137,.274,band)
 root.cyl(0,.094,0,.323,.027,.277,paper)
 if(i===1){
   root.put('pillow',0,.146,-.292,.399,.232,.147,band)
   root.ball(0,.11,-.357,.074,.139,.064,red)
   for(const j of sides)for(let k=0;k<3;k++)mark(root,'sakura',k*.086*j,-.048-.087*k,.269,.096,.089,white,[0,j*.21,.39*k])
 }else if(i===0){
   root.box(.019,.152,.276,.067,.716,.051,'613232',[0,0,-.934])
   const bag=root.at(-.289,0,.173,.186)
   bag.put('pillow',0,0,0,.342,.268,.151,'ae3c27')
   bag.soft(0,.08,.06,.351,.131,.068,'c54c2b')
   bag.box(0,.012,.093,.089,.072,.041,gold)
   const mail=bag.at(0,.163,-.014,[.136,0,.221])
   mail.box(0,0,0,.267,.147,.021,white)
   mail.box(.083,.046,.012,.046,.047,.007,red)
 }else{
   const basket=root.at(0,.056,-.315,-.106)
   basket.put('pot',0,0,0,.28,.517,.165,'bd7843')
   for(let j=0;j<5;j++)basket.cyl(0,j*.095-.166,0,.227+.014*j,.039,.182,honey)
   for(const s of sides){
    const veg=basket.at(.118*s,.237,0,[0,0,-s*.252])
    veg.pea(0,.042,.021,.073,.123,.082,'fffae0')
    for(let j=0;j<3;j++)veg.pea(0,.213,.027*j,.048,.154,.066,j%2?'729c47':'3d753b',[0,.484,-.414*(j-1)])
   }
   root.ball(0,.351,0,.348,.084,.284,paper)
 }
}
function person(world,i){
 const root=world.kit.root.joint(),body=root.joint(0,.463,0),left=body.joint(-.297,.297,0),right=body.joint(.297,.297,0)
 const [head,blink]=face(body,i)
 clothes(body,i)
 const arms=[],legs=[]
 for(const j of sides){
   const arm=j===-1?left:right
   arm.put('pillow',0,-.145,0,.208,.321,.229,dyed[i][0])
   arm.cyl(0,-.275,0,.109,.047,.119,dyed[i][1])
   arm.pea(0,-.352,.017,.093,.104,.106,skin,0,faces)
   const leg=root.joint(.143*j,.341,0)
   leg.put('pillow',0,-.071,0,.183,.235,.212,dyed[i][1])
   leg.cyl(0,-.216,0,.084,.134,.098,paper)
   leg.put('pillow',0,-.291,.024,.198,.104,.266,dark)
   leg.box(0,-.251,.074,.174,.053,.069,dyed[i][2])
   arms.push(arm.node);legs.push(leg.node)
 }
 if(i===1){
   const fan=right.at(.038,-.396,.053,[.223,0,.184])
   for(let j=-4;j<=4;j++){
    const leaf=fan.at(0,0,0,[0,0,j*.203])
    leaf.box(0,-.275,0,.086,.212,.034,j%2?'ee7954':'ffdc86')
    leaf.beam([0,0,.019],[0,-.343,.021],.009,honey)
   }
   fan.pea(0,0,.028,.022,.026,.025,gold)
 }
 return {root:root.node,body:body.node,head,blink,arms,legs}
}

class Neighbor{
 constructor(world,index,visits){
   this.world=world;this.index=index
   this.actor=person(world,index)
   this.p=this.actor.root.position
   this.p.set(visits[0][0],0,visits[0][1])
   this.p.y=world.land.floor(this.p.x,this.p.z).y
   this.route=visits.map(([x,z,wait],i)=>{
      const [xx,zz]=visits[(i+1)%visits.length]
      const path=world.hero.nav.route(vec(x,0,z),xx,zz)
      if(path.length<2)throw Error('Unreachable visit in route '+index+', stop '+i)
      const curve=new T.CatmullRomCurve3(path)
      return {curve,length:curve.getLength(),wait}
   })
   this.actor.root.scale.setScalar([.96,.996,1.029][index])
   this.leg=0;this.delay=visits[0][2];this.s=0;this.step=0
   this.type='neighbor';this.radius=2.16
   this.hello=0;this.near=false;this.activity=0;this.d=0;this.move=0
   this.heading=0;this.nudge=0;this.bubbles=[]
   this.update(0)
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.extras(fx))
 }
 greet(){
   const {effects,sfx,hero}=this.world
   this.activity=3.27
   this.hello=2.331
   hero.face=Math.atan2(this.p.x-hero.position.x,this.p.z-hero.position.z)
   if(this.index===0){
     this.world.crane?.invite(this.p)
   }else if(this.index===1){
     sfx.play('tea',this.p)
     for(let i=0;i<25;i++)this.bubbles.push({p:this.p.clone(),a:i*2.3979,age:-.071*i,yaw:this.heading})
   }else{
     this.world.wonders.treat(5,4.5)
     effects.burst(hero.position,21,'leaves')
   }
 }
 update(dt){
   const {hero,land,weather}=this.world,t=weather.time+this.index*19.2378
   const {root,arms,legs,head,blink,body}=this.actor
   const distance=this.p.distanceTo(hero.position)
   const interested=distance<2.437&&!hero.ride&&!hero.pose
   if(interested&&!this.near)this.hello=2.217
   if(!interested&&distance>3.72)this.near=false
   if(interested)this.near=true
   this.hello=max(0,this.hello-dt)
   this.activity=max(0,this.activity-dt)
   const pause=interested||this.hello>.3||this.activity>.1
   this.delay-=dt
   const speed=[1.44,.85,.719][this.index]*(pause||this.delay>0?0:1)
   this.move=damp(this.move,speed,6,dt)
   const journey=this.move*dt
   this.step+=journey*5.926
   const {length,curve}=this.route[this.leg]
   this.s=min(length,this.s+journey)
   const at=curve.getPointAt(clamp(this.s/length))
   const look=curve.getTangentAt(clamp((this.s+.217)/length))
   const dx=hero.position.x-at.x,dz=hero.position.z-at.z
   // Give the traveler space, particularly on the narrow bridges.
   const side=look.z*dx-look.x*dz
   const avoid=(1-smooth(.44,1.285,norm(dx,dz)))*.642*(side>0?-1:1)
   this.nudge=damp(this.nudge,avoid,5.42,dt)
   const xx=at.x+look.z*this.nudge,zz=at.z-look.x*this.nudge
   if(this.world.hero.nav.valid(xx,zz,.17,at.y)){at.x=xx;at.z=zz}
   this.p.set(at.x,damp(this.p.y,land.floor(at.x,at.z).y,24,dt),at.z)
   const angle=pause?Math.atan2(dx,dz):this.delay>0?.38*sin(t*.738):Math.atan2(look.x,look.z)
   this.heading+=delta(this.heading,angle)*(1-Math.exp(-dt*5.12))
   root.rotation.y=this.heading
   const walk=clamp(this.move*1.22),wave=smooth(0,.49,this.hello)
   const bob=sin(this.step),bow=(this.index===2?.484:.151)*wave*smooth(.3,1.596,this.hello)
   body.position.y=.463+.013*sin(t*2.841)+.052*abs(bob)*walk
   body.rotation.set(.073*walk+bow,0,.047*walk*bob)
   head.rotation.set(.06*sin(t*2.57)+bow*.34,.184*sin(t*.923),wave*.139)
   blink.scale.y=.056+.944*smooth(.027,.101,abs((t+2.176)%4.11-2.05))
   for(let j=0;j<2;j++){
    const sign=j?1:-1
    legs[j].rotation.x=-sign*.618*walk*bob
    legs[j].position.y=.341+.085*walk*max(0,bob*sign)
    arms[j].rotation.x=sign*.446*walk*bob
    arms[j].rotation.z=sign*(.182+.058*sin(3.56*t))
   }
   if(this.index!==2)arms[0].rotation.z-=wave*(2.346+.33*cos(t*7.11))
   if(this.index===1){
     arms[1].rotation.x=-.391-.169*sin(2.342*t)-smooth(.264,.98,this.activity)
     arms[1].rotation.z=.779+.31*cos(t*2.714)
   }
   if(this.s>=length){
    this.leg=(this.leg+1)%this.route.length
    this.s=0;this.move=0;this.delay=this.route[this.leg].wait
   }
   for(const b of this.bubbles)b.age+=dt
   if(this.bubbles.length)this.bubbles=this.bubbles.filter(b=>b.age<6)
 }
 extras(fx){
   fx.shadow(this.p.x,this.p.z,.666,.819)
   for(const {p,a,age:t,yaw} of this.bubbles){
    if(t<0)continue
    const q=.942*t*sin(a)+.42
    const x=p.x+cos(a)*q+.457*sin(yaw)+t*.215+.171*sin(a*4+t*2.936)
    const z=p.z+sin(a)*q+.453*cos(yaw)+.319*cos(a*2+t*1.413)
    const y=p.y+.918+t*(.653+.216*sin(a*3.417))+.17*sin(t*3.57+a)
    const r=(.19+.383*(.5+.5*sin(a*11.38)))*smooth(0,.642,t)
    fx.front.add(12,x,y,z,r,r,.841,.936,1,smooth(6,4.89,t)*.956,a+t*.382)
   }
 }
}
export function addNeighbors(world){
 world.neighbors=[
  new Neighbor(world,0,[[-7.688,26.611,4.771],[.214,23.947,1.07],[-4.889,18.27,4.94],[-14.107,17.247,.35],[-27.729,8.887,3.21],[-30.59,-1.288,5.92],[-18.992,-2.627,1.31],[-17.833,7,2.61],[-13.887,17.081,.44],[-10.79,26.524,2.37]]),
  new Neighbor(world,1,[[19.132,-2.978,2.62],[19.33,4.42,4.24],[17.794,12,.161],[6.54,14.166,4.373],[-1.4,12.181,8.126],[6.123,14.201,.151],[17.92,12.21,.431],[24.154,14.133,5.232],[20.1,9.113,2.21]]),
  new Neighbor(world,2,[[-19.629,18.143,3.59],[-25.131,13.414,2.39],[-29.583,7.622,1.53],[-29.937,1.91,4.176],[-30.094,-1.34,1.113],[-27.961,-4.267,5.48],[-22.91,-2.747,1.72],[-19.01,2.261,3.137],[-19.061,6.125,1.128],[-15.192,9.236,6.21]])
 ]
}
