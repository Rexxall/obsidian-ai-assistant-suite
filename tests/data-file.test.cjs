// data.json that cannot be read: never written over unseen, and taken back once it is whole again.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const SAVED=JSON.stringify({cliModelsPinned:true,activeConfigId:'c1',apiConfigs:[{id:'c1',name:'Mine',enabled:true,ai:{provider:'openai',model:'m'}}],ignoredFolders:'Archive',rollbackHistory:[{id:'old',filePath:'A.md'}]});
async function start(text,locked=false){
 const module={exports:{}},files=new Map(text===null?[]:[['plug/data.json',text]]);
 vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8'),{window:{setTimeout:fn=>setTimeout(fn,0),clearTimeout,setInterval,clearInterval,crypto:globalThis.crypto},module,console,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,btoa,atob,escape,unescape,URL,require:()=>Object.fromEntries(['Plugin','Notice','PluginSettingTab','Setting','FuzzySuggestModal','Modal','ItemView','TFile'].map(k=>[k,class{}]))});
 const p=new module.exports();p.manifest={id:'ai-assistant-suite',dir:'plug'};
 p.app={secretStorage:{getSecret:()=>null,setSecret(){},listSecrets:()=>[]},vault:{configDir:'cfg',adapter:{
  exists:async f=>files.has(f),
  readBinary:async f=>{if(locked)throw Error('EACCES');return new TextEncoder().encode(files.get(f));},
  writeBinary:async(f,bytes)=>{files.set(f,new TextDecoder().decode(bytes));}}}};
 p.loadData=async()=>{if(!files.has('plug/data.json'))return null;try{return locked?undefined:JSON.parse(files.get('plug/data.json'));}catch{return undefined;}};
 p.saveData=async d=>{files.set('plug/data.json',JSON.stringify(d));};
 await p.loadSettings();
 return {p,files,copies:()=>[...files].filter(([f])=>f.includes('unreadable')).map(([,t])=>t)};
}
test('a settings file that cannot be read is left alone at the start and copied before the first save',async()=>{
 const half=SAVED.slice(0,60),x=await start(half);
 assert.deepEqual([...x.files],[['plug/data.json',half]],'starting writes nothing');
 await x.p.saveSettings();await x.p.saveSettings();
 assert.deepEqual(x.copies(),[half]);
});
test('a settings file that can be neither read nor copied is left alone',async()=>{
 const x=await start(SAVED,true);await x.p.saveSettings();
 assert.deepEqual([...x.files],[['plug/data.json',SAVED]]);
});
test('once the file is whole again its settings come back, with the undo records made meanwhile',async()=>{
 const x=await start(SAVED.slice(0,60));
 x.files.set('plug/data.json',SAVED);
 const undo={id:'new',filePath:'B.md'};x.p.settings.rollbackHistory.unshift(undo);
 await x.p.saveSettings();
 assert.equal(x.p.settings.ignoredFolders,'Archive');assert.equal(x.p.settings.apiConfigs[0].name,'Mine');
 assert.equal(x.p.settings.rollbackHistory.map(s=>s.id).join(),'new,old');
 assert.equal(x.p.settings.rollbackHistory[0],undo,'the write that follows still updates this record');
 assert.equal(JSON.parse(x.files.get('plug/data.json')).rollbackHistory.length,2);assert.deepEqual(x.copies(),[]);
});
test('a new install starts without a copy',async()=>{
 const x=await start(null);await x.p.saveSettings();
 assert.deepEqual([...x.files.keys()],['plug/data.json']);
});
