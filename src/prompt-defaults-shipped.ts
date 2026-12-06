// Hashes of every built-in default prompt that has shipped, Chinese and English, oldest first.
// Older versions saved the default text into data.json, so a stored text with one of these hashes
// was never edited and follows the new default. When a default changes, run
// `npm run build && node scripts/record-prompt-defaults.mjs` before releasing; a test fails until then.
import type { PromptKey } from './prompt-versions';

export const SHIPPED_PROMPT_DEFAULTS: Record<PromptKey, readonly string[]> = {
    structurizerPrompt: ['0b9b2bdc7d3887', '1a2fd3afe068de'],
    moverPrompt: ['176cdc136c1d3f', '0de64ff15c97d0'],
    taggerPrompt: ['1179adad5feca0', '1300de13a038b3'],
    metaPrompt: ['196a7d1b85fe74', '0b62d131595c73'],
    translationPrompt: ['18ef1078be9afd', '0d0ebc7e563d0c'],
    furiganaPrompt: ['12f3e28f5bd4c2', '02d199272a7547'],
};
