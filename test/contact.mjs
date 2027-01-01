import assert from 'node:assert/strict';
import {game,step,idle} from '../src/core/match.mjs';
import {pose} from '../src/art/pose.mjs';
import {add,mul} from '../src/art/geometry.mjs';
const distances=[];
for(let seed=0;seed<12;seed++){
 const s=game(1,seed+987,{court:seed%2});
 for(let n=0;n<40000&&s.phase!=='over';n++){
  const press=s.phase==='ready'||s.phase==='toss'&&s.age>.515?0:s.phase==='live'&&s.receiver===1&&s.a.shot<0&&s.age>.18?0:-1;
  step(s,{...idle,press,x:s.phase==='live'&&s.receiver===1?s.b.x>0?-.9:.9:0,
   hold:s.phase==='live'&&s.receiver===1&&s.meet.t-s.age>.095});
  if(!s.events.includes('hit')&&!s.events.includes('serve'))continue;
  const p=s.last===1?s.a:s.b,j=pose(p,s);
  const r=add(j.grip,mul(j.axis,.515));
  const error=Math.hypot(p.x+p.side*r[0]-s.ball.x,r[1]-s.ball.y,p.z-p.side*r[2]-s.ball.z);
  assert(Number.isFinite(error));distances.push([error,s.tag,p.hand]);
 }
}
distances.sort((a,b)=>a[0]-b[0]);
const value=q=>distances[Math.floor((distances.length-1)*q)][0];
console.log('3D string-centre gap at simulation contact, metres',distances.length,'hits. Median',value(.5),'p95',value(.95),'max',value(1));
assert(value(.95)<.06);assert(value(1)<.16);
