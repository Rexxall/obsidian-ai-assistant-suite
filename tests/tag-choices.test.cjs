const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// A small stand-in for Obsidian's DOM helpers, enough for the tag chips.
class Element {
 constructor(tag='div',options={},parent=null){this.tag=tag;this.options=options;this.parent=parent;this.children=[];this.events={};this.attrs={...(options.attr||{})};this.classes=[...(options.cls?[options.cls]:[])];this.text=options.text??'';}
 createEl(tag,options={}){const child=new Element(tag,options,this);this.children.push(child);return child;}
 createDiv(options){return this.createEl('div',options);}
 createSpan(options){return this.createEl('span',options);}
 addEventListener(event,callback){this.events[event]=callback;}
 addClass(...names){this.classes.push(...names);}
 getAttribute(name){return this.attrs[name]??null;}
 setAttribute(name,value){this.attrs[name]=String(value);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}
 all(){return [this,...this.children.flatMap(c=>c.all())];}
 label(){return [this.text,...this.children.map(c=>c.label())].join('');}
}
function view(counts,roots){
 const module={exports:{}};const context={module,console,window:{setTimeout,clearTimeout},require:()=>Object.fromEntries(['Plugin','Notice','PluginSettingTab','Setting','FuzzySuggestModal','Modal','ItemView','TFile','Component','MarkdownRenderer'].map(k=>[k,class{}]))};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8')+'\nmodule.exports=AssistantView;',context);
 const v=Object.create(module.exports.prototype);
 v.plugin={settings:{taggerPreselectExisting:false},vaultTagCounts:()=>new Map(Object.entries(counts)),allowedTagRoots:()=>roots,tagRootAllowed:(tag,r)=>!r.length||r.some(x=>tag===x||tag.startsWith(x+'/'))};
 return v;
}
const chips=(root,text)=>root.all().filter(e=>e.tag==='button'&&e.label().includes(text));

// Codex review of 1.12.0, item 6: "≈ private/launch" was offered although only work/ is allowed, and adding it wrote it.
test('the closest existing tag is only taken from tags under the allowed roots',()=>{
 const root=new Element();
 view({'private/launch':2,'work/x':1},['work']).renderTagChoices(root,[{display:'work/launch',final:'work/launch',is_new:true}]);
 assert.equal(chips(root,'≈ private/launch').length,0);
});

// Codex review of 1.12.0, item 7: two new tags swapped to the same existing one, one unticked: the other still looked chosen.
test('two suggestions swapped to the same existing tag become one chip whose look follows what will be added',()=>{
 const root=new Element();
 const selected=view({meeting:3},[]).renderTagChoices(root,[{display:'meetings',final:'meetings',is_new:true},{display:'meetin',final:'meetin',is_new:true}]);
 for(const swap of chips(root,'≈ meeting'))swap.events.click();
 const kept=root.all().filter(e=>e.tag==='button'&&e.label()==='meeting'+'3'||e.tag==='button'&&e.label()==='meeting');
 assert.equal(kept.length,1,'one chip for meeting');
 assert.ok(selected.has('meeting'));
 kept[0].events.click();
 assert.ok(!selected.has('meeting'));
 assert.equal(kept[0].getAttribute('aria-pressed'),'false');
});
