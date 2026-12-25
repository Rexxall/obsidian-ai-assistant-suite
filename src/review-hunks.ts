/**
 * Splits a rewrite into changes the user can use one by one.
 *
 * A line diff alone lines blocks up by the blank lines between them, so a paragraph could be paired with
 * the text made from its neighbour: using one change and not the other then dropped or doubled text.
 * Here every change is checked by its words. Text that went to another change ties the two together, and
 * what cannot be matched with confidence is offered as one larger change instead of a guess.
 */

/** A changed range: lines [start, end) of the original become lines [from, to) of the proposal. */
export interface ChangedRange { start: number; end: number; from: number; to: number }

const CJK = '\\u3040-\\u30ff\\u3400-\\u9fff\\uf900-\\ufaff々〆ヶ';
const WORD = new RegExp(`[${CJK}]+|(?:(?![${CJK}])[\\p{L}\\p{N}])+`, 'gu');
const IS_CJK = new RegExp(`^[${CJK}]`);
const CJK_GAP = new RegExp(`([${CJK}])[ \\t\\u3000]+(?=[${CJK}])`, 'g');
const COMMON = new Set('a an and are as at be been but by can do does for from had has have he her his i if in into is it its me my no not of on or our she so that the their them then there they this to us was we were what when which who will with would you your'.split(' '));

const isBlank = (line: string) => !line.trim();
const isTrivial = (line: string) => !/[\p{L}\p{N}]/u.test(line);
const isHeading = (line: string) => /^\s{0,3}#{1,6}\s/.test(line);

/** Words of a text; Chinese and Japanese, written without spaces, as pairs of characters. */
function words(text: string): string[] {
	const out: string[] = [];
	for (const [run] of text.replace(/^\s*(?:>\s*)*(?:\d+[.)]\s+)?/, '').toLowerCase().matchAll(WORD)) {
		if (!IS_CJK.test(run) || run.length === 1) { out.push(run); continue; }
		for (let i = 0; i + 1 < run.length; i++) out.push(run.slice(i, i + 2));
	}
	return out;
}

/** The words that tell a text apart, or all of them when it has nothing else. */
function keyWords(text: string): string[] {
	const all = [...new Set(words(text))];
	const key = all.filter(w => !COMMON.has(w) && !/^[\u3041-\u309f]+$/.test(w) && (w.length > 1 || IS_CJK.test(w) || /\p{N}/u.test(w)));
	return key.length ? key : all;
}

/** The clauses of a line; one with fewer than two key words stays with the clause before it. */
function clauses(line: string): string[] {
	const out: string[] = [];
	for (const part of line.replace(CJK_GAP, '$1\n').split(/[。！？!?；;，,、：\n]|[.:]\s/)) {
		if (out.length && keyWords(part).length < 2) out[out.length - 1] += ` ${part}`;
		else if (!isTrivial(part)) out.push(part);
	}
	return out;
}

const share = (keys: string[], known: Set<string> | Map<string, number>) => keys.length ? keys.filter(k => known.has(k)).length / keys.length : 1;

/** Paragraphs of lines [from, to): each run of text with the blank lines after it. */
function blocks(lines: string[], from: number, to: number): Array<{ from: number; to: number }> {
	const out: Array<{ from: number; to: number }> = [];
	let i = from;
	while (i < to) {
		const start = i;
		while (i < to && isBlank(lines[i])) i++;
		while (i < to && !isBlank(lines[i])) i++;
		while (i < to && isBlank(lines[i])) i++;
		out.push({ from: start, to: i });
	}
	return out;
}

/** Pairs the paragraphs of one rewritten stretch by the words they share, keeping both texts in order. */
function pairBlocks(a: string[], b: string[], range: ChangedRange): ChangedRange[] {
	const before = blocks(a, range.start, range.end), after: Array<{ from: number; to: number }> = [];
	let headingOpen = false;
	for (const block of blocks(b, range.from, range.to)) {
		// A heading belongs to the text under it.
		if (headingOpen) after[after.length - 1].to = block.to; else after.push(block);
		headingOpen = b.slice(block.from, block.to).every(line => isBlank(line) || isHeading(line));
	}
	if (before.length < 2 || !after.length) return [range];
	const known = before.map(u => keyWords(a.slice(u.from, u.to).join(' ')));
	const groups: Array<{ lo: number; hi: number; from: number; to: number }> = [];
	for (const v of after) {
		const own = new Set(keyWords(b.slice(v.from, v.to).join(' ')));
		const hits = known.map(keys => keys.filter(k => own.has(k)).length);
		const best = Math.max(...hits);
		const last = groups.at(-1);
		// Among equally good matches take the next paragraph not used yet, then any.
		const tied = best ? hits.flatMap((n, u) => (n === best ? [u] : [])) : [];
		const main = tied.find(u => u > (last?.hi ?? -1)) ?? tied.at(-1);
		// Several paragraphs may have been joined: another one counts when words only it has are here too.
		const owners = main === undefined ? [] : known.flatMap((keys, u) => {
			const only = keys.filter(k => !known[main].includes(k)), here = only.filter(k => own.has(k)).length;
			return u === main || (here > 1 && here * 2 >= only.length) ? [u] : [];
		});
		const next = { lo: owners[0] ?? last?.hi ?? 0, hi: owners.at(-1) ?? last?.hi ?? 0, from: v.from, to: v.to };
		while (groups.length && next.lo <= groups[groups.length - 1].hi) {
			const g = groups.pop()!;
			next.lo = Math.min(next.lo, g.lo); next.hi = Math.max(next.hi, g.hi); next.from = g.from;
		}
		groups.push(next);
	}
	const out: ChangedRange[] = [];
	let u = 0, at = range.from;
	const push = (lo: number, hi: number, to: number) => { out.push({ start: before[lo].from, end: before[hi].to, from: at, to }); at = to; u = hi + 1; };
	for (const g of groups) {
		while (u < g.lo) push(u, u, at); // a paragraph with nothing made from it: a removal
		push(g.lo, g.hi, g.to);
	}
	while (u < before.length) push(u, u, at);
	// Without its blank line a change would run into the next paragraph when that one is left as it was.
	for (let i = out.length - 2; i >= 0; i--) {
		if (out[i].to > out[i].from && !isBlank(b[out[i].to - 1])) {
			out[i] = { ...out[i], end: out[i + 1].end, to: out[i + 1].to };
			out.splice(i + 1, 1);
		}
	}
	return out;
}

