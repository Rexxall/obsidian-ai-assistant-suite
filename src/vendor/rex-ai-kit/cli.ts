// Generated from rex-ai-kit 0.5.5. Do not edit here.
/**
 * Local agents: run the Claude Code or Codex CLI the user installed and signed in to.
 *
 * Rules (from the shared plan, decided 2026-11-12), enforced here:
 * 1. Run the user's own unmodified program; never bundle or download it.
 * 2. Never read, store or forward login data (~/.claude, ~/.codex are not touched).
 * 3. One request at a time, started by the user; no batches.
 * 4. The UI says "Claude Code on this computer", never "free with your subscription".
 *
 * Desktop only. Node modules are loaded lazily so the kit still loads on mobile.
 */
import { redact } from './http';
import { at, num, str } from './json';
import { AiError, type CompleteOptions, type CompleteResult, type Provider, type Usage } from './types';

export interface CliSpec {
	command: string;
	/** `{tmp}` is replaced with the system temp folder by the runner. */
	args: string[];
	stdin: string;
	/** Small files the runner writes into the temp folder before starting. */
	files?: { name: string; content: string }[];
	/** Folder to run in, made empty by the runner if missing. `{tmp}` as in args; default the temp folder. */
	cwd?: string;
}

/**
 * agy reads one NDJSON message per line on stdin; the prompt never goes on the command line, so
 * there is no length limit from the OS (Windows caps a command line at about 32k characters).
 * `--mode plan` holds back every tool that changes something, and allowNonWorkspaceAccess=false
 * refuses reads outside the work folder, which is an empty folder of its own. Measured 2026-12-01:
 * writes and shell commands did not run, a read outside the folder was refused.
 * Slash-command expansion stays on: turning it off also turns plan mode off.
 */
const AGY_FOLDER = '{tmp}/rex-ai-kit-agy';

/**
 * A short system prompt replaces each agent's long built-in one. Measured 2026-11-15:
 * Claude Code drops from ~3,900 to ~880 input tokens per call; Codex from ~28k to ~25k.
 */
export const DEFAULT_AGENT_SYSTEM = 'Do what the user asks and reply with the answer only. Do not use tools.';

/** Turn a request into the command line and stdin. Exported for tests. */
export function cliSpec(provider: Provider, o: CompleteOptions, exe: string): CliSpec {
	const turns = o.messages.map((m) => {
		if (typeof m.content !== 'string' && m.content.some((p) => p.type === 'image'))
			throw new AiError(`${provider.name}: images are not supported here. Pick an API provider for image input.`, 'bad-response', undefined, 'images', provider.name);
		const text = typeof m.content === 'string' ? m.content : m.content.map((p) => (p.type === 'text' ? p.text : '')).join('\n');
		return o.messages.length > 1 ? `${m.role === 'user' ? 'User' : 'Assistant'}: ${text}` : text;
	});
	const json = o.json ? '\n\nReply with a single JSON object and nothing else.' : '';
	if (provider.localAgent === 'claude') {
		const args = ['-p', '--output-format', 'stream-json', '--verbose', '--include-partial-messages', '--tools', '', '--no-session-persistence', '--setting-sources', 'project'];
		if (o.model) args.push('--model', o.model);
		args.push('--system-prompt', o.system || DEFAULT_AGENT_SYSTEM);
		return { command: exe, args, stdin: turns.join('\n\n') + json };
	}
	if (provider.localAgent === 'agy') {
		const args = ['--input-format', 'stream-json', '--output-format', 'stream-json', '--print=', '--mode', 'plan', '--settings', JSON.stringify({ allowNonWorkspaceAccess: false })];
		if (o.model) args.push('--model', o.model);
		// No system prompt flag: the instructions go first in the one message.
		const content = `${o.system || DEFAULT_AGENT_SYSTEM}\n\n${turns.join('\n\n')}${json}`;
		return { command: exe, args, stdin: JSON.stringify({ event: 'user', message: { role: 'user', content } }) + '\n', cwd: AGY_FOLDER };
	}
	const file = 'rex-ai-kit-codex-instructions.md';
	const args = ['exec', '--json', '--skip-git-repo-check', '--ephemeral', '-s', 'read-only', '-c', `model_instructions_file={tmp}/${file}`];
	if (o.model) args.push('-m', o.model);
	args.push('-');
	return { command: exe, args, stdin: turns.join('\n\n') + json, files: [{ name: file, content: o.system || DEFAULT_AGENT_SYSTEM }] };
}

