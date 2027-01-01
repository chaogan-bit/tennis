import {existsSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
export function findAdb(root){
 const exe=process.platform==='win32'?'adb.exe':'adb';
 const dirs=[root,process.env.ANDROID_HOME,process.env.ANDROID_SDK_ROOT,
  join(homedir(),'AppData','Local','Android','Sdk'),join(homedir(),'Library','Android','sdk'),homedir()];
 return dirs.filter(Boolean).map(p=>join(p,'platform-tools',exe)).find(p=>existsSync(p))||exe;
}
export function connect(run,port,target,onReady){
 const rows=run(['devices']).trim().split(/\r?\n/).filter(l=>/^\S+\s+(?:device|offline|unauthorized)\b/.test(l));
 const active=rows.filter(l=>/\sdevice\b/.test(l)).map(l=>l.split(/\s/)[0]);
 if(target?!active.includes(target):active.length!==1||rows.length!==1)
  throw Error('Connect just the Thor with a USB data cable, enable USB debugging and accept the computer prompt. For multiple devices set ANDROID_SERIAL.');
 const prefix=['-s',target||active[0]],tcp='tcp:'+port;
 const send=(...args)=>run([...prefix,...args]);
 const existing=send('reverse','--list').split(/\r?\n/).map(s=>s.trim().split(/\s+/)).find(a=>a[1]===tcp);
 if(existing && existing[2]!==tcp)throw Error('Device port occupied. Choose another BL_PORT.');
 if(!existing)send('reverse','--no-rebind',tcp,tcp);
 const off=()=>{if(!existing)send('reverse','--remove',tcp)};
 try{
  const r=send('shell','am','start','-a','android.intent.action.VIEW','-d','http://127.0.0.1:'+port+'/');
  if(/Error:|Exception/.test(r))throw Error(r);
 }catch(e){off();throw e}
 try{onReady?.(prefix[1])}catch(e){off();throw e}
 return off;
}
