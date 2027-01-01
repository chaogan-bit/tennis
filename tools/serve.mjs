import {createServer} from 'node:http';
import {spawnSync} from 'node:child_process';
import {statSync} from 'node:fs';
import {networkInterfaces} from 'node:os';
import {join} from 'node:path';
import {root} from './bundle.mjs';
import {gate,files} from './check.mjs';
import {profile} from './thermal.mjs';
import {connect,findAdb} from './thor.mjs';
const args=process.argv.slice(2),thor=args.includes('--thor'),wifi=args.includes('--wifi');
const port=Number(process.env.BL_PORT||4173);
if(!Number.isInteger(port)||port<1024||port>65535||wifi&&thor)throw Error('Choose either USB or Wi-Fi, port 1024 to 65535');
let current=gate(root,true);
const url='http://127.0.0.1:'+port+'/';
const js=`<script>
let build='BUILD_ID';
async function refresh(){
 try {
 const r=await fetch('/version',{cache:'no-store'});
 if(!r.ok)return;
 const id=await r.text();
 if(id!==build){
 const stage=document.getElementById('stage');
 if(stage.dataset.mode==='home')location.reload();
 else {
 let next=document.getElementById('next-build');
 if(!next){
 next=document.createElement('button');next.id='next-build';
 next.style='position:fixed;bottom:0;left:0;z-index:10;background:#dcff42;color:#06232c;padding:6px 14px;font:700 13px Arial';
 next.onclick=()=>location.reload();document.body.appendChild(next);
 }
 next.textContent='Load build '+id+' ↻';
 }
 }
 }catch{}
}
setInterval(refresh,1750);</script>`;
const server=createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 if(req.method==='GET'&&req.url==='/version'){res.setHeader('Content-Type','text/plain');res.end(current.version)}
 else if(req.method==='GET'&&req.url==='/'){
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(current.html.replace('</body>',()=>js.replace('BUILD_ID',current.version)+'</body>'));
 }else{res.writeHead(404);res.end()}
});
function stamp(){
 return files(root).map(p=>p+':'+statSync(join(root,p)).mtimeMs).join('|');
}
let previous=stamp(),dirty=false;
const timer=setInterval(()=>{
 try{
  const now=stamp();
  if(now!==previous){previous=now;dirty=true}
  else if(dirty){dirty=false;current=gate(root,true);console.log('Ready',current.version)}
 }catch(err){console.error('Keeping last passing build.',err.message)}
},400);
timer.unref();
server.on('error',e=>{console.error(e.message);process.exitCode=1});
server.listen(port,wifi?'0.0.0.0':'127.0.0.1',()=>{
 console.log('BREAKLINE',current.version,url,' · Ctrl+C stops the server');
 if(wifi){
  console.log('This exposes the game to the local network until stopped. Touch mode recommended.');
  for(const adapters of Object.values(networkInterfaces()))for(const a of adapters)
   if(!a.internal && a.family==='IPv4')console.log('http://'+a.address+':'+port+'/');
 }else if(thor){
  try{
   const adb=findAdb(root);
   const invoke=argv=>{
    const r=spawnSync(adb,argv,{encoding:'utf8',windowsHide:true,timeout:12000});
    if(r.error?.code==='ENOENT')throw Error('Install Google Platform Tools. Put platform-tools beside Thor.cmd or on PATH.');
    if(r.error || r.status!==0)throw Error(r.stderr||r.error?.message||'ADB failed');
    return r.stdout;
   };
   let stop=null;
   const off=connect(invoke,port,process.env.ANDROID_SERIAL,id=>{
    if(args.includes('--profile'))stop=profile(root,adb,id,current.version);
   });
   process.once('SIGINT',()=>{try{stop?.();off()}finally{server.close()}});
   console.log('USB ready. If prompted, select Chrome on the Thor.');
  }catch(error){console.error(error.message);server.close();process.exitCode=1}
 }else if(args.includes('--open')&&process.platform==='win32'){
  spawnSync('explorer.exe',[url],{windowsHide:true});
 }
});
