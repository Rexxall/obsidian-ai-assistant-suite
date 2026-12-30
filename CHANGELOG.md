# Changelog

## 1.12.4

- **An answer that stops at the length limit is no longer used.** Before, half a note could reach the preview, and applying it dropped the rest. Now you are told, and nothing changes; run the action on a selected part or split the note.
- **Settings changed during a run no longer change that run.** A custom action set to preview still ends in a preview, a batch keeps the steps it started with, and a backup service you turn off meanwhile gets nothing.
- **Only the steps you chose are suggested.** Titles, tags or folders the model adds on its own are left out, so *Accept all* cannot write them.
- **Closing the sidebar during a run is safe.** A result that was already appended or saved is no longer reported as failed, and a batch goes on.
- Settings that cannot be read are never overwritten: the file is copied first, and your settings come back when the file is whole again.
- The batch file picker follows the filter on screen after you change its type, and folder names with brackets or dots match as written.
- Recommended models are up to date: Claude Sonnet 5.6, Claude Opus 5.6 and GPT-6.2 Sol. When a service lists a newer version of a recommended model, that one is recommended instead. A model you already chose stays as it is.

## 1.12.3 — 2026-12-26

- **Using only some changes no longer loses text.** Changes are now matched by their content instead of by blank lines. When text moved, or a match is not clear, the parts are offered as one larger change.
- **Notes with `$$` formulas or `$&` are sent as written.** Before, dollar signs were changed on the way to the model, which broke formulas and made furigana fail.
- **Generating again repeats only what the first run sent.** If you had selected a passage, only that passage is sent. If it has changed or appears more than once, nothing is sent and you are asked to select it again.
- **Text you turned down stays out** when you accept suggestions from a later run. You can still restore it by hand.
- *Undo last change* now takes back the note that was changed last, and after an undo the number of changes shown is the number that gets written.
- The compare view shows text between two `---` lines, and no longer calls added text a removal.
- **Properties are kept whole and no longer sent along** when you tidy, add readings, or ask for folders, titles or properties, also when a value contains `---`. Tag suggestions still read the whole note.
- Actions no longer run on canvases and other files that are not Markdown notes; appending to a canvas could break it. Custom actions that only use selected text and show the result in the panel still work.

## 1.12.2 — 2026-12-26

- **Importing a backup keeps undo and redo in step.** An edit that is still applied is no longer offered for redo, and one you undid is no longer offered for undo; missing steps are added in order.
- When a program on this computer fails, the message says so in your language instead of showing a made-up HTTP error. An answer that was cut off is explained in your language too.
- The READMEs say which custom actions write without a preview: those set to append or to create a note.
- **Errors from Claude Code, Codex and Antigravity (agy) no longer show keys or passwords** that the program printed. An agy run that ends without a full answer now fails with a clear message instead of being used.

## 1.12.1 — 2026-12-11

- **Antigravity (agy) answers come back whole, and leftovers are shown.** The full answer from agy's final line is used instead of the pieces streamed before it; an answer that arrives just before the time limit is kept even if cleanup runs past it; and when agy keeps a copy of a request (no conversation id came back, or deleting it failed), a notice says so with the command to remove it, instead of only the developer console.
- **Antigravity (agy) on this computer, safer:** only agy's own cleanup command removes the conversation a request made, so the plans and other files agy keeps are no longer deleted; pressing Cancel while that cleanup runs now cancels; and a run that stops early (an error exit, or no final answer) is reported as a failure instead of being used as a complete answer. That last rule covers Claude Code and Codex on this computer too. Picking a listed model also closes the box of a model typed earlier, so typing there can no longer change it.

- **Importing a backup keeps undo in order.** Records from the backup are merged with this vault's by their time, so *Undo last change* still undoes the latest edit, and a record already here is never added twice (it used to be when its fields were in another order). A settings file without connections, such as some other plugin's JSON, no longer resets or changes this device's connections. This vault's own records all stay; records from a backup fill only the room left under each list's limit (in 1.11 a backup's records replaced this vault's).
- **A chosen "Use the CLI's default" stays chosen.** After *Reset settings*, an empty Claude Code, Codex or Antigravity model is kept empty on reload instead of turning into the plugin's cheap pick. A backup saved by 1.11 or earlier keeps meaning the cheap pick (Claude Code: `haiku`) as soon as it is imported, not only after a reload.
- **Tag suggestions stay inside the allowed tag roots:** the closest existing tag offered next to a new one comes only from allowed roots, and the allowed roots are checked again right before tags are written.
- **Tag chips show what will be added:** two new tags swapped to the same existing tag become one chip, so unticking it no longer leaves another chip looking chosen.
- **Faster on large vaults:** tag suggestions no longer read every note's metadata on each lookup to find the example note; the vault is looked through once a session. Tags the example note has in its text, not only in its properties, are left out too.
- A service with no model chosen and no default of its own (Ollama, LM Studio, Other) is no longer sent a request with an empty model; you are asked to choose one, as *Test* already did. *Test* waits as long as a real request for Claude Code, Codex and Antigravity, and when the program is not installed it says so instead of asking for an API key. With *Use the CLI's default*, the empty helper model field says *Main model*.
- Antigravity conversations are deleted when they end as far as the program allows: if a run is cancelled before Antigravity reports the conversation, or its own cleanup fails, that conversation stays under `~/.gemini/antigravity-cli` and the console says so. *Connect an AI service* now waits up to three seconds for the Connections page before staying on the settings index.

