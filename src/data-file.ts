import type { DataAdapter } from 'obsidian';

/**
 * What data.json holds right now. Obsidian's loadData() never throws: it gives null when there is no file and undefined
 * when the file is there but empty, half written or otherwise unreadable. The two must not be mixed up, or a save made
 * while a sync tool is still writing would replace the file with what this device has.
 */
export type DiskRead =
    | { state: 'ok'; data: object }
    | { state: 'missing' }
    | { state: 'unreadable' };

/** A sync tool is usually done within a second. */
const RETRY_AFTER = [100, 300, 600];

const isData = (value: unknown): value is object => !!value && typeof value === 'object' && !Array.isArray(value);

/** Reads data.json, trying again for about a second when it cannot be read or, with `expected`, when it is gone. */
export async function readDataFile(load: () => Promise<unknown>, expected: boolean): Promise<DiskRead> {
    for (let attempt = 0; ; attempt++) {
        const value = await load().catch(() => undefined);
        if (isData(value)) return { state: 'ok', data: value };
        const missing = value === null;
        if (attempt === RETRY_AFTER.length || (missing && !expected)) return { state: missing ? 'missing' : 'unreadable' };
        await new Promise(resolve => window.setTimeout(resolve, RETRY_AFTER[attempt]));
    }
}

/**
 * Before a file that stays unreadable is written over, its bytes are copied beside it. `backup` is the copy's path, or
 * empty when the file held nothing. Still 'unreadable' when it cannot be copied: then it must be left alone.
 */
export async function setAside(adapter: DataAdapter, dir: string, day: string): Promise<DiskRead | { state: 'aside'; backup: string }> {
    const path = `${dir}/data.json`;
    try {
        if (!(await adapter.exists(path))) return { state: 'missing' };
        const bytes = await adapter.readBinary(path);
        const text = new TextDecoder().decode(bytes);
        if (!text.trim()) return { state: 'aside', backup: '' };
        try {
            // Whole again since the last try.
            const value: unknown = JSON.parse(text);
            if (isData(value)) return { state: 'ok', data: value };
        } catch {
            // Not JSON: that is why it is copied.
        }
        let backup = `${dir}/data-unreadable-${day}.json`;
        for (let n = 2; await adapter.exists(backup); n++) backup = `${dir}/data-unreadable-${day}-${n}.json`;
        await adapter.writeBinary(backup, bytes);
        return { state: 'aside', backup };
    } catch {
        return { state: 'unreadable' };
    }
}

/** Today in local time, for the name of the copy. */
export function localDay(now = new Date()): string {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
