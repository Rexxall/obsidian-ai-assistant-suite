// What the review shows must be what gets written, and a run must send only what the user chose.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El {
 constructor(tag='div',o={}){this.tag=tag;this.options=o;this.children=[];this.style={};}
 createEl(t,o={}){const e=new El(t,o);this.children.push(e);return e;} createDiv(o){return this.createEl('div',o);} createSpan(o){return this.createEl('span',o);}
 empty(){this.children=[];} appendText(t){this.children.push(new El('#text',{text:t}));} addClass(){} toggleClass(){} setText(t){this.options.text=t;} setAttr(){} setAttribute(){} addEventListener(){}
 all(){return [this,...this.children.flatMap(e=>e.all())];}
 get texts(){return this.all().map(e=>e.options.text).filter(Boolean);}
 button(text){return this.all().find(e=>e.tag==='button'&&e.options.text===text);}
}
const parseYaml=s=>Object.fromEntries(s.split('\n').filter(l=>l.includes(':')).map(l=>[l.slice(0,l.indexOf(':')).trim(),l.slice(l.indexOf(':')+1).trim()]));
const stringifyYaml=o=>Object.entries(o).map(([k,v])=>`${k}: ${v}`).join('\n')+'\n';
/** The built plugin with an in-memory vault, a scripted model and Obsidian's own shape of the metadata cache. */
function fixture(text='',{path='A.md',lang='zh'}={}){
 const module={exports:{}},notices=[],rendered=[],sent=[],answers=[];
 const stubs=Object.fromEntries(['Plugin','PluginSettingTab','Setting','FuzzySuggestModal','Modal','ItemView','TFile','Menu'].map(k=>[k,class{}]));
 Object.assign(stubs,{parseYaml,stringifyYaml,setIcon(){},getLanguage:()=>lang,Notice:class{constructor(t){notices.push(t);}setMessage(){}hide(){}},
  // Like Obsidian's renderer: a properties block at the very start is not shown.
  MarkdownRenderer:{render:async(_,s,el)=>{const seen=s.replace(/^---\n[\s\S]*?\n---(?:\n|$)/,'');rendered.push(seen);el.setText(seen);}}});
 vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8')+'\nmodule.exports={View:AssistantView,Preview:AssistantNotePreview,Plugin:module.exports};',
  {module,console:{...console,error(){}},TextEncoder,TextDecoder,AbortController,window:{setTimeout,clearTimeout,crypto:globalThis.crypto},require:()=>stubs});
 const file=(p,t)=>Object.defineProperties(new stubs.TFile(),Object.getOwnPropertyDescriptors({path:p,text:t,stat:{ctime:1,size:t.length},get name(){return this.path.split('/').at(-1);},get basename(){return this.name.replace(/\.[^.]+$/,'');},get extension(){return this.name.split('.').at(-1);},get parent(){return {path:this.path.includes('/')?this.path.slice(0,this.path.lastIndexOf('/')):'/'};}}));
 const a=file(path,text),files=[a],folders=['MyFolder'];
 const p=new module.exports.Plugin();
 p.settings={apiConfigs:[{enabled:true}],rollbackHistory:[],rollbackRedoHistory:[],customActions:[],oneClickProcessActions:{structurizer:true,tagger:true,mover:true,meta:true},taggerSuggestionsCount:3,moverSuggestionsCount:3,metaFileNameMaxLength:100};
 p.isConfigUsable=()=>true;p.saveSettings=async()=>{};p.addToHistory=()=>{};p.activateView=async()=>{};p.refreshAssistantViews=()=>{};
 p.promptSetting=k=>({structurizerPrompt:'TIDY {{content}} END',furiganaPrompt:'KANA {{content}} END',metaPrompt:'META {{content}} END',taggerPrompt:'TAGS {{existing_tags}} {{content}} {{count}} END',moverPrompt:'MOVE {{folder_list}} {{content}} {{count}} END'})[k]||'';
 p.vaultTagsByUse=()=>['MYTAG'];p.vaultFolderPaths=()=>folders;p.refineTags=t=>t;p.noteTags=()=>[];p.refineFolderSuggestions=l=>l.map(x=>({path:x,is_new:false}));
 p.vaultRulesBlock=()=>'';p.languageHintBlock=()=>'';p.titleHintBlock=()=>'';p.notebookPromptBlock=()=>'';p.notebookMarks=()=>null;p.fieldDefaults=()=>({});p.styleProposals=()=>[];
 p.makeApiRequest=async q=>{sent.push(q);await new Promise(r=>setTimeout(r,2)); // task ids are made from the time
  const x=answers.shift();if(x instanceof Error)throw x;return typeof x==='function'?x(q):x;};
 const app={workspace:{active:a,getActiveFile(){return this.active;},on(){},getLeavesOfType:()=>[]},
  // Obsidian reports where properties end as cache.frontmatterPosition; cache.frontmatter has no position.
  metadataCache:{getTags:()=>({'#MYTAG':1}),getFileCache:f=>{const m=/^---\n([\s\S]*?)\n---(?:\n|$)/.exec(f.text);return m?{frontmatter:parseYaml(m[1]),frontmatterPosition:{start:{offset:0},end:{offset:m[0].trimEnd().length}}}:{};}},
  vault:{read:async f=>f.text,cachedRead:async f=>f.text,process:async(f,fn)=>{f.text=fn(f.text);},getAbstractFileByPath:k=>files.find(f=>f.path===k)||(folders.includes(k)?{path:k,children:[]}:null),createFolder:async()=>{},getAllLoadedFiles:()=>[]},
  fileManager:{renameFile:async(f,k)=>{f.path=k;}}};
 p.app=app;const v=new module.exports.View({},p);v.render=()=>{};
 const preview=new module.exports.Preview({},p);preview.contentEl=new El();
 const group=()=>v.getNoteGroups()[0],draft=()=>v.noteDraft(group());
 return {p,v,a,app,files,file,sent,answers,notices,rendered,preview,group,draft,
  select(from,to){app.workspace.activeEditor={editor:{getSelection:()=>a.text.slice(from,to),getCursor:w=>w,posToOffset:w=>w==='from'?from:to}};},
  suggest:to=>p.createDiffPreviewTask({file:a,action:'tidy',originalContent:a.text,proposedContent:to}),
  accept:()=>v.acceptAllNote(group(),draft()),
  panel(open){if(open)v.openPart={path:a.path,key:open};const el=new El();v.renderMistNoteReview(el,group(),[group()]);return el;},
  toggle:n=>preview.contentEl.all().filter(e=>e.tag==='button'&&/sn-compare-toggle/.test(e.options.cls))[n]};
}
const lines=(...l)=>l.join('\n')+'\n';

