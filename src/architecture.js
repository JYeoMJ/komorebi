import {PI,abs,mix,norm,max,min,floor,ceil,random,vec} from './math.js'
import {surface,geometry,MAT} from './kit.js'
import {toro,lantern,mark,chime,ink,cedar,dark,honey,paper,vermilion,red,gold,navy,slate,white,timber,brass,tile,stone,lamp,sides} from './ornaments.js'

// Curved roof profiles are shared by teahouses, castle keeps and torii approach shrines.
// The ridge can retract into a full hip, stop short, or leave a plastered gable.
export function roof(b,w,d,h,col=slate,{hip=.56,lift=.24,trim=ink,border=dark,crest=null,plaster=paper,thick=.136,ribs=true,cap=true}={}){
 b.shelter(w,d,h)
 const hw=w*.5,hd=d*.5,reduce=min(hw*.98,hd*hip)
 const ridge=hw-reduce
 const k=b.style({layer:'double'})
 const key='roof'+[w,d,h,hip,lift].join('_')
 const at=(u,v,sgn)=>[u*mix(hw,ridge,v),h*(.64*v+.36*v*v)+lift*Math.pow(abs(u),3.32)*(1-.7*v),sgn*hd*(1-v)]
 const edge=(u,v,sgn)=>[sgn*mix(hw,ridge,v),h*(.64*v+.36*v*v)+lift*mix(Math.pow(abs(u),3.32),.3,v),u*hd*(1-v)]
 if(!b.kit.shapes.has(key)){
  b.kit.register(key,surface(22,7,(u,v)=>[...at(u*2-1,v,1),1,(u-.5)*w/.192,v*(hd+.28)*1.55]))
  b.kit.register(key+'r',surface(18,7,(u,v)=>[...edge(2*u-1,v,1),1,(u-.5)*d/.192,v*(reduce+.32)*1.55],true))
 }
 for(const s of sides){
  const k2=k.at(0,0,0,s===1?0:PI)
  k2.put(key,0,0,0,1,1,1,col,0,tile)
  k2.put(key+'r',0,0,0,1,1,1,hip>.15?col:plaster,0,hip>.15?tile:{})
  // fascia and drip lip
  for(let j=0;j<2;j++){
   const pos=j===0?at:edge
   const side=k2.at(0,0,0,j?PI/2:0)
   const span=j?hd:hw
   for(let i=0;i<10;i++){
    const a=i*.2-1,c=a+.2,x=(a+c)*span*.5
    const y=pos(a,0,1)[1],y2=pos(c,0,1)[1],r=[0,0,Math.atan2(y2-y,.2*span)]
    const length=norm(.2*span,y2-y)+.013
    const z=j?hw:hd
    side.box(x,(y+y2)*.5-thick*.32,z,length,thick*1.09,.155,trim,r,{kind:9,layer:'solid'})
    side.box(x,(y+y2)*.5-thick*1.142,z-.073,length,.53*thick,.204,border,r,{kind:7,layer:'solid'})
   }
  }
  for(let j=-1;j<=1;j+=2){
    for(let i=0;i<5;i++){
     const a=at(j,i*.2,1),c=at(j,i*.2+.2,1)
     k2.beam(a,c,thick*.617,trim,{kind:9,layer:'solid'})
    }
    k2.put('pea',j*hw,lift+.011,hd+.014,thick*.73,thick*.73,thick*.73,crest||trim,0,crest?brass:{})
  }
  if(ribs){
   const n=max(3,floor(w/.26))
   const layer={kind:MAT.snow,layer:'detail',limit:38}
   for(let i=1;i<n;i++){
     const u=i*2/n-1
     const a=at(u,0,1),c=at(u,.49,1),top=at(u,1,1)
     if(i%2===0){
      k2.beam(a,c,.029,trim,layer,'stick')
      k2.beam(c,top,.027,trim,layer,'stick')
     }
     k2.beam([a[0],a[1]-.009,a[2]+.088],[a[0],a[1]+.012,a[2]-.12],.062,col,layer)
   }
  }
 }
 if(cap){
  b.soft(0,h+.052,0,ridge*2+.298,.171,.248,trim,0,{kind:9})
  for(const i of sides){
    b.soft((ridge+.114)*i,h+.136+lift*.14,0,.19,.312,.289,trim,[0,0,i*.227],{kind:9})
    if(crest)b.put('pea',(ridge+.18)*i,h+.291+lift*.14,0,.085,.115,.093,crest,0,brass)
  }
 }
}
export function railFence(b,length,height,col=vermilion,interval=.92,cap=ink,post=.104){
 const count=ceil(length/interval)
 for(let i=0;i<=count;i++){
   const x=(i/count-.5)*length
   b.box(x,height*.5,0,post,height+.06,post,col,0,timber)
   b.soft(x,height+.04,0,post*1.34,.081,post*1.31,cap)
 }
 b.box(0,height*.83,0,length+.18,.092,.109,col)
 b.box(0,height*.23,0,length+.08,.071,.087,col)
}
export function masonry(b,w,d,h,col='888781',seed=5,batter=.42){
 const r=random(seed),n=ceil(h/.37)
 const colors=['928983','706c68','777777','a39580','6d6a66','969386','757675']
 b.box(0,h*.455,0,w-batter*2.04,h*.96,d-batter*2.04,col)
 for(let i=0;i<n;i++){
  const m=i/n,jh=h/n
  const inset=batter*m
  for(let j=0;j<4;j++){
   const side=b.at(0,0,0,j*PI/2)
   const width=(j%2?d:w)-inset*2,depth=(j%2?w:d)-inset*2
   let x=-width*.5
   while(x<width*.5-.01){
    let l=min(r(.49,1.056),width*.5-x)
    if(width*.5-x-l<.32)l=width*.5-x
    side.soft(x+l*.5,i*jh+jh*.5,depth/2-.06+r(-.034,.024),l-.009,jh-.008,.33,r.pick(colors),r(-.041,.041),stone)
    x+=l
   }
  }
 }
}
function castleWall(b,w,d,h,index){
 b.box(0,h*.47,0,w,h*1.04,d,'fff8e8')
 for(const i of sides){
   const side=b.at(0,0,0,i>0?0:PI)
   for(let j=0;j<2;j++){
    const f=side.at(0,0,0,j*PI/2)
    const width=j?d:w,depth=(j?w:d)*.5
    f.box(0,.11,depth,width+.06,.201,.079,navy)
    f.box(0,h-.045,depth,width+.21,.094,.148,ink)
    const n=max(2,floor(width/.92))
    for(let k=0;k<n;k++){
     const x=((k+.5)/n-.5)*width
     const tall=index===3
     if(k%3===2&&!tall){
       f.box(x,h*.51,depth+.018,.146,.201,.04,ink,0,{kind:MAT.window})
     }else{
       f.box(x,h*.527,depth+.022,.457,h*.498,.071,ink,0,{kind:MAT.window})
       for(const ii of sides)f.box(x+.096*ii,h*.518,depth+.063,.049,h*.471,.042,white)
       f.box(x,h*.24,depth+.064,.569,.056,.113,slate)
     }
    }
    for(const s of sides)f.box(s*(width/2-.082),h*.5,depth+.011,.147,h,.05,'e1dac8')
   }
 }
}
function gable(b,w,h,depth,baseY,color){
 for(let j=0;j<2;j++){
  const m=b.at(0,baseY,0,j?PI:0)
  const k=m.at(0,0,depth+.08)
  const key='gable'
  if(!m.kit.shapes.has(key))m.kit.register(key,geometry([-.5,0,0,.5,0,0,0,1,0],[0,1,2]))
  k.put(key,0,0,-.02,w,h,1,white,0,{layer:'double'})
  for(const s of sides){
   k.beam([w*.5*s,0,0],[0,h,0],.075,ink)
   k.beam([w*.415*s,.015,.027],[0,h*.838,.027],.038,honey)
   k.beam([w*.5*s,0,-.054],[0,h,-.054],.138,color,{kind:9},'box',.89)
  }
  k.box(0,.049,.018,w,.101,.095,ink)
  mark(k,'sun',0,h*.375,.083,.417,.417,gold)
  k.cyl(0,h*.988,0,.109,.26,.11,color)
 }
}
function shachi(b,x,y){
  for(const i of sides){
   const f=b.at(i*x,y,0,[0,0,i*.31])
   f.pea(0,0,0,.154,.13,.095,gold,0,brass)
   f.put('trunk',0,.155,0,.113,.263,.092,gold,0,brass)
   f.put('pea',-.077*i,.338,0,.071,.18,.072,gold,[0,0,i*.59],brass)
   f.put('pea',.202*i,-.033,0,.127,.075,.087,gold,0,brass)
  }
}
function keep(b,floors=4,scale=1){
 b=b.at(0,0,0,0,scale)
 const roofColor='384e65'
 let y=0
 for(let i=0;i<floors;i++){
  const w=6.59-i*1.214,d=5.28-i*.906,h=1.32-i*.093
  const top=i===floors-1
  if(top){
   b.soft(0,y,0,w+.84,.154,d+.84,dark)
   for(let j=0;j<4;j++)railFence(b.at(0,y,0,j*PI/2).at(0,0,(j%2?w:d)*.5+.324),(j%2?d:w)+.78,.434,vermilion,.42,gold,.061)
  }
  castleWall(b.at(0,y,0),w,d,h,top?3:i)
  const ry=y+h+.121,rh=top?1.154:1.314
  roof(b.at(0,ry,0),w+1.78,d+1.52,rh,roofColor,{hip:top?.225:.67,lift:top?.344:.278,trim:'26354e',border:'f9e9cb',plaster:white,crest:gold})
  if(!top&&i!==1)gable(b,w*.58,1.261,d*.5+.54,ry+.084,roofColor)
  if(!top&&i===1)gable(b.at(0,0,0,PI/2),d*.76,1.11,w*.5+.44,ry+.143,roofColor)
  if(top)shachi(b,(w+1.78)*.5-(d+1.52)*.1125+.189,ry+rh+.337)
  y=ry+rh*.676
 }
}
export function addCastle(world){
 const {kit,land}=world
 const cx=13.6,cz=-20.1,y=6.8
 const a=kit.root.at(cx,y,cz,-.087)
 const b=a.frame(0,5.365,0,8.591,11.945,7.207)
 masonry(b,8.34,6.72,1.53,'766f64',17,.54)
 keep(b.at(0,1.51,0))
 const entry=b.at(.533,.751,3.575)
 entry.box(0,.123,0,2.57,1.924,.276,ink)
 for(let i=-6;i<=6;i++)entry.box(i*.162,.055,.163,.145,1.639,.099,dark,0,timber)
 for(const s of sides){
  entry.cyl(1.123*s,.109,.163,.134,1.89,.134,vermilion)
  entry.box(0,s*.442,.228,2.138,.107,.068,ink)
  entry.put('ring',.216*s,.054,.312,.125,.125,.125,gold,0,brass)
 }
 roof(entry.at(0,1.288,0),3.31,1.654,.633,navy,{hip:.12,lift:.13,crest:gold})
 land.block(cx,cz,8.43,6.8,-.087);land.reserve(cx,cz,13.48,10.3)
 land.shade(cx,cz,5.97,5,.71,0,true)
 for(const [x,z,sy] of [[8.01,-17.91,.488],[19.67,-19.25,.42],[8.56,-22.27,.353]]){
   const base=land.y(x,z)-.11
   const t=kit.root.at(x,base,z).frame(0,2.486,0,4.283,5.492,4.105)
   masonry(t,3.91,3.64,1.29,'6c6961',204,.37)
   keep(t.at(0,1.26,0),2,sy)
   land.block(x,z,3.91,3.55);land.reserve(x,z,4.2);land.shade(x,z,2.8,2.6,.56,0,true)
 }
 const gate=kit.root.at(14.7,6.769,-15.54).frame(0,1.94,0,4.371,3.454,.414)
 for(const s of sides){
  const w=s===1?3.75:4.62
  const wall=gate.at(s*(w*.5+1.41),0,-.04).frame(0,.936,0,w+.15,2.167,.774)
  wall.box(0,.374,0,w,.76,.663,'786c62',0,stone)
  wall.box(0,1,0,w,.86,.466,white)
  roof(wall.at(0,1.5,0),w+.19,.985,.321,slate,{lift:.028,ribs:false,thick:.069,hip:.06})
  for(let i=0;i<6;i++)wall.box(w*(i/6-.435),1.04,.246,.114,.143,.052,ink)
  const p=wall.point(0,0,0)
  land.block(p.x,p.z,w,.66)
  gate.soft(1.39*s,1.19,0,.32,2.52,.42,dark)
  gate.box(1.37*s,.27,0,.46,.54,.486,'555665')
  lantern(world,gate,1.46*s,1.79,.526,.91,'ff6927','城')
  land.block(14.7+1.39*s,-15.54,.22)
 }
 gate.box(0,2.32,0,3.41,.213,.623,dark)
 roof(gate.at(0,2.596,0),4.2,2.08,.821,slate,{lift:.154,hip:.095,crest:gold})
 mark(gate,'sun',0,2.499,.66,.32,.32,gold)
 toro(world,13.17,-14.53,.796);toro(world,16.26,-14.52,.796)
 chime(world,gate.at(0,0,.8),'castle',2.9)
}
export function pagoda(world,x,z,scale=1){
 const {kit,land}=world,y=land.y(x,z)
 const b=kit.root.at(x,y,z,.177,scale).frame(0,6.14,0,5.98,13.873,5.98)
 masonry(b,5.433,5.433,.783,'817874',9,.16)
 let h=.766
 for(let i=0;i<5;i++){
  const w=3.46-i*.32,d=1.42-i*.094,b2=b.at(0,h,0)
  b2.box(0,d*.45,0,w,d,w,red)
  for(let j=0;j<4;j++){
    const f=b2.at(0,0,0,j*PI/2).at(0,0,w*.5+.093)
    f.box(0,d*.51,0,w*.84,d*.71,.08,'ffd486',0,lamp)
    for(let k=-3;k<=3;k++)f.box(k*w*.138,d*.45,.039,.096,d,.127,dark)
    f.box(0,d*.96,.119,w+.6,.157,.243,vermilion)
    railFence(f.at(0,0,.33),w+.8,.49,vermilion,.42,gold,.067)
  }
  roof(b2.at(0,d+.07,0),w+2.384,w+2.384,1.112,'2a4d59',{hip:1,lift:.425,crest:gold,trim:'343043',border:vermilion})
  h+=d+.776
 }
 b.cyl(0,h+1.63,0,.099,2.71,.099,ink)
 for(let i=0;i<8;i++)b.cyl(0,h+.943+i*.172,0,.454-i*.027,.065,.454-i*.027,gold,0,brass)
 b.ball(0,h+2.676,0,.172,.24,.172,gold,0,brass)
 land.block(x,z,5.6*scale,5.6*scale,.177);land.shade(x,z,4.1,4.1,.65,0,true);land.reserve(x,z,6.2,6.2)
 const prayer=b.point(0,0,4.603)
 chime(world,kit.root.at(prayer.x,land.y(prayer.x,prayer.z),prayer.z),'pagoda',2.021,{center:vec(x,y,z)})
 b.soft(0,.239,3.219,1.866,.48,.671,cedar,0,timber)
 b.soft(0,.526,3.22,1.98,.133,.81,red)
 b.soft(0,.608,3.25,.864,.094,.533,gold,0,brass)
 for(let j=-1;j<=1;j++)b.beam([j*.806,.047,3.041],[j*.806,.472,3.041],.046,ink)
}