## 1.12.0 — 2026-12-10

- **AI model picker.** A model you pick from the list is saved, so Test and requests use the model the menu shows. With no model chosen the menu says *Choose a model*; for Claude Code, Codex and Antigravity on this computer it says *Use the CLI's default*, and then no model is passed, so the program picks its own. Up to 1.11 an empty model there was sent as the plugin's cheap pick (Claude Code: `haiku`); settings saved before this version get that model written in once, so they keep calling the same model. Antigravity keeps each conversation, note text included, under `~/.gemini/antigravity-cli`; the plugin deletes the one each request made once it ends. Opening settings never changes a saved model. Gemini through Antigravity (agy) on this computer is now one of the services that need no key (desktop only).
- **Tag suggestions in two groups:** *Suggest tags for the current note* lists tags your vault already uses (with how many notes use each) apart from new ones, and puts the closest existing tag next to a new tag — `launch` shows `≈ project/launch`, and one click uses that instead. Nothing starts selected; *Settings → Tag suggestions → Pre-select existing tags* selects the existing ones for you. New tags are never selected for you. The add button says how many tags it will add and stays off until you choose one. Chosen tags are tinted, and tag chips keep a focus ring when you move with the keyboard.
- **Accept suggestions in any order:** accepting the text first no longer makes the title, tags and folder suggestions out of date. Before, they could only be accepted with *Accept all* or before the text.
- **The example note's tags stay out of your suggestions:** after trying the example, its made-up tags (`example/moving`, `example/todo`) are no longer offered as tags your vault already uses, counted, or shown as the closest existing tag.
- **Connecting a service takes one click:** *Connect an AI service* in the panel, and the line above *Generate suggestions* when nothing is connected, open *Settings → Connections* directly instead of the plugin's settings index.
- With a single configuration, *Connections* no longer shows the delete and priority buttons, which did nothing until there is a second one.
- **Importing an old backup keeps this vault's records:** processing history, merge drafts and undo records already here stay; the backup only adds what this vault does not have.
- **A results export is refused as settings:** picking the file made by *Export results* in *Import settings* says which file to pick and changes nothing, instead of resetting settings to their defaults.

## 1.11.0 — 2026-12-08

- **Your edited prompts survive updates.** When you have changed a built-in prompt and a new version of the plugin ships a new default for it, your text is kept and settings mark the prompt *Default updated*. *Compare* shows your changes and the new default's changes side by side; then *Use new default* (replaces your text), *Edit merged* (a draft that combines both, with any clash marked for you to settle) or *Keep mine*. A prompt you edited without a newer default can be compared with the default too.
- Dialogs set their own text colour, so dark themes no longer leave dark text on a dark background (the batch file picker was the worst case).

## 1.10.0 — 2026-12-03

- **See what tidying changed, change by change:** the review compares the tidied text with the original one change at a time, old above new, and you choose which changes to use. Property, blank-line and table changes are shown plainly; once text is written the compare locks, and text with no change chosen is left alone.
- **Each device picks its own first configuration:** a Mac can use a model on the computer while a phone uses a cloud service. The choice stays on the device and is not synced; backups still follow the ticks in settings. The send order shows as a chain of names, so you can see who gets the note if the first one fails.
- **Clearer about where notes go:** only addresses on this computer count as local; any other address is named with its host and port before sending, and user names or passwords in an address are never shown. A model on this computer stays first after a cloud backup answers once.
- **Batches say what they will send first:** batch runs from the command palette and *Choose several files* list how many notes, how large and to whom before starting. *Stop* now stops the current note too, and a batch stopped part-way is not reported as finished.
- **Furigana adds readings only:** the rest of the note, including existing ruby, brackets, code blocks and the `---` at the top, comes back unchanged, so a note can no longer lose its body in reading view.
- **Review only the latest run:** a note's review shows only its newest run and closes once every part is decided. Suggestions made for an older version of the note are marked, with a button to generate them again from the current text.
- **Model picker fixes:** a model picked from the list is saved, the manual box closes when a listed model is chosen and gets focus when opened, and no model is shown when none can be used. With several configurations, the helper model comes from the configuration actually used.
- **Exported settings leave note history out,** and importing settings keeps this vault's records and merge drafts.
- **Interface language everywhere:** recent items, quick action names and result cards follow the interface language.
- **Easier to read and tap:** secondary text and accent links reach 4.5:1 contrast, solid accent fills are darker in dark mode, there is one solid accent per screen, review fields keep their padding whatever other plugins do to inputs, and on phones the sticky review bar no longer covers the row above it and leaves room for the safe area.
- Settings drop three lines of explanation that the layout already shows; the key row is hidden for services that need no key.

## 1.9.2 — 2026-11-17

- **Stop works in batch tidy:** pressing *Stop* during a batch now stops it after the current note; suggestions already made stay in the list.
- **Fewer review warnings:** the code is now typed TypeScript, so the community scorecard has nothing to flag as unsafe. Nothing changes in use.
- **File picker fixes:** in *Batch tidy → Choose several files*, ticking a file or a folder no longer stops with an error, the folder's tick follows what is chosen, and ticked files stay ticked after you filter the list.
- **Small fixes:** if the AI sends something other than a title and summary, the review leaves that row out instead of offering an empty title; *Reset settings* and *Delete* use Obsidian's red button style.

## 1.9.1 — 2026-11-17

- **Passes the community review:** the panel and the workbench are created the way Obsidian's review asks, so 1.9.0's features can reach the plugin directory. Nothing changes in use.

## 1.9.0 — 2026-11-16

- **Merge two notes into a draft:** pick two notes (command palette, the file menu, or right-click two selected notes) and get one new note beside the first. Contradictions come first, each with both passages and a one-line note from the AI on what differs; then what both notes say, and what only one of them has. Every passage is copied word for word, and its source is named. The two notes are never changed. You see what will be sent and where before anything goes out, and a preview before the note is created. *Undo the last merge draft* moves it to the trash, unless it was edited or another note already links to it. Notes with footnotes, empty notes and pairs over 60,000 characters are named and stopped before sending.
- **One AI layer shared with the other plugins:** providers, keys and models now use the same settings group as AI Accounting and Japan Work Secretary. OpenAI and Anthropic are new, along with OpenRouter, LM Studio, Claude Code and Codex on this computer, and any OpenAI-compatible server. The model list comes from the provider when you press *Check* or *Refresh list*; nothing is fetched when settings open.
- **Settings move over by themselves:** each configuration's provider, address, model and key name become the new form on first start. Official addresses are dropped, proxies and local ports are kept, and a key from before 1.7 still in the settings file is moved into the Keychain without overwriting another plugin's key. Names the old version gave by itself, such as "Deepseek", now follow the provider. A fresh install uses the first provider whose key is already in the Keychain (Anthropic, OpenAI, DeepSeek, then the others), with its cheaper model.
- **Errors say what to do next:** a failed run keeps the reason even after backups were tried, so the panel can say what happened, link the provider console, and offer *Open settings* when a setting has to change or *Generate again* when waiting is enough.
- **Journal look and serif number:** *Settings → Look* switches between the standard look and the journal look; the count on *Accept all* can be set in a serif italic.
- **Smaller fixes:** the example note is now a moving plan; the chosen segment stands out in dark themes.

## 1.8.1 — 2026-11-11

- **Vault rules:** a new settings section. *Standing notes for the AI* are sent with every request, for example how titles are named. *Allowed tag roots* drops suggested tags outside the roots you list. *Keep only the child tag* never suggests a tag together with its parent. *Existing folders only* drops folder paths the model invents.
- **Fill in missing properties:** YAML you write once in settings, optionally limited to chosen folders. When properties are applied, only the fields a note lacks are added, and the review lists each one.
- **Rename to the title by default** ticks *Also rename the file to the title* in the review, and the review shows the rename as its own row.
- **Style classes:** the review can offer a `cssclasses` value for notes in card folders and for old notes by age, and can put the one-line summary in a subtitle span on the first line. The class names come from your theme; all are empty by default.
- **Load example leaves your notes alone.** If a note of yours has the example's file name, the example is written beside it with a number, and *Remove example* trashes only a note that carries the example flag.

