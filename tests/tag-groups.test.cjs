const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
function load(entry){const code=esbuild.buildSync({entryPoints:[path.join(__dirname,'..',entry)],bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text;const module={exports:{}};vm.runInNewContext(code,{module,exports:module.exports,console});return module.exports;}
const {closestExistingTag}=load('src/tag-groups.ts');
test('a new tag is tied to the library tag it most likely means',()=>{
 const lib=['project/launch','meeting','reading/books','ai/llm'];
 assert.equal(closestExistingTag('launch',lib),'project/launch');
 assert.equal(closestExistingTag('Meetings',lib),'meeting');
 assert.equal(closestExistingTag('ai/LLM',lib),'ai/llm');
 assert.equal(closestExistingTag('hiring',lib),undefined);
 assert.equal(closestExistingTag('ai',lib),undefined);
});
const {initialTagSelection}=load('src/tag-groups.ts');
const sample=[{final:'project/launch',is_new:false},{final:'meeting',is_new:false},{final:'hiring',is_new:true}];
test('by default no suggested tag starts chosen, not even ones already in the vault',()=>{
 assert.deepEqual([...initialTagSelection(sample,false)],[]);
});
test('with pre-select on, only tags already in the vault start chosen; new tags never do',()=>{
 assert.deepEqual([...initialTagSelection(sample,true)].sort(),['meeting','project/launch']);
 assert.deepEqual([...initialTagSelection([{final:'hiring',is_new:true}],true)],[]);
});
const {addTagsLabel}=load('src/tag-groups.ts');
test('the add button says how many tags it will add',()=>{
 assert.equal(addTagsLabel(0,true),'添加选中标签');assert.equal(addTagsLabel(3,true),'添加 3 个标签');
 assert.equal(addTagsLabel(1,false),'Add 1 tag');assert.equal(addTagsLabel(2,false),'Add 2 tags');assert.equal(addTagsLabel(0,false),'Add selected tags');
});
