import {fullscreen,court,meshVS,meshFS} from './shaders.mjs';
import {geometry} from './geometry.mjs';
import {gallery} from './gallery.mjs';
import {player} from './athlete.mjs';
import {camera,project} from './projection.mjs';
import {courtObjects,branding} from './arena.mjs';
import {sat} from '../core/constants.mjs';
import {guide} from '../core/strokes.mjs';
import {readZone} from '../core/precision.mjs';
import {track} from './director.mjs';
import {replay} from './replay.mjs';

function createProgram(gl,vertex,fragment){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const loc={};
 return {p,id(k){return loc[k]??(loc[k]=gl.getUniformLocation(p,k))}};
}
function imageTexture(gl,bay){
 const tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bay);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);return tex;
}
function graphics(gl,bays){
 const back=createProgram(gl,fullscreen,court),body=createProgram(gl,meshVS,meshFS);
 const images=bays.map(i=>imageTexture(gl,i)),label=imageTexture(gl,branding());
 const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();
 const m=geometry(),crowd=gallery(gl);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
 gl.bufferData(gl.ARRAY_BUFFER,m.v.byteLength,gl.DYNAMIC_DRAW);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.idx.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,12*i);
 }
 gl.bindVertexArray(null);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 function use(prog,cam,s){
  gl.useProgram(prog.p);
  gl.uniform3f(prog.id('eye'),cam.x,cam.y,cam.z);
  gl.uniform4f(prog.id('lens'),cam.cs,cam.sn,cam.lens,cam.aspect);
  gl.uniform1f(prog.id('clay'),s.court);
  gl.uniform4f(prog.id('showTime'),s.tick/120,s.phase==='point'&&s.winner?sat(s.age*3):0,Math.tanh(s.ball.x/3),cam.sign||1);
 }
 return function draw(s,cam){
  const {a,b,ball,mark,land}=s;
  m.clear();player(m,b,s);player(m,a,s);
  const bodySize=m.size;
  if(ball.z<17)m.blob([ball.x,ball.y,ball.z],.061,.061,.061,0xd9ec2e,5,14,9);
  const {net}=courtObjects(m);
  if(m.size>m.idx.length||m.count*10>m.v.length)throw Error('Geometry budget exceeded');
  gl.bindVertexArray(null);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  use(back,cam,s);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,images[s.court]);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,label);
  gl.uniform1i(back.id('plate'),0);gl.uniform1i(back.id('typeface'),1);
  const dir=cam.sign||1;
  gl.uniform4f(back.id('roots'),a.x*dir,a.z*dir,b.x*dir,b.z*dir);
  gl.uniform3f(back.id('ball'),ball.x*dir,ball.y,ball.z*dir);
  const g=!s.cinema&&guide(s),spot=!s.cinema&&readZone(s);
  for(const [key,v] of [['guide',g],['spot',spot]]){
   gl.uniform4f(back.id(key),v?.x||0,v?.z||0,v?.rx||0,v?.rz||0);
  }
  const age=mark?(s.tick-mark.tick)/53:1;
  gl.uniform4f(back.id('scuff'),(mark?.x||0)*dir,(mark?.z||0)*dir,age,sat(1-age));
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.v,0,m.count*10);
  gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,m.idx,0,m.size);
  use(body,cam,s);
  gl.enable(gl.BLEND);gl.enable(gl.STENCIL_TEST);
  gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
  const draw=(n,from=0)=>gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,from*2);
  const shadow=(x,z)=>{
   gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.EQUAL,0,255);
   gl.uniform2f(body.id('shadow'),x,z);draw(bodySize);
  };
  shadow(s.court?-.79:-.53,s.court?.77:.46);
  if(!s.court&&!cam.eco)shadow(.51,.48);
  gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
  gl.uniform2f(body.id('shadow'),0,0);
  if(!cam.eco){
   if(dir<0)gl.uniform4f(body.id('showTime'),s.tick/120,0,Math.tanh(-ball.x/3),1);
   crowd();
   if(dir<0)gl.uniform4f(body.id('showTime'),s.tick/120,0,Math.tanh(ball.x/3),dir);
  }
  gl.bindVertexArray(vao);draw(net);
  gl.enable(gl.BLEND);draw(m.size-net,net);
  gl.bindVertexArray(null);
 };
}
function overlay(c,s,cam){
 const {ball:b,a}=s;
 const at=(x,y,z)=>project(cam,x,y,z);
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,6.284);c.fill()};
 if(s.mark){
  const age=(s.tick-s.mark.tick)/68;
  if(age<1)for(let i=0;i<11;i++){
   const h=age*(1-age)*(.34+.046*i);
   const [x,y,k]=at(s.mark.x+Math.sin(i*3.56)*age*.53,h,s.mark.z+Math.cos(i)*age*.63);
   c.globalAlpha=(1-age)*(s.court?.69:.26);
   dot(x,y,k*(.012+i*.0016),s.court?'#ffb463':'#bde8fc');
  }
 }
 for(const p of [a,s.b]){
  for(const v of p.marks){
   const [x,y,k]=at(v.x+Math.sin(v.age*7)*.135,v.age*.204,v.z);
   c.globalAlpha=(v.clay?.49:.19)*sat(1-v.age/.61);
   dot(x,y,.046*k,v.clay?'#ffba7b':'#a5e9ff');
  }
 }
 c.globalAlpha=1;
 if(b.z<17&&b.z> -19&&cam.z-b.z*(cam.sign||1)>1&&s.phase==='live'){
  const [x,y,k]=at(b.x,b.y,b.z),r=.0024+k*.046;
  let xx=x,yy=y;
  for(let i=s.trail.length-1;i>=0;i--){
   const p=s.trail[i],q=at(p.x,p.y,p.z);
   c.globalAlpha=.23*(i+1)/s.trail.length;
   c.strokeStyle='#edff71';c.lineWidth=r*(i+1)/s.trail.length*1.45;
   c.beginPath();c.moveTo(xx,yy);c.lineTo(q[0],q[1]);c.stroke();xx=q[0];yy=q[1];
  }
  c.globalAlpha=1;
 }
}
export function painter(canvas,fx,bays){
 let gl=canvas.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});
 if(!gl)throw Error('Enable WebGL 2 and hardware acceleration to play.');
 let scale=1,eco=false,height=1080,drag=null;
 const view={panX:0,panZ:0,zoom:1};
 let render=graphics(gl,bays),c=fx.getContext('2d'),cam,w=0,h=0,ow=0,oh=0;
 function resize(){
  const rect=canvas.getBoundingClientRect();
  const target=Math.max(240,Math.round(height*scale));
  const ratio=target/Math.max(1,rect.height);
  w=canvas.width=Math.max(1,Math.round(rect.width*ratio));
  h=canvas.height=Math.max(1,Math.round(rect.height*ratio));
  // Vector effects stay crisp while avoiding a full 1080p/1440p 2D clear.
  ow=fx.width=Math.min(w,1024);
  oh=fx.height=Math.max(1,Math.round(ow*h/w));
  c.setTransform(oh,0,0,oh,ow*.5,0);gl.viewport(0,0,w,h);
 }
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{render=graphics(gl,bays);resize()});
 canvas.style.cursor='grab';
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  canvas.style.cursor='grabbing';
 });
 canvas.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const rect=canvas.getBoundingClientRect(),k=10/Math.max(240,rect.height);
  view.panX=Math.max(-5,Math.min(5,view.panX+(e.clientX-drag.x)*k));
  view.panZ=Math.max(-7,Math.min(7,view.panZ+(e.clientY-drag.y)*k*1.45));
  drag.x=e.clientX;drag.y=e.clientY;
 });
 const endDrag=e=>{
  if(drag&&e.pointerId===drag.id){drag=null;canvas.style.cursor='grab'}
 };
 canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  view.zoom=Math.max(.62,Math.min(1.6,view.zoom*Math.exp(-e.deltaY*.0011)));
 },{passive:false});
 canvas.addEventListener('dblclick',()=>{view.panX=0;view.panZ=0;view.zoom=1});
 function draw(s,clip=null){
  if(!w)resize();
  if(!clip)cam=camera(s,cam,w/h,view);
  const lens=clip?track(clip,w/h):cam;
  if(clip){
   lens.x+=view.panX*.7;
   lens.z=Math.max(2.5,lens.z+view.panZ);
   lens.lens*=view.zoom;
  }
  lens.eco=eco;
  render(s,lens);c.clearRect(-ow/oh,0,ow*2/oh,1);overlay(c,s,lens);
  if(!clip)replay(c,s,lens);return lens;
 }
 function tune(factor,cheap){eco=cheap;if(scale!==factor){scale=factor;resize()}}
 function resolution(next){
  const value=Math.max(240,Math.min(2160,Math.round(Number(next)||1080)));
  if(value===height&&w)return;
  height=value;resize();
 }
 function resetView(){view.panX=0;view.panZ=0;view.zoom=1}
 return {resize,draw,tune,resolution,resetView};
}
