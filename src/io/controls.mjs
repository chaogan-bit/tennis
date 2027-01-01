import {clamp,norm} from '../core/constants.mjs';
const shotKeys={Space:0,KeyZ:1,KeyQ:5,KeyE:2,KeyX:3,KeyC:4,ControlLeft:6,ControlRight:6};
const holdKeys=['Space','KeyZ','KeyQ','KeyE','KeyX','ControlLeft','ControlRight'];
export function axes(x,z,dead=.15){
 if(!Number.isFinite(x)||!Number.isFinite(z))return [0,0];
 const m=Math.hypot(x,z);
 if(!Number.isFinite(m)||m<=0)return [0,0];
 const d=Number.isFinite(dead)?clamp(dead,0,1):.15;
 if(m<=d)return [0,0];
 if(d===0){
  if(m<=1)return [x===0?0:x,z===0?0:z];
  const k=1/m;return [x*k===0?0:x*k,z*k===0?0:z*k];
 }
 if(d>=1){const k=1/m;return [x*k===0?0:x*k,z*k===0?0:z*k];}
 const r=clamp((m-d)/(1-d),0,1),g=r*r*(3-2*r);
 if(g<=0)return [0,0];
 const t=g/m;
 return [x*t===0?0:x*t,z*t===0?0:z*t];
}
export function controls(cmd,onPress=()=>{}){
 const keys=new Set(),touch=new Map(),base=document.querySelector('#stick'),nub=document.querySelector('#nub');
 let stick=null,thumb=[0,0],joy=[0,0],right=[0,0],pad=[],prev=[],trigger=0,press=-1,was=false;
 let faceTilt=0,keyEdge=0,resetAim=false;
 let spin=0,angle=false,drag=null,end=null,override=null,rs=false,grace=0;
 function reset(){
  faceTilt=0;tilt.textContent='FACE';tilt.classList.remove('on');
  keyEdge=0;resetAim=false;press=-1;keys.clear();thumb=[0,0];touch.clear();stick=null;was=rs=false;drag=end=override=null;grace=0;
  angle=false;nub.style.transform='';angleEl.classList.remove('on');
 }
 function action(j){if(!cmd('shot',j)){press=j;onPress()}}
 function poll(){
  let gp;
  try{gp=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected)}catch{}
  pad=gp?gp.buttons.map(b=>b.pressed):[];
  joy=gp?axes(gp.axes[0],gp.axes[1]):[0,0];right=gp?axes(gp.axes[2],gp.axes[3]):[0,0];
  trigger=gp?(gp.buttons[6]?.value||0)-(gp.buttons[7]?.value||0):0;
  if(!gp && prev.length)cmd('disconnect');
  if(gp){
   const edge=i=>pad[i]&&!prev[i];
   if(pad[14]||pad[15])joy[0]=pad[14]?-1:1;
   if(pad[12]||pad[13])joy[1]=pad[12]?-1:1;
   if(edge(12))cmd('upPad');if(edge(9))cmd('pause');if(edge(8))cmd('help');
   if(edge(10)){if(cmd('canSwing'))action(5);else cmd('stats')}if(edge(11)&&cmd('canSwing'))action(4);
   for(const [word,axis] of [['left',-joy[0]],['right',joy[0]],['up',-joy[1]],['down',joy[1]]]){
    if(axis>.68&&!prev[word])cmd(word==='up'?'navigateUp':word);
    pad[word]=axis>.49;
   }
   for(let j=0;j<4;j++)if(edge(j))action(j);
   if(right[1]>.64&&!rs&&!pad.slice(0,4).some(Boolean)&&cmd('canSwing')){rs=true;grace=0;action(0)}
   if(rs && right[1]<.10){
    // A flick can cross the stick centre a sample before it reaches its target.
    if(norm(...right)>.26 || ++grace>=3){
     override={x:right[0],z:right[1]};rs=false;
    }
   }
  }
  prev=pad;
  return gp?.mapping==='standard'?'PAD':gp?'PAD*':'';
 }
 addEventListener('keydown',e=>{
  const k=e.code,ctrl=k==='ControlLeft'||k==='ControlRight';
  const ctrlHeld=keys.has('ControlLeft')||keys.has('ControlRight');
  if((e.ctrlKey||e.metaKey||e.altKey)&&!ctrl&&!ctrlHeld)return;
  if(ctrl||ctrlHeld||k.startsWith('Arrow')||k==='Space'||k==='Enter')e.preventDefault();
  if(e.repeat)return;keys.add(k);
  if(k==='KeyS')resetAim=true;
  if(shotKeys[k]!==undefined)action(shotKeys[k]);
  const map={Enter:'enter',Escape:'pause',KeyP:'pause',KeyT:'stats',KeyF:'full',KeyM:'mute',
   KeyH:'help',KeyY:'watch',KeyG:'quality',KeyU:'export',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyB:'practice'};
  if(map[k])cmd(map[k]);
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',reset);
 const dragStick=e=>{
  const rect=base.getBoundingClientRect();
  thumb=axes((e.clientX-rect.left)*2/rect.width-1,(e.clientY-rect.top)*2/rect.height-1,.075);
  nub.style.transform='translate('+thumb[0]*70+'%,'+thumb[1]*70+'%)';
 };
 base.onpointerdown=e=>{stick=e.pointerId;base.setPointerCapture(stick);dragStick(e)};
 base.onpointermove=e=>{if(e.pointerId===stick)dragStick(e)};
 base.onlostpointercapture=e=>{if(e.pointerId===stick){stick=null;thumb=[0,0];nub.style.transform=''}};
 for(const node of document.querySelectorAll('[data-shot]')){
  node.onpointerdown=e=>{
   node.setPointerCapture(e.pointerId);
   touch.set(e.pointerId,{x:e.clientX,y:e.clientY,w:node.getBoundingClientRect().width});
   drag=null;action(Number(node.dataset.shot));
  };
  node.onpointermove=e=>{
   const t=touch.get(e.pointerId);if(!t)return;
   const x=(e.clientX-t.x)/t.w,z=(e.clientY-t.y)/t.w;
   if(norm(x,z)>.16)drag={x:clamp(x,-1,1),z:clamp(z,-1,1)};
  };
  node.onlostpointercapture=e=>{touch.delete(e.pointerId);end=drag;drag=null};
 }
 const curve=document.querySelector('#curve');
 curve.onclick=()=>{spin=spin===0?1:spin===1?-1:0;curve.textContent=spin===1?'TOP':spin===-1?'FLAT':'SPIN'};
 const angleEl=document.querySelector('#angle');
 angleEl.onclick=()=>{angle=!angle;angleEl.classList.toggle('on',angle)};
 const tilt=document.querySelector('#tilt');
 tilt.onclick=()=>{faceTilt=faceTilt===0?1:faceTilt===1?-1:0;tilt.textContent=faceTilt===0?'FACE':faceTilt>0?'OPEN':'CLOSED';tilt.classList.toggle('on',!!faceTilt)};
 const down=(a,b)=>Number(keys.has(a)||keys.has(b));
 function take(){
  // Arrow keys move; WASD aims while a shot is held. Arrows stay planted once charging starts.
  const ax=down('KeyD')-down('KeyA'),az=down('KeyS')-down('KeyW');
  const kx=down('ArrowRight')-down('ArrowLeft'),kz=down('ArrowDown')-down('ArrowUp');
  const [mx,mz]=axes(kx+joy[0]+thumb[0],kz+joy[1]+thumb[1],0);
  const [sx,sz]=axes(joy[0]+thumb[0],joy[1]+thumb[1],0);
  const hold=holdKeys.some(k=>keys.has(k))||touch.size>0||pad.slice(0,4).some(Boolean)||rs;
  const aimKey=(ax||az)&&hold,aimVec=aimKey?axes(ax,az,0):null;
  const freeAim=override||end||drag||(rs?{x:right[0],z:0}:null);
  let x,z;
  if(freeAim){x=freeAim.x;z=freeAim.z}
  else if(hold){
   if(aimVec){x=aimVec[0];z=aimVec[1]}
   else if((kx||kz)&&norm(sx,sz)===0){x=0;z=0}
   else{x=sx;z=sz}
  }else{x=mx;z=mz}
  if(press<0&&!was&&!freeAim&&!hold)[x,z]=axes(x,z,0);
  const aimStep=ax||(pad[14]?-1:pad[15]?1:0);
  const v={x,z,press,hold,up:!hold&&was,moveX:mx,moveZ:mz,independent:!!freeAim,
   face:down('BracketRight')-down('BracketLeft')||(!rs&&pad.slice(0,4).some(Boolean)?-right[1]:0)||faceTilt,
   aimStep,center:resetAim||!!pad[13],
   angle:!!pad[5]||keys.has('KeyR')||angle,boost:!!pad[4]||!!down('ShiftLeft','ShiftRight')||norm(...thumb)>.97,
   spin:keys.has('KeyV')?1:keys.has('KeyB')?-1:trigger||spin,
   curve:down('KeyL')-down('KeyJ')||(!rs&&pad.slice(0,4).some(Boolean)?right[0]:0)};
  if(!hold&&was){faceTilt=0;tilt.textContent='FACE';tilt.classList.remove('on');angle=false;angleEl.classList.remove('on')}
  keyEdge=0;resetAim=false;was=hold;press=-1;override=null;end=null;return v;
 }
 function diagnostic(){return 'LS '+joy.map(x=>x.toFixed(1)).join(' ')+'  RS '+right.map(x=>x.toFixed(1)).join(' ')+'  '+pad.flatMap((b,i)=>b?[i]:[]).join(',')}
 function direction(){return pad[15]?1:pad[14]?-1:0}
 return {poll,take,clear:reset,diagnostic,direction};
}
