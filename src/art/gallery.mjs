import {geometry} from './geometry.mjs';
// GPU-instanced 3D crowd. One lightweight spectator mesh is drawn hundreds of
// times with per-instance colours, build, yaw, hats, scarves, skin and hair
// tones, while the vertex shader animates breathing, head turns and cheering.
export function gallery(gl){
 let seed=7393;
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
 const select=values=>values[Math.floor(rand()*values.length)];
 const colours=[0x293d60,0x2c5470,0xbdb7ad,0x1c2a49,0x625e79,0x1c4747,0x2b3d50,0xa46158,0x838a93,0x92764a];
 const hats=[0xe7efe9,0x163b4a,0xc5ff32,0xd47956,0x273855];
 const scarves=[0xc5ff32,0xe7efe9,0xa46158,0xd47956,0x2c5470];
 const skins=[0x9b6d59,0xbd896a,0xd6a07c,0x875540,0x633f30];
 const hair=[0x2c2528,0x17141c,0x6e513d,0x4c3832,0x96877d];
 const rgb=c=>[((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255];

 // Static stand structure: rails, risers and aisle steps.
 const st=geometry();st.origin();
 for(const side of [-1,0,1]){
  const count=side?34:29;
  for(let bank=0;bank<5;bank++){
   const origin=side?9.91:-18.77;
   const at=(u,y,b)=>side?[side*(origin-b+.57*bank),y+.56*bank,u]:[u,y+.56*bank,origin+b-.57*bank];
   const start=side?-17.99:-9.08,place=i=>start+i*.645+bank*.182;
   const rail=(y,col,r,mat=0)=>st.tube(at(start-.32,y,.28),at(place(count)-.3,y,.28),r,r,col,mat,5);
   rail(1.33,0x142432,.085,2);rail(1.48,0x627484,.019,0);
   st.tube(at(start-.3,1.22,.42),at(place(count)-.3,1.22,.42),.11,.11,0x0a1724,2,4);
   for(let i=0;i<count;i+=8)st.tube(at(place(i),1.22,.28),at(place(i),1.5,.28),.016,.016,0x566878,2,4);
  }
 }

 // One detailed but lightweight seated/standing spectator prototype.
 const base=geometry();base.origin();
 const b=base;
 b.tube([0,0,0],[0,.5,0],.14,.185,0xffffff,8,5,.86);
 b.blob([0,.51,0],.215,.095,.15,0xffffff,8,5,2);
 b.tube([0,.56,0],[0,.64,.012],.05,.046,0xffffff,9,4);
 b.blob([0,.745,.028],.092,.12,.103,0xffffff,9,6,4);
 b.blob([0,.815,.005],.103,.07,.11,0xffffff,10,5,2);
 b.blob([0,.02,.11],.165,.13,.19,0xffffff,13,5,2);
 for(const d of [-1,1]){
  b.tube([d*.165,.5,.01],[d*.205,.29,.09],.058,.044,0xffffff,11,4);
  b.tube([d*.205,.29,.09],[d*.09,.16,.21],.043,.032,0xffffff,12,4);
 }
 b.blob([0,.875,.005],.106,.045,.112,0xffffff,14,5,2);
 b.blob([0,.835,.11],.092,.012,.065,0xffffff,14,5,1);
 b.tube([-.09,.59,.065],[.09,.59,.065],.036,.032,0xffffff,15,4);

 // Per-instance attributes: tintA(shirt,phase), tintB(skin,flags),
 // tintC(hair,build), accent(sleeve/hat/scarf), seat(x,y,z,yaw).
 const instances=[];
 function addSeat(x,y,z,yaw){
  const shirt=select(colours);let accent=rand()<.52?select(colours):shirt;
  const skin=select(skins),hc=select(hair),phase=.01+.96*rand(),build=.86+.26*rand();
  let flags=rand()<.24?1:0;
  if(rand()<.21)flags+=2;
  if(flags===3)accent=select(flags===3?hats:scarves);
  const a=rgb(shirt),s=rgb(skin),h=rgb(hc),c=rgb(accent);
  instances.push(...a,phase,...s,flags,...h,build,...c,0,x,y,z,yaw+(rand()-.5)*.12);
 }
 for(const side of [-1,0,1]){
  const count=side?34:29;
  for(let bank=0;bank<5;bank++){
   const origin=side?9.91:-18.77;
   const start=side?-17.99:-9.08,place=i=>start+i*.645+bank*.182;
   const y=1.18+.56*bank;
   for(let i=0;i<count;i++){
    const u=place(i)+(rand()-.5)*.04;
    if(i===8||i===21||rand()<.041)continue;
    const x=side?side*(origin+.57*bank):u;
    const z=side?u:origin-.57*bank;
    const yaw=side?(side>0?-Math.PI/2:Math.PI/2):0;
    addSeat(x,y,z,yaw);
   }
  }
 }

 function makeVao(mesh,instance){
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,mesh.v.subarray(0,mesh.count*10),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.idx.subarray(0,mesh.size),gl.STATIC_DRAW);
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,12*i);
  }
  if(instance){
   const data=new Float32Array(instance),stride=80;
   for(let i=0;i<5;i++){
    const loc=4+i;
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(i*4),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,4,gl.FLOAT,false,stride,0);
    gl.vertexAttribDivisor(loc,1);
   }
  }
  gl.bindVertexArray(null);
  return vao;
 }
 const staticVao=makeVao(st,false),crowdVao=makeVao(base,instances);
 const staticCount=st.size,baseCount=base.size,instanceCount=instances.length/20;
 return ()=>{
  gl.bindVertexArray(staticVao);gl.drawElements(gl.TRIANGLES,staticCount,gl.UNSIGNED_SHORT,0);
  gl.bindVertexArray(crowdVao);gl.drawElementsInstanced(gl.TRIANGLES,baseCount,gl.UNSIGNED_SHORT,0,instanceCount);
  gl.bindVertexArray(null);
 };
}
