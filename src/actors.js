import {PI,TAU,sin,cos} from './math.js'
import {surface,MAT} from './kit.js'
import {sides,gold,brass,navy,mark,ink,white,oak,cedar,dark} from './ornaments.js'

const skin='ffc48c',face={kind:MAT.skin},hair='34202a',shine='512c28',eyes='251829',lacquer='d82c1c',boot='59322c'
const coat='eda13b ffbc39 ffa323 e24a2e',trim='ffe184 fff0b2 ffcd50 fffaf0',band='337c84 348191 266274 176480'
export function strawHat(b){
 const base=b.joint(0,.347,-.014,[.091,.09,-.059])
 if(!b.kit.shapes.has('kasa')){
  const g=surface(80,26,(u,v,i,j)=>{
    const a=u*TAU,r=.086+v*.673
    const y=.324-.333*v-.032*sin(v*PI)
    const stripe=(j%2===0?.936:1.055)*(1+.033*cos(20*a))
    return [r*cos(a),y,r*sin(a),stripe]
  })
  b.kit.register('kasa',g)
 }
 base.put('kasa',0,0,0,1,1,1,'f7c969',0,{layer:'double',kind:0})
 base.cyl(0,.332,0,.096,.028,.096,cedar)
 base.pea(0,.354,0,.069,.052,.069,lacquer)
 base.put('ring',0,-.006,0,.793,.793,.429,'af6236',[PI/2,0,0])
 base.put('ring',0,.022,0,.762,.762,.222,'ffe19a',[PI/2,0,0])
 base.put('cone',0,.058,0,.671,.252,.671,'af6335')
 for(let i=0;i<18;i++){
  const a=TAU*i/18
  base.beam([cos(a)*.071,.315,sin(a)*.071],[cos(a)*.743,.001,sin(a)*.743],.0069,'d49046',{},'stick')
 }
 for(const [r,y,col] of [[.41,.144,band],[.448,.128,band],[.463,.119,gold],[.385,.155,band]]){
  base.put('ring',0,y+.009,0,r,r,.27,col,[PI/2,0,0])
 }
 const sprig=base.at(.389,.126,-.193,[0,-.49,.279])
 sprig.beam([0,0,0],[.147,.284,0],.014,dark)
 sprig.pea(.158,.225,0,.157,.057,.087,'739b43',[.33,0,.571])
 sprig.pea(.076,.32,.022,.061,.138,.056,'86b446',[0,0,.361])
 for(const i of sides)sprig.ball(.038+i*.055,.109,-.04,.067,.064,.067,'eb331a')
 mark(base,'leaf',-.32,.082,-.5,.231,.241,lacquer,[-1.04,PI,.254])
 return base.node
}
export function traveler(kit){
 const b=kit.root.joint(),body=b.joint(0,.474,0)
 const hat=body.joint(0,.802,.033)
 const head=hat.style(face)
 head.put('orb',0,0,0,.482,.459,.455,skin)
 head.put('orb',0,.071,-.112,.514,.493,.444,hair)
 head.ball(0,.249,.119,.51,.284,.371,hair)
 for(let j=0;j<9;j++){
   const a=(j-4)*.371
   head.ball(.426*sin(a),.207+ripple(j)*.036,.378*cos(a),.117,.174+ripple(j)*.058,.115,j%3?hair:shine,[0,a,.236])
 }
 const blink=head.joint(0,-.011,.426)
 for(const i of sides){
   head.ball(.46*i,-.056,-.02,.091,.119,.086,skin)
   head.ball(.426*i,.027,.131,.087,.264,.145,hair,[0,.23*i,-.26*i])
   head.pea(.31*i,-.089,.342,.079,.037,.021,'ff8d70',[0,.581*i,0])
   const eye=blink.at(.173*i,0,-.005,.279*i)
   eye.ball(0,0,0,.045,.076,.024,eyes)
   eye.pea(-.008,.028,.024,.013,.019,.008,white)
   head.ball(.17*i,.105,.414,.053,.016,.018,shine,[0,.329*i,-.143*i])
   head.ball(.298*i,-.091,-.399,.095,.229,.101,hair,[0,-.48*i,-.161*i])
 }
 head.pea(0,-.062,.45,.035,.028,.022,'f4966d')
 for(let i=0;i<5;i++){
   const p=i=>[-.051+i*.0204,-.128+.018*((i-2.5)/2.5)**2,.436]
   head.beam(p(i),p(i+1),.008,'873c39')
 }
 const kasa=strawHat(hat)
 const towel=hat.joint(0,.557,-.048,[.087,.169,-.056])
 towel.put('pillow',0,0,0,.579,.126,.411,'fff8e9')
 towel.put('pillow',0,.077,-.014,.542,.095,.369,'ebedfc')
 for(const i of sides)towel.box(i*.167,.125,-.014,.048,.014,.281,'358898')
 towel.node.scale.setScalar(.00001)
 body.put('pot',0,.049,0,.285,.372,.238,navy)
 body.put('trunk',0,.133,0,.363,.456,.298,coat)
 body.put('trunk',0,-.071,0,.369,.068,.296,trim)
 body.box(0,.086,.298,.041,.317,.044,band,[.147,0,.16])
 for(let i=0;i<3;i++)body.pea(-.046,.036+i*.085,.303,.019,.017,.014,dark)
 const pack=body.at(0,.146,-.252)
 pack.put('pillow',0,.003,-.056,.514,.526,.288,'82412e')
 pack.put('pillow',0,.034,-.077,.489,.474,.292,'ac542a')
 pack.put('pillow',0,-.039,-.227,.365,.254,.087,'cf7432')
 pack.put('pillow',0,.161,-.183,.506,.158,.127,'db8a3a')
 pack.soft(0,.053,-.256,.096,.211,.046,dark)
 pack.soft(0,-.022,-.288,.078,.074,.022,gold,0,brass)
 pack.beam([-.284,.273,-.117],[.284,.273,-.117],.087,band)
 for(const i of sides){
  pack.box(i*.153,.278,-.116,.045,.164,.17,oak)
  body.ball(.214*i,.218,.143,.074,.226,.098,dark,[0,.45*i,-.041*i])
  pack.box(i*.213,-.117,-.21,.029,.163,.073,cedar)
 }
 pack.put('ring',.275,.067,-.157,.05,.05,.05,gold,0,brass)
 const pocket=pack.joint(.286,-.029,-.189)
 pocket.ball(0,0,0,.074,.089,.072,'ffcb53',0,{kind:MAT.glass})
 for(const i of sides)pocket.cyl(0,.073*i,0,.056,.019,.055,dark)
 body.ball(0,.406,0,.376,.132,.348,lacquer)
 body.put('ring',0,.347,0,.391,.348,.88,'a61e1b',[PI/2,0,0])
 body.ball(-.193,.419,-.287,.112,.105,.134,'f7381c')
 const scarf=body.joint(-.216,.413,-.318)
 scarf.put('pillow',-.111,-.064,-.092,.301,.087,.159,lacquer,[.361,-.62,.33])
 scarf.put('pillow',-.261,-.148,-.188,.215,.078,.157,'ed3017',[.1,-.665,.3])
 scarf.box(-.3,-.147,-.215,.027,.082,.161,'ffe3b0',[.1,-.665,.3])
 const arms=[],legs=[]
 for(const i of sides){
   const arm=body.joint(.296*i,.298,0,[0,0,.18*i])
   arm.put('pillow',0,-.146,0,.212,.365,.236,coat)
   arm.cyl(0,-.279,0,.116,.079,.126,trim)
   arm.ball(0,-.372,.008,.103,.126,.108,skin,0,face)
   arms.push(arm.node)
   const leg=b.joint(i*.161,.412,0)
   leg.put('pillow',0,-.097,0,.217,.287,.245,navy)
   leg.cyl(0,-.237,0,.092,.167,.094,'fcf0d7')
   leg.put('pillow',0,-.33,.036,.221,.144,.307,boot)
   leg.put('pillow',0,-.386,.028,.232,.049,.325,'392633')
   leg.box(0,-.274,.112,.179,.051,.093,'9c5531')
   legs.push(leg.node)
 }
 function ripple(a){return sin(a*12.174)}
 return {root:b.node,body:body.node,head:hat.node,blink:blink.node,scarf:scarf.node,pocket:pocket.node,kasa,towel:towel.node,arms,legs}
}

