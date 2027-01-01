export function monitor(){
 let mode=0,scale=1;
 const modes=['Auto','Quality','Performance'];
 const actionDelay=new Uint32Array(251);
 const recent=[],bucket=new Uint32Array(251),first=new Uint32Array(251);
 let total=0,samples=0,late=0,time=0,last=0,strong=0,cpu=0,updates=0,low=0;
 const percentile=(arr,ratio)=>{
  const sum=arr.reduce((n,x)=>n+x,0);if(!sum)return 0;
  let p=Math.ceil(sum*ratio);
  for(let i=0;i<arr.length;i++){p-=arr[i];if(p<=0)return i}
  return 250;
 };
 function reset(){
  total=samples=late=time=last=strong=cpu=updates=low=0;
  actionDelay.fill(0);bucket.fill(0);first.fill(0);recent.length=0;
 }
 function adjust(renderer,v){
  scale=v;renderer?.tune(scale,mode===2||scale<.8);
 }
 function toggle(renderer){
  mode=(mode+1)%3;reset();adjust(renderer,mode===2?.74:1);return modes[mode];
 }
 function frame(dt,cost,renderer,swingMs=null){
  if(!(dt>0)||dt>1000)return;
  time+=dt;
  const ms=Math.min(250,Math.round(dt));
  if(total<600000){
   if(swingMs!=null&&swingMs>=0)actionDelay[Math.min(250,Math.round(swingMs))]++;
   total+=dt;samples++;late+=dt>25?1:0;bucket[ms]++;
   if(total<=60000)first[ms]++;
   cpu+=cost;updates++;
  }
  recent.push(dt);if(recent.length>180)recent.shift();
  if(mode!==0||time-last<1800||recent.length<50)return;
  last=time;
  const sorted=recent.slice().sort((a,b)=>a-b);
  const slow=sorted[Math.floor(.90*sorted.length)];
  low=slow>22?low+1:0;
  strong=slow<17.8?strong+1:0;
  if(low>=2&&scale>.5){adjust(renderer,Math.max(.5,scale-.16));low=0}
  if(strong>=5&&scale<1){adjust(renderer,Math.min(1,scale+.05));strong=0}
 }
 function values(){
  const list=recent.slice().sort((a,b)=>a-b);
  return {mode:modes[mode],scale:Math.round(100*scale),seconds:+(total/1000).toFixed(1),samples,
   shotSamples:actionDelay.reduce((n,x)=>n+x,0),shotDispatchToSubmitP95ms:percentile(actionDelay,.95),
   meanFPS:Math.round(1000*samples/(total||1)),recentFPS:Math.round(1000*list.length/(list.reduce((a,b)=>a+b,0)||1)),
   p95ms:percentile(bucket,.95),firstMinuteP95ms:percentile(first,.95),recentP95ms:+(list[Math.floor(list.length*.95)]||0).toFixed(1),
   slowFramesOver25ms:late,mainThreadMs:+(cpu/(updates||1)).toFixed(2)};
 }
 function save(build,canvas,input){
  const v=values();
  const data={build,input,width:canvas.width,height:canvas.height,mode:v.mode,...v,
   limit:'First ten minutes of gameplay, including serve setup. Delays over one second excluded. Histogram capped at 250 ms. Shot delay starts at browser dispatch or gamepad poll and ends at the first render submission after input consumption. Hardware, GPU and display latency excluded.'};
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.href=url;a.download='Breakline-V4-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),6000);
 }
 return {toggle,frame,values,reset,save,apply:r=>adjust(r,scale)};
}
