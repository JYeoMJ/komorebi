import * as T from 'three'
import {PI,sin,cos,vec,clamp} from './math.js'
import {MAT} from './kit.js'
import {sides,gold,brass,ink,white} from './ornaments.js'
const sea='74ceae 5cded5 59bfa8 81c5f3',fins='377c70',silk='fdf4d3',glow={kind:MAT.bright}
function head(b){
 b.ball(0,0,.038,.741,.636,.807,sea,0,glow)
 b.ball(0,-.157,.294,.708,.487,.798,silk)
 b.put('pillow',0,-.132,.963,.854,.552,.92,silk)
 b.ball(0,-.028,1.388,.356,.192,.187,fins)
 b.pea(0,-.396,1.107,.391,.127,.42,sea)
 b.pea(0,-.611,1.186,.131,.312,.131,white,[.416,0,0])
 b.ball(0,.53,.424,.171,.162,.194,gold,0,glow)
 const whiskers=[]
 for(const i of sides){
   const eye=b.at(.437*i,.136,.627,[0,.631*i,0])
   eye.ball(0,0,0,.173,.21,.083,'223641')
   eye.ball(.022,.057,.072,.043,.058,.029,white,0,glow)
   eye.pea(0,.245,-.03,.321,.075,.086,silk,[0,0,-.34*i])
   b.ball(.146*i,.014,1.549,.052,.046,.026,ink)
   b.pea(.672*i,.351,-.397,.221,.179,.59,sea,[.324,-.413*i,.3])
   const root=b.at(.355*i,.381,-.201)
   root.beam([0,0,0],[i*.229,.69,-.362],.119,gold,brass,'trunk')
   root.beam([i*.229,.69,-.362],[i*.386,.98,-.935],.086,gold,brass,'trunk')
   root.beam([i*.234,.714,-.378],[i*.221,1.176,-.434],.086,gold,brass,'stem')
   root.beam([i*.362,.932,-.802],[i*.63,1.19,-.866],.056,gold,brass,'stem')
   b.pea(.651*i,-.018,-.058,.223,.296,.647,white,[.32,-i*.611,0])
   b.pea(.661*i,-.234,-.231,.237,.26,.816,sea,[.062,-i*.381,0],glow)
   b.pea(.561*i,-.392,-.272,.246,.216,.854,silk,[-.302,-i*.369,0])
   let fin=b.joint(.289*i,-.092,1.309)
   for(let j=0;j<13;j++){
      fin.beam([0,0,0],[i*.212,.018,0],.027*(1-j/17),gold,glow)
      whiskers.push({node:fin.node,i,j})
      fin=fin.joint(.211*i,.018,0)
   }
 }
 return whiskers
}
function foot(b,i){
 const k=b.at(.217*i,-.108,.086)
 k.beam([0,0,0],[.494*i,-.453,-.488],.147,sea,glow,'trunk')
 k.beam([.494*i,-.453,-.488],[.74*i,-.826,-.106],.098,silk,glow)
 k.pea(.742*i,-.849,-.018,.14,.118,.219,silk)
 for(let j=-1;j<=1;j++)k.put('cone',.745*i+.07*j,-.838,.156,.063,.266,.049,gold,[PI/2,.213*j,0],brass)
}
export class Guardian{
 constructor(world){
   this.world=world;this.dormant=true
   const {kit}=world
   const root=kit.root.joint()
   const n=37
   this.chain=[]
   for(let i=0;i<n;i++){
     const b=root.joint()
     if(i===0)this.whiskers=head(b)
     else {
       const s=1-.842*Math.pow(i/(n-1),2.492)
       const k=b.at(0,0,0,0,[s,s,1])
       k.ball(0,0,0,.449,.444,.414,sea,0,glow)
       k.pea(0,-.167,.04,.42,.328,.439,silk,0,glow)
       k.pea(0,.424,-.121,.126,.276,.148,i%4?fins:gold,[-.787,0,0],glow)
       for(const j of sides){
        k.pea(.346*j,.127,-.136,.111,.132,.372,i%3===1?silk:'72d7b9',[.128,-j*.288,0],glow)
        if(i===5||i===22)foot(b,j)
       }
       if(i===n-1){
        for(let j=-2;j<=2;j++)b.pea(j*.161,0,-.477,.171,.141,.816,j%2?gold:sea,[-.31*j,-.311*j,0],glow)
       }
     }
     this.chain.push(b.node)
   }
   this.root=root.node;this.root.scale.setScalar(.000001)
   this.path=new T.CatmullRomCurve3([
    [-3.95,-1.37,-1.625],[-3.99,1.75,-3.53],[-1.14,7.883,-5.7],[3.6,9,-7.1],[10,11.6,-6],
    [22,15.6,-15.57],[17.4,21,-25],[0,18.5,-22],[-8,15.5,-19],[-17.2,13.49,-11.4],[-22,15.286,.36],[-11,11.43,4.11],
    [-2.67,9.67,.086],[9.21,8.864,-6.86],[14.89,8.42,6.18],[11.19,12.941,16.6],[1,11.493,21.06],
    [-10,10.56,12.773],[-12.1,7.57,3.079],[-10,3.69,-2.73],[-5.894,1.721,-3.671],[-4.12,-1.38,-2.679]
   ].map(p=>vec(...p)))
   this.path.arcLengthDivisions=1200;this.length=this.path.getLength()
   world.updates.push(dt=>this.update(dt))
   world.specialFX.push(fx=>this.sparkles(fx))
 }
 fly(){
   if(!this.dormant)return
   this.dormant=false;this.age=0
   this.root.scale.setScalar(1)
   this.world.sfx.play('spirit')
   this.world.sfx.play('splash')
   this.world.effects.burst(vec(-4,.4,-2),74,'flare')
 }
 update(dt){
   if(this.dormant)return
   this.age+=dt
   const t=this.age
   const d=t*7.526,n=this.chain.length
   if(d>this.length+n*.48){
     this.dormant=true;this.root.scale.setScalar(.000001)
     this.world.sfx.play('bell',vec(-3.831,1,-1.873))
     this.world.effects.burst(vec(-3.877,.69,-2),42,'leaves')
     return
   }
   for(let j=0;j<n;j++){
     const u=clamp((d-.462*j)/this.length)
     const f=this.chain[j],p=this.path.getPointAt(u),v=this.path.getTangentAt(u)
     const a=t*3.375-j*.393
     f.position.copy(p)
     f.position.x+=.365*cos(a)*v.z;f.position.z-=.365*cos(a)*v.x
     f.position.y+=.74*sin(a+.216)
     f.rotation.set(-Math.asin(clamp(v.y,-1,1))-.211*cos(a),Math.atan2(v.x,v.z)-.239*sin(a),sin(t*2.34-j*.211)*.354,'YXZ')
     f.scale.setScalar(u<.002||u>.997?.000001:1.147)
   }
   for(const {node,i,j} of this.whiskers){
     node.rotation.y=i*(j===0?.42:.132-.094*cos(j*.46-t*3))
     node.rotation.z=i*(j===0?.012:.163*cos(j*.641-t*3.27))
   }
 }
 sparkles(fx){
   if(this.dormant)return
   for(let j=0;j<this.chain.length;j++){
     const p=this.chain[j].position
     if(p.y<0)continue
     fx.luminous.add(0,p.x,p.y,p.z,j?2.152:4.66,j?2.15:4.71,.853,1,.775,.384)
     for(let k=0;k<4;k++){
       const a=j*3.472+k*32.321+this.age*2.29
       fx.luminous.add(11,p.x+sin(a)*1.21,p.y+sin(5*a)*.74,p.z+cos(a)*.835,.177,.182,1,.911,.578,.57+.322*sin(a))
     }
   }
 }
}