/** Leaves out equal lines at both ends; null when nothing is different. */
function tighten(a: string[], b: string[], range: ChangedRange): ChangedRange | null {
	const r = { ...range };
	while (r.start < r.end && r.from < r.to && a[r.start] === b[r.from]) { r.start++; r.from++; }
	while (r.start < r.end && r.from < r.to && a[r.end - 1] === b[r.to - 1]) { r.end--; r.to--; }
	return r.start === r.end && r.from === r.to ? null : r;
}

function countWords(lines: string[]): Map<string, number> {
	const out = new Map<string, number>();
	for (const line of lines) for (const w of words(line)) out.set(w, (out.get(w) || 0) + 1);
	return out;
}

/** Pairs of changes that share moved text, or that sit side by side and cannot be told apart. */
function ties(a: string[], b: string[], ranges: ChangedRange[]): Array<[number, number]> {
	const info = ranges.map(r => {
		const before = a.slice(r.start, r.end), after = b.slice(r.from, r.to);
		return { before, after, had: countWords(before), has: countWords(after) };
	});
	const gained = new Map<string, number[]>();
	info.forEach(({ had, has }, j) => { for (const [w, n] of has) if (n > (had.get(w) || 0)) gained.set(w, [...(gained.get(w) || []), j]); });
	// One word is weak evidence, unless the changes hold it as often as before and only its place is new.
	const total = (key: 'had' | 'has', w: string) => info.reduce((sum, x) => sum + (x[key].get(w) || 0), 0);
	const moved = (w: string) => gained.get(w)?.length === 1 && total('had', w) === total('has', w);
	const out: Array<[number, number]> = [];
	info.forEach(({ before, has }, i) => {
		for (const line of before) {
			const parts = clauses(line);
			for (const part of parts) {
				const keys = keyWords(part), missing = keys.filter(k => !has.has(k));
				const found = new Map<number, number>();
				for (const k of missing) for (const j of gained.get(k) || []) {
					if (j === i) continue;
					found.set(j, (found.get(j) || 0) + 1);
					if (/\p{N}/u.test(k) ) out.push([i, j]); // a date or an amount that moved, alone or not
				}
				for (const [j, n] of found) if ((n * 2 >= missing.length && (n > 1 || missing.some(k => moved(k) && gained.get(k)![0] === j))) || (keys.length === 1 && parts.length === 1)) out.push([i, j]);
			}
		}
	});
	// Side by side, with only blank lines between: text gone from one and new text in another may be the same text.
	const unsure = (lines: string[], other: Map<string, number>) => lines.some(line => !isTrivial(line) && !isHeading(line) && share(keyWords(line), other) < 0.5);
	const gone = info.map(x => unsure(x.before, x.has)), fresh = info.map(x => unsure(x.after, x.had));
	for (let from = 0; from < ranges.length;) {
		let to = from;
		while (to + 1 < ranges.length && a.slice(ranges[to].end, ranges[to + 1].start).every(isTrivial)) to++;
		for (let i = from; i <= to; i++) if (gone[i]) for (let j = from; j <= to; j++) if (j !== i && fresh[j]) out.push([i, j]);
		from = to + 1;
	}
	return out;
}

/** Turns the ranges of a line diff into changes that are safe to use one without the other. */
export function matchChanges(a: string[], b: string[], diff: ChangedRange[]): ChangedRange[] {
	let ranges: ChangedRange[] = [];
	for (let i = 0; i < diff.length;) {
		let j = i;
		while (j + 1 < diff.length && a.slice(diff[j].end, diff[j + 1].start).every(isTrivial)) j++;
		const stretch = { start: diff[i].start, end: diff[j].end, from: diff[i].from, to: diff[j].to };
		if (i === j) ranges.push(stretch);
		else ranges.push(...pairBlocks(a, b, stretch).map(r => tighten(a, b, r)).filter(r => r !== null));
		i = j + 1;
	}
	for (;;) {
		const reach = ranges.map((_, i) => i);
		for (const [x, y] of ties(a, b, ranges)) { const lo = Math.min(x, y); reach[lo] = Math.max(reach[lo], x, y); }
		const merged: ChangedRange[] = [];
		for (let i = 0; i < ranges.length;) {
			let end = reach[i];
			for (let k = i; k <= end; k++) end = Math.max(end, reach[k]);
			merged.push({ start: ranges[i].start, end: ranges[end].end, from: ranges[i].from, to: ranges[end].to });
			i = end + 1;
		}
		if (merged.length === ranges.length) return ranges;
		ranges = merged;
	}
}
