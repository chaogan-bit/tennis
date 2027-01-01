import {BASE,HALF,BOX,clamp} from './constants.mjs';
// Physical court edges. Stripes are painted inward. The T stripe is shared.
export const stripe=.05;
export const baselineWidth=.10;
export function ruling(at,side,box=0){
 const minX=box>0?-stripe/2:-HALF,maxX=box<0?stripe/2:HALF;
 const far=box?BOX:BASE;
 const x=at.x,z=at.z*side;
 // Estimated contact footprint, not the 67 mm ball silhouette.
 // Orthogonal semiaxes include some skid, bounded to avoid long smears.
 const radius=clamp(.011+.00125*Math.abs(at.vy??6),.011,.024);
 const rx=radius+Math.min(.010,.00045*Math.abs(at.vx||0));
 const rz=radius+Math.min(.014,.00052*Math.abs(at.vz||0));
 const dx=Math.max(minX-x,x-maxX),dz=Math.max(-z,z-far);
 const xx=Math.max(0,dx),zz=Math.max(0,dz);
 const dist=Math.hypot(xx/rx,zz/rz);
 // An ellipse misses a corner if its nearest point in the rectangle
 // lies outside the unit circle in scaled coordinates.
 const margin=dx>0&&dz>0?(1-dist)*Math.hypot(dx,dz)/dist:Math.min(rx-dx,rz-dz);
 const line=dx>0&&dz>0?'Corner':rx-dx<rz-dz?
  (box && Math.abs(x)<HALF/2?'Centre line':'Sideline'):z<far/2?'Net':box?'Service line':'Baseline';
 return {x, z:at.z,side,box,rx,rz,margin,line,in:margin>=-1e-10};
}
