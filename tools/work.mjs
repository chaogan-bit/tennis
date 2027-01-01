import {readdirSync,readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,lstatSync,renameSync} from 'node:fs';
import {tmpdir,homedir} from 'node:os';
import {basename,join,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {root} from './bundle.mjs';
import {gate,files,inspect,digest} from './check.mjs';
import {tasks,polish} from './tickets.mjs';
import {ticketTest} from '../test/tickets.mjs';
const [action,key,model]=process.argv.slice(2);
const read=p=>readFileSync(p,'utf8');
const fail=m=>{throw Error(m)};
const file=k=>join(root,k);
const agentRules=read(file('AGENTS.md'));
function signature(){
 return digest([...files(root),'AGENTS.md','package.json'].map(p=>p+':'+digest(readFileSync(file(p)))).join('|'));
}
const target=Object.hasOwn(tasks,key)?tasks[key]:null;
const base=join(tmpdir(),'Breakline-'+digest(root).slice(0,10));
function names(t){return basename(t.file)}
function folder(t){return join(base,key+'-'+signature().slice(0,9))}
function identity(t){return join(file('.review'),basename(folder(t))+'.json')}
function instructions(t){
 return ['# '+key,'Edit only '+names(t)+'. Maximum '+t.limit+' characters.',t.context,t.brief,
  'The host will run the acceptance tests and show the diff. Do not run commands.'].join('\n\n');
}
function config(t){
 const permissions=[{action:'*',resource:'*',effect:'deny'},
 ...[names(t),'TASK.md','AGENTS.md'].map(resource=>({action:'read',resource,effect:'allow'})),
 {action:'edit',resource:names(t),effect:'allow'},
 {action:'external_directory',resource:'*',effect:'deny'}];
 return JSON.stringify({agents:{builder:{mode:'primary',description:'Single-module developer',permissions}}},null,2);
}
function prepare(t){
 const dir=folder(t);
 if(!existsSync(identity(t)) || !existsSync(dir)){
  if(existsSync(dir))fail('Untracked workspace already exists. Inspect '+dir);
  mkdirSync(dir,{recursive:true});mkdirSync(file('.review'),{recursive:true});
  const fixed={'TASK.md':instructions(t),'AGENTS.md':agentRules,'opencode.json':config(t)};
  for(const [name,v] of Object.entries(fixed))writeFileSync(join(dir,name),v,{flag:'wx'});
  copyFileSync(file(t.file),join(dir,names(t)));
  if(!existsSync(identity(t)))writeFileSync(identity(t),JSON.stringify({fixed,hash:signature()}),{flag:'wx'});
 }
 console.log('Ticket folder:',dir);
 return dir;
}
function candidate(t,strict){
 const dir=folder(t),name=names(t);
 if(!existsSync(identity(t)))fail('No matching snapshot. The project may have changed. Prepare a new ticket.');
 const {hash,fixed}=JSON.parse(read(identity(t)));
 if(signature()!==hash)fail('Stale base');
 for(const entry of readdirSync(dir)){
  const x=join(dir,entry);
  if(!lstatSync(x).isFile()||lstatSync(x).nlink!==1)fail('Only ordinary files allowed');
  if(entry!==name && (!Object.hasOwn(fixed,entry)||read(x)!==fixed[entry]))fail('Out-of-scope edit: '+entry);
 }
 for(const entry of Object.keys(fixed))if(!existsSync(join(dir,entry)))fail('Missing '+entry);
 const src=read(join(dir,name)),original=read(file(t.file));
 if(src.length>t.limit)fail('Over ticket size budget');
 if(strict && src.trim()===original.trim())fail('No changes to review');
 const imports=s=>(s.match(/^import .*$/gm)||[]).join('\n');
 if(imports(src)!==imports(original))fail('Imports changed');
 if(key==='02-tactics'&&src.slice(src.indexOf('export function defend'))!==original.slice(original.indexOf('export function defend')))fail('defend changed');
 if(key==='03-stick'&&src.slice(src.indexOf('export function controls'))!==original.slice(original.indexOf('export function controls')))fail('controls changed');
 inspect(t.file,src);
 return {src,hash,dir,path:join(dir,name)};
}
function cli(){
 if(process.env.OPENCODE_BIN)return process.env.OPENCODE_BIN;
 if(process.platform==='win32'){
  for(const app of ['rune-opencode.stable','ai.opencode.desktop']){
   const depot=join(process.env.APPDATA||homedir(),app,'cli');
   if(existsSync(depot))for(const tag of readdirSync(depot).sort().reverse()){
    const exe=join(depot,tag,'opencode-cli.exe');if(existsSync(exe))return exe;
   }
  }
 }
 return 'opencode';
}
function invoke(argv,cwd){
 const result=spawnSync(cli(),argv,{cwd,stdio:'inherit',windowsHide:true});
 if(result.error)fail(result.error.message);
 if(result.status!==0)fail('OpenCode exited without approval. No project changes applied.');
}
function check(t,accept=false){
 const {src,hash,path}=candidate(t,true);
 const diff=spawnSync('git',['--no-pager','diff','--no-index','--',file(t.file),path],{stdio:'inherit',windowsHide:true});
 if(diff.error)console.log('Compare',file(t.file),'with',path);
 const proposed=gate(root,false,{[t.file]:src});
 ticketTest(key,proposed.js);
 const id=digest(hash+src).slice(0,12);
 if(!accept){console.log('Review the diff. To apply only this version: node tools/work.mjs accept '+key+' '+id);return}
 if(model!==id || signature()!==hash)fail('Approval ID mismatch');
 const backup=file('.review/'+id+'-'+names(t)+'.bak');
 copyFileSync(file(t.file),backup);
 const pending=file('.review/'+id+'.pending');
 writeFileSync(pending,src,{flag:'wx'});renameSync(pending,file(t.file));
 console.log('Applied',t.file,'· backup',backup);
}
function packet(name){
 if(!Object.hasOwn(polish,name))fail('Modules: '+Object.keys(polish).join(', '));
 const f=polish[name],body=read(file(f));
 const out=file('.review/'+name+'-'+digest(body).slice(0,9)+'.md');
 mkdirSync(file('.review'),{recursive:true});
 const dep=body.split('\n').filter(l=>l.startsWith('import ')).map(l=>{
  const spec=l.split("'")[1];
  const code=read(join(dirname(file(f)),spec));
  return spec+'\n'+code.split('\n').filter(l=>l.startsWith('export ')).map(l=>l.startsWith('export function')?l.split('{')[0]:l.slice(0,96)).join('\n');
 }).join('\n');
 writeFileSync(out,['# Owner review · '+f,'Review this module only. Preserve public exports. State the root issue, supply one replacement file, and specify an acceptance test. Respect the 120 Hz simulation and the handheld budget. The owner may change this named file. Do not refactor dependencies.',
 '## Observed problem / desired feel','Add device, build, input sequence and expected result here.',agentRules,'## Imported API',dep,'## Source · '+digest(body),'~~~js',body,'~~~'].join('\n\n'));
 const replacement=out.replace(/\.md$/,'.mjs');
 if(!existsSync(replacement))copyFileSync(file(f),replacement);
 console.log('Send',out,'for review. Save returned module at',replacement);
}
function ownerPatch(name,token){
 if(!Object.hasOwn(polish,name))fail('Unknown module');
 const target=polish[name],before=read(file(target)),hash=signature();
 const input=file('.review/'+name+'-'+digest(before).slice(0,9)+'.mjs');
 if(!existsSync(input))fail('Create a fresh pack for this version.');
 const src=read(input);if(src===before)fail('Save the reviewed replacement in '+input+' first.');
 spawnSync('git',['--no-pager','diff','--no-index','--',file(target),input],{stdio:'inherit',windowsHide:true});
 const result=gate(root,false,{[target]:src});
 const id=digest(hash+target+src).slice(0,12);
 if(!token){console.log('Inspect the diff. Apply with node tools/work.mjs polish '+name+' '+id);return}
 if(id!==token||signature()!==hash)fail('Approval ID mismatch');
 copyFileSync(file(target),file('.review/'+id+'-'+basename(target)+'.bak'));
 const pending=file('.review/'+id+'.pending');
 writeFileSync(pending,src,{flag:'wx'});renameSync(pending,file(target));
 console.log('Owner patch applied',result.version);
}
function main(){
 if(action==='list'||!action){for(const [k,t] of Object.entries(tasks))console.log(k,t.file);console.log('pack:',Object.keys(polish).join(' '));return}
 if(action==='models')return invoke(['models'],root);
 if(action==='pack')return packet(key);
 if(action==='polish')return ownerPatch(key,model);
 if(!target)fail('Unknown task. Use list.');
 if(action==='prepare')return prepare(target);
 if(action==='run'){
  const id=model||process.env.BL_MODEL;
  if(!id || !/^[a-z0-9._-]+\/[a-z0-9._:/#-]*deepseek[a-z0-9._:/#-]*$/i.test(id))fail('Supply a configured provider/deepseek-model ID. Use models.');
  const dir=prepare(target);candidate(target,false);
  invoke(['run','--standalone','--agent','builder','--model',id,'Read TASK.md. Implement just that ticket in '+names(target)+'. No shell.'],dir);
  return check(target);
 }
 if(action==='verify'||action==='accept')return check(target,action==='accept');
 fail('Use list, models, prepare, run, verify, accept or pack.');
}
try{main()}catch(e){console.error('STOP · '+e.message);process.exitCode=1}