// ---- change by change ----
/** Every fact that is in both texts must survive any choice of changes. */
function losses(p,before,after,facts){
 const h=p.buildReviewHunks(before,after),lost=new Set();
 for(let mask=0;mask<1<<Math.min(h.length,10);mask++){const text=p.composeReviewContent(before,h,h.filter((_,i)=>mask>>i&1).map(x=>x.id));for(const f of facts)if(!f.test(text))lost.add(f.source);}
 return {count:h.length,lost:[...lost]};
}
for(const [lang,facts] of [['zh',[/纸箱/,/退房日期/,/网络和电费/,/房东/,/周末/,/便宜/,/三月/]],['en',[/boxes/,/move-out date/,/internet and power/,/landlord/,/weekends/,/cheap/,/march 1|1 march/i]]]){
 test(`example note (${lang}): using the first two changes, as in the README picture, keeps all three to-dos`,async()=>{
  const f=fixture('',{lang});const made=[];f.app.vault.create=async(k,t)=>{const x=f.file(k,t);f.files.push(x);made.push(x);return x;};
  f.app.vault.getRoot=()=>({children:[]});f.app.workspace.getLeaf=()=>({openFile:async()=>{}});await f.p.loadDemo();
  const {originalContent:a,proposedContent:b}=f.v.tasks.find(t=>t.type==='diff-preview').content,h=f.p.buildReviewHunks(a,b);
  assert.equal(h.length,3,'each paragraph is one change');
  const text=f.p.composeReviewContent(a,h,[0,1]);for(const fact of facts)assert.match(text,fact);
  assert.deepEqual(losses(f.p,a,b,facts).lost,[],'no choice of changes loses a fact');
  assert.equal(f.p.composeReviewContent(a,h,[0,1,2]),b);
 });
}
test('text moved past an unchanged line is one change, so using half of it cannot drop or double it',()=>{
 const {p}=fixture();
 const a=lines('Call Dana about the invoice','keep this line','Order 40 blue tiles'),b=lines('Order 40 blue tiles today','keep this line','Call Dana about the invoice');
 assert.deepEqual(losses(p,a,b,[/Dana/,/40/]).lost,[]);
 const c=lines('The meeting with Priya is at 14:30 in room six','','Notes','','nothing else'),d=lines('The meeting with Priya is in room six','','Notes','','nothing else','','- 14:30 start');
 assert.deepEqual(losses(p,c,d,[/14:30/]).lost,[],'a number that moves alone still ties the two changes together');
});
test('a single word moved to another paragraph keeps the two changes together',()=>{
 const f=fixture(''),a='red blue\n\ngreen\n',b='red\n\ngreen blue\n',h=f.p.buildReviewHunks(a,b);
 assert.equal(h.length,1);assert.equal(f.p.composeReviewContent(a,h,h.map(x=>x.id)),b);
});
test('a clause that moved is followed by its one distinctive word when the rest is also used elsewhere',()=>{
 const f=fixture(''),a='budget window train\n\nprinter schedule folder, library client market, printer client camera library Kyoto\n',b='- budget window train\n- printer client music library Kyoto\n\n- printer schedule folder\n- library client market\n',h=f.p.buildReviewHunks(a,b);
 for(const id of h.map(x=>x.id))assert.ok(f.p.composeReviewContent(a,h,[id]).includes('Kyoto'),'change '+id);
});
test('when two rewritten paragraphs cannot be matched with confidence they are offered as one change',()=>{
 const {p}=fixture();const h=p.buildReviewHunks(lines('alpha beta gamma','','delta epsilon zeta'),lines('uno dos tres','','cuatro cinco seis','','siete ocho nueve'));
 assert.equal(h.length,1);
});
test('unrelated edits stay separate, also with blank lines between them',()=>{
 const {p}=fixture();
 assert.equal(p.buildReviewHunks(lines('teh cat sat on the mat','','the dog ran acros the road'),lines('the cat sat on the mat','','the dog ran across the road')).length,2);
 assert.equal(p.buildReviewHunks('first\nkeep\nlast\n','FIRST\nkeep\nLAST\n').length,2);
 const para=i=>`Paragraph ${i} talks about topic${i} and thing${i} in some detail`;
 const a=lines(...Array.from({length:30},(_,i)=>[para(i),'']).flat()),b=lines(...Array.from({length:30},(_,i)=>[`- ${para(i)}.`,'']).flat());
 assert.equal(p.buildReviewHunks(a,b).length,30);
});
test('using one change never glues it to the next paragraph, and all or none is exact',()=>{
 const {p}=fixture();const words=['red','blue','green','14','cat','dog','猫咪','电费'];let seed=7;const next=n=>(seed=(seed*1103515245+12345)>>>0)%n;
 for(let k=0;k<300;k++){
  const block=()=>Array.from({length:next(3)+1},()=>(next(4)?'':'- ')+Array.from({length:next(4)+1},()=>words[next(words.length)]).join(' ')).join('\n');
  const doc=()=>Array.from({length:next(5)+1},block).join('\n\n')+(next(2)?'\n':'');
  const a=doc(),b=doc(),h=p.buildReviewHunks(a,b);
  assert.equal(p.composeReviewContent(a,h,[]),a);assert.equal(p.composeReviewContent(a,h,h.map(x=>x.id)),b);
  for(const x of h)if(x.after&&x!==h.at(-1))assert.ok(x.after.endsWith('\n'),JSON.stringify([a,b,x]));
 }
});
test('the compare view shows text between two rules, added or removed, and never calls an addition a removal',async()=>{
 for(const [a,b,label] of [['p\nq\n','p\n---\nHIDDEN\n---\nq\n','added'],['p\n---\nHIDDEN\n---\nq\n','p\nq\n','removed'],['p\n---\nHIDDEN\n---\nq\nz\n','p\n---\nHIDDEN\n---\nq\nZZ\n','unchanged']]){
  const f=fixture(a);await f.suggest(b);await f.preview.showTask(f.v.tasks[0]);
  assert.ok(f.rendered.join('|').includes('HIDDEN'),label);
  assert.equal(f.preview.contentEl.texts.includes('（建议删掉这段）'),label==='removed');
 }
});
test('real properties at the top are still listed by field, not shown as text',async()=>{
 const f=fixture('---\ntopic: old\n---\nbody\n');await f.suggest('---\ntopic: new\n---\nbody\n');await f.preview.showTask(f.v.tasks[0]);
 assert.ok(f.preview.contentEl.texts.includes('topic'));assert.ok(!f.rendered.join('').includes('topic'));
});
test('a pair of rules at the very top without a field between them is text and is shown',async()=>{
 const f=fixture('a\n');await f.suggest('---\nHIDDEN\n---\na\n');await f.preview.showTask(f.v.tasks[0]);assert.ok(f.rendered.join('|').includes('HIDDEN'));
});
test('the whole-note view and the folded unchanged text show it too',async()=>{
 const f=fixture('a\n');await f.suggest('---\nHIDDEN\n---\na\n');await f.preview.showTask(f.v.tasks[0]);f.rendered.length=0;f.preview.mode='whole';await f.preview.paint();assert.ok(f.rendered.join('|').includes('HIDDEN'));
 const g=fixture('---\nHIDDEN\n---\na\n\nb\n');await g.suggest('---\nHIDDEN\n---\na\n\nB\n');await g.preview.showTask(g.v.tasks[0]);assert.ok(g.rendered.concat(g.preview.contentEl.all().map(e=>e.text||'')).join('|').includes('HIDDEN'));
});

