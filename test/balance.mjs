import {game,step,idle} from '../src/core/match.mjs';
import assert from 'node:assert/strict';
let complete=0;
for(let court=0;court<2;court++)for(let level=0;level<3;level++){
 for(const style of ['centre','wide','angles','net','manual']){
  let all=0,wins=0,hits=0,longest=0,errors=0;
  for(let seed=0;seed<5;seed++){
   const s=game(level,191+seed*7,{court,manual:style==='manual'});
   let dir=1;
   for(let n=0;n<75000&&s.phase!=='over';n++){
    let i={...idle};
    if(s.server===1&&(s.phase==='ready'||s.phase==='toss'&&s.age>.5)){i.press=0;i.x=s.box*.59}
    if(s.phase==='live'){
     if(s.receiver===1){
      if(s.age<.01)dir=s.b.x>0?-1:1;
      i.x=style==='centre'?0:.88*dir;
      i.z=style==='net'?.58:-.23;
      i.angle=style==='angles'&&s.rally%3===1;
      if(s.age>.155&&s.a.shot<0)i.press=style==='angles'&&s.rally%4===0?1:0;
      i.hold=s.meet.t-s.age>.094;
     }else{
      i.x=Math.max(-1,Math.min(1,(s.landingX*.23-s.a.x)*1.3));
      i.z=style==='net'?-.84:Math.max(-1,Math.min(1,(12.41-s.a.z)*1.3));
     }
    }
    step(s,i);
    if(s.events.includes('hit'))hits++;
   }
   assert.equal(s.phase,'over','stalled '+[court,level,style,seed,s.score,s.rally,s.best]);complete++;all+=s.points;wins+=s.score[0];
   longest=Math.max(longest,s.best);errors+=s.history.filter(p=>['Out','Double fault','Net'].includes(p.reason)).length;
  }
  console.log(court?'clay':'hard',level,style,Math.round(wins/all*100)+'%',(hits/all).toFixed(1),'returns per point · longest',longest,'errors',errors);
 }
}
console.log(complete,'tiebreaks completed');
