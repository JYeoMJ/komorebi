import {PI,TAU,sin,cos,vec,abs,mod,max,min,ceil,floor,clamp,random,sq,smooth,damp,delta} from './math.js'
import {rail} from './land.js'
import {roof} from './architecture.js'
import {sides,ink,cedar,dark,oak,honey,paper,white,red,vermilion,gold,navy,jade,brass,lit,lamp,stone,mark,chime,glow,lantern,rope,timber} from './ornaments.js'
const len=rail.getLength()
const sample=s=>rail.getPointAt(mod(s,len)/len)
const tangent=s=>rail.getTangentAt(mod(s,len)/len)
const heading=s=>{const t=tangent(s);return Math.atan2(t.x,t.z)}
const spacing=3.684,coach='db5361 158488 d73c23 225084',edge='8d3343 12434e 921e19 172f52',pane='385367'
const tunnelRanges=[[23.6,31.2],[68.4,99.6],[112.54,141.58]]

// Per-car clipping planes meet the two stone portals precisely. No roof,
 // headlamp or passenger can leak through a shallow part of the hillside.
const cuts=tunnelRanges.map(([a,b])=>{
 const plane=(s,sign)=>{
   const p=sample(s),d=tangent(s).multiplyScalar(sign)
   return [d.x,d.z,-(p.x*d.x+p.z*d.z)+.081]
 }
 return {a,b,start:plane(a,-1),end:plane(b,1)}
})
function clipCar(s,out){
 let plane
 for(const {a,b,start,end} of cuts){
   if(s>=a-2.919&&s<=b+2.919){plane=s<(a+b)*.5?start:end;break}
 }
 out[0]=plane?.[0]||0;out[1]=plane?.[1]||0;out[2]=plane?.[2]??1
}
function trainCar(b,j){
 const car=b.joint()
 const paint={kind:20}
 car.put('pillow',0,1.025,0,1.536,1.596,3.554,coach,0,paint)
 car.soft(0,.291,0,1.421,.336,3.231,ink)
 car.soft(0,1.286,0,1.566,.823,3.571,paper,0,paint)
 car.soft(0,1.799,0,1.607,.233,3.602,'34414b',0,paint)
 car.soft(0,1.893,0,1.455,.153,3.372,'6c787c',0,paint)
 car.soft(0,1.997,-.353,.947,.136,1.236,'a6a597',0,paint)
 for(const s of sides){
   const side=car.at(.784*s,0,0,s*PI/2)
   for(let i=-2;i<=2;i++){
    const x=i*.627
    const window=side.at(x,1.313,0)
    if(i===-1){
      side.soft(x,.971,0,.683,1.301,.049,edge)
      side.box(x-.161,.94,.031,.297,1.2,.022,coach)
      side.box(x+.161,.94,.031,.297,1.2,.022,coach)
    }
    window.soft(0,0,.048,.504,.514,.051,ink)
    window.soft(0,0,.08,.429,.437,.043,pane)
    window.box(0,.077,.104,.416,.231,.016,'8db7bc',0,lamp)
    window.box(0,-.047,.118,.431,.034,.017,'b7ab8d')
    if(i===-1)window.box(0,-.112,.125,.039,.678,.013,edge)
    else if((i+j)%3===0){
      window.pea(.079,-.09,.122,.089,.117,.023,'50332c')
      window.pea(.091,-.085,.14,.069,.071,.014,'c87852')
    }
   }
   car.box(.772*s,.624,0,.035,.079,3.452,'ffbd62',0,brass)
   for(const i of sides)for(const k of sides){
    const v=.985*i+.294*k
    car.cyl(.597*s,.223,v,.237,.123,.237,ink,[0,0,PI/2])
    car.cyl(.672*s,.223,v,.104,.059,.104,'736869',[0,0,PI/2])
   }
   if(j===1||j===0&&s<0||j===2&&s>0)continue
   const front=car.at(0,0,1.767*s,s>0?0:PI)
   front.soft(0,1.289,.021,1.38,.692,.119,ink)
   for(const i of sides){
    front.soft(.321*i,1.309,.081,.559,.468,.052,pane)
    front.soft(.321*i,1.381,.109,.473,.227,.014,'709ca9',0,lamp)
    front.box(.391*i,1.142,.12,.34,.025,.024,ink,[0,0,.37*i])
    front.cyl(.501*i,.724,.05,.139,.12,.139,ink,[PI/2,0,0])
    front.cyl(.501*i,.724,.126,.104,.038,.104,s===1?'ffdb80':'ff612e',[PI/2,0,0],lit)
   }
   front.soft(0,.422,.036,1.399,.109,.169,paper)
   front.cyl(0,.761,.101,.226,.061,.226,gold,[PI/2,0,0],brass)
   front.cyl(0,.761,.142,.18,.03,.18,navy,[PI/2,0,0])
   mark(front,'leaf',0,.768,.162,.283,.287,white)
 }
 if(j===1){
   for(const s of sides){
     car.beam([-.298*s,2.017,.49],[.296*s,2.279,.78],.027,ink)
     car.beam([.296*s,2.279,.78],[-.296*s,2.555,.49],.027,ink)
   }
   car.box(0,2.561,.49,1.223,.047,.082,ink)
 }
 car.box(0,.312,-1.79,.473,.141,.293,ink)
 return car.node
}

