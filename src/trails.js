import {PI,mix,norm,ceil,random} from './math.js'
import {bridges,bridgeY} from './land.js'
import {toro,lantern,chime,ink,cedar,dark,oak,honey,vermilion,red,gold,timber,brass,stone,sides,rope} from './ornaments.js'

function crossing(world,bridge){
 const {kit,land}=world,{x,z,w,l,red:isRed,angle}=bridge
 const b=kit.root.at(x,0,z,angle)
 const col=isRed?vermilion:cedar,col2=isRed?red:dark
 const n=ceil(l/.275),rng=random(7872)
 const y=u=>bridgeY(bridge,u)
 land.reserve(x,z,l+.36,w+.51,angle)
 for(let i=0;i<n;i++){
  const u=l*((i+.5)/n-.5),a=u-l/(2*n),c=u+l/(2*n)
  const pitch=Math.atan2(y(c)-y(a),c-a)
  b.soft(u,y(u)-.085,0,norm(y(c)-y(a),l/n)-.009,.168,w+.066,rng.pick(['ac6237','b46b42','c6844b','c67b41','c0844b']),[0,0,pitch],{kind:9})
  for(const s of sides){
    b.box(u,y(u)-.223,s*(w*.5-.167),l/n+.043,.312,.209,col2,[0,0,pitch],timber)
    if(i%2===0)b.cyl(u,y(u)+.01,s*(w*.5-.337),.034,.018,.034,ink,0,{layer:'detail',limit:24})
  }
 }
 for(const s of sides){
  const off=s*(w*.5-.039)
  const railing=b.frame(0,y(0)+.427-bridge.arch*.37,off,l+.098,1.17+bridge.arch*.514,.17)
  for(let j=0;j<=10;j++){
   const u=l*(j/10-.5),height=y(u)
   const r=j%5===0?.118:.076
   railing.soft(u,height+.416,off,r*2,1.2,r*2,col,0,timber)
   if(j%5===0){
    railing.soft(u,height+.998,off,.278,.09,.278,ink)
    railing.cyl(u,height+1.082,off,.087,.079,.087,gold,0,brass)
    railing.pea(u,height+1.195,off,.098,.147,.098,ink)
    railing.pea(u,height+1.325,off,.038,.049,.038,gold,0,brass)
   }
   if(j<10){
    const v=u+l/10
    for(const h of [.213,.572,.908]){
      const size=h>.8?.148:.086
      railing.box((u+v)*.5,(height+y(v))*.5+h,off,norm(v-u,y(v)-height)+.039,size,size+.023,col,[0,0,Math.atan2(y(v)-height,v-u)],timber)
    }
   }
  }
  for(const j of sides){
   const u=l*.32*j
   b.cyl(u,(y(u)-.6)*.5,off*.855,.156,y(u)+.6,.156,dark,0,timber)
   b.beam([u,.161,off*.855],[0,y(0)-.218,off*.855],.138,col2)
   b.cyl(u,.065,off*.855,.221,.254,.221,'555054',0,stone)
   if(l>7.9&&isRed)lantern(world,b,l*.476*j,y(l*.476*j)+.662,off+s*.28,.673,'ff7531','福')
  }
 }
}
export function wharf(world,x,z,y,width,length,yaw=0){
 const {kit,land}=world,b=kit.root.at(x,y,z,yaw)
 const n=ceil(length/.314),r=random(19)
 for(let i=0;i<n;i++){
   b.soft(0,-.081,length*((i+.5)/n-.5),width,.163,length/n-.013,r.pick(['b16c45','ba7546','ca8550','b97a52']),0,{kind:9})
 }
 for(const s of sides){
   b.box(s*width*.37,-.244,0,.18,.219,length+.12,dark)
   for(let i=0;i<3;i++){
    const u=width*.465*s,v=length*(i/2-.5)*.887
    b.cyl(u,-.79,v,.112,2.33,.112,cedar)
    b.cyl(u,.376,v,.136,.044,.136,'e8b16c')
    b.cyl(u,.215,v,.13,.104,.13,honey)
    const p=b.point(u,0,v)
    land.block(p.x,p.z,.113)
   }
 }
 land.deck(x,z,y,width-.047,length,yaw)
 land.reserve(x,z,width+.176,length+.05,yaw)
}
export function steps(world,x,z,endX,endZ,width,n,withRails=false,wood=false){
 const {land,kit}=world,yaw=Math.atan2(endX-x,endZ-z)
 const l=norm(endX-x,endZ-z)
 const b=kit.root.at(x,0,z,yaw)
 const rng=random(931)
 const path=t=>[mix(x,endX,t),mix(z,endZ,t)]
 const h=t=>land.y(...path(t))+.062
 const col=wood?[oak,cedar,'b26235']:['a49c8b','b5ad9f','8e9290','b0a897','aea99e']
 for(let i=0;i<n;i++){
  const y=h((i+1)/n),length=l/n,v=(i+.5)*length
  b.soft(0,y-.229,v,width,.455,length+.012,rng.pick(col),0,wood?timber:stone)
  const [cx,cz]=path((i+.5)/n)
  land.deck(cx,cz,y,width,length+.003,yaw,wood?'wood':'stone')
  for(const s of sides)b.soft(s*(width*.5+.132),y-.144,v,.294,.61,length+.023,wood?dark:'777670',0,wood?timber:stone)
 }
 if(withRails){
   const count=ceil(l/1.57)
   for(const s of sides)for(let j=0;j<=count;j++){
     const u=j/count,v=(j+1)/count,off=s*(width*.5+.132)
     const y=h(u),run=l/count
     const rail=b.frame(off,y+.743,l*u+run*.31,.271,1.433,run*1.12)
     rail.soft(off,y+.565,l*u,.184,1.08,.184,wood?cedar:vermilion)
     rail.soft(off,y+1.134,l*u,.227,.114,.227,ink)
     rail.pea(off,y+1.254,l*u,.071,.118,.071,gold,0,brass)
     if(j<count)for(const k of [.484,1])rail.beam([off,y+k,l*u],[off,h(v)+k,l*v],k===1?.091:.061,wood?dark:vermilion)
   }
 }
 land.reserve((x+endX)*.5,(z+endZ)*.5,width+.58,l,yaw)
}
export function fence(world,points,{height=.77,r=.074,col=cedar,cord=false,posts=1.55}={}){
 const {land,kit}=world,b=kit.root
 for(let j=0;j<points.length-1;j++){
  const [x,z]=points[j],[xx,zz]=points[j+1]
  const yaw=Math.atan2(x-xx,z-zz),d=norm(xx-x,zz-z)
  const n=ceil(d/posts)
  land.block((x+xx)*.5,(z+zz)*.5,r*1.3,d,yaw)
  let prev
  for(let i=0;i<=n;i++){
    const x1=mix(x,xx,i/n),z1=mix(z,zz,i/n),y1=land.y(x1,z1)
    const p=[x1,y1+height,z1]
    if(j===0||i>0){
     b.cyl(x1,y1+height*.5-.09,z1,r,height+.24,r,col,0,timber)
     b.cyl(x1,y1+height+.05,z1,r+.019,.049,r+.019,ink)
     b.cyl(x1,y1+height+.087,z1,r+.006,.029,r+.006,honey)
     land.shade(x1,z1,.378,.371,.51)
    }
    if(prev){
     if(cord)rope(b,prev,p,.131,.039,honey,8)
     else {
       b.beam(p,prev,r*.74,col)
       b.beam([p[0],p[1]-height*.55,p[2]],[prev[0],prev[1]-height*.55,prev[2]],r*.54,col)
     }
    }
    prev=p
  }
 }
}
export function addTrails(world){
 const {kit}=world
 for(const bridge of bridges)crossing(world,bridge)
 wharf(world,-1.53,10.28,1.123,2.25,3.98,.035)
 chime(world,kit.root.at(-1.53,1.1,8.68),'lake',2)
 wharf(world,10.14,.017,.85,2.23,5.48,PI*.45)
 chime(world,kit.root.at(8.36,.89,0),'fish',2)
 steps(world,14.7,-7.36,14.7,-14.72,2.58,24,true)
 steps(world,29.21,-9.7,29.21,-16.09,2.05,20,true)
 steps(world,-29,-1.61,-29,-5.42,2.13,11,true,true)
 steps(world,-22.7,-11.62,-22.7,-18,1.82,17)
 steps(world,-30.96,-11.5,-29.95,-18.49,1.68,19,false,true)
 steps(world,20.3,12.37,25.15,14.63,1.87,12)
 for(const [x,z,s,style] of [[-2.97,14.64,.92], [2.51,12.52,.75],[-4.5,12.24,.55],[-12.4,9.28,.72],[-17.37,5.87,.83],[-20.64,-2.06,.72],[-21.48,-11.24,.7,'red'],[-24.33,-13.26,.71,'red'],[-21.21,-16.93,.76,'red'],[13.04,-7.34,.91,'red'],[16.31,-7.33,.91,'red'],[12.81,3.41,.715],[10.8,12.7,.81],[26,16.4,.78],[27.5,-10.5,.76,'red'],[30.71,-12.25,.744,'red'],[27.67,-14.1,.77,'red'],[-31.57,-2.11,.68],[13.6,19.44,.77],[-19,20,.62]])toro(world,x,z,s,style)
 fence(world,[[-3.24,12.27],[-4.77,12.14],[-7.8,11.83],[-10.8,10.25]],{height:.563,cord:true})
 fence(world,[[12.79,6.13],[12.98,3.23],[12.68,1.93]],{height:.601})
 fence(world,[[3.85,15.96],[4.15,16.97],[5.96,19.64]],{height:.69,cord:true})
 fence(world,[[17.01,24],[16.59,22.18],[14.4,19.51]],{height:.67})
 fence(world,[[11.81,-6.9],[9.55,-7.85],[7.42,-9.65]],{height:.66,col:vermilion})
 fence(world,[[-26.05,-1.95],[-24.1,-3.24],[-22,-3.61]],{height:.62})
}