// ---- $ in notes ----
const MONEY='price $& and $1, shell $\' and $`, $$inline$$\n\n$$\nE=mc^2\n$$\n\n{{count}} {{file_path}} {{selection}}';
test('note text reaches every prompt unchanged, whatever $ or {{…}} it contains',()=>{
 const {p}=fixture();
 for(const [name,prompt] of Object.entries({tidy:p.getStructurizerPrompt(MONEY),kana:p.getFuriganaPrompt(MONEY),meta:p.getMetaPrompt(MONEY),tags:p.getTaggerPrompt(['$&','$$'],MONEY),move:p.getMoverPrompt(['$$','$&'],MONEY),
  custom:p.renderCustomPrompt('A {{content}} B',{content:MONEY}),picked:p.renderCustomPrompt('A {{selection}} B',{content:'x',selection:MONEY})}))assert.ok(prompt.includes(MONEY),name);
 assert.ok(p.getTaggerPrompt(['$&','$$'],'x').includes('$&， $$'));
 assert.equal(p.renderCustomPrompt('{{content}} {{content}} {{file_name}} {{other}}',{content:'c',file:{basename:'n',path:'n.md'}}),'c c n {{other}}');
});
test('a note with display formulas survives a model that changes nothing, for tidy and for furigana',async()=>{
 const note='質量\n\n$$\nE=mc^2\n$$';
 for(const run of ['runAiStructurizer','runAiFurigana']){const f=fixture(note);f.answers.push(q=>q.slice(5,-4));await f.p[run](true,f.a);assert.equal(f.v.tasks[0].type,'diff-preview',run);assert.equal(f.v.tasks[0].content.proposedContent,note,run);}
});
test('a replacement without offsets is written literally',()=>{
 const {p}=fixture();assert.equal(p.buildReplacementContent({originalContent:'a X b',selection:'X',selectionStartOffset:null,selectionEndOffset:null},'$$ $& $1'),'a $$ $& $1 b');
});

