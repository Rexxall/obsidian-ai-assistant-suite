const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
function load(entry){const code=esbuild.buildSync({entryPoints:[path.join(__dirname,entry)],bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text;const module={exports:{}};vm.runInNewContext(code,{module,exports:module.exports,console});return module.exports;}
const {closestExistingTag}=load('src/tag-groups.ts');
test('a new tag is tied to the library tag it most likely means',()=>{
 const lib=['project/launch','meeting','reading/books','ai/llm'];
 assert.equal(closestExistingTag('launch',lib),'project/launch');
 assert.equal(closestExistingTag('Meetings',lib),'meeting');
 assert.equal(closestExistingTag('ai/LLM',lib),'ai/llm');
 assert.equal(closestExistingTag('hiring',lib),undefined);
 assert.equal(closestExistingTag('ai',lib),undefined);
});