/** What the runner folds the output lines into. */
export interface CliAcc {
	text: string;
	usage: Usage;
	stop?: string | undefined;
	error?: string | undefined;
	streamed: boolean;
	/** agy: the whole answer from the final result line, which wins over the streamed pieces. */
	finalText?: string | undefined;
	/** agy: the conversation id this run printed; null once two lines disagree. */
	conversationId?: string | null | undefined;
}

/** A conversation id as agy prints it. Anything else is never passed to a delete. */
const CONVERSATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Fold one JSON line of CLI output into the result; returns new text, if any. Exported for tests. */
export function applyCliLine(provider: Provider, ev: unknown, acc: CliAcc): string {
	const type = at(ev, 'type');
	if (provider.localAgent === 'claude') {
		if (type === 'stream_event' && at(ev, 'event', 'type') === 'content_block_delta' && at(ev, 'event', 'delta', 'type') === 'text_delta') {
			acc.streamed = true;
			return str(at(ev, 'event', 'delta', 'text')) ?? '';
		}
		if (type === 'result') {
			const u = (k: string) => num(at(ev, 'usage', k));
			acc.usage = { inputTokens: (u('input_tokens') ?? 0) + (u('cache_creation_input_tokens') ?? 0) + (u('cache_read_input_tokens') ?? 0), outputTokens: u('output_tokens'), cachedTokens: u('cache_read_input_tokens') };
			const isError = !!at(ev, 'is_error');
			const result = at(ev, 'result');
			acc.stop = isError ? 'error' : 'stop';
			if (isError) acc.error = str(result) ?? str(at(ev, 'subtype')) ?? 'error';
			// Without partial messages, the whole reply only arrives here.
			if (!acc.streamed && typeof result === 'string' && !isError) return result;
		}
		return '';
	}
	if (provider.localAgent === 'agy') {
		const event = at(ev, 'event');
		const id = str(at(ev, 'conversation_id')) ?? str(at(ev, 'result', 'conversation_id'));
		if (id !== undefined && acc.conversationId !== null) {
			if (!CONVERSATION_ID.test(id) || (acc.conversationId !== undefined && acc.conversationId !== id)) acc.conversationId = null;
			else acc.conversationId = id;
		}
		if (event === 'step_update' && at(ev, 'step_update', 'step_type') === 'agent_response') {
			const delta = str(at(ev, 'step_update', 'text_delta')) ?? '';
			if (delta) acc.streamed = true;
			return delta;
		}
		if (event === 'result') {
			const u = (k: string) => num(at(ev, 'result', 'usage', k));
			acc.usage = { inputTokens: u('input_tokens'), outputTokens: u('output_tokens'), cachedTokens: u('cache_read_tokens') };
			const status = str(at(ev, 'result', 'status'));
			const ok = status === 'SUCCESS';
			acc.stop = ok ? 'stop' : 'error';
			// An empty error field must still fail the run, or the streamed pieces would pass as the answer.
			if (!ok) acc.error = str(at(ev, 'result', 'error')) || (status ? `status ${status}` : 'failed');
			const response = str(at(ev, 'result', 'response'));
			if (ok && response) {
				if (!acc.streamed) return response;
				acc.finalText = response;
			}
		}
		return '';
	}
	if (type === 'item.completed' && at(ev, 'item', 'type') === 'agent_message') return (acc.text ? '\n\n' : '') + (str(at(ev, 'item', 'text')) ?? '');
	if (type === 'turn.completed') {
		acc.usage = { inputTokens: num(at(ev, 'usage', 'input_tokens')), outputTokens: num(at(ev, 'usage', 'output_tokens')), cachedTokens: num(at(ev, 'usage', 'cached_input_tokens')) };
		acc.stop = 'stop';
	}
	if (type === 'turn.failed' || type === 'error') acc.error = str(at(ev, 'error', 'message')) ?? str(at(ev, 'message')) ?? 'failed';
	return '';
}