// ---- retry ----
const down=()=>Object.assign(new Error('server error 503'),{status:503});
for(const [run,mark] of [['runAiStructurizer','TIDY'],['runAiFurigana','KANA']]){
 test(`${run}: retrying a failed selection sends that selection and nothing else`,async()=>{
  const f=fixture('PRIVATE start\npick me\nPRIVATE end\n');f.select(14,21);f.answers.push(down(),run==='runAiFurigana'?'pick me':'picked');
  await f.p[run]();f.app.workspace.activeEditor=null;
  await f.panel().button('重新生成本篇建议').onclick();
  assert.equal(f.sent.length,2);for(const q of f.sent){assert.ok(q.startsWith(mark)&&q.includes('pick me'));assert.doesNotMatch(q,/PRIVATE|MYTAG|MyFolder/);}
  const last=f.v.tasks.at(-1);assert.equal(last.type,'diff-preview');if(run==='runAiStructurizer')assert.equal(last.content.proposedContent,'PRIVATE start\npicked\nPRIVATE end\n');
 });
}
test('if the selected text is gone, or no longer unique, the retry sends nothing and says so',async()=>{
 for(const text of ['PRIVATE start\nother\n','x\npick me\npick me\n']){
  const f=fixture('PRIVATE start\npick me\nPRIVATE end\n');f.select(14,21);f.answers.push(down());await f.p.runAiStructurizer();f.app.workspace.activeEditor=null;f.a.text=text;const said=f.notices.length;
  await f.panel().button('重新生成本篇建议').onclick();assert.equal(f.sent.length,1);assert.ok(f.notices.length>said);
 }
});
test('a selection that moved in the note is still the one that is sent and replaced',async()=>{
 const f=fixture('pick me\nend\n');f.select(0,7);f.answers.push(down(),'picked');await f.p.runAiStructurizer();f.app.workspace.activeEditor=null;f.a.text='new line\npick me\nend\n';
 await f.panel().button('重新生成本篇建议').onclick();assert.equal(f.v.tasks.at(-1).content.proposedContent,'new line\npicked\nend\n');
});
test('retrying a whole-note action, or a run with chosen steps, repeats just that',async()=>{
 const f=fixture('whole note\n');f.answers.push(down(),'tidy');await f.p.runAiStructurizer(true,f.a);await f.panel().button('重新生成本篇建议').onclick();
 assert.equal(f.sent.length,2);assert.ok(f.sent[1].startsWith('TIDY'));
 const g=fixture('whole note\n');g.answers.push(down(),'{"mover_suggestions":["MyFolder"]}');await g.p.runOneClickSmartProcess(g.a,{mover:true},undefined,'be brief');await g.panel().button('重新生成本篇建议').onclick();
 assert.equal(g.sent.length,2);assert.match(g.sent[1],/MyFolder/);assert.doesNotMatch(g.sent[1],/MYTAG/);assert.match(g.sent[1],/be brief/);
});
test('regenerating outdated suggestions for a selection also stays inside it',async()=>{
 const f=fixture('PRIVATE\npick me\n');f.select(8,15);f.answers.push('picked','picked again');await f.p.runAiStructurizer();f.app.workspace.activeEditor=null;f.a.text='PRIVATE more\npick me\n';f.draft().stale=true;
 await f.panel().button('按现在的原文重新生成').onclick();assert.equal(f.sent.length,2);assert.doesNotMatch(f.sent[1],/PRIVATE|MYTAG/);
});