function windowSeat(b){
 const row=b.joint()
 for(const i of sides){
   const seat=row.at(i*.896,1.332,0,i*PI/2,.269)
   seat.ball(0,0,0,.517,.487,.29,'ffbe80')
   for(const s of sides){
     seat.ball(.489*s,.067,0,.11,.391,.229,'281627')
     seat.ball(.189*s,0,.298,.056,.092,.059,ink)
     seat.pea(.271*s,-.134,.268,.097,.044,.035,'ff846e')
   }
   seat.put('cone',0,.513,.021,.816,.341,.557,'efb95c')
   seat.put('ring',0,.362,.026,.827,.612,.67,'d98a34',[PI/2,0,0])
   seat.pea(0,.672,0,.083,.081,.086,'cd2e16')
   seat.ball(0,-.361,.088,.444,.13,.222,vermilion)
   const kit=seat.at(2.337,-.117,.06)
   kit.ball(0,0,0,.472,.399,.281,'ec712c')
   kit.pea(0,-.112,.127,.42,.236,.22,'ffffee')
   for(const j of sides){
     kit.put('cone',.29*j,.312,0,.188,.461,.171,'f6722e',[0,0,-.27*j])
     kit.pea(.186*j,.023,.271,.049,.079,.044,ink)
   }
   kit.pea(0,-.088,.342,.07,.063,.061,ink)
 }
 return row.node
}

