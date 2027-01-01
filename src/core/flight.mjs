import {R,clamp,DT} from './constants.mjs';
import {ruling} from './lines.mjs';
// Dimensions in metres. Angular velocity is a world-space vector in rad/s.
// A midpoint integrator is shared by live play, target fitting and interception.
const k=.5*1.2*Math.PI*R*R/.0575;
const rpm=Math.PI/30;
export const surfaces=[
 {name:'Harbour',grip:.64,cor:.754,slide:.11},
 {name:'Riviera',grip:.79,cor:.818,slide:.34}
];
export function launch(p,vx,vy,vz,top=0,curve=0,court=0){
 const length=Math.hypot(vx,vz)||1;
 return {x:p.x,y:p.y,z:p.z,vx,vy,vz,wx:top*rpm*vz/length,
  wy:curve*rpm*Math.sign(vz),wz:-top*rpm*vx/length,
  top,curve,bounces:0,court,checked:false};
}
function drift(b,h){
 const {vx,vy,vz,wx,wy,wz}=b;
 const wind=b.wind,air=b.air??1;
 if((wind&&(wind[0]||wind[1]||wind[2]))||air!==1){
  const wx0=wind?wind[0]:0,wy0=wind?wind[1]:0,wz0=wind?wind[2]:0;
  const w=Math.sqrt(wx*wx+wy*wy+wz*wz);
  const force=(vx0,vy0,vz0)=>{
   const rx=vx0-wx0,ry=vy0-wy0,rz=vz0-wz0;
   const speed=Math.sqrt(rx*rx+ry*ry+rz*rz);
   const sr=w*R/(speed+.01);
   const drag=k*(.51+.034*Math.min(1,sr))*speed;
   const magnus=k*R*.68/(1+1.4*sr);
   return [air*(magnus*(wy*rz-wz*ry)-drag*rx),
    air*(magnus*(wz*rx-wx*rz)-drag*ry)-9.81,
    air*(magnus*(wx*ry-wy*rx)-drag*rz)];
  };
  const a0=force(vx,vy,vz);
  const ux=vx+a0[0]*h*.5,uy=vy+a0[1]*h*.5,uz=vz+a0[2]*h*.5;
  b.x+=ux*h;b.y+=uy*h;b.z+=uz*h;
  const a1=force(ux,uy,uz);
  b.vx+=a1[0]*h;b.vy+=a1[1]*h;b.vz+=a1[2]*h;
 }else{
  const w=Math.sqrt(wx*wx+wy*wy+wz*wz);
  const speed=Math.sqrt(vx*vx+vy*vy+vz*vz);
  const sr=w*R/(speed+.01);
  const drag=k*(.51+.034*Math.min(1,sr))*speed;
  const magnus=k*R*.68/(1+1.4*sr);
  const ux=vx+(magnus*(wy*vz-wz*vy)-drag*vx)*h*.5;
  const uy=vy+(magnus*(wz*vx-wx*vz)-drag*vy-9.81)*h*.5;
  const uz=vz+(magnus*(wx*vy-wy*vx)-drag*vz)*h*.5;
  const f=Math.sqrt(ux*ux+uy*uy+uz*uz)/(speed+.0001);
  b.x+=ux*h;b.y+=uy*h;b.z+=uz*h;
  b.vx+=f*(magnus*(wy*uz-wz*uy)-drag*ux)*h;
  b.vy+=(f*(magnus*(wz*ux-wx*uz)-drag*uy)-9.81)*h;
  b.vz+=f*(magnus*(wx*uy-wy*ux)-drag*uz)*h;
 }
 const loss=1-.047*h;
 b.wx*=loss;b.wy*=loss;b.wz*=loss;
 return b;
}
export function bounce(b){
 const {cor,grip}=surfaces[b.court];
 const e=clamp(cor-.009*(Math.abs(b.vy)-6),.62,.855);
 // Tangential impulse is bounded by Coulomb friction and rolling contact.
 const sx=b.vx+R*b.wz,sz=b.vz-R*b.wx;
 const slip=Math.hypot(sx,sz)||.001;
 const j=Math.min(.404,grip*(1+e)*Math.abs(b.vy)/slip);
 const dx=-j*sx,dz=-j*sz;
 return {...b,y:R,vx:b.vx+dx,vy:Math.abs(b.vy)*e,vz:b.vz+dz,
  wx:b.wx-1.54*dz/R,wz:b.wz+1.54*dx/R,wy:b.wy*.92,bounces:b.bounces+1};
}
export function netHeight(x){return .914+.156*(x/6.4)**2}
export function advance(b,h=DT){
 const n=drift({...b},h);
 if(!b.checked && b.z*n.z<=0 && b.z!==0){
  const dt=h*b.z/(b.z-n.z),q=drift({...b},dt);
  const gap=q.y-netHeight(q.x)-R;
  if(Math.abs(q.x)<=6.4 && gap<=0){
   if(gap<-.025 || q.vy< -6)return {ball:q,event:'net'};
   q.checked=true;q.vx*=.55;q.vz*=.54;q.vy=Math.max(.72,q.vy*.3);
   q.y=netHeight(q.x)+R;q.tape=true;
   return {ball:drift(q,h-dt),event:'cord'};
  }
  n.checked=true;
 }
 if(n.y<R && n.vy<0){
  let t=clamp((b.y-R)/(b.y-n.y),0,1)*h;
  // Refine the substep time at which the felt reaches the court.
  for(let i=0;i<2;i++){
   const probe=drift({...b},t);
   if(Math.abs(probe.vy)>.001)t=clamp(t-(probe.y-R)/probe.vy,0,h);
  }
  const p=drift({...b},t);p.y=R;
  return {ball:drift(bounce(p),h-t),event:'bounce',at:p,impactTime:t};
 }
 return {ball:n};
}
export function inside(p,side,box=0){
 return ruling(p,side,box).in;
}
// Inverse launch solve. Only initial conditions are fitted. After contact the
// ball obeys the same free-flight equations even when a shot misses the court.
export function aim(p,x,z,pace,top,curve,court,minClear=.21){
 const dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz),dir=Math.sign(dz);
 let angle=Math.atan2(dx,Math.abs(dz)),vy=0,net=99;
 function fit(){
  const age=Math.expm1(.019*dist)/(.019*pace);
  vy=(R-p.y)/age+age*(4.9+clamp(top*.000002*pace*pace,-1.9,5));
  for(let n=0;n<5;n++){
   const q=launch(p,Math.sin(angle)*pace,vy,dir*Math.cos(angle)*pace,top,curve,court);
   let t=0;net=99;
   while((z-q.z)*dir>.0001 && t<4){
    const h=Math.min(1/60,(z-q.z)/(q.vz||dir));
    if(h<=0)break;
    const oz=q.z,oy=q.y;
    drift(q,h);t+=h;
    if(q.z*oz<=0 && oz!==q.z)net=oy+(q.y-oy)*oz/(oz-q.z)-netHeight(q.x)-R;
   }
   const ex=x-q.x,ey=R-q.y;
   if(Math.abs(ex)+Math.abs(ey)<.001)break;
   angle+=clamp(ex*Math.cos(angle)/dist,-.25,.25);
   vy+=clamp(ey/Math.max(.09,t)*1.22,-12,12);
  }
 }
 fit();
 for(let i=0;i<3 && net<minClear;i++){
  pace*=clamp(1-(minClear-net)*.50,.68,.975);fit();
 }
 const b=launch(p,Math.sin(angle)*pace,vy,dir*Math.cos(angle)*pace,top,curve,court);
 b.clearance=net;return b;
}
export function forecast(ball,p,serve){
 let b=ball,meet=null,cost=Infinity,land=null,high=null;
 const side=p.side;
 for(let n=1;n<=520;n++){
  const r=advance(b);b=r.ball;
  if(r.event==='net'||b.bounces===2||side*b.z>16.65)break;
  if(r.event==='bounce')land={...r.at,t:n*DT};
  if(!serve&&!b.bounces&&!high&&b.z*side>.35&&b.y<=2.74&&b.y>=2.22&&b.vy<-.45){
   const d=Math.hypot(b.x-.36*side-p.x,b.z+.45*side-p.z);
   if(d<.75+Math.max(0,n*DT-.20)*5.3)high={x:b.x,y:b.y,z:b.z+.45*side,t:n*DT,overhead:true};
  }
  if(b.z*side<.28 || b.y<.24 || b.y>2.48 || (serve&&!b.bounces))continue;
  const height=Math.abs(b.y-1.04);
  const dz=Math.abs(b.z+.48*side-p.z);
  const c=dz+.52*height+(b.y<.54?(.54-b.y)*2:0)+(b.y>1.83?.18:0);
  if(c<cost){cost=c;meet={x:b.x,y:b.y,z:b.z+.48*side,t:n*DT}}
 }
 land??={x:b.x,y:b.y,z:b.z,t:1};
 return {meet:meet||{...land,z:land.z+.5*side},land,high};
}
