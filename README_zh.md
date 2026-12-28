<p align="right"><a href="README.md">English</a> · <a href="README.ja.md">日本語</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-zh-dark.png">
  <img src="assets/readme/hero-zh-light.png" width="100%" alt="AI Assistant Suite：乱笔记进去，整齐笔记出来；不点应用，一个字都不改。旁边是一张整理好的笔记，套着黑框，被一道红笔线划过。">
</picture>

<p align="center"><a href="https://community.obsidian.md/plugins/ai-assistant-suite"><b>在 Obsidian 里安装</b></a> · <a href="https://rexxall.github.io/#ai-assistant-suite">看它怎么用</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/demo-zh-dark.svg">
  <img src="assets/readme/demo-zh-light.svg" width="100%" alt="AI Assistant Suite 三步：一篇乱笔记；建议的标题、标签、文件夹和正文改动，每条都能单独应用；整理好的笔记，有小标题和待办清单。">
</picture>

## 三步上手

1. 在“设置 → 第三方插件 → 浏览”里搜索并安装 **AI Assistant Suite** 后启用。
2. 点左侧功能区的锚形图标打开助手（旁边的闪电图标会直接为当前笔记生成建议）。还没连 AI？点“载入示例”（也有同名命令）：一篇演示笔记配上预先写好的建议，不联网、不花钱，可以照常试着应用、撤销，或者把某一块去掉。
3. 要处理自己的笔记，打开“设置 → AI Assistant Suite → 模型连接”：选服务商（预先选好的是钥匙串里已经存了密钥的那一家，都没有就是 DeepSeek），选择或新建密钥，模型用推荐的就行，点“测试”。然后打开一篇笔记，选好要做的事，点“生成建议”。

**需要** Obsidian <!-- DOCS-SYNC:START min -->1.13<!-- DOCS-SYNC:END --> 或更新（电脑、手机都行），再加一个 API 密钥、本地模型，或者电脑上已登录的 Claude Code、Codex。**费用** 插件不要钱；模型按用量付给你选的服务商，本地模型不收 API 费用。

## 其余内容

<details>
<summary><b>让你的 AI agent 调用</b></summary>

[`skills/ai-assistant-suite/`](skills/ai-assistant-suite/) 是给 agent 使用本插件的说明。
把整个文件夹复制到 Claude Code 的 `~/.claude/skills/` 或 Codex 的 `~/.codex/skills/`。
在 Obsidian 桌面版的「设置 → 常规」中启用「命令行界面」。

</details>

<details>
<summary><b>遇到问题？</b></summary>

遇到问题？[复制一段排查提示词](docs/troubleshooting.zh-CN.md) 给你的 AI 助手。

</details>

<details>
<summary><b>怎么用</b></summary>

让 AI 给当前这篇笔记建议标题、摘要、标签、该放的文件夹和整理后的正文。这些建议要点“应用”才会写入，改完也能撤销。

1. 在“整理”里选好要对这篇笔记做的事：标题与摘要、标签、归档、整理正文或日文假名，再点“生成建议”。
2. 建议集中在“本篇建议”里，每一块占一行。点开一行可以改，也可以点“这块不要”；“应用”只写这一块，“全部接受”把留下的几块一起写进去。
3. 点“对比”，整理后的正文和原文逐处对照，原文在上、新的在下。哪一处不想要就关掉，只写入留下的改动。
4. 建议生成后笔记又被改过，就一个字都不写，可以按现在的原文重新生成。每篇应用过的笔记都能撤销。批量处理一个文件夹时，结果按笔记一篇一篇确认。

自定义动作选“差异预览”时，点“应用”才会写入。另两种输出模式不经过预览。“追加到当前笔记”把结果接在最新正文后面，保留你在生成期间的编辑。“创建新笔记”把结果另存为一篇笔记。

![整理前后对比：整理后的正文和原文逐处对照，旁边是笔记助手里标题、标签、归档、正文四行建议](docs/screenshots/hero-zh.png)

“为当前笔记建议标签”把库里已有的标签和新标签分开列，已有标签旁边标着用过几次。新标签和库里某个已有标签很接近时，旁边会给出那个已有标签，点一下就换成它。默认一个都不选；想让已有标签自动选上，在设置里打开“预先勾选库里已有的标签”。

![标签建议：planning、admin 是库里已有的，搬家、Tasks 是新的，Tasks 旁边给出库里已有的 task](docs/screenshots/tags-zh.png)

“把当前笔记和另一篇生成合并草稿”（文件菜单里也有，选中两篇右键也行）会在第一篇旁边新建一篇草稿：先列互相矛盾的地方，每处两边原文都摆出来；再列两篇都说了的，和只有一篇有的。每段都是逐字照抄并注明出处，两篇原笔记不会被改动；“撤销上次生成的合并草稿”会把草稿移进回收站。

设置里可以给建议立规矩：每次都发给 AI 的长期说明（“库的规矩”）、允许的标签根、父子标签只留子标签、只用现有文件夹，以及笔记缺少时自动补上的属性。

![模型连接设置：这台设备先用哪套配置、发送顺序 DeepSeek 之后是 Ollama，下面是服务商、钥匙串里的密钥和模型](docs/screenshots/connection-zh.png)

</details>

<details>
<summary><b>需要什么，花多少钱</b></summary>

