const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
function load(entry){const code=esbuild.buildSync({entryPoints:[path.join(__dirname,'..',entry)],bundle:true,write:false,platform:'node',format:'cjs',external:['obsidian']}).outputFiles[0].text;const module={exports:{}};vm.runInNewContext(code,{module,exports:module.exports,require:()=>new Proxy({},{get:()=>class{}}),console,window:{},navigator:{}});return module.exports;}
const {isSettingsBackup,isResultsExport}=load('src/shared.ts');
test('a results export or any other JSON is not taken for a settings backup',()=>{
 const results={exportTime:'2026-12-07T00:00:00Z',version:'1.9.2',history:[{action:'标签'}],settings:{modelName:'m'}};
 assert.equal(isSettingsBackup(results),false);assert.equal(isResultsExport(results),true);
 assert.equal(isSettingsBackup({hello:1}),false);assert.equal(isSettingsBackup([]),false);assert.equal(isSettingsBackup(null),false);
 assert.equal(isSettingsBackup({apiConfigs:[],taggerPrompt:'x'}),true);
});
test('existing tags are not pre-selected unless the reader turns it on',()=>{
 const {DEFAULT_SETTINGS}=load('src/shared.ts');
 assert.equal(DEFAULT_SETTINGS.taggerPreselectExisting,false);
});