/** What actually starts a process. Injected so tests never spawn anything. */
export interface CliRunner {
	/** Path of the program, or null when it is not installed where we look. */
	find(agent: 'claude' | 'codex' | 'agy', override?: string): Promise<string | null>;
	run(spec: CliSpec, onLine: (line: string) => void, signal?: AbortSignal): Promise<{ code: number; stderr: string }>;
	/** Delete one saved agy conversation by its exact id. Rejects when the agent did not confirm it. */
	deleteConversation?(exe: string, id: string): Promise<void>;
}

/** Delete the conversation this run made. Never throws: the answer matters more than the cleanup. */
async function cleanupConversation(provider: Provider, runner: CliRunner, exe: string, id: string | null | undefined, warn?: (message: string) => void): Promise<void> {
	// Said to the user, not only to the console: a copy of what was sent may still be on this computer.
	const tell = (message: string) => {
		console.warn(`[rex-ai-kit] ${message}`);
		// A failing notice must not stop cleanup or leave the agent marked busy.
		try {
			warn?.(message);
		} catch {
			// Already in the console.
		}
	};
	if (!id) {
		tell(`${provider.name} may have kept a copy of this request: no conversation id came back, so nothing was deleted. Run "agy conversations list" to check.`);
		return;
	}
	if (!runner.deleteConversation) return;
	try {
		await runner.deleteConversation(exe, id);
	} catch (e) {
		tell(`${provider.name} kept a copy of this request: deleting it failed (${e instanceof Error ? e.message : String(e)}). Run "agy conversations clean -y ${id}".`);
	}
}

let busy = false;

