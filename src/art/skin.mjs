import {sub,mul,unit,cross,add,mix3,spin} from './geometry.mjs';
// Shared joint rings with transported axes keep sleeves and skin joined
// through wrist rotation, knee flexion and changes of direction.
function loft(m,rows,reference,n=14){
 let width=reference;
 for(let j=0;j<rows.length;j++){
  const [pos,w,d,col,mat]=rows[j];
  const prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)];
  const travel=sub(next[0],prev[0]),t=unit(travel);
  let depth=cross(t,width);
  if(Math.hypot(...depth)<.01)depth=cross(t,[0,0,1]);
  depth=unit(depth);width=unit(cross(depth,t));
  const index=m.count,dist=Math.max(.008,Math.hypot(...travel));
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,x=Math.cos(a),z=Math.sin(a);
   const slope=-((next[1]-prev[1])*x*x+(next[2]-prev[2])*z*z)/dist;
   const point=add(pos,add(mul(width,x*w),mul(depth,z*d)));
   const normal=add(add(mul(width,x),mul(depth,z*w/d)),mul(t,slope));
   let c=col;
   if(mat>2.5&&mat<3.5){
    const shade=1+.05*Math.sin(i*1.9+j*1.45)+.028*Math.cos(i*.63-j*2.3);
    const r=Math.max(0,Math.min(255,Math.round(((col>>16)&255)*shade)));
    const g=Math.max(0,Math.min(255,Math.round(((col>>8)&255)*shade)));
    const bl=Math.max(0,Math.min(255,Math.round((col&255)*shade)));
    c=(r<<16)|(g<<8)|bl;
   }
   m.vertex(...point,...normal,c,mat);
   if(j){
    const b=index+i,k=index+(i+1)%n;
    m.tri(b-n,k-n,b);m.tri(k-n,b,k);
   }
  }
 }
}
export function leg(m,a,b,c,yaw,palette){
 const {skin,shorts,accent,white,dark}=palette;
 const row=(u,w,d=1,col=skin,mat=1)=>[u<=1?mix3(a,b,u):mix3(b,c,u-1),w,w*d,col,mat];
 loft(m,[
  row(.1,.068),row(.22,.081,1.14),row(.38,.086,1.16),row(.64,.078,1.14),row(.83,.067,1.1),row(.966,.056,1.04),
  row(1,.053,1.07),row(1.105,.05),row(1.22,.055,1.12),row(1.34,.053,1.13),row(1.52,.041,1.13),
  row(1.56,.04),row(1.57,.045,1,white,3),row(1.61,.047,1,white,3),row(1.62,.047,1,accent,3),
  row(1.66,.045,1,accent,3),row(1.67,.044,1,white,3),row(1.71,.042,1,white,3),
  row(1.72,.041,1,dark,3),row(1.74,.04,1,dark,3),row(1.75,.039,1,white,3),row(1.88,.032,1,white,3),row(2,.031,1.04,white,3)
 ],spin([1,0,0],yaw),14);
 loft(m,[row(-.035,.092,1.15,shorts,3),row(.18,.099,1.14,shorts,3),row(.48,.101,1.1,shorts,3),
  row(.61,.096,1.09,shorts,3),row(.64,.097,1.08,accent,3),row(.65,.097,1.09,shorts,3),row(.651,.084,1.06,shorts,3)],spin([1,0,0],yaw),14);
}
export function arm(m,chain,yaw,palette,right,axis){
 const [a,b,c]=chain,{accent,skin,shirt,white,dark,sole}=palette;
 const row=(u,w,d=1,col=skin,mat=1)=>[u<=1?mix3(a,b,u):mix3(b,c,u-1),w,w*d,col,mat];
 const sweat=right?white:dark,sleeve=palette.sleeveless?skin:accent,cuff=palette.sleeveless?skin:shirt;
 loft(m,[row(-.18,.042,1,sleeve,3),row(-.04,.068,1.05,sleeve,3),row(.16,.069,1.06,sleeve,3),
  row(.4,.061,1.03,sleeve,3),row(.46,.059,1.06,cuff,3),row(.49,.058,1.04,cuff,3),row(.5,.059,1.05,sole,3),
  row(.52,.059,1.05,sole,3),row(.525,.05,1.03),row(.68,.046,1.03),row(.87,.038),
  row(1,.035),row(1.14,.037,1.06),row(1.29,.039,1.03),row(1.55,.032),row(1.72,.026),row(1.73,.031,1,sweat,3),
  row(1.78,.031,1,sweat,3),row(1.81,.031,1,accent,3),row(1.84,.03,1,accent,3),row(1.86,.03,1,sweat,3),
  row(1.92,.029,1,sweat,3),row(1.93,.024),row(2,.026)
 ],spin([1,0,0],yaw),14);
 const down=unit(sub(c,b)),along=right?axis:down;
 const outer=unit(cross(along,Math.abs(along[1])<.85?[0,1,0]:[0,0,1]));
 const palm=unit(cross(outer,along));
 m.blob(c,.032,.037,.034,skin,1,12,7);
 for(let k=0;k<4;k++){
  const joint=add(c,mul(right?along:outer,(k-1.5)*.015));
  const knuckle=add(joint,mul(right?outer:down,.039));
  const fingertip=add(knuckle,mul(palm,right?.027:.036-.0024*k));
  m.tube(joint,knuckle,.0095,.008,skin,1,5);
  m.tube(knuckle,fingertip,.008,.006,skin,1,5);
 }
 m.tube(c,add(add(c,mul(palm,.032)),mul(outer,.02)),.016,.011,skin,1,7);
}
