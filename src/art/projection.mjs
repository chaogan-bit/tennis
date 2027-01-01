import {clamp,sat,mix} from '../core/constants.mjs';
// The exact lens is shared by GLSL, screen-space feedback and the net.
export function camera(s,old,aspect,view){
 const a=s.a,serve=s.server===1&&(s.phase==='ready'||s.phase==='toss');
 const intro=serve?1:s.phase==='live'&&s.serving&&s.server===1?sat(1-s.age/.62):0;
 const rush=sat((11-a.z)/9);
 const retreat=Math.max(a.z-12.46,0);
 const forward=sat((a.z-10)*.46);
 const fit=clamp(aspect/1.70,.85,1);
 const k=1.635*fit;
 const target={
  x:clamp(a.x*(.22+forward*.32)+clamp(s.ball.x,-5,5)*.038,-3.15,3.15),
  y:6.22-1.39*intro-.65*rush,
  z:22.96-2.22*intro+retreat*1.14-4.45*rush,
  pitch:.327-.068*intro+.017*rush,
  lens:k-.03*intro-.17*rush,
  aspect, tick:s.tick
 };
 if(old && s.tick>=old.tick && aspect===old.aspect){
  const ticks=Math.min(12,s.tick-old.tick);
  for(const key of ['x','y','z','lens','pitch']){
   const tau=key==='x'?23:retreat>.18?11:21;
   target[key]=mix(old[key],target[key],1-Math.exp(-ticks/tau));
  }
 }
 if(view){
  const panX=clamp(Number(view.panX)||0,-5,5),panZ=clamp(Number(view.panZ)||0,-7,7);
  const zoom=clamp(Number(view.zoom)||1,.62,1.6);
  target.x=clamp(target.x+panX,-5.5,5.5);
  target.z=Math.max(9,target.z+panZ);
  target.lens*=zoom;
 }
 target.sn=Math.sin(target.pitch);target.cs=Math.cos(target.pitch);
 return target;
}
export function project(cam,x,y,z){
 const dir=cam.sign||1;
 const h=cam.y-y,d=cam.z-z*dir;
 const k=cam.lens/(d*cam.cs+h*cam.sn);
 return [(x*dir-cam.x)*k,.5+(h*cam.cs-d*cam.sn)*k,k];
}