export async function completeCli(provider: Provider, o: CompleteOptions, runner: CliRunner | undefined, exeOverride?: string, warn?: (message: string) => void, userSignal?: AbortSignal): Promise<CompleteResult> {
	if (!runner) throw new AiError(`${provider.name} only works in Obsidian on a computer.`, 'bad-response', undefined, 'desktop-only', provider.name);
	const exe = await runner.find(provider.localAgent!, exeOverride);
	if (!exe) throw new AiError(`${provider.name}: not found on this computer. Install it and sign in once in a terminal, or set its path under Advanced.`, 'no-key', undefined, undefined, provider.name);
	if (busy) throw new AiError(`${provider.name}: another request is still running. Local agents run one request at a time.`, 'rate', undefined, 'busy', provider.name);
	busy = true;
	const acc: CliAcc = { text: '', usage: {}, streamed: false };
	let ran = false;
	let result: CompleteResult;
	try {
		const spec = cliSpec(provider, o, exe);
		ran = true;
		const { code, stderr } = await runner.run(
			spec,
			(line) => {
				let ev: unknown;
				try {
					ev = JSON.parse(line);
				} catch {
					return; // not a JSON line
				}
				const piece = applyCliLine(provider, ev, acc);
				if (piece) {
					acc.text += piece;
					o.onText?.(piece);
				}
			},
			o.signal,
		);
		if (o.signal?.aborted) throw new AiError('Cancelled', 'aborted');
		// Program output can carry credentials: redact it before cutting, so no key survives in pieces.
		if (acc.error) {
			const msg = redact(acc.error).slice(0, 300);
			throw new AiError(`${provider.name}: ${msg}`, /log ?in|auth|sign/i.test(acc.error) ? 'auth' : 'server', undefined, msg, provider.name);
		}
		// A non-zero exit is a failure even after some text: the answer may be cut off.
		if (code !== 0) {
			const msg = redact(stderr.trim().split('\n').slice(-3).join(' ')).slice(0, 300);
			throw new AiError(`${provider.name}: exited with code ${code}${msg ? ` (${msg})` : ''}`, /log ?in|auth|sign/i.test(msg) ? 'auth' : 'server', undefined, msg || undefined, provider.name);
		}
		// Every agent ends a finished turn with a final line (result / turn.completed); without it the text is partial.
		if (acc.stop === undefined) {
			throw new AiError(`${provider.name}: ended without a final result`, 'bad-response', undefined, undefined, provider.name);
		}
		if (provider.localAgent === 'agy') {
			const msg = redact(stderr.trim().split('\n').slice(-2).join(' ')).slice(0, 300);
			// The final result line is the only whole answer. Pieces streamed before a result without one
			// may stop mid-sentence, so they are never returned as if they were the answer.
			if (acc.streamed && !acc.finalText?.trim()) {
				throw new AiError(`${provider.name}: the answer may be cut off (the final result had no answer)${msg ? ` (${msg})` : ''}`, 'bad-response', undefined, 'cut-off', provider.name);
			}
			// agy ends a turn "successfully" with no text when it tried a tool that headless mode refuses.
			if (!(acc.finalText ?? acc.text).trim()) {
				throw new AiError(`${provider.name}: no answer${msg ? ` (${msg})` : ''}`, 'bad-response', undefined, msg || undefined, provider.name);
			}
		}
		result = { text: acc.finalText ?? acc.text, usage: acc.usage, stop: acc.stop };
	} finally {
		// Also after an error or a cancel: the agent may have saved the prompt already.
		try {
			if (ran && o.cleanupConversation && provider.localAgent === 'agy') await cleanupConversation(provider, runner, exe, acc.conversationId, warn);
		} finally {
			busy = false;
		}
	}
	// Cleanup can take a while; a cancel pressed meanwhile must still stop the caller from using the answer.
	// Only the user's cancel counts here: a time limit running out during cleanup does not throw away a finished answer.
	if ((userSignal ?? o.signal)?.aborted) throw new AiError('Cancelled', 'aborted');
	return result;
}

/**
 * Real runner over child_process. Obsidian started from the Dock has a short PATH, so common
 * install folders are searched too. Runs in the system temp folder so no vault files or
 * project instructions are picked up.
 */
