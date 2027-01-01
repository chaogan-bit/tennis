import {DT,sat,clamp,norm,levels,BASE,HALF} from './constants.mjs';
import {advance,forecast,aim} from './flight.mjs';
import {ruling} from './lines.mjs';
import {observation} from './precision.mjs';
import {athlete,move,pursuit,effort,toward,dive,freshness} from './movement.mjs';
import {readPass,counter,rescue} from './coverage.mjs';
import {choose,defend} from './tactics.mjs';
import {serve,stroke,meter as serveMeter} from './strokes.mjs';
import {server,won,tennisPoint} from './rules.mjs';
import {record,summary} from './report.mjs';
export const idle=Object.freeze({x:0,z:0,press:-1,hold:false,up:false,boost:false,angle:false,spin:0,curve:0});
export function game(level=0,seed=1729,options={}){
 const altitude=Number.isFinite(options.altitude)?clamp(options.altitude,-100,3000):0;
 const air=Number.isFinite(options.air)?clamp(options.air,.6,1.4):altitude?Math.exp(-altitude/8500):1;
 const s={level,seed,tick:0,score:[0,0],games:[0,0],sets:[0,0],gamePoints:[0,0],tie:false,tiePts:[0,0],
  format:['short','set','bof3'].includes(options.format)?options.format:'tiebreak',noAd:!!options.noAd,
  pointLabel:'0-0',matchWinner:0,matchOver:false,second:false,events:[],best:0,points:0,history:[],
  court:options.court||0,manual:!!options.manual,profile:options.profile||null,drill:!!options.drill&&options.drill!==4,rallyMode:options.drill===4,special:options.drill===2,serves:options.drill===3,
  practice:0,passed:0,feedback:null,fx:[],marks:[],last:0,
  patterns:{left:0,right:0},lean:0,tossV:5.68,
  env:{air,wind:Array.isArray(options.wind)?[clamp(options.wind[0]||0,-12,12),clamp(options.wind[1]||0,-6,6),clamp(options.wind[2]||0,-12,12)]:null}};
 setup(s);return s;
}
function random(s){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
 return s.seed/4294967296;
}
function resetPlayer(old,side,s){
 if(!old)return athlete(side);
 if(s.drill)return athlete(side);
 const short=s.rallyMode?.34:s.second?.07:.256;
 return athlete(side,Math.max(0,old.load-short),sat(old.energy+(s.rallyMode?.055:s.second?.005:.036)));
}
function setup(s){
 let n,side,box;
 if(s.format!=='tiebreak'&&!s.drill&&!s.serves){
  if(s.tie){n=s.tiePts[0]+s.tiePts[1];side=server(n);box=n%2?-side:side;}
  else{n=s.games[0]+s.games[1];side=n%2?-1:1;box=(s.gamePoints[0]+s.gamePoints[1])%2?-side:side;}
 }else{
  n=s.serves?s.practice:s.rallyMode?s.practice:s.score[0]+s.score[1];
  side=s.serves?1:s.drill?-1:s.rallyMode?-1:server(n);box=n%2?-side:side;
 }
 const a=resetPlayer(s.a,1,s),b=resetPlayer(s.b,-1,s),p=side>0?a:b,r=side>0?b:a;
 if(s.profile){b.build=s.profile.build||1}
 p.x=s.drill&&!s.serves?0:box*1.09;p.z=side*12.28;r.x=s.drill?0:-box*1.98;r.z=side*-12.36;
 if(s.special)r.z=s.practice%2?9:5.8;
 Object.assign(s,{a,b,server:side,box:-box,receiver:-side,phase:'ready',age:0,
  ball:{x:p.x-.22*side,y:1.155,z:p.z-.365*side},rally:0,serving:!s.drill||s.serves,landingX:0,meet:null,land:null,
  plan:null,aim:s.second?s.aim:0,aimKey:0,aimTime:0,steering:false,kind:s.second?2:0,buffer:null,reason:'',trail:[],tag:'',speed:0,mark:null,canHit:false,high:null,normal:null,outgoing:null,review:null,tossV:5.68});
 move(a,[0,0],s.court);move(b,[0,0],s.court);
}
function finish(s,winner,reason){
 if(s.manual&&winner===-1&&s.receiver===1&&s.a.shot>=0&&['Winner','Two bounces'].includes(reason)){
  const t=s.a.release;
  if(t==null||t<-.14)reason='Late release';
  else if(t>.40)reason='Early release';
  else reason='Out of reach';
 }
 s.phase='point';s.age=0;s.reason=reason;s.winner=winner;
 if(s.drill){
  if(reason==='Let')return;
  s.practice++;s.passed+=winner===1?1:0;s.events.push('point');return;
 }
 if(s.rallyMode){
  if(reason==='Let')return;
  if(!winner){s.second=true;return}
  s.second=false;s.practice++;s.best=Math.max(s.best,s.rally);s.events.push('point');return;
 }
 if(s.format!=='tiebreak'){
  if(!winner){if(reason!=='Let')s.second=true;return}
  record(s.history,{winner,server:s.server,reason,shots:s.rally,last:s.tag,speed:s.speed,second:s.second});
  s.points++;s.second=false;s.best=Math.max(s.best,s.rally);s.events.push('point');
  const side=winner>0?0:1;
  const finishSet=w=>{
   if(s.format==='bof3'){
    s.sets[w]++;s.games=[0,0];s.gamePoints=[0,0];s.tie=false;s.tiePts=[0,0];s.score=[0,0];s.pointLabel='0-0';
    if(s.sets[w]>=2)s.matchOver=true;
   }else s.matchOver=true;
  };
  if(s.tie){
   s.tiePts[side]++;
   if(won(s.tiePts[0],s.tiePts[1])||won(s.tiePts[1],s.tiePts[0])){
    const w=s.tiePts[0]>s.tiePts[1]?0:1;s.games[w]++;s.tie=false;
    s.score=[s.games[0],s.games[1]];s.pointLabel='Tiebreak '+s.tiePts[w]+'-'+s.tiePts[1-w];
    finishSet(w);
   }else{s.score=s.tiePts.slice();s.pointLabel='TB '+s.tiePts[0]+'-'+s.tiePts[1]}
  }else{
   const res=tennisPoint(s.gamePoints[0],s.gamePoints[1],winner,s.noAd);
   s.gamePoints=[res.a,res.b];s.pointLabel=res.label;
   if(res.winner){
    const g=res.winner>0?0:1,target=s.format==='short'?4:6;
    s.games[g]++;s.gamePoints=[0,0];s.score=[s.games[0],s.games[1]];s.pointLabel='0-0';
    if(s.games[g]>=target&&s.games[g]-s.games[1-g]>=2)finishSet(g);
    else if(s.games[0]===target&&s.games[1]===target){s.tie=true;s.tiePts=[0,0];s.score=[0,0]}
   }
  }
  return;
 }
 if(winner){
  record(s.history,{winner,server:s.server,reason,shots:s.rally,last:s.tag,speed:s.speed,second:s.second});
  s.score[winner>0?0:1]++;s.points++;s.second=false;
  s.best=Math.max(s.best,s.rally);s.events.push('point');
 }else if(reason!=='Let')s.second=true;
}
function fault(s,reason){
 if(s.serves)finish(s,-1,'Fault · '+reason);
 else if(s.serving && !s.second)finish(s,0,'Fault · '+reason);
 else finish(s,s.receiver,s.serving?'Double fault':reason);
}
export function meter(age){return serveMeter(age)}
function hit(s,p,res){
 const out=res.ball,r=p===s.a?s.b:s.a;
 if(s.env&&(s.env.wind||s.env.air!==1)){out.air=s.env.air;out.wind=s.env.wind}
 p.hand=(out.x-p.x)*p.side>=0?1:-1;
 p.swing=.49;p.contact={x:out.x,y:out.y,z:out.z,serve:s.serving,kind:p.shot,tag:res.tag,hand:p.hand,impact:res.impact};
 p.lock=(s.serving?.186:res.smash?.213:.128)+.118*p.load+.073*(1-p.energy);
 if(!s.drill || p.side===1)effort(p,(p.precision?.024:.044)+.062*(res.charge||.52)+.041*p.slide+(res.smash?.085:0));
 s.outgoing=p.side===1?res.zone:null;
 if(p.side===-1)s.observer=observation(s.seed,s.tick);
 if(p.side===1){
  const auto=p.release==null || p.holdTime<.133&&p.release>.23&&!s.manual;
  let msg=s.serving?(res.q>.86?'Clean serve':res.q>.48?'Good serve':'Off timing'):
    !auto&&res.timing<.58?(p.release>.093?'Early':'Late'):
    res.balance<.54?'Stretched':auto?'Assisted':res.timing>.82?'Clean':'Good';
  if(p.dive)msg='Saved';
  s.feedback={strike:res.impact?.label,face:res.impact?.face,msg,tick:s.tick,q:res.q,tag:res.tag,power:Math.round(100*sat(res.power??res.q)),
   speed:Math.round(norm(out.vx,norm(out.vy,out.vz))*3.6),spin:Math.round(out.top||0),dwell:res.impact?.dwell??0};
 }
 p.shot=-1;p.prep=0;p.release=null;p.intensity=0;p.overhead=false;p.precision=false;p.safe=false;p.stretch=0;
 s.ball=out;s.receiver=r.side;s.phase='live';s.age=0;s.rally++;
 const prediction=forecast(out,r,s.serving);s.meet=prediction.meet;s.land=prediction.land;s.normal=prediction.meet;s.high=prediction.high;
 s.landingX=s.land.x;s.read=(s.profile||levels[s.level]).read*(s.serving?.59:1)+random(s)*.033;s.plan=null;
 // Learn from visible ball directions only. The next recovery is committed
 // before the player chooses their reply, so a change of direction can beat it.
 if(p.side===1 && !s.serving && !s.drill){
  const key=s.lastWing||'left';
  const direction=clamp(out.vx/7,-1,1);
  s.patterns[key]=s.patterns[key]*.64+direction*.36;
 }else if(p.side===-1 && !s.drill){
  s.lastWing=s.landingX<0?'left':'right';
  s.lean=s.patterns[s.lastWing]*[0,.68,1.56][s.level];
 }
 s.tag=res.tag;s.last=p.side;s.trail.length=0;s.previous=null;
 s.speed=Math.round(Math.hypot(out.vx,out.vy,out.vz)*3.6);
 s.events.push(s.serving?'serve':'hit');
 r.hand=(s.meet.x-r.x)*r.side>=0?1:-1;r.split=r.split>.18?r.split:norm(r.vx,r.vz)<3.5?.72:0;r.holdTime=0;r.release=null;r.face=0;r.curve=0;r.spin=0;r.angle=false;
 s.canHit=false;
}
function service(s,i){
 const user=s.server===1,p=user?s.a:s.b,r=user?s.b:s.a;
 if(user){
  const key=i.aimStep||0;
  s.aimTime=key&&s.aimKey===key?s.aimTime+DT:0;
  if(key&&(key!==s.aimKey||s.aimTime>.28)){
   s.aim=clamp(s.aim+key*(s.aimTime>.28?1.7*DT:.125),-1,1);
  }else if(!key&&Math.abs(i.x)>.11){
   if(!s.steering||Math.sign(i.x)!==Math.sign(s.aim)||Math.abs(i.x)>=Math.abs(s.aim))s.aim=i.x;
   s.steering=true;
  }else if(!key)s.steering=false;
  s.aimKey=key;
  if(i.center)s.aim=0;
 }else move(r,[i.x*6.7,i.z*6.7],s.court,i.boost);
 if(s.drill&&!s.serves){
  if(s.age<.89)return;
  const lane=[-2.22,2.31,-1.04,1.27,0,2.68,-2.75,1.88][s.practice%8];
  const short=s.practice%4===3;
  if(s.special){
   const wide=s.practice%2===1,dir=s.practice%4<2?1:-1;
   const feed=aim({x:0,y:1.38,z:-10.5},dir*(wide?3.94:1.1),wide?10.1:9.4,wide?31:14,wide?980:1900,0,s.court,wide?.09:2.64);
   hit(s,p,{ball:feed,tag:wide?'Wide pass':'High lob',q:.8});return;
  }
  const ball=aim({x:.63,y:1.15,z:-11.4},lane,short?6.15:9.4,short?19:22+.9*s.level,short?-620:1580,0,s.court,.45);
  hit(s,p,{ball,tag:'Feed',q:.8});return;
 }
 if(s.phase==='ready'){
  if(user?i.press>=0:s.age>(s.rallyMode?.42:.97)){
   if(user)s.kind=i.press===6?1:i.press===1?(i.spin>.43?1:2):i.press===2?2:0;
   s.tossV=(5.68+(random(s)*2-1)*.10)*(.985+.025*freshness(p));
   s.phase='toss';s.age=0;p.hand=1;p.shot=0;s.events.push('toss');
  }
  return;
 }
 const t=s.age;
 p.prep=Math.min(.48,t);
 // The toss starts in the free hand and travels toward the hitting shoulder.
 const drift=sat(t/.45);
 s.ball.x=p.x+p.side*(-.22+.54*drift);
 s.ball.y=1.155+s.tossV*t-4.905*t*t;
 s.ball.z=p.z-(.365+.125*drift)*p.side;
 if(user){
  if(i.press<0&&t<.701)return;
  if(i.press<0||Math.abs(t-.525)>.15){
   const msg=i.press<0?'Missed toss':t<.525?'Too early':'Too late';
   s.feedback={msg,tick:s.tick,q:0,tag:'Serve',power:0,speed:0};
   fault(s,msg);return;
  }
 }else if(t<.526)return;
 if(p.z*p.side<BASE+.005||Math.abs(p.x)>HALF+.25){fault(s,'Foot fault');return}
 const q=user?meter(t):s.rallyMode?.82+.14*random(s):.58+.405*random(s);
 const kind=user?(i.press===6?1:i.press===1?(i.spin>.43?1:2):i.press===2?2:0):s.rallyMode?0:(s.second?2:random(s)>.62?1:0);
 p.tossY=s.ball.y;
 const out=serve(p,s.box,user?s.aim:(random(s)*2-1)*(s.rallyMode?.56:.92),q,kind,()=>random(s)*2-1,s.court);
 p.tossY=null;
 hit(s,p,out);
}
function startShot(s,i){
 const a=s.a;
 if(a.dive)return;
 if(i.press===4){
  if(!s.serving||s.meet.t-s.age<.43)dive(a,s.meet);
  return;
 }
 if(a.shot<0){
  if(s.age>.11 && !s.ball.bounces && s.ball.z<5.4){
   const prediction=forecast(s.ball,a,s.serving);
   s.meet=prediction.meet;s.meet.t+=s.age;s.normal=s.meet;s.high=prediction.high;
   if(s.high)s.high.t+=s.age;
  }
  a.hand=s.meet.x>=a.x?1:-1;
  a.prep=0;a.holdTime=0;a.release=null;
 }
 a.safe=i.press===5;
 a.precision=i.press===1;
 a.shot=i.press===6?1:a.safe?0:a.precision?(i.spin>.43?1:0):i.press;a.aimX=i.x;a.aimZ=i.z;
 a.overhead=!!(s.high&&s.high.t>s.age-.02&&i.press===0&&!s.ball.bounces);
 s.meet=a.overhead?s.high:s.normal||s.meet;
 a.hand=a.overhead?1:s.meet.x>=a.x?1:-1;
}
function players(s,i){
 const {a,b,receiver}=s,prof=s.profile||levels[s.level],human=receiver===1;
 if(!human && i.press>=0 && s.meet.t-s.age<.135)s.buffer={...i,tick:s.tick};
 const queued=s.buffer && s.tick-s.buffer.tick<19;
 if(human && (i.press>=0||queued) && a.lock<=0){
  startShot(s,i.press>=0?i:s.buffer);s.buffer=null;
 }
 let remaining=s.meet.t-s.age;
 if(!human&&!s.drill&&s.age>=s.read&&!s.plan){
  s.plan=choose(b,a,()=>random(s),prof);b.shot=s.plan.shot;b.net=s.plan.net;
  b.aimX=s.plan.x;b.aimZ=s.plan.z;b.spin=random(s)*1.3-.51;
  readPass(s,prof);remaining=s.meet.t-s.age;
  if(s.high&&s.high.t>s.age+.13){
   b.overhead=true;b.shot=0;b.hand=1;s.meet=s.high;remaining=s.meet.t-s.age;
   b.aimZ=.15;b.spin=0;s.plan.committed=true;
  }
  if(s.rallyMode){
   b.net=false;b.angle=false;
   if(b.shot>1){b.shot=0;b.aimZ=-.46}
   b.aimX=clamp(b.aimX*.62,-.66,.66);
   b.aimZ=clamp(b.aimZ,-.68,-.34);
   b.spin=clamp(b.spin,-.2,.38);
  }
  // Step in behind a central reply. A lob or a low pass can punish this choice.
  const soft=Math.abs(s.landingX)<1.55 && s.rally>=2 && !s.serving&&!s.rallyMode;
  if(soft && a.z>8.3 && b.z< -8.5 && random(s)<.28+.37*prof.power){
   b.net=true;b.shot=0;b.aimZ=-.68;b.spin=.17;
   b.aimX=(a.x+a.vx*.24>0?-1:1)*(.81+.14*random(s));
  }
  if(!s.rallyMode&&b.z> -8.5 && a.z>7.2){
   b.shot=0;b.angle=true;b.aimZ=.56;
   b.aimX=(a.x+a.vx*.31>0?-1:1)*(.84+.14*random(s));
  }
 }
 if(!human && s.plan && !s.plan.committed && remaining<.275){
  // With an exposed outside leg use a slower high-margin ball to buy recovery.
  // This only uses visible ball flight, position and the CPU's own condition.
  const pressed=b.load>.54 || Math.abs(b.x)>2.38&&Math.abs(b.vx)>2.45;
  if(s.level>0&&pressed&&a.z>8.7&&b.z< -7.4&&s.plan.shot!==2&&random(s)<.37){
   b.precision=true;b.angle=false;b.shot=0;b.spin=.53;
   b.aimX=(a.x>.42?-1:a.x<-.42?1:-Math.sign(b.x))*.58;b.aimZ=-.51;
  }
  if(!s.rallyMode&&a.z<7.7 && s.plan.shot!==2 && random(s)<.28+.56*prof.power){
   b.shot=2;b.aimZ=-.8;b.aimX=a.x>0?-.69:.69;
  }
  if(!s.rallyMode)counter(s);s.plan.committed=true;
 }
 if(!human&&s.plan&&!s.drill)rescue(s,remaining);
 let v=i.independent?[i.moveX*6.84,i.moveZ*6.84]:[i.x*6.84,i.z*6.84];
 if(a.shot>=0 && human&&!a.dive){
  if(a.release==null){
   if(i.hold)a.holdTime+=DT;
   if(i.hold||i.independent){a.aimX=i.x;a.aimZ=i.z}
   if(i.hold||i.press>=0||i.independent){
    if(a.safe)a.shot=0;else if(a.precision)a.shot=i.spin>.43?1:0;
    a.face=clamp(i.face||0,-1,1);
    a.spin=a.shot===1?0:i.spin||0;a.angle=!!i.angle;a.curve=i.curve||0;
   }
   if(i.up||!i.hold){a.release=remaining}
  }
  if(s.manual && i.independent){
   v=[i.moveX*6.84,i.moveZ*6.84];
  }else{
   const cap=s.manual?5.23:6.69;
   v=pursuit(a,s.meet,cap);
  }
 }else if((s.special||!s.manual&&s.level===0) && norm(i.x,i.z)<.04 && a.lock<=0){
  if(human && s.age>.09)v=pursuit(a,s.meet,4.62);
  else if(!human && a.z>9.9 && s.age>.22)v=toward(a,s.landingX*.23,12.3,4.48);
 }
 const recovering=human?b:a;
 if(remaining<.16&&remaining>.04&&!recovering.dive)recovering.split=1;
 const prevA=a.stride,prevB=b.stride;
 move(a,v,s.court,i.boost,human?remaining:2);
 move(b,s.drill?[0,0]:defend(b,s,prof),s.court,!human && remaining<.38&&s.level===2&&
  norm(s.meet.x-b.x,s.meet.z-b.z)>.72+4*Math.max(0,remaining),!human?remaining:2);
 if(a.stride!==prevA && norm(a.vx,a.vz)>2.4)s.events.push('step');
 if(b.stride!==prevB && norm(b.vx,b.vz)>3.2)s.events.push('farstep');
 const p=human?a:b;
 if(p.shot>=0)p.prep+=DT;
}
function live(s,i){
 players(s,i);
 if(s.tick%2===0){s.trail.push(s.ball);if(s.trail.length>5)s.trail.shift()}
 const prev=s.ball;
 const {event,ball,at,impactTime}=advance(prev);s.ball=ball;
 const earlier=s.previous;s.previous=prev;
 if(event==='net'){fault(s,'Net');return}
 if(event==='cord')s.events.push('cord');
 if(event==='bounce'){
  s.events.push('bounce');s.mark={x:at.x,z:at.z,tick:s.tick};
  if(ball.bounces===2){finish(s,-s.receiver,'Two bounces');return}
  const call=ruling(at,s.receiver,s.serving?s.box:0);
  if(Math.abs(call.margin)<=.16&&call.line!=='Net'){

   // Bracket actual impact with the last two positions and the free rebound.
   const path=[{t:-impactTime,b:prev},{t:0,b:at},{t:DT-impactTime,b:ball}];
   if(earlier)path.unshift({t:-impactTime-DT,b:earlier});
   path.push({t:2*DT-impactTime,b:advance(ball).ball});
   s.review={...call,tick:s.tick,path};
  }
  if(!call.in){fault(s,'Out');return}
  if(s.serves&&!ball.tape){finish(s,1,'Service box');return}
  if(s.serving&&ball.tape){finish(s,0,'Let');return}
  if(s.drill&&s.receiver===-1){finish(s,1,'Inside court');return}
 }
 const p=s.receiver===1?s.a:s.b;
 const dz=(ball.z-p.z)*p.side;
 if(ball.bounces && (dz>1.55 || ball.z*p.side>16.46)){finish(s,-s.receiver,'Winner');return}
 if(p.shot<0 || p.lock>0 || (s.serving&&!ball.bounces) || ball.z*p.side<.18)return;
 if(p.dive){
  const {t,ux,uz}=p.dive;
  const x=ball.x-p.x,z=ball.z-p.z;
  if(t<.126||t>.32||ball.y<.112||ball.y>1.03||x*ux+z*uz<.54)return;
  const drop=sat((t-.16)/.26),sy=.496-.217*drop*drop*(3-2*drop);
  const span=Math.hypot(x-.5*ux+.178*uz,z-.5*uz-.178*ux,ball.y-sy);
  if(span>1.188||span<.658)return;
 }else{
  if(ball.y<.112 || ball.y>(p.overhead?2.76:2.57) || dz<-.57 || dz>.47)return;
  if(p.overhead&&ball.y<1.86)p.overhead=false;
  const rel=ball.x-p.x,speed=norm(p.vx,p.vz);
  let reach=ball.y>1.94?1.03:1.345;
  if(ball.y<=1.94){
   const low=ball.y<.56?1-(ball.y-.112)/.448:0;
   const leanBonus=rel*(p.lean||0)>0?.035*Math.min(1,Math.abs(p.lean||0)):0;
   reach=clamp(reach+leanBonus+(p.prep>.22?.018:0)-.075*sat((speed-2.2)/4.6)-.21*low,.94,1.355);
  }
  p.stretch=0;
  const gap=norm(rel,dz);
  if(gap>reach){
   if(gap>reach+.26)return;
   p.stretch=clamp((gap-reach)/.26,0,1);
  }else if(dz<-.29&&Math.abs(rel)>Math.min(1.12,reach-.16))return;
 }
 if(s.manual&&p.side===1 && (p.release==null || p.release>.40 || p.release<-.14))return;
 s.serving=false;
 const level=s.profile||levels[s.level];
 const profile=s.rallyMode&&p.side===-1?{...level,power:Math.max(.86,level.power),scatter:.22}:level;
 hit(s,p,stroke(p,ball,()=>random(s)*2-1,profile,s.court,s.manual));
}
export function step(s,i=idle){
 s.events.length=0;
 if(s.phase==='over')return;
 s.tick++;s.age+=DT;
 for(const p of [s.a,s.b]){
  p.lock=Math.max(0,p.lock-DT);p.swing=Math.max(0,p.swing-DT);
 }
 if(s.phase==='point'){
  const close=s.review&&s.tick-s.review.tick<234;
  if((!close&&s.age>(s.drill?1.5:s.rallyMode?.58:3.2))||(i.press>=0&&s.age>(s.rallyMode?.15:s.drill?.5:1.9))){
   const [a,b]=s.score;
   const over=s.format==='tiebreak'?(won(a,b)||won(b,a)):!!s.matchOver;
   if(over){
    s.matchWinner=s.format==='tiebreak'?(a>b?1:-1):s.format==='bof3'?(s.sets[0]>s.sets[1]?1:-1):(s.games[0]>s.games[1]?1:-1);
    s.phase='over';s.report=summary(s.history);s.events.push('end');
   }else setup(s);
  }
 }else if(s.phase==='live')live(s,i);
 else service(s,i);
}
