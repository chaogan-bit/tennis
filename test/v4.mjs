import assert from 'node:assert/strict';
import {athlete,move} from '../src/core/movement.mjs';
import {game,idle,step} from '../src/core/match.mjs';
import {contact,transfer,deflect} from '../src/core/strings.mjs';
import {launch,advance} from '../src/core/flight.mjs';
import {stroke} from '../src/core/strokes.mjs';
import {rescue,readPass} from '../src/core/coverage.mjs';
import {director,track} from '../src/art/director.mjs';
import {monitor} from '../src/io/monitor.mjs';
import {readThermal} from '../tools/thermal.mjs';

const p=Object.assign(athlete(1),{prep:.39,holdTime:.38,release:.093,shot:0});
const b={x:.75,y:1.02,z:11.64,bounces:1,vx:-1,vy:-1.1,vz:27,wx:211,wy:23};
const sw=contact(p,b,1,1,false),edge=contact({...p,release:-.137},{...b,x:1.25,y:.55},0,.3,false);
const mid=contact({...p,release:.21},b,.65,.73,false);
assert.deepEqual([sw.label,mid.label,edge.label],['Sweet spot','Off-centre','Frame']);
assert(sw.quality>mid.quality&&mid.quality>edge.quality);
const a=transfer(sw,b,2000,0,24),f=transfer(edge,b,2000,0,24);
assert(f.pace<a.pace&&a.top<2000);
const fit=launch(b,-3,2,-24,1900,400),miss=deflect(fit,edge,b);
assert(Math.abs(Math.hypot(...edge.normal)-1)<1e-6&&Math.abs(miss.vz)<24);
function shot(face){
 const s=stroke({...p,face},b,()=>0,{},0,true);
 let ball=s.ball;
 for(let i=0;i<450;i++){
  const frame=advance(ball);
  if(frame.event==='bounce')return [frame.at.z,s.ball.top];
  ball=frame.ball;
 }
 throw Error('No bounce');
}
const [oz,ot]=shot(1),[cz,ct]=shot(-1);
assert(oz<cz-.7&&ot>ct+600);
let plants=0,clips=new Set(),maxTurn=0;
for(const k of [-1,1]){
 const runner=athlete(k);
 move(runner,[0,0]);
 for(const target of [[6.6,0],[-6.6,0],[0,-6*k],[5,4*k],[0,0]]){
  for(let i=0;i<95;i++){
   const prev=runner.feet.map(f=>({...f}));
   move(runner,target);
   maxTurn=Math.max(maxTurn,Math.abs(runner.turn));
   runner.feet.forEach((f,j)=>{
    const was=prev[j];
    if(f.u===1&&was.u===1&&runner.slide===0){
     assert.equal(f.x,was.x);assert.equal(f.z,was.z);plants++;
    }
    assert(Number.isFinite(f.x+f.z+f.y)&&f.y>=0);
    if(f.u<1)clips.add(f.clip);
   });
  }
 }
}
assert(maxTurn>1.4&&plants>50&&clips.size>=3);
const cpu={b:athlete(-1),level:2,plan:{},meet:{x:2.2,y:.54,z:-12.56}};
rescue(cpu,.213);assert(cpu.plan.saved&&cpu.b.dive.ux>.99&&cpu.b.load>.25);
const short={b:athlete(-1),level:2,plan:{},age:.24,land:{x:1.8,z:-6.2},ball:launch({x:0,y:1.5,z:3},2,.75,-15,1060,0)};
short.b.z=-9;
readPass(short,{pace:7.1});assert(short.plan.cut&&short.meet.t>.24);
const film=director(),s=game(1,547,{drill:3});
for(let j=0;j<450&&s.phase!=='point';j++){
 step(s,{...idle,press:s.phase==='ready'||s.phase==='toss'&&s.age>.51?0:-1});
 film.record(s);
}
assert(film.ready()&&film.play());
const original=JSON.stringify(s);let time=-1,count=0,sounds=0;
for(let j=0;j<300;j++){
 const frame=film.next(17);if(!frame)break;
 assert(frame.s.tick>=time);time=frame.s.tick;
 assert(Number.isFinite(track(frame,16/9).x));
 sounds+=frame.events.filter(x=>x==='serve').length;count++;
}
assert(count>65&&count<299&&sounds===1);assert.equal(JSON.stringify(s),original);
film.clear();assert(!film.play());
const perf=monitor(),r={tune(v){this.v=v}};
for(let i=0;i<250;i++)perf.frame(33.333,3,r,i%10===0?7:null);
assert(r.v<1&&perf.values().shotDispatchToSubmitP95ms===7&&perf.values().shotSamples===25);
for(let i=0;i<38000;i++)perf.frame(16.6667,3,r);
const result=perf.values();
assert(result.p95ms===17&&result.seconds>=600&&r.v>.99);
perf.frame(48,6,r);assert.equal(result.samples,perf.values().samples);
assert.equal(perf.toggle(r),'Quality');assert.equal(perf.toggle(r),'Performance');assert(r.v<.8);
assert.deepEqual(readThermal('Thermal Status: 2','  temperature: 361'),[2,36.1]);
assert.deepEqual(readThermal('Denied','bad input'),[null,null]);
console.log('PASS V4 • gait clips',clips.size,'grounded ticks',plants,'face depth delta m',(cz-oz).toFixed(2),'• contact, CPU defence, replay, frame budget and USB parser');
