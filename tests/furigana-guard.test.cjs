const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const mod={exports:{}};
const obsidian=Object.fromEntries(['Plugin','Notice','PluginSettingTab','Setting','FuzzySuggestModal','Modal','ItemView','TFile'].map(k=>[k,class{}]));
obsidian.getLanguage=()=>'en';
vm.runInNewContext(fs.readFileSync(__dirname+'/../main.js','utf8'),{window:{setTimeout,clearTimeout,setInterval,clearInterval,crypto:globalThis.crypto},module:mod,console,TextEncoder,TextDecoder,btoa,atob,escape,unescape,require:()=>obsidian});
const {withoutFurigana,dropEchoedRules,onlyFuriganaAdded}=mod.exports.furigana;
const note='今日の単語\n- 会議で議題を検討する\n- `曖昧` な返事';
test('readings alone pass, in ruby tags and in code',()=>{
 const out='<ruby>今日<rt>きょう</rt></ruby>の<ruby>単語<rt>たんご</rt></ruby>\n- <ruby>会議<rt>かいぎ</rt></ruby>で<ruby>議題<rt>ぎだい</rt></ruby>を<ruby>検討<rt>けんとう</rt></ruby>する\n- `曖昧(あいまい)` な<ruby>返事<rt>へんじ</rt></ruby>';
 assert.equal(withoutFurigana(out),note);
 assert.ok(onlyFuriganaAdded(note,out));
});
test('the --- lines a model echoes are dropped, and would otherwise be caught',()=>{
 const echoed='---\n<ruby>今日<rt>きょう</rt></ruby>の単語\n- 会議で議題を検討する\n- `曖昧` な返事\n---';
 assert.ok(!onlyFuriganaAdded(note,echoed));
 const cleaned=dropEchoedRules(note,echoed);
 assert.ok(!cleaned.startsWith('---'));
 assert.ok(onlyFuriganaAdded(note,cleaned));
 // A note that really ends with a rule keeps it.
 assert.match(dropEchoedRules('a\n---','a\n---'),/---$/);
});
test('any other change to the text is refused',()=>{
 assert.ok(!onlyFuriganaAdded(note,note.replace('検討する','検討します')));
 assert.ok(!onlyFuriganaAdded(note,note.replace('- 会議','* 会議')));
});

test('readings already in the note, brackets and spacing must stay',()=>{
 const withRuby='<ruby>会議<rt>かいぎ</rt></ruby>です';
 assert.ok(!onlyFuriganaAdded(withRuby,'会議です'));
 assert.ok(onlyFuriganaAdded(withRuby,'<ruby>会議<rt>かいぎ</rt></ruby>です'));
 assert.ok(!onlyFuriganaAdded('会議（かな）です','会議です'));
 assert.ok(!onlyFuriganaAdded('    indented\nline  \nnext','indented\nline\nnext'));
 assert.ok(!onlyFuriganaAdded('会議','<ruby>会議<rt>meeting</rt></ruby>'));
 const code='```\n会議\n```';
 assert.ok(onlyFuriganaAdded(code,'```\n会議(かいぎ)\n```'));
});
test('echoed rules: outer blank lines and a rule the note already has',()=>{
 assert.equal(dropEchoedRules('正文','\n---\n正文\n---\n'),'正文');
 assert.equal(dropEchoedRules('正文\n---','---\n正文\n---\n---'),'正文\n---');
 assert.equal(dropEchoedRules('    code','    code'),'    code');
});
