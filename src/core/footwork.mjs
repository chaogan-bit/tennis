import {DT,clamp,mix,sat,norm} from './constants.mjs';
import {liftShoe,cycle} from './gait.mjs';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function shoe(sign){
 return {sign,x:0,z:0,y:0,u:1,angle:sign*.23,fromX:0,fromZ:0,toX:0,toZ:0,dur:.19};
}
export function footwork(p,pace,braking,remaining,court){
 const side=p.side,run=sat((pace-1.45)/2.45);
 const planting=p.shot>=0?sat(1-remaining/.22):0;
 // Open the lead foot first. At speed both feet track the travel axis.
 const yaw=Math.atan2(p.vx*side,-p.vz*side);
 let facing=clamp(yaw,-2.66,2.66);
 if(Math.abs(yaw)>2.65&&Math.abs(p.turn)>1.55)facing=Math.sign(p.turn)*2.66;
 const turnWeight=(.11+.89*run)*sat(pace/.82)*(1-.83*planting);
 const goal=facing*turnWeight+.37*p.hand*planting;
 p.turn+=clamp((goal-p.turn)*.16,-DT*8.6,DT*8.6);
 const cos=Math.cos(p.turn),sin=Math.sin(p.turn);
 const width=mix(.225+.056*p.split+.052*planting,.098,run*(1-planting));
 const ahead=.052+.03*run;
 let next=null,big=.16,free=true;
 for(const f of p.feet){
  const fore=-f.sign*(.059+.125*p.intensity*p.hand)*(1-run);
  const ox=side*(cos*f.sign*width+sin*fore),oz=side*(sin*f.sign*width-cos*fore);
  f.offsetX=ox;f.offsetZ=oz;
  if(!p.planted){f.x=p.x+ox;f.z=p.z+oz}
  if(f.u<1){
   f.u=Math.min(1,f.u+DT/f.dur);
   const u=f.u*f.u*(3-2*f.u);
   // A lifted heel folds toward the glute, then the knee leads through.

   f.x=mix(f.fromX,f.toX,u);f.z=mix(f.fromZ,f.toZ,u);
   liftShoe(f,p,cos,sin);
   if(f.u<.85-.07*run)free=false;
   if(f.u>=1){f.y=0;f.pitch=0;p.stride++;p.lastFoot=f.sign}
  }else{
   f.x+=p.vx*DT*p.slide*.72;f.z+=p.vz*DT*p.slide*.72;
   const len=norm(f.x-p.x-ox-p.vx*ahead,f.z-p.z-oz-p.vz*ahead);
   const rank=len*(run>.28&&f.sign===p.lastFoot?.46:1);
   if(rank>big){next=f;big=rank}
  }
  const open=f.sign*(.26-.20*run);
  f.angle+=clamp(wrap(p.turn+open-f.angle),-.14,.14)*(f.u<1||p.split>.2?1:.38);
  const d=norm(f.x-p.x,f.z-p.z);
  const span=.53+.18*sat(f.y*5);
  if(f.u<1&&d>span){f.x=p.x+(f.x-p.x)*span/d;f.z=p.z+(f.z-p.z)*span/d}
 }
 p.planted=true;
 if(next&&free){
  const f=next;
  f.fromX=f.x;f.fromZ=f.z;f.u=0;f.arm=p.arm||0;
  // Crossover steps are reserved for hard acceleration cuts, not every stride.
  const cut=Math.abs(p.ax)>11||Math.abs(p.az)>11;
  f.clip=braking||planting>.37?2:pace>1.68?(cut&&pace>3?1:0):3;
  f.dur=clamp(.3-pace*.013,.235,.27);
  const lead=f.dur*(braking?.78:1.14);
  const drive=braking?0:clamp((7-pace)/4,0,1)*.3*f.dur*f.dur;
  const yaw=p.turn+(goal-p.turn)*.71;
  const w=f.sign*width,spread=f.sign*(.058+.135*planting*p.hand)*(1-run);
  f.toX=p.x+side*(Math.cos(yaw)*w-Math.sin(yaw)*spread)+p.vx*lead+p.ax*drive;
  f.toZ=p.z+side*(Math.sin(yaw)*w+Math.cos(yaw)*spread)+p.vz*lead+p.az*drive;
 }
 cycle(p,pace,braking);
 if(p.slide>.26&&pace>2.7&&p.marks.length<30&&(!p.marks.length||p.marks.at(-1).age>.021))
  p.marks.push({x:p.x+.28*Math.sign(p.vx),z:p.z,age:0,clay:court===1});
 for(const m of p.marks)m.age+=DT;
 if(p.marks.length&&p.marks[0].age>.7)p.marks.shift();
}