test('if the selected line was deleted, an equal line in its place is not taken for it',async()=>{
 const f=fixture('x\nx\n');f.select(0,1);f.answers.push(down(),'Y');await f.p.runAiStructurizer();f.app.workspace.activeEditor=null;
 await f.panel().button('重新生成本篇建议').onclick();assert.equal(f.sent.length,2,'an unchanged note is retried');
 const g=fixture('x\nx\nx\n');g.select(0,1);g.answers.push(down());await g.p.runAiStructurizer();g.app.workspace.activeEditor=null;g.a.text='x\nx\n';
 await g.panel().button('重新生成本篇建议').onclick();assert.equal(g.sent.length,1);
});
test('regenerating a custom action uses its settings from the first run, so it neither sends more nor skips the preview',async()=>{
 const f=fixture('PRIVATE\npick me\n'),action={id:'t',name:'t',outputMode:'diff',prompt:'MINE {{selection}}'};f.p.settings.customActions=[action];f.select(8,15);f.answers.push('new','newer');await f.p.runCustomAction('t');
 f.app.workspace.activeEditor=null;f.a.text='PRIVATE more\npick me\n';f.draft().stale=true;action.prompt='MINE {{selection}} {{content}}';action.outputMode='append';
 await f.panel().button('按现在的原文重新生成').onclick();assert.deepEqual(f.sent,['MINE pick me','MINE pick me']);assert.equal(f.a.text,'PRIVATE more\npick me\n');
});
test('regenerating a custom action runs that action on the same selection, not the default steps',async()=>{
 const f=fixture('PRIVATE\npick me\n');f.p.settings.customActions=[{id:'t',name:'t',outputMode:'diff',prompt:'MINE {{selection}}'}];f.select(8,15);f.answers.push('$& new','newer');await f.p.runCustomAction('t');
 assert.equal(f.v.tasks.at(-1).content.proposedContent,'PRIVATE\n$& new\n');f.app.workspace.activeEditor=null;f.a.text='PRIVATE more\npick me\n';f.draft().stale=true;
 await f.panel().button('按现在的原文重新生成').onclick();assert.deepEqual(f.sent,['MINE pick me','MINE pick me']);
});

