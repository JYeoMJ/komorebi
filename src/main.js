import {vec} from './math.js'
import {Land} from './land.js'
import {Kit} from './kit.js'
import {afterglow} from './night.js'
import {Weather} from './light.js'
import {Studio} from './render.js'
import {meadow} from './meadow.js'
import {village} from './village.js'
import {Train} from './train.js'
import {Guardian} from './guardian.js'
import {summerLights} from './lanterns.js'
import {rafts} from './rafts.js'
import {Boat} from './boat.js'
import {visitors} from './visitors.js'
import {addWildlife} from './wildlife.js'
import {clouds} from './clouds.js'
import {Flight} from './flight.js'
import {Crane} from './crane.js'
import {addNeighbors} from './neighbors.js'
import {Sunshower} from './showers.js'
import {Breeze} from './breeze.js'
import {Effects} from './effects.js'
import {waterfalls} from './water.js'
import {seasons} from './seasons.js'
import {Wonders} from './wonders.js'
import {Player} from './player.js'
import {Soundscape} from './sound.js'
import {Input} from './input.js'
import {Lens} from './camera.js'
import {makeMarks,torii} from './ornaments.js'
import {addCastle,pagoda} from './architecture.js'
import {addTrails} from './trails.js'
import {plant} from './forest.js'
import {addMountains} from './mountains.js'

const canvas=document.querySelector('#view'),veil=document.querySelector('#veil')
function start(){
 const land=new Land(),kit=new Kit(),weather=new Weather()
 const world={land,kit,weather,specialFX:[],glows:[],ripples:[],falls:[],waters:[],mist:[],rooms:[],sites:[],updates:[],hero:{position:vec(0,land.y(0,16.4),16.4)}}
 makeMarks(world)
 addMountains(world)
 addCastle(world)
 pagoda(world,-25.8,-22,.73)
 torii(world,-3.95,-.05,-.48,1.077,-.126,{water:true})
 addTrails(world)
 waterfalls(world)
 world.train=new Train(world)
 village(world)
 world.boat=new Boat(world)
 summerLights(world)
 world.guardian=new Guardian(world)
 addWildlife(world)
 visitors(world)
 seasons(world)
 plant(world)
 meadow(world)
 world.breeze=new Breeze(world)
 const hero=new Player(world)
 world.wonders=new Wonders(world)
 world.crane=new Crane(world)
 world.flight=new Flight(world)
 addNeighbors(world)
 world.shower=new Sunshower(world)
 afterglow(world)
 const studio=world.studio=new Studio(canvas,land,kit,weather)
 const lens=world.lens=new Lens(world)
 studio.extras.add(...world.waters,world.shower.mesh)
 clouds(world)
 const effects=world.effects=new Effects(world)
 rafts(world)
 const sfx=world.sfx=new Soundscape(world)
 world.takePhoto=()=>studio.photo()
 const input=world.input=new Input(world,canvas)
 const test=new URLSearchParams(location.search).has('test')
 function preview(name,zoom=0,yaw=0,pitch=.354,season=2,hour=15.5,x=0,z=16.4){
   if(name==='all')zoom=2.69
   if(name==='map'){zoom=2.69;pitch=1.2}
   world.train.cancelCall()
   world.flight.finish(true)
   if(hero.pose)world.wonders.leave()
   hero.reset(x,z)
   lens.glide=lens.automatic=lens.transfer=null
   lens.air=0
   lens.wantYaw=yaw;lens.wantPitch=pitch;lens.wantZoom=zoom
   weather.change(season,true);weather.setHour(hour,true)
   lens.update(0,true)
   studio.sinceReflection=10
 }
 let paused=false
 if(test)window.game={
   world,preview,info:()=>studio.stats,
   pause(value=true){paused=value},
   advance(seconds=0,hz=60){
     const count=Math.max(1,Math.ceil(hz*seconds))
     for(let i=0;i<count;i++)simulate(seconds/count)
     effects.update(seconds)
     studio.sinceReflection=10
     studio.render(seconds)
   }
 }
 function simulate(dt){
  weather.update(dt)
  input.update(dt)
  hero.update(dt)
  for(const run of world.updates)run(dt)
  lens.update(dt)
 }
 let last=performance.now(),lost=false
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   lost=true
   input.keys.clear();input.clear()
   if(!veil.isConnected)document.body.appendChild(veil)
   veil.style.opacity='1'
 })
 canvas.addEventListener('webglcontextrestored',()=>{
   // Three rebuilds the GL objects. Refresh both cached lighting passes too.
   studio.lastSeason=-1;studio.shadowAge=100;studio.resize()
   last=performance.now()
   window.ready=false;lost=false
 })
 function step(){
  const now=performance.now(),dt=Math.min(.06,(now-last)/1000);last=now
  if(paused||lost){requestAnimationFrame(step);return}
  studio.adapt(dt)
  simulate(dt)
  effects.update(dt)
  sfx.update()
  studio.render(dt)
  if(!window.ready){window.ready=true;veil.style.opacity='0';if(test)veil.remove();else setTimeout(()=>{if(!lost)veil.remove()},1300)}
  requestAnimationFrame(step)
 }
 window.addEventListener('resize',()=>{if(!lost)studio.resize()})
 step()
}
try{start()}catch(error){window.failed=true;veil.textContent='Komorebi needs WebGL 2. Please open in an up-to-date browser with graphics acceleration.';console.error(error);throw error}
