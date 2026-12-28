<p align="right"><a href="README_zh.md">中文</a> · <a href="README.ja.md">日本語</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.png">
  <img src="assets/readme/hero-light.png" width="100%" alt="AI Assistant Suite. Messy note in, tidy note out. Nothing is written until you apply it. Beside it, a tidied note on a sheet of paper, framed in black and crossed by a red pen line.">
</picture>

<p align="center"><a href="https://community.obsidian.md/plugins/ai-assistant-suite"><b>Install from Obsidian</b></a> · <a href="https://rexxall.github.io/#ai-assistant-suite">See how it works</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/demo-dark.svg">
  <img src="assets/readme/demo-light.svg" width="100%" alt="Three steps in AI Assistant Suite: a messy note; suggested title, tags, folder and text changes, each with Apply; the tidied note with headings and a to-do list.">
</picture>

## Start in three steps

1. Install **AI Assistant Suite** from *Settings → Community plugins → Browse* and enable it.
2. Open the assistant (anchor icon in the ribbon; the lightning icon next to it generates suggestions for the open note straight away). Not connected yet? Click **Load example** (also a command): a demo note with pre-written suggestions, no network and no cost, so you can try applying, leaving out and undoing.
3. To use your own notes, open *Settings → AI Assistant Suite → Connections*: choose a provider (preselected: the first one whose key is already in the Keychain, otherwise DeepSeek), choose or create a key, keep the suggested model, and press **Test** to check the connection. Then open a note, pick what you want done and choose **Generate suggestions** to begin.

**Needs** Obsidian <!-- DOCS-SYNC:START min -->1.13<!-- DOCS-SYNC:END -->+ on desktop or mobile, and an API key, a local model, or Claude Code or Codex signed in on your computer. **Costs** nothing for the plugin; the model is paid to your provider by usage, and a local model has no API fee.

## Everything else

<details>
<summary><b>Use it from your AI agent</b></summary>

[`skills/ai-assistant-suite/`](skills/ai-assistant-suite/) contains instructions for using this plugin from an agent.
Copy the whole folder into `~/.claude/skills/` for Claude Code or `~/.codex/skills/` for Codex.
In Obsidian desktop, enable **Settings → General → Command line interface**.

</details>

<details>
<summary><b>Something not working?</b></summary>

Something not working? [Copy a fix-it prompt](docs/troubleshooting.md) for your AI assistant.

</details>

<details>
<summary><b>How it works</b></summary>

Ask an AI to suggest a title, summary, tags, a folder and tidier text for the note you are on. These suggestions only change your note when you apply them. You can undo each change.

1. Under *Tidy*, choose what you want for the open note: title and summary, tags, folder, tidy text or furigana for Japanese. Then **Generate suggestions**.
2. Under *This note*, each part is one row. Open a row to edit it or leave it out; **Apply** writes that part and **Accept all** writes every part you kept.
3. **Compare** sets the tidied text against the original, change by change, old above new. Turn off any change you do not want; only the ones you keep are written.
4. If the note changed after the suggestions were made, nothing is written and you can generate again from the current text. Every applied note can be undone. For a folder, run a batch and review the results one note at a time.

For custom actions, *Change preview* waits for you to apply the result. Two output modes write without a preview. *Append to current note* adds the result after the latest text, including edits you made while waiting. *Create new note* saves the result in a separate note.

