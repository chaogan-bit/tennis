import {clamp,norm} from './constants.mjs';
import {pursuit,toward} from './movement.mjs';
// A decision uses only observable court state and a seeded reaction delay.
export function choose(cpu,user,rand,profile){
 const power=clamp(profile?.power??.82,0,1);
 const style=profile?.style,flair=style==='counter'?.82:style==='clash'?1.16:1;
 const forward=Math.abs(user.z)<7.4 || user.z<9 && user.vz< -2;
 const attack=Math.abs(cpu.z)<8.2;
 const wide=Math.abs(user.x)>1.35;
 const pull=wide || Math.abs(user.vx)>2;
 const away=user.x+.22*user.vx>0?-1:1;
 const run=norm(cpu.vx,cpu.vz);
 const loaded=cpu.load>.54;
 if(loaded){
  return {shot:1,x:clamp((rand()-.5)*.16,-1,1),z:-.72-rand()*(.12+.08*power),net:false};
 }
 if(Math.abs(user.vx)>=2 && rand()<(.25+.23*power)*flair){
  const side=user.vx>0?-1:1;
  return {shot:0,x:clamp(side*(.78+.18*rand()),-1,1),z:-.55-rand()*.27,net:false};
 }
 if(forward){
  const open=user.x>0?-1:user.x<0?1:rand()<.5?1:-1;
  if(rand()<.44+.1*power){
   return {shot:2,x:clamp(open*(.42+.38*rand()),-1,1),z:-.72-rand()*.18,net:false};
  }
  return {shot:rand()<.3?1:0,x:clamp(open*(.58+.38*rand()),-1,1),z:-.32-rand()*.42,net:false};
 }
 const dir=pull && rand()<.62+.2*power ? away : rand()<.5?1:-1;
 const shot=user.z>10.4 && (attack || rand()<.11) && rand()<.53 ? 3 :
  run>4.7 && rand()<.4+.25*power ? 1 : 0;
 const depth=rand()<.34-.18*power?.84:-.28-rand()*.57;
 return {shot,x:clamp(dir*(.54+.43*rand()),-1,1),z:shot===3?.5:depth,
  net:attack && rand()<power*.65*(style==='counter'?.76:style==='clash'?1.16:1)};
}
export function defend(cpu,game,profile){
 if(game.receiver===-1){
  if(game.age<game.read)return [0,0];
  return pursuit(cpu,game.meet,profile.pace);
 }
 const approach=cpu.net&&cpu.load<.72;
 const base=game.level===2&&game.court===0?-12.23:-11.8;
 const cover=game.landingX*(approach?.53:.26)+(game.lean||0);
 const depth=approach?-3.48:base;
 return toward(cpu,clamp(cover,-2.3,2.3),depth,profile.pace*(approach?1.08:cpu.load>.43?.69:.83));
}