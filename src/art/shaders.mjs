export const fullscreen=`#version 300 es
out vec2 uv;
void main(){
 vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);
}`;
const common=`
precision highp float;
uniform vec3 eye;
uniform vec4 lens;
uniform float clay;
uniform vec4 showTime;
vec3 view(vec3 w){
 vec3 p=w-eye;
 return vec3(p.x,p.y*lens.x-p.z*lens.y,-p.z*lens.x-p.y*lens.y);
}
float sy(vec3 w){vec3 p=view(w);return .5-lens.z*p.y/p.z;}
`;
export const court=`#version 300 es
`+common+`
in vec2 uv;
out vec4 outputColor;
uniform sampler2D plate;
uniform sampler2D typeface;
uniform vec4 roots;
uniform vec3 ball;
uniform vec4 guide;
uniform vec4 scuff;
uniform vec4 spot;
uniform vec2 size;
float band(float d,float w){
 float f=fwidth(d)*.68+.00005;
 return 1.-smoothstep(w-f,w+f,abs(d));
}
float grain(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1013,.1031,.1071));
 a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float badge(vec2 p,vec2 center,float width){
 vec2 q=(p-center)/vec2(width,width*.18)+.5;
 return (abs(q.x-.5)<.485&&abs(q.y-.5)<.485)?textureLod(typeface,q,1.).a:0.;
}
float occlude(vec2 p,vec2 at){
 vec2 f=(p-at)*vec2(1.4,2.15);
 return exp(-dot(f,f)*2.)*.48;
}
void main(){
 float wall=sy(vec3(0.,0.,-18.5));
 vec2 a=vec2((uv.x-.5)*lens.w,.5-uv.y)/lens.z;
 vec3 ray=vec3(a.x,a.y*lens.x-lens.y,-lens.x-a.y*lens.y);
 vec3 world=eye-ray*eye.y/min(-.0001,ray.y);
 vec2 p=world.xz;
 float edge=9.72;
 float bgDist=(-26.-eye.z)/min(-.02,ray.z);
 vec3 bgp=eye+ray*bgDist;
 vec2 back=vec2(clamp(.5+bgp.x/58.,.02,.98),uv.y/max(.05,wall)*mix(.738,.256,clay));
 vec3 color=texture(plate,back).rgb*1.04;
 color=color/(1.+max(color-.62,vec3(0.))*.22);
 float halo=exp(-length((uv-vec2(.655,.034))*vec2(4.,9.)));
 color+=mix(vec3(.19,.058,.034),vec3(.16,.108,.047),clay)*halo;
 float glowWide=max(0.,1.-length((uv-vec2(.63,.07))*vec2(2.35,6.1)));
 color+=mix(vec3(.14,.06,.075),vec3(.22,.135,.055),clay)*glowWide*glowWide*.82;
 float beamA=max(0.,1.-abs((uv.x-.17)+(uv.y-.22)*.23)*4.4)*max(0.,1.-uv.y*1.35);
 float beamB=max(0.,1.-abs((uv.x-.84)-(uv.y-.22)*.19)*4.8)*max(0.,1.-uv.y*1.35);
 color+=mix(vec3(.28,.46,.68),vec3(.76,.6,.36),clay)*(beamA*.15+beamB*.11)*smoothstep(0.,.16,uv.y);
 color*=mix(vec3(.94,.98,1.03),vec3(1.,.981,.91),clay);
 float len=(edge*sign(ray.x)-eye.x)/(abs(ray.x)<.0001?.0001:ray.x);
 vec3 side=eye+ray*len;
 float end=sy(vec3(0.,1.36,-18.5));
 if(uv.y<wall){
  vec3 rear=eye+ray*((-18.5-eye.z)/ray.z);
  float rw=rear.x/19.44+.5;
  if(uv.y<end&&rear.y<2.83&&abs(rear.x)<9.75){
   float tier=fract(rear.y*1.8);
   vec3 stand=mix(vec3(.026,.048,.078),vec3(.052,.042,.038),clay);
   stand*=.68+.32*smoothstep(.05,.4,tier);
   stand+=mix(vec3(.07,.11,.17),vec3(.14,.095,.05),clay)*(.18+.32*smoothstep(1.95,2.78,rear.y));
   float rail=band(rear.y-1.45,.045)+band(rear.y-2.05,.027);
   color=mix(stand,vec3(.15,.21,.27),min(rail,1.));
   color=mix(color,vec3(.11,.16,.2),smoothstep(2.73,2.81,rear.y));
   color+=.22*vec3(.33,.68,.72)*band(rear.y-2.8,.012);
  }
  if(uv.y>end){
   float h=rear.y;
   vec3 board=mix(vec3(.017,.043,.105),vec3(.012,.161,.136),clay);
   board+=vec3(.012,.025,.042)*h;
   float logo=badge(vec2(rw,-h*.058),vec2(.222,-.039),.215)+badge(vec2(rw,-h*.058),vec2(.778,-.039),.215);
   board+=vec3(.048,.28,.32)*band(h-1.324,.011);
   board*=.7+.3*smoothstep(0.,.17,h);
   color=mix(board,vec3(.9,.96,1.),min(logo,1.)*.91);
  }
 }
 if(side.z> -18.5 && side.y>=0. && len>0.){
  float u=fract((side.z+18.5)*.107);
  float height=side.y;
  float ratio=smoothstep(-18.5,-11.,side.z);
  if(height<1.36){
   vec3 board=mix(vec3(.017,.043,.105),vec3(.012,.161,.136),clay);
   board+=.042*height;
   board+=vec3(.04,.14,.134)*exp(-abs(.87-u)*18.);
   board*=.74+.26*smoothstep(0.,.008,min(u,1.-u));
   float brand=badge(vec2(u*sign(ray.x),-height*.108),vec2(.5*sign(ray.x),-.073),.53);
   board+=mix(vec3(.77,.87,.96),vec3(.97,.935,.82),clay)*brand*.93;
   board+=vec3(.14,.64,.77)*band(height-1.325,.014);
   board*=.76+.24*smoothstep(.0,.16,height);
   color=mix(color,board,max(ratio,.95));
  }else{
   float a=(height-1.36)/3.52;
   if(a<1. && a>=0.){
    float tier=fract(height*1.55);
    vec3 stand=mix(vec3(.03,.05,.08),vec3(.06,.048,.04),clay);
    stand*=.72+.28*smoothstep(.08,.45,tier);
    stand+=mix(vec3(.08,.12,.18),vec3(.15,.1,.055),clay)*(.36+.26*a);
    float fade=smoothstep(-18.5,-15.,side.z)*(1.-smoothstep(.66,1.,a));
    color=mix(color,stand,max(fade,1.-smoothstep(.25,.54,a)));
    if(abs(a-.384)<.005)color=mix(vec3(.098,.131,.185),vec3(.14,.23,.19),clay);
    if(abs(a-.395)<.0025)color=vec3(.56,.63,.68);
   }
  }
 }
 if(uv.y>=wall && abs(p.x)<edge){
  vec2 j=abs(p);
  float infield=step(j.x,5.485)*step(j.y,11.885);
  vec3 blue=mix(vec3(.049,.133,.252),vec3(.067,.354,.575),infield);
  vec3 earth=mix(vec3(.653,.262,.129),vec3(.806,.354,.166),infield);
  color=mix(blue,earth,clay);
  float lamp=exp(-pow(abs(abs(p.x)-4.3)*.265,2.))*.108+exp(-pow(abs(p.x)*.215,2.))*.051;
  color+=mix(vec3(.037,.081,.121),vec3(.139,.093,.037),clay)*(.42+.58*sin(p.y*.204+2.));
  color+=vec3(.58,.77,.91)*lamp;
  float rake=p.x-.62*p.y;
  float late=1.-smoothstep(-6.5,-3.5,rake);
  float dusk=exp(-abs(rake+5.3)*.39);
  color*=mix(vec3(1.),vec3(.702,.794,.907),late*clay);
  float glint=exp(-pow(abs(p.x+.22*p.y-2.6)*.43,2.))*smoothstep(8.,17.,-p.y);
  color+=mix(vec3(.047,.067,.105),vec3(.125,.086,.026),clay)*glint;
  color+=vec3(.032,.014,.01)*dusk;
  color*=.66+.34*smoothstep(0.,3.7,p.y+18.5);
  color*=.63+.37*smoothstep(0.,2.,edge-j.x);
  float lines=max(max(band(j.x-4.090,.025),band(j.x-5.460,.025))*step(j.y,11.885),
    max(band(j.y-11.835,.05)*step(j.x,5.485),band(j.y-6.375,.025)*step(j.x,4.115)));
  lines=max(lines,band(p.x,.025)*max(step(j.y,6.4),step(abs(j.y-11.735),.05)));
  color=mix(color,mix(vec3(.87,.944,1.),vec3(1.,.957,.868),clay),lines*.965);
  float grit=grain(floor(p*210.))-.5;
  float dust=grain(floor(p*vec2(8.5,91.)))-.5;
  color+=vec3(dust*(.009+clay*.027));
  color+=vec3(grit*(.036+clay*.041)+(grain(floor(p*55.))-.5)*(.021+.019*clay));
  float skid=grain(floor(p*vec2(4.,87.)))-.5;
  color+=skid*.051*exp(-pow(abs(j.y-12.)*.64,2.));
  float stretch=step(j.x,6.45);
  color*=1.-stretch*(.095*(1.-smoothstep(.0,.665,abs(p.y-.29)))+.085*band(p.y-.6,.024));
  color*=1.-occlude(p,roots.xy)-occlude(p,roots.zw);
  vec2 shadow=p-ball.xz;
  color*=1.-.75*exp(-dot(shadow,shadow)/(.008+.005*ball.y));
  if(guide.z>0.){
   float sd=length((p-guide.xy)/guide.zw);
   float core=1.-smoothstep(.06,.92,sd);
   vec3 risk=mix(vec3(.21,1.,.71),vec3(1.,.57,.12),smoothstep(.33,1.47,guide.z));
   vec3 c=mix(vec3(1.,.84,.17),risk,core);
   float density=.73*exp(-2.302585*sd*sd);
   float contours=.89*band(sd-1.,.023/guide.z)+.63*band(sd-.54866,.016/guide.z);
   color=mix(color,c,clamp(density+contours,0.,.94));
   color=mix(color,vec3(1.),.91*band(length(p-guide.xy),.052));
  }
  if(spot.z>0.){
   vec2 delta=(p-spot.xy)/spot.zw;
   float td=length(delta);
   float dashes=smoothstep(-.35,.15,cos(16.*atan(delta.y,delta.x+.0001)));
   float haze=.32*exp(-2.12*td*td)+.59*band(td-1.,.019)*dashes;
   color=mix(color,vec3(.36,.97,1.),haze);
  }
  float hit=length(p-scuff.xy);
  color=mix(color,vec3(.9,.97,1.),scuff.w*band(hit-.1-scuff.z*.58,.024));
  color*=1.-.32*scuff.w*exp(-hit*hit*63.);
 }
 vec2 m=uv-.5;
 color*=1.03-.42*dot(m,m);
 outputColor=vec4(color,1.);
}`;
export const meshVS=`#version 300 es
`+common+`
layout(location=0)in vec3 pos;
layout(location=1)in vec3 normal;
layout(location=2)in vec3 col;
layout(location=3)in float material;
layout(location=4)in vec4 aTintA;
layout(location=5)in vec4 aTintB;
layout(location=6)in vec4 aTintC;
layout(location=7)in vec4 aAccent;
layout(location=8)in vec4 aSeat;
uniform vec2 shadow;
out vec3 norm;
out vec3 rgb;
out vec3 point;
out float mat;
void main(){
 vec3 w=pos;vec3 outCol=col;vec3 outN=normal;
 if(material>=8.){
  float part=material,flags=aTintB.a;
  float hat=step(.5,mod(flags,2.));
  float scarf=step(.5,floor(mod(flags,4.)*.5));
  if(part>13.5&&part<14.5){
   if(hat<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
   outCol=aAccent.rgb;
  }else if(part>14.5&&part<15.5){
   if(scarf<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
   outCol=aAccent.rgb;
  }else if(part<8.5)outCol=aTintA.rgb;
  else if(part<9.5)outCol=aTintB.rgb;
  else if(part<10.5)outCol=aTintC.rgb;
  else if(part<11.5)outCol=aAccent.rgb;
  else if(part<12.5)outCol=aTintB.rgb;
  else outCol=mix(aTintA.rgb*.28,vec3(.025,.035,.06),.55);
  float build=.9+.2*aTintC.a;
  vec3 local=pos;local.xz*=build;local.y*=.94+.1*aTintC.a;
  float yaw=aSeat.w,c=cos(yaw),s=sin(yaw);
  vec3 rot=vec3(local.x*c+local.z*s,local.y,local.z*c-local.x*s);
  w=aSeat.xyz+rot;
  float phase=aTintA.a,time=showTime.x;
  float seed=phase*37.1+aTintC.a*13.7+aSeat.x*1.7+aSeat.z*.83;
  float cheer=showTime.y*smoothstep(.06,.48,phase);
  float wave=sin(time*(.55+phase*1.7)+seed)+.38*sin(time*(1.31+phase*2.2)+seed*2.9);
  float fidget=sin(time*(.31+phase*.7)+seed*4.3);
  float clapMood=fract(sin(seed*12.37)*437.19);
  float clapGate=smoothstep(.35,.85,sin(time*(.17+phase*.13)+clapMood*19.)*.5+.5);
  float clap=clapGate*pow(max(0.,sin(time*(3.8+phase*4.7)+clapMood*31.)),8.);
  float weight=smoothstep(.12,1.05,local.y);
  w.y+=.008*wave+.004*fidget+cheer*(.065+.05*wave)*weight;
  w.x+=.006*fidget*weight;
  if(part>10.5&&part<12.5){
   w.y+=cheer*.17+clap*.045;
   w.z+=(cheer*.085+clap*.05)*sin(time*(15.+phase*11.)+phase*27.+seed);
   w.x+=clap*.08*(part<11.5?1.:-1.);
  }
  if((part>8.5&&part<10.5)||(part>13.5&&part<14.5)){
   w.x+=(.009*wave+showTime.z*.02)*weight+.007*sin(time*(.25+phase*.6)+seed*5.);
   w.y+=.003*fidget*weight;
  }
  w.xz*=showTime.w;
  vec3 v=view(w);
  gl_Position=vec4(v.x*lens.z*2./lens.w,v.y*lens.z*2.,v.z*1.002-1.,v.z);
  vec3 rn=vec3(outN.x*c+outN.z*s,outN.y,outN.z*c-outN.x*s);
  norm=normalize(rn*vec3(showTime.w,1.,showTime.w));rgb=outCol;point=w;mat=part;
  return;
 }
 w.xz*=showTime.w;
 if(material>2.5&&material<3.5){
  float sway=sin(showTime.x*6.5+pos.y*17.+pos.x*11.);
  w.x+=sway*.0025*(.35+min(1.,abs(pos.y-.85)*1.5));
  w.z+=cos(showTime.x*5.4+pos.y*15.)*.0018;
 }else if(material>3.5&&material<4.5){
  w.x+=sin(showTime.x*5.2+pos.y*42.)*.0021;
  w.z+=cos(showTime.x*4.8+pos.y*35.)*.0016;
 }
 if(shadow.y!=0.){w.xz+=shadow*pos.y;w.y=.003;}
 vec3 v=view(w);
 gl_Position=vec4(v.x*lens.z*2./lens.w,v.y*lens.z*2.,v.z*1.002-1.,v.z);
 norm=normalize(normal*vec3(showTime.w,1.,showTime.w));rgb=col;point=w;mat=material;
}`;
export const meshFS=`#version 300 es
`+common+`
in vec3 norm;
in vec3 rgb;
in vec3 point;
in float mat;
uniform vec2 shadow;
out vec4 outputColor;
void main(){
 if(shadow.y!=0.){outputColor=vec4(.009,.02,.058,shadow.x<0.?.30:.165);return;}
 if(mat>=8.){
  vec3 cn=normalize(norm),cv=normalize(eye-point);
  float sun=max(0.,dot(cn,normalize(vec3(1.,1.2,-.55))));
  float fill=max(0.,dot(cn,normalize(vec3(-1.,.45,.75))));
  float rim=pow(1.-max(0.,dot(cn,cv)),2.2);
  float phase=fract(mat);
  float weave=fract(dot(cn,vec3(1.7,1.1,1.4))+phase*4.7+point.y*2.6);
  float pattern=.91+.09*weave;
  vec3 light=mix(vec3(.34,.42,.58),vec3(.56,.49,.44),clay)+.42*sun+.15*fill;
  vec3 col=rgb*pattern*light+vec3(.04,.07,.11)*rim+vec3(.018,.03,.05);
  col*=.86+.14*smoothstep(1.15,1.75,point.y);
  outputColor=vec4(col,1.);
  return;
 }
 if(mat>6.5){
  vec2 a=point.xy*22.;
  vec2 pix=max(fwidth(a),vec2(.01));
  vec2 grid=abs(fract(a+.5)-.5)/pix;
  float cord=1.-smoothstep(.07,.60,min(grid.x,grid.y));
  float alpha=mix(.52*cord+.076,.245,smoothstep(.62,1.,max(pix.x,pix.y)));
  outputColor=vec4(.012,.027,.052,alpha);return;
 }
 vec3 n=normalize(norm),v=normalize(eye-point);
 vec3 key=normalize(vec3(1.,1.65,-.86)),fill=normalize(vec3(-1.,.78,.86));
 float direct=max(0.,dot(n,key)),bounce=max(0.,dot(n,fill));
 float fabric=step(2.5,mat)*step(mat,3.5);
 float rough=step(1.5,mat)*step(mat,2.5);
 float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
 vec3 light=mix(vec3(.48,.545,.65),vec3(.62,.54,.498),clay)+.142*n.y;
 float sky=pow(max(0.,dot(n,normalize(vec3(-.2,1.,-.25)))),5.);
 light+=sky*vec3(.08,.125,.16);
 light+=vec3(1.,.825,.62)*direct*.75+vec3(.34,.41,.48)*bounce;
 float glint=pow(max(0.,dot(n,normalize(key+v))),27.);
 vec3 color=rgb*light+(.064+rough*.53)*glint;
 float warmth=max(0.,dot(n,normalize(vec3(-.75,.68,-.86))));
 color+=vec3(.94,.53,.24)*warmth*rim*mix(.3,.74,clay);
 color+=vec3(.11,.165,.21)*fabric*rim;
 color+=rgb*max(0.,-n.y)*mix(vec3(.01,.087,.154),vec3(.16,.056,.012),clay);
 color+=vec3(.93,.83,.59)*rim*direct*.58+vec3(.16,.23,.32)*rim;
 float skin=step(.5,mat)*step(mat,1.5),hair=step(3.5,mat)*step(mat,4.5);
 color+=vec3(.22,.062,.03)*skin*rim*(.32+.42*direct);
 color+=hair*rgb*(.15+.58*pow(max(0.,dot(normalize(n+vec3(0.,.36,0.)),key)),9.))*(.32+.68*rim);
 float weave=sin(dot(n,vec3(41.,29.,37.))*2.7);
 color+=fabric*rgb*.022*weave;
 color=color/(1.+max(color-.82,vec3(0.))*.64);
 if(mat>4.5&&mat<5.5){
  float seam=1.-smoothstep(.02,.055,abs(dot(n,normalize(vec3(.78,.34,.52)))));
  seam=max(seam,1.-smoothstep(.02,.055,abs(dot(n,normalize(vec3(-.36,.82,-.44))))));
  float fuzz=.94+.06*sin(dot(n,vec3(83.,57.,71.)));
  color=rgb*fuzz*(.82+.22*direct)+vec3(.018,.022,.006);
  color=mix(color,vec3(.93,.95,.88),seam*.82);
 }
 color*=.71+.29*smoothstep(.01,.37,point.y);
 if(mat>5.5)color=rgb;
 outputColor=vec4(color,1.);
}`;