// ---- earlier rounds ----
test('text turned down in one round is not written by accepting a later round',async()=>{
 const f=fixture('old text\n');f.answers.push('ai text','{"mover_suggestions":["MyFolder"]}');await f.p.runOneClickSmartProcess(f.a,{structurizer:true});
 f.panel('body').button('这块不要').onclick();await f.p.runOneClickSmartProcess(f.a,{mover:true});
 assert.deepEqual([...f.v.acceptAllPlan(f.group(),f.draft()).accept],['folder']);await f.accept();assert.equal(f.a.path,'MyFolder/A.md');assert.equal(f.a.text,'old text\n');
});
test('text turned down stays down after a failed run, and can still be restored by hand',async()=>{
 const f=fixture('old text\n');f.answers.push('ai text',down());await f.p.runAiStructurizer(true,f.a);f.panel('body').button('这块不要').onclick();await f.p.runAiFurigana(true,f.a);
 assert.deepEqual([...f.v.acceptAllPlan(f.group(),f.draft()).accept],[]);
 f.panel().button('恢复').onclick();await f.accept();assert.equal(f.a.text,'ai text');
});
test('one run with text and suggestions is still reviewed together',async()=>{
 const f=fixture('old text\n');f.answers.push('ai text','{"mover_suggestions":["MyFolder"]}');await f.p.runOneClickSmartProcess(f.a,{structurizer:true,mover:true});
 assert.deepEqual([...f.v.acceptAllPlan(f.group(),f.draft()).accept].sort(),['body','folder']);await f.accept();assert.equal(f.a.text,'ai text');
});

// ---- undo ----
test('after a global undo, the count in the panel is what gets written',async()=>{
 const f=fixture('one\nsame\ntwo\n');await f.suggest('ONE\nsame\nTWO\n');await f.preview.showTask(f.v.tasks[0]);await f.accept();await f.p.rollbackLastChange();assert.equal(f.a.text,'one\nsame\ntwo\n');
 await f.preview.showTask(f.v.tasks[0]);f.toggle(0).onclick();assert.ok(f.panel().texts.includes('采用 1 / 2 处改动'));await f.accept();assert.equal(f.a.text,'one\nsame\nTWO\n');
});
test('a choice changed while the note is being written does not change what is recorded as written',async()=>{
 const f=fixture('one\nsame\ntwo\n');await f.suggest('ONE\nsame\nTWO\n');await f.preview.showTask(f.v.tasks[0]);
 const read=f.app.vault.read;f.app.vault.read=async x=>{f.v.tasks[0].content.reviewSelected=[1];return read(x);};await f.accept();f.app.vault.read=read;
 assert.equal(f.a.text,'ONE\nsame\nTWO\n');await f.p.setNoteParts(f.group(),f.draft(),[]);assert.equal(f.a.text,'one\nsame\ntwo\n');
});
test('undo last change takes back the note that was changed last',async()=>{
 const f=fixture('aaa\n'),b=f.file('B.md','bbb\n');f.files.push(b);f.answers.push('AAA','{"mover_suggestions":["MyFolder"]}');await f.p.runOneClickSmartProcess(f.a,{structurizer:true,mover:true});
 const g=f.group(),d=f.draft();await f.p.setNoteParts(g,d,['body']);await f.p.applyContentChange(b,'x',null,t=>t+'added\n');await f.p.setNoteParts(g,d,['body','folder']);
 await f.p.rollbackLastChange();assert.equal(b.text,'bbb\nadded\n');assert.equal(f.a.path,'A.md');assert.equal(f.a.text,'aaa\n');
 await f.p.rollbackLastChange();assert.equal(b.text,'bbb\n','the older change is next');
});

