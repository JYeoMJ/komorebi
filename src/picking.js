import {vec,cos,sin,clamp,max,min} from './math.js'

// Project the things you can touch. The landing for a building, pier or
// raised platform is a separate point, chosen on walkable ground.
export function pick(world,u,v,touch=false){
 const {hero,studio,sites,neighbors,rooms,boat}=world
 const camera=studio.camera,origin=camera.position
 const direction=vec(u,v,.4).unproject(camera).sub(origin).normalize()
 const units=2/(camera.projectionMatrix.elements[5]*Math.max(innerHeight,1))
 const floor=hero.nav.pointFromScreen(camera,u,v)
 const far=floor?origin.distanceTo(floor.clone().setY(max(floor.y,0)))+.82:Infinity
 let selected=null,nearest=far
 const detect=(value,p,radius,h=0,allowance=1)=>{
   const ray=p.clone().sub(origin)
   ray.y+=h
   const distance=ray.dot(direction)
   if(distance<=camera.near||distance>nearest+radius*2.1)return
   const extra=clamp((touch?12:6)*units*distance,0,touch?.879:.586)*allowance
   const miss=ray.addScaledVector(direction,-distance).length()
   if(miss>radius+extra)return
   const depth=distance-Math.sqrt(max(0,radius*radius-miss*miss))+max(0,miss-radius)*5
   if(depth<nearest){nearest=depth;selected=value}
 }
 const p=hero.position
 detect('self',p,.471,.536)
 detect('self',p,.694,1.314)
 const lake=world.sites.find(s=>s.type==='lake')
 if(!boat.aboard){
   detect('fox',hero.pet.root.position,.441,.426)
   for(const s of [...sites,...neighbors]){
     if(s.hidden||!world.wonders.enabled(s))continue
     const q=s.p
     switch(s.type){
       case 'neighbor':detect(s,q,.719,1.024);break
       case 'snowman':detect(s,q,s.size*.58,s.size*.919);break
       case 'spirit':detect(s,s.center,.665,1.221);break
       case 'castle':
        detect(s,vec(13.6,10.96,-20.1),4.041)
        detect(s,vec(13.6,14.73,-20.1),2.63)
        detect(s,q,1.684,1.52);break
       case 'pagoda':
        for(let i=0;i<4;i++)detect(s,s.center,1.86,1.223+i*1.789)
        break
       case 'shrine':case 'grove':
        detect(s,vec(q.x-sin(s.yaw)*2,q.y+1.823,q.z-cos(s.yaw)*2),2.063)
        break
       case 'bell':detect(s,vec(26.21,5.44,11.042),1.731);break
       case 'bath':detect(s,s.seat,1.92,.617);break
       case 'mill':detect(s,vec(-25.954,2.564,2.508),1.491);break
       case 'lake':detect(s,boat.p,.884,.614)
        for(const dz of [-.96,.96])detect(s,vec(boat.p.x,boat.p.y+.569,boat.p.z+dz),.589)
        break
       case 'station':detect(s,q,1.681,1.849);break
       case 'cat':detect(s,q,.45,.356);break
       case 'deer':detect(s,q,.726,.913);break
       case 'tea':case 'bench':detect(s,s.seat,.912,.18);break
       case 'picnic':detect(s,s.seat,1.038,.19);break
       case 'fish':detect(s,q,.971,.147);break
       default:detect(s,q,.62,.734)
     }
     detect(s,q,.438,.152,.72)
   }
   for(const r of rooms){
     detect(r,r.center,1.287,.211)
     detect(r,r.center,min(1.96,r.w*.489),2.369)
     detect(r,r.center,min(1.728,r.w*.481),3.316)
   }
 }
 // Tapping the distant gate is a request to sail through it.
 const gate={...lake,sail:true}
 for(const j of [-1,0,1]){
    detect(gate,vec(-3.95+j*2.271,5.403,-.48+j*.28),1.194)
    for(const h of [.493,2.01,3.686])detect(gate,vec(-3.95+j*2.271,h,-.48+j*.28),j?.756:1.124)
 }
 return {selected,floor}
}
