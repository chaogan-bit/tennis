const {chromium}=require('playwright'),{readFileSync}=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const {bundle}=await import('../tools/bundle.mjs');
 // Test hooks only exist in the in-memory fixture. No cheats ship in the game.
 const app='src/app.mjs';
 const src=readFileSync(app,'utf8')+`
 window.qa={
  state:()=>s,replace:(n)=>{s=game(0,333,{drill:n});input.clear()},
  advance(n,change={}){
   for(let j=0;j<n;j++){
    step(s,{x:0,z:0,press:-1,hold:false,spin:0,...(typeof change==='function'?change(s,j):change)});
   }
   hud(render.draw(s));return s.phase;
  },
  drain(){return input.take()},
  poll(){input.poll()},
  setupReview(x){
   const core=modules['src/core/flight.mjs'];
   s=game();s.phase='live';s.serving=false;s.receiver=-1;s.meet={x,z:-12,t:1,y:.93};
   s.ball=core.launch({x,y:.042,z:-11},0,-5,-16);
   this.advance(1);
  }
 };
 `;
 const html=bundle({[app]:src}).html;
 const b=await chromium.launch({channel:process.env.BL_BROWSER||'chrome',args:['--no-first-run','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});
  await p.goto('about:blank');await p.evaluate(()=>{window.requestAnimationFrame=()=>1});
  await p.setContent(html);await p.keyboard.press('Enter');
  await p.waitForSelector('[data-mode="play"]',{timeout:9000});
  const shot=async n=>{if(process.env.BL_SHOTS)await p.screenshot({path:path.resolve(process.env.BL_SHOTS,'tour-'+n+'.jpg'),quality:95})};
  const tick=async(n=1)=>p.evaluate(n=>qa.advance(n),n);
  const press=async k=>{await p.keyboard.press(k);await p.evaluate(()=>qa.advance(1,qa.drain()))};
  const value=async key=>p.evaluate(k=>qa.state()[k],key);
  await press('ArrowLeft');await tick(8);assert.equal(await value('aim'),-.125);
  await press('ArrowLeft');await tick(28);assert.equal(await value('aim'),-.25);
  await press('x');await tick(62);assert.equal(await value('aim'),-.25);await press('x');
  assert.equal(await value('tag'),'Kick serve');
  await p.evaluate(()=>{qa.replace(1);qa.advance(108);qa.advance(41,{x:1,boost:true})});
  await shot('run');
  for(const dir of [1,-1]){
   const call=await p.evaluate(dir=>{qa.setupReview(4.134+.009*dir);return qa.state().review},dir);
   assert.equal(call.in,dir<0);await tick(47);await shot('review'+dir);await tick(75);await shot('verdict'+dir);
  }
  await p.evaluate(()=>{qa.replace(2);qa.advance(108);qa.advance(149,(_,i)=>({press:i? -1:0,hold:true}))});
  await shot('loadsmash');await tick(18);await shot('overhead');await tick(2);
  assert.equal(await value('tag'),'Smash');
  await p.evaluate(()=>{let n=0;while(qa.state().practice===0||qa.state().phase!=='live'){if(++n>700)throw Error('drill stalled');qa.advance(6)}});
  await tick(55);await press('Space');await tick(28);await shot('sprawl');await tick(6);
  assert.equal(await value('tag'),'Dive');await shot('save');await tick(25);await shot('down');
  await p.evaluate(()=>{qa.replace(1);qa.advance(132)});await press('x');await tick(162);
  assert.match(await p.locator('#feedback').textContent(),/Accuracy/);
  await tick(183);assert.equal(await p.locator('#feedback').isVisible(),true);
  await tick(300);assert.equal(await p.locator('#feedback').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS · locked aim, kick serve, sprint, IN/OUT replay, smash, dive, accuracy HUD');
 }finally{await b.close()}
})()