- **需要：** Obsidian <!-- DOCS-SYNC:START min -->1.13<!-- DOCS-SYNC:END --> 或更新，电脑和手机都能用；再准备下面任意一样：模型服务商的 API 密钥、电脑上的本地模型（Ollama、LM Studio），或者电脑上装好并登录的 Claude Code、Codex（仅限电脑）。
- **插件费用：** 免费开源（MIT）。不用注册作者的账号，没有订阅，没有统计上报。
- **模型费用：** 按用量付给你选的服务商。本地模型不收 API 费用。有的服务商有免费额度或新用户赠送额度，以它们官网的价格页为准，价格经常变。“测试”只发一句很短的话、要一个很短的回答，一般不到一分钱。

</details>

<details>
<summary><b>数据去哪里</b></summary>

| | |
|---|---|
| **发送什么** | 你开始处理的那篇笔记（或选中的文字）的正文，加上这项操作的指令。建议标签和文件夹时，还会发送库里已有的标签名和文件夹名。不点开始就什么都不发。 |
| **发给谁** | 只发给发送顺序里的第一套配置，设置里用一串名字标出这个顺序。每台设备可以各选自己先用哪套，比如手机用云服务、Mac 用本地模型。第一套失败时，只改用你勾了“允许用作备用”的配置（默认不勾）；一个都没勾，就停下并说明原因。批量处理前会先列出几篇笔记、多少文字、发给哪些服务。只用本地模型、又没有把云服务勾作备用时，内容不出电脑；Claude Code、Codex 和 Antigravity（agy）会把笔记发到它们各自的云端服务。Antigravity 还会把每段对话（含笔记原文）存在本机 `~/.gemini/antigravity-cli` 下；每次请求结束后，插件会删掉这次产生的对话。 |
| **密钥存在哪** | 存在本机 Obsidian 的钥匙串里（“设置 → 钥匙串”）。插件设置文件里只记密钥的名字，比如 `deepseek-api-key`，用同一个名字的其他插件可以直接选这把密钥。密钥只发给它所属的服务商。“复制诊断信息”不含密钥、完整地址和笔记正文。 |
| **换设备要不要重填** | 要。密钥不随库同步，换设备后打开这套配置，重新选择或新建密钥。 |
| **其他** | 建议、撤销快照和处理记录存在插件数据里。没有统计上报。 |

</details>

<details>
<summary><b>服务商</b></summary>

| 服务商 | 默认地址 | 推荐模型 |
|---|---|---|
| OpenAI | `https://api.openai.com/v1` | gpt-6-luna、gpt-6.1-terra、gpt-6.2-sol |
| Anthropic (Claude) | `https://api.anthropic.com/v1` | claude-haiku-5-5、claude-sonnet-5-6、claude-opus-5-6 |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta` | gemini-3.5-flash-lite、gemini-3.8-flash |
| DeepSeek | `https://api.deepseek.com` | deepseek-flash |
| OpenRouter | `https://openrouter.ai/api/v1` | 从服务商的列表里选 |
| 通义千问（阿里云百炼） | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-plus |
| Kimi（Moonshot） | `https://api.moonshot.cn/v1` | 从服务商的列表里选 |
| 智谱 GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-5.3-flash、glm-5.3 |
| 硅基流动 | `https://api.siliconflow.cn/v1` | deepseek-ai/DeepSeek-V4.1-Flash |
| Ollama | `http://localhost:11434` | 你下载的任何模型 |
| LM Studio | `http://localhost:1234/v1` | 你载入的任何模型 |
| Claude Code（本机） | 你装好的程序 | haiku、sonnet、opus |
| Codex（本机） | 你装好的程序 | gpt-6-luna、gpt-6.1-terra、gpt-6.2-sol |
| Gemini（本机 Antigravity） | 你装好的 `agy` 程序 | gemini-4-neon-low、gemini-4-neon-medium、gemini-4-neon-xhigh |
| 其他（OpenAI 兼容） | 你填的地址 | 任意 |

接口地址在“高级”里，留空就用官方地址，走代理或自建服务时再填。点“刷新列表”会取回服务商的全部模型，任何模型名也都能手动填；打开设置时不联网。Claude Code、Codex 和 Antigravity 调用你在终端里登录过的那个程序，一次处理一个请求，只能在电脑上用。没选模型时，由程序自己选。

</details>

<details>
<summary><b>语言和主题</b></summary>

整个界面（包括错误提示和空状态）跟随 Obsidian 的语言：中文，其他语言一律用英文。发给模型的提示词可以在设置里改。改过的提示词在插件更新默认版后仍用你的：设置里标出“默认已更新”，把你的改动和新默认的改动并排给你看，由你选保留、换新或编辑合并稿。

颜色取自主题变量，样式只作用在插件自己的视图里。设置里的“外观”可以在标准和手账两种样式之间切换。

</details>

<details>
<summary><b>限制</b></summary>

- 建议的质量取决于模型，尤其是改写正文，应用前要看。
- 批量处理每篇笔记发一次请求，文件夹大，费用就相应多。
- 回答不是逐字显示的：请求走 Obsidian 的 `requestUrl`，手机能用、不受跨域限制，但回答要整段到齐才显示。测试中用 DeepSeek Flash 整理一篇 10000 字的笔记约 48 秒。
- 手机上的默认 `localhost` 地址连不到电脑上的本地模型。

</details>

<details>
<summary><b>开发与核验发布</b></summary>

检查项和报告问题见 [CONTRIBUTING.md](.github/CONTRIBUTING.md)，版本记录见 [CHANGELOG.md](CHANGELOG.md)。

从 1.7.1 起，Release 附件带 GitHub 构建认证，可用 `gh attestation verify main.js -R Rexxall/obsidian-ai-assistant-suite` 核验。

</details>

MIT 许可