export function nodeCliRunner(timeoutMs = 5 * 60 * 1000): CliRunner | undefined {
	const req = (window as unknown as { require?: (id: string) => unknown }).require;
	if (typeof req !== 'function') return undefined;
	let cp: NodeChildProcess, fs: NodeFs, os: NodeOs, path: NodePath, proc: { env: Record<string, string | undefined> };
	try {
		cp = req('child_process') as NodeChildProcess;
		fs = req('fs') as NodeFs;
		os = req('os') as NodeOs;
		path = req('path') as NodePath;
		proc = req('process') as typeof proc;
	} catch {
		return undefined;
	}
	const home = os.homedir();
	const dirs = [
		...String(proc.env.PATH ?? '').split(path.delimiter),
		path.join(home, '.local/bin'),
		path.join(home, '.claude/local'),
		path.join(home, '.npm-global/bin'),
		path.join(home, '.bun/bin'),
		'/opt/homebrew/bin',
		'/usr/local/bin',
		path.join(home, 'AppData/Roaming/npm'),
	].filter(Boolean);
	const env = { ...proc.env, PATH: Array.from(new Set(dirs)).join(path.delimiter) };
	return {
		find(agent, override) {
			const candidates = override?.trim() ? [override.trim()] : dirs.flatMap((d) => [path.join(d, agent), path.join(d, `${agent}.cmd`), path.join(d, `${agent}.exe`)]);
			for (const c of candidates) {
				try {
					fs.accessSync(c, fs.constants.X_OK);
					return Promise.resolve(c);
				} catch {
					// Not here; try the next folder.
				}
			}
			return Promise.resolve(null);
		},
		deleteConversation(exe, id) {
			if (!CONVERSATION_ID.test(id)) return Promise.reject(new Error(`not a conversation id: ${id}`));
			return new Promise((resolve, reject) => {
				// agy's own command, by exact id; an unknown id is an error there, never a pattern.
				cp.execFile(exe, ['conversations', 'clean', '-y', id], { env, encoding: 'utf8', timeout: 30_000, windowsHide: true }, (err, stdout, stderr) => {
					if (err) return reject(new Error((stderr || err.message).trim().slice(0, 300)));
					if (!/Deleted 1 conversation/.test(stdout)) return reject(new Error(`unexpected reply: ${stdout.trim().slice(0, 300)}`));
					// Only agy's own command deletes: it removes the conversation and keeps what agy promises to keep
					// (plans and other artifacts). The plugin never deletes files or folders itself.
					resolve();
				});
			});
		},
		run(spec, onLine, signal) {
			const tmp = os.tmpdir();
			for (const f of spec.files ?? []) fs.writeFileSync(path.join(tmp, f.name), f.content);
			const args = spec.args.map((a) => a.split('{tmp}').join(tmp));
			const cwd = spec.cwd ? spec.cwd.split('{tmp}').join(tmp) : tmp;
			if (cwd !== tmp) fs.mkdirSync(cwd, { recursive: true });
			return new Promise((resolve, reject) => {
				const child = cp.spawn(spec.command, args, { cwd, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
				let buf = '';
				let stderr = '';
				const kill = () => child.kill('SIGTERM');
				const timer = window.setTimeout(kill, timeoutMs);
				signal?.addEventListener('abort', kill, { once: true });
				child.stdout.setEncoding('utf8');
				child.stdout.on('data', (d: unknown) => {
					buf += String(d);
					let i: number;
					while ((i = buf.indexOf('\n')) >= 0) {
						const line = buf.slice(0, i).trim();
						buf = buf.slice(i + 1);
						if (line) onLine(line);
					}
				});
				child.stderr.on('data', (d: unknown) => {
					stderr = (stderr + String(d)).slice(-4000);
				});
				child.on('error', (e: unknown) => {
					window.clearTimeout(timer);
					reject(new AiError(`Could not start ${path.basename(spec.command)}: ${e instanceof Error ? e.message : String(e)}`, 'network'));
				});
				child.on('close', (code: unknown) => {
					window.clearTimeout(timer);
					signal?.removeEventListener('abort', kill);
					if (buf.trim()) onLine(buf.trim());
					resolve({ code: typeof code === 'number' ? code : -1, stderr });
				});
				child.stdin.end(spec.stdin);
			});
		},
	};
}

/** The few Node APIs the runner touches, typed here so the kit needs no Node typings. */
interface NodeStream {
	setEncoding(enc: string): void;
	on(event: string, fn: (arg: unknown) => void): void;
}
interface NodeChild {
	stdout: NodeStream;
	stderr: NodeStream;
	stdin: { end(data: string): void };
	kill(signal: string): void;
	on(event: string, fn: (arg: unknown) => void): void;
}
interface NodeChildProcess {
	spawn(cmd: string, args: string[], opts: Record<string, unknown>): NodeChild;
	execFile(cmd: string, args: string[], opts: Record<string, unknown>, cb: (err: Error | null, stdout: string, stderr: string) => void): unknown;
}
interface NodeFs {
	accessSync(path: string, mode: number): void;
	writeFileSync(path: string, data: string): void;
	mkdirSync(path: string, options: { recursive: boolean }): unknown;
	constants: { X_OK: number };
}
interface NodeOs {
	homedir(): string;
	tmpdir(): string;
}
interface NodePath {
	join(...parts: string[]): string;
	basename(p: string): string;
	delimiter: string;
}