export function fox(b,stone=false,cat=false){
 const coat=stone?'979990':cat?'f3d0a6':'f4791d',chest=stone?'c3c5af':'fff7df',paws=stone?'77797b':'55292a'
 const trim=stone?{kind:4}:{}
 const root=b.joint(),body=root.joint(0,.295,0)
 body.ball(0,0,0,.222,.211,.342,coat,0,trim)
 body.ball(0,-.035,.201,.199,.192,.205,chest)
 const head=body.joint(0,.241,.212)
 const lids=head.joint(0,.026,0)
 head.ball(0,.036,0,.307,.264,.26,coat,0,trim)
 for(const i of sides){
   head.pea(.183*i,-.034,.045,.148,.126,.168,chest,[0,0,.4*i])
   head.put('cone',.204*i,.256,.017,.128,.281,.113,coat,[0,-.31*i,-.311*i],trim)
   head.put('cone',.206*i,.259,.081,.074,.18,.067,stone?'77645c':'a93e24',[.18,-.29*i,-.29*i])
   lids.ball(.128*i,0,.234,.029,.044,.017,eyes)
   lids.pea(.127*i,.017,.248,.009,.009,.007,white)
 }
 head.pea(0,-.055,.225,.139,.111,.135,chest)
 head.pea(0,-.018,.351,.039,.031,.027,ink)
 body.ball(0,.101,.197,.247,.093,.238,'e32919')
 body.put('cone',0,.016,.381,.117,.216,.073,'e32919')
 body.pea(0,.048,.471,.047,.05,.039,gold,0,brass)
 const tail=body.joint(0,.056,-.253)
 tail.ball(0,.142,-.207,cat?.076:.144,cat?.08:.148,.304,coat,[.663,0,0],trim)
 tail.ball(0,.267,-.371,cat?.064:.107,cat?.063:.109,.173,chest,[.85,0,0])
 const legs=[]
 for(const i of sides)for(const j of sides){
   const k=body.joint(i*.129,-.05,.189*j)
   k.put('pillow',0,-.106,0,.113,.217,.124,coat)
   k.put('pillow',0,-.211,.018,.121,.087,.155,paws)
   legs.push(k.node)
 }
 return {root:root.node,body:body.node,head:head.node,tail:tail.node,legs,lids:lids.node}
}
