// Edited built-in prompts keep the default they came from, so a new default never silently replaces them.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(language,stored={}){
 const module={exports:{}};
 const obsidian=Object.fromEntries(['Plugin','Notice','PluginSettingTab','Setting','FuzzySuggestModal','Modal','ItemView','TFile'].map(k=>[k,class{}]));
 obsidian.getLanguage=()=>language;
 vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8'),{window:{setTimeout,clearTimeout,setInterval,clearInterval,crypto:globalThis.crypto},module,console,TextEncoder,TextDecoder,btoa,atob,escape,unescape,require:()=>obsidian});
 const Plugin=module.exports,p=new Plugin();const box={saved:null,saves:0};
 p.loadData=async()=>JSON.parse(JSON.stringify(stored));p.saveData=async d=>{box.saved=JSON.parse(JSON.stringify(d));box.saves++;};
 return {p,P:Plugin.prompts,box};
}
const plain=v=>JSON.parse(JSON.stringify(v));
// An "old default": the current one with its first line reworded, as a release would ship it.
const older=text=>{const lines=text.split('\n');lines[0]='OLD FIRST LINE';return lines.join('\n');};
const baseFor=(P,text,lang='zh')=>({hash:P.promptHash(text),lang,text});

test('every default prompt that ships is recorded, so saved copies of it count as unedited',()=>{
 const {P}=load('zh');
 for(const key of P.keys)for(const text of P.defaults[key])assert.ok(P.shipped[key].includes(P.promptHash(text)),`${key}: run npm run build && node tools/record-prompt-defaults.mjs`);
});

test('never edited: the current default is used, and an old saved copy of a default is dropped',async()=>{
 const {p,P,box}=load('zh',{taggerPrompt:load('zh').P.defaults.taggerPrompt[0]});
 await p.loadSettings();
 assert.equal(p.promptState('moverPrompt').status,'default');
 assert.equal(p.promptSetting('moverPrompt'),P.defaults.moverPrompt[0]);
 const states=p.checkPrompts();
 assert.equal(states.taggerPrompt.status,'default');
 await new Promise(r=>setImmediate(r));
 assert.equal(box.saved.taggerPrompt,undefined,'the saved default copy is removed');
});

test('a saved copy of a past default also follows the new default',async()=>{
 const {p,P}=load('zh');await p.loadSettings();
 const past='past default text {{content}}';P.shipped.metaPrompt=[...P.shipped.metaPrompt,P.promptHash(past)];
 p.settings.metaPrompt=past;
 assert.equal(p.promptState('metaPrompt').status,'default');
 assert.equal(p.settings.metaPrompt,undefined);
});

test('edited, default unchanged: the edit is kept with its base and nothing is flagged',async()=>{
 const {p,P,box}=load('en');await p.loadSettings();
 await p.savePrompt('moverPrompt','My mover {{content}}');
 const s=p.promptState('moverPrompt');
 assert.equal(s.status,'custom');assert.equal(s.text,'My mover {{content}}');
 assert.deepEqual(plain(box.saved.promptBases.moverPrompt),baseFor(P,P.defaults.moverPrompt[1],'en'));
 assert.equal(p.getMoverPrompt([],'X'),'My mover X');
 // A later edit keeps the same base.
 await p.savePrompt('moverPrompt','My mover v2 {{content}}');
 assert.equal(box.saved.promptBases.moverPrompt.hash,P.promptHash(P.defaults.moverPrompt[1]));
});

test('both changed: the edit stays in use, marked updated, until the user chooses',async()=>{
 const {P}=load('zh');const current=P.defaults.structurizerPrompt[0],old=older(current);
 const lines=old.split('\n');lines[lines.length-1]+='\nMY EXTRA LINE';const mine=lines.join('\n');
 const {p,box}=load('zh',{structurizerPrompt:mine,promptBases:{structurizerPrompt:baseFor(P,old)}});
 await p.loadSettings();
 const s=p.promptState('structurizerPrompt');
 assert.equal(s.status,'updated');assert.equal(s.text,mine);assert.equal(s.current,current);assert.equal(s.base,old);
 assert.ok(p.getStructurizerPrompt('BODY').startsWith('OLD FIRST LINE'),'the user text is what is sent');
 p.checkPrompts();assert.equal(p.settings.structurizerPrompt,mine,'opening settings changes nothing');
 // Edit merged: both changes, no conflict.
 const merged=p.mergedPromptDraft('structurizerPrompt');
 assert.equal(merged.conflicts,0);assert.ok(merged.text.startsWith(current.split('\n')[0]));assert.ok(merged.text.endsWith('MY EXTRA LINE'));
 await p.savePrompt('structurizerPrompt',merged.text,true);
 assert.equal(p.promptState('structurizerPrompt').status,'custom');
 assert.equal(box.saved.promptBases.structurizerPrompt.hash,P.promptHash(current));
});