## 1.8.0 — 2026-11-05

- **Keys in secret storage:** API keys move out of the plugin's settings file into Obsidian's Keychain, its secret storage (Obsidian 1.11.4 and later; the plugin already needs 1.13). Each configuration now picks a key by name. Keys you saved before are moved on first start, under names other plugins can share, such as `deepseek-api-key`; if another plugin already keeps a different key under that name, this plugin uses its own name instead. Afterwards `data.json` holds no key. Keys no longer sync with the vault: on another device, choose the key again.
- **Directory review:** the old code that moved history out of the browser's local storage is gone; history has lived in plugin data since 1.3.
## 1.7.1 — 2026-11-03

- **English prompts:** with an English interface, the built-in prompts sent to the model are in English, and titles and summaries come back in the note's own language. A prompt you edited is sent as written, and tag translation still uses the target language set in settings.
- **Releases:** built and published by a GitHub workflow when a version tag is pushed, with a build attestation for `main.js`, `manifest.json` and `styles.css` that `gh attestation verify` can check. CI runs lint, tests and a build on every push and pull request.

## 1.7.0 — 2026-11-02

- **Backups after upgrading:** settings from before backup permission existed get one question on first load: keep sending to the other configurations when the main one fails, or only use the main one. New configurations are never backups until you tick them.
- **Test connection:** the result shows address, key and account, model and parameters as separate checks, so you can see which one failed. A rejected request parameter (HTTP 400) is now its own case, and a key inside an address is masked in error details.

## 1.6.3 — 2026-10-30

- **Settings:** shorter. Descriptions that only repeated a setting's name are gone; the ones left say what you cannot see, such as cost, syncing, defaults and which setting wins. Compact sidebar and next-note now sit under their own *Sidebar* heading.
- **README:** shorter, with the development notes moved to CONTRIBUTING.md.

## 1.6.2 — 2026-10-30

- **Directory review:** no duplicate CSS properties left; the look is unchanged.

## 1.6.1 — 2026-10-30

- **Directory review:** no CSS warnings left in the community directory scorecard. The stylesheet no longer uses `!important`, `all` or `:has`, and `column-gap` became `gap`. Settings rows mark the last row of each group with a class instead of `:has`, and the sidebar marks its pane instead of `:has`; reduced motion still switches every animation off. Buttons, fields and settings look the same, checked by comparing the computed style of every control and screenshots in light and dark.
- **Lint:** `npm run lint` now also runs Stylelint with the directory's CSS checks, so a release with one of these warnings fails before it ships.

## 1.6.0 — 2026-10-30

- **Providers:** provider, API URL, model and key are separate fields. Presets for DeepSeek (now the default for new installs), Qwen (Alibaba Cloud Model Studio), SiliconFlow, Kimi and Zhipu GLM fill in the official address and common models; leave the address empty to use it. Older "OpenAI-compatible" configurations that point at one of these hosts are recognised as that preset, with address, model and key unchanged.
- **Test connection:** tells apart a missing key, a rejected key (401/403), no balance or quota, rate limiting, an unknown model name, a wrong address, a timeout or network failure and a provider error, each with one next step and a link to the provider's key page where it helps. The setting says beforehand that one short line is sent and may cost a tiny amount.
- **Diagnostics:** *Copy diagnostics* gives versions, provider, host, model, whether a key is set and the last test result, without the key, the full address or note text. Provider error messages are scrubbed of anything that looks like a key, and raw AI answers are no longer printed to the console.
- **First run:** with no AI connected, the sidebar offers **Load example**: a note marked as a demo with pre-written suggestions that can be ticked, applied and undone without any network. Also available as a command; the demo note can be deleted from its banner.
- **Empty states:** not connected, no note open, working, nothing suggested and failed each say what happened and offer one next step. A failed run shows the kind of failure (for example out of quota) instead of the raw response.
- **Progress and cancel:** one-click runs show "Step n of m" in the notice and the sidebar banner and can be cancelled; after cancelling, the note is untouched and *Generate again* is offered.
- **Shrink warning:** when tidied text is much shorter than the original, the review card and the checklist say how much shorter and ask you to read it through before applying.
- **English interface:** every part of the interface, including errors, notices and empty states, follows Obsidian's language (Chinese, or English for every other language). Prompts sent to the model are unchanged. New installs in English do not translate long tags into Chinese.
- **Settings alignment:** headings, notes, row text and buttons share one left edge, and controls one right edge. The configuration picker and its four buttons are one card, without the extra divider; a custom action's rows no longer sit inside a second padding.
- **Toggles:** the switch thumb sits 2px from every edge when off, on and pressed. Sizes now go through Obsidian's own toggle variables instead of overriding the thumb's position, and pressing stretches the thumb sideways inside the track (from the left edge when off, from the right when on) instead of growing past it. On release it turns round before it slides; with *Reduce motion* there is no animation.
- **README:** English and Chinese versions with new screenshots, a data-flow table (what is sent, to whom, where the key is stored, other devices) and plugin and model costs listed separately.