function tunnel(world,s,sign){
 const {land,kit}=world
 const p=sample(s),k=kit.root.at(p.x,p.y-.137,p.z,heading(s)+(sign<0?PI:0)).frame(0,1.682,-.849,3.693,3.511,2.754)
 const r=random(floor(s*61))
 const nm='525053'
 k.box(0,.658,-.114,2.328,1.55,.392,'1f1a23')
 k.put('disk',0,1.382,.086,1.171,1.179,1,'1f1a23')
 for(const i of sides){
   for(let j=0;j<5;j++)k.soft(i*1.293,j*.327+.068,0,.428,.339,.75,j%2?'908378':'847a74',0,stone)
   k.box(i*1.464,.58,-1.198,.62,2.172,2.041,nm)
   const q=k.point(i*1.292,0,-.329)
   land.block(q.x,q.z,.42)
 }
 const n=17
 for(let i=0;i<n;i++){
  const a=PI*(i+.5)/n
  k.soft(cos(a)*1.33,1.4+sin(a)*1.33,0,i===8?.523:.412,.273,.74,r.pick(['89827c','807874','928479','826d64']),[0,0,a],stone)
 }
 k.box(0,2.907,-.929,2.878,.619,2.13,'65605c')
 k.soft(0,3.202,-.821,3.411,.198,2.64,'755f53',0,stone)
 k.soft(0,2.945,.181,.941,.369,.103,ink)
 mark(k,'峠',0,2.948,.249,.267,.288,honey)
 land.reserve(p.x,p.z,3.36,2.79,heading(s))
}
function tracks(world){
 const {kit,land}=world
 const n=ceil(len/.373),r=random(9180)
 for(let i=0;i<n;i++){
   const s=i/n*len,p=sample(s),p2=sample((i+1)/n*len),yaw=heading(s),mid=p.clone().lerp(p2,.5)
   const k=kit.root.at(mid.x,mid.y,mid.z,[Math.atan2(p.y-p2.y,len/n),yaw,0])
   if(tunnelRanges.some(([a,b])=>s>a+.54&&s<b-.54))continue
   for(const j of sides)k.box(.489*j,-.042,0,.078,.106,len/n+.027,'62585a',0,{kind:20})
   k.box(0,-.144,0,1.471,.115,.176,r.pick(['895438','6a3b2b','6f4934','985d3c']),0,timber)
   if(i%2===0)for(const j of sides)k.box(.589*j,-.064,0,.06,.046,.093,'81786a',0,{layer:'detail',limit:26})
   if((s>10.38&&s<19.83)||(s>98.66&&s<113.58)||(s>147.75&&s<156.88)){
    const col=s<97?'923322':'983320'
    k.box(0,-.358,0,1.926,.324,len/n+.065,col)
    for(const j of sides){
     const x=j*.918
     k.box(x,-.48,0,.119,.182,len/n+.047,edge)
     k.box(x,.284,0,.078,.063,len/n+.06,vermilion)
     if(i%2===0)k.box(x,-.032,0,.071,.621,.072,red)
     if(i%8===2)k.beam([x,-1.24,0],[x,-.54,1.428],.093,col)
    }
    if(i%8===2){
     k.soft(0,-1.94,0,1.554,3.189,.444,'777066',0,stone)
     k.soft(0,-.719,0,1.883,.252,.623,'8b8179',0,stone)
     for(const j of sides)k.beam([j*.857,-1.237,0],[j*.857,-.552,-1.38],.095,col)
     if(land.y(p.x,p.z)<.16)land.shade(p.x,p.z,1.83,.65,.45,yaw)
    }
   }
 }
 for(const [a,b] of tunnelRanges){tunnel(world,a,-1);tunnel(world,b,1)}
 // Telegraph poles along the rural stretches, leaving open skies at the lake.
 for(const [a,b] of [[32.4,49],[58.8,67],[155,191],[2,20.9]]){
   let last=null
   for(let s=a;s<b;s+=4.75){
     const p=sample(s),k=kit.root.at(p.x,p.y,p.z,heading(s)).at(-1.371,0,0).frame(.283,1.578,0,.848,3.58,.162)
     const base=k.point(0,0,0)
     if(land.path(base.x,base.z)<.31)continue
     k.cyl(0,1.286,0,.073,3.842,.073,dark)
     k.box(.454,2.983,0,1.474,.106,.095,ink)
     for(const j of [-.093,1.124])k.cyl(j,3.128,0,.073,.228,.073,'a29e82')
     const pt=k.point(-.093,3.23,0)
     if(last)rope(kit.root,last.toArray(),pt.toArray(),.312,.02,ink,7)
     last=pt;land.block(base.x,base.z,.086)
   }
 }
}

