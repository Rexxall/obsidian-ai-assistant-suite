// Adds the hashes of the current default prompts to src/prompt-defaults-shipped.ts.
// Run after `npm run build` whenever a default prompt changes, so edited prompts get the compare view
// and untouched ones follow the new default.
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
const module = { exports: {} };
const obsidian = new Proxy({ getLanguage: () => 'en' }, { get: (target, key) => target[key] ?? class {} });
vm.runInNewContext(fs.readFileSync(root + 'main.js', 'utf8'), { module, console, window: { setTimeout, clearTimeout }, require: () => obsidian });
const { promptHash, defaults, shipped, keys } = module.exports.prompts;
const file = root + 'src/prompt-defaults-shipped.ts';
let text = fs.readFileSync(file, 'utf8');
let added = 0;
for (const key of keys) {
    const list = [...shipped[key]];
    for (const value of defaults[key]) {
        const hash = promptHash(value);
        if (!list.includes(hash)) { list.push(hash); added++; }
    }
    text = text.replace(new RegExp(`(    ${key}: )\\[[^\\]]*\\]`), `$1[${list.map(h => `'${h}'`).join(', ')}]`);
}
fs.writeFileSync(file, text);
console.log(added ? `Recorded ${added} new default prompt hash(es). Rebuild before testing.` : 'Every current default is already recorded.');
