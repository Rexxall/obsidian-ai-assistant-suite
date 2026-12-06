// Built-in prompts the user can edit, and how their edits survive new defaults.
// An edited prompt keeps the default it was edited from (its base). When a release changes that
// default, the user's text stays in use and settings offer a side-by-side compare; nothing is
// replaced until the user picks "keep mine", "use new default" or "edit merged".
// Pure functions only: the plugin calls them when a prompt is used or the settings tab opens.

export const PROMPT_KEYS = ['structurizerPrompt', 'moverPrompt', 'taggerPrompt', 'metaPrompt', 'translationPrompt', 'furiganaPrompt'] as const;
export type PromptKey = typeof PROMPT_KEYS[number];
export type PromptLang = 'zh' | 'en';

/** The default text a user edited from. */
export interface PromptBase {
    hash: string;
    lang: PromptLang;
    text: string;
}

/**
 * default: not edited, the current default is used.
 * custom: edited, and the default has not changed since.
 * updated: edited, and this release changed the default it was edited from.
 * unknown: edited before bases were recorded (1.10 and earlier), so only a compare with the current default is possible.
 */
export type PromptStatus = 'default' | 'custom' | 'updated' | 'unknown';

export interface PromptState {
    status: PromptStatus;
    /** The text sent to the model. */
    text: string;
    /** The current default to compare with: in the base's language, else the interface language. */
    current: string;
    lang: PromptLang;
    /** The old default, when known (status 'updated' or 'custom'). */
    base?: string;
    /** The stored text is a default, current or past, saved by an older version: drop it. */
    stale?: boolean;
}

// cyrb53: a small 53-bit string hash, enough to tell prompt texts apart; not for security.
export function promptHash(text: string): string {
    const s = text.replace(/\r\n/g, '\n');
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

export interface ResolveInput {
    stored: unknown;
    base: unknown;
    defaults: { zh: string; en: string };
    lang: PromptLang;
    /** Hashes of every default this plugin has shipped for the key, in either language. */
    known: readonly string[];
}

function validBase(value: unknown): PromptBase | null {
    if (!value || typeof value !== 'object') return null;
    const { hash, lang, text } = value as Record<string, unknown>;
    if (typeof hash !== 'string' || typeof text !== 'string' || (lang !== 'zh' && lang !== 'en')) return null;
    return { hash, lang, text };
}

export function resolvePrompt({ stored, base: rawBase, defaults, lang, known }: ResolveInput): PromptState {
    const fresh: PromptState = { status: 'default', text: defaults[lang], current: defaults[lang], lang };
    if (typeof stored !== 'string') return fresh;
    const hash = promptHash(stored);
    // Older versions saved the default text itself; the same text as any shipped default is not an edit.
    if (hash === promptHash(defaults.zh) || hash === promptHash(defaults.en) || known.includes(hash)) return { ...fresh, stale: true };
    const base = validBase(rawBase);
    if (!base) return { status: 'unknown', text: stored, current: defaults[lang], lang };
    const current = defaults[base.lang];
    const status: PromptStatus = promptHash(current) === base.hash ? 'custom' : 'updated';
    return { status, text: stored, current, lang: base.lang, base: base.text };
}

export function baseOf(text: string, lang: PromptLang): PromptBase {
    return { hash: promptHash(text), lang, text };
}

// ---- Line diff and three-way merge ----

export interface DiffLine {
    type: 'same' | 'add' | 'del';
    text: string;
}

const splitLines = (text: string): string[] => text.replace(/\r\n/g, '\n').split('\n');

/** Line-level diff from `a` to `b` (longest common subsequence). Prompts are short, so O(n·m) is fine. */
export function diffLines(a: string, b: string): DiffLine[] {
    const x = splitLines(a), y = splitLines(b);
    const table = Array.from({ length: x.length + 1 }, () => new Uint32Array(y.length + 1));
    for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--)
        table[i][j] = x[i] === y[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    const out: DiffLine[] = [];
    let i = 0, j = 0;
    while (i < x.length || j < y.length) {
        if (i < x.length && j < y.length && x[i] === y[j]) { out.push({ type: 'same', text: x[i] }); i++; j++; }
        else if (j < y.length && (i === x.length || table[i][j + 1] > table[i + 1][j])) out.push({ type: 'add', text: y[j++] });
        else out.push({ type: 'del', text: x[i++] });
    }
    return out;
}

/** Changed regions of `other` against `base`: replace base lines [start, end) with `lines`. */
interface Hunk { start: number; end: number; lines: string[]; side: 'mine' | 'theirs' }

function hunksOf(base: string, other: string, side: Hunk['side']): Hunk[] {
    const hunks: Hunk[] = [];
    let index = 0, open: Hunk | null = null;
    for (const line of diffLines(base, other)) {
        if (line.type === 'same') { if (open) { hunks.push(open); open = null; } index++; continue; }
        if (!open) open = { start: index, end: index, lines: [], side };
        if (line.type === 'del') { index++; open.end = index; } else open.lines.push(line.text);
    }
    if (open) hunks.push(open);
    return hunks;
}

export interface MergeResult {
    text: string;
    conflicts: number;
}

export const CONFLICT_MARKS = { mine: '<<<<<<< ', split: '=======', theirs: '>>>>>>> ' };

/**
 * Three-way line merge. Changes made on one side only are taken as they are; where both sides
 * changed the same or touching lines, both versions are kept between conflict marks.
 */
export function mergePrompts(base: string, mine: string, theirs: string, labels: { mine: string; theirs: string }): MergeResult {
    if (mine === theirs) return { text: mine, conflicts: 0 };
    if (mine === base) return { text: theirs, conflicts: 0 };
    if (theirs === base) return { text: mine, conflicts: 0 };
    const baseLines = splitLines(base);
    const hunks = [...hunksOf(base, mine, 'mine'), ...hunksOf(base, theirs, 'theirs')]
        .sort((a, b) => a.start - b.start || a.end - b.end);
    const out: string[] = [];
    let cursor = 0, conflicts = 0, i = 0;
    while (i < hunks.length) {
        // Group hunks whose base ranges overlap or touch; touching counts so that nothing is merged by guesswork.
        const group = [hunks[i]];
        const start = hunks[i].start;
        let end = hunks[i].end;
        i++;
        while (i < hunks.length && hunks[i].start <= end) { group.push(hunks[i]); end = Math.max(end, hunks[i].end); i++; }
        out.push(...baseLines.slice(cursor, start));
        const apply = (side: Hunk['side']): string[] => {
            const result: string[] = [];
            let at = start;
            for (const hunk of group.filter(h => h.side === side)) {
                result.push(...baseLines.slice(at, hunk.start), ...hunk.lines);
                at = hunk.end;
            }
            return result.concat(baseLines.slice(at, end));
        };
        const sides = new Set(group.map(h => h.side));
        if (sides.size === 1) out.push(...apply(group[0].side));
        else {
            const a = apply('mine'), b = apply('theirs');
            if (a.join('\n') === b.join('\n')) out.push(...a);
            else {
                conflicts++;
                out.push(CONFLICT_MARKS.mine + labels.mine, ...a, CONFLICT_MARKS.split, ...b, CONFLICT_MARKS.theirs + labels.theirs);
            }
        }
        cursor = end;
    }
    out.push(...baseLines.slice(cursor));
    return { text: out.join('\n'), conflicts };
}

export const hasConflictMarks = (text: string): boolean => /^(<<<<<<< |=======$|>>>>>>> )/m.test(text);
