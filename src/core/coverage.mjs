import {DT,clamp,norm,sat} from './constants.mjs';
import {advance} from './flight.mjs';
import {freshness,dive} from './movement.mjs';
// Only called after reaction delay. Compare reachable windows along the
// observed trajectory and prefer to intercept the short angle on the rise.
export function readPass(s,prof){
 if(!s.level||s.serving||s.high||s.land.z<-(s.court?8.75:9.55)||s.land.z>0)return;
 const p=s.b;
 let ball=s.ball,choice=null,best=-1e3;
 const speed=freshness(p)*prof.pace;
 for(let j=1;j<245;j++){
  const frame=advance(ball);ball=frame.ball;
  if(frame.event==='net'||ball.bounces>1||ball.z< -15)break;
  if(ball.z>-.46||ball.y<.32||ball.y>1.69)continue;
  if(!ball.bounces&&p.z< -8.3)continue;
  const t=j*DT,hand=ball.x>p.x?-1:1;
  const dx=ball.x+.71*hand-p.x,dz=ball.z-.48-p.z,dist=norm(dx,dz)||.001;
  const momentum=(p.vx*dx+p.vz*dz)/dist;
  const free=Math.max(0,t-.142+clamp(momentum*.033,-.155,.12));
  const spare=free*speed+.37-dist;
  const value=1.36*Math.min(.57,spare)-.74*Math.abs(ball.y-.92)-.42*t-.12*Math.abs(ball.x);
  if(value>best){choice={x:ball.x,y:ball.y,z:ball.z-.48,t:s.age+t};best=value}
 }
 if(choice&&best>-.23){
  s.meet=choice;p.hand=choice.x>p.x?-1:1;
  s.plan.cut=true;
  // Change depth and cover the near post after taking a short ball early.
  if(choice.z> -8.15&&p.load<.72)p.net=true;
 }
}
export function rescue(s,remaining){
 const p=s.b;
 if(!s.level||s.serving||p.dive||p.overhead||p.lock>0||p.load>.76||s.plan.saved)return;
 if(remaining<.181||remaining>.268||s.meet.y>1.01)return;
 const dx=s.meet.x-p.x,dz=s.meet.z+.46-p.z;
 const gap=norm(dx,dz);
 const shortfall=gap-(Math.max(0,(p.vx*dx+p.vz*dz)/(gap||1))*remaining+1.13);
 if(shortfall>.09&&gap<2.68&&gap>1.65&&dive(p,s.meet)){
  s.plan.saved=true;s.plan.committed=true;
 }
}
export function counter(s){
 const p=s.b,a=s.a;
 if(!s.level||p.overhead||p.dive||s.serving||a.z<7.3)return;
 const towards=a.x+a.vx*.34;
 // Stay behind a recovering opponent when their momentum carries them past centre.
 const opening=Math.abs(towards)>1.42;
 const cross=s.plan.cut||Math.abs(p.x)>2.83;
 if(cross&&opening&&p.load<.65){
  p.shot=0;p.aimX=-Math.sign(towards)*(.72+.15*sat(Math.abs(towards)/3));
  p.angle=p.z> -7.25&&Math.abs(p.x)>1.7;
  p.spin=.58;p.aimZ=p.angle?.31:-.55;
 }else if(p.load>.58&&cross&&p.shot===0){
  p.angle=false;p.aimX=-Math.sign(p.x)*.74;p.aimZ=-.47;p.spin=.12;
 }
}
