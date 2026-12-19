import {PI,TAU,sin,cos,norm,delta,clamp,abs,max,min} from './math.js'
import {pick} from './picking.js'
import {leafShape} from './forest.js'

const keys=['ShiftLeft','ShiftRight','KeyG','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','KeyQ','KeyE','Escape','KeyC','KeyM','KeyT','KeyX','KeyR','KeyF','Home','Digit0','Digit1','Digit2','Digit3','Digit4','Equal','Minus','BracketLeft','BracketRight','Tab','KeyP','Enter']
const color=['#e7899e','#469864','#c8421d','#619cbc']
class Dial{
 constructor(world){
  this.world=world
  const node=this.node=document.createElement('canvas')
  node.width=node.height=552
  node.style.cssText='position:fixed;width:276px;height:276px;opacity:0;transform:scale(.68);pointer-events:none;transition:opacity .22s,transform .29s cubic-bezier(.17,.8,.18,1.28);z-index:2'
  this.ctx=node.getContext('2d')
  document.body.appendChild(node)
  this.active=false;this.hover=-1
 }
 open(x,y){
   this.active=true;this.x=clamp(x,138,innerWidth-138);this.y=clamp(y,138,innerHeight-138)
   this.hover=-1
   this.draw()
   Object.assign(this.node.style,{opacity:'1',transform:'scale(1)',left:(this.x-138)+'px',top:(this.y-138)+'px'})
 }
 draw(){
  const c=this.ctx
  c.resetTransform();c.clearRect(0,0,552,552);c.translate(276,276);c.scale(2,2)
  c.lineWidth=1.5;c.strokeStyle='#fff8dba6'
  c.beginPath();c.arc(0,0,78,0,TAU);c.stroke()
  for(let i=0;i<4;i++){
    c.save()
    const a=i*PI/2
    c.translate(sin(a)*78,-cos(a)*78)
    if(i===this.hover)c.scale(1.16,1.16)
    c.shadowColor='#46140762';c.shadowBlur=16;c.shadowOffsetY=6
    c.fillStyle='#fff9df'
    c.beginPath();c.arc(0,0,35,0,TAU);c.fill()
    c.shadowColor='transparent'
    c.strokeStyle=color[i]
    if(i===this.world.weather.weather||i===this.hover){c.beginPath();c.arc(0,0,31,0,TAU);c.stroke()}
    c.fillStyle=color[i]
    if(i===0){
      for(let j=0;j<5;j++){
       c.rotate(TAU/5);c.save();c.translate(0,-12);c.scale(11,11)
       leafShape(c,3);c.fill();c.restore()
      }
    }else if(i===3){
      for(let j=0;j<6;j++){
       c.rotate(TAU/6);c.lineWidth=2.8;c.lineCap='round'
       c.beginPath();c.moveTo(0,-21);c.lineTo(0,0);c.moveTo(-5,-15);c.lineTo(0,-10);c.lineTo(5,-15);c.stroke()
      }
    }else{
      c.rotate(i===1?.417:-.429)
      c.scale(21,21);leafShape(c,i===1?2:0);c.fill()
    }
    c.restore()
  }
  c.save()
  if(this.hover===4)c.scale(1.16,1.16)
  c.shadowColor='#4016054a';c.shadowBlur=13;c.shadowOffsetY=5
  c.fillStyle='#fff6d9'
  c.beginPath();c.arc(0,0,25,0,TAU);c.fill()
  c.shadowColor='transparent'
  if(this.world.weather.dark>.386){
    c.fillStyle='#505895'
    c.beginPath();c.arc(0,0,13,0,TAU);c.fill()
    c.fillStyle='#fff6d9'
    c.beginPath();c.arc(5,-5,11,0,TAU);c.fill()
    c.fillStyle='#d38c31'
    c.beginPath();c.arc(8,-9,2.6,0,TAU);c.fill()
  }else{
    c.fillStyle=c.strokeStyle='#d98830'
    c.beginPath();c.arc(0,0,8.5,0,TAU);c.fill()
    c.lineWidth=2.4;c.lineCap='round'
    for(let i=0;i<8;i++){
      c.rotate(PI/4)
      c.beginPath();c.moveTo(0,-12);c.lineTo(0,-16);c.stroke()
    }
  }
  c.restore()
 }
 point(x,y,center=true){
   const dx=x-this.x,dy=y-this.y,d=norm(dx,dy)
   const was=this.hover
   const a=(Math.atan2(dx,-dy)+TAU+PI/4)%(TAU)
   this.hover=d>36&&d<163?Math.floor(2*a/PI):d<29&&center?4:-1
   if(this.hover!==was)this.draw()
 }
 close(select=false){
   if(select&&this.hover===4)this.world.input.time()
   else if(select&&this.hover!==-1)this.world.input.season(this.hover)
   this.node.style.opacity='0';this.node.style.transform='scale(.71)'
   this.active=false
 }
}
export class Input{
 constructor(world,canvas){
  this.world=world
  const {hero,lens,weather}=world
  this.dial=new Dial(world)
  this.pointers=new Map();this.keys=new Set();this.stick={x:0,y:0}
  this.canvas=canvas
  this.mouse={x:0,y:0,age:3,delay:0,visible:false}
  const point=e=>{
    if(e.pointerType!=='mouse')return
    const cursor=this.mouse
    cursor.x=e.clientX;cursor.y=e.clientY
    cursor.visible=true;cursor.age=0
  }
  canvas.addEventListener('pointerenter',point)
  canvas.addEventListener('pointerleave',()=>{this.mouse.visible=false;canvas.style.cursor=''})
  this.gamepad={x:0,y:0,fast:false}
  const enable=()=>world.sfx?.start()
  window.addEventListener('blur',()=>{this.keys.clear();this.clear()})
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||!keys.includes(e.code))return
    e.preventDefault()
    enable()
    this.keys.add(e.code)
    this.mouse.age=e.code==='Tab'?0:3
    if(e.repeat)return
    const key=e.code
    if(key==='Escape'){this.dial.close();hero.destination=[];hero.goalSite=null;lens.release()}
    if(key==='Tab'){if(this.dial.active)this.dial.close();else this.dial.open(innerWidth*.5,innerHeight*.5)}
    if(key.startsWith('Digit')&&key!=='Digit0')this.season(Number(key.slice(-1))-1)
    if(key==='KeyC')this.season((weather.weather+1)%4)
    if(key==='KeyT')this.time()
    if(key==='KeyG')this.guide()
    if(key==='KeyM')world.sfx?.toggle()
    if(key==='KeyX'||key==='Digit0')this.zoom()
    if(key==='KeyR')lens.reset()
    if(key==='Home'){
     const start=hero.position.clone()
     world.train.cancelCall()
     world.train.tour=0
     world.flight.finish(true)
     world.wonders?.leave();hero.reset(0,16.4);lens.reset()
     lens.travelFrom(start)
    }
    if(key==='Space'||key==='KeyF')this.act()
    if(key==='KeyP')world.takePhoto?.()
    if(key==='Enter'&&document.fullscreenEnabled){
      const screen=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
      screen?.catch(()=>{})
    }
  })
  window.addEventListener('keyup',e=>{this.keys.delete(e.code)})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  for(const name of ['gesturestart','gesturechange','gestureend'])document.addEventListener(name,e=>e.preventDefault(),{passive:false})
  canvas.addEventListener('wheel',e=>{
   e.preventDefault()
   const scale=e.deltaMode===1?.042:e.ctrlKey?.008:.00183
   lens.zoomBy(clamp(e.deltaY*scale,-.379,.379))
  },{passive:false})
  canvas.addEventListener('pointerdown',e=>{
    e.preventDefault()
    enable();point(e);canvas.focus({preventScroll:true})
    const {pointerId:id,clientX:x,clientY:y,pointerType:type}=e
    if(this.dial.active){this.dial.point(x,y);this.dial.close(true);return}
    canvas.setPointerCapture(id)
    const p={x,y,sx:x,sy:y,type,drag:false,last:performance.now(),stick:type==='touch'&&x<innerWidth*.43&&y>innerHeight*.35}
    this.pointers.set(id,p)
    clearTimeout(this.holdTimer)
    if(this.pointers.size===1){
      if(e.button===2){p.menu=true;this.dial.open(x,y)}
      else if(e.button===1)this.zoom()
      else this.holdTimer=setTimeout(()=>{
        if(!p.drag&&this.pointers.size===1){p.menu=true;this.dial.open(x,y)}
      },524)
    }else{
      const first=this.pointers.values().next().value
      if(this.pointers.size===2&&type==='touch'&&first.stick&&first.drag&&!first.multi&&x>=innerWidth*.43){
        // A thumb already walking keeps its stick as the other turns the lens.
        // Fingers placed together on a resting scene still pinch and twist.
        first.dual=p.dual=true;p.drag=true;p.stick=false;this.twoTap=0
        return
      }
      this.stick.x=this.stick.y=0
      this.twoTap=this.pointers.size===2&&type==='touch'?first.last:0
      for(const pt of this.pointers.values()){pt.drag=true;pt.multi=true;pt.dual=false}
      this.lastPinch=this.pinch()
    }
  })
  canvas.addEventListener('pointermove',e=>{
    point(e)
    const p=this.pointers.get(e.pointerId),x=e.clientX,y=e.clientY
    if(this.dial.active){this.dial.point(x,y,!p?.menu);return}
    if(!p)return
    const dx=x-p.x,dy=y-p.y
    p.x=x;p.y=y
    if(norm(x-p.sx,y-p.sy)>5.5){p.drag=true;this.twoTap=0}
    if(!p.drag)return
    if(this.pointers.size>1&&!p.dual){
      const {d,a,x,y}=this.pinch(),last=this.lastPinch
      if(last?.d>12&&d>12){
       lens.zoomBy(Math.log(last.d/d)*1.17)
       lens.orbit(delta(last.a,a),(y-last.y)*.0033)
      }
      this.lastPinch={d,a,x,y}
    }else if(!p.multi){
      if(p.stick){
        const rx=x-p.sx,ry=y-p.sy,dist=norm(rx,ry)
        const limit=max(44,min(80,innerWidth*.112))
        this.stick.x=rx/max(limit,dist);this.stick.y=ry/max(limit,dist)
        this.stick.fast=dist>limit*1.5
      }else lens.orbit(dx*4.71/max(670,innerWidth),dy*2.023/max(570,innerHeight))
    }
  })
  const release=e=>{
    point(e)
    this.mouse.delay=0
    clearTimeout(this.holdTimer)
    const p=this.pointers.get(e.pointerId)
    if(!p)return
    this.pointers.delete(e.pointerId)
    if(p.stick)this.stick.x=this.stick.y=0
    if(e.type==='pointercancel'){this.twoTap=0;return}
    if(p.multi&&this.pointers.size===0&&this.twoTap&&performance.now()-this.twoTap<306){
      this.zoom();this.twoTap=0
      return
    }
    if(p.menu){
     if(this.dial.hover!==-1)this.dial.close(true)
     return
    }
    if(!p.drag&&e.button===0&&!this.dial.active)this.click(e.clientX,e.clientY,p.type==='touch')
  }
  canvas.addEventListener('pointerup',release)
  canvas.addEventListener('pointercancel',release)
 }
 click(x,y,touch=false){
   const {hero,wonders,boat,train}=this.world
   if(hero.ride||train.call){this.act();return}
   const {selected:target,floor:p}=pick(this.world,x*2/innerWidth-1,1-y*2/innerHeight,touch)
   if(target==='self'){this.act();return}
   if(target==='fox'){
     this.world.sfx?.play('fox')
     this.guide()
     return
   }
   if(this.world.flight.active){
     if(p)this.world.flight.go(p)
     return
   }
   if(boat.aboard){
     if(target?.sail)boat.through()
     else if(p){
       if(p.y>.08)boat.home()
       else boat.go(p.x,p.z)
     }
     return
   }
   if(hero.pose)wonders.leave()
   if(target){
     const d=target.p.distanceTo(hero.position)
     if(d<(target.type==='room'?.589:target.radius+.175))wonders.activate(target)
     else hero.walkTo(target.p.x,target.p.z,target)
   }else if(p)hero.walkTo(p.x,p.z)
 }
 pinch(){
  const [a,b]=this.pointers.values()
  return {d:norm(a.x-b.x,a.y-b.y),a:Math.atan2(a.y-b.y,a.x-b.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
 }
 clear(){
   this.pointers.clear();this.stick.x=this.stick.y=0
   clearTimeout(this.holdTimer);this.dial.close()
 }
 season(i){
  this.world.weather.change(i);this.world.sfx?.season(i);this.world.effects?.season()
  if(this.dial.active)this.dial.close()
 }
 time(){this.world.weather.advance();this.world.sfx?.play('bell')}
 zoom(){
   const lens=this.world.lens
   if(lens.wantZoom>2.52)lens.zoomTo(this.backZoom??0)
   else{this.backZoom=lens.wantZoom<1.91?lens.wantZoom:0;lens.zoomTo(2.69)}
 }
 guide(){
   const {flight,crane,wonders}=this.world
   if(flight.active)flight.land()
   else if(wonders.found.size!==4||!flight.takeoff())crane.toggle()
 }
 act(){
   const {hero,wonders}=this.world
   hero.destination=[];hero.goalSite=null
   if(this.world.boat?.aboard)this.world.boat.home()
   else if(!wonders?.interact()&&!hero.jump)hero.wave()
 }
 key(positive,negative){return Number(this.keys.has(positive))-Number(this.keys.has(negative))}
 move(){
   let x=this.key('KeyD','KeyA')+this.key('ArrowRight','ArrowLeft')+this.stick.x+this.gamepad.x
   let y=this.key('KeyS','KeyW')+this.key('ArrowDown','ArrowUp')+this.stick.y+this.gamepad.y
   const fast=this.keys.has('ShiftLeft')||this.keys.has('ShiftRight')||this.stick.fast&&norm(this.stick.x,this.stick.y)>.01||this.gamepad.fast
   return {x,y,fast}
 }
 cursor(dt){
   const p=this.mouse
   if(!p.visible)return
   p.age+=dt;p.delay-=dt
   const {style}=this.canvas
   let icon=''
   if(this.dial.active)icon=this.dial.hover===-1?'':'pointer'
   else if(this.pointers.size){
     if(this.pointers.values().next().value.drag)icon='grabbing'
     else return
   }else if(p.age>2.43)icon='none'
   else if(p.delay>0)return
   else{
     p.delay=.052
     const {hero,flight,train}=this.world
     const {selected}=pick(this.world,p.x*2/innerWidth-1,1-p.y*2/innerHeight)
     if(hero.ride||train.call||selected&&(!flight.active||selected==='self'||selected==='fox'))icon='pointer'
   }
   if(style.cursor!==icon)style.cursor=icon
 }
 update(dt){
   this.cursor(dt)
   const {lens}=this.world
   lens.orbit(dt*1.66*this.key('KeyE','KeyQ'),dt*.872*this.key('BracketRight','BracketLeft'))
   lens.zoomBy(dt*1.34*this.key('Minus','Equal'))
   let pad
   if(!this.noGamepad)try{pad=navigator.getGamepads?.()?.[0]}catch{this.noGamepad=true}
   if(pad?.mapping==='standard'&&pad.axes.length>=4&&pad.buttons.length>=8){
    const axis=i=>abs(pad.axes[i])>.19?pad.axes[i]:0
    this.gamepad={x:axis(0),y:axis(1),fast:pad.buttons[1].pressed}
    lens.orbit(axis(2)*dt*2.29,axis(3)*dt*1.48)
    lens.zoomBy((pad.buttons[6].value-pad.buttons[7].value)*dt*1.371)
    const presses=pad.buttons.map(b=>b.pressed)
    for(const [i,fn] of [[0,()=>this.act()],[9,()=>this.guide()],[8,()=>this.world.sfx?.toggle()],[2,()=>this.zoom()],[3,()=>this.time()],[4,()=>this.season((this.world.weather.weather+3)%4)],[5,()=>this.season((this.world.weather.weather+1)%4)]]){
      if(presses[i]&&!this.prev?.[i]){this.world.sfx?.start();fn()}
    }
    this.prev=presses
   }else {this.gamepad.x=this.gamepad.y=0;this.gamepad.fast=false;this.prev=null}
 }
}
