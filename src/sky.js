import * as T from 'three'
import {common,lit} from './light.js'

const skyVert=`
varying vec3 dir;
void main(){
 vec3 d=vec3((position.x+projectionMatrix[2][0])/projectionMatrix[0][0],
 (position.y+projectionMatrix[2][1])/projectionMatrix[1][1],-1.);
 dir=d*mat3(viewMatrix);
 gl_Position=vec4(position.xy,1.,1.);
}`
const skyFrag=common+`
varying vec3 dir;
float clouds(vec2 p){
 vec3 n=texture(noiseMap,p).rgb;
 return .69*n.b+.24*n.g+.07*texture(noiseMap,p*3.).g;
}
void main(){
 vec3 d=normalize(dir);
 float y=d.y;
 float sep=length(d-orbDir),luna=length(d-moonDir);
 float nightSky=smoothstep(.08,.91,night);
 vec3 col=mix(horizon,top,pow(sat(y*2.96),.719));
 // Low banks of cumulus and small, higher silver edges above the ridge.
 vec2 cp=d.xz/(max(y,0.)+.146)*.153+vec2(t*.00084,0.);
 float f=clouds(cp)*.802+.198*clouds(cp*2.44+vec2(t*.00121,.127));
 float contours=clouds(cp+vec2(.008,-.012));
 vec3 gold=mix(horizon*1.112,vec3(1.,.994,.94),.527*(1.-twilight));
 vec3 billow=mix(mix(top,horizon,.63),gold,smoothstep(.136,-.071,contours-f));
 billow+=vec3(.07,.073,.083)*(1.-smoothstep(.52,.65,f))*(1.-nightSky);
 float cover=smoothstep(.492,.586,f)*smoothstep(.019,.147,y)*.876;
 col=mix(col,billow,cover*(1.-nightSky*.742));
 col=mix(col,mix(horizon,vec3(.445,.568,.712),.613)*(.907-.57*nightSky),shower.x*(.317+.384*cover));
 float day=1.-smoothstep(.02,.814,night);
 col+=vec3(1.,.648,.264)*(.491*exp(-sep*7.)+.682*exp(-sep*22.))*day;
 col=mix(col,vec3(1.,.993,.814),day*(1.-smoothstep(.033,.035,sep)));
 if(night>0.){
   vec2 xy=vec2(atan(d.x,-d.z)*24.,y*25.);
   float h=hash(floor(xy));
   vec2 pt=fract(xy)-.5;
   float k=length(pt);
   float sparkle=1.-smoothstep(.009,.084,k);
   sparkle+=.47*smoothstep(.046,.003,min(abs(pt.x),abs(pt.y)))*smoothstep(.176,.061,k)*step(.974,h);
   col+=nightSky*step(.87,h)*sparkle*(.724+.259*sin(t*2.+h*380.))*smoothstep(.013,.238,y);
   col+=nightSky*vec3(.164,.225,.354)*exp(-luna*10.);
   float moon=1.-smoothstep(.027,.0292,luna);
   float marbling=clouds((d.xy-moonDir.xy)*1.96);
   col=mix(col,vec3(.861,.936,1.)*(.988-.306*max(0.,marbling-.44)),nightSky*moon);
   // In the quiet hours of winter a faint curtain of light runs along the sky.
   if(season.w>.012){
    float height=.213+.071*sin(d.x*4.47+d.z+t*.09)+.029*sin(d.x*12.54-d.z*2.42-t*.121);
    float v=y-height;
    float light=exp(-abs(v)*mix(28.,9.,step(0.,v)))*(.66+.236*clouds(vec2(d.x*.894+t*.001,y*.2)));
    vec3 skybow=mix(vec3(.06,.441,.407),vec3(.44,.186,.529),smoothstep(.036,.186,v));
    col+=season.w*nightSky*skybow*light*(.433+.124*sin(d.x*133.+t*.57));
   }
   float interval=mod(t+26.,37.9);
   if(interval<1.52){
      float u=interval/1.52;
      vec2 trail=d.xy-vec2(.64-u*.969,.41-u*.327);
      float glint=length(trail);
      float line=length(trail-vec2(1.,.337)*clamp(dot(trail,vec2(1.,.337))*.898,0.,.248));
      float beam=exp(-line*642.)*exp(-glint*11.)+1.47*exp(-glint*143.);
      col+=vec3(.682,.886,1.)*beam*sin(3.14159*u)*nightSky*step(d.z,0.);
   }
 }
 // Pale double bow in the bright air as the shower breaks up.
 if(shower.z>.002&&d.z<-.1){
   float radius=length(d.xy-vec2(.018,-.489));
   float dist=(radius-.732)*41.;
   float spectrum=sat(.5+.5*dist);
   vec3 bright=.529+.428*cos(5.*spectrum+vec3(1.38,3.41,5.47));
   float softness=1.-smoothstep(.348,1.44,abs(dist));
   col=mix(col,bright*1.096+.098,shower.z*softness*.442);
   col+=shower.z*vec3(.063,.051,.026)*smoothstep(.781,.667,radius);
   float outside=1.-smoothstep(.008,.043,abs(radius-.801));
   col=mix(col,vec3(.79,.872,1.),shower.z*outside*.119);
 }
 // A ring of distant ridgelines, nearly dissolved in the evening light.
 float horizonLevel=-.039-.37*overview;
 vec2 q=normalize(d.xz)*.43;
 float h1=clouds(q*.777+vec2(.51,.82))*.228+clouds(q*2.37)*.041;
 float h2=clouds(q*1.47)*.209+clouds(q*4.34)*.036-.051;
 vec3 blue=mix(top,haze,.287);
 vec3 mist=mix(horizon,haze,.414);
 float farRidge=clouds(q*.655-vec2(.161,.418))*.261+clouds(q*2.12)*.079;
 col=mix(col,mix(mist,blue,.268),.654*(1.-smoothstep(horizonLevel+farRidge-.011,horizonLevel+farRidge+.008,y))*(1.-overview));
 col=mix(col,mix(haze,blue,.39),.72*(1.-smoothstep(horizonLevel+h1-.006,horizonLevel+h1+.009,y))*(1.-overview));
 col=mix(col,mix(haze,blue,.68),.64*(1.-smoothstep(horizonLevel+h2-.004,horizonLevel+h2+.006,y))*(1.-overview));
 vec2 sea=d.xz/(abs(y)+.18)+cameraPosition.xz*.0028+t*vec2(-.0012,.00016);
 float c=clouds(sea*.187);
 vec3 bed=mix(haze,top,.34+.36*abs(y));
 bed=mix(bed,horizon*1.045,smoothstep(.15,.79,c)*.88);
 bed=mix(bed,horizon*1.038,.19*smoothstep(.41,.75,clouds(sea*.36+.11)));
 col=mix(col,bed,smoothstep(.013,-.26,y));
 gl_FragColor=vec4(col,1.);
}`
export function makeSky(u){
 const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:skyVert,fragmentShader:skyFrag,depthWrite:false,depthTest:false}))
 m.frustumCulled=false;m.renderOrder=-1000
 return m
}

