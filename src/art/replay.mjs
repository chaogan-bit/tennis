import {HALF,BASE,BOX,R,sat,clamp,mix} from '../core/constants.mjs';
import {stripe,baselineWidth} from '../core/lines.mjs';
// A slow close-up of the trajectory immediately on either side of impact.
// Render-only. World scale and line placement use the scoring dimensions.
export function replay(c,s,cam){
 const v=s.review;if(!v)return;
 const age=(s.tick-v.tick)/120;
 if(age>=1.95)return;
 const paused=s.phase==='point',w=paused?Math.min(.62,cam.aspect*.44):.354;
 const eye=paused?.5*cam.aspect-w-.035:.5*cam.aspect-w-.029;
 c.save();c.globalAlpha=Math.min(1,(1.95-age)*6);
 c.translate(eye,.118);c.scale(w,w);
 const rect=(x,y,dx,dy,color)=>{c.fillStyle=color;c.fillRect(x,y,dx,dy)};
 const ink='#07192d',lime='#d9ff4d',accent=v.in?lime:'#ff956d';
 c.beginPath();c.roundRect(0,0,1,.627,.031);c.clip();rect(0,0,1,.627,ink);
 const txt=(str,x,y,size,color,align='left')=>{
  c.font='bold '+size*1000+'px Arial, sans-serif';c.fillStyle=color;c.textAlign=align;
  c.save();c.scale(.001,.001);c.fillText(str,1000*x,1000*y);c.restore();
 };
 txt('LINE REPLAY',.044,.078,.052,'#fafcff');
 txt(v.line.toUpperCase(),.96,.078,.043,'#b1c2d1','right');
 c.save();c.beginPath();c.rect(0,.109,1,.389);c.clip();
 const court=s.court?'#b45027':'#116ea5';
 rect(0,.109,1,.39,court);
 const depth=v.box?BOX:BASE,limitX=v.box&&Math.abs(v.x)<HALF/2?-.025*v.box:Math.sign(v.x)*HALF;
 const focusX=Math.abs(v.x-limitX)<.24?(v.x+limitX)/2:v.x;
 const focusZ=Math.abs(v.z-v.side*depth)<.24?(v.z+v.side*depth)/2:v.z;
 const scale=1.86-.32*sat((Math.abs(v.z-v.side*depth)-.116)/.062);
 c.translate(.50,.302);c.scale(scale,scale);c.translate(-focusX,-focusZ);
 const strip=(x,z,w,h)=>rect(x,z,w,h,'#fafbf5');
 for(const sign of [-1,1]){
  strip(sign===1?HALF-stripe:-HALF,-BASE,stripe,2*BASE);
  strip(-5.485,sign===1?BASE-baselineWidth:-BASE,10.97,baselineWidth);
  strip(-HALF,sign===1?BOX-stripe:-BOX,2*HALF,stripe);
 }
 strip(-stripe/2,-BOX,stripe,2*BOX);
 const dot=(x,y,rx,ry,fill,stroke,width=.0012)=>{
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 };
 const t=clamp((age-.42)/.40,-1,1);
 if(t>=0)dot(v.x,v.z,v.rx,v.rz,'#071b32f7','#061223',.0007);
 if(t<1){
  const path=v.path,target=t*(t<0?-path[0].t:path.at(-1).t);
  let j=1;
  while(j<path.length-1&&target>path[j].t)j++;
  const a=path[j-1],b=path[j],f=sat((target-a.t)/(b.t-a.t||1));
  const x=mix(a.b.x,b.b.x,f),z=mix(a.b.z,b.b.z,f);
  const height=Math.max(0,mix(a.b.y,b.b.y,f)-R),r=R*(1+.44*height);
  dot(x+.46*height,z+.20*height,r,r,'#0004');
  c.globalAlpha*=sat((1-t)*3.5);
  const g=c.createRadialGradient(x-r*.31,z-r*.36,.001,x,z,r);
  g.addColorStop(0,'#ffffba');g.addColorStop(.68,'#d4f91c');g.addColorStop(1,'#90ab12');
  dot(x,z,r,r,g,'#6f8120');
  c.beginPath();c.arc(x+r*.9,z+r*.46,r*.92,Math.PI*.82,Math.PI*1.38);
  c.strokeStyle='white';c.lineWidth=.002;c.stroke();
 }
 c.restore();
 if(age<.42){
  txt('IMPACT',.043,.583,.06,'#e5f2ff');
  rect(.377,.554,.56*sat(age/.42),.009,lime);
 }else{
  txt(v.in?'IN':'OUT',.043,.59,.089,accent);
  const mm=Math.abs(v.margin)*1000;
  txt((mm<.5?'<1':Math.round(mm))+' mm '+(v.in?'inside':'outside'),.959,.58,.057,'white','right');
 }
 c.restore();
}
