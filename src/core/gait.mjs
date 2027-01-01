import {sat,mix} from './constants.mjs';
// Hand-keyed cycle. Rows sample swing from toe-off to heel contact.
// Heel lift, along-track fold, outer arc, shoe pitch and reciprocal arm.
const start=[
 [0,0,0,.29,-.94],[.069,-.026,.019,.52,-.58],[.126,.026,.039,.37,.04],
 [.091,.075,.032,.11,.72],[.034,.055,.014,-.074,1],[0,0,0,0,.92]];
const cross=[
 [0,0,0,.36,-1],[.176,-.077,.026,.86,-.78],[.285,-.038,.055,.68,-.076],
 [.225,.076,.045,.25,.63],[.108,.103,.019,-.12,.96],[0,0,0,-.065,.97]];
const brace=[
 [0,0,0,.12,-.49],[.048,0,.023,.213,-.31],[.069,.012,.054,.16,-.06],
 [.051,.019,.073,.04,.24],[.018,.012,.042,0,.39],[0,0,0,0,.45]];
const recover=[
 [0,0,0,.07,-.33],[.042,-.011,.007,.11,-.19],[.085,-.005,.027,.13,0],
 [.078,.023,.026,.05,.18],[.036,.011,.009,-.08,.29],[0,0,0,0,.39]];
const keys=[start,cross,brace,recover];
function sample(table,u,k){
 const t=sat(u)*5,i=Math.min(4,Math.floor(t)),v=t-i;
 const a=table[Math.max(0,i-1)][k],b=table[i][k],c=table[i+1][k],d=table[Math.min(5,i+2)][k];
 return b+.5*v*(c-a+v*(2*a-5*b+4*c-d+v*(3*(b-c)+d-a)));
}
export function liftShoe(f,p,cos,sin){
 const track=keys[f.clip||0],u=f.u;
 const fold=sample(track,u,1),outside=sample(track,u,2)*f.sign;
 f.x+=p.side*(sin*fold+cos*outside);
 f.z+=p.side*(-cos*fold+sin*outside);
 f.y=Math.max(0,sample(track,u,0));
 f.pitch=sample(track,u,3);
 f.arm=sample(track,u,4)*f.sign;
}
// Independent arm rhythm avoids a snap when the feet overlap in flight.
export function cycle(p,pace,brake){
 const airborne=p.feet.filter(f=>f.u<1);
 let arm=0;
 for(const f of airborne)arm+=f.arm||0;
 p.arm=mix(p.arm||0,arm/Math.max(1,airborne.length),.34);
 const loaded=p.feet.find(f=>f.u>=1);
 const drive=loaded?-loaded.sign*.04:0;
 p.shift=mix(p.shift||0,drive*sat(1-pace/8),.17);
 p.compress=mix(p.compress||0,sat((brake?pace/5:0)+p.slide*.5),.12);
}
