import {add,sub,mul,mix3,unit,cross,spin} from './geometry.mjs';
import {pose} from './pose.mjs';
import {leg,arm} from './skin.mjs';
const teal=0x017478,dark=0x09152b,white=0xf5f9f6,acid=0xc5ff32;
function racket(m,j,rim){
 const {grip,axis}=j;
 const face=j.edge||unit(cross(axis,Math.abs(axis[2])>.88?[0,1,0]:[0,0,1]));
 const pos=(x,y)=>add(add(grip,mul(axis,x)),mul(face,y));
 m.tube(pos(-.09,0),pos(.118,0),.019,.016,white,1,9);
 for(let i=0;i<7;i++)m.tube(pos(-.085+i*.027,0),pos(-.083+i*.027,0),.0192,.0192,0x95a7b8,0,6);
 for(const sign of [-1,1]){
  m.tube(pos(.105,0),pos(.369,sign*.088),.014,.011,0x142337,2,7);
  m.tube(pos(.226,sign*.039),pos(.303,sign*.064),.013,.012,rim,2,7);
 }
 const point=a=>pos(.515+.185*Math.cos(a),.139*Math.sin(a));
 for(let i=0;i<28;i++)m.tube(point(i*Math.PI/14),point((i+1)*Math.PI/14),.012,.012,i%14<5?rim:0x121f32,2,6);
 for(let i=-6;i<=6;i++){
  const t=i/7,h=Math.sqrt(1-t*t);
  m.tube(pos(.515+t*.18,-h*.139),pos(.515+t*.18,h*.139),.0016,.0016,0xc5deda,0,3);
  m.tube(pos(.515-h*.185,t*.138),pos(.515+h*.185,t*.138),.0016,.0016,0xd7e6dd,0,3);
 }
}
export function player(m,p,s){
 m.origin(p);
 const j=pose(p,s),look=j.near?null:s.profile;
 const skin=look?.skin??(j.near?0xbe7146:0x96593b);
 const shirt=look?.shirt??(j.near?white:0xff5534),accent=look?.accent??(j.near?teal:0xff9950),shorts=look?.shorts??(j.near?dark:0x181b2b);
 const sole=look?.sole??(j.near?acid:0xff6239);
 const palette={skin,shirt,accent,shorts,white,dark,sole,sleeveless:!!look?.sleeveless};
 const {hip,chest,head,turn,neck,hipAngle}=j;
 const {blob,tube}=m;
 for(const {start,knee,foot,sign,angle,pitch=0} of j.feet){
  const cp=Math.cos(pitch),sp=Math.sin(pitch);
  const on=(x,y,z)=>add(foot,spin([x,y*cp-z*sp,z*cp+y*sp],angle));
  const calf=t=>mix3(knee,foot,t),thigh=t=>mix3(start,knee,t);
  leg(m,start,knee,foot,hipAngle,palette);
  tube(add(start,spin([sign*.102,0,0],hipAngle)),add(thigh(.63),spin([sign*.116,0,0],hipAngle)),.011,.008,accent,3,6);
  blob(on(0,-.057,.05),.058,.026,.128,0x192942,1,14,6,angle,pitch);
  blob(on(0,-.037,.048),.06,.032,.132,white,1,14,7,angle,pitch);
  blob(on(0,.006,-.01),.056,.06,.085,accent,3,12,7,angle,pitch);
  blob(on(0,-.009,.083),.056,.05,.09,white,3,12,7,angle,pitch);
  blob(on(0,-.014,-.058),.056,.03,.036,0x162231,3,10,6,angle,pitch);
  tube(on(sign*.052,-.008,.088),on(sign*.052,.018,.017),.011,.01,dark,3,5);
  for(let n=0;n<3;n++)tube(on(-.024,.04-n*.005,.036+n*.022),on(.024,.04-n*.005,.036+n*.022),.0032,.0032,white,0,4);
 }
 const at=t=>mix3(hip,chest,t);
 m.garment([[at(-.315),.148,.103,hipAngle,shorts,3],[at(-.18),.174,.121,hipAngle,shorts,3],
  [at(.046),.156,.106,hipAngle,shorts,3],[at(.116),.128,.09,hipAngle,dark,3]],28);
 const row=(t,w,d,color)=>[at(t),w,d,hipAngle+(turn-hipAngle)*t,color,3];
 m.garment([row(.024,.166,.116,shirt),row(.092,.17,.112,shirt),row(.135,.155,.108,shirt),
  row(.205,.149,.104,shirt),row(.264,.144,.099,shirt),row(.354,.141,.101,shirt),
  row(.44,.142,.105,shirt),row(.58,.157,.109,shirt),row(.664,.168,.116,j.near?0xb0eddb:0xff7355),
  row(.71,.176,.121,j.near?0x66c5bc:0xff632f),row(.785,.182,.123,accent),
  row(.805,.184,.121,accent),row(.96,.196,.108,accent),row(1,.186,.104,accent),
  row(1.062,.123,.078,shirt),row(1.076,.076,.064,shirt)],30);
 // Technical yoke, seam piping and contrast collar.
 for(const side of [-1,1]){
  const shoulder=add(at(.906),spin([.166*side,0,-.061],turn));
  const yoke=add(at(.814),spin([side*.003,0,-.13],turn));
  tube(shoulder,yoke,.008,.006,j.near?acid:white,3,7);
  for(let n=0;n<3;n++){
   const base=add(at(.177+n*.051),spin([.138*side,0,-.072],hipAngle*.65+turn*.35));
   tube(base,add(base,spin([-.036*side,.021,-.026],turn)),.006,.0045,accent,3,6);
  }
  // Side performance panel follows the torso twist.
  tube(add(at(.13),spin([.121*side,0,.061],hipAngle*.7+turn*.3)),
   add(at(.67),spin([.147*side,0,.059],turn)),.006,.005,j.near?0x0b8a88:0xffbd99,3,6);
 }
 // Chest crest and centre placket, built from lightweight material geometry.
 const chestMark=(x,t,z)=>add(at(t),spin([x,0,z],turn));
 tube(chestMark(-.039,.635,.111),chestMark(0,.585,.124),.006,.005,j.near?teal:dark,3,5);
 tube(chestMark(-.039,.535,.111),chestMark(0,.585,.124),.006,.005,j.near?teal:dark,3,5);
 tube(chestMark(0,.52,.126),chestMark(0,.82,.112),.0035,.0035,j.near?0x0b8a88:white,3,4);
 tube(add(hip,spin([-.032,.13,.111],hipAngle)),add(hip,spin([.032,.13,.111],hipAngle)),.006,.005,white,3,4);
 // Back name bar and player number, visible from the broadcast camera.
 const backMark=(x,t,z)=>add(at(t),spin([x,0,z],turn));
 const ink=j.near?teal:dark;
 tube(backMark(-.072,.795,-.093),backMark(.072,.795,-.095),.0055,.0045,white,3,5);
 if(j.near){
  tube(backMark(-.02,.60,-.108),backMark(.012,.665,-.105),.008,.007,ink,3,5);
  tube(backMark(.012,.665,-.105),backMark(.012,.485,-.11),.008,.007,ink,3,5);
 }else{
  tube(backMark(-.035,.665,-.101),backMark(.038,.665,-.105),.008,.007,ink,3,5);
  tube(backMark(.038,.665,-.105),backMark(-.016,.485,-.11),.008,.007,ink,3,5);
 }
 tube(at(1.028),neck,.076,.062,dark,3,16);
 tube(neck,head,.064,.07,skin,1,14);
 arm(m,j.left,turn,palette,false,j.axis);
 arm(m,j.right,turn,palette,true,j.axis);
 const yaw=j.look;
 const pos=(x,y,z)=>add(head,spin([x,y,z],yaw));
 const innerSkin=j.near?0x8c4c30:0x6d3c27,iris=j.near?0x4a3323:0x2b1f18;
 const hair=look?.hair??(j.near?0x34201a:0x21191c),hairLight=look?.hairLight??(j.near?0x5b3a29:0x35282b);
 // Neck tendons and throat keep the head connected to the shoulders.
 tube(pos(-.036,-.132,.031),pos(-.014,-.068,.069),.013,.01,skin,1,6);
 tube(pos(.036,-.132,.031),pos(.014,-.068,.069),.013,.01,skin,1,6);
 blob(pos(0,-.11,.052),.017,.026,.017,skin,1,7,3,yaw);
 blob(head,.084,.122,.103,skin,1,22,16,yaw);
 blob(pos(0,-.048,.021),.073,.076,.086,skin,1,20,11,yaw);
 if(look?.beard)blob(pos(0,-.09,.05),.066,.034,.052,hairLight,4,10,4,yaw);
 // Cheekbones, nose bridge, tip, nostrils and chin.
 for(const sign of [-1,1])blob(pos(sign*.043,-.028,.066),.026,.023,.021,skin,1,8,4,yaw);
 tube(pos(0,.015,.095),pos(0,-.022,.112),.007,.0085,skin,1,7);
 blob(pos(0,-.029,.108),.0165,.024,.019,skin,1,9,5,yaw);
 for(const sign of [-1,1])blob(pos(sign*.0085,-.043,.114),.0045,.003,.0045,innerSkin,0,5,2,yaw);
 blob(pos(0,-.096,.074),.029,.017,.024,skin,1,9,4,yaw);
 tube(pos(-.027,-.067,.098),pos(.027,-.067,.098),.004,.0032,0x6f3328,1,7);
 blob(pos(0,-.077,.101),.021,.0055,.008,j.near?0x9a5646:0x7c4336,1,8,3,yaw);
 for(const sign of [-1,1]){
  blob(pos(sign*.084,-.005,-.001),.016,.032,.021,skin,1,10,6,yaw);
  blob(pos(sign*.086,-.005,.008),.007,.016,.01,innerSkin,1,7,3,yaw);
  blob(pos(sign*.037,.004,.09),.015,.0076,.0095,0xdfe4df,0,10,5,yaw);
  blob(pos(sign*.037,.004,.097),.006,.006,.0048,iris,0,8,3,yaw);
  blob(pos(sign*.037,.004,.101),.0028,.0028,.0022,0x100d0c,0,5,2,yaw);
  tube(pos(sign*.022,.014,.096),pos(sign*.055,.016,.087),.0032,.0024,innerSkin,1,5);
  tube(pos(sign*.015,.024,.096),pos(sign*.061,.031,.077),.007,.0048,0x39261f,0,7);
 }
 blob(pos(0,.056,-.018),.096,.089,.114,hair,4,18,12,yaw);
 blob(pos(0,.008,-.059),.092,.082,.068,hair,4,16,10,yaw);
 if(look?.longHair)blob(pos(0,-.012,-.048),.098,.11,.082,hair,4,14,8,yaw);
 for(let i=0;i<24;i++){
  const phi=2.4*i,k=.053+.025*Math.cos(i*.72);
  blob(pos(k*Math.cos(phi),.102+.026*Math.sin(i*.72),k*Math.sin(phi)-.008),.036,.036,.041,i%4?hair:hairLight,4,8,6,yaw);
 }
 // Layered hair strands and taper around the hairline.
 for(let i=0;i<10;i++){
  const a=i*2.399,r=.072+.013*Math.cos(i*.73),y=.089+.022*Math.sin(i*.91);
  tube(pos(r*Math.cos(a)*1.02,y+.012,r*.92*Math.sin(a)-.013),
   pos(.092*Math.cos(a),y-.016,-.017+.096*Math.sin(a)),.0095,.0055,i%3?hair:hairLight,4,4);
 }
 const capOn=!j.near&&(look?!!look.cap:true);
 if(capOn){
  const cap=look?.capColor??look?.accent??0x131a29;
  blob(pos(0,.08,-.011),.11,.082,.129,cap,3,18,10,yaw);
  blob(pos(0,.047,.111),.106,.01,.083,cap,3,15,6,yaw);
  for(const x of [-.05,0,.05])tube(pos(x*.72,.144,-.036),pos(x*.36,.065,.091),.005,.0034,0x27334d,3,4);
  blob(pos(0,.162,-.011),.014,.008,.014,white,3,7,2,yaw);
  blob(pos(0,.098,.12),.01,.0065,.005,white,3,7,2,yaw);
 }
 const band=look?look.band:(j.near?white:dark);
 if(band!=null)tube(pos(0,.03,-.009),pos(0,.061,-.011),.11,.114,band,3,20);
 blob(pos(0,.043,-.117),.022,.017,.015,j.near?teal:(look?.accent??white),3);
 racket(m,j,sole);m.origin();
}