## 1.5.0 — 2026-10-29

- **Local models:** new provider *Local model (Ollama, LM Studio)*. No API key needed; notes never leave the computer. Defaults to Ollama's address.
- **Only existing tags:** a tagger setting that limits suggestions to tags already in the vault. The result is filtered against the vault's tags afterwards, so no new tag slips through even if the model ignores the rule.
- **Batch send summary:** before a batch runs, the plugin says how many notes and how much text will be sent, and to which configuration first and which ones after it if it fails; local models are marked as staying on the computer.
- Every request goes through Obsidian's `requestUrl` (no CORS problems, works on mobile). Answers no longer stream in piece by piece; the result appears when it is complete.
- Settings follow the Obsidian guidelines: native section headings instead of HTML headings, no page title, no inline styles, Obsidian confirmation dialogs instead of the browser's `confirm()`.
- **New look:** an Apple-style glass interface, shared with the author's other plugins. Sidebar, cards and settings are solid grouped lists; the sidebar header and every dialog are glass. Buttons are capsules, the sidebar's two views and the settings pages are segmented controls, the main action sits on the right in the accent colour, destructive buttons only turn their text red. The old cream and sage palette is gone; everything follows the theme's colours and accent, and *Reduce transparency*, *Increase contrast* and *Reduce motion* are respected.
- **Backups need your consent:** each configuration has *Allow as backup* (off by default). When the main service fails, the request goes only to ticked configurations; with none ticked it stops and says which step failed, instead of sending the note to another provider. The batch summary says a local model keeps notes on the computer only when no cloud backup is ticked, and otherwise names the cloud services a note may reach.
- **Review checklist:** after a note's suggestions are ready, a sheet lists tags, each changed property, the folder move and the body text as separate rows with *New / Changed / Move* labels; untick any row and *Apply N items* writes only the rest. Unticking the title also skips renaming the file.
- Sidebar: the file card shows a file icon, the secondary entries (history, batch, custom actions, settings and more) moved into a "…" menu, and the prepare page lists the last few processed notes.
- Commands have plain names without the plugin prefix and follow Obsidian's language (Chinese or English); default hotkeys removed.
- All `innerHTML` replaced with DOM helpers; folder names in two file pickers were inserted without escaping and are now plain text.
- Removed an optional `require('../obsidian-utils/dist')` that looked outside the plugin folder; 78 inline style assignments moved to CSS classes; timers use `window.setTimeout`.
- Source moved to `src/main.js` with ES imports; `npm run build` (esbuild, not minified) produces the release `main.js`, which is no longer committed. Passes the official `eslint-plugin-obsidianmd` rules with no errors; unused code (two old file pickers) removed and English jargon in the Chinese interface (Apply, Fallback, Action, Prompt) replaced.
- Settings: the configuration picker no longer shows blank and the priority no longer reads #0 when the saved active configuration is missing; delete and reorder act on the configuration shown.
- With *Increase contrast*, hints and placeholders are shown at secondary strength.
- Settings use Obsidian's settings pages (1.13): four pages (models, processing, actions and prompts, backup) that show up in settings search.
- Upgrading keeps everything from 1.3.x: one-service settings from before 1.3 become a configuration with the same key and model; all configurations, history, counters and prompts carry over. The old default address and an author-specific ignored folder are gone from the defaults.
- Minimum Obsidian version is now 1.13.0.

## 1.4.0 — 2026-10-25

- New sidebar: choose what to do for the current note, then review one proposal as a full-note preview with change-by-change toggles.
- Batch results are reviewed one note at a time.
- Every AI request has a timeout; after a provider fails, the one that answered last is tried first next time.
- Removed debug output; processing history is stored in plugin data only.
- README, LICENSE and changelog for the first public release; design notes moved to `docs/`.

## 1.3.7 — 2026-09-19

- Clear current-note, start and review areas in the sidebar; connection and usage details folded away.
- Apply, undo and redo compare the note's current content first and stop if it changed.
- HTML escaping for file names, folders and prompt previews.

## 1.3.6

- File-selection dialog redesigned; prompt editor with Markdown preview; processing history kept in plugin data.
