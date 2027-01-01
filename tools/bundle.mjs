import {readFileSync as read,mkdirSync,writeFileSync} from 'node:fs';
import {dirname,resolve,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export const root=fileURLToPath(new URL('../',import.meta.url));
const path=p=>resolve(root,p);
export function bundle(changes={}){
 const source=p=>Object.hasOwn(changes,p)?changes[p]:read(path(p),'utf8');
 const stack=new Set(),done=new Set(),parts=[];
 function visit(id){
  if(stack.has(id))throw Error('Import cycle at '+id);
  if(done.has(id))return;
  stack.add(id);
  let code=source(id).replace(/^import\s*\{([^}]+)\}\s*from\s*['"](.+)['"];\s*$/gm,(_,keys,spec)=>{
   const child=relative(root,resolve(dirname(path(id)),spec)).split(sep).join('/');
   if(!/^src\/[\w/-]+\.mjs$/.test(child))throw Error('Unsupported import '+child);
   visit(child);
   return 'const {'+keys.replace(/\s+as\s+/g,':')+'}=modules['+JSON.stringify(child)+'];';
  });
  const names=[];
  code=code.replace(/^export (function|const) ([\w$]+)/gm,(_,type,name)=>{
   names.push(name);
   return type+' '+name;
  });
  if(/^\s*(?:export|import)\s/m.test(code))throw Error('Named imports/exports only in '+id);
  parts.push('modules["'+id+'"]=(()=>{\n'+code+'\nreturn {'+names.join(',')+'};})();');
  stack.delete(id);done.add(id);
 }
 visit('src/app.mjs');
 const js='"use strict";const modules=Object.create(null);\n'+parts.join('\n');
 const html=source('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+source('style.css')+'</style>')
  .replace('<script type="module" src="src/app.mjs"></script>',()=>'<script>(()=>{'+js+'})();</script>')
  .replace(/assets\/(?:cover|riviera|night|crowd)\.webp/g,k=>'data:image/webp;base64,'+read(path(k)).toString('base64'));
 const version=createHash('sha256').update(html).digest('hex').slice(0,8);
 return {html:html.replaceAll('BUILD 01','BL '+version.toUpperCase()),version,js,used:[...done]};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const b=bundle();mkdirSync(path('dist'),{recursive:true});
 writeFileSync(path('dist/Breakline-Tour-V4.html'),b.html);console.log('Built '+b.version);
}
