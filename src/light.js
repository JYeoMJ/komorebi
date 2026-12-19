import * as T from 'three'
import {cos,mix,vec,noise,fbm,sin,smooth,clamp,random,toRGB,norm,min,mod,floor} from './math.js'

export const color=hex=>vec(...toRGB(hex)).multiplyScalar(1/255)
const seasonal=(...hexes)=>hexes.map(color)
const colors={
 top:seasonal('6199e3','2f90d1','419cdb','6993cc'),
 horizon:seasonal('ffebd9','fff2cd','ffe2ac','ffe4d7'),
 haze:seasonal('e6d8ec','b4deeb','ffd9a2','e6e7ff'),
 skyFill:seasonal('b7b4cf','a2bacb','c4b0ac','abb7df'),
 direct:seasonal('85715c','8c794d','9f6e3d','756c5a'),
 water:seasonal('339baf','078fa7','278e9d','4f9caf'),
 shallow:seasonal('85daca','63debe','8ed1aa','afe4eb'),
 grassA:seasonal('8ec65d','56ac4a','80a348','c2d8ee'),
 grassB:seasonal('c2d967','99d647','deb14c','fff9f7'),
 soil:seasonal('deb68a','e0b87a','e5ae74','bba99f'),
}
const dusk={top:'5456a2',horizon:'ff9b61',haze:'f39376',skyFill:'ad87ac',direct:'b56224',water:'465f89',shallow:'8e9e94'}
const night={top:'0b1541',horizon:'8878af',haze:'475893',skyFill:'575897',direct:'23416b',water:'243561',shallow:'497598'}
for(const preset of [night,dusk])for(const k in preset)preset[k]=color(preset[k])
export function textureNoise(){
 const n=256,arr=new Uint8Array(n*n*4),r=random(12345)
 const tile=(x,y,f)=>{
  const u=x/n,v=y/n
  return mix(mix(noise(u*f,v*f),noise((u-1)*f,v*f),u),mix(noise(u*f,(v-1)*f),noise((u-1)*f,(v-1)*f),u),v)
 }
 for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++){
  arr[i++]=r(256)
  arr[i++]=clamp(.5+.57*tile(k,j,19)+.22*tile(k,j,43)+.12*tile(k,j,95))*255
  arr[i++]=clamp(.5+.68*tile(k,j,9)+.22*tile(k,j,18)+.11*tile(k,j,48))*255
  arr[i++]=r(256)
 }
 const tex=new T.DataTexture(arr,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
export const uniform=value=>({value})
// The frontier is stored as a little field of local season weights. A second
// request can start from the exact transition in progress at every point.
const GRID=128
export class BloomFront {
 constructor(){
   const bytes=GRID*GRID*4
   this.image=new Uint8Array(bytes)
   this.previous=new Uint8Array(bytes)
   this.delay=new Float32Array(GRID*GRID)
   this.texture=new T.DataTexture(this.image,GRID,GRID)
   this.texture.minFilter=this.texture.magFilter=T.LinearFilter
   this.origin=vec()
   this.fill(2)
 }
 fill(season){
   this.image.fill(0)
   for(let i=season;i<this.image.length;i+=4)this.image[i]=255
   this.texture.needsUpdate=true
 }
 begin(origin){
   this.previous.set(this.image)
   this.origin.copy(origin)
   this.extent=47+norm(origin.x,origin.z)
   for(let j=0,k=0;j<GRID;j++)for(let i=0;i<GRID;i++,k++){
     const x=(i+.5)*100/GRID-50,z=(j+.5)*100/GRID-50
     const d=norm(x-origin.x,z-origin.z)
     const v=fbm(x*.114,z*.126)*.062+.012*noise(x*.288,z*.316)
     this.delay[k]=clamp(.662*d/this.extent+v*smooth(0,10,d),0,.68)
   }
 }
 update(season,phase){
  const {image,previous,delay}=this
  for(let i=0,k=0;i<delay.length;i++,k+=4){
   const f=smooth(0,.32,phase-delay[i])
   for(let s=0;s<4;s++)image[k+s]=Math.round(mix(previous[k+s],s===season?255:0,f))
  }
  this.texture.needsUpdate=true
 }
}
export class Weather {
 constructor(){
   this.front=new BloomFront()
   const u=this.u={
    shower:uniform(vec()),localMap:uniform(this.front.texture),shifting:uniform(0),nextWeather:uniform(new T.Vector4(0,0,1,0)),
    grassLo:uniform(colors.grassA),grassHi:uniform(colors.grassB),earthTone:uniform(colors.soil),
    t:uniform(0),season:uniform(new T.Vector4(0,0,1,0)),night:uniform(0),twilight:uniform(0),
    firelight:uniform(vec()),sun:uniform(vec(-.72,.9,-.38).normalize()),orbDir:uniform(vec()),moonDir:uniform(vec()),overview:uniform(0),wind:uniform(1),
    player:uniform(vec()),pocket:uniform(vec()),trainHead:uniform(vec()),trainDir:uniform(vec()),prow:uniform(vec()),glowVolume:uniform(null),landMap:uniform(null),noiseMap:uniform(textureNoise()),pigments:uniform(null),
    shadowMat:uniform(new T.Matrix4()),shadeMap:uniform(null),actorMat:uniform(new T.Matrix4()),actorDepth:uniform(null),mirror:uniform(0),fadeEnable:uniform(1),
    focus:uniform(14),focusPt:uniform(vec()),screen:uniform(new T.Vector2()),leafMap:uniform(null),stampMap:uniform(null),
    reflectMap:uniform(null),reflectMat:uniform(new T.Matrix4()),lens:uniform(new T.Vector2(.1,450))
   }
   for(const k in colors)u[k]=uniform(vec())
   this.time=0;this.hour=15.5;this.targetHour=15.5
   this.weather=2;this.start=[0,0,1,0];this.weights=[0,0,1,0];this.blend=1;this.sunset=0;this.dark=0;this.gust=0
   this.update(0)
 }
 change(index,instant=false){
   this.weather=(index+4)%4
   this.start=this.weights.slice()
   this.blend=instant?1:0
   this.u.nextWeather.value.set(0,0,0,0).setComponent(this.weather,1)
   if(instant){this.front.fill(this.weather);this.update(0)}
   else this.front.begin(this.u.player.value)
 }
 setHour(hour,instant=false){
   this.targetHour=hour
   if(instant)this.hour=hour
   this.update(0)
 }
 advance(){
   const h=mod(this.targetHour,24)
   const next=[5.9,10.6,15.5,18.45,22.6].find(x=>x>h+.4)??29.9
   this.targetHour+=next-h
 }
 update(dt){
   this.time+=dt
   const speed=this.hour<5.8||this.hour>19.6?.022:.012
   this.targetHour+=dt*speed
   this.hour+=dt*speed
   this.hour=mix(this.hour,this.targetHour,1-Math.exp(-dt*.93))
   if(this.hour>=24){const jump=24*floor(this.hour/24);this.hour-=jump;this.targetHour-=jump}
   const h=this.hour
   const u=this.u
   if(this.blend<1){
     this.blend=clamp(this.blend+dt*.196)
     if(this.blend===1)this.front.fill(this.weather)
     else this.front.update(this.weather,this.blend)
   }
   u.shifting.value=this.blend<1?1:0
   this.gust=sin(this.blend*Math.PI)
   const k=smooth(0,1,this.blend)
   for(let i=0;i<4;i++)this.weights[i]=mix(this.start[i],i===this.weather?1:0,k)
   u.season.value.fromArray(this.weights)
   u.t.value=this.time
   const edge=Math.abs(h-12.06)
   const twilight=this.sunset=u.twilight.value=smooth(4.2,6.37,edge)
   const dark=this.dark=u.night.value=smooth(6.21,7.92,edge)
   u.wind.value=1+.36*sin(this.time*.72)+.13*sin(this.time*1.31)+this.gust*1.77
   const signedTime=h-12
   const elevation=.763*cos(min(9,edge)*.2378)
   const nightAngle=(h<12?h+24:h)-24
   const moonH=.067+.236*smooth(6.04,.16,Math.abs(nightAngle))
   const lateral=-.431*clamp(signedTime/4.15,-1,1)
   u.orbDir.value.set(lateral,elevation,-1).normalize()
   u.moonDir.value.set(-.122*nightAngle,moonH-.029,-1).normalize()
   const sunH=mix(1.489,.409,smooth(.43,6.325,edge))
   u.sun.value.set(mix(-.763*clamp(signedTime/3.51,-1,1),-.612*clamp(nightAngle/4.41,-1,1),dark),mix(sunH,.951,dark),-.398).normalize()
   for(const [name,list] of Object.entries(colors)){
    const v=u[name].value.set(0,0,0)
    for(let i=0;i<4;i++)v.addScaledVector(list[i],this.weights[i])
    if(dusk[name])v.lerp(dusk[name],twilight).lerp(night[name],dark)
   }
 }
}

export const common=`
precision highp float;
precision highp sampler2DShadow;
uniform vec4 season,nextWeather;
uniform sampler2D localMap;
uniform float shifting;
vec4 seasonAt(vec2 p){
 if(shifting<.5)return season;
 vec4 state=texture(localMap,p*.01+.5);
 return state/max(.1,dot(state,vec4(1.)));
}
float frontLight(vec4 weights){
 float progress=dot(nextWeather,weights);
 float pulse=1.-abs(progress*2.-1.);
 return pulse*pulse*shifting;
}
vec3 seasonColor(vec4 k,vec3 tones[4]){
 return tones[0]*k.x+tones[1]*k.y+tones[2]*k.z+tones[3]*k.w;
}
uniform float t, overview, night, twilight, mirror, focus, wind, fadeEnable;
uniform vec3 bough,shower;
uniform float shake;
uniform vec3 sun, orbDir, moonDir, top, horizon, haze, skyFill, direct, water, shallow, player, focusPt;
uniform vec2 screen, lens;
uniform sampler2D noiseMap, landMap;
uniform mat4 shadowMat;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
vec2 landUV(vec2 xz){return xz*(.01*512./513.)+.5;}
float hash(vec2 v){
 vec3 p=fract(vec3(v.xyx)*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float ign(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 bySeason(vec3 a,vec3 b,vec3 c,vec3 d){return a*season.x+b*season.y+c*season.z+d*season.w;}
float wave(vec3 p){return sin(p.x*.86+p.z*.54+t*1.64)+.55*sin(p.z*1.43+t*2.54+p.y*.34);}
float fogFactor(vec3 p){
 float d=max(0.,distance(cameraPosition,p)-max(6.,focus*.91));
 float f=1.-exp(-d*(.00575+twilight*.0036)*(1.-overview*.73)-d*d*.000075*(1.-overview));
 float edge=length(p.xz/vec2(47.,43.));
 f+=smoothstep(.78,1.05,edge)*.19*(1.-overview);
 return sat(f+smoothstep(8.,19.,p.y)*.075);
}
vec3 fog(vec3 rgb,vec3 p){
 float f=fogFactor(p);
 vec3 m=mix(haze,mix(haze,top,.56),smoothstep(3.,16.,p.y));
 return mix(rgb,m,f);
}
`
export const lit=common+`
uniform highp sampler2DShadow shadeMap,actorDepth;
uniform mat4 actorMat;
uniform highp sampler3D glowVolume;
uniform vec3 firelight,pocket,trainHead,trainDir,prow;
float lamplight(vec3 p,vec3 n){
 if(twilight<.08)return 0.;
 vec4 candle=texture(glowVolume,(p+vec3(50.,3.125,50.))*vec3(.01,.04,.01));
 float weight=candle.a*(.532+.605*max(-.42,dot(n,candle.xyz*2.-1.)));
 vec3 dir=pocket-p;
 float d2=dot(dir,dir);
 if(d2<10.)weight+=(.525+.27*dot(n,dir*inversesqrt(d2+.33)))*(1.-smoothstep(2.,10.,d2))/(.99+d2*.816);
 vec3 beam=p-trainHead;
 float cone=dot(beam,trainDir);
 if(cone>0.&&cone<6.){
    float d=length(beam-cone*trainDir);
    weight+=(1.-smoothstep(.36,1.048+cone*.276,d))*(1.-smoothstep(.1,6.,cone))*.868;
 }
 vec3 boat=prow-p;
 float d=dot(boat,boat);
 weight+=.529*(1.-smoothstep(.1,7.,d))/(.745+d*.58);
 return weight*smoothstep(.08,1.,twilight)*(.543+.36*night);
}
float shade(vec3 p,vec3 n) {
 vec3 proj=(shadowMat*vec4(p+n*.029,1.)).xyz*.5+.5;
 if(max(abs(proj.x-.5),abs(proj.y-.5))>.494)return 1.;
 proj.z-=.00024;
 vec2 d=vec2(.00043,0.);
 float sh=0.;
 for(int i=0;i<9;i++){
   sh+=texture(shadeMap,proj+vec3(d*sqrt(float(i)+.35),0.));
   d=mat2(-.73737,.67549,-.67549,-.73737)*d;
 }
 float value=sh/9.;
 if(overview<.966&&mirror<.5){
   vec3 coord=(actorMat*vec4(p+n*.017,1.)).xyz*.5+.5;
   float d=max(abs(coord.x-.5),abs(coord.y-.5));
   if(d<.5){
     vec2 axis=vec2(.00082,.000268);
     coord.z-=.000159;
     float dyn=texture(actorDepth,coord);
     for(int i=0;i<4;i++){
       dyn+=texture(actorDepth,coord+vec3(axis,0.));
       axis=vec2(-axis.y,axis.x);
     }
     value=min(value,mix(1.,.2*dyn,(1.-smoothstep(.409,.5,d))*(1.-overview)));
   }
 }
 return value;
}
vec3 lighting(vec3 p,vec3 n,vec3 albedo,float light,float scatter,float gloss){
 vec3 eye=normalize(cameraPosition-p);
 float incidence=dot(n,sun);
 float hemi=.77+.19*n.y+.055*n.x;
 float lambert=sat(incidence*.8+.24);
 lambert=mix(lambert,.67+.33*lambert,scatter);
 vec3 fill=skyFill*hemi;
 float shadeCloud=texture(noiseMap,p.xz*.014+vec2(-t*.00141,t*.00032)).b;
 float clear=mix(1.,.789,smoothstep(.503,.906,shadeCloud));
 clear*=1.-shower.x*.336;
 fill+=vec3(-.017,.017,.049)*shower.x;
 vec3 sunlit=direct*lambert*light*clear;
 float edge=pow(1.-sat(dot(n,eye)),3.);
 float rim=edge*sat(incidence+.1)*light;
 vec3 spec=direct*(gloss*pow(sat(dot(n,normalize(sun+eye))),24.)+rim*.36);
 spec+=direct*shower.y*(.061+.136*edge)*pow(sat(dot(n,normalize(sun+eye))),19.);
 vec3 bounce=vec3(.16,.092,.056)*(1.-night)*max(-n.y,0.);
 vec3 ambient=vec3(.026,.026,.045)+albedo*(fill+sunlit+bounce)+spec*light;
 ambient+=scatter*light*edge*direct*vec3(.25,.22,.17);
 ambient+=lamplight(p,n)*vec3(1.,.541,.265)*(.239+albedo*.91);
 ambient+=firelight*(.36+albedo*.81)*(.652+.35*n.y);
 return ambient;
}
`
