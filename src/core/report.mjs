// Compact, data-only match history. Keep simulation independent of presentation.
export function record(history,point){
 history.push({...point});
}
export function summary(history){
 const list=Array.isArray(history)?history:[];
 let serveWon=0,serve=0,returnWon=0,returned=0;
 for(const point of list){
  if(!point||typeof point!=='object')continue;
  if(point.server===1){serve++;if(point.winner===1)serveWon++}
  else if(point.server===-1){returned++;if(point.winner===1)returnWon++}
 }
 if(!serve&&!returned)return list.length?'No completed service or return points.':'No points played yet.';
 const base='Serve '+serveWon+'/'+serve+' · Return '+returnWon+'/'+returned+'.';
 const target=serve&&returned?(serveWon/serve<returnWon/returned?1:-1):serve?1:-1;
 const name=target===1?'Serve':'Return';
 let lost=0,doubleFaults=0,netErrors=0,outErrors=0,releases=0,reaches=0;
 for(const point of list){
  if(!point||point.server!==target||point.winner!==-1)continue;
  lost++;
  const reason=typeof point.reason==='string'?point.reason:'';
  if(/out of reach/i.test(reason))reaches++;
  else if(/double fault/i.test(reason))doubleFaults++;
  else if(/\bnet\b/i.test(reason))netErrors++;
  else if(/(^|·\s*)out$/i.test(reason))outErrors++;
  else if(/release/i.test(reason))releases++;
 }
 const plural=(count,one,many)=>count+' '+(count===1?one:many);
 let cue;
 if(doubleFaults>0&&doubleFaults>=netErrors&&doubleFaults>=outErrors&&doubleFaults>=releases&&doubleFaults>=reaches)
  cue=name+': '+plural(doubleFaults,'double fault','double faults')+'; use Accuracy or more margin.';
 else if(netErrors>0&&netErrors>=outErrors&&netErrors>=releases&&netErrors>=reaches)
  cue=name+': '+plural(netErrors,'net error','net errors')+'; play safer over the net.';
 else if(outErrors>0&&outErrors>=releases&&outErrors>=reaches)
  cue=name+': '+plural(outErrors,'shot out','shots out')+'; build more margin.';
 else if(releases>0&&releases>=reaches)
  cue=name+': '+plural(releases,'mistimed release','mistimed releases')+'; focus on timing.';
 else if(reaches>0)
  cue=name+': '+plural(reaches,'ball out of reach','balls out of reach')+'; move earlier.';
 else if(lost)
  cue=name+': '+plural(lost,'point lost','points lost')+'; stay patient in rallies.';
 else cue=name+' is winning points; keep the pressure on.';
 const text=base+' Cue: '+cue;
 return text.length<180?text:text.slice(0,179);
}