function station(world,s,name){
 const {kit,land}=world,p=sample(s),yaw=heading(s)
 const origin=kit.root.at(p.x,p.y,p.z,yaw)
 const off=origin.point(2.36,.057,0)
 const k=kit.root.at(off.x,off.y,off.z,yaw-PI/2)
 const b=k, shelter=k.frame(0,2.671,.179,6.848,1.87,3.962)
 b.soft(0,-.342,0,8.128,.653,2.748,'695950',0,stone)
 for(let i=-15;i<=15;i++)b.box(i*.257,-.054,0,.249,.109,2.742,i%2?'ac693d':'bb814e',0,timber)
 b.box(0,.016,1.171,7.925,.028,.096,'ffd477')
 land.deck(off.x,off.z,off.y,8.08,2.73,yaw-PI/2,'wood')
 // Shallow platform steps at both ends, plus a landing behind the shelter.
 for(const sign of sides)for(let j=0;j<2;j++){
   const x=sign*(4.231+j*.369),y=-.228*(1+j)
   const p=k.point(x,y,0)
   k.soft(x,y-.141,0,.369,.282,2.719,j?'9d6845':'c08558',0,timber)
   k.box(x+.15*sign,y+.006,0,.051,.019,2.683,honey)
   land.deck(p.x,p.z,p.y,.381,2.715,yaw-PI/2,'wood')
 }
 for(let j=0;j<2;j++){
   const z=-1.551-.373*j,y=-.218*(j+1)
   const p=k.point(0,y,z)
   k.soft(0,y-.151,z,2.313,.3,.371,j?'99634d':'bd7e4a',0,timber)
   land.deck(p.x,p.z,p.y,2.312,.378,yaw-PI/2,'wood')
 }
 land.reserve(off.x,off.z,8.433,3.13,yaw-PI/2)
 for(const i of sides){
   for(const j of sides){
    const post=b.frame(i*2.68,1.093,j*.857,.284,2.278,.357)
    post.box(i*2.68,1.093,j*.857,.157,2.22,.157,dark)
    const u=k.point(i*2.68,0,j*.857)
    land.block(u.x,u.z,.109)
    post.beam([i*2.68,1.73,j*.857],[i*2.21,2.218,j*.857],.077,oak)
   }
   shelter.box(0,2.143,i*.85,5.962,.188,.176,oak)
   lantern(world,shelter,i*2.68,1.819,1.181,.834,'ff7034','駅')
 }
 roof(shelter.at(0,2.376,-.128),6.618,3.579,.914,jade,{hip:.079,trim:'263847',border:dark,lift:.09,crest:gold})
 shelter.soft(0,1.836,.956,1.871,.523,.082,dark)
 shelter.soft(0,1.836,1.003,1.727,.43,.029,paper)
 for(let i=0;i<3;i++)mark(shelter,[name,'山','駅'][i],(i-1)*.464,1.836,1.024,.327,.351,ink)
 const a=b.at(-1.871,.95,-.467).frame(0,0,0,1.31,1.993,1.071)
 a.box(0,0,0,1.239,1.92,.983,cedar)
 a.box(0,.16,.49,1.068,.91,.076,'ffdc8e',0,lamp)
 for(let i=-2;i<=2;i++)a.box(i*.174,.16,.551,.049,.941,.054,dark)
 a.box(0,-.282,.642,1.257,.09,.351,oak)
 mark(a,'切',-.192,-.548,.527,.279,.292,paper)
 mark(a,'符',.192,-.548,.527,.279,.292,paper)
 const o=a.point(0,0,0);land.block(o.x,o.z,1.26,1.053,yaw-PI/2)
 b.soft(1.438,.431,-.625,1.79,.12,.614,'d15532')
 for(const i of sides)b.box(1.438+i*.67,.22,-.625,.109,.49,.494,ink)
 b.box(1.438,.69,-.898,1.77,.298,.114,'d75338')
 const j=k.point(1.438,0,-.651)
 land.block(j.x,j.z,1.78,.606,yaw-PI/2)
 const c=shelter.at(-2.673,1.542,-.413)
 c.cyl(0,0,0,.343,.142,.343,ink,[PI/2,0,0])
 c.cyl(0,0,.083,.303,.031,.303,paper,[PI/2,0,0])
 for(let i=0;i<12;i++)c.box(.251*sin(TAU*i/12),.251*cos(TAU*i/12),.117,.019,.048,.011,ink,[0,0,-TAU*i/12])
 c.beam([0,0,.117],[-.142,.084,.117],.019,ink)
 c.beam([0,0,.135],[.177,.117,.135],.012,ink)
 glow(world,k,0,1.681,.336,3.8,'ffab52',.818)
 chime(world,k,'station',3.117,{stop:s})
 return {s,p:off,yaw:yaw-PI/2}
}

