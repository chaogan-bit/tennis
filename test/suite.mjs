import assert from 'node:assert/strict';
import {connect} from '../tools/thor.mjs';
export function suite(modules){
 const get=id=>modules['src/core/'+id+'.mjs'];
 const {game,step,idle,meter}=get('match'),{server,won}=get('rules');
 const {DT,R,HALF,BASE}=get('constants');
 const {axes}=modules['src/io/controls.mjs'];
 const {launch,advance,forecast,aim,bounce,inside}=get('flight');
 const {stroke,serve,target,releaseQuality}=get('strokes');
 const {athlete,move,freshness}=get('movement');
 const {project,camera}=modules['src/art/projection.mjs'];
 const {summary,record}=get('report');
 const close=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<tol,a+' vs '+b);
 assert.equal(DT,1/120);assert.equal(BASE,11.885);assert.equal(R,.0335);
 assert.equal(Array.from({length:9},(_,i)=>server(i)).join(), '1,-1,-1,1,1,-1,-1,1,1');
 assert(won(7,5)&&!won(7,6)&&!won(10,9)&&won(12,10)&&!won(5,0));
 assert(inside({x:HALF,z:-BASE},-1)&&!inside({x:HALF+.1,z:-BASE},-1));
 assert(inside({x:-1,z:-5},-1,-1)&&!inside({x:2,z:-5},-1,-1));
 close(meter(.525),1);close(meter(0),0);
 close(Math.hypot(...axes(.1,.02)),0);close(Math.hypot(...axes(1,1)),1);
 assert(axes(.25,.25)[0]>0 && axes(-.6,.2)[0]<0);
 const p=athlete(1);move(p,[7,0]);assert(p.x>0&&p.vx<1);
 const brake=(court)=>{
  const a=athlete(1);a.vx=6.5;let n=0;
  while(a.vx>0&&n++<140)move(a,[-6,0],court);
  assert(n>10&&n<140);assert(a.stride>0);return a.x;
 };
 assert(brake(1)>brake(0),'longer slide on clay');
 const runner=athlete(1);
 for(let i=0;i<420;i++)move(runner,[i%120<60?7:-7,0],1,true);
 const tired=freshness(runner);assert(tired<.94&&runner.energy<.99);
 for(let i=0;i<255;i++)move(runner,[0,0],1);
 assert(freshness(runner)>tired,'recovery');
 const start={x:1,y:1,z:12};
 const arcs=[-1250,0,1200,3000].map(spin=>aim(start,-3,-10,31,spin,0,0,.2));
 for(const ball of arcs){
  const f=forecast(ball,athlete(-1),false);
  close(f.land.x,-3,.021);close(f.land.z,-10,.033);
  assert(f.land.t>.79&&f.land.t<1.02);
  assert(Math.abs(f.land.vz)<Math.abs(ball.vz));
 }
 assert(arcs[0].clearance<arcs[1].clearance&&arcs[1].clearance<arcs[2].clearance&&arcs[2].clearance<arcs[3].clearance);
 const sample=launch({x:0,y:R,z:10},0,-6,20,1100,0);
 const hard=bounce(sample),clay=bounce({...sample,court:1});
 assert(clay.vy>hard.vy&&clay.vz<=hard.vz&&hard.vz<sample.vz&&hard.vy<6);
 const air=(top,side)=>{
  let b=launch(start,-2,5.7,-27,top,side);
  for(let j=0;j<49;j++)b=advance(b).ball;
  return b;
 };
 assert(air(2200,0).y<air(-900,0).y-.3);
 assert(air(0,1100).x>air(0,-1100).x+.1);
 const low=launch({x:0,y:.26,z:.06},0,0,-21);
 assert.equal(advance(low).event,'net');
 const tape=launch({x:0,y:.941,z:.04},0,-.5,-18);
 assert.equal(advance(tape).event,'cord');
 for(const side of [1,-1])for(const box of [1,-1])for(const kind of [0,1,2]){
  const a=athlete(side);a.x=-box*1.09;a.z=side*12.28;
  const ball=serve(a,box,.67,1,kind,0,0).ball;
  const q=forecast(ball,athlete(-side),true);
  assert(inside(q.land,-side,box),'legal serve');assert(q.meet.t>q.land.t);
 }
 const preset={...athlete(1),shot:0,prep:.5,holdTime:.52,release:.093};
 const res=(arg)=>stroke({...preset,...arg},{x:.7,y:1,z:11.6,bounces:1},()=>0,{},0,true);
 assert(res({}).q>.86);assert(res({release:.26}).q<res({}).q);
 assert(res({vx:6}).q<res({}).q);assert(res({spin:1}).ball.top>res({spin:-1}).ball.top);
 assert(Math.abs(res({holdTime:.06}).ball.vz)<Math.abs(res({}).ball.vz));
 assert(releaseQuality({...preset,release:null},true)===0);
 assert(Math.abs(target({...preset,angle:true}).z)<Math.abs(target(preset).z));
 const t=[0,1,2,3].map(shot=>forecast(res({shot}).ball,athlete(-1),false));
 assert(t[2].land.t>t[0].land.t&&Math.abs(t[3].land.z)<5);
 const cam=camera(game(),null,16/9);assert(project(cam,0,0,BASE)[1]>project(cam,0,0,-BASE)[1]);
 const history=[];record(history,{winner:-1,server:1,shots:2,last:'Drive',reason:'Winner',speed:87,second:false});
 assert.equal(history.length,1);assert.equal(typeof summary(history),'string');assert(summary(history).length<220 && typeof summary([])==='string');
 const bad=game();
 for(let i=0;i<2;i++){
  step(bad,{...idle,press:0});assert.equal(bad.phase,'toss');
  for(let t=0;t<62;t++)step(bad);
  step(bad,{...idle,press:0});assert.equal(bad.phase,'live');bad.ball=low;step(bad);
  assert.equal(bad.phase,'point');
  if(!i){assert.equal(bad.points,0);while(bad.phase==='point')step(bad);assert(bad.second&&bad.server===1)}
 }
 assert.equal(bad.score.join(), '0,1');
 for(const timed of [true,false]){
  const s=game(0,14,{manual:true,drill:true});
  for(let i=0;i<770&&s.phase!=='point';i++){
   const next={...idle};
   if(s.phase==='live' && s.receiver===1){
    if(s.a.shot<0&&s.age>.12)next.press=0;
    next.hold=!timed || s.meet.t-s.age>.095;
   }
   step(s,next);
  }
  assert.equal(s.passed,timed?1:0);assert.equal(s.practice,1);
 }
 const bat=athlete(1),{contact,transfer}=get('strings');
 const incoming={x:.77,y:1,z:11.66,vx:1,vz:27,wx:205,wy:38,vy:-1};
 Object.assign(bat,{shot:0,prep:.4,holdTime:.3,release:.093});
 const clean=contact(bat,incoming,1,1,false);
 const miss=contact({...bat,release:-.137},{...incoming,x:1.25,y:.55},0,.3,false);
 assert.equal(clean.label,'Sweet spot');assert.equal(miss.label,'Frame');
 assert(transfer(miss,incoming,1850,90,26).pace<transfer(clean,incoming,1850,90,26).pace);
 assert(target({...bat,face:1}).z<target({...bat,face:-1}).z);
 // V4 hard gates also apply to owner patches and every OpenCode candidate.
 const {ruling}=get('lines'),{readZone}=get('precision');
 const check=ruling({x:HALF,z:-BASE,vy:-6,vx:1,vz:-15},-1);
 assert(check.in&&check.rx<R&&check.rz<R);
 assert(!inside({x:HALF+.028,z:-BASE,vy:-5},-1));
 assert(inside({x:.038,z:-4,vy:-5},-1,-1));
 assert(res({precision:true}).zone.rx<res({}).zone.rx);
 assert(res({precision:true}).ball.vz>res({}).ball.vz);
 assert(res({load:.8}).zone.rx>res({}).zone.rx*1.5);
 const sprint=athlete(1);
 for(let i=0;i<65;i++)move(sprint,[7,0],0,true);
 assert(sprint.turn>1.35&&sprint.stride>=2);
 const toss=game();
 step(toss,{...idle,aimStep:-1});step(toss);
 step(toss,{...idle,press:0});
 for(let i=0;i<62;i++)step(toss);
 close(toss.aim,-.125);step(toss,{...idle,press:1});
 assert.equal(toss.tag,'Kick serve');
 const demo=game(0,333,{drill:2});
 const applied=[];
 for(let i=0;i<1500&&demo.practice<2;i++){
  const cmd={...idle};
  if(demo.phase==='live'&&demo.receiver===1){
   const seed=demo.seed,cue=readZone(demo);
   if(cue)assert(cue.rx>.6&&cue.x!==demo.land.x&&seed===demo.seed);
   if(!demo.practice&&demo.a.shot<0&&demo.age>.20)cmd.press=0;
   if(demo.practice&&demo.age>.47&&!demo.a.dive)cmd.press=4;
   cmd.hold=!demo.practice&&demo.meet.t-demo.age>.094;
  }
  step(demo,cmd);
  if(demo.events.includes('hit')&&demo.last===1)applied.push(demo.tag);
 }
 assert.equal(applied.join(','),'Smash,Dive');
 const stats=[];
 for(let level=0;level<=2;level++){
  const s=game(level,90210+level,{court:level%2});let hits=0;
  for(let i=0;i<55000 && s.phase!=='over';i++){
   let input=idle;
   if(s.server===1 && (s.phase==='ready'||s.phase==='toss'&&s.age>.51))input={...idle,press:0};
   if(s.phase==='live'&&s.receiver===1)input={...idle,x:s.b.x>0?-.89:.89,z:-.25,
     press:s.a.shot<0&&s.age>.14?(s.rally%5===0?2:s.rally%4===0?1:0):-1,hold:s.meet.t-s.age>.1};
   step(s,input);
   if(s.events.includes('hit'))hits++;
   assert(Number.isFinite(s.ball.x+s.ball.y+s.ball.z+s.a.x+s.b.z),'nonfinite game state');
   assert(s.a.z>0&&s.b.z<0&&Math.abs(s.a.x)<=7.16&&Math.abs(s.b.x)<=7.16);
   assert(s.phase!=='live'||s.age<4.5,'rally stalled');
  }
  assert.equal(s.phase,'over','match stalled');assert.equal(s.history.length,s.points);
  assert(s.report && s.report.length<220 && hits>0 && s.best>=2);
  stats.push([s.score.join('-'),s.best,hits,s.tick]);
 }
 const calls=[];
 const fake=args=>{calls.push(args.join(' '));return args[0]==='devices'?'List of devices attached\nTEST\tdevice\n':''};
 const stop=connect(fake,4173);stop();
 assert(calls.includes('-s TEST reverse --no-rebind tcp:4173 tcp:4173'));
 assert(calls.some(x=>x.includes('android.intent.action.VIEW -d http://127.0.0.1:4173/')));
 assert(calls.at(-1).includes('--remove tcp:4173'));
 assert.throws(()=>connect(()=> 'A device\nB device',4173));assert.throws(()=>connect(()=> 'A unauthorized',4173));
 return stats;
}
