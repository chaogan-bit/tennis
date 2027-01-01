const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:process.env.BL_BROWSER||'chrome',args:['--no-first-run','--enable-unsafe-swiftshader']});
try{
 const errors=[];
 async function open(w,h,mobile=false){
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile});
  p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message.slice(0,300))});
  p.on('console',m=>console.log(m.type(),m.text().slice(0,300)));
  await p.addInitScript(()=>{
   window.ms=100;window.requestAnimationFrame=fn=>{window.raf=fn;return 1};
   window.advance=(n=1,delta=16.667)=>{for(let i=0;i<n;i++)window.raf(window.ms+=delta)};
   window.pads=[];Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
   Math.random=()=>.63;
  });
  await p.goto(pathToFileURL(path.resolve('dist/Breakline-Tour-V4.html')).href);
  await p.evaluate(async()=>{await Promise.all([night.decode(),day.decode(),crowd.decode()]);window.advance(2)});
  return p;
 }
 const shot=async (p,n)=>{if(process.env.BL_SHOTS)await p.screenshot({path:path.resolve(process.env.BL_SHOTS,'tour-'+n+'.jpg'),quality:93})};
 const wait=async(p,n=1,delta=16.667)=>p.evaluate(([n,t])=>window.advance(n,t),[n,delta]);
 const start=async p=>{await p.waitForSelector('[data-mode="play"]',{timeout:11000});await wait(p,2)};
 const mode=p=>p.locator('#stage').getAttribute('data-mode'),str=(p,key)=>p.locator('#'+key).textContent();
 let p=await open(1280,720);
 await shot(p,'title');await p.keyboard.press('Enter');await start(p);await shot(p,'match');
 await p.keyboard.press('z');await wait(p,11,42);await shot(p,'meter');await p.keyboard.press('z');await wait(p,1,55);
 assert((await str(p,'feedback')).includes('serve'));await shot(p,'contact');
 await wait(p,18,45);console.log('Return',await str(p,'hit'));assert((await str(p,'feedback')).includes('serve'));
 await p.keyboard.down('q');await p.keyboard.down('z');await wait(p,15,43);await shot(p,'sprint');
 await p.keyboard.up('z');await p.keyboard.up('q');await wait(p,12,48);console.log('Stroke',await str(p,'feedback'));assert((await str(p,'feedback')).includes('Heavy top'));
 await p.keyboard.press('Escape');assert.equal(await mode(p),'paused');await p.keyboard.press('h');await shot(p,'guide');await p.keyboard.press('Enter');await p.keyboard.press('Enter');
 assert.equal(await mode(p),'play');await p.close();
 p=await open(844,390,true);
 await shot(p,'phone');async function tap(css){const bb=await p.locator(css).boundingBox();await p.touchscreen.tap(bb.x+bb.width*.5,bb.y+bb.height*.5);await wait(p)}
 await tap('[data-set="1"]');await tap('[data-set="0"]');await tap('#play');await start(p);await wait(p,16,60);await shot(p,'touch');
 await tap('#tilt');assert.equal(await str(p,'tilt'),'OPEN');await tap('#curve');await tap('[data-shot="0"]');await wait(p,29,52);console.log('Mobile',await str(p,'feedback'));assert((await str(p,'feedback')).includes('Heavy top'));
 await tap('#pause');assert.equal(await mode(p),'paused');await shot(p,'paused');await p.close();
 p=await open(1120,630);await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');await start(p);
 await p.keyboard.press('z');await wait(p,12,44);await p.keyboard.press('z');await wait(p,1,25);
 const point=async()=>p.evaluate(()=>{for(let i=0;i<80&&document.getElementById('quick').hidden;i++)window.advance(1,56);return !document.getElementById('quick').hidden});
 assert(await point());const score=await str(p,'one');
 await p.keyboard.press('y');assert.equal(await mode(p),'replay');await wait(p,24,60);await shot(p,'cinema');
 assert.match(await str(p,'hitter'),/YOU/);await p.keyboard.press('z');assert.equal(await mode(p),'play');
 assert.equal(await str(p,'one'),score);await p.keyboard.press('Escape');
 const save=p.waitForEvent('download',{timeout:8000});await p.keyboard.press('u');
 const data=JSON.parse(require('node:fs').readFileSync(await (await save).path(),'utf8'));
 assert(data.samples>10&&data.mode==='Auto'&&data.shotSamples===2);await p.keyboard.press('g');assert.match(await str(p,'quality'),/Quality/);
 await p.close();
 p=await open(900,510);await p.keyboard.press('b');await start(p);await wait(p,18,60);
 await p.keyboard.down(']');await p.keyboard.down('z');await wait(p,8,55);assert.match(await str(p,'when'),/OPEN/);
 await p.keyboard.up('z');await p.keyboard.up(']');assert(await point());await p.keyboard.press('y');
 await wait(p,24,60);await shot(p,'drive');await wait(p,92,60);assert.equal(await mode(p),'play');
 await wait(p,24,60);assert(await point());await p.keyboard.press('y');await wait(p,5,56);assert.match(await str(p,'hitter'),/RIVA/);
 await shot(p,'reverse');await p.close();
 console.log('PASS replay, reverse lens, score, racket tilt, export and graphics');
 p=await open(960,540);
 const pad=async(index,dur=1,axes=[0,0,0,0])=>p.evaluate(([j,n,a])=>{
  const buttons=Array.from({length:16},(_,i)=>({pressed:j===i,value:j===i?1:0}));
  window.pads=[{connected:true,mapping:'standard',axes:a,buttons}];window.advance(n,38);
 },[index,dur,axes]);
 await pad(15);await pad(-1);assert.equal(await str(p,'format'),'Ball machine');await pad(0);await start(p);await pad(-1,25);
 await pad(-1,14,[0,0,0,.93]);await pad(-1,2,[0,0,.52,-.6]);await pad(-1,21);
 console.log('Pad',await str(p,'feedback'),await str(p,'pad'));assert.equal(await str(p,'pad'),'PAD');assert((await str(p,'feedback')).includes('Drive'));
 await pad(9);assert.equal(await mode(p),'paused');await pad(-1);await pad(9);
 await p.evaluate(()=>{window.pads=[];window.advance(2)});assert.equal(await mode(p),'paused');
 await p.close();assert.deepEqual(errors,[]);console.log('PASS · Chrome WebGL, keys, touch, synthetic gamepad');
}finally{await b.close()}
})()
