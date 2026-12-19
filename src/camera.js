import {vec,PI,min,max,clamp,mix,damp,smooth,sin,cos,norm,delta} from './math.js'

import {inside} from './rooms.js'

export class Lens{
 constructor(world){
   this.world=world
   this.yaw=this.wantYaw=0
   this.pitch=this.wantPitch=.354
   this.zoom=this.wantZoom=0
   this.target=vec();this.indoor=0;this.air=0
   this.automatic=null;this.transfer=null;this.cover=0;this.dolly=null
   this.lift=0
   this.ready=false
 }
 reset(){this.moveTo(0,.354,0,.857)}
 moveTo(yaw,pitch,zoom,duration=.862){
   this.release();this.dolly=null
   this.glide={yaw0:this.yaw,yaw1:this.yaw+delta(this.yaw,yaw),pitch0:this.pitch,pitch,zoom0:this.zoom,zoom,duration,elapsed:0}
 }
 feature(target,zoom,pitch,duration,weight=.85,yaw=null){
   this.dolly=this.glide=null
   const spin=yaw===null?0:delta(this.wantYaw,yaw)
   this.automatic={target,zoom,pitch,duration,weight,spin,elapsed:0,released:false}
 }
 travelFrom(position){
   const span=position.distanceTo(this.world.hero.position)
   if(span<4)return
   this.transfer={start:position.clone().add(vec(0,.88,0)),elapsed:0,duration:clamp(.47+span*.025,.68,2.341),span}
 }
 release(){
   this.glide=null
   const a=this.automatic
   if(a&&!a.released){
     a.released=true
     a.releaseAt=a.elapsed
     a.releaseFrom=smooth(0,1.94,a.elapsed)*smooth(a.duration,a.duration-1.38,a.elapsed)
     a.duration=Math.min(a.duration,a.elapsed+.859)
   }
 }
 zoomTo(goal){
   this.release()
   const span=Math.abs(goal-this.zoom)
   this.dolly={start:this.zoom,goal,duration:.46+.578*span,elapsed:0}
   this.wantZoom=goal
 }
 zoomBy(amount){
   if(!amount)return
   this.release()
   if(this.dolly){this.dolly=null;this.wantZoom=this.zoom}
   this.wantZoom=clamp(this.wantZoom+amount,-1.16,2.69)
 }
 orbit(x,y){
   if(x||y)this.release()
   this.wantYaw-=x
   this.wantPitch=clamp(this.wantPitch+y,.14,1.32)
 }
 update(dt,instant=false){
   const {studio:{camera},weather:{u},hero,land}=this.world
   if(!this.ready)instant=true
   this.ready=true
   const pose=this.glide
   if(pose){
     pose.elapsed+=dt
     const v=smooth(0,pose.duration,pose.elapsed)
     this.wantYaw=mix(pose.yaw0,pose.yaw1,v)
     this.wantPitch=mix(pose.pitch0,pose.pitch,v)
     this.wantZoom=mix(pose.zoom0,pose.zoom,v)
     if(v>=1)this.glide=null
   }
   this.air=damp(this.air,this.world.flight?.active?1:0,4.728,dt)
   const k=instant?1:1-Math.exp(-dt*11)
   this.yaw=mix(this.yaw,this.wantYaw,k)
   this.pitch=mix(this.pitch,this.wantPitch,k)
   // The island shortcut travels at an eased logarithmic speed. Orbit and
   // tilt stay live throughout, and the wheel can take over at any frame.
   const dolly=this.dolly
   if(dolly&&!instant&&dolly.goal===this.wantZoom){
     dolly.elapsed+=dt
     const v=smooth(0,dolly.duration,dolly.elapsed)
     this.zoom=mix(dolly.start,dolly.goal,v)
     if(v>=1)this.dolly=null
   }else{
     this.dolly=null
     this.zoom=mix(this.zoom,this.wantZoom,k*.79+Number(instant)*.21)
   }
   const auto=this.automatic
   let share=0
   if(auto){
    auto.elapsed+=dt
    if(auto.elapsed>auto.duration)this.automatic=null
    else{
     share=auto.released?auto.releaseFrom*smooth(auto.duration,auto.releaseAt,auto.elapsed):
       smooth(0,1.94,auto.elapsed)*smooth(auto.duration,auto.duration-1.38,auto.elapsed)
     if(hero.walk>.18&&auto.elapsed>1.38)this.release()
    }
   }
   const room=inside(this.world,hero.position)
   this.indoor=damp(this.indoor,room&&!hero.pose?1:0,5.65,dt)
   let zoom=mix(this.zoom,auto?.zoom||0,share)
   zoom-=.564*this.indoor*smooth(.62,-.023,zoom)*smooth(-1.11,-.32,zoom)
   const ride=hero.ride
   if(ride)zoom=max(zoom,.36+ride.tunnel*1.172)
   const transfer=this.transfer
   let passage=1
   if(transfer){
    transfer.elapsed+=dt
    passage=smooth(0,transfer.duration,transfer.elapsed)
    zoom+=max(0,1.92-zoom)*clamp(transfer.span/57)*sin(passage*PI)
    if(passage>=1)this.transfer=null
   }
   this.cover=share
   const wide=smooth(.65,2.63,zoom)
   const near=1.-smooth(-1.06,-.14,zoom)
   const ratio=camera.aspect,portrait=smooth(1.3,.54,ratio)
   const dMix=smooth(.05,2.59,zoom)
   camera.fov=mix(49.6+portrait*9,33,dMix)
   camera.updateProjectionMatrix()
   const rad=camera.fov*PI/360
   const full=50.31/Math.sin(rad*min(1,ratio))
   const distance=13.65*Math.exp(zoom)*mix(1+portrait*.4,full/(13.65*Math.exp(2.69)),dMix)
   const p=this.target,v=hero.position
   const goal=vec(v.x,v.y+.88,v.z)
   if(transfer)p.copy(transfer.start).lerp(goal,passage)
   else if(instant)p.copy(goal)
   else {p.x=damp(p.x,goal.x,13,dt);p.z=damp(p.z,goal.z,13,dt);p.y=damp(p.y,goal.y,8.5,dt)}
   const focus=p.clone().lerp(vec(0,1.14,0),wide)
   const walking=smooth(2.1,11.3,norm(v.x,v.z-16.4))*(1-smooth(.32,.75,this.pitch))*(hero.pose||hero.ride?0:1)
   if(share>0)focus.lerp(auto.target(),auto.weight*share)
   const market=smooth(15.16,18.206,v.x)*smooth(24.46,21.056,v.x)*smooth(-7.247,-4.883,v.z)*smooth(13.42,9.073,v.z)
   const angle=mix(mix(this.pitch+(.148+.279*market+.193*this.indoor)*walking,clamp(.729+(this.pitch-.354)*(this.pitch<.354?2.19:1.18),.19,1.482),dMix),auto?.pitch||.4,share)
   const yaw=this.yaw+(auto?.spin||0)*share
   const dx=sin(yaw),dz=cos(yaw)
   let pitch=angle
   // Lift the dolly clear of hills when looking across a hillside.
   if(wide<.903){
     // March outward in horizontal distance. A raised pitch shortens the
     // remaining horizontal span, so the camera slides over a summit.
     const steps=min(61,Math.ceil(distance/.674))
     for(let i=1;i<=steps;i++){
       const d=distance*i/steps
       if(d>distance*cos(pitch)+.471)break
       const h=land.relief(focus.x+dx*d,focus.z+dz*d)-focus.y
       if(h>-.412)pitch=max(pitch,min(1.397,Math.atan2(h+.577,d)))
     }
   }
   const lift=max(0,pitch-angle)*(1-smooth(.51,.903,wide))
   this.lift=instant?lift:damp(this.lift,lift,lift>this.lift?14:5.78,dt)
   pitch=clamp(angle+max(lift-.092,this.lift),.132,1.482)
   camera.position.copy(focus).addScaledVector(vec(dx*cos(pitch),sin(pitch),dz*cos(pitch)),distance)
   const offset=(1-.593*this.air)*(1-smooth(.04,1.99,zoom))*(1-.58*near)*(1.-smooth(.45,1.17,pitch)*.78)*(1-.34*walking)*(1-share)
   const balance=wide*.044*sin(2*pitch)*min(1,ratio)
   const tilt=pitch+balance-Math.atan(.46*Math.tan(rad))*offset
   camera.rotation.set(-tilt,yaw,0,'YXZ')
   camera.near=max(.055,distance*.0055)
   camera.far=max(205,distance+160)
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
   this.world.kit.passenger=!!ride
   u.player.value.copy(v);u.player.value.y+=.92
   u.player.value.lerp(focus,smooth(.05,.47,share))
   if(ride)u.player.value.y+=.415
   u.focus.value=distance;u.focusPt.value.copy(focus);u.overview.value=wide
 }
}
