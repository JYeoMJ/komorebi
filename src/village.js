import {furnish} from './rooms.js'
import {PI,TAU,sin,cos,max,min,random,floor,vec} from './math.js'
import {surface} from './kit.js'
import {roof,railFence,masonry} from './architecture.js'
import {toro,glow,lantern,sacred,mark,chime,ink,cedar,dark,oak,honey,paper,vermilion,red,gold,navy,jade,timber,brass,stone,lamp,sides,torii,rope} from './ornaments.js'
import {boulder,rockPool} from './water.js'
import {fox} from './actors.js'

const roofPigments=['39465e','324460','375957','364454','4b5261','5b5961','343c53']
const wallPigments=['f4dca9','f5ddb9','ffe7c0','efdbb0','ffeecd','f7d9b4']
const framePigments=['632e25','713725','78392b','673525','683628','4d2c27']
const signPaint=['264a60','964328','2d6861','a52d21','6b3548','984544']
const rib={kind:7,layer:'detail',limit:37}
export function planter(b,x,y,z,s=1,r=random(20)){
 const k=b.at(x,y,z,0,s)
 k.put('pot',0,.185,0,.224,.361,.224,r.pick(['86533c','834234','355456','544555']))
 k.cyl(0,.358,0,.253,.052,.253,honey)
 k.cyl(0,.371,0,.199,.016,.199,dark)
 for(let i=0;i<8;i++){
   const a=TAU*i/8+1.745
   const h=r(.093,.147)
   k.put('bud',cos(a)*.151,.488+h*.5,sin(a)*.151,.132,h,.084,r.pick(['95b830','568336','759337','749640']),[0,-a,.711],{kind:12,wind:.01})
 }
 const c=r.pick(['ffa3ca ffef9b f6a333 f9f8fe','ff85a3 9fbdf9 c9301d fe7c86','ffe6ce fffbfa fc7430 fff5d7'])
 for(let i=0;i<4;i++)k.pea(cos(i*2.39)*.096,.7-.124*(i%2),sin(i*2.39)*.107,.093,.086,.094,c,0,{wind:.019,kind:12})
}
export function signpost(world,x,z,yaw,symbol='山',dir=1){
 const {kit,land}=world,k=kit.root.at(x,land.y(x,z),z,yaw).frame(0,1.143,0,1.032,1.11,.183)
 k.box(0,.709,0,.124,1.465,.141,dark,0,timber)
 k.soft(0,1.162,0,.973,.487,.127,oak,0,timber)
 k.soft(0,1.162,.078,.872,.38,.032,paper)
 k.beam([-.58,1.409,0],[0,1.606,0],.075,dark)
 k.beam([0,1.606,0],[.58,1.409,0],.075,dark)
 mark(k,symbol,dir*-.198,1.177,.106,.289,.303,ink)
 k.box(dir*.167,1.159,.111,.332,.047,.033,ink)
 for(const i of sides)k.box(dir*.26,1.164+i*.054,.119,.165,.048,.029,ink,[0,0,-.638*i*dir])
 land.block(x,z,.084);land.shade(x,z,.49,.41,.47)
}
export function umbrella(world,x,z,yaw=0,s=1,col='d92516'){
 const {kit,land}=world
 const b=kit.root.at(x,land.y(x,z),z,yaw,s)
 b.cyl(0,1.145,0,.045,2.324,.045,dark)
 b.cyl(0,.11,0,.181,.235,.181,'64645a',0,stone)
 const k=b.at(0,2.287,0,[.064,0,-.048]).frame(0,.29,0,2.79,.725,2.79)
 k.shelter(2.312,2.312,.361)
 if(!kit.shapes.has('wagasa')){
  kit.register('wagasa',surface(64,8,(u,v,i)=>{
    const a=u*TAU,y=.481-.139*v-.346*v*v
    return [1.301*v*cos(a),y,1.301*v*sin(a),i%2===0?.947:1.061]
  }))
 }
 k.put('wagasa',0,0,0,1,1,1,col,0,{layer:'double',kind:9})
 for(let i=0;i<32;i++){
   const a=i*TAU/32
   k.beam([0,.447,0],[cos(a)*1.304,-.006,sin(a)*1.304],.012,i%4===0?dark:honey,rib,'stick')
 }
 for(const [radius,y] of [[1.121,.103],[1.004,.17],[.313,.429]]){
  k.put('ring',0,y,0,radius*1.071,radius*1.071,.269,radius>1?'ffe6b3':dark,[PI/2,0,0])
 }
 k.cyl(0,.518,0,.069,.177,.069,ink)
 k.pea(0,.608,0,.081,.07,.081,gold)
 land.block(x,z,.173);land.shade(x,z,.51,.53,.492);land.reserve(x,z,1.73)
}
export function bench(world,x,z,yaw=0,s=1,col='bd3022',tea=false){
 const {kit,land}=world
 const y=land.y(x,z),b=kit.root.at(x,y,z,yaw,s)
 for(const i of sides)b.box(.818*i,.221,0,.146,.455,.686,dark)
 b.soft(0,.454,0,2.252,.131,.911,cedar,0,timber)
 b.soft(0,.541,0,2.21,.089,.918,col,0,{kind:9})
 for(const i of sides)b.soft(1.063*i,.339,0,.094,.389,.913,col)
 if(tea){
   const t=b.at(-.508,.611,0)
   t.cyl(0,0,0,.307,.049,.307,dark)
   t.put('pot',-.134,.11,.017,.088,.177,.088,jade)
   t.cyl(-.134,.194,.017,.075,.009,.075,'b4b835')
   t.pea(.114,.05,0,.147,.034,.163,paper)
   for(let i=0;i<3;i++)t.pea(.107,.117,.09*(i-1),.065,.069,.066,['e89a9c','fff6cd','87b341'][i])
   t.beam([.116,.116,-.176],[.116,.116,.211],.008,oak)
 }
 land.block(x,z,2.23*s,.863*s,yaw);land.shade(x,z,1.709*s,.846*s,.586,yaw,true)
 land.reserve(x,z,2.29*s,.968*s,yaw)
 chime(world,b.at(.352,.32,.624),tea?'tea':'bench',1.732,{seat:b.point(.332,.584,0),yaw})
}
function shoji(b,w,h,frame,split=4,glass='ecba72'){
 b.box(0,0,0,w,h,.089,frame)
 b.box(0,0,.048,w-.105,h-.12,.03,glass,0,lamp)
 for(let i=1;i<split;i++)b.box(w*(i/split-.5),0,.084,i===split/2?.054:.026,h,.047,frame,0,rib)
 for(const i of sides)b.box(0,h*.17*i,.082,w-.066,.028,.044,frame,0,rib)
 b.box(0,-h*.5,.036,w+.039,.069,.173,frame)
}
function facade(b,w,d,h,col,frame,level,r,wood){
 const y0=h*.5
 b.box(0,y0,0,w,h,d,wood?frame:col)
 const glass=r.pick(['ffcb83','ffcf94','ebc998','e6c697','ffdeaa'])
 for(let j=0;j<4;j++){
  const span=(j%2?d:w),half=(j%2?w:d)*.5
  const f=b.at(0,0,0,j*PI/2).at(0,0,half)
  const n=level>0?3:max(2,floor(span/1.27))
  for(let i=0;i<=n;i++)f.box((i/n-.5)*span,y0,0,.101,h+.044,.116,frame,0,timber)
  f.box(0,h-.114,0,span+.089,.132,.11,frame,0,timber)
  f.box(0,.112,0,span+.12,.231,.105,frame,0,timber)
  if(level===0){
    f.box(0,.351,.031,span,.44,.127,frame,0,timber)
    for(let i=0;i<span/.211;i++)f.box(i*.211-span*.5+.045,.358,.11,.043,.452,.049,oak,0,rib)
  }
  if(j===0&&level===0)continue
  const count=span>3.16?2:1
  for(let i=0;i<count;i++){
    const x=span*((i+.5)/count-.5)
    shoji(f.at(x,y0+.061,.081),span/count*.734,h*(level?.618:.47),frame,4,glass)
  }
 }
}
function thatch(b,w,d,h,frame){
 const front=b.at(0,.016,0,PI/2)
 // A steeply pitched, tied thatch roof with a small gable under the ridge.
 roof(front,d,w,h,'a97c3f',{hip:.217,trim:'966039',border:'6a3926',plaster:'e5bc78',thick:.256,lift:.047,ribs:false})
 front.soft(0,h+.121,0,d*.847,.289,.468,'734127')
 for(let i=-3;i<=3;i++){
  front.box(i*d*.103,h+.156,0,.08,.269,.535,'ad8852')
 }
 for(const i of sides){
   const k=b.at(0,0,0,i>0?0:PI)
   shoji(k.at(0,h*.366,d*.5-.045),w*.312,h*.386,frame,4)
   for(const j of sides)k.beam([.271*w*j,h*.119,d*.5],[0,h*.77,d*.5-.467],.057,frame)
 }
}
function sweets(world,b,style){
 const col=style===0?lace[0]:lace[1]
 const k=b.at(.697,.281,.753)
 k.soft(0,.344,0,1.348,.652,.522,cedar)
 k.soft(0,.671,0,1.472,.108,.621,honey)
 for(const s of sides)k.box(s*.59,.337,.29,.058,.616,.066,dark)
 if(style===1){
   for(const i of sides){
     k.put('pot',.281*i,.887,0,.177,.261,.172,jade)
     k.cyl(.281*i,1.046,0,.061,.137,.061,jade)
     k.cyl(.281*i,1.118,0,.078,.058,.078,oak)
   }
 }else {
  for(let j=-1;j<=1;j++){
    const f=k.at(j*.405,.771,0)
    f.soft(0,0,0,.362,.068,.481,ink)
    for(let i=0;i<3;i++)for(let l=0;l<2;l++)f.pea((l-.5)*.151,.085,(i-1)*.123,.081,.078,.078,col[(j+1)%3])
  }
 }
}
const lace=[['f99da5','fff6cf','8aad38'],['f59122','e84613','fed144']]
export function house(world,x,z,yaw,w,d,options={}){
 const {land,kit}=world
 const r=random(floor((x+31)*312+(z+17)*371))
 const {sign,upper=false,straw=false,color=r.pick(roofPigments),facadeColor=r.pick(wallPigments),tint=r.pick(signPaint),scale=1,store=false,eave=false,wood=false}=options
 const frame=r.pick(framePigments),y=options.y??land.y(x,z)
 const root=kit.root.at(x,y,z,yaw,scale)
 const g=options.action?root:root.frame(0,.125,0,w+.157,2.323,d+.195)
 const h=r(2.031,2.229),level=upper?1.43:0
 const b=g.frame(0,(h+level)*.5+(straw?1.925:1.524),.173,w+.948,h+level+(straw?3.718:2.653),d+1.044)
 g.soft(0,-.056,0,w+.123,.504,d+.139,'6a6161',0,stone)
 if(options.y!==undefined){
   for(const i of [-1,0,1])for(const j of sides){
    g.cyl(i*(w*.5-.112),-1.649,j*(d*.5-.157),.12,3.424,.12,dark)
    g.box(i*(w*.5-.112),-.319,j*(d*.5-.157),.235,.146,.315,honey)
    g.beam([i*(w*.5-.112),-1.38,j*(d*.5-.157)],[i*(w*.5-.112)-.77,-.116,j*(d*.5-.157)],.072,cedar)
   }
 }else g.box(0,-.787,0,w-.128,1.494,d-.124,'666265',0,stone)
 g.box(0,.329,0,w+.29,.194,d+.326,dark,0,timber)
 facade(b.at(0,.413,0),w,d,h,facadeColor,frame,0,r,wood)
 let topY=.413+h
 if(upper){
   facade(b.at(0,topY,0),w-.14,d-.216,level,facadeColor,frame,1,r,wood)
   b.box(0,topY+.01,0,w+.42,.173,d+.35,dark)
   if(r()<.71){
    const deck=b.at(0,topY,.5*d+.288)
    deck.box(0,.102,0,w+.021,.112,.864,oak)
    railFence(deck.at(0,.154,.399),w,.609,frame,.273,ink,.054)
   }
   topY+=level
 }
 const eaves=b
 if(straw)thatch(eaves.at(0,topY+.114,0),w+1.164,d+1.143,2.303,frame)
 else roof(eaves.at(0,topY+.179,0),w+1.151,d+.978,r(.962,1.329),color,{hip:eave?.051:r.pick([.073,.37,.65,.866]),lift:r(.096,.203),border:frame,plaster:facadeColor,trim:'2b3642'})
 if(sign||upper){
   roof(b.at(0,h+.386,d/2+.41),w+.144,1.492,.338,color,{lift:.053,hip:.198,trim:navy,border:frame,thick:.087,ribs:false})
 }
 const f=b.at(0,0,d/2),entry=sign?-.41:0
 for(let i=0;i<4;i++)f.box(0,.218,.098+i*.185,w+.062,.129,.178,i%2===0?oak:cedar,0,timber)
 for(const i of sides){
   f.box(i*(w*.5-.15),1.361,.683,.111,2.203,.127,frame,0,timber)
   f.box(i*(w*.5-.15),.294,.683,.154,.411,.168,'746b61',0,stone)
   const windowW=(w-1.24)*.5+i*(-entry)
   if(windowW>.68)shoji(f.at(entry+i*(.616+windowW*.512),1.442,.123),windowW-.236,1.032,frame,5)
 }
 const door=f.at(entry,1.249,.181)
 door.box(0,0,0,1.256,1.937,.118,dark)
 for(const i of sides){
   const a=door.at(i*.285,0,.068)
   a.box(0,0,0,.571,1.828,.049,frame)
   shoji(a.at(0,.146,.019),.512,1.349,dark,3,'ffcb78')
   a.box(i*.204,0,.126,.033,.223,.034,gold)
 }
 if(sign){
   const signA=sign.split('')
   const noren=f.at(entry,1.893,.714)
   noren.beam([-.936,.471,0],[.936,.471,0],.031,honey)
   for(let i=0;i<3;i++){
    const curtain=noren.at((i-1)*.543,.042,0,[.046,0,.016*sin(i*3.461)])
    curtain.box(0,0,0,.532,.791,.033,tint,0,{kind:21,wind:.017})
    curtain.box(0,-.314,.027,.53,.024,.019,paper,0,{kind:21,wind:.018})
    const icon=i===1?signA[0]:signA.length>1?signA[min(i,signA.length-1)]:'wave'
    mark(curtain,signA.length>1?(i===1?'sakura':icon):icon,0,.03,.036,.327,.364,paper)
   }
   const signboard=f.at(w*.5-.215,1.673,.858)
   signboard.soft(0,0,0,.536,1.29,.126,dark)
   signboard.soft(0,0,.068,.449,1.187,.037,honey)
   for(let i=0;i<signA.length;i++)mark(signboard,signA[i],0,(.5-(i+.5)/signA.length)*1.026,.092,.346,.361,ink)
   lantern(world,f,-w*.5+.131,1.828,.897,.966,r.pick(['ff5724','ff762c','ffab46']),signA[0])
   glow(world,f,0,1.19,.571,2.51,'ffb75b',.75)
   if(store)sweets(world,f,r()<.4?1:0)
   const front=f.point(entry,0,1.277)
   if(options.action)chime(world,kit.root.at(front.x,y,front.z),options.action,2.021)
 }else if(r()<.61)lantern(world,f,-w*.5+.36,1.896,.57,.818,'ff722e','福')
 planter(f,-w*.5+.262,.274,.58,.771,r)
 if(r()<.779)planter(f,w*.5-.266,.274,.63,.688,r)
 if(r()<.54&&!straw){
   const pipe=eaves.at(-.296*w,topY+1.034,-.211*d)
   pipe.cyl(0,0,0,.132,1.113,.132,ink)
   pipe.cyl(0,.51,0,.178,.115,.178,navy)
   const p=pipe.point(0,.609,0)
   world.mist.push({x:p.x,y:p.y,z:p.z,w:.146,h:2.261,n:5,steam:false,anchor:pipe.opts.anchor[3]})
 }
 if(!furnish(world,g,w,d,entry,yaw,scale,options.action)){
   land.block(x,z,w*scale,(d+.51)*scale,yaw)
   const porch=f.point(0,0,.411)
   land.block(porch.x,porch.z,(w-.132)*scale,.761*scale,yaw)
 }
 land.reserve(x,z,(w+.882)*scale,(d+1.732)*scale,yaw)
 land.shade(x,z,w*.91*scale,d*.968*scale,.821,yaw,true)
 return b
}


