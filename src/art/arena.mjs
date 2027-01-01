import {netHeight} from '../core/flight.mjs';
export function courtObjects(m){
 m.origin();
 const start=m.size;
 for(const d of [-1,1]){
  const x=6.4*d;
  m.tube([x,0,0],[x,1.14,0],.053,.045,0x163449,2,14);
  m.tube([x,1.13,0],[x,1.16,0],.056,.052,0xe2c38e,2);
  m.tube([x,.04,0],[x,.11,0],.08,.074,0x1c3343,1);
  m.tube([x,1.14,0],[x,1.205,0],.062,.038,0xe2c38e,2,6);
  m.tube([x,.84,.02],[x+.08*d,.78,.11],.018,.014,0xd4b178,2,5);
  const stick=4.115*d,top=netHeight(stick);
  m.tube([stick,0,0],[stick,top,0],.018,.016,0xf5f6ee,0,6);
  m.tube([stick,0,0],[stick,.075,0],.036,.03,0x162f40,1,6);
  m.tube([stick,top-.025,0],[stick,top+.012,0],.024,.02,0xe6d3a4,2,5);
 }
 // Courtside player benches and umpire stand, outside the playing lines.
 for(const d of [-1,1]){
  const x=5.15*d,z=-13.55;
  m.tube([x-.68,0,z+.16],[x+.68,0,z+.16],.028,.028,0x1a3042,2,5);
  m.tube([x-.68,.44,z],[x+.68,.44,z],.052,.052,0x194d59,3,6);
  m.tube([x-.68,.47,z+.03],[x+.68,.47,z+.03],.016,.016,0xc9ff44,3,5);
  m.tube([x-.68,.62,z-.19],[x+.68,.62,z-.19],.046,.046,0x194d59,3,6);
  for(const e of [-1,1])m.tube([x+e*.58,0,z+.16],[x+e*.58,.62,z-.19],.024,.024,0x182c3c,2,5);
 }
 const ux=-7.15,uz=-.35;
 for(const e of [-1,1]){
  m.tube([ux+e*.25,0,uz],[ux+e*.18,1.54,uz],.028,.024,0x183247,2,5);
  m.tube([ux+e*.25,0,uz+.34],[ux+e*.18,1.54,uz+.12],.02,.018,0x183247,2,5);
 }
 m.tube([ux-.29,.86,uz+.04],[ux+.29,.86,uz+.04],.036,.036,0x1e5864,3,6);
 m.tube([ux-.3,1.46,uz+.06],[ux+.3,1.46,uz+.06],.036,.036,0x1e5864,3,6);
 m.tube([ux-.25,.98,uz+.18],[ux+.25,.98,uz+.18],.022,.022,0x182c3c,2,5);
 // Low LED perimeter boards and courtside kit add depth without draw calls.
 for(const d of [-1,1]){
  const x=8.72*d;
  m.tube([x,.42,-14.8],[x,.42,8.6],.34,.34,0x0d2434,2,4);
  m.tube([x,.79,-14.8],[x,.79,8.6],.022,.022,d>0?0x66f6da:0xc8ff45,6,4);
  m.tube([x,.1,-14.8],[x,.1,8.6],.03,.03,0x07131f,1,4);
 }
 // Stadium roof line, floodlight towers and hanging banners frame the stands.
 m.tube([-11.2,5.55,-20.9],[11.2,5.55,-20.9],.11,.11,0x0b1d30,2,5);
 m.tube([-11.2,5.95,-20.3],[11.2,5.95,-20.3],.055,.055,0x243d55,2,4);
 for(const x of [-10.8,-5.4,0,5.4,10.8]){
  m.tube([x,5.55,-20.9],[x,5.95,-20.3],.05,.045,0x1d344b,2,4);
 }
 for(const d of [-1,1]){
  const x=10.45*d;
  m.tube([x,2.6,-19.1],[x,6.35,-19.1],.09,.065,0x132a3e,2,6);
  m.tube([x,6.35,-19.1],[x-d*.65,6.55,-19.1],.055,.045,0x1b354d,2,5);
  for(const n of [-1,0,1])m.blob([x-d*.62+n*d*.11,6.6+n*.035,-19.02],.075,.055,.075,0xfff0c8,6,6,3);
  for(const z of [-10,-3])m.blob([d*11.3,5.25,z],.1,.075,.1,d>0?0xe4ffd0:0xffeecc,6,6,3);
  for(let k=0;k<5;k++){
   const col=[0x0e7980,0xc8ff45,0xf2f5ef,0xd86045,0x197a93][(k+(d>0?0:2))%5];
   const bx=d*(7.3+k*1.05),bw=.28,bh=.66,by=4.25,bz=-20.25,b0=m.count;
   m.vertex(bx-bw,by-bh,bz,0,0,1,col,3);m.vertex(bx+bw,by-bh,bz,0,0,1,col,3);
   m.vertex(bx+bw,by+bh,bz,0,0,1,col,3);m.vertex(bx-bw,by+bh,bz,0,0,1,col,3);
   m.tri(b0,b0+1,b0+2);m.tri(b0,b0+2,b0+3);
   m.tube([bx-.3,by+bh+.06,bz],[bx+.3,by+bh+.06,bz],.018,.018,0xd8c89a,2,4);
   m.tube([bx-.3,by-bh-.06,bz],[bx+.3,by-bh-.06,bz],.014,.014,0xd8c89a,2,4);
  }
 }
 // Ball basket, spare balls, bottles and towels by the player benches.
 const bx=6.45,bz=-13.55;
 m.tube([bx,0,bz],[bx,.38,bz],.2,.27,0x184b58,2,10);
 m.tube([bx,.38,bz],[bx,.43,bz],.285,.285,0xbfe9e3,2,10);
 for(const [ox,oz,oy] of [[-.09,.04,.47],[.08,.02,.47],[0,-.09,.47],[-.02,.02,.54]])
  m.blob([bx+ox,oy,bz+oz],.044,.044,.044,0xd8f23c,0,6,3);
 // Two ball kids wait ready by the back corners.
 for(const d of [-1,1]){
  const kx=7.55*d,kz=-12.55;
  m.blob([kx,.31,kz],.15,.3,.13,0x16364a,3,7,4);
  m.blob([kx,.68,kz+.02],.13,.16,.12,0x1b6d78,3,7,4);
  m.blob([kx,.91,kz+.03],.1,.12,.105,0xbd8162,1,8,5);
  m.blob([kx,.995,kz+.015],.11,.052,.115,0x1e344d,3,7,3);
  m.tube([kx-.13,.61,kz+.05],[kx-.06,.35,kz+.18],.045,.035,0xbd8162,1,5);
  m.tube([kx+.13,.61,kz+.05],[kx+.06,.35,kz+.18],.045,.035,0xbd8162,1,5);
 }
 for(const d of [-1,1]){
  const x=5.15*d,z=-13.55;
  m.blob([x-.42,.55,z-.02],.13,.085,.115,d>0?0x163646:0x1d5960,3,6,4);
  m.tube([x+.26,.5,z+.05],[x+.42,.5,z+.07],.055,.05,0xf1f5ef,3,5);
  m.tube([x-.12,.49,z-.03],[x-.12,.67,z-.03],.025,.03,0x7fe6d6,2,6);
  m.tube([x-.03,.49,z-.01],[x-.03,.64,z-.01],.023,.027,0xe4f5ff,2,6);
 }
 for(let j=0;j<32;j++){
  const a=-6.4+.4*j,b=a+.4;
  m.tube([a,netHeight(a),0],[b,netHeight(b),0],.029,.029,0xf5f6ee,0,6);
 }
 m.tube([0,0,.025],[0,.918,.025],.021,.021,0xf5f6ee,0,7);
 const net=m.size;
 for(let j=0;j<32;j++){
  const a=-6.4+.4*j,b=a+.4,i=m.count;
  for(const x of [a,b]){
   m.vertex(x,0,0,0,0,1,0x000000,7);
   m.vertex(x,netHeight(x),0,0,0,1,0x000000,7);
  }
  m.tri(i,i+1,i+2);m.tri(i+2,i+1,i+3);
 }
 return {start,net};
}
export function branding(){
 const a=document.createElement('canvas');a.width=768;a.height=144;
 const c=a.getContext('2d');c.fillStyle='white';c.textAlign='center';
 c.font='italic 1000 98px Arial';c.fillText('BREAKLINE',384,108,728);
 return a;
}