// ---- where properties end, and which files ----
test('properties are kept whole and are not sent as text, also with --- inside a value',async()=>{
 const head='---\nterm: 2026---2027\nowner: me\n---\n';
 for(const run of ['runAiStructurizer','runAiFurigana']){const f=fixture(head+'\nbody\n');f.answers.push('body');await f.p[run](true,f.a);assert.doesNotMatch(f.sent[0],/owner/,run);assert.ok(f.v.tasks[0].content.proposedContent.startsWith(head+'\nbody'),run);}
 for(const [run,answer] of [['runAiMeta','{"title":"t"}'],['runAiMover','{"suggestions":["MyFolder"]}']]){const f=fixture(head+'\nbody\n');f.answers.push(answer);await f.p[run](f.a);assert.equal(f.sent.length>0,true,run);assert.doesNotMatch(f.sent[0],/owner/,run);assert.match(f.sent[0],/body/,run);}
 const f=fixture(head+'\nbody\n');f.answers.push('{}');await f.p.runOneClickSmartProcess(f.a,{meta:true});assert.doesNotMatch(f.sent[0],/owner/);
});
// ---- which files ----
test('actions refuse a file that is not a Markdown note: nothing is sent, nothing is written',async()=>{
 const json='{"nodes":[],"edges":[]}';
 for(const run of ['runAiStructurizer','runAiFurigana','runAiMeta','runAiTagger','runAiMover','runOneClickSmartProcess',p=>p.runSmartAction('summarize'),p=>p.runCustomAction('t')]){
  const f=fixture(json,{path:'Board.canvas'});f.p.settings.customActions=[{id:'t',name:'t',outputMode:'append',prompt:'{{content}}'}];f.answers.push('x');
  await (typeof run==='string'?f.p[run]():run(f.p));assert.equal(f.sent.length,0,String(run));assert.equal(f.a.text,json);assert.ok(f.notices.length,String(run));
 }
});

// ---- settings and sidebar changed during a run ----
test('a custom action changed while it runs still ends the way it started: with a preview',async()=>{
 const f=fixture('mine\n'),action={id:'t',name:'t',outputMode:'diff',prompt:'{{content}}'};f.p.settings.customActions=[action];
 f.answers.push(()=>{action.outputMode='append';return 'new';});await f.p.runCustomAction('t');
 assert.equal(f.a.text,'mine\n');assert.equal(f.v.tasks.at(-1).type,'diff-preview');
});
test('closing the sidebar during a custom action does not report a saved result as failed',async()=>{
 for(const mode of ['append','new-note','sidebar']){
  const f=fixture('mine\n'),made=[];f.app.vault.create=async(k,t)=>{made.push(t);return f.file(k,t);};
  f.p.settings.customActions=[{id:'t',name:'t',outputMode:mode,prompt:'{{content}}'}];
  f.answers.push(()=>{f.p.view=null;return 'new';});await f.p.runCustomAction('t');
  assert.ok(!f.notices.some(n=>/失败/.test(n)),mode);assert.equal(f.p.assistantSession.tasks.length,1);
  const card=f.p.assistantSession.tasks[0];assert.equal(card.status,'displaying');assert.notEqual(card.type,'error');
  if(mode==='append')assert.equal(f.a.text,'mine\n\nnew\n');if(mode==='new-note')assert.deepEqual(made,['new\n']);if(mode==='sidebar')assert.equal(card.content.result,'new');
 }
});
test('closing the sidebar while a change is written does not report it as failed',async()=>{
 const f=fixture('mine\n');const id=await f.suggest('new\n');const write=f.app.vault.process;f.app.vault.process=async(...a)=>{await write(...a);f.p.view=null;};
 await f.p.applyDiffPreview(id);assert.equal(f.a.text,'new\n');assert.ok(!f.notices.some(n=>/失败/.test(n)));
});
test('suggestions nobody asked for are left out, so accepting everything cannot write them',async()=>{
 const f=fixture('body\n');f.p.settings.metaRenameDefault=true;
 f.answers.push('{"tags":["a/b"],"meta":{"title":"Other name","summary":"s"},"mover_suggestions":["MyFolder"]}');
 await f.p.runOneClickSmartProcess(f.a,{tagger:true});await f.accept();
 assert.equal(f.a.path,'A.md');assert.doesNotMatch(f.a.text,/title|summary/);assert.match(f.a.text,/a\/b/);
});