test('keep mine moves the base to the new default; use new default drops the edit',async()=>{
 const {P}=load('zh');const old=older(P.defaults.taggerPrompt[0]);
 const {p,box}=load('zh',{taggerPrompt:'mine {{content}}',promptBases:{taggerPrompt:baseFor(P,old)}});
 await p.loadSettings();
 assert.equal(p.promptState('taggerPrompt').status,'updated');
 await p.keepMyPrompt('taggerPrompt');
 assert.equal(p.promptState('taggerPrompt').status,'custom');assert.equal(p.settings.taggerPrompt,'mine {{content}}');
 await p.resetPrompt('taggerPrompt');
 assert.equal(p.promptState('taggerPrompt').status,'default');
 assert.equal(box.saved.taggerPrompt,undefined);assert.equal(box.saved.promptBases.taggerPrompt,undefined);
});

test('a plain edit of an updated prompt keeps the update mark',async()=>{
 const {P}=load('zh');const old=older(P.defaults.metaPrompt[0]);
 const {p}=load('zh',{metaPrompt:'mine',promptBases:{metaPrompt:baseFor(P,old)}});
 await p.loadSettings();await p.savePrompt('metaPrompt','mine, edited');
 assert.equal(p.promptState('metaPrompt').status,'updated');
});

test('legacy edits without a base compare with the current default and claim no update',async()=>{
 const {p,P}=load('en',{taggerPrompt:'我的提示词 {{content}}'});await p.loadSettings();
 const s=p.promptState('taggerPrompt');
 assert.equal(s.status,'unknown');assert.equal(s.current,P.defaults.taggerPrompt[1]);assert.equal(s.base,undefined);
 assert.equal(p.getTaggerPrompt([],'X'),'我的提示词 X');
 assert.equal(p.mergedPromptDraft('taggerPrompt').text,'我的提示词 {{content}}');
 await p.keepMyPrompt('taggerPrompt');
 assert.equal(p.promptState('taggerPrompt').status,'custom');
});

test('saving the default text itself, or resetting, leaves nothing stored',async()=>{
 const {p,P,box}=load('zh',{moverPrompt:'custom'});await p.loadSettings();
 await p.savePrompt('moverPrompt',P.defaults.moverPrompt[0]);
 assert.equal(box.saved.moverPrompt,undefined);assert.equal(p.promptState('moverPrompt').status,'default');
 await p.savePrompt('moverPrompt','custom again');await p.resetPrompt('moverPrompt');
 assert.equal(box.saved.moverPrompt,undefined);
});

test('a broken base reads as unknown, not as an update',async()=>{
 const {p}=load('zh',{moverPrompt:'custom',promptBases:{moverPrompt:{hash:3}}});await p.loadSettings();
 assert.equal(p.promptState('moverPrompt').status,'unknown');
});

test('line diff and three-way merge',()=>{
 const {P}=load('zh');
 assert.deepEqual(plain(P.diffLines('a\nb\nc','a\nB\nc')),[{type:'same',text:'a'},{type:'del',text:'b'},{type:'add',text:'B'},{type:'same',text:'c'}]);
 const base='1\n2\n3\n4\n5\n6';
 assert.deepEqual(plain(P.mergePrompts(base,'1x\n2\n3\n4\n5\n6','1\n2\n3\n4\n5\n6y',{mine:'m',theirs:'t'})),{text:'1x\n2\n3\n4\n5\n6y',conflicts:0});
 const c=P.mergePrompts(base,'1\n2\nmine\n4\n5\n6','1\n2\ntheirs\n4\n5\n6',{mine:'yours',theirs:'new default'});
 assert.equal(c.conflicts,1);assert.equal(c.text,'1\n2\n<<<<<<< yours\nmine\n=======\ntheirs\n>>>>>>> new default\n4\n5\n6');
 assert.ok(P.hasConflictMarks(c.text));assert.ok(!P.hasConflictMarks(base));
 assert.equal(P.mergePrompts(base,'1\n2\nsame\n4\n5\n6','1\n2\nsame\n4\n5\n6',{mine:'m',theirs:'t'}).conflicts,0);
});
