import {game,step,idle} from '../src/core/match.mjs';
import {aim,forecast} from '../src/core/flight.mjs';
for(let top of [-1250,0,1200,3000]){
 let b=aim({x:1,y:1,z:12},-3,-10,31,top,0,0,.2);
 let p=forecast(b,game().b,false);
 console.log('rpm / vx vy vz net landingX landingZ t contactY',top,...[b.vx,b.vy,b.vz,b.clearance,p.land.x,p.land.z,p.land.t,p.meet.y].map(v=>v.toFixed(2)));
}
for(let l of [0,1,2]){
 let s=game(l);
 for(let n=0;n<60000&&s.phase!=='over';n++){
  let p=s.phase==='ready'||s.phase==='toss'&&s.age>.505?0:s.phase==='live'&&s.receiver===1&&s.a.shot<0&&s.age>.17?0:-1;
  step(s,{...idle,press:p,x:s.phase==='live'&&s.receiver===1?s.b.x>0?-.92:.92:0,hold:s.phase==='live'&&s.receiver===1&&s.meet.t-s.age>.093});
  if(s.phase==='point'&&s.age===0)console.log(s.score.join(),s.reason,s.rally,s.a.load.toFixed(1),s.b.energy.toFixed(2));
 }
 console.log(l,s.phase,s.best,s.tick);
}
