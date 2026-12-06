---
name: ai-assistant-suite
description: Review AI suggestions for Obsidian notes. Use when asked to tidy text, add Japanese readings, suggest properties or folders, merge two notes into a draft, or run a saved custom action.
---

# AI Assistant Suite

Open the target note and generate suggestions in the assistant panel. Applying a suggestion can change the body, properties, filename or folder.

## Before you start

Use a running Obsidian desktop app with the 1.12.7+ installer. This plugin requires Obsidian 1.13.0 or later. Enable **Settings → General → Command line interface** and install and enable AI Assistant Suite in the target vault.

Run `obsidian commands filter=ai-assistant-suite` first. Look for the full command ID in the output. A CLI error can still return exit code 0. With multiple vaults, put `vault="Workshop"` immediately after `obsidian` in each call, substituting the intended vault.

Use `obsidian open path="Examples/Workshop.md"` before note-specific actions. Configure the desired model in the plugin settings for AI requests. `load-example` works offline with prepared suggestions.

## Commands

| CLI command                                                        | Open first                          | What happens                                                                                                                              |
| ------------------------------------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `obsidian command id=ai-assistant-suite:merge-two-notes`           | First source note if available      | Opens a picker for the other note (both if necessary), then the merge draft dialog.                                                       |
| `obsidian command id=ai-assistant-suite:undo-last-merge-draft`     | Any view                            | Immediately trashes the last generated draft if it is still unedited and unreferenced.                                                    |
| `obsidian command id=ai-assistant-suite:load-example`              | Any view                            | Creates or opens a marked example note and loads prepared suggestions in the panel.                                                       |
| `obsidian command id=ai-assistant-suite:open-ai-assistant-view`    | Any view                            | Opens the assistant panel.                                                                                                                |
| `obsidian command id=ai-assistant-suite:run-ai-structurizer`       | Target Markdown note                | Shows a structure diff in the panel for review.                                                                                           |
| `obsidian command id=ai-assistant-suite:run-ai-mover`              | Target Markdown note                | Shows a folder suggestion in the panel.                                                                                                   |
| `obsidian command id=ai-assistant-suite:run-ai-tagger`             | Target Markdown note                | Shows suggested tags in the panel.                                                                                                        |
| `obsidian command id=ai-assistant-suite:run-ai-meta`               | Target Markdown note                | Shows suggested title and missing summary properties in the panel.                                                                        |
| `obsidian command id=ai-assistant-suite:run-ai-furigana`           | Japanese Markdown note              | Shows a reading-annotation diff in the panel.                                                                                             |
| `obsidian command id=ai-assistant-suite:run-ai-one-click-process`  | Target Markdown note                | Runs configured processing steps and presents the results for review.                                                                     |
| `obsidian command id=ai-assistant-suite:cancel-current-ai-request` | Any view during a request           | Cancels the in-flight request directly.                                                                                                   |
| `obsidian command id=ai-assistant-suite:rollback-last-ai-change`   | Any view                            | Uses the latest saved change, checks its target and attempts undo directly.                                                               |
| `obsidian command id=ai-assistant-suite:redo-last-ai-rollback`     | Any view                            | Reapplies the latest available rollback snapshot directly.                                                                                |
| `obsidian command id=ai-assistant-suite:run-ai-batch-process`      | Any view                            | Opens the Markdown file picker, then processes the selected notes.                                                                        |
| `obsidian command id=ai-assistant-suite:toggle-ai-assistant-view`  | Any view                            | Opens or closes the assistant panel.                                                                                                      |
| `obsidian command id=ai-assistant-suite:ai-smart-summarize`        | Target note, optionally select text | Shows a summary in the panel.                                                                                                             |
| `obsidian command id=ai-assistant-suite:ai-smart-optimize`         | Target note, optionally select text | Shows polished text in the panel.                                                                                                         |
| `obsidian command id=ai-assistant-suite:run-custom-action-outline` | Target note, optionally select text | Example for an enabled action with ID `outline`. Its configured mode determines whether it displays, previews, appends or creates a note. |

Substitute the full ID shown by discovery for the example in the last row. Each enabled action with an ID registers `run-custom-action-` plus its configured ID, replacing each character outside `A–Z`, `a–z`, `0–9`, `_`, `-` with `-`.

## Files and formats

An agent can prepare an ordinary Markdown note. No special frontmatter or code fence is required. For example:

```markdown
---
tags: [workshop]
---

The group tested two paper designs. Compare the folds next week.
```

The assistant uses the body, existing properties and, for some actions, selected text. Suggested metadata can include `title`, `summary` and `tldr`. Inspect the rename choice separately when applying a title. Furigana output can contain inline HTML such as `<ruby>紙<rt>かみ</rt></ruby>`; the plugin converts ruby inside inline code to parenthesized readings. A generated merge draft links back to both source notes, for example:

```yaml
merge-draft: true
merged-from: ["[[Paper design]]", "[[Fold test]]"]
merged-at: 2026-05-12
```

The settings UI exchanges a JSON object in `ai-assistant-suite-settings.json`. For example, `{"customActions":[]}` describes an empty custom-action list. Import merges with defaults and can replace existing configuration, so use a reviewed settings export for a real import. An older results-export format may already exist in the vault as `ai-assistant-export-2026-05-12.json` with `exportTime`, `version`, `history` and model names in `settings`. Read this as a historical result. Current command discovery exposes no results-export command.

Built-in prompts (`structurizerPrompt`, `moverPrompt`, `taggerPrompt`, `metaPrompt`, `translationPrompt`, `furiganaPrompt`) are stored only when edited; a missing key means the current default. `promptBases` records the default each edit started from. When a release changes that default, the edited text stays in use and **Settings → Actions and prompts** marks it *Default updated* with a side-by-side compare. Leave the choice of keeping, replacing or merging to the user; never overwrite an edited prompt or its base on their behalf.

## Safety

Confirm which notes may be sent to the selected model, and obtain approval before applying, moving, renaming or creating notes. Check a custom action’s output mode before invoking it: `append` and `new-note` write directly. Undo acts on the latest recorded change, which may concern another file. Never delete user notes or inspect, set or export credentials through `data.json` or secret storage.

## Check it worked

For a suggestion, check its target path and result in the panel. After an approved Apply, run `obsidian read path="Examples/Workshop.md"` using its new path if moved or renamed, then compare the specific body text or frontmatter fields. For a merge, check both `merged-from` links and confirm the originals still exist.
