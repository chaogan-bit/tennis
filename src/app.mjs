import {game,step} from './core/match.mjs';
import {DT,shots,sat,clamp,roster} from './core/constants.mjs';
import {guide as aimGuide} from './core/strokes.mjs';
import {painter} from './art/frame.mjs';
import {project} from './art/projection.mjs';
import {controls} from './io/controls.mjs';
import {director} from './art/director.mjs';
import {monitor} from './io/monitor.mjs';
import {sound} from './io/audio.mjs';

const $=id=>document.getElementById(id);
function text(id,t){if($(id).textContent!==String(t))$(id).textContent=t}
function show(id,b){if($(id).hidden===Boolean(b))$(id).hidden=!b}
const film=director(),metrics=monitor();let exitMode='play';
const audio=sound(),build=$('pad').textContent;
let mode='home',prior='home',s=null,render=null,loading=false,clock=0,debt=0,stamp=0,pad='',focus=0;
let pressedAt=null,tutorial=false,tutorialStep=0,tutorialHits=0,tour=false,tourLevel=0,replayDir=0;
let touch=matchMedia('(pointer:coarse)').matches;
let prefs=[0,0,0,2,0];
const heights=[540,720,1080,1440];
const names=[['Tiebreak','Ball machine','Smash & dive','Serve lab','Rally practice','Short set','Standard set','Tour ladder'],['Harbour · Hard','Riviera · Clay'],roster.map(p=>p.name),['540p','720p','1080p','1440p'],['Deuce','No-Ad']];
const rivalName=s=>s?.profile?s.profile.name:'Rival';
const rivalShort=s=>s?.profile?s.profile.name.split(' ').pop().toUpperCase():'RIVAL';
const ids=['format','surface','level','resolution','rules'];
const buttons=[...document.querySelectorAll('[data-set]')];
const guide=[
 '<b>Serve</b> · A/D aim, S reset. Space toss, tap in green. Space flat, Z kick, Control slice.',
 '<b>Rallies</b> · Arrows move, WASD aim. Hold Space normal, Z accuracy, Control slice, Q safe, E lob, X drop. Release in green. Shift sprints.',
 '<b>Placement</b> · Rings show 50% / 90% target spread. Green tight, amber risky. Dashed cyan = bounce estimate.',
 '<b>Modifiers</b> · V topspin, B flat, R angle, C/R3 dive. Touch: Spin, Face, drag.',
 '<b>Specials</b> · Space under lob smashes. C/R3 saves a low wide ball. Dives cost stamina.',
 '<b>Replay / camera</b> · Y replays. Space pauses; hold ←/→ scans. [ ] tilt face. Mouse drag/wheel/zoom; double-click resets.'
];
function settings(){
 for(let i=0;i<buttons.length;i++){
  buttons[i].classList.toggle('chosen',focus===i);text(ids[i],names[i][prefs[i]]);
 }
 text('cue',[
  'Release in the green  /  Win by two',
  'Eight repeating feeds  /  Unlimited returns',
  'High lobs  /  Low passing shots',
  'Alternate service boxes  /  Unlimited attempts',
  'Endless rally with Riva  /  No score',
  'First to 4 games  /  Tiebreak at 4-4',
  'First to 6 games  /  Tiebreak at 6-6',
  'Best of 3 sets  /  Beat Riva, Mina and Kaito'][prefs[0]]);
 $('play').firstChild.nodeValue=prefs[0]>0&&prefs[0]<5?'Start practice ':prefs[0]===7?'Start tour ':'Play singles ';
 const p=roster[prefs[2]],img=$('rivalImg');
 if(p&&img){img.onerror=()=>{img.style.opacity='0'};img.style.opacity='1';img.src='assets/players/'+p.key+'.jpg';img.alt=p.name;
  const style={counter:'COUNTERPUNCHER',clash:'AGGRESSIVE',allcourt:'ALL-COURT'}[p.style]||p.style.toUpperCase();
  text('rivalName',p.name);text('rivalInfo',p.country+'  ·  '+style);
 }
}
function applyResolution(){if(render)render.resolution(heights[prefs[3]])}
function matchLine(s){
 if(!s.history||!s.history.length)return '';
 let aces=0,df=0,winners=0,errors=0;
 for(const p of s.history){
  if(p.reason==='Double fault')df++;
  if(p.server===1&&p.winner===1&&p.shots<=1)aces++;
  if(p.winner===1&&p.reason==='Winner')winners++;
  if(p.winner===-1&&/^(Out|Net|Late|Early|Out of reach)/.test(p.reason))errors++;
 }
 return ' Aces '+aces+' · Winners '+winners+' · Errors '+errors+' · Double faults '+df+'.';
}
function screen(next){
 mode=next;pressedAt=null;input.clear();debt=0;clock=0;if(next!=='replay')replayDir=0;
 $('stage').dataset.mode=mode;
 show('home',mode==='home'||(mode==='help'&&prior==='home'));
 show('cinema',mode==='replay');show('hud',mode==='play');show('pause',mode==='play');
 const dialog=['help','paused','over','error'].includes(mode);show('modal',dialog);
 if(!dialog)return;
 const options=mode==='paused'||mode==='over';
 show('devices',options);show('workload',options);
 if(options){
  const v=metrics.values();
  $('watch').disabled=!film.ready();
  text('quality','Graphics · '+v.mode);
  text('res',names[3][prefs[3]]+' · AA');
  text('workload',v.seconds+' s measured   /   '+v.meanFPS+' fps   /   P95 '+v.p95ms+' ms   /   '+names[3][prefs[3]]+' @ '+v.scale+'%');
 }
 const info=mode==='help',over=mode==='over',error=mode==='error';
 const wonMatch=!!s&&(s.matchWinner>0||(!s.matchWinner&&s.score[0]>s.score[1]));
 const shown=!s?'':s.format==='bof3'?'Sets '+s.sets[0]+' – '+s.sets[1]+' (games '+s.score[0]+'-'+s.score[1]+')':'You '+s.score[0]+' – '+s.score[1];
 text('kicker','BREAKLINE TOUR   /   '+names[1][prefs[1]].toUpperCase());
 text('headline',info?'Controls':error?'Graphics':over?(wonMatch?'You win':rivalName(s)+' wins'):'Paused');
 if(info)$('copy').innerHTML=guide.map(p=>'<p>'+p+'</p>').join('');
 else if(error)text('copy','The renderer needs WebGL 2. Open the downloaded file in Chrome or Edge with graphics acceleration enabled.');
 else text('copy',s.rallyMode?'Endless rally practice with '+rivalName(s)+'. Longest rally '+s.best+' shots. Press a shot after a dead ball to continue immediately.':
  s.drill?s.passed+' of '+s.practice+' in'+(s.practice?' ('+Math.round(100*s.passed/s.practice)+'%)':'')+'. '+(s.serves?'Watch the toss and hit in the green.':'Prepare early and release in the green.'):
  shown+' '+rivalName(s)+'   ·   Longest rally '+Math.max(s.best,s.rally)+' shots. '+
  (over?s.report+' '+matchLine(s):matchLine(s)+' Green bars show remaining burst capacity.')+
  (tour?' Tour match '+(tourLevel+1)+'/'+roster.length+'.':''));
 text('resume',info||error?'Back':over?(tour?(wonMatch?(tourLevel<roster.length-1?'Next rival':'Restart tour'):'Try again'):'Play again'):'Resume');show('how',!info&&!error);
}
const bays=['night','day','crowd'].map($);
async function start(){
 if(loading)return;
 loading=true;
 try{
  if(!render){
   $('play').firstChild.nodeValue='Preparing court ';
   await Promise.all(bays.map(i=>i.decode()));
   render=painter($('court'),$('fx'),bays);
  }
  const event=prefs[0],format=event===5?'short':event===6?'set':event===7?'bof3':'tiebreak';
  const rival=tour?tourLevel:prefs[2],profile=roster[rival]||roster[0];
  s=game(profile.level,1729+Math.floor(Math.random()*1e6),{profile,drill:event>=1&&event<=4?event:0,format,noAd:prefs[4]===1,court:prefs[1],manual:true});
  film.clear();metrics.reset();metrics.apply(render);applyResolution();render.resetView();settings();screen('play');hud(render.draw(s));
 }catch(e){console.error(e);screen('error')}
 finally{loading=false}
}
function rewind(){
 if(!film.play())return;
 exitMode=mode;screen('replay');
}
function leaveReplay(){
 replayDir=0;screen(exitMode);
 const cam=render.draw(s);if(mode==='play')hud(cam);
}
addEventListener('keydown',e=>{
 if(mode!=='replay')return;
 if(e.code==='ArrowLeft')replayDir=-1;else if(e.code==='ArrowRight')replayDir=1;
});
addEventListener('keyup',e=>{
 if(e.code==='ArrowLeft'&&replayDir<0)replayDir=0;
 else if(e.code==='ArrowRight'&&replayDir>0)replayDir=0;
});
function cmd(name,j){
 if(mode==='replay'){
  if(name==='rpause'||name==='shot'){film.togglePause();return true}
  if(name==='rstepback'||name==='left'){film.step(-1);return true}
  if(name==='rstepfwd'||name==='right'){film.step(1);return true}
  if(['watch','enter','pause','upPad','disconnect'].includes(name))leaveReplay();
  return name!=='canSwing';
 }
 if(name==='watch'||name==='upPad'){
  if((mode==='play'&&s.phase==='point')||mode==='paused'||mode==='over')rewind();
  return true;
 }
 if(name==='quality'){if(mode==='paused'||mode==='over'){metrics.toggle(render);screen(mode);render.draw(s)}return true}
 if(name==='resolution'){if(mode==='paused'||mode==='over'){prefs[3]=(prefs[3]+1)%names[3].length;applyResolution();screen(mode);render.draw(s)}return true}
 if(name==='export'){if(mode==='paused'||mode==='over')metrics.save(build,$('court'),pad||(touch?'touch':'keyboard'));return true}

 if(name==='canSwing')return mode==='play'&&s.phase==='live'&&s.receiver===1;
 if(name==='stats'){$('stats').hidden=!$('stats').hidden;return true}
 if(name==='full'){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen?.().catch(()=>{});
  return true;
 }
 if(name==='mute'){$('sound').classList.toggle('mute',audio.toggle());return true}
 if(name==='disconnect'){if(mode==='play')screen('paused');return true}
 if(name==='home'){tutorial=false;tour=false;screen('home');settings();return true}
 if(name==='help'&&mode!=='help'){prior=mode;screen('help');return true}
 if(name==='tutorial'){
  if(mode==='home'||mode==='paused'||mode==='over'){
   tutorial=true;tutorialStep=0;tutorialHits=0;prefs[0]=4;tour=false;settings();start();
  }
  return true;
 }
 if(name==='navigateUp')name='up';
 if(['left','right','up','down'].includes(name)){
  if(mode==='home'){
   if(name==='up'||name==='down')focus=(focus+(name==='up'?names.length-1:1))%names.length;
   else{
    prefs[focus]=(prefs[focus]+(name==='left'?names[focus].length-1:1))%names[focus].length;
    if(focus===3)applyResolution();
   }
   settings();audio.play('tap');
  }
  return true;
 }
 if(name==='practice'){
  if(mode==='home'){tutorial=false;tour=false;prefs[0]=1;settings();start()}
  return true;
 }
 if(name==='shot'&&mode==='play')return false;
 if(name==='shot'&&j===1&&['paused','over'].includes(mode)){screen('home');return true}
 if(name==='shot'&&j!==0&&j!==1)return true;
 if(mode==='help')screen(prior);
 else if(mode==='error'){settings();screen('home')}
 else if(mode==='paused')screen('play');
 else if(mode==='play'){if(name==='pause'||name==='enter')screen('paused')}
 else if(mode==='over'||mode==='home'){
  if(name!=='shot'||j===0){
   if(mode==='home'){tutorial=false;tour=prefs[0]===7;tourLevel=0}
   else if(tour&&s.matchWinner===1)tourLevel=tourLevel<roster.length-1?tourLevel+1:0;
   else if(!tour)tutorial=false;
   start();
  }
 }
 return true;
}
const input=controls(cmd,()=>{pressedAt=performance.now()});
for(const b of buttons)b.onclick=e=>{focus=Number(b.dataset.set);cmd(e.clientX>b.getBoundingClientRect().right-54&&e.clientX<b.getBoundingClientRect().right-26?'left':'right');b.blur()};
for(const b of document.querySelectorAll('[data-cmd]'))b.onclick=()=>{cmd(b.dataset.cmd);b.blur()};
for(const b of document.querySelectorAll('[data-cmd="rstepback"],[data-cmd="rstepfwd"]')){
 const dir=b.dataset.cmd==='rstepback'?-1:1,stop=()=>{if(replayDir===dir)replayDir=0};
 b.addEventListener('pointerdown',()=>{if(mode==='replay')replayDir=dir});
 b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('pointerleave',stop);
}
addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';audio.wake()},{capture:true});
addEventListener('keydown',()=>{touch=false;audio.wake()},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')screen('paused')});
addEventListener('blur',()=>{replayDir=0;if(mode==='play')screen('paused')});
let resizeTimer=0;
addEventListener('resize',()=>{
 clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(render&&s){render.resize();render.draw(s)}},100);
});
if(!document.documentElement.requestFullscreen)show('full',false);
function meter(cam){
 const a=s.a,serve=s.phase==='toss'&&s.server===1;
 const prep=s.phase==='live'&&s.receiver===1&&a.shot>=0&&a.release==null&&!a.dive;
 $('release').classList.toggle('serve',serve);
 show('release',serve||prep);
 if(!serve&&!prep)return;
 const [x,y,k]=project(cam,a.x,0,a.z);
 const as=cam.aspect;
 const offset=x>0?k*1.5:-k*1.5;
 const ui=$('release').style;
 ui.left=clamp(50+(x+offset)*100/as,7,92)+'%';
 ui.top=clamp((y-.235-k*.66)*100,24,71)+'%';
 const countdown=serve?.525-s.age:s.meet.t-s.age-.093;
 const pos=sat(.195+countdown*1.46);
 $('pin').style.top=100*pos+'%';
 $('load').style.height=100*sat(serve?s.age/.525:.34+1.38*a.holdTime)*(a.precision?.71:1)+'%';
 text('when',a.face&&!serve?(a.face>0?'OPEN +':'CLOSED −'):serve?'STRIKE':a.overhead?'SMASH':a.safe?'SAFE RETURN':a.precision&&a.shot===0?'ACCURACY':a.shot===0?(a.spin>.43?'TOPSPIN':a.spin<-.45?'FLAT':'DRIVE'):shots[a.shot].toUpperCase());
}
function hud(cam){
 const {a,b}=s,phone=touch&&pad!=='PAD',live=s.phase==='live',point=s.phase==='point';
 const fmt=s.format==='short'?'SHORT SET':s.format==='set'?'STANDARD SET':s.format==='bof3'?'BEST OF 3':'FIRST TO 7';
 text('event',s.serves?'IN  /  SERVES':s.rallyMode?(tutorial?'TUTORIAL  /  RALLY':'RALLY PRACTICE  /  ENDLESS'):s.drill?'IN COURT  /  FEEDS':rivalShort(s)+'  /  '+fmt+
  (s.format==='tiebreak'?'':'  ·  '+(s.format==='bof3'?'SETS '+s.sets[0]+'-'+s.sets[1]+'  ·  ':'')+(s.tie?'TB ':'')+s.pointLabel));
 text('one',s.drill?s.passed:s.score[0]);text('two',s.drill?s.practice:s.score[1]);
 text('rival',s.serves?'SERVES':s.drill?'FEEDS':rivalShort(s));
 $('dot1').classList.toggle('active',s.server===1);$('dot2').classList.toggle('active',s.server<0);
 for(const [p,key] of [[a,'bar1'],[b,'bar2']]){
  const val=sat((1-p.load)*(.62+.38*p.energy));
  $(key).style.transform='scaleX('+val.toFixed(3)+')';
  $(key).style.background=val<.48?'#ffac54':'#5deace';
 }
 const power=pad?'South':phone?'Power':'Space',accuracy=pad?'East':phone?'Accuracy':'Z',save=pad?'R3':phone?'Dive':'C';
 const serving=s.server===1&&(s.phase==='ready'||s.phase==='toss');
 let prompt='';
 if(s.phase==='ready')prompt=s.serves||!s.drill?s.server===1?(phone?'Stick to aim':'A / D  Set aim')+'   /   '+power+' or '+accuracy+' to toss':'Serve':
  s.special?(s.practice%2?'Move wide  ·  '+save+' to dive':'Hold '+power+' under the lob'):'Prepare early  ·  Release in green';
 if(s.phase==='toss')prompt=s.server===1?power+'  Flat   /   '+accuracy+'  Kick   ·   Hit in green':'Get ready';
 if(live&&s.receiver===1){
  if(a.dive)prompt=a.dive.t<.34?'Dive':'Recovering';
  else if(s.special&&s.practice%2)prompt=s.meet.t-s.age>.34?'Track the wide ball':save+'   /   Dive now';
  else if(s.high&&s.high.t>s.age&&!a.overhead)prompt=power+'   /   Overhead smash';
  else if(a.shot>=0&&a.release==null)prompt='Aim with WASD  ·  Release in green';
  else if(a.shot<0&&(s.points<2||s.drill))prompt=phone?'Hold a shot and drag to aim':power+' Normal  /  '+accuracy+' Accuracy  /  Q Safe  /  Ctrl Slice';
 }
 if(tutorial){
  const tips=['TUTORIAL · Move with arrow keys or left stick. Aim with WASD.',
   'TUTORIAL · Hold '+power+' for a normal hit or Q for Safe, then release in green.',
   'TUTORIAL · Ctrl slices, Z adds accuracy, E lobs, X drops.',
   'TUTORIAL · Shift / LB sprints. '+save+' dives. Y or D-pad up replays.'];
  prompt=tutorialStep<3?tips[tutorialStep]:'TUTORIAL · '+tips[3];
 }
 show('aimLock',serving);
 if(serving){
  const zone=aimGuide(s);
  const [xx,yy]=project(cam,zone.x,0,zone.z);
  $('aimLock').style.left=(50+xx*100/cam.aspect)+'%';$('aimLock').style.top=(yy*100-1.45)+'%';
 }
 show('dive',live&&s.receiver===1&&!a.dive);
 $('dive').disabled=a.load>.94;
 text('condition',a.dive?a.dive.t<.39?'DIVE':'GET UP':a.load>.86?'WINDED':a.burst?'SPRINT':a.phase.toUpperCase());
 text('fuel','BURST '+Math.round((1-a.load)*100)+'%  ·  RES '+Math.round(a.energy*100)+'%');
 $('effort').classList.toggle('tired',a.load>.7);
 text('hint',prompt);show('hint',!!prompt);
 const read=s.feedback;
 const count=s.rally+(s.rally===1?' shot':' shots');
 const label=live?s.tag+'   '+s.speed+' km/h  ·  '+(s.drill?Math.abs(Math.round(s.ball.top))+' rpm':count):s.second?'Second serve':s.drill?names[0][prefs[0]]:names[1][s.court];
 text('hit',live&&s.last===1&&read?count+'  ·  '+Math.abs(Math.round(s.ball.top))+' rpm':label);
 const feedback=!!read && s.tick-read.tick<468;
 show('feedback',feedback);
 if(feedback){text('feedback',read.tag+'  ·  '+(read.strike&&read.strike!=='Sweet spot'?read.strike:read.msg)+'   /   '+read.power+'% power   /   '+read.speed+' km/h');$('feedback').style.color=read.q>.71?'#6af6d4':'#ffc97a'}
 $('point').classList.toggle('beside',!!s.review&&s.tick-s.review.tick<234);show('point',point);show('quick',point&&film.ready());
 if(point){
  text('winner',s.reason==='Let'?'Let':s.rallyMode?'Rally ended':s.drill?s.winner===1?'In':'Miss':s.winner===1?'Your point':s.winner===-1?rivalName(s)+' scores':s.reason);
  text('quick',phone?'▶  Replay':pad?'↑  Replay':'Y   /   Replay');
  text('why',s.winner?s.reason+'   ·   '+count:s.reason==='Let'?'Replay serve':'Second serve');
 }
 show('touch',phone);$('hud').classList.toggle('touch',phone);meter(cam);
}
function frame(now){
 pad=input.poll();
 const elapsed=clock?Math.max(0,now-clock):0;clock=now;
 if(mode==='replay'){
  const dir=replayDir||input.direction?.()||0;
  let clip;
  if(dir){film.scan(dir,elapsed);clip=film.next(0)}else clip=film.next(elapsed);
  if(!clip)leaveReplay();
  else{
   render.draw(clip.s,clip);
   const a=clip.impact,h=a.last===1?a.a:a.b;
   text('speed',(film.isPaused()?'PAUSED  ':'')+clip.rate.toFixed(2)+'×');
   text('rpause',film.isPaused()?'Play':'Pause');text('strokeName',a.tag);
   text('hitter',(a.last===1?'YOU':'RIVA')+'   /   '+a.speed+' KM/H');
   text('outcome',(h.contact?.impact?.label||'Contact')+'    ·    '+Math.round(Math.abs(a.ball.top))+' rpm');
   $('progress').style.transform='scaleX('+clip.progress+')';
   for(const event of clip.events)audio.play(event,clip.s);
  }
 }else if(mode==='play'){
  const begin=performance.now();let appliedAt=null;
  debt+=Math.min(elapsed,66.67)/1000;
  while(debt+1e-10>=DT){
   const intent=input.take();
   if(intent.press>=0){appliedAt=pressedAt;pressedAt=null}
   step(s,intent);debt-=DT;
   film.record(s);
   for(const e of s.events){
    audio.play(e,s);if(e==='hit'||e==='serve')render.resetView();
    if(tutorial){
     if(e==='hit'||e==='serve'){tutorialHits++;if(tutorialStep<1)tutorialStep=1}
     if(e==='point'&&tutorialStep<3)tutorialStep++;
    }
   }
   if(s.phase==='over'){screen('over');break}
  }
  hud(render.draw(s));
  const submitted=performance.now();metrics.frame(elapsed,submitted-begin,render,appliedAt==null?null:submitted-appliedAt);
 }
 if(now-stamp>400){
  const perf=metrics.values();
  text('pad',pad||build);
  text('stats',build+'    '+perf.recentFPS+' fps   p95 '+perf.recentP95ms.toFixed(1)+' ms\n'+$('court').width+' × '+$('court').height+
   '   '+(pad|| (touch?'TOUCH':'KEYS'))+'   120 Hz sim'+(s?'\n'+s.a.phase+'   '+Math.round(100*(1-s.a.load))+'% burst   '+Math.round(s.a.energy*100)+'% reserve':'')+
   '\n'+perf.mode+' '+perf.scale+'%   '+perf.seconds+' s   p95 '+perf.p95ms+' ms'+(perf.shotSamples?'   Shot CPU '+perf.shotDispatchToSubmitP95ms+' ms':'')+(pad?'\n'+input.diagnostic():''));
  stamp=now;
 }
 requestAnimationFrame(frame);
}
settings();requestAnimationFrame(frame);
