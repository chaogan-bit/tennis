export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
export const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const unit=a=>mul(a,1/(Math.hypot(...a)||1));
export const spin=(a,t)=>[a[0]*Math.cos(t)+a[2]*Math.sin(t),a[1],a[2]*Math.cos(t)-a[0]*Math.sin(t)];
export function ik(a,b,dir,r1,r2){
 const v=sub(b,a),len=Math.hypot(...v)||.0001;
 const axis=unit(v),el=unit(cross(cross(axis,dir),axis));
 const t=Math.min(len*.77,Math.max(len*.24,(r1*r1+len*len-r2*r2)/(2*len)));
 return add(add(a,mul(axis,t)),mul(el,Math.sqrt(Math.max(.0003,r1*r1-t*t))));
}
const circles=new Map();
function ring(n){
 if(!circles.has(n))circles.set(n,Array.from({length:n},(_,i)=>[Math.cos(i*6.283185/n),Math.sin(i*6.283185/n)]));
 return circles.get(n);
}
// CPU skinning of small, variable-profile elliptical sections. One dynamic
// vertex/index upload per frame. Local +z is the direction the athlete faces.
export function geometry(){
 const v=new Float32Array(64000*10),idx=new Uint16Array(360000);
 let count=0,size=0,ox=0,oz=0,sx=1,sz=1;
 function origin(p){const b=p?.build||1;ox=p?.x||0;oz=p?.z||0;sx=p?p.side*b:1;sz=p?-p.side*b:1}
 function vertex(x,y,z,nx,ny,nz,color,mat=0){
  let i=count++*10;
  v[i++]=ox+x*sx;v[i++]=y;v[i++]=oz+z*sz;
  v[i++]=nx*sx;v[i++]=ny;v[i++]=nz*sz;
  v[i++]=(color>>16)/255;v[i++]=((color>>8)&255)/255;v[i++]=(color&255)/255;v[i]=mat;
 }
 function tri(a,b,c){idx[size++]=a;idx[size++]=b;idx[size++]=c}
 function strip(first,n){
  for(let i=0;i<n;i++){
   const j=first+i,k=first+(i+1)%n;
   tri(j,k,j+n);tri(k,k+n,j+n);
  }
 }
 function blob(a,w,h,d,col,mat=0,n=10,rows=7,turn=0,pitch=0){
  const ct=Math.cos(turn),st=Math.sin(turn),cs=ring(n),cp=Math.cos(pitch),sp=Math.sin(pitch);
  for(let j=0;j<=rows;j++){
   const t=j/rows*Math.PI,yy=-Math.cos(t),r=Math.sin(t);
   const start=count;
   for(let i=0;i<n;i++){
    const cc=cs[i][0]*r,ss=cs[i][1]*r;
    const zz=ss*d*cp+yy*h*sp,nz=ss/d*cp+yy/h*sp;
    vertex(a[0]+cc*w*ct+zz*st,a[1]+yy*h*cp-ss*d*sp,a[2]+zz*ct-cc*w*st,
     cc/w*ct+nz*st,yy/h*cp-ss/d*sp,nz*ct-cc/w*st,col,mat);
   }
   if(j)strip(start-n,n);
  }
 }
 // The axis points from the start towards the end of a bone.
 function tube(a,b,r1,r2,col,mat=0,n=9,depth=1){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
  const k=[dx/len,dy/len,dz/len];
  const u=unit(cross(k,Math.abs(k[2])<.95?[0,0,1]:[1,0,0])),q=cross(u,k);
  const slope=(r1-r2)/len,cs=ring(n),first=count;
  for(let t=0;t<=1;t++){
   const p=t?b:a,r=t?r2:r1;
   for(let i=0;i<n;i++){
    const c=cs[i][0],s=cs[i][1];
    vertex(p[0]+r*(u[0]*c+q[0]*s*depth),p[1]+r*(u[1]*c+q[1]*s*depth),p[2]+r*(u[2]*c+q[2]*s*depth),
     u[0]*c+q[0]*s/depth+k[0]*slope,u[1]*c+q[1]*s/depth+k[1]*slope,u[2]*c+q[2]*s/depth+k[2]*slope,col,mat);
   }
  }
  strip(first,n);
  for(let i=1;i<n-1;i++){tri(first,first+i,first+i+1);tri(first+n,first+n+i,first+n+i+1)}
 }
 function garment(rows,n=22){
  const cs=ring(n);
  const up=unit(sub(rows.at(-1)[0],rows[0][0]));
  for(let j=0;j<rows.length;j++){
   const [center,w,d,t,col,mat]=rows[j],ct=Math.cos(t),st=Math.sin(t),base=count;
   const prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)];
   const dy=Math.max(.012,Math.hypot(...sub(next[0],prev[0])));
   const front=unit(cross([ct,0,-st],up)),side=unit(cross(up,front));
   for(let i=0;i<n;i++){
    const x=cs[i][0],z=cs[i][1];
    const wrinkle=.0034*Math.sin(5*i+2*j)+.0017*Math.cos(3*i-j*1.7);
    const slope=-(x*x*(next[1]-prev[1])+z*z*(next[2]-prev[2]))/dy;
    const pt=add(add(center,mul(side,x*(w+wrinkle))),mul(front,z*d));
    const normal=add(add(mul(side,x),mul(up,slope)),mul(front,z*w/d));
    // Bake cloth weave and fold shading into vertex colour so the pattern
    // stays attached to the garment as the athlete moves.
    let c=col;
    if(mat>2.5&&mat<3.5){
     const shade=1+.055*Math.sin(i*2.05+j*1.63)+.032*Math.cos(i*.71-j*2.17)+.025*Math.sin(i*3.3+j*.55);
     const r=Math.max(0,Math.min(255,Math.round(((col>>16)&255)*shade)));
     const g=Math.max(0,Math.min(255,Math.round(((col>>8)&255)*shade)));
     const b=Math.max(0,Math.min(255,Math.round((col&255)*shade)));
     c=(r<<16)|(g<<8)|b;
    }
    vertex(pt[0],pt[1]+wrinkle,pt[2],normal[0],normal[1],normal[2],c,mat);
   }
   if(j)strip(base-n,n);
  }
 }
 return {v,idx,vertex,tri,blob,tube,garment,origin,
  clear(){count=0;size=0;origin()},get count(){return count},get size(){return size}};
}
