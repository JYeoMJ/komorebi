import * as T from 'three'
import {common,lit} from './light.js'

const inputs=`
attribute vec4 mx,my,mz,finish,anchor,life;
attribute vec3 tint;
uniform sampler2D pigments, visibleParts;
varying vec3 P,N,C;
varying vec2 st;
varying vec4 info,climate;
varying float outsideTunnel;

vec3 pigment(float f,vec4 climate){
 int i=int(f+.5);
 return texelFetch(pigments,ivec2(0,i),0).rgb*climate.x+
        texelFetch(pigments,ivec2(1,i),0).rgb*climate.y+
        texelFetch(pigments,ivec2(2,i),0).rgb*climate.z+
        texelFetch(pigments,ivec2(3,i),0).rgb*climate.w;
}
`
const solidVert=common+inputs+`
void main(){
  mat3 basis=mat3(mx.xyz,my.xyz,mz.xyz);
  vec3 origin=vec3(mx.w,my.w,mz.w);
  vec3 scale2=mx.xyz*mx.xyz+my.xyz*my.xyz+mz.xyz*mz.xyz;
  climate=seasonAt(origin.xz);
  float bloom=dot(life,climate);
  vec3 vertex=position;
  float kind=finish.z;
  float cut=1.;
  #ifndef DEPTH
  if(anchor.w>0.&&fadeEnable>.5&&mirror<.5&&overview<.2){
    cut=texelFetch(visibleParts,ivec2(int(anchor.w+.5),0),0).r;
  }
  #endif
  if(bloom<.008||cut<.005){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 p=origin+(vertex*bloom)*basis;
  #ifndef DEPTH
  if(finish.w!=0.){
    float sway=wave(p)*wind*finish.w;
    if(kind==2.||kind==22.){
      vec2 diff=p.xz-player.xz;
      float touch=1.-smoothstep(.14,.83,length(diff));
      p.xz+=diff*touch*uv.y*.81;
      p.y-=touch*.072*uv.y;
      sway*=uv.y;
    }
    if(kind==21.)sway*=1.-uv.y;
    if(shake!=0.&&(kind==1.||kind==11.||kind==16.)){
      float reach=smoothstep(3.88,.55,length(p.xz-bough.xz))*smoothstep(.32,2.783,p.y-bough.y);
      sway+=shake*reach*.263;
    }
    p+=vec3(1.,.24,.36)*sway;
  }
  #endif
  outsideTunnel=anchor.w<0.?dot(p.xz,anchor.xy)+anchor.z:1.;
  P=p;st=uv;
  N=normalize((normal/max(scale2,vec3(.0000001)))*basis);
  C=pigment(finish.x,climate)*finish.y*tint;
  info=vec4(kind,cut,position.y,finish.w);
  #ifdef BENEATH
  // At the air-water boundary the submerged side appears a little shallower.
  vec3 waterEye=normalize(cameraPosition-p);
  p.y*=mix(.33,.754,abs(waterEye.y));
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

const solidFrag=lit+`
varying vec3 P,N,C;
varying vec4 info,climate;
varying float outsideTunnel;
varying vec2 st;
uniform sampler2D leafMap,stampMap;
void main(){
 if(mirror>.5&&P.y<-.06)discard;
 if(outsideTunnel<0.)discard;
 if(info.y<.998&&ign(gl_FragCoord.xy)>info.y)discard;
 vec3 n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 float kind=info.x;
 vec3 col=C;
 float scatter=0.,gloss=.039,ao=1.,alpha=1.;
 #ifdef LEAF
   vec2 uv=vec2(fract(st.x),st.y)*.5;
   vec4 autumn=texture(leafMap,uv+vec2(step(1.1,st.x)*.5,.5));
   vec4 spring=texture(leafMap,uv+vec2(.5,0.));
   vec4 summer=texture(leafMap,uv);
   vec4 leaf=spring*climate.x+summer*climate.y+autumn*(climate.z+climate.w);
   if(leaf.a<.164)discard;
   alpha=smoothstep(.173,.728,leaf.a);
   col*=mix(leaf.rgb,vec3(.808),.41)*1.195;
   n=normalize(n+vec3(-.21,.74,.04));
   scatter=.468;
 #endif
 #ifdef PATTERN
   vec4 tex=texture(stampMap,st);
   if(tex.a<.43)discard;
   col*=tex.rgb;
 #endif
 if(kind==1.||kind==16.){
   float tuft=texture(noiseMap,(P.xz+P.y*vec2(.42,.71))*.17).g;
   float fade=smoothstep(-.75,.93,info.z+.29*tuft);
   float dapple=texture(noiseMap,(P.xz+P.y*vec2(.36,.81))*.406).g;
   col*=mix(.87+.19*smoothstep(.36,.43,dapple)+.11*tuft,1.,climate.w);
   col*=mix(vec3(.66,.52,.64),vec3(1.13,1.17,1.08),fade)*(.92+.18*tuft);
   scatter=.42;gloss=.014;
   if(kind==16.)col=mix(col,vec3(.96,.978,1.),smoothstep(.18,.54,n.y+(tuft-.5)*.63)*climate.w);
 }
 if(kind==2.||kind==12.||kind==22.){
   n=normalize(n*.44+vec3(0.,.97,0.));
   scatter=.35;gloss=0.;
   ao=.72+.28*st.y;
 }
 if(kind==3.)gloss=1.15;
 if(kind==4.||kind==7.||kind==8.||kind==9.||kind==20.){
   vec3 speck=texture(noiseMap,(P.xz+P.y*vec2(.36,1.))*.28).rgb;
   if(kind==4.){
     float moss=smoothstep(.73,.91,n.y+speck.b*.47-.21)*smoothstep(.32,.64,speck.g)*.68;
     col=mix(col,bySeason(vec3(.49,.62,.22),vec3(.29,.52,.15),vec3(.58,.55,.18),vec3(.64,.74,.78)),moss);
     col*=.88+.21*speck.g;
   }
   if(kind==7.)col*=.941+.104*speck.r;
   if(kind==8.||kind==20.)gloss=.24;
   if(kind==8.){
    float tileBand=(1.-smoothstep(.11,.45,fwidth(st.x)))*step(1.15,abs(st.x)+abs(st.y));
    col*=1.+tileBand*(.125*cos(st.x*6.283)-.108*smoothstep(.87,1.,fract(st.y)));
   }
   if(kind!=7.&&kind!=20.)col=mix(col,vec3(.963,.982,1.),smoothstep(.28,.64,n.y+.32*(speck.b-.54))*climate.w*.98);
 }
 if(kind==24.){
   // Nested seigaiha arcs in the lacquer under the valley.
   vec2 coord=vec2(st.x,1.-st.y);
   float lacquer=0.;
   for(int i=0;i<3;i++){
    vec2 local=vec2(fract(coord.x-float(i)*.5)-.5,coord.y+.381-float(i)*.347);
    float d=length(local*vec2(2.,1.));
    float w=max(.013,fwidth(d)*.57);
    float arc=1.-smoothstep(.024,.024+w,min(min(abs(d-.529),abs(d-.697)),abs(d-.846)));
    lacquer=mix(lacquer,arc,smoothstep(.858+w,.841-w,d)*step(.0,local.y));
   }
   col=mix(col,vec3(.98,.69,.275),lacquer*.791*(1.-smoothstep(.45,1.2,fwidth(st.x))));
   gloss=.417;
 }
 if(kind==15.)scatter=.28;
 if(kind==17.)gloss=0.;
 float sh=shade(P,n);
 vec3 rgb=lighting(P,n,col,sh,scatter,gloss)*ao;
 if(kind==1.||kind==11.||kind==16.){
    float bright=sat(dot(n,sun)*.726+.51)*sh;
    float scatterEdge=pow(1.-sat(dot(n,normalize(cameraPosition-P))),2.);
    rgb+=vec3(.19,.062,.004)*scatterEdge*(1.-night)*(.41+.59*bright);
    rgb.g+=.069*bright*climate.z;
    rgb.r+=.054*bright*climate.z;
    rgb*=1.-.053*climate.y-.067*climate.w;
    rgb=mix(rgb,rgb*vec3(.862,.817,.862)+vec3(.071,.023,.04),climate.x);
    vec3 rose=max(vec3(0.),rgb-.775);
    rgb=min(rgb,vec3(.775))+.27*(1.-exp(-rose*3.89));
    rgb+=vec3(.031,.015,.04)*(1.-bright)*(1.-.66*night);
 }
 if(kind==5.||kind==6.||kind==18.){
   float glow=kind==6.?(.87+.42*night+.28*twilight):kind==18.?.72:.12+.9*twilight+.18*night;
   rgb=mix(rgb,col*vec3(1.4,1.04,.78),glow);
 }
 if((kind==24.||kind==3.||kind==20.)&&P.y< -3.13)rgb+=col*vec3(.265,.184,.176);
 if(kind==25.){
   rgb+=col*vec3(.226,.164,.091)*(.98-.12*sh);
   rgb*=.977+.046*mod(floor(P.x*29.13+P.z*32.12),2.);
 }
 if(kind==23.){
   vec3 window=mix(vec3(.964,.471,.195),vec3(1.,.867,.464),.5+.5*sin(P.x*2.47+P.z*2.62+P.y*.834));
   rgb=mix(rgb,window,smoothstep(.67,.948,twilight)*(.81+night*.246));
 }
 if(kind==10.){
  vec3 stone=mix(vec3(.277,.443,.653),vec3(.574,.68,.827),sat(n.y*.4+dot(n,sun)*.67));
  vec3 ice=mix(vec3(.719,.801,.943),vec3(1.,.987,.944),sat(.211+dot(n,sun)*1.25));
  ice*=mix(vec3(1.033,.992,1.),vec3(1.,.713,.62),twilight);
  ice=mix(ice,vec3(.487,.583,.796),night);
  rgb=mix(stone*skyFill*vec3(1.16,1.23,1.284),ice,smoothstep(.055,.932,col.r));
  rgb=mix(rgb,mix(haze,top,.267),.055+.19*smoothstep(15.,4.,P.y));
 }
 if(kind==13.)rgb=mix(haze,horizon*1.18,n.y*.35+.5);
 rgb+=vec3(.168,.121,.084)*frontLight(climate);
 gl_FragColor=vec4(fog(rgb,P),alpha);
}
`
const fishFrag=lit+`
varying vec3 P,N,C;
void main(){
 if(P.y>.017)discard;
 vec3 n=normalize(N);
 float sh=shade(P,n),deep=sat(-P.y*2.042);
 vec2 w=texture(noiseMap,P.xz*.439+vec2(t*.162,t*.19)).rb;
 float stripe=smoothstep(.19,.026,abs(w.x-w.y))*.157;
 vec3 scales=C*(1.-deep*.072)+vec3(.87,.97,1.)*stripe;
 vec3 fish=lighting(P,n,scales,sh,.19,.155);
 gl_FragColor=vec4(mix(fish,water*skyFill,.034+.339*deep),.944-.414*deep);
}`

const landVert=`
varying vec3 P,N;
void main(){
 P=position;N=normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const landFrag=lit+`
varying vec3 P,N;
uniform vec3 grassLo[4],grassHi[4],earthTone[4];
void main(){
 if(mirror>.5&&P.y<-.07)discard;
 vec3 n=normalize(N);
 vec2 uv=P.xz;
 vec4 climate=seasonAt(uv);
 vec3 grassA=seasonColor(climate,grassLo),grassB=seasonColor(climate,grassHi),soil=seasonColor(climate,earthTone);
 vec4 field=texture(landMap,landUV(uv));
 vec4 small=texture(noiseMap,uv*.39);
 vec3 mid=texture(noiseMap,uv*.101).rgb;
 vec3 large=texture(noiseMap,uv*.028).rgb;
 float detail=mid.b*.55+mid.g*.32+small.b*.14;
 float patches=smoothstep(.14,.96,large.b*.55+large.g*.23+detail*.42);
 vec3 grass=mix(grassA,grassB,patches)*(.789+detail*.23+small.r*.057);
 vec3 dirt=soil*(.89+.16*small.b+mid.g*.154);
 float pathNoise=(small.g-.5)*.125+(mid.g-.5)*.144+(small.r-.5)*.044;
 float path=1.-smoothstep(.423,.567,field.r+pathNoise);
 float track=1.-smoothstep(.265,.458,field.a+pathNoise);
 grass=mix(grass,dirt,path*(1.-climate.w*.4));
 grass=mix(grass,mix(vec3(.52,.424,.34),vec3(.70,.738,.78),climate.w)*(.83+.33*small.r),track);
 vec3 cliffTex=texture(noiseMap,vec2((P.x+P.z)*.067,P.y*.214)).rgb;
 float strat=sin(P.y*10.+cliffTex.b*3.+mid.b*3.)*.5+.5;
 vec3 cliff=mix(vec3(.37,.328,.32),vec3(.583,.526,.436),cliffTex.g*.6+strat*.23+mid.g*.27);
 cliff=mix(cliff,grass*.77,smoothstep(.47,.92,n.y+.27*(mid.g-.5)));
 float rock=smoothstep(.0,.3,.89-n.y+(detail-.5)*.33);
 vec3 col=mix(grass,cliff,rock);
 float beach=smoothstep(.85,.14,P.y+(large.g-.5)*.4);
 col=mix(col,dirt*1.033,beach*smoothstep(.37,.84,n.y));
 col=mix(col,cliff,1.-smoothstep(-.95,-.05,P.y));
 float sh=shade(P,n);
 vec3 rgb=lighting(P,n,col,sh,.08,.01);
 if(shower.y>.002&&n.y>.7){
   float darken=shower.y*smoothstep(.7,.97,n.y)*(.338+.66*path);
   float pools=smoothstep(.625,.711,mid.r*.44+small.g*.14+large.g*.64)*path;
   float angle=1.-sat(dot(n,normalize(cameraPosition-P)));
   vec3 sky=mix(horizon,top,.491);
   rgb*=1.-.216*darken;
   rgb=mix(rgb,sky*.862,darken*pools*(.248+.578*angle));
 }
 rgb*=mix(vec3(.66,.576,.515),vec3(1.),smoothstep(-3.7,.94,P.y));
 rgb*=mix(vec3(.26,.18,.32),vec3(1.),field.b);
 rgb+=vec3(.168,.121,.084)*frontLight(climate);
 gl_FragColor=vec4(fog(rgb,P),1.);
}
`
function mat(u,vs,fs,defines={},side=T.FrontSide){
 const m=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,defines,side})
 m.defaultAttributeValues={...m.defaultAttributeValues,tint:[1,1,1]}
 return m
}
export function paint(u){
 const solid=mat(u,solidVert,solidFrag)
 const double=mat(u,solidVert,solidFrag,{},T.DoubleSide)
 const leaves=mat(u,solidVert,solidFrag,{LEAF:1},T.DoubleSide)
 leaves.alphaToCoverage=true
 const print=mat(u,solidVert,solidFrag,{PATTERN:1},T.DoubleSide)
 const beneath=mat(u,solidVert,fishFrag,{BENEATH:1})
 const ground=mat(u,landVert,landFrag)
 const depth=mat(u,solidVert,'void main(){gl_FragColor=vec4(1.);}',{DEPTH:1},T.DoubleSide)
 const movingDepth=mat(u,solidVert,'varying float outsideTunnel;void main(){if(outsideTunnel<0.)discard;gl_FragColor=vec4(1.);}',{DEPTH:1},T.DoubleSide)
 const groundDepth=mat(u,landVert,'void main(){gl_FragColor=vec4(1.);}',{},T.DoubleSide)
 return {solid,double,leaves,print,ground,beneath,depth,movingDepth,groundDepth,small:double,detail:solid,clouds:solid}
}
