// Local, non-musical Web Audio effects. Keep the direct impact dry and
// early. Short filtered room returns and a gentle bus compressor add space
// and keep transients clear on handheld speakers and headphones.
export function sound(){
 let ctx,muted=false,noise,master,room;
 function wake(){
  try{
   if(!ctx){
    ctx=new AudioContext({latencyHint:'interactive'});
    master=ctx.createGain();master.gain.value=muted?0:.78;
    if(ctx.createDynamicsCompressor){
     const comp=ctx.createDynamicsCompressor();
     comp.threshold.value=-13;comp.knee.value=18;comp.ratio.value=4;
     comp.attack.value=.003;comp.release.value=.16;
     master.connect(comp);comp.connect(ctx.destination);
    }else master.connect(ctx.destination);
    room=ctx.createGain();room.gain.value=1;
    for(const [time,level,cut] of [[.037,.14,3600],[.083,.066,2300],[.151,.034,1400]]){
     const delay=ctx.createDelay(.2),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
     delay.delayTime.value=time;filter.type='lowpass';filter.frequency.value=cut;gain.gain.value=level;
     room.connect(delay).connect(filter).connect(gain).connect(master);
    }
    noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.6),ctx.sampleRate);
    const data=noise.getChannelData(0);
    let seed=0x2f6e2b1;
    for(let i=0;i<data.length;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     data[i]=seed/2147483648-1;
    }
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{}
 }
 function play(type,s){
  if(!ctx||!master||muted||ctx.state!=='running')return;
  const t=ctx.currentTime,step=type==='step'||type==='farstep';
  const pos=step?(type==='step'?s.a:s.b):s?.ball;
  const pan=Math.max(-.88,Math.min(.88,(pos?.x||0)*.132+(step?0:(s?.ball?.vx||0)*.004)));
  const near=step?(type==='farstep'?.42:.72)+.28*Math.tanh((pos?.z||0)*.1):.76+.24*Math.tanh((pos?.z||0)*.12);
  const out=ctx.createStereoPanner?.()||ctx.createGain();
  if(out.pan)out.pan.value=pan;
  out.connect(master);
  if(!step)out.connect(room);
  function band(freq,q,vol,d,delay=0,attack=.001,sweep=0){
   const src=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),gain=ctx.createGain(),when=t+delay;
   src.buffer=noise;src.playbackRate.value=.94+Math.random()*.12;
   eq.type='bandpass';eq.frequency.setValueAtTime(freq,when);eq.Q.value=q;
   if(sweep)eq.frequency.exponentialRampToValueAtTime(Math.max(80,freq*sweep),when+d);
   gain.gain.setValueAtTime(.0001,when);
   gain.gain.linearRampToValueAtTime(Math.max(.0002,vol*near),when+attack);
   gain.gain.exponentialRampToValueAtTime(.0001,when+d);
   src.connect(eq).connect(gain).connect(out);src.start(when,Math.random()*1.12);src.stop(when+d+.01);
  }
  function pulse(from,to,level,d,delay=0,wave='sine'){
   const when=t+delay,src=ctx.createOscillator(),gain=ctx.createGain();
   src.type=wave;
   src.frequency.setValueAtTime(from,when);src.frequency.exponentialRampToValueAtTime(Math.max(20,to),when+d*.55);
   gain.gain.setValueAtTime(Math.max(.0002,level*near),when);
   gain.gain.exponentialRampToValueAtTime(.0001,when+d);
   src.connect(gain).connect(out);src.start(when);src.stop(when+d+.01);
  }
  if(step){
   const slide=(pos.slide||0)>.09,clay=s.court===1;
   if(clay){
    band(620+Math.random()*180,.68,.10+(slide?.05:0),slide?.24:.115,0,.004,.55);
    pulse(88,58,.052,.09);
   }else{
    band(1280+Math.random()*220,.82,.075+(slide?.05:0),slide?.2:.085,0,.001);
    band(2100+Math.random()*520,10,.13,.095,.008,.016,.8);
    pulse(124,86,.05,.07);
   }
   return;
  }
  if(type==='point'||type==='end'){
   if(s.drill)return;
   const big=type==='end',r=Math.min(s.rally||1,18),level=(big?.125:.031+.005*r)*near;
   band(560+140*Math.random(),.72,level,big?1.32:1,.07,.22);
   band(920,.8,level*.55,big?1.15:.82,.05,.18);
   const claps=big?15:9;
   for(let i=0;i<claps;i++)band(1350+Math.random()*1900,1.25,level*(.55+.45*Math.random()),.095,.03+i*(big?.058:.042)+Math.random()*.05);
   if(big)pulse(210,150,level*.22,.55,.03,'triangle');
   return;
  }
  if(type==='toss'||type==='tap'){
   band(1280,.7,.047,.075,0,.012,1.8);
   if(type==='tap')pulse(520,310,.031,.04);
   return;
  }
  if(type==='cord'){
   band(2750,8,.25,.16,0,.001,.72);
   band(4300,11,.12,.11);
   pulse(720,340,.055,.12);
   return;
  }
  if(type==='bounce'){
   const clay=s.court===1,heavy=Math.min(1,Math.abs(s.ball?.vy||7)/13);
   if(clay){
    pulse(132,68,.115+.06*heavy,.115);
    band(760,.72,.13,.12,0,.002,.62);
    band(1480,.9,.06,.07,.004,.002);
   }else{
    pulse(184,92,.12+.05*heavy,.095);
    band(1450,.86,.13+.06*heavy,.072);
    band(2450,1.4,.07,.05,.002);
   }
   return;
  }
  // Racket impacts: serves, smashes, volleys, slices, drops, lobs and drives
  // use distinct timbres; contact quality and frame hits alter the transient.
  const m=(s.last>0?s.a:s.b).contact?.impact;
  const clean=m?.quality??.83,speed=Math.min(1,(s.speed||80)/175),frame=Math.max(0,m?.frame||0);
  const tag=s.tag||'Drive',serve=type==='serve'||/serve/i.test(tag);
  if(serve){
   pulse(245+72*clean+38*speed,112,.18+.11*speed,.115);
   band(3250+900*clean,1.15,.30+.27*speed,.068);
   band(510+180*clean,3.2,.38,.13,.003);
  }else if(tag==='Smash'){
   pulse(165+48*clean,74,.26+.12*speed,.18);
   band(1850+600*clean,1.1,.25+.22*speed,.085);
  }else if(tag==='Slice'){
   band(2850,.95,.20+.12*speed,.115,0,.003,.68);
   pulse(230+45*clean,150,.11+.06*speed,.08);
  }else if(tag==='Drop'){
   band(2150,1.1,.15+.06*speed,.095,0,.004,.72);
   pulse(240,165,.075,.06);
  }else if(tag==='Lob'){
   band(1950,.85,.18+.09*speed,.12,0,.004,1.55);
   pulse(260,172,.1,.08);
  }else if(tag==='Volley'){
   pulse(225+58*clean,128,.19+.1*speed,.105);
   band(2550+620*clean,1.2,.22+.15*speed,.06);
  }else{
   pulse(208+76*clean+46*speed,112,.165+.125*speed,.135);
   band(2300+850*clean,1.05,.29+.32*speed,.084);
   band(425+165*clean,3.8,.41,.15,.005);
   if(tag==='Heavy top'||tag==='Flat')band(1650,1.1,.13+.1*speed,.105,.004,1.2);
  }
  if(frame>.1){
   band(4680,9,.58+.25*frame,.19);
   band(6250,12,.28,.12,.004);
  }
 }
 return {wake,play,toggle(){
  muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.78,ctx.currentTime,.008);return muted;
 }};
}
