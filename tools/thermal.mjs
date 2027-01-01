import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs';
import {join} from 'node:path';
const call=promisify(execFile);
export function readThermal(service,battery){
 const severity=service.match(/^\s*Thermal Status:\s*([0-6])\s*$/im);
 const temp=battery.match(/^\s*temperature:\s*(-?\d+)\s*$/im);
 return [severity?+severity[1]:null,temp?+temp[1]/10:null];
}
// Optional desktop logger. Only store numeric fields, never raw device data.
export function profile(root,adb,id,build){
 const dir=join(root,'.review','profiles'),start=Date.now();
 const path=join(dir,'thor-'+build+'-'+start+'.csv');
 mkdirSync(dir,{recursive:true});
 writeFileSync(path,'seconds,thermal_status,battery_C\n',{flag:'wx'});
 console.log('Thermal log for 10 minutes',path);
 const query=async name=>{
  try{return (await call(adb,['-s',id,'shell','dumpsys',name],{timeout:5500,windowsHide:true})).stdout}
  catch{return ''}
 };
 let ended=false,timer;
 async function sample(){
  const at=Date.now()-start;
  const data=readThermal(...await Promise.all([query('thermalservice'),query('battery')]));
  if(ended)return;
  try{appendFileSync(path,[(at/1000).toFixed(1),...data].join(',')+'\n')}
  catch(e){console.warn('Logger stopped',e.message);return}
  if(!at||at<5000)if(data.every(x=>x==null))console.warn('Thermal fields unavailable on this device. Missing entries remain blank.');
  if(at>=599990){console.log('Thermal logging finished');return}
  timer=setTimeout(sample,Math.max(0,30000*(Math.floor(at/30000)+1)-(Date.now()-start)));
 }
 sample();
 return ()=>{ended=true;clearTimeout(timer)};
}