const lakeVert=`
varying vec3 P;
void main(){
 P=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`
const lakeFrag=lit+`
varying vec3 P;
uniform sampler2D reflectMap,candleMap,koiMap;
uniform float showKoi;
uniform mat4 reflectMat;
float drops(vec2 p,float rate){
 vec2 cell=floor(p);
 float rnd=hash(cell);
 float f=fract(t*rate+rnd*26.341);
 vec2 center=fract(p)-.5+vec2(rnd-.5,hash(cell.yx)-.5)*.361;
 float d=length(center);
 float stroke=.016+min(.057,fwidth(d)*.871);
 float ring=1.-smoothstep(.002,stroke,abs(d-.327*f));
 return ring*(1.-f)*smoothstep(.343,.29,d);
}
float gleam(vec2 p){
 vec2 cell=floor(p),f=fract(p)-.5;
 float seed=hash(cell);
 float q=sin(seed*235.5+t*(1.37+seed*2.2));
 float flare=smoothstep(.905,1.,q)*smoothstep(.66,1.,seed);
 f.y+=.05*sin(t+seed*48.);
 float l=length(f);
 float star=smoothstep(.06,.014,min(abs(f.x),abs(f.y)))*(1.-smoothstep(.01,.28,l));
 return (star+smoothstep(.24,0.,l)*.6)*flare;
}
void main(){
 vec2 xz=P.xz;
 if(P.z>39.71||length(xz/vec2(47.,43.))>.968)discard;
 vec3 eye=normalize(cameraPosition-P);
 float phase=t*.91;
 vec3 n1=texture(noiseMap,xz*vec2(.073,.134)+phase*vec2(.006,.009)).rgb;
 vec3 n2=texture(noiseMap,xz*vec2(.118,.283)+phase*vec2(.008,-.018)).rgb;
 vec3 n3=texture(noiseMap,xz*.029+vec2(phase*.004,0.)).rgb;
 vec2 drift=vec2(sin(xz.x*2.5+xz.y+phase),sin(xz.y*3.4+phase+n1.b*3.1))*.095;
 vec2 ripples=(n1.bg-.5)*.74+(n2.bg-.5)*.38+drift;
 vec3 n=normalize(vec3(ripples.x*.185,1.,ripples.y*.226));
 vec4 p=reflectMat*vec4(P,1.);
 vec2 uv=p.xy/p.w*.5+.5;
 vec3 reflected=texture(reflectMap,clamp(uv+ripples*vec2(.021,.028)*(1.-overview*.79),.002,.998)).rgb;
 float h=texture(landMap,landUV(xz)).g*4.-2.;
 float deep=smoothstep(.0,1.66,-h+.47*(n3.b-.44));
 float surf=smoothstep(.975,.993,length(xz/vec2(47.,43.)));
 float shadow=shade(P,n);
 float fringes=smoothstep(.15,.0,abs(h+.086+(n1.b-.5)*.38));
 fringes+=smoothstep(.082,.0,abs(h+.35+.12*sin(phase*1.43)+(n2.b-.5)*.28))*.25;
 vec3 body=mix(shallow,water,deep*.92)*(.897+.145*n1.b+.154*n3.b);
 body*=mix(vec3(.68,.774,.823),vec3(1.),shadow);
 body+=.08*(1.-deep)*smoothstep(.54,.678,n2.g);
 body=mix(body,vec3(.64,.844,.91)*skyFill,season.w*(1.-deep)*.46);
 float fre=pow(1.-sat(dot(eye,n)),3.);
 float ratio=mix(.271,.448,deep)+fre*.239;
 body+=vec3(-.047,.089,.133)*deep*(1.-night);
 if(showKoi>.5&&abs(xz.x+2.5)<14.&&abs(xz.y)<10.){
   vec2 st=gl_FragCoord.xy/screen;
   vec2 d=ripples*.118/max(distance(P,cameraPosition),2.);
   vec4 koi=texture(koiMap,clamp(st+d,0.,1.));
   float shade=texture(koiMap,clamp(st+d+vec2(.006,.009),0.,1.)).a;
   body*=1.-shade*.27;
   float clarity=(1.-.33*fre)*koi.a*(1.-smoothstep(.524,.9,overview));
   body=mix(body,koi.rgb*1.111,clarity);
   ratio*=1.-clarity*.398;
 }
 vec3 col=mix(body,reflected,ratio);
 if(season.y>.001&&twilight>.34&&abs(P.x)<16.&&abs(P.z)<12.){
   float lamps=texture(candleMap,(xz+ripples*.196)/vec2(32.,24.)+.5).r;
   col+=lamps*vec3(.914,.381,.082)*(.65+n2.b*.586);
 }
 float white=smoothstep(.755,.91,n1.g*.65+n2.b*.49)*.5;
 float sunLine=pow(sat(dot(normalize(eye.xz),-normalize(orbDir.xz))),21.);
 col+=vec3(1.,.765,.482)*sunLine*(.083+.72*white)*(1.-night)*shadow;
 col+=vec3(.65,.86,1.)*white*(.23+.35*shadow);
 col+=vec3(1.,.424,.125)*lamplight(P,n)*(.467+n2.g*.756);
 col=mix(col,mix(vec3(1.),haze,night),fringes*.79+surf*.46);
 if(shower.x>.002){
   float rings=drops(xz*1.247,1.36)+drops(xz*2.01+.23,1.646)*.663;
   col+=vec3(.542,.719,.887)*rings*.517*shower.x*(1.-.45*night)*(1.-overview);
 }
 float spark=gleam(xz*vec2(.94,1.16)+.05*ripples);
 col+=vec3(1.,.94,.613)*spark*(1.43-.74*night)*(.36+.83*shadow);
 gl_FragColor=vec4(fog(col,P),1.);
}`
export function makeLake(u,land){
 const p=[],idx=[]
 const n=256,r=100/n
 for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++,k++){
  const x=i*r-50,z=j*r-50
  p.push(x,0,z)
  if(i<n&&j<n&&Math.hypot((x+.2)/47,(z+.2)/43)<.997&&land.y(x+.2,z+.2)<1.&&land.edge(x+.2,z+.2)<2.4)
   idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
 return new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:lakeVert,fragmentShader:lakeFrag}))
}