function mill(world){
 const {kit,land}=world
 const x=-23.483,z=.139
 house(world,x,z,.017,4.457,3.108,{upper:true,sign:'米',color:'445664',tint:'325d73'})
 const wheel=kit.root.joint(-25.954,1.364,2.508)
 wheel.beam([-1.1,0,0],[1.024,0,0],.109,dark)
 for(const s of sides){
   wheel.put('ring',.324*s,0,0,1.385,1.385,1.16,cedar,[0,PI/2,0])
   wheel.cyl(s*.3,0,0,.218,.282,.218,ink,[0,0,PI/2])
   for(let i=0;i<10;i++){
    const a=i*TAU/10
    wheel.beam([.314*s,0,0],[.314*s,sin(a)*1.268,cos(a)*1.268],.059,oak)
   }
   const b=kit.root.at(-25.954+s*.743,0,2.508)
   b.box(0,.827,0,.187,1.876,.231,dark)
 }
 for(let i=0;i<22;i++){
  const k=wheel.at(0,0,0,[i*TAU/22,0,0])
  k.box(0,1.238,0,.882,.141,.308,i%2===0?honey:oak,0,timber)
 }
 world.updates.push(dt=>{world.millRush=max(0,(world.millRush||0)-dt);wheel.node.rotation.x+=dt*(.463+world.millRush*.259)})
 land.block(-25.954,2.508,1.716,2.741);land.reserve(-25.954,2.508,2.15,3.231)
 world.ripples.push({x:-25.95,z:3.14,radius:1.173,offset:1})
 chime(world,kit.root.at(-26.86,1.317,1.26),'mill',2.121)
}
function hanging(world,from,to,sag,count){
 const b=world.kit.root.frame((from[0]+to[0])*.5,(from[1]+to[1])*.5-.475,(from[2]+to[2])*.5,Math.abs(from[0]-to[0])+.43,1.18,Math.abs(from[2]-to[2])+.347)
 const span=rope(b,from,to,sag,.019,ink,28)
 for(let j=1;j<=count;j++){
   const [x,y,z]=span(j/(count+1))
   lantern(world,b,x,y-.247,z,.655,j%2?'ff592c':'ffca76',j%2?'祭':'sakura')
 }
}
function shrine(world,x,z,yaw=0,s=1,type='shrine'){
 const {kit,land}=world
 const y=land.y(x,z)
 const b=kit.root.at(x,y,z,yaw,s).frame(0,2.426,0,5.628,5.122,4.544)
 masonry(b,4.213,3.253,.524,'777575',32,.161)
 b.box(0,.588,0,4.424,.161,3.476,dark)
 for(let i=-1;i<=1;i++){
  const side=b.at(0,.711,0,i*PI/2)
  side.box(0,1.08,i?.0:-.682,3.49,2.231,.188,vermilion)
 }
 b.box(0,1.661,0,3.649,2.138,1.979,red)
 for(const i of sides){
   b.box(1.619*i,1.766,1.197,.213,2.251,.222,vermilion)
   b.cyl(1.619*i,.736,1.197,.192,.181,.192,ink)
   b.box(.546*i,1.562,1.082,1.042,1.84,.112,dark)
   b.box(.544*i,1.731,1.168,.822,1.34,.074,'d56335',0,lamp)
   for(let j=0;j<6;j++)b.box((.168+j*.143)*i,1.706,1.214,.051,1.35,.066,red)
   b.put('ring',.211*i,1.394,1.274,.087,.084,.089,gold,0,brass)
   b.box(1.864*i,2.729,0,.247,.222,3.28,vermilion)
   lantern(world,b,1.569*i,2.164,1.539,.919,'ffe291','神')
 }
 b.box(0,2.636,1.31,4.438,.269,.285,vermilion)
 b.box(0,2.81,1.46,4.776,.104,.213,gold,0,brass)
 roof(b.at(0,2.992,0),5.362,4.396,1.713,'315961',{hip:.317,lift:.338,trim:ink,border:vermilion,crest:gold})
 roof(b.at(0,2.821,1.364),2.696,1.617,.741,'395365',{hip:.035,lift:.234,border:vermilion,crest:gold})
 sacred(b,1.404,2.676,1.404,.689)
 b.ball(0,2.25,1.799,.178,.18,.179,gold,0,brass)
 b.cyl(0,1.521,1.818,.051,1.196,.051,'e8c697')
 b.put('cone',0,.872,1.818,.13,.332,.131,red)
 b.soft(0,.718,2.066,1.439,.659,.684,cedar)
 for(let i=-4;i<=4;i++)b.box(0,1.06,2.066+i*.072,1.445,.057,.042,honey)
 mark(b,'sun',0,.764,2.427,.362,.362,gold)
 for(let i=0;i<3;i++)b.box(0,.439-i*.158,1.872+i*.239,2.441,.164,.26,'9c927e',0,stone)
 for(const i of sides){
   const k=b.at(1.995*i,0,2.081,-i*.422).frame(0,1.037,0,1.24,2.23,1.37)
   k.soft(0,.316,0,.899,.637,.843,'696768',0,stone)
   k.soft(0,.648,0,.964,.166,.926,'978d7b',0,stone)
   fox(k.at(0,.781,0,0,1.18),true)
 }
 glow(world,b,0,1.691,1.858,3.371,'ffa546',1.092)
 land.block(x,z,4.295*s,3.411*s,yaw);land.reserve(x,z,6.27*s,5.791*s,yaw)
 const front=b.point(0,0,2.038);land.block(front.x,front.z,4.621*s,.91*s,yaw)
 const p=b.point(0,0,2.843)
 chime(world,kit.root.at(p.x,y,p.z),type,2.26,{yaw})
 land.shade(x,z,3.8*s,3.187*s,.713,yaw,true)
}
function bath(world){
 const r=random(13432)
 const {land,kit}=world,x=-28.33,z=-7.544,y=3.947
 const b=kit.root.at(x,y,z)
 b.put('round',0,-.24,0,2.37,.373,1.817,'658a86',0,stone)
 rockPool(world,x,y,z,2.272,1.864)
 for(let i=0;i<26;i++){
  const a=TAU*i/26
  const h=sin(a)>.66?.237:r(.321,.714)
  boulder(world,x+2.317*cos(a),y-.085,z+1.841*sin(a),r(.353,.751),h,.486,r,r.pick(['787778','706560','a49883','646562']),i%3===0)
 }
 for(let i=0;i<3;i++)world.ripples.push({x:x+r(-1.38,1.38),y:y+.025,z:z+r(-.87,.87),radius:.546,offset:r(3)})
 for(let i=0;i<6;i++){
  const a=i*2.365
  b.pea(1.546*cos(a),.027,.996*sin(a),.109,.093,.108,'ffc93e')
 }
 world.mist.push({x,y,z,w:4.165,h:2.69,n:18,steam:true})
 const screen=b.frame(0,.961,-2.351,5.972,2.523,.37)
 for(let i=0;i<21;i++){
  const k=screen.at((i-10)*.271,0,-2.286-.22*sin(i*.147))
  k.cyl(0,.872,0,.118,2.604,.118,i%2?'98873e':'b6a252')
  k.cyl(0,2.146,0,.106,.067,.108,'6e5e38')
  k.cyl(0,.673,0,.128,.083,.128,dark)
 }
 screen.box(0,.643,-2.326,5.849,.119,.186,dark)
 screen.box(0,1.797,-2.361,5.849,.113,.186,dark)
 const pipe=b.at(-1.852,0,-.678)
 pipe.cyl(0,.429,0,.105,1.236,.105,'9b862c')
 pipe.beam([-.138,.858,0],[.634,.693,.28],.106,'bbaf4b')
 pipe.cyl(.622,.389,.28,.041,.698,.041,'91d4df',0,{kind:19})
 land.reserve(x,z,5.786,5.116);land.block(x,z,4.972,3.842)
 for(const i of sides)toro(world,x+i*2.618,z+.866,.673)
 signpost(world,-26.31,-5.763,-.43,'hotspring',-1)
 chime(world,kit.root.at(-28.58,3.757,-5.12),'bath',2.241,{seat:vec(x,y-.64,z),yaw:.452})
}
function bellTower(world,x,z){
 const {kit,land}=world,y=land.y(x,z)
 const b=kit.root.at(x,y,z).frame(0,2.155,0,4.328,4.544,4.082)
 b.soft(0,.093,0,3.233,.29,2.891,'796d63',0,stone)
 b.soft(0,.31,0,3.337,.16,2.944,cedar)
 for(const i of sides)for(const j of sides){
   b.cyl(i*1.196,1.602,.966*j,.124,2.58,.124,red)
   b.cyl(i*1.196,.504,.966*j,.158,.298,.158,navy)
   b.box(i*1.186,2.64,.966*j,.424,.212,.433,vermilion)
 }
 b.box(0,2.763,0,2.963,.297,.357,dark)
 roof(b.at(0,2.987,0),4.126,3.95,1.207,'37545b',{hip:.84,trim:navy,border:vermilion,lift:.322,crest:gold})
 b.put('trunk',0,1.603,0,.661,1.204,.649,'4d6454',0,{kind:20})
 b.ball(0,2.163,0,.451,.294,.451,'586857')
 b.cyl(0,2.44,0,.091,.432,.091,gold,0,brass)
 for(let j=0;j<4;j++){
   const radius=.688-j*.0711
   b.cyl(0,1.038+j*.382,0,radius,.061,radius,j===0?gold:'405347',0,brass)
 }
 mark(b,'sun',0,1.593,.618,.431,.393,gold)
 const log=b.joint(0,2.578,.94)
 log.beam([-.986,-1.341,0],[.986,-1.341,0],.132,oak)
 for(const j of sides)log.beam([j*.654,0,0],[j*.654,-1.393,0],.027,honey)
 land.block(x,z,3.25,2.89);land.reserve(x,z,4.664,4.466)
 land.shade(x,z,2.58,2.383,.646,0,true)
 chime(world,b.at(0,0,1.712),'bell',2.543,{mallet:log.node})
}
export function village(world){
 house(world,-8.084,18.612,1.871,4.59,3.118,{sign:'茶',tint:'25685d',eave:true,store:true,action:'teaShop',color:'3e4c61'})
 umbrella(world,-5.884,16.464,-.432,.925)
 bench(world,-4.59,16.822,1.206,.871,'ba291a',true)
 house(world,16.294,8.53,1.517,3.88,2.624,{sign:'宿',upper:true,tint:'315989',action:'inn',color:'4a4b60'})
 house(world,16.03,2.654,1.618,3.606,2.468,{sign:'菓子',color:'354f55',store:true,tint:'ce5954',action:'sweets'})
 house(world,16.204,-1.926,1.662,3.987,2.776,{sign:'蕎麦',tint:'284465',upper:true,store:true,color:'33485e',action:'noodle'})
 house(world,22.531,8.026,-1.593,3.348,2.291,{sign:'魚',color:'6d4039',tint:'286889'})
 house(world,22.652,2.851,-1.497,3.261,3.013,{sign:'酒',upper:true,store:true,color:'424758'})
 house(world,22.471,-2.743,-1.66,4.329,2.83,{sign:'花',color:'346458',tint:'984056',store:true,action:'flowers'})
 house(world,24.9,-5.484,-1.93,2.973,2.874,{eave:true,color:'5a4e56'})
 house(world,26.833,6.288,.026,2.66,2.462,{straw:true,scale:.839})
 house(world,28.1,1.998,-.256,3.359,2.737,{sign:'氷',tint:'347685',action:'ice'})
 house(world,25.51,-10.758,.073,3.624,2.575,{upper:true,sign:'湯',tint:'95342b'})
 house(world,3.051,-10.958,-.181,3.919,2.371,{eave:true,sign:'湖',wood:true,y:1.355,color:'415969',scale:.886})
 house(world,8.376,-6.93,-.664,3.639,2.775,{sign:'川',tint:'1d5172',upper:true,y:1.334,scale:.877})
 house(world,-10.06,23.472,-.179,4.684,3.48,{upper:true,color:'385457',sign:'寿',store:true})
 house(world,-15.61,20.426,.752,3.173,2.723,{straw:true})
 house(world,-22.336,10.012,-2.892,3.664,2.945,{straw:true,wood:true})
 house(world,-33.137,13.632,1.963,3.345,2.61,{color:'516964'})
 house(world,-32.814,7.947,1.389,3.091,2.786,{straw:true,scale:.836})
 house(world,-33.637,-.497,1.58,3.359,2.342,{eave:true,sign:'梅'})
 house(world,-23.325,-5.782,-1.51,3.663,2.788,{sign:'温泉',upper:true,tint:'284365'})
 mill(world)
 hanging(world,[17.991,4.223,6.312],[21.096,4.377,6.301],.294,4)
 hanging(world,[17.822,4.167,-.281],[21.348,4.266,-.651],.341,5)
 hanging(world,[17.649,4.128,-3.468],[20.903,4.211,-4.506],.248,5)
 hanging(world,[17.932,4.196,10.38],[21.13,4.193,9.814],.513,4)
 hanging(world,[-8.19,4.126,25.449],[-2.877,3.938,26.764],.407,5)
 signpost(world,2.029,16.101,-.655,'城')
 signpost(world,-2.137,22.945,2.473,'駅')
 signpost(world,-18.156,7.23,-.594,'湯',-1)
 signpost(world,17.8,13.735,-1.06,'鈴')
 signpost(world,27.18,-7.373,-.656,'神社')
 signpost(world,22.897,6.313,-1.178,'駅')
 signpost(world,-21.52,-4.09,.164,'峠')
 bath(world)
 shrine(world,27.94,-20.95,.311,.931)
 shrine(world,-16.332,34.874,2.423,.821,'grove')
 for(let j=0;j<6;j++){
  const z=-9.872-j*1.31,x=29.19
  torii(world,x,world.land.y(x,z)+.03,z,.613,0,{rope:j===0||j===5})
 }
 torii(world,-25.045,world.land.y(-25,-18.528),-18.528,.746,-.141)
 torii(world,-13.67,world.land.y(-13.67,31.201),31.201,.645,2.63)
 bellTower(world,26.252,10.61)
 bench(world,22.289,18.958,1.438,.766)
 bench(world,12.086,7.722,-1.182,.66)
 umbrella(world,13.057,7.97,.168,.71,'c33922')
}
