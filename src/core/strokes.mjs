import {clamp,sat,norm,levels} from './constants.mjs';
import {aim} from './flight.mjs';
import {contact,transfer,deflect} from './strings.mjs';
import {freshness} from './movement.mjs';
import {spread,sample} from './precision.mjs';
export function meter(age){return sat(1-Math.abs(age-.525)/.150)}
export function serveZone(p,box,dir,q,kind){
 const kick=kind===2,cut=kind===1;
 const x=box*2.04+dir*(kick?1.56:cut?1.81:1.91);
 const z=-p.side*(kick?4.96:cut?5.35:5.74);
 const sigma=(kick?.125:cut?.184:.208)+(kick?.81:1.37)*(1-q)**1.47+.21*p.load+.14*(1-p.energy);
 return spread(x,z,sigma,kick?1.26:1.49);
}
export function serve(p,box,dir,q,kind,err,court){
 const kick=kind===2,cut=kind===1,zone=serveZone(p,box,dir,q,kind);
 const {x,z}=sample(zone,typeof err==='function'?err:()=>err);
 const pace=((kick?29:cut?36:40)+(kick?6.5:13)*q)*(.78+.22*freshness(p));
 const ball=aim({x:p.x+.32*p.side,z:p.z-.49*p.side,y:p.tossY??(2.76-.17*(1-q))},x,z,pace,kick?3550:cut?1050:720,
  cut?2250*box:kick?-560*box:0,court,kick?.285:.084-.30*(1-q));
 const impact=contact(p,ball,q,1,true,true);
 impact.normal=[ball.vx/pace,ball.vy/pace,ball.vz/pace];
 return {ball,impact,zone,tag:kick?'Kick serve':cut?'Slice serve':'Flat serve',q,charge:kick?.65:1,power:pace/53};
}
export function target(p){
 const x=clamp(p.aimX,-1,1),z=clamp(p.aimZ,-1,1);
 const drop=p.shot===3,lob=p.shot===2,safe=!!p.safe;
 const wide=p.angle&&!drop&&!lob;
 const extent=wide?4.01:drop?3.47:safe?3.15:3.77;
 const depth=drop?3.56-z*1.36:lob?10.35-z*1.22:p.overhead?7.32-z*2.62:wide?6.52-z*1.61:9.04-z*2.38;
 return {x:x*extent,z:-p.side*(depth+(p.face||0)*(lob?.54:drop?.33:.78))};
}
export function releaseQuality(p,manual){
 if(p.release==null)return manual?0:.63;
 const delta=p.release-.093;
 if(!manual&&p.holdTime<.133 && p.release>.23)return .68;
 return sat(1-Math.abs(delta)/(delta>0?.34:.232));
}
export function evaluate(p,b,profile,manual=false){
 const dx=b.x-p.x,dz=b.z-p.z,reach=norm(dx,dz),speed=norm(p.vx,p.vz);
 const stretch=Math.max(0,p.stretch||0);
 const cpu=p.side<0,volley=!b.bounces,shot=p.shot;
 const smash=volley&&b.y>1.86&&shot===0&&!p.precision;
 const slice=shot===1,lob=shot===2,drop=shot===3;
 const balance=sat(1-Math.max(0,speed-1.4)*.10-Math.max(0,reach-1)*.77-.20*p.slide-.12*stretch);
 const shape=sat(1-.56*Math.abs(.46+p.side*dz)-.43*Math.max(0,.71-b.y));
 const timing=cpu?.56+.39*profile.power:releaseQuality(p,manual);
 const preparation=sat(p.prep/.35);
 const charge=cpu?profile.power:clamp(.34+1.38*p.holdTime,.34,1);
 const q=sat((.30*balance+.19*shape+.17*preparation+.34*timing)*(.46+.54*freshness(p)));
 const precision=!!p.precision,safe=!!p.safe;
 const flat=p.spin<-.45&&shot===0,heavy=p.spin>.43&&shot===0;
 const {x,z}=target(p);
 const risk=((cpu?.10+profile.scatter*.25:.158)+1.32*(1-q)**1.32+
  (flat?.125:heavy?-.028:0)+(p.angle?.102:0)+.31*p.load+.14*(1-p.energy))*(safe?.58:1)*(1+1.35*stretch);
 const sigma=p.dive?.77:Math.max(.107,risk*(precision?.55:1)*(smash?1.13:1));
 const zone=spread(x,z,sigma,p.dive?1.12:1.43);
 const power=charge*(.36+.64*q)*(.7+.30*timing)*(precision?.71:1)*(safe?.72:1)*(1-.38*stretch)*(.74+.26*freshness(p));
 return {q,zone,timing,balance,charge,power,smash,volley,slice,lob,drop,flat,heavy,precision,safe,stretch};
}
export function guide(s){
 const p=s.a;
 if(s.server===1&&(s.phase==='toss'||s.phase==='ready')){
  const q=s.phase==='toss'&&s.age>.28?meter(s.age):.83;
  return serveZone(p,s.box,s.aim,q,s.kind);
 }
 if(s.phase!=='live')return null;
 if(s.receiver!==1)return s.age<.68?s.outgoing:null;
 if(p.shot<0||!s.meet)return null;
 const b={x:s.meet.x,y:s.meet.y,z:s.meet.z-.48,bounces:s.meet.overhead?0:1};
 // While preparing, preview the result of releasing now. The camera
 // never gets the random draw until the ball has actually been hit.
 const estimate=p.release==null?{...p,release:s.meet.t-s.age}:p;
 return evaluate(estimate,b,s.profile||levels[s.level],s.manual).zone;
}
export function stroke(p,b,rand,profile,court=0,manual=false){
 const data=evaluate(p,b,profile,manual);
 const {q,zone,power,smash,lob,drop,slice,flat,heavy,volley,precision}=data;
 const top=smash?550:lob?2380:drop?-1580:slice?-1380+p.spin*510:volley?-380:flat?490:heavy?3090:1720+p.spin*1170;
 const curve=(slice?830:drop?490:130)*p.hand*p.side+(p.curve||0)*1190;
 const {x,z}=sample(zone,rand);
 const dist=norm(x-b.x,z-b.z);
 let pace=smash?30+13.8*power:drop?7.05+.44*dist:lob?8+dist*.307:slice?17+7.2*power:
  volley?15.6+8.5*power:21.2+(flat?18.6:heavy?11.6:15.4)*power;
 if(!smash&&!lob&&!drop)pace*=clamp(.47+dist/32,.58,1);
 if(precision&&!lob&&!drop)pace*=.865;
 if(p.dive)pace=15.2;
 let safety=lob?2.86:drop?.24:p.dive?.46:slice?.14:flat?.056:heavy?.52:smash?.095:.237;
 if(!lob&&!smash&&b.y<.52)safety+=(slice?.12:.05)*(1-Math.max(0,b.y)/.52);
 if(p.safe)safety+=.065;
 safety-=.51*Math.max(0,.75-q);
 const impact=contact(p,b,data.timing,data.balance,smash);
 const impulse=transfer(impact,b,top,curve,pace);
 const fitted=aim(b,x,z,impulse.pace,impulse.top,impulse.curve,court,safety+.061*(p.face||0));
 const ball=deflect(fitted,impact,b);
 const tag=p.dive?'Dive':smash?'Smash':lob?'Lob':drop?'Drop':slice?'Slice':volley?'Volley':p.safe?'Safe return':flat?'Flat':heavy?'Heavy top':precision?'Accuracy':'Drive';
 return {...data,impact,ball,tag,power:power*(1-impact.loss)};
}