![Before and after: the tidied text compared with the original change by change, beside the note assistant's rows for title, tags, folder and text](docs/screenshots/hero.png)

*Suggest tags for the current note* lists the tags your vault already uses, with how often each is used, apart from new ones. When a new tag is close to an existing one, the existing tag sits next to it; one click takes that instead. Nothing starts selected; turn on *Pre-select existing tags* in settings to have the existing ones selected for you.

![Tag suggestions: planning and admin already in the vault, moving and Tasks new, with the existing tag task offered next to Tasks](docs/screenshots/tags.png)

*Merge the current note with another into a draft* (also in the file menu, or right-click two selected notes) writes one new note beside the first: contradictions first, each with both passages, then what both notes say and what only one has. Every passage is copied word for word and names its source. The two notes are never changed, and *Undo the last merge draft* moves the draft to the trash.

Settings keep suggestions in line with your vault: standing notes sent with every request (*Vault rules*), allowed tag roots, only the child when a parent and child tag both fit, existing folders only, and properties to fill in when a note lacks them.

![Connection settings: which configuration this device uses first, the send order DeepSeek then Ollama, then provider, key from the Keychain and model](docs/screenshots/connection.png)

</details>

<details>
<summary><b>What it needs and what it costs</b></summary>

- **Needs:** Obsidian <!-- DOCS-SYNC:START min -->1.13<!-- DOCS-SYNC:END --> or later, desktop or mobile, and one of: an API key from a model provider, a local model (Ollama, LM Studio) on your computer, or Claude Code or Codex installed and signed in on your computer (desktop only).
- **The plugin:** free and open source (MIT). No account with the author, no subscription, no telemetry.
- **The model:** paid to the provider you choose, by usage. A local model has no API fee. Some providers have free tiers or new-user credit; check their own pricing pages, which change often. **Test** sends one short line and asks for a very short answer, usually a tiny fraction of a cent.

</details>

<details>
<summary><b>Where your data goes</b></summary>

| | |
|---|---|
| **What is sent** | The text of the note (or selection) you start an action on, plus the instructions for that action. For tag and folder suggestions, the names of your existing tags and folders are sent too. Nothing is sent until you start an action. |
| **Who gets it** | Only the first configuration in the send order that settings show as a chain of names. Each device can choose its own first configuration, so a phone can use a cloud service while a Mac uses a local model. If it fails, only configurations you ticked as *Allow as backup* (off by default); with none ticked, the action stops and says why. Before a batch, the plugin shows how many notes and how much text go to which services. A local model keeps everything on your computer as long as no cloud configuration is ticked as a backup; Claude Code, Codex and Antigravity (agy) send the note to their own cloud service. Antigravity also keeps each conversation, note text included, on this computer under `~/.gemini/antigravity-cli`; the plugin deletes the conversation each request made once it ends. |
| **Where the key is stored** | In Obsidian's Keychain on this device (*Settings → Keychain*). The plugin's settings file keeps only the key's name, such as `deepseek-api-key`, so other plugins that use the same name can pick the same key. A key is sent only to the provider it belongs to. *Copy diagnostics* contains no key, no full address and no note text. |
| **Other devices** | Keys do not sync with the vault. On another device, open the connection and choose or create the key again. |
| **Anything else** | Suggestions, undo snapshots and history stay in plugin data. No telemetry. |

</details>

<details>
<summary><b>Providers</b></summary>

| Provider | Default address | Recommended models |
|---|---|---|
| OpenAI | `https://api.openai.com/v1` | gpt-6-luna, gpt-6.1-terra, gpt-6.2-sol |
| Anthropic (Claude) | `https://api.anthropic.com/v1` | claude-haiku-5-5, claude-sonnet-5-6, claude-opus-5-6 |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta` | gemini-3.5-flash-lite, gemini-3.8-flash |
| DeepSeek | `https://api.deepseek.com` | deepseek-flash |
| OpenRouter | `https://openrouter.ai/api/v1` | from the provider's list |
| Qwen (Alibaba Model Studio) | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-plus |
| Kimi (Moonshot) | `https://api.moonshot.cn/v1` | from the provider's list |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-5.3-flash, glm-5.3 |
| SiliconFlow | `https://api.siliconflow.cn/v1` | deepseek-ai/DeepSeek-V4.1-Flash |
| Ollama | `http://localhost:11434` | any model you pulled |
| LM Studio | `http://localhost:1234/v1` | any model you loaded |
| Claude Code (this computer) | the program you installed | haiku, sonnet, opus |
| Codex (this computer) | the program you installed | gpt-6-luna, gpt-6.1-terra, gpt-6.2-sol |
| Gemini (Antigravity on this computer) | the `agy` program you installed | gemini-4-neon-low, gemini-4-neon-medium, gemini-4-neon-xhigh |
| Other (OpenAI compatible) | the address you enter | any |

The server address sits under *Advanced*; leave it empty for the official one, or enter a proxy or a self-hosted server. **Refresh list** fetches the provider's full model list, and you can type any model name; nothing is fetched when settings open. Claude Code, Codex and Antigravity run the program you signed in to in a terminal, one request at a time, on desktop only. With no model chosen, the program picks its own.

</details>

<details>
<summary><b>Language and themes</b></summary>

Every part of the interface, including errors and empty states, follows Obsidian's language: Chinese, or English for every other language. The prompts sent to the model are editable in settings. An edited prompt stays yours when an update improves the default: settings mark it *Default updated* and show your changes beside the new default, and you choose to keep yours, take the new one or edit a merge.

Colours come from your theme's variables and the styles apply only inside the plugin's views. *Look* in settings switches between the standard look and a journal look.

</details>

<details>
<summary><b>Limits</b></summary>

- Suggestions are only as good as the model; review them, especially text rewrites.
- Batch runs send one request per note; large folders cost accordingly.
- Answers do not stream: requests use Obsidian's `requestUrl`, which works on mobile and is not blocked by CORS but returns the whole answer at once. In testing, tidying a 10,000-character note with DeepSeek Flash took about 48 seconds.
- The default `localhost` address on a phone does not reach a model running on your computer.

</details>

<details>
<summary><b>Development and verifying a release</b></summary>

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for checks and reporting issues, and [CHANGELOG.md](CHANGELOG.md) for versions.

From 1.7.1 on, the release files carry a GitHub build attestation; check one with `gh attestation verify main.js -R Rexxall/obsidian-ai-assistant-suite`.

</details>

MIT License
