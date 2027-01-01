// SI units. Near player is +z, +x points to screen right.
export const DT=1/120;
export const R=.0335;
export const HALF=4.115;
export const BASE=11.885;
export const BOX=6.4;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const sat=v=>clamp(v,0,1);
export const mix=(a,b,t)=>a+(b-a)*t;
export const norm=(x,z)=>Math.hypot(x,z);
export const shots=['Drive','Slice','Lob','Drop'];
export const levels=[
 {name:'Club',pace:5.4,read:.265,scatter:1.0,power:.59,style:'counter'},
 {name:'Pro',pace:6.48,read:.185,scatter:.65,power:.82,style:'clash'},
 {name:'Tour',pace:7.1,read:.134,scatter:.42,power:.97,style:'allcourt'}
];
