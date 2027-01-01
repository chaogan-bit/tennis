import {DT,clamp,norm,sat,mix} from './constants.mjs';
import {surfaces} from './flight.mjs';
import {shoe,footwork} from './footwork.mjs';
export function athlete(side,load=0,energy=1){
 return {side,x:0,z:12.1*side,vx:0,vz:0,ax:0,az:0,load,energy,lock:0,
  feet:[shoe(-1),shoe(1)],planted:false,stride:0,split:0,slide:0,turn:0,burst:false,
  shot:-1,prep:0,hand:1,swing:0,contact:null,aimX:0,aimZ:0,release:null,
  intensity:0,precision:false,safe:false,stretch:0,dive:null,overhead:false,spin:0,angle:false,lean:0,phase:'Ready',marks:[]};
}
export function toward(p,x,z,speed){
 const dx=x-p.x,dz=z-p.z,len=norm(dx,dz)||1;
 const max=Math.min(speed,Math.sqrt(2*13.1*len),len*12);
 return [dx*max/len,dz*max/len];
}
export function pursuit(p,meet,speed){
 return toward(p,meet.x-(meet.overhead?.36:.74*p.hand)*p.side,meet.z,speed);
}
export function effort(p,work){
 p.load=clamp(p.load+work,0,1);
 p.energy=clamp(p.energy-work*.205,.24,1);
}
export function freshness(p){return (.72+.28*p.energy)*(1-.355*p.load)}
export function dive(p,meet){
 if(p.dive||p.lock>0||p.load>.94)return false;
 const dx=meet.x-p.x,dz=meet.z-p.z-.46*p.side;
 const len=norm(dx,dz)||1;
 const ux=dx/len,uz=dz/len;
 p.dive={t:0,ux,uz,duration:.91+.29*p.load};
 p.hand=ux*p.side<0?-1:1;p.overhead=false;p.precision=true;
 p.shot=1;p.prep=.13;p.holdTime=0;p.release=.093;p.spin=0;p.angle=false;
 p.aimX=-.22*Math.sign(p.x);p.aimZ=-.35;
 effort(p,.255);
 return true;
}
export function move(p,target,court=0,boost=false,remaining=2){
 if(p.dive){
  const d=p.dive;d.t+=DT;
  const speed=(5.9+1.7*p.energy)*sat(d.t/.05)*sat(1-(d.t-.115)/.27);
  p.vx=d.ux*speed;p.vz=d.uz*speed;p.slide=0;p.burst=false;
  p.x=clamp(p.x+p.vx*DT,-7.1,7.1);p.z=p.side*clamp(p.z*p.side+p.vz*DT*p.side,.73,15.3);
  p.phase=d.t<.39?'Dive':'Get up';
  p.turn*=.9;p.intensity=0;p.split=0;
  p.planted=false;
  footwork(p,0,false,2,court);
  if(d.t>=d.duration){p.dive=null;p.shot=-1;p.release=null;p.prep=0}
  return;
 }
 const [ux,uz]=target,pace=norm(p.vx,p.vz);
 const turn=ux*p.vx+uz*p.vz< -1;
 const braking=turn || pace>norm(ux,uz)+.32 || p.lock>.06;
 const prep=p.shot>=0?sat(1-remaining/.48):0;
 const f=freshness(p),clay=surfaces[court].slide;
 p.intensity+=.14*(prep-p.intensity);
 const planted=remaining<.16 && prep>.5;
 const turbo=boost && p.load<.86 && !planted;
 const cap=f*(turbo?1.153:1)*(p.lock>.055?.24:1);
 const tx=ux*cap,tz=uz*cap*(uz*p.side>0?(pace>3?.92:.76):1);
 const dx=tx-p.vx,dz=tz-p.vz;
 const slide=braking?sat((pace-3.65)/2.15)*(court?.93:.37):0;
 p.slide=Math.max(slide,p.slide-DT*3.9);
 const push=1+.162*Math.sin(Math.PI*p.split);
 // Traction comes from grounded shoes on the current surface; cutting
 // sharply against current momentum costs acceleration before direction changes.
 const grounded=p.feet?p.feet.reduce((n,f)=>n+(f.u>=1?1:0),0):2;
 const traction=(court?.94:1)*(grounded>=2?1:grounded===1?.93:.82);
 const want=norm(ux,uz);
 const align=pace>.35&&want>.05?clamp((ux*p.vx+uz*p.vz)/(pace*want),-1,1):1;
 const cut=align<0?mix(1,.85,sat(-align)):1;
 const acc=(braking?(23.8-11*clay):mix(19.8,11.8,sat(pace/7))*push*1.12)*(1-.38*p.load)*(.8+.2*p.energy)*traction*cut;
 const blend=Math.min(1,acc*DT/(norm(dx,dz)||1));
 p.ax+=(dx*blend/DT-p.ax)*.24;p.az+=(dz*blend/DT-p.az)*.24;
 p.vx+=dx*blend;p.vz+=dz*blend;
 p.x=clamp(p.x+p.vx*DT,-7.1,7.1);
 p.z=p.side*clamp((p.z+p.vz*DT)*p.side,.73,15.3);
 if(Math.abs(p.x)>=7.1)p.vx=0;
 if(Math.abs(p.z)<=.73 || Math.abs(p.z)>=15.3)p.vz=0;
 p.burst=turbo;
 p.split=Math.max(0,p.split-DT*4.9);
 p.lean+=(clamp((p.ax*.45+p.vx*1.7)/16,-1,1)-p.lean)*.1;
 const work=.0049*pace*pace+.00155*Math.hypot(p.ax,p.az)+(turbo&&pace>1?.175:0)+(turn?.115:0);
 const rest=pace<1.1?.104:pace<3?.036:0;
 p.load=clamp(p.load+(work-rest)*DT,0,1);
 p.energy=clamp(p.energy-work*DT*.175+(pace<1?.008:0)*DT,.24,1);
 p.phase=p.slide>.23?'Brake':p.split>.3?'Split':planted?'Plant':pace>3.8?'Run':
  pace>1.65&&Math.abs(p.turn)>.6?'Crossover':pace>1?'Adjust':'Set';
 footwork(p,norm(p.vx,p.vz),braking,remaining,court);
}
