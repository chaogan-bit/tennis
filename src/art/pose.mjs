import {add,sub,mul,unit,mix3,spin,ik,cross} from './geometry.mjs';
import {sat,mix,norm} from '../core/constants.mjs';
const ease=x=>sat(x)**2*(3-2*sat(x));
const offset=(pos,x,y,z)=>add(pos,[x,y,z]);
export function pose(p,s){
 const side=p.side,near=side===1,pace=norm(p.vx,p.vz),run=sat(pace/5.2);
 const serving=s.phase==='toss'&&s.server===side;
 const isServer=s.server===side&&s.phase==='ready'&&s.serving;
 const swinging=p.swing>0,hit=p.contact;
 const overhead=swinging&&(hit.serve||hit.tag==='Smash');
 const age=.49-p.swing,follow=swinging?ease(age/.324):0;
 const recovery=swinging?ease((age-.29)/.205):0;

 const hand=swinging?hit.hand:p.hand;
 const incoming=s.receiver===side&&p.shot>=0&&s.phase==='live';
 const remain=incoming?s.meet.t-s.age:3;
 const race=ease((pace-1.45)/2.85);
 const windup=ease((.46-remain)/.315);
 const set=serving?ease(s.age/.33):incoming?ease(p.prep/.215)*(.19+.81*windup)*(1-.81*race*(1-windup)):0;
 const release=serving?ease((s.age-.36)/.164):incoming?ease((.153-remain)/.153):0;
 const trophy=serving?ease((s.age-.10)/.20):0;
 const backswing=serving?ease((s.age-.27)/.15)*(1-release):0;
 const tuck=serving?ease((s.age-.43)/.12):0;
 const anticipate=incoming?sat((.35-remain)*4):0;
 const reach=incoming?Math.min(1.34,Math.abs(s.meet.x-p.x)):swinging?Math.min(1.34,Math.abs(hit.x-p.x)):0;
 const stretch=sat((reach-.76)/.49)*(swinging?(1-follow):anticipate);
 const contactY=serving?2.79:swinging?hit.y:incoming?s.meet.y:1;
 const low=sat((1.09-contactY)*1.03)*(swinging?(1-follow):anticipate);
 const lateral=side*(p.lean*.115)+hand*stretch*.184;
 const plant=swinging?1-follow:p.intensity;
 const kneeDip=.045*(p.compress||0)+.048*plant+.064*p.slide+.04*run+.034*p.load+.19*low+(serving?(.135*trophy*(1-release)):0);
 const serveBody=serving||isServer?1:overhead&&hit.serve?1-ease(age/.39):0;
 const launch=serving?release:overhead&&hit.serve?1-follow:0;
 const lift=(serving?release:overhead?1-follow:incoming&&p.overhead?release:0)*.195;
 const stepUp=Math.max(p.feet[0].y,p.feet[1].y);
 const breathing=(.009+.012*p.load)*Math.sin(s.tick*.072+side);
 const split=.042*Math.sin(Math.PI*p.split);
 const hip=[-.062*serveBody+.046*lateral+(p.shift||0)*Math.cos(p.turn),.93+breathing-kneeDip+split+lift+stepUp*.24,.118*launch];
 const twist=(swinging?mix(-.32,-1.08,follow)*(1-recovery):isServer?.53:serving?.60+.64*trophy-1.64*release:set*.95*(1-release)-release*.32);
 const stride=p.arm||0;
 const travel=p.turn*(1-.75*set)*(swinging?recovery:1);
 const cycle=race*(1-set)*(swinging?recovery:1);
 const turn=travel+hand*twist+.22*cycle*stride;
 const hipAngle=serveBody*(.45-.69*launch)+p.turn*.67+turn*.24-.155*cycle*stride+hand*set*.18*(1-release);
 const arch=(serving?trophy*(1-release):0)+((overhead&&hit.serve)?follow*.35:0);
 const chest=add(hip,spin([lateral*(1-.7*race),.512-.145*low-.046*run+.03*arch,.107+low*.195+.136*race+.038*p.load-.058*arch],travel));
 // Turn and lean into wide or low contact before solving the arm chain.
 const weight=swinging?1-follow:release;
 const high=sat((contactY-1.58)/.88);
 const shoulder=d=>add(chest,spin([d*.176,-.014+weight*d*high*.103-(serving?d*.068*trophy*(1-release):0),0],turn));
 const local=swinging?[(hit.x-p.x)*side,hit.y,(p.z-hit.z)*side]:
  serving?[.32,2.76,.49]:incoming?[(s.meet.x-p.x)*side,s.meet.y,.48]:[0,1,0];
 if(weight>0){
  const need=sub(local,shoulder(1)),span=Math.hypot(...need);
  const lunge=mul(unit(need),Math.min(.5,Math.max(0,span-1.08))*weight);
  for(let i=0;i<3;i++){
   hip[i]+=lunge[i]*(i===1?.69:.44);
   chest[i]+=lunge[i];
  }
 }
 const neck=add(chest,spin([0,.065,.029],travel)),head=add(neck,spin([0,.152,.038],travel));
 const l=shoulder(-1),r=shoulder(1);
 const feet=p.feet.map(f=>{
  const back=((f.x-p.x)*p.vx+(f.z-p.z)*p.vz)/Math.max(.1,pace);
  const toe=race*sat((-back-.09)/.34)*(1-ease((f.u-.21)/.61)*(f.u<1?1:0));
  const trail=overhead?(.385+.615*ease(age/.128))*(1-ease((age-.166)/.235))*(f.sign>0?1:.055):release*(serving||p.overhead)&&f.sign>0?.46*release:0;
  const front=f.sign<0;
  const shift=serveBody*(front?.152:-.152);
  const stance=serveBody*(front?.13:-.176)+launch*(front?.14:0);
  const foot=[(f.x-p.x)*side+shift+.104*trail,.085+f.y+lift+split+.092*toe+.224*trail,(p.z-f.z)*side+stance-.4*trail];
  const start=add(hip,spin([f.sign*.107,-.01,0],hipAngle));
  const knee=ik(start,foot,spin([f.sign*.235,-.07,1],f.angle),.462,.446);
  return {foot,knee,start,sign:f.sign,angle:f.angle+serveBody*(front?.57:1.12)*(1-launch),pitch:Math.max(toe*.61,f.pitch||0)+trail*.64};
 });
 let ready=add(hip,spin([.30,.27-.071*cycle+.085*cycle*stride,.465-.208*cycle+.287*cycle*stride],travel));
 let left=add(hip,spin([-.19-.1*cycle,.30-.059*cycle-.104*cycle*stride,.514-.206*cycle-.298*cycle*stride],travel));
 let axis=unit(spin([.38,.79-.4*cycle,.45+.31*cycle],travel));
 if(isServer||serving){ready=offset(hip,.35,.147,.38);axis=unit([.25,-.8,.54]);left=[-.22,1.112,.365]}
 let handPos=ready;
 if(serving||incoming&&p.overhead){
  const toss=serving?sat((s.ball.y-1.15)/1.65):set;
  const trophyPos=[.415+.03*trophy,1.55+.19*trophy,-.22-.06*backswing];
  const scratch=[.305,1.33-.055*backswing,-.345-.07*backswing];
  handPos=mix3(ready,mix3(trophyPos,scratch,backswing),set);
  left=mix3(left,[-.105+.035*toss*side,2.0+.36*toss,.3],serving?ease(s.age/.21):set);
  if(serving)left=mix3(left,[-.25,hip[1]+.35,.25],tuck);
  axis=unit(mix3(axis,mix3([-.24,-.82,-.52],[.12,-.93,-.34],backswing),set));
 }else if(incoming){
  const slice=p.shot===1||p.shot===3;
  handPos=mix3(ready,[hand*.489,hip[1]+(slice?.62:.32),-.25],set);
  axis=unit(mix3(axis,[hand*.61,slice?.56:.22,-.73],set));
  left=mix3(left,hand===1?[-.39,hip[1]+.49,.523]:[-.52,hip[1]+.31,-.08],set);
 }
 if(swinging||incoming||serving){
  local[0]=Math.max(-1.62,Math.min(1.62,local[0]));
  const vec=unit(sub(local,r));
  const at=add(local,mul(vec,-.515));
  const blend=swinging?1:release;
  handPos=mix3(handPos,at,blend);axis=unit(mix3(axis,vec,blend));
  const off=hand<0?offset(at,-.081,.013,.038):[-.52,hip[1]+.27,.055];
  left=mix3(left,off,blend);
  if(swinging){
   const chop=hit.kind===1||hit.kind===3,serveHit=overhead&&hit.serve;
   const lob=hit.kind===2||hit.tag==='Lob',drop=hit.tag==='Drop',volley=hit.tag==='Volley';
   const end=[serveHit?-hand*.42:-hand*(overhead?.356:lob?.24:drop?.2:volley?.22:.34),
    serveHit?hip[1]+.14:overhead?1.026:lob?1.69:drop?.86:volley?1.28:chop?1.15:1.62,serveHit?.22:.325];
   handPos=mix3(at,end,follow);
   handPos[2]+=(drop?.2:.337)*Math.sin(follow*Math.PI);
   handPos=mix3(handPos,ready,recovery);
   axis=unit(mix3(unit(mix3(vec,[-hand*.8,chop||overhead?-.54:lob?.72:.61,-.36],follow)),[.38,.79,.45],recovery));
   if(hand<0)left=mix3(offset(handPos,-.079,.015,.04),[-.215,1.17,.41],recovery);
   else left=mix3(left,[-.211,1.17,.41],follow);
  }
 }
 function solveArm(a,b,d){
  const delta=sub(b,a),max=.676;
  const wrist=Math.hypot(...delta)>max?add(a,mul(unit(delta),max)):b;
  return [a,ik(a,wrist,spin([d*.83,-.88,-.71],travel),.328,.326),wrist];
 }
 // The frame rolls around its shaft to follow the strike normal.
 const impact=swinging?hit.impact:null;
 const normal=impact?.normal;
 const face=normal?[normal[0]*side,normal[1],-normal[2]*side]:[0,0,1];
 const edge=unit(cross(axis,Math.abs(axis[2])>.91&&!normal?[0,1,0]:face));
 if(impact&&!p.dive){
  handPos=sub(handPos,mul(add(mul(edge,impact.cross),mul(axis,impact.tip)),1-follow));
 }
 const right=solveArm(r,handPos,1);
 const body={edge:p.dive?null:edge,hip,hipAngle,chest,neck,head,turn,feet,axis,left:solveArm(l,left,-1),right,
  look:travel*.43+Math.atan2((s.ball.x-p.x)*side,Math.abs(s.ball.z-p.z)+1.1)*.74,
  grip:right[2],near,tilt:hand===1?.17:-.13};
 return p.dive?sprawl(body,p,s):body;
}
// A separate low reach keeps both legs behind the hips, with the free hand bracing.
function sprawl(j,p,s){
 const d=p.dive,side=p.side,t=d.t;
 const u=[d.ux*side,0,-d.uz*side],yaw=Math.atan2(u[0],u[2]);
 const amount=ease(t/.128)*(1-ease((t-.47)/(d.duration-.47)));
 const down=ease((t-.16)/.26);
 const lift=.41-.217*down;
 const hip=[0,lift,0];
 const along=(x,y,z)=>add(hip,spin([x,y,z],yaw));
 const chest=along(0,.09,.52),neck=along(0,.14,.58),head=along(0,.22,.703);
 const shoulder=along(.178,.086,.5),other=along(-.178,.086,.5);
 const out=p.contact?.tag==='Dive'&&p.swing>0;
 const b=out?p.contact:s.ball;
 const to=[(b.x-p.x)*side,b.y,(p.z-b.z)*side];
 const dir=unit(sub(to,shoulder));
 const weight=ease((t-.046)/.08)*(1-ease((t-.321)/.18));
 const a=unit(mix3(u,dir,weight));
 const grip=add(shoulder,mul(a,mix(.62,Math.min(.676,Math.max(.16,Math.hypot(...sub(to,shoulder))-.515)),weight)));
 const brace=along(-.355,.083-lift,.68);
 function blend(v,w){return mix3(v,w,amount)}
 j.hip=blend(j.hip,hip);j.chest=blend(j.chest,chest);j.head=blend(j.head,head);j.neck=blend(j.neck,neck);
 for(const k of ['hipAngle','turn','look'])j[k]=mix(j[k],yaw,amount);
 j.axis=unit(blend(j.axis,a));j.grip=blend(j.grip,grip);
 j.right=[blend(j.right[0],shoulder),blend(j.right[1],ik(shoulder,grip,spin([.7,-.6,0],yaw),.346,.334)),j.grip];
 j.left=[blend(j.left[0],other),blend(j.left[1],ik(other,brace,spin([-1,.2,-.33],yaw),.33,.33)),blend(j.left[2],brace)];
 for(const f of j.feet){
  const k=f.sign;
  f.start=blend(f.start,along(k*.104,0,0));
  f.knee=blend(f.knee,along(k*.155,-.093,-.424));
  f.foot=blend(f.foot,along(k*.215,.046+.136*k*(1-down),-.841));
  f.angle=mix(f.angle,yaw+2.72*k,amount);
 }
 return j;
}
