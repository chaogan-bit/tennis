// Deterministic gameplay recording for visual review. Use the final standalone game.
// Use BL_SHOTS to select an empty folder.
const {chromium}=require('playwright'), fs=require('node:fs'),path=require('node:path');
const dir=process.env.BL_SHOTS;if(!dir)throw Error('Choose a new output folder in BL_SHOTS.');
fs.mkdirSync(dir);
(async()=>{
 const html=fs.readFileSync('dist/Breakline-Tour-V4.html','utf8');
 const b=await chromium.launch({channel:process.env.BL_BROWSER||'chrome',args:['--enable-unsafe-swiftshader']});
 let index=0;
 try{
  const p=await b.newPage({viewport:{width:1120,height:630}});
  p.on('pageerror',e=>console.error(e));
  await p.evaluate(()=>{window.ms=100;window.requestAnimationFrame=f=>{window.raf=f;return 1};Math.random=()=>.63});
  await p.setContent(html);await p.evaluate(()=>window.raf(ms));
  const key=k=>p.keyboard.press(k);
  const start=async()=>{
   await key('Enter');await p.waitForSelector('[data-mode="play"]');
   await key('Escape');
   if(!(await p.locator('#quality').textContent()).includes('Quality'))await key('g');
   await key('Enter');
   await p.evaluate(()=>window.raf(window.ms+=10));
  };
  const frame=async(show=true)=>{
   await p.evaluate(()=>window.raf(window.ms+=1000/30));
   if(show)await p.screenshot({path:path.join(dir,String(index++).padStart(4,'0')+'.jpg'),quality:94});
  };
  const many=async n=>{for(let j=0;j<n;j++)await frame()};
  // Tiebreak on hard. Hold an assisted topspin drive on the first return.
  await start();await key('ArrowLeft');await many(8);await key('z');await many(16);await key('z');await many(26);
  await p.keyboard.down('q');await p.keyboard.down('z');await p.keyboard.down('ArrowRight');
  await many(20);await p.keyboard.up('z');await p.keyboard.up('q');await p.keyboard.up('ArrowRight');await many(25);
  console.log(index,'Hard',await p.locator('#feedback').textContent());
  await key('Escape');await key('x');await key('ArrowRight');await key('ArrowRight');
  await key('ArrowDown');await key('ArrowRight');await start();
  // Advance each feed in four-tick increments and trim the dead time.
  for(let i=0;i<201;i++){
   if(i===34)await p.keyboard.down('z');
   if(i===66)await p.keyboard.up('z');
   if(i===150)await key('Space');
   await frame(i>=18&&i<=79||i>=128);
   if(i===79&&!(await p.locator('#feedback').textContent()).includes('Smash'))throw Error('Recheck lob');
  }
  const tag=await p.locator('#feedback').textContent();console.log(index,tag);
  if(!tag.includes('Dive'))throw Error('Recheck feed');
  await key('y');await many(96);
  console.log('Complete',index);
 }finally{await b.close()}
})()
