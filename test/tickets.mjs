import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
export function ticketTest(key,js){
 const modules=runInNewContext(js.slice(0,js.indexOf('modules["src/app.mjs"]='))+'\nmodules',{}, {timeout:900,contextCodeGeneration:{strings:false,wasm:false}});
 if(key==='01-report'){
  const {summary}=modules['src/core/report.mjs'];
  const h=[[1,1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([server,winner])=>Object.freeze({server,winner,reason:'Winner',last:'Drive',speed:110,shots:3,second:false}));
  const msg=summary(Object.freeze(h));assert(msg.includes('Serve 2/3') && msg.includes('Return 1/2') && msg.length<180,'missing serve/return breakdown');
  assert(!/NaN|Infinity|<|>/.test(summary([])));assert(summary(h.slice(0,2)).includes('Return 0/0'));
 }else if(key==='02-tactics'){
  const {choose}=modules['src/core/tactics.mjs'];
  const p=Object.freeze({x:1,z:-10,vx:1,vz:0,load:.14,side:-1});
  const shots=new Set();
  for(let i=0;i<100;i++){
   const a=choose(p,Object.freeze({...p,z:2,side:1}),()=>i/100,{power:.82,pace:6.4,read:.17,scatter:.65});
   assert(Math.abs(a.x)<=1 && Math.abs(a.z)<=1 && [0,1,2,3].includes(a.shot));shots.add(a.shot);
  }
  assert(shots.has(2)&&shots.size>1,'mix lobs and passes');
 }else if(key==='03-stick'){
  const {axes}=modules['src/io/controls.mjs'];let prev=0;
  for(let n=0;n<=100;n++){const val=axes(n/100,0)[0];assert(val>=prev && val<=1);prev=val}
  for(const v of [NaN,Infinity,undefined])assert(axes(v,.2).every(Number.isFinite));
  assert(axes(.27,0)[0]<.1/.83 && axes(.27,0)[0]>0);assert.equal(axes(.71,0,0)[0],.71);
 }else if(key==='04-rules'){
  const {tennisPoint:f}=modules['src/core/rules.mjs'];
  assert.equal(f(3,3,1).label,'Ad in');assert.equal(f(3,4,1).label,'Deuce');
  assert.equal(f(3,3,-1,true).winner,-1);assert.equal(f(0,1,1).label,'15-15');
  assert.equal(f(4,3,1).winner,1);
 }
 console.log('Ticket tests passed · '+key);
}