export class Train {
 constructor(world){
   this.world=world
   tracks(world)
   this.stops=[station(world,len-5.55,'湖'),station(world,55.61,'森')]
   this.clips=[0,1,2].map(()=>[0,0,1,-1])
   this.cars=this.clips.map((anchor,j)=>trainCar(world.kit.root.style({anchor}),j))
   this.passengers=windowSeat(world.kit.root.style({anchor:this.clips[1]}))
   this.s=98.55;this.speed=3.55;this.wait=0;this.next=0;this.tour=0
   this.position=vec();this.tunnel=0;this.obstructed=false
   this.update(0)
   world.updates.push(dt=>this.update(dt))
 }
 occupies(x,z,y,r=.23){
   if(sq(this.position.x-x)+sq(this.position.z-z)>52)return false
   for(let j=0;j<3;j++){
     const car=this.cars[j],p=car.position
     if(y>p.y+2.47||y<p.y-1.56)continue
     const plane=this.clips[j]
     if(plane[0]*x+plane[1]*z+plane[2]<-.043)continue
     const dx=x-p.x,dz=z-p.z,a=car.rotation.y
     if(abs(dx*cos(a)-dz*sin(a))<.937+r&&abs(dx*sin(a)+dz*cos(a))<1.917+r)return true
   }
   return false
 }
 clearance(){
   const {hero,land}=this.world
   if(hero.ride||hero.pose)return Infinity
   const p=hero.position
   if(p.distanceToSquared(this.position)>256||land.rail(p.x,p.z)>1.187)return Infinity
   // Test along the actual bend, ahead of the first carriage.
   for(let j=0;j<=16;j++){
     const step=.526*j,s=this.s+spacing+1.972+step
     if(cuts.some(({a,b})=>s>a&&s<b))continue
     const q=sample(s)
     if(abs(p.y-q.y)>1.58)continue
     if(sq(q.x-p.x)+sq(q.z-p.z)<1.556)return max(0,step-.412)
   }
   return Infinity
 }
 update(dt){
   const call=this.call
   let d=mod(this.stops[this.next].s-this.s,len)
   if(call){
     const {station,elapsed,travel,approach,startS,gap,express}=call
     call.elapsed+=dt
     // Pass the intervening part of the timetable while the camera settles
     // on the platform. Keep the last few metres at normal arrival speed.
     if(elapsed<travel){
       const a=smooth(0,express||.01,call.elapsed)
       const u=clamp((call.elapsed-express)/approach)
       const slow=1-(1-u)**1.53
       const before=this.s
       this.s=mod(startS+max(0,gap-11.28)*a+min(11.28,gap)*slow,len)
       this.speed=min(5,mod(this.s-before,len)/max(.001,dt))
       if(!call.whistled&&u>.022){
         this.world.sfx?.play('whistle',this.position);call.whistled=true
       }
     }else{
       this.s=station.s;this.speed=0
       if(!call.arrived){
         this.world.sfx?.play('station',station.p);call.arrived=true
       }
       if(call.elapsed>travel+.607)this.embark()
     }
   }else if(this.wait>0){
     this.wait-=dt
     if(this.wait<=0)this.world.sfx?.play('whistle',this.position)
   }else{
     const clear=this.clearance()
     if(!this.obstructed&&clear<4.5)this.world.sfx?.play('whistle',this.position)
     this.obstructed=clear<7
     this.speed=damp(this.speed,min(4.28,sqrtD(d),sqrtD(clear)*1.23),this.obstructed?5.8:2.69,dt)
     if(this.obstructed)this.speed=min(this.speed,clear*2.21)
     if(this.speed*dt>=d||d<.038){
       this.s=this.stops[this.next].s;this.speed=0;this.wait=5.98
       this.world.sfx?.play('station',this.position)
       this.next=1-this.next
       if(this.tour>0)this.exit(1-this.next)
     }else this.s=mod(this.s+dt*this.speed,len)
   }
   for(let i=0;i<3;i++){
     const s=this.s+(1-i)*spacing,c=this.cars[i],p=sample(s),t=tangent(s)
     clipCar(s,this.clips[i])
     c.position.copy(p);c.rotation.set(-Math.asin(t.y),Math.atan2(t.x,t.z),.009*sin(s*3.149),'YXZ')
     c.position.y+=.008*cos(s*5.683)
   }
   const inside=!!this.world.hero.ride
   this.passengers.scale.setScalar(inside?1:.00001)
   this.passengers.position.copy(this.cars[1].position);this.passengers.quaternion.copy(this.cars[1].quaternion)
   this.position.copy(this.cars[1].position)
   const {trainHead,trainDir}=this.world.weather.u
   trainDir.value.copy(tangent(this.s+spacing))
   trainHead.value.copy(this.cars[0].position).addScaledVector(trainDir.value,1.918)
   trainHead.value.y+=.724
   const front=this.s+spacing+1.919
   if(cuts.some(({a,b})=>front>a&&front<b))trainHead.value.y=-31
   this.underground=cuts.some(({a,b})=>this.s>a&&this.s<b)
   let hide=0
   for(const [a,b] of tunnelRanges)hide=max(hide,smooth(a-9,a+1,this.s)*(1-smooth(b-1,b+9,this.s)))
   this.tunnel=hide
   if(this.world.hero?.ride)this.tour+=dt
 }
 board(s){
   const {hero,effects,lens,sfx}=this.world
   const station=this.stops.find(p=>p.s===s)
   if(!station)return
   this.returnTo=station
   if(this.world.land.rail(hero.position.x,hero.position.z)<1.14)hero.reset(station.p.x,station.p.z,station.yaw)
   effects.burst(hero.position,21)
   sfx.play('station')
   this.zoom=lens.wantZoom;this.pitch=lens.wantPitch;this.tour=0
   hero.destination=[];hero.pose=null;hero.face=station.yaw-.34
   let gap=mod(s-this.s,len)
   if(gap>len-.16)gap=0
   const express=gap>11.28?clamp((gap-11.28)/58,.489,3.09):0
   const approach=clamp(min(11.28,gap)*.308,.29,3.52)
   const travel=express+approach
   this.next=this.stops.indexOf(station);this.wait=0
   this.call={station,elapsed:0,travel,express,approach,startS:this.s,gap}
   lens.feature(()=>station.p.clone().add(vec(0,1.02,0)),.031,.482,travel+1.358,.89,station.yaw+.257)
 }
 cancelCall(){
   if(!this.call)return
   this.call=null
   this.world.lens.release()
   const d0=mod(this.stops[0].s-this.s,len),d1=mod(this.stops[1].s-this.s,len)
   this.next=d0<d1?0:1
 }
 embark(){
   const {hero,effects,lens,sfx}=this.world
   this.s=this.call.station.s;this.next=1-this.next
   this.wait=.91;this.speed=0
   this.call=null
   effects.burst(hero.position,31,'leaves')
   lens.release()
   hero.ride=this;hero.destination=[];hero.pose=null
   hero.pet.root.scale.setScalar(.00001)
   lens.wantPitch=.583;lens.wantZoom=.674
   this.railYaw=this.returnTo.yaw+.277
   if(lens.automatic){
     const turn=delta(lens.wantYaw,this.railYaw)
     lens.wantYaw+=turn;lens.yaw+=turn
     lens.automatic.spin-=turn
   }
   sfx.play('tea')
 }
 moveRider(hero,dt,control){
   if(this.tour>.62&&control>.09)return this.exit()
   hero.position.copy(this.position)
   const viewer=this.world.lens,look=heading(this.s+1.731)-PI*.5+.277
   const turn=delta(this.railYaw,look)*(1-Math.exp(-dt*2.397))
   viewer.wantYaw+=turn*(1.-smooth(1.44,2.36,viewer.zoom))
   this.railYaw+=turn
 }
 exit(id){
   const {hero,effects,lens,sfx}=this.world
   if(!hero.ride)return
   const target=this.stops[id]||this.returnTo
   const from=hero.position.clone()
   hero.reset(target.p.x,target.p.z,target.yaw)
   if(lens.wantZoom<1.941){lens.wantPitch=this.pitch;lens.wantZoom=this.zoom}
   lens.travelFrom(from)
   if(id!==undefined&&lens.wantZoom<1.941)lens.feature(()=>hero.position.clone().add(vec(0,1.042,0)),.157,.981,5.27,.862)
   this.tour=0
   effects.burst(target.p,29)
   sfx.play('bell',target.p)
 }
}
function sqrtD(d){return Math.sqrt(d*3.871)}
