const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Shapes copied from real 1.3.x data files with every value replaced; no real content or keys.
// A stand-in for Obsidian's secret storage; `taken` holds keys other plugins saved before.
function secrets(taken={}){const m=new Map(Object.entries(taken));return {map:m,getSecret:id=>m.get(id)??null,setSecret:(id,v)=>{if(!/^[a-z0-9-]+$/.test(id))throw new Error('bad id '+id);m.set(id,v);},listSecrets:()=>[...m.keys()]};}
// '__ENC__:…' is the 1.7.1 format of the fake key 'test-key-123'.
const ENCRYPTED='__ENC__:ai-assistant-suite:AAAAAAAAAAAAAAAABBevcsolL3bPJ8lFSzNVpBBEvbWksbIuna9K9Q==';
function load(stored,storage=secrets()){
 const module={exports:{}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8'),{window:{setTimeout,clearTimeout,setInterval,clearInterval,crypto:globalThis.crypto},module,console,TextEncoder,TextDecoder,btoa,atob,escape,unescape,URL,require:()=>Object.fromEntries(['Plugin','Notice','PluginSettingTab','Setting','FuzzySuggestModal','Modal','ItemView','TFile'].map(k=>[k,class{}]))});
 const p=new module.exports();p.app={secretStorage:storage};let saved=null;
 p.loadData=async()=>JSON.parse(JSON.stringify(stored));p.saveData=async d=>{saved=JSON.parse(JSON.stringify(d));};
 return {p,storage,get saved(){return saved;}};
}
const plain=v=>JSON.parse(JSON.stringify(v));
const history=[{action:'标签',fileId:'id-1',fileName:'Note A',filePath:'Folder/Note A.md',timestamp:1}];
test('a 1.3 flat file becomes one configuration and keeps its key, model and history',async()=>{
 const f=load({apiProvider:'gemini',apiKey:'test-key-123',apiUrl:'https://example.test/v1',modelName:'model-a',auxiliaryModelName:'model-b',processingHistory:history,totalProcessedCount:7,oneClickProcessActions:{furigana:true,meta:false}});
 await f.p.loadSettings();
 const configs=f.p.settings.apiConfigs;assert.equal(configs.length,1);
 assert.deepEqual(plain(configs[0].ai),{provider:'gemini',model:'model-a',baseUrl:'https://example.test/v1'});assert.equal(configs[0].auxiliaryModelName,'model-b');
 assert.equal(f.storage.map.get('gemini-api-key'),'test-key-123');assert.ok(f.p.hasStoredApiKey(configs[0]));
 for(const k of ['apiProvider','apiUrl','modelName','apiKeySecret'])assert.equal(f.saved.apiConfigs[0][k],undefined);
 assert.ok(!JSON.stringify(f.saved).includes('test-key-123'),'no key in data.json');assert.equal(f.saved.apiConfigs[0].apiKey,undefined);
 assert.equal(f.p.settings.activeConfigId,configs[0].id);
 for(const k of ['apiProvider','apiKey','apiUrl','modelName','auxiliaryModelName'])assert.equal(f.saved[k],undefined);
 assert.equal(f.saved.processingHistory.length,1);assert.equal(f.saved.totalProcessedCount,7);assert.equal(f.saved.oneClickProcessActions.furigana,true);
});
test('a 1.3.6 multi-configuration file keeps every configuration, the active one and the counters',async()=>{
 const configs=[{id:'default',name:'A',apiProvider:'gemini',apiKey:'k-a',apiUrl:'u',modelName:'m',auxiliaryModelName:'m2',enabled:true},{id:'config_2',name:'B',apiProvider:'openai',apiKey:'k-b',apiUrl:'u',modelName:'m',auxiliaryModelName:'m2',enabled:true}];
 const f=load({activeConfigId:'config_2',apiConfigs:configs,processingHistory:history,dailyProcessedCounts:{'2026-01-01':3},actionUsageCounts:{标签:2},ignoredFolders:'Archive',taggerPrompt:'custom prompt'});
 await f.p.loadSettings();
 assert.deepEqual(f.p.settings.apiConfigs.map(c=>c.id),['default','config_2']);assert.equal(f.p.settings.activeConfigId,'config_2');
 const b=f.p.settings.apiConfigs[1];assert.equal(b.ai.provider,'custom');assert.equal(b.ai.secretName,'ai-assistant-suite-config-2-api-key');assert.equal(f.storage.map.get('ai-assistant-suite-config-2-api-key'),'k-b');
 assert.ok(!/"k-[ab]"/.test(JSON.stringify(f.saved)));
 assert.equal(f.p.settings.ignoredFolders,'Archive');assert.equal(f.p.settings.taggerPrompt,'custom prompt');
 assert.equal(f.p.settings.dailyProcessedCounts['2026-01-01'],3);assert.equal(f.p.settings.actionUsageCounts.标签,2);
 assert.equal(f.p.settings.apiConfigs[1].allowFallback,undefined);
});
test('a fresh install starts with a DeepSeek configuration and no key',async()=>{
 const f=load({});await f.p.loadSettings();
 assert.equal(f.p.settings.apiConfigs.length,1);assert.deepEqual(plain(f.p.settings.apiConfigs[0].ai),{provider:'deepseek',model:'deepseek-flash'});assert.equal(f.p.settings.ignoredFolders,'');
});
test('a fresh install uses a key another plugin already saved, cheap model first',async()=>{
 const f=load({},secrets({'openai-api-key':'o','anthropic-api-key':'a'}));await f.p.loadSettings();
 assert.deepEqual(plain(f.p.settings.apiConfigs[0].ai),{provider:'anthropic',model:'claude-haiku-5-5'});
 const g=load({},secrets({'openai-api-key':'o'}));await g.p.loadSettings();
 assert.deepEqual(plain(g.p.settings.apiConfigs[0].ai),{provider:'openai',model:'gpt-6-luna'});
});
test('1.8 configurations become slots: official addresses dropped, proxies and local ports kept, old key names kept',async()=>{
 const storage=secrets({'ai-assistant-suite-config-3-api-key':'p'});
 const configs=[
  {id:'a',name:'',apiProvider:'deepseek',apiUrl:'',modelName:'deepseek-flash',apiKeySecret:'deepseek-api-key',deepseekThinking:true,enabled:true},
  {id:'b',name:'SF',apiProvider:'siliconflow',apiUrl:'https://api.siliconflow.cn/v1/chat/completions',modelName:'x/y',enabled:true},
  {id:'config_3',name:'P',apiProvider:'openai',apiUrl:'https://proxy.test/v1/chat/completions',modelName:'m',apiKeySecret:'ai-assistant-suite-config-3-api-key',enabled:true},
  {id:'l',name:'L',apiProvider:'local',apiUrl:'',modelName:'qwen3:8b',enabled:true},
  {id:'s',name:'S',apiProvider:'local',apiUrl:'http://localhost:1234/v1/chat/completions',modelName:'local-model',enabled:true},
  {id:'q',name:'Q',apiProvider:'qwen',apiUrl:'',modelName:'',enabled:true},
 ];
 const f=load({activeConfigId:'b',apiConfigs:configs},storage);await f.p.loadSettings();
 const ai=f.p.settings.apiConfigs.map(c=>c.ai);
 assert.deepEqual(plain(ai[0]),{provider:'deepseek',model:'deepseek-flash'});assert.equal(f.p.settings.apiConfigs[0].deepseekThinking,true);
 assert.deepEqual(plain(ai[1]),{provider:'siliconflow',model:'x/y'});
 assert.deepEqual(plain(ai[2]),{provider:'custom',model:'m',secretName:'ai-assistant-suite-config-3-api-key',baseUrl:'https://proxy.test/v1'});
 assert.deepEqual(plain(ai[3]),{provider:'ollama',model:'qwen3:8b'});
 assert.deepEqual(plain(ai[4]),{provider:'lmstudio',model:'local-model'});
 assert.deepEqual(plain(ai[5]),{provider:'qwen',model:'qwen-plus'});
 assert.equal(f.p.settings.activeConfigId,'b');assert.ok(f.saved,'reshaped settings are saved once');
 const again=load(f.saved,storage);await again.p.loadSettings();assert.equal(again.saved,null);
});
test('1.7 encrypted keys move to shared names, without overwriting another plugin\'s key',async()=>{
 const storage=secrets({'deepseek-api-key':'someone-elses-key'});
 const configs=[{id:'default',name:'G',apiProvider:'gemini',apiKey:ENCRYPTED,enabled:true},{id:'config_1',name:'D',apiProvider:'deepseek',apiKey:ENCRYPTED,enabled:true},{id:'config_2',name:'Q',apiProvider:'qwen',apiKey:'[REDACTED]',enabled:true}];
 const f=load({activeConfigId:'default',apiConfigs:configs},storage);
 await f.p.loadSettings();
 const [g,d,q]=f.p.settings.apiConfigs;
 assert.equal(g.ai.secretName,undefined);assert.equal(storage.map.get('gemini-api-key'),'test-key-123');
 assert.equal(d.ai.secretName,'ai-assistant-suite-deepseek-api-key');assert.equal(storage.map.get('ai-assistant-suite-deepseek-api-key'),'test-key-123');assert.equal(storage.map.get('deepseek-api-key'),'someone-elses-key');
 assert.equal(q.ai.secretName,undefined);assert.ok(f.p.isConfigUsable(g));assert.ok(!f.p.isConfigUsable(q));
 assert.ok(!JSON.stringify(f.saved).includes('apiKey"'),'no apiKey field left');assert.ok(!JSON.stringify(f.saved).includes('__ENC__'));
});
test('an already shared key with the same value is reused, and a second load changes nothing',async()=>{
 const storage=secrets({'gemini-api-key':'test-key-123'});
 const f=load({apiConfigs:[{id:'default',name:'G',apiProvider:'gemini',apiKey:ENCRYPTED,enabled:true}]},storage);
 await f.p.loadSettings();assert.equal(f.p.settings.apiConfigs[0].ai.secretName,undefined);assert.ok(f.p.hasStoredApiKey(f.p.settings.apiConfigs[0]));assert.equal(storage.map.size,1);
 const again=load(f.saved,storage);await again.p.loadSettings();assert.equal(again.saved,null);
});
test('a key that cannot be read stays in the settings instead of being dropped',async()=>{
 const f=load({apiConfigs:[{id:'default',name:'G',apiProvider:'gemini',apiKey:'__ENC__:ai-assistant-suite:broken',enabled:true}]});
 const errors=console.error;console.error=()=>{};
 try{await f.p.loadSettings();}finally{console.error=errors;}
 assert.equal(f.p.settings.apiConfigs[0].apiKey,'__ENC__:ai-assistant-suite:broken');assert.equal(f.storage.map.size,0);
});
test('importing an old backup keeps this vault’s own records and adds only the ones it lacks',async()=>{
 const mine=[{action:'标签',fileId:'id-2',fileName:'Note B',filePath:'B.md',timestamp:2}];
 const f=load({processingHistory:mine});await f.p.loadSettings();
 const merged=f.p.mergeImportedSettings({processingHistory:[...history,mine[0]],mergeDrafts:[]});
 assert.deepEqual(plain(merged.processingHistory).map(h=>h.fileId),['id-2','id-1']);
 assert.deepEqual(plain(merged.mergeDrafts),[]);
});

// Up to 1.11 an empty model on a CLI on this computer was sent as the plugin's cheap pick; now empty means the CLI picks.
test('saved settings keep calling the same CLI model: an empty Claude Code model is written out once as haiku',async()=>{
 const f=load({activeConfigId:'a',apiConfigs:[{id:'a',name:'',ai:{provider:'claude-code',model:''},enabled:true},{id:'b',name:'',ai:{provider:'deepseek',model:''},enabled:true}]});
 await f.p.loadSettings();
 assert.equal(f.p.settings.apiConfigs[0].ai.model,'haiku');assert.equal(f.p.settings.apiConfigs[1].ai.model,'','HTTP services are left alone');
 assert.equal(f.saved.cliModelsPinned,true);assert.equal(f.saved.apiConfigs[0].ai.model,'haiku');
 const again=load(f.saved);await again.p.loadSettings();assert.equal(again.saved,null,'done once');
});
test('after that, and on a fresh install, an empty CLI model stays empty and goes out with no model',async()=>{
 const f=load({cliModelsPinned:true,activeConfigId:'a',apiConfigs:[{id:'a',name:'',ai:{provider:'claude-code',model:''},enabled:true}]});
 await f.p.loadSettings();assert.equal(f.p.settings.apiConfigs[0].ai.model,'');
 let sent=null;f.p.aiClient=()=>({complete:async(slot,opts)=>{sent={slot,opts};return {text:'ok'};}});
 assert.equal(await f.p._callSingleConfig('hi',null,false,f.p.settings.apiConfigs[0]),'ok');
 assert.equal(sent.slot.model,'');assert.equal(sent.opts.cleanupConversation,true);
 const fresh=load({});await fresh.p.loadSettings();assert.equal(fresh.p.settings.cliModelsPinned,true);
});

// Codex review of 1.12.0, item 4: importing a backup reordered undo records and doubled one whose fields were in another order.
test('importing a backup keeps undo records newest first and adds a record only once, whatever the order of its fields',async()=>{
 const A={id:'rollback-a',timestamp:1,filePath:'A.md',originalContent:'a',appliedContent:'a2'};
 const B={id:'rollback-b',timestamp:2,filePath:'B.md',originalContent:'b',appliedContent:'b2'};
 const f=load({rollbackHistory:[A]});await f.p.loadSettings();
 const merged=f.p.mergeImportedSettings({rollbackHistory:[B,A]});
 assert.deepEqual(plain(merged.rollbackHistory).map(r=>r.id),['rollback-b','rollback-a'],'the later edit is undone first');
 const g=load({rollbackHistory:[B]});await g.p.loadSettings();
 const reordered={appliedContent:'b2',originalContent:'b',filePath:'B.md',timestamp:2,id:'rollback-b'};
 assert.deepEqual(plain(g.p.mergeImportedSettings({rollbackHistory:[reordered]}).rollbackHistory).map(r=>r.id),['rollback-b']);
});

test('importing a backup appends missing redo steps in stack order after local steps',async()=>{
 const A={id:'a',timestamp:1,filePath:'note.md',originalContent:'0',appliedContent:'1'};
 const B={id:'b',timestamp:2,filePath:'note.md',originalContent:'1',appliedContent:'2'};
 const C={id:'c',timestamp:3,filePath:'note.md',originalContent:'2',appliedContent:'3'};
 const f=load({rollbackRedoHistory:[A]});await f.p.loadSettings();
 const merged=f.p.mergeImportedSettings({rollbackRedoHistory:[A,B,C]});
 assert.deepEqual(plain(merged.rollbackRedoHistory),[A,B,C]);
});

// Codex review of 1.12.0, item 5: after resetting settings, a chosen "CLI's default" became haiku on the next load;
// an imported 1.11 backup used the CLI's default until a reload, then haiku.
test('an empty CLI model chosen after a reset stays empty, and an imported 1.11 backup keeps its cheap pick right away',async()=>{
 const f=load({activeConfigId:'b',apiConfigs:[{id:'b',name:'',ai:{provider:'deepseek',model:''},enabled:true}],cliModelsPinned:true});await f.p.loadSettings();
 await f.p.resetSettings();
 f.p.settings.apiConfigs=[{id:'a',name:'',ai:{provider:'claude-code',model:''},enabled:true}];f.p.settings.activeConfigId='a';
 await f.p.saveSettings();
 const again=load(f.saved);await again.p.loadSettings();assert.equal(again.p.settings.apiConfigs[0].ai.model,'');
 const merged=again.p.mergeImportedSettings({apiConfigs:[{id:'x',name:'',ai:{provider:'claude-code',model:''},enabled:true}]});
 assert.equal(merged.apiConfigs[0].ai.model,'haiku');assert.equal(merged.cliModelsPinned,true);
});

// Codex review of 1.12.0, section 3.
test('a settings file with no connections keeps this device\'s connections; an empty Ollama model is never sent',async()=>{
 const f=load({activeConfigId:'o',apiConfigs:[{id:'o',name:'',ai:{provider:'ollama',model:'llama'},enabled:true}],cliModelsPinned:true});await f.p.loadSettings();
 const merged=f.p.mergeImportedSettings({ignoredFolders:'Archive'});
 assert.equal(merged.apiConfigs[0].ai.provider,'ollama');assert.equal(merged.activeConfigId,'o');
 const g=load({activeConfigId:'o',apiConfigs:[{id:'o',name:'',ai:{provider:'ollama',model:''},enabled:true}],cliModelsPinned:true});await g.p.loadSettings();
 let sent=false;g.p.aiClient=()=>({complete:async()=>{sent=true;return {text:'ok'};}});
 await assert.rejects(g.p._callSingleConfig('hi',null,false,g.p.settings.apiConfigs[0]),/No model|还没有选模型/);
 assert.equal(sent,false);
});

// ChatGPT review of the 1.12.1 patch: a file with no connections still changed an empty CLI model on this device,
// and importing one new record pushed this vault's own records out.
test('a settings file with no connections leaves an empty CLI model alone, and importing never drops this vault\'s own records',async()=>{
 const f=load({activeConfigId:'c',apiConfigs:[{id:'c',name:'',ai:{provider:'claude-code',model:''},enabled:true}],cliModelsPinned:true});await f.p.loadSettings();
 const merged=f.p.mergeImportedSettings({ignoredFolders:'Archive'});
 assert.equal(merged.apiConfigs[0].ai.model,'');assert.equal(f.p.settings.apiConfigs[0].ai.model,'');
 const drafts=Array.from({length:10},(_,i)=>({id:'d'+i,timestamp:100-i}));
 const g=load({mergeDrafts:drafts});await g.p.loadSettings();
 const m=g.p.mergeImportedSettings({mergeDrafts:[{id:'new',timestamp:101}]});
 assert.deepEqual(plain(m.mergeDrafts).map(d=>d.id).filter(id=>id!=='new'),drafts.map(d=>d.id),'every own draft stays');
});
