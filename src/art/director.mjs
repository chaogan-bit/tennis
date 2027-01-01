import {clamp,mix,sat} from '../core/constants.mjs';
const ease=t=>sat(t)**2*(3-2*sat(t));
function freeze(p){
 return {...p,feet:p.feet.map(f=>({...f})),marks:[],dive:p.dive?{...p.dive}:null};
}
function sample(s){
 // Ball, contact, meet and mark objects are replaced on each change in live play.
 return {tick:s.tick,a:freeze(s.a),b:freeze(s.b),phase:s.phase,age:s.age,server:s.server,receiver:s.receiver,
  ball:{...s.ball},mark:s.mark,rally:s.rally,serve:s.serving,serving:s.serving,court:s.court,meet:s.meet,
  drill:s.drill,tag:s.tag,speed:s.speed,trail:s.trail.slice(),last:s.last,winner:s.winner,
  events:s.events.slice(),cinema:true};
}
export function director(){
 const ring=new Array(600);
 let pointer=0,filled=0,clip=null,lastContact=null,time=0,prior=-1,rate=.4,paused=false;
 function clear(){filled=0;clip=lastContact=null;paused=false}
 function record(s){
  if(s.phase==='ready'){filled=0;lastContact=null;return}
  if(s.phase==='point'&&s.age===0&&!lastContact)clip=null;
  if(s.phase==='over'||s.phase==='point'&&s.age>0)return;
  const snapshot=sample(s);
  ring[pointer++%ring.length]=snapshot;filled=Math.min(filled+1,ring.length);
  if(s.events.includes('hit')||s.events.includes('serve'))lastContact=snapshot;
  if(s.phase!=='point'||!lastContact)return;
  const frames=[];
  for(let i=filled;i>0;i--){
   const frame=ring[(pointer-i)%ring.length];
   if(frame.tick>=lastContact.tick-65)frames.push(frame);
  }
  clip={frames,impact:lastContact,index:Math.max(0,frames.indexOf(lastContact))};
 }
 function play(){if(!clip)return false;time=0;prior=-1;paused=false;return true}
 function togglePause(){if(!clip)return false;paused=!paused;return paused}
 function step(dir){
  if(!clip)return false;
  paused=true;
  time=clamp(time+dir,0,Math.max(0,clip.frames.length-1));
  prior=Math.min(clip.frames.length-1,Math.floor(time));
  return true;
 }
 function next(dt){
  const {frames,index,impact}=clip;
  rate=time<index-21?.61:time<index+24?.235:.79;
  if(!paused)time+=clamp(dt,0,67)*.12*rate;
  if(time>=frames.length+22)return null;
  const i=Math.min(frames.length-1,Math.floor(time)),s=frames[i];
  const events=[];
  if(!paused){
   for(let n=prior+1;n<=i;n++)for(const ev of frames[n].events)if(ev==='hit'||ev==='serve'||ev==='bounce')events.push(ev);
  }
  prior=i;
  return {s,events,rate,progress:sat(time/(frames.length+22)),impact,elapsed:(time-index)/120};
 }
 function scan(dir,dt){
  if(!clip)return false;
  paused=true;
  const max=Math.max(0,clip.frames.length-1);
  time=clamp(time+dir*clamp(dt,0,67)*.12*1.35,0,max);
  prior=Math.min(max,Math.floor(time));
  return true;
 }
 return {clear,record,play,next,step,scan,togglePause,isPaused:()=>paused,ready:()=>!!clip};
}
// Close tracking through contact, then a pull-back for the landing.
// Rotate the view around court centre if the strike came from the far end.
export function track(frame,aspect){
 const {s,impact,elapsed:t}=frame,k=impact.last;
 const a=k===1?s.a:s.b,p=k===1?impact.a:impact.b;
 const high=impact.ball.y>1.84;
 const wide=ease((t-.08)/.61),arc=ease((t+.54)/.98);
 const hand=p.contact?.hand||1;
 const focus=mix(a.x*k,p.x*k,.58);
 const z0=Math.abs(p.z);
 const x=mix(focus+hand*(.44+.21*arc),clamp((s.ball.x*k+focus)*.28,-2.68,2.68),wide);
 const y=mix(high?2.07:1.76,5.75,wide);
 const lens=mix(1.62,1.53,wide)*clamp(aspect/1.55,.88,1);
 const z=mix(z0+(high?6.5:5.08)+.86*(1-arc),Math.max(z0+10.8,17.6),wide);
 const pitch=mix(high?.073:.133,.319,wide);
 return {x,y,z,pitch,sn:Math.sin(pitch),cs:Math.cos(pitch),lens,aspect,sign:k,tick:s.tick};
}
