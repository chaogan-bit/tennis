import assert from 'node:assert/strict';
import {game,idle,step,meter} from '../src/core/match.mjs';
import {athlete,move,freshness} from '../src/core/movement.mjs';
import {stroke,serve} from '../src/core/strokes.mjs';
import {advance,launch,inside} from '../src/core/flight.mjs';
import {ruling} from '../src/core/lines.mjs';
import {DT,HALF,BASE,BOX,R} from '../src/core/constants.mjs';
import {readZone} from '../src/core/precision.mjs';
import {pose} from '../src/art/pose.mjs';
import {add,mul} from '../src/art/geometry.mjs';
let seed;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<t,a+' vs '+b);
const shot={...athlete(1),shot:0,prep:.55,holdTime:.51,release:.093};
const origin={x:.7,y:1,z:11.64,bounces:1};
function flight(b){
 for(let j=0;j<640;j++){
  const r=advance(b);b=r.ball;
  if(r.event==='net')return null;
  if(r.event==='bounce')return r.at;
 }
 throw Error('no landing');
}
function trial(opts){
 let count=0,inner=0,outer=0,zone,velocity=0,error=0;
 seed=421309;
 for(let n=0;n<1500;n++){
  const result=stroke({...shot,...opts},origin,rand,{},0,true);
  zone=result.zone;
  const b=result.ball;velocity+=Math.hypot(b.vx,b.vy,b.vz)*3.6;
  const at=flight(b);
  if(!at)continue;
  count++;
  const e=Math.hypot((at.x-zone.x)/zone.rx,(at.z-zone.z)/zone.rz);
  error+=Math.hypot(at.x-zone.x,at.z-zone.z);
  if(e<=.548662)inner++;
  if(e<=1)outer++;
 }
 assert(count>1420);
 near(inner/count,.50,.04);near(outer/count,.90,.04);
 return {radius:zone.rx,depth:zone.rz,kmh:velocity/1500,mean:error/count,count,inner,outer};
}
const power=trial({}),accuracy=trial({precision:true}),stretched=trial({vx:6,load:.74,energy:.67,release:.233});
assert(accuracy.radius<power.radius*.7&&accuracy.mean<power.mean&&accuracy.kmh<power.kmh-10);
assert(stretched.radius>power.radius*3);
console.log('1500 physical trajectories per shot', {power,accuracy,stretched});
function serves(offset,kick,dir){
 seed=27513;let valid=0;
 const p=athlete(1);p.x=1.09;p.z=12.28;
 p.tossY=1.155+5.68*(.525+offset)-4.905*(.525+offset)**2;
 for(let n=0;n<500;n++){
  const out=serve(p,-1,dir,meter(.525+offset),kick?2:0,rand,0);
  const at=flight(out.ball);
  if(at&&inside(at,-1,-1))valid++;
 }
 return valid;
}
const rates=[0,.05,.1,.14].map(delta=>[delta,serves(delta,false,0),serves(delta,false,-.88),serves(delta,true,-.88)]);
console.log('500 serves each [seconds late, flat centre, flat wide, kick wide]',rates);
assert(rates[0][2]>rates[2][2]+120&&rates[2][3]>rates[2][2]);
const run=athlete(1);
let best=0;
for(let k=0;k<480;k++){
 move(run,[k%212<106?7:-7,0],0,true);
 if(k<100)best=Math.max(best,run.turn);
}
assert(best>1.4&&run.load>.7&&freshness(run)<.77);
const before=freshness(run);
console.log('Shuttle 4 s [burst left, reserve, speed multiplier, turn degrees]',1-run.load,run.energy,before,best*180/Math.PI);
for(let j=0;j<240;j++)move(run,[0,0],0);
assert(freshness(run)>before&&run.energy<.95);
console.log('Rest 2 s',1-run.load,run.energy,freshness(run));
const reverse=athlete(1);reverse.z=6;
for(let n=0;n<65;n++)move(reverse,[-3.4,5.6],1);
assert(reverse.turn< -2);
for(const side of [-1,1])for(const box of [0,-1,1]){
 const x=(box||1)*HALF,z=side*(box?BOX:BASE);
 const base={x,z,vy:-7,vz:side*18,vx:2},c=ruling(base,side,box);
 for(const direction of [1,-1]){
  const delta=direction*.0001;
  assert.equal(inside({...base,x:x+Math.sign(x)*(c.rx+delta)},side,box),delta<0);
  assert.equal(inside({...base,z:z+side*(c.rz+delta)},side,box),delta<0);
  if(box)assert.equal(inside({...base,x:-box*(.025+c.rx+delta)},side,box),delta<0);
 }
 for(const scale of [.705,.709]){
  const corner=ruling({...base,x:x+Math.sign(x)*scale*c.rx,z:z+side*scale*c.rz},side,box);
  assert.equal(corner.in,scale<.707);
 }
}
let diff=0;
for(const vy of [-1,-4,-9,-15])for(const f of [.1,.34,.69,.96]){
 const b=launch({x:1.01,y:R-vy*f*DT,z:9.685},5.4,vy,22,1780);
 const at=advance(b).at;assert(at);
 let small=b,found=false;
 for(let i=0;i<140;i++){
  const next=advance(small,DT/128);small=next.ball;
  if(next.at){found=true;diff=Math.max(diff,Math.hypot(next.at.x-at.x,next.at.z-at.z));break}
 }
 assert(found);
}
console.log('Bounce max discrepancy to 128 substeps, mm',diff*1000);assert(diff<.0002);
const faults=game();
for(let attempt=0;attempt<2;attempt++){
 step(faults,{...idle,press:0});
 while(faults.phase==='toss')step(faults);
 assert.equal(faults.phase,'point');
 assert.equal(faults.feedback.msg,'Missed toss');
 while(faults.phase==='point')step(faults);
}
assert.deepEqual(faults.score,[0,1]);
for(const court of [0,1])for(const level of [0,1,2])for(const manual of [false,true]){
 const s=game(level,333,{court,drill:2,manual});
 const tags=[];
 for(let n=0;n<3200&&s.practice<4;n++){
  const input={...idle};
  if(s.phase==='live'&&s.receiver===1){
   const old=s.seed,z=readZone(s);
   assert.deepEqual(readZone(s),z);assert.equal(s.seed,old);
   if(z)assert(z.rx>=.68&&(z.x!==s.land.x||z.z!==s.land.z));
   if(s.practice%2){if(s.age>.47&&!s.a.dive)input.press=4}
   else {if(s.age>.23&&s.a.shot<0)input.press=0;input.hold=s.meet.t-s.age>.094}
  }
  step(s,input);
  if(s.events.includes('hit')&&s.last===1){
   tags.push(s.tag);
   const p=s.a,j=pose(p,s),r=add(j.grip,mul(j.axis,.515));
   assert(Math.hypot(p.x+r[0]-s.ball.x,r[1]-s.ball.y,p.z-r[2]-s.ball.z)<.08);
   if(s.tag==='Dive')assert(p.dive&&p.load>.28);
   else assert(s.ball.y>2&&s.speed>125);
  }
 }
 assert.deepEqual(tags,['Smash','Dive','Smash','Dive']);
}
console.log('PASS V4 placement, serve, footwork, corners, drills, recovery, observation and timing');
