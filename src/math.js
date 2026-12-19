import {Vector3} from 'three'
export const PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,hypot,abs,floor,ceil,min,max,exp,pow}=Math
export const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z)
export const mix=(a,b,k)=>a+(b-a)*k
export const damp=(a,b,speed,dt)=>mix(a,b,1-exp(-speed*dt))
export const clamp=(x,l=0,h=1)=>min(h,max(l,x))
export function smooth(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export const sq=x=>x*x
export const mod=(x,y)=>((x%y)+y)%y
export const delta=(a,b)=>mod(b-a+PI,TAU)-PI
export const norm=(x,z)=>Math.sqrt(x*x+z*z)
export function random(seed=35) {
 let s=seed|0
 function r(a=1,b){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t
   const u=((t^t>>>14)>>>0)/4294967296
   return b===undefined?u*a:a+u*(b-a)}
 r.pick=a=>a[floor(r(a.length))]
 r.sign=()=>r()<.5?-1:1
 r.chance=p=>r()<p
 return r
}
export function hash(x,z) {
 let a=Math.imul(x,0x5bd1e995)^Math.imul(z,0x117b7175)
 a=Math.imul(a^a>>>16,0x7feb352d)
 a=Math.imul(a^a>>>15,0x846ca68b)
 return ((a^a>>>16)>>>0)/4294967296
}
export function noise(x,z){
 const i=floor(x),j=floor(z)
 let a=x-i,b=z-j
 a*=a*(3-2*a);b*=b*(3-2*b)
 return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)*2-1
}
export function fbm(x,z) {
 return noise(x,z)*.65+noise(z*2.14-17,x*2.14+6)*.25+noise(x*5-7,z*5.5)*.1
}
export function lineDistance(x,z,a,b,c,d){
 const p=c-a,q=d-b,t=clamp(((x-a)*p+(z-b)*q)/(p*p+q*q||1))
 return norm(x-a-t*p,z-b-t*q)
}
export function smin(a,b,k=1){const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
export const smax=(a,b,k=1)=>-smin(-a,-b,k)
export function oval(x,z,cx,cz,rx,rz){return norm((x-cx)/rx,(z-cz)/rz)}
export function sdfRect(x,z,cx,cz,hw,hl,r=0){
 const a=abs(x-cx)-hw+r,b=abs(z-cz)-hl+r
 return norm(max(0,a),max(0,b))+min(0,max(a,b))-r
}
export function toRGB(hex){const n=typeof hex==='string'?parseInt(hex.replace('#',''),16):hex;return [n>>16&255,n>>8&255,n&255]}
