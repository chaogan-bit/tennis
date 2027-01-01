import {clamp,sat,norm} from './constants.mjs';
import {launch} from './flight.mjs';
// Reduced impact model. Position along the strings is in metres. Racket
// normals are in world coordinates. No new random draw on physical contact.
export function contact(p,b,timing,balance,smash,serve=false){
 const incoming=norm(b.vx||0,b.vz||0),sign=p.hand||1;
 const late=p.release==null||p.holdTime<.133&&p.release>.23?0:clamp(.093-p.release,-.24,.22);
 const span=Math.abs(b.x-p.x),hand=span<.07?sign:Math.sign(b.x-p.x)*p.side;
 const stretch=Math.max(0,span-(smash?.81:.95)),jam=Math.max(0,.39-span);
 const short=sat(1-p.prep/.265);
 const high=smash?0:clamp(b.y-1.01,-.9,.95);
 const rushed=(1-timing)*(.44+.56*short);
 let tip=stretch*.187-jam*.139+.014*high+.013*(1-balance)-.025*short;
 let cross=hand*(late*(.21+incoming*.005+.21*sat((rushed-.28)/.42))+.012*high-.019*short)+clamp(p.vx/7,-1,1)*.013;
 if(serve){tip=(1-timing)*.083;cross=(1-timing)*.046}
 if(p.dive){tip=.032;cross=.012*hand}
 const radius=Math.hypot(tip/.17,cross/.125);
 const frame=sat((radius-.64)*3.1);
 const quality=sat(1-.58*radius*radius-.31*frame);
 const dwell=clamp(.0054-.0028*radius,.0016,.0056);
 const twist=(cross*15.5+tip*.24*hand)*(1-.24*frame);
 const loss=.108*radius*radius+.228*frame+.03*sat(radius*.9)*(1-dwell/.0056);
 const face=clamp((p.face||0)*2.25+twist*.92+.37*high,-5,5);
 const sideways=twist*p.side+hand*frame*3.2*p.side;
 return {tip,cross,frame,quality,loss:sat(loss),face,sideways,dwell,twist,
  label:frame>.11?'Frame':radius>.217?'Off-centre':'Sweet spot',incoming,rushed};
}
export function transfer(m,b,top,curve,pace){
 const brush=clamp((b.wx||0)*Math.sign(b.vz||1)*9.5493,-4000,4000);
 // Some incoming rotation survives contact. Eccentric impact reduces grip.
 const grip=1-.51*m.loss;
 const rebound=clamp((m.incoming-19)*.088,-.95,1.26);
 return {top:(top-.057*brush+310*m.face)*grip,
  curve:(curve-.045*(b.wy||0)*9.5493+285*m.sideways)*grip,
  pace:Math.max(6,(pace+rebound)*(1-.62*m.loss))};
}
export function deflect(ball,m,b){
 // The targeting solver cannot repair rotation or lost normal speed on
 // the frame. These corrections are applied only to the initial velocity.
 const factor=(1-.48*m.loss),yaw=m.sideways*.01745329*(.21+.79*m.frame);
 const x=(ball.vx*Math.cos(yaw)+Math.abs(ball.vz)*Math.sin(yaw))*factor;
 const z=(ball.vz*Math.cos(yaw)-Math.sign(ball.vz)*ball.vx*Math.sin(yaw))*factor;
 const y=ball.vy*factor+norm(x,z)*.01745329*m.face*(.095+.7*m.frame)-.82*m.frame;
 const out=launch(b,x,y,z,ball.top,ball.curve,ball.court);
 const nx=x-(b.vx||0),ny=y-(b.vy||0),nz=z-(b.vz||0);
 const mag=Math.hypot(nx,ny,nz)||1;
 m.normal=[nx/mag,ny/mag,nz/mag];
 return out;
}
