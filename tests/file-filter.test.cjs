// The list in the batch file picker must follow the filter on screen: "Select all results" sends what it shows.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El {
 constructor(tag='div',o={}){this.tag=tag;this.options=o;this.children=[];this.listeners={};this.value=o.value||'';this.text=o.text||'';this.textContent='';this.dataset={};this.classList={contains:()=>false,toggle:()=>false};}
 createEl(t,o={}){const e=new El(t,o);this.children.push(e);return e;} createDiv(o){return this.createEl('div',o);} createSpan(o){return this.createEl('span',o);}
 empty(){this.children=[];} appendText(){} addClass(){} hide(){} show(){} closest(){return null;} contains(){return false;}
 addEventListener(k,f){(this.listeners[k]||=[]).push(f);} fire(k){for(const f of this.listeners[k]||[])f({target:this});}
 all(){return [this,...this.children.flatMap(e=>e.all())];} querySelectorAll(s){return this.all().filter(e=>e.tag===s);} querySelector(){return null;}
}
function picker(paths){
 const module={exports:{}};class Modal{constructor(app){this.app=app;this.contentEl=new El();}close(){}}
 const stubs={...Object.fromEntries(['Plugin','PluginSettingTab','Setting','FuzzySuggestModal','ItemView','TFile','Notice'].map(k=>[k,class{}])),Modal};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8')+'\nmodule.exports=AdvancedFileSelectionModal;',{module,console,document:{addEventListener(){}},TextEncoder,TextDecoder,window:{setTimeout(){},crypto:globalThis.crypto},require:()=>stubs});
 const files=paths.map(([path,size])=>({path,basename:path,parent:{path:path.slice(0,path.lastIndexOf('/'))},stat:{size,mtime:0}}));
 const m=new module.exports({vault:{getMarkdownFiles:()=>files,getAllLoadedFiles:()=>files.map(f=>({path:f.parent.path,children:[]}))},metadataCache:{getFileCache:()=>null}},()=>{});
 const bar=new El();m.renderFilterBar(bar);
 const type=bar.children[0],input=bar.all().find(e=>e.tag==='input');
 return {m,shown:()=>Array.from(m.filteredFiles,f=>f.path),pick(t){type.value=t;type.fire('change');},enter(v){input.value=v;input.fire('input');}};
}
test('changing the filter type drops the old one: a size typed after a folder filter filters by size',()=>{
 const f=picker([['10 - Projects/small.md',1024],['20 - Areas/big.md',50*1024]]);
 f.pick('folder');f.enter('10');assert.deepEqual(f.shown(),['10 - Projects/small.md']);
 f.pick('size');f.enter('10');assert.deepEqual(f.shown(),['20 - Areas/big.md']);
});
test('a folder name with brackets or dots is taken as written; * and ? still work',()=>{
 const f=picker([['Work (old)/a.md',1],['v1.2/b.md',1],['v182/c.md',1]]);f.pick('folder');
 f.enter('Work (old)');assert.deepEqual(f.shown(),['Work (old)/a.md']);
 f.enter('v1.2');assert.deepEqual(f.shown(),['v1.2/b.md']);
 f.enter('v1?2');assert.deepEqual(f.shown(),['v1.2/b.md','v182/c.md']);
 f.enter('W*old');assert.deepEqual(f.shown(),['Work (old)/a.md']);
 f.enter('(');assert.deepEqual(f.shown(),['Work (old)/a.md']);
});
