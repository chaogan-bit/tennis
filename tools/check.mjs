import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {Script,runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {bundle,root} from './bundle.mjs';
import {suite} from '../test/suite.mjs';
export const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
export function files(base){
 return ['index.html','style.css',...['src','assets','tools','test'].flatMap(dir=>
  readdirSync(join(base,dir),{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>
   join(e.parentPath,e.name).slice(base.length).replace(/^[/\\]+/,'').replaceAll('\\','/')))].sort();
}
export function inspect(path,source){
 if(source.length>19000)throw Error('Split module before it exceeds 19k characters: '+path);
 if(/<\/script|\beval\s*\(|\bFunction\s*\(|\bimport\s*\(|\b(fetch|XMLHttpRequest|WebSocket|sendBeacon)\b/.test(source))
  throw Error('No code loading or networking: '+path);
 if(path.startsWith('src/core/') && /\b(document|window|navigator|performance|Date|process|globalThis|setTimeout|setInterval|requestAnimationFrame)\b|Math\.random/.test(source))
  throw Error('Simulation must be deterministic: '+path);
 for(const [,spec] of source.matchAll(/^import.+from\s*['"]([^'"]+)['"]/gm)){
  if(!spec.startsWith('.'))throw Error('No dependencies: '+spec);
  if(path.startsWith('src/core/') && !/^\.\/[a-z]+\.mjs$/.test(spec))throw Error('Dependency inversion: '+path);
 }
}
export function gate(base=root,quiet=false,changes={}){
 const all=files(base);
 const out=bundle(changes);
 for(const path of all.filter(p=>p.startsWith('src/'))){
  inspect(path,changes[path]??readFileSync(join(base,path),'utf8'));
  if(!out.used.includes(path))throw Error('Unused module '+path);
 }
 assert(out.html.includes('data:image/webp;base64,')&&!out.html.includes('src="src/'));
 assert(Buffer.byteLength(out.html)<2400000,'Single-file size budget exceeded');
 new Script(out.js);
 // Exercise the actual inlined module graph, including names emitted by the bundler.
 const pure=out.js.slice(0,out.js.indexOf('modules["src/app.mjs"]='))+'\nmodules';
 const run=()=>suite(runInNewContext(pure,Object.create(null),{timeout:1200,contextCodeGeneration:{strings:false,wasm:false}}));
 const stats=run();assert.deepEqual(stats,run(),'deterministic replay mismatch');
 // Ensure the device adapter can be reset when changing screens, even before
 // the first controller event. Browser checks exercise the real DOM separately.
 const stub={style:{},classList:{remove(){}}};
 const scope={document:{querySelector:()=>stub,querySelectorAll:()=>[]},addEventListener:()=>{},navigator:{}};
 const pad=runInNewContext(pure,scope,{timeout:1200,contextCodeGeneration:{strings:false,wasm:false}})['src/io/controls.mjs'].controls(()=>false);
 pad.clear();pad.poll();assert.equal(pad.take().press,-1);
 if(!quiet)console.log('PASS · '+out.version+' · '+out.used.length+' modules · '+Buffer.byteLength(out.html)+' bytes\nClub, Pro, Tour [score, longest rally, hits, ticks]',stats);
 return out;
}
if(process.argv[1]===fileURLToPath(import.meta.url))gate();
