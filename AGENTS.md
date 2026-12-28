# Notes for coding agents

Read [CONTRIBUTING.md](.github/CONTRIBUTING.md) first for setup and the checks. This page lists the rules a change must keep that the code does not make obvious.

Keep the repository root to what a visitor or a tool needs there: source in `src/`, tests in `tests/`, scripts and tool configuration in `tools/`, documents in `docs/`.

## Before you call a change done

Run what CI runs (`.github/workflows/ci.yml`) and get exit code 0 from each:

```bash
npm ci
npm run lint                         # tsc --noEmit, eslint src, stylelint styles.css
npm test                             # builds main.js, then node --test tests/*.test.cjs
node tools/docs-sync.mjs --check   # README version facts match manifest.json
npm run build
```

The tests sit in `tests/` and most of them run the built `main.js` in a sandbox, so build before running one on its own. Add or update a test for every behaviour change.

## Generated or shared code: do not edit by hand

- `src/vendor/rex-ai-kit/` is generated from the upstream rex-ai-kit library ("Do not edit here"), and so is the block between `/* ---- src/vendor/rex-ai-kit/rex-ai-kit.css` and `/* ---- end rex-ai-kit.css ---- */` in `styles.css`. Describe a needed change in an issue instead.
- `styles.css` opens with the glass kit and ends with the signature layer; both are shared verbatim with sibling plugins. Put plugin rules in the *AI Assistant Suite* section.
- `src/prompt-defaults-shipped.ts` records hashes of every default prompt that has shipped. When you change a default prompt, run `npm run build && node tools/record-prompt-defaults.mjs`; a test fails until you do. Never remove a hash: older settings files rely on it.
- Text between `<!-- DOCS-SYNC:START … -->` and `<!-- DOCS-SYNC:END -->` in the READMEs is written by `node tools/docs-sync.mjs`.
- `main.js` and `dist/` are build outputs and are not committed.

## Releases belong to the maintainer

Do not change `version` in `manifest.json`, `package.json`, `package-lock.json` or `versions.json`, and do not create or push tags. A pushed tag starts `.github/workflows/release.yml`.

## Speed

- Median `onload` must stay under 50 ms, and no child process (local CLIs) may start before the layout is ready; `npm run measure:startup` checks both (see CONTRIBUTING). Anything that can wait goes in `onLayoutReady` or runs on first use.
- Handlers on `metadataCache` `changed`, file menus and other workspace events do one small check and return. Do not re-render a whole view from them.
- Register events, DOM listeners and intervals with `registerEvent`, `registerDomEvent` and `registerInterval`.
- No `:has()` on large containers; scope CSS to the plugin's own classes.

## User notes and settings

- Note reviews and diff previews write only when the user applies them. For edits to existing text, use `applyContentChange` / `guardedWrite` in `src/main.ts` to check the expected text and keep an undo snapshot. Never use `vault.modify`.
- Two custom action modes write without a preview. `append` uses `applyContentChange` with the latest text, including edits made during generation. `new-note` uses `vault.create` at a unique path and leaves the source note alone.
- Move and rename with `app.fileManager.renameFile`, edit tags with `app.fileManager.processFrontMatter`, delete with `app.fileManager.trashFile`.
- API keys live in Obsidian's Keychain (`app.secretStorage`). Never write a key to `data.json`, a note or a log.
- A note is sent to a second AI service only when that service has `allowFallback` turned on. Keep it that way.
- Settings from 1.3.x on must still load. Change `migrateLegacySettings` / `normalizeSettings` with a case in `legacy-settings.test.cjs`, using made-up values.
- A change that sends more of a note, or sends it somewhere new, must update *Where your data goes* in all three READMEs.

## Interface

- Colours, radii and spacing come from Obsidian's CSS variables. Respect `prefers-reduced-motion`.
- Do not open modals at startup or after an update. The one existing exception is the one-time question about fallback services (`askAboutBackups`), because it decides where notes are sent; do not add another.

## Languages

- The interface is Chinese when Obsidian is set to Chinese and English otherwise. Note the argument order: `tr('中文', 'English')` in `src/shared.ts`, Chinese first. Strings of the shared AI layer live in `src/vendor/rex-ai-kit/i18n.ts`.
- Default prompts exist in Chinese and English; change both.
- The READMEs and `docs/troubleshooting*.md` exist in English, Chinese and Japanese. Change all three together.

## Never commit

`data.json`, `.env`, real notes or API keys. Use made-up data in tests and screenshots.
