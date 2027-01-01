import {sat} from './constants.mjs';
// For a 2D normal the area inside radius r has mass 1-exp(-r²/2).
export const outer=Math.sqrt(2*Math.log(10));
export function spread(x,z,sigma,depth=1.43){
 return {x,z,rx:outer*sigma,rz:outer*sigma*depth};
}
export function sample(zone,rand){
 // rand supplies independent signed uniforms. Fold the first onto [0,1).
 const length=Math.sqrt(-2*Math.log(Math.max(1e-10,1-Math.abs(rand()))))/outer;
 const theta=rand()*Math.PI;
 return {x:zone.x+zone.rx*length*Math.cos(theta),z:zone.z+zone.rz*length*Math.sin(theta)};
}
// A separate observation stream never consumes shot randomness or changes AI.
export function observation(seed,tick){
 let v=(seed^Math.imul(tick+1,0x85ebca6b))>>>0;
 function draw(){
  v=(Math.imul(v,1664525)+1013904223)>>>0;
  return v/2147483648-1;
 }
 return sample(spread(0,0,1/outer,1),draw);
}
export function readZone(s){
 if(s.phase!=='live'||s.receiver!==1||s.ball.bounces||!s.land||!s.observer)return null;
 const progress=sat(s.age/Math.max(.01,s.land.t));
 const width=(.68+.84*(1-progress)**1.32)*(1+s.level*.105);
 return {x:s.land.x+width*s.observer.x,z:s.land.z+width*1.37*s.observer.z,rx:width,rz:width*1.37};
}
