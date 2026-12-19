import test from 'node:test'
import assert from 'node:assert/strict'
import {vec} from '../src/math.js'
import {Land, bridges, rail, bridgeAt, rim} from '../src/land.js'
import {Navigation} from '../src/navigation.js'
import {BloomFront, Weather} from '../src/light.js'
import {compose, pieces} from '../src/score.js'

const land=new Land()
const home=vec(0,land.y(0,16.4),16.4)
const nav=new Navigation(land,home)
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`Expected ${a} to be within ${tol} of ${b}`)

test('Only solid ground within the rim is walkable',()=>{
  assert.ok(nav.valid(home.x,home.z))
  assert.ok(!nav.valid(-4,0))
  for(let i=0;i<137;i++){
    const a=i*2.4
    assert.ok(!nav.valid(47*Math.cos(a),43*Math.sin(a)))
  }
  assert.deepEqual(nav.route(home,-4,0),[])
  const p=home.clone()
  nav.move(p,0,-22)
  assert.ok(p.z>7&&p.z<15.9&&p.y>0)
})

test('Every river bridge has a continuous raised deck and solid railings',()=>{
  for(const b of bridges){
    const path=distance=>[b.x+Math.cos(b.angle)*distance,b.z-Math.sin(b.angle)*distance]
    let previous=b.base
    for(let i=-40;i<=40;i++){
      const [x,z]=path((b.l-.02)*i/80)
      const at=bridgeAt(x,z),floor=land.floor(x,z)
      assert.equal(at.bridge,b)
      assert.equal(floor.kind,'wood')
      close(at.h,floor.y)
      assert.ok(Math.abs(floor.y-previous)<.08)
      assert.ok(nav.valid(x,z))
      previous=floor.y
    }
    close(land.floor(b.x,b.z).y,b.base+b.arch)
    const e=b.w*.5-.055
    assert.equal(nav.valid(b.x+Math.sin(b.angle)*e,b.z+Math.cos(b.angle)*e),false)
  }
})

test('A guided walk goes around the lake and returns without swimming or teleporting',()=>{
  const far=vec(13.6,0,-11.5)
  for(const [start,goal] of [[home,far],[far,home]]){
    const points=nav.route(start,goal.x,goal.z)
    assert.ok(points.length>86)
    assert.ok(Math.hypot(points.at(-1).x-goal.x,points.at(-1).z-goal.z)<.45)
    points.forEach((p,i)=>{
      assert.ok(nav.valid(p.x,p.z))
      close(land.floor(p.x,p.z).y,p.y)
      if(i)assert.ok(points[i-1].distanceTo(p)<.7)
    })
  }
})

test('The train has a continuous closed track with bounded gradients',()=>{
  assert.ok(rail.getLength()>190)
  close(rail.getPointAt(0).distanceTo(rail.getPointAt(1)),0)
  const h=rail.getTangentAt(0)
  assert.ok(h.dot(rail.getTangentAt(1))>.9999)
  for(let i=0;i<640;i++){
    const p=rail.getPointAt(i/640)
    assert.ok(rim(p.x,p.z)<.95)
    assert.ok(Math.abs(rail.getTangentAt(i/640).y)<.15)
  }
})

test('Landing places stay reachable even for destinations outside the island or on water',()=>{
  for(const [x,z] of [[0,0],[-2,-33],[59,44],[-46,9],[8,47],[13,-20]]){
    const p=nav.meadow(x,z)
    assert.ok(p&&nav.valid(p.x,p.z,.626)&&p.y>.53)
    assert.ok(nav.route(home,p.x,p.z).length)
    assert.ok(!['wood','rail'].includes(land.floor(p.x,p.z).kind))
  }
})

test('Collision shapes support circles and oriented boxes without restricting their empty corners',()=>{
  const space=Object.create(land)
  space.obstacles=[]
  space.block(-4,13,.6)
  space.block(2,16,5,.5,Math.PI*.25)
  const move=new Navigation(space)
  assert.equal(move.blocked(-4.74,13),true)
  assert.equal(move.blocked(-4.95,13),false)
  assert.equal(move.blocked(3.6,14.4),true)
  assert.equal(move.blocked(3.6,17.6),false)
  const p=vec(0,land.y(0,16),16)
  move.move(p,4,0)
  assert.ok(p.x<1.6)
  assert.equal(move.blocked(p.x,p.z),false)
})

test('Season changes start locally and preserve the exact interrupted landscape',()=>{
  const front=new BloomFront()
  front.begin(vec())
  front.update(0,.31)
  const center=(64+64*128)*4,edge=(64+116*128)*4
  assert.ok(front.image[center]>236)
  assert.equal(front.image[edge],0)
  const before=front.image.slice()
  front.begin(home)
  front.update(3,0)
  assert.deepEqual(front.image,before)
  front.update(3,.52)
  for(let i=0;i<front.image.length;i+=4){
    close(front.image[i]+front.image[i+1]+front.image[i+2]+front.image[i+3],255,2)
  }
  front.update(3,1)
  for(let i=3;i<front.image.length;i+=4)assert.equal(front.image[i],255)
})

test('Autumn opens the game and transitions are stable through midnight',()=>{
  const w=new Weather()
  assert.equal(w.weather,2)
  close(w.hour,15.5)
  w.change(1)
  w.update(2.3)
  const mid=w.weights.slice()
  w.change(3)
  w.update(0)
  assert.deepEqual(w.weights,mid)
  w.update(5.2)
  assert.deepEqual(w.weights,[0,0,0,1])
  w.setHour(23.98,true)
  assert.ok(w.dark>.97)
  w.update(2)
  assert.ok(w.hour>=0&&w.hour<.1)
  assert.ok(w.dark>.97)
  const goals=[5.9,10.6,15.5,18.45,22.6,5.9]
  for(const hour of goals){
    w.advance()
    close(w.targetHour%24,hour)
    for(let j=0;j<100;j++)w.update(.07)
    close(w.hour,hour,.18)
    close(w.u.sun.value.length(),1)
  }
})

test('Each of the four scores has a complete, repeatable performance and a varied reprise',()=>{
  assert.equal(pieces.length,4)
  const names=new Set()
  for(const [i,piece] of pieces.entries()){
    const take=compose(i)
    assert.deepEqual(take,compose(i))
    assert.notDeepEqual(take.notes,compose(i,1).notes)
    assert.equal(take.title,piece.title)
    assert.ok(take.duration>95&&take.notes.length>450)
    assert.ok(piece.lead.every(line=>line.split(' ').length===piece.pulses))
    names.add(take.title)
    for(const [j,e] of take.notes.entries()){
      assert.ok(e.time>=0&&e.time<=take.duration)
      assert.ok(!j||e.time>=take.notes[j-1].time)
      assert.ok(e.length>0&&e.gain>0&&e.gain<1&&e.key>0&&e.key<128&&Math.abs(e.pan)<=1)
    }
  }
  assert.equal(names.size,4)
})
