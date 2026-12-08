/**
 * The tags chosen when the suggestion card first shows. New tags start unchosen; tags already in
 * the vault start chosen only when the reader turned that on in settings.
 */
export function initialTagSelection(
    suggestions: readonly { final: string; is_new: boolean }[],
    preselectExisting: boolean,
): Set<string> {
    return new Set(preselectExisting ? suggestions.filter((s) => !s.is_new).map((s) => s.final) : []);
}

/**
 * A tag already in the vault that a newly suggested tag probably means: the same last segment
 * ("project/launch" ~ "launch"), the same words in another order or case, or a near spelling.
 * Offered next to the new tag so the vault does not grow a second word for the same thing.
 */
/** The add button's label: how many tags it will add, or the plain label when none is chosen. */
export function addTagsLabel(count: number, chinese: boolean): string {
    if (chinese) return count ? `添加 ${count} 个标签` : '添加选中标签';
    return count ? `Add ${count} tag${count === 1 ? '' : 's'}` : 'Add selected tags';
}

export function closestExistingTag(tag: string, existing: readonly string[]): string | undefined {
    const norm = (value: string) => value.toLowerCase().replace(/[-_\s]+/g, '');
    const leaf = (value: string) => norm(value.split('/').pop() ?? value);
    const target = norm(tag);
    const targetLeaf = leaf(tag);
    let best: { tag: string; score: number } | undefined;
    for (const candidate of existing) {
        if (candidate === tag) continue;
        const value = norm(candidate);
        let score = Infinity;
        if (value === target) score = 0;
        else if (leaf(candidate) === targetLeaf && targetLeaf.length >= 3) score = 1;
        else if (Math.abs(value.length - target.length) <= 2 && target.length >= 4) {
            const distance = editDistance(value, target);
            if (distance <= (target.length >= 8 ? 2 : 1)) score = 1 + distance;
        }
        if (score < (best?.score ?? Infinity)) best = { tag: candidate, score };
    }
    return best?.tag;
}

function editDistance(a: string, b: string): number {
    const row = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i++) {
        let previous = row[0];
        row[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const kept = row[j];
            row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
            previous = kept;
        }
    }
    return row[b.length];
}
