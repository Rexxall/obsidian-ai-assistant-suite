<p align="right"><a href="README.md">English</a> · <a href="README_zh.md">中文</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-ja-dark.png">
  <img src="assets/readme/hero-ja-light.png" width="100%" alt="AI Assistant Suite：散らかったノートが整う。適用するまで書き込まない。横には、黒い枠に収まり赤ペンの線が一本引かれた、整ったノートの紙。">
</picture>

<p align="center"><a href="https://community.obsidian.md/plugins/ai-assistant-suite"><b>Obsidian からインストール</b></a> · <a href="https://rexxall.github.io/#ai-assistant-suite">使い方を見る</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/demo-ja-dark.svg">
  <img src="assets/readme/demo-ja-light.svg" width="100%" alt="AI Assistant Suite の 3 ステップ：散らかったノート。タイトル、タグ、フォルダー、本文の変更案が並び、一つずつ適用できる。見出しと ToDo リストで整ったノート。">
</picture>

## 3 ステップで始める

1. 「Settings → Community plugins → Browse」で **AI Assistant Suite** をインストールし、有効にします。
2. リボンの錨アイコンでパネルを開きます（隣の稲妻アイコンは、開いているノートの提案をすぐに作ります）。AI の接続前でも **「Load example」** で試せます。同名のコマンドもあります。用意済みの提案が付いたデモノートで、適用、取り消し、不要な項目の除外を試せます。通信も料金も発生しません。
3. 自分のノートを処理するには、「Settings → AI Assistant Suite → Connections」でプロバイダーを選びます。キーチェーンにキーが保存済みのプロバイダーがあれば最初からそれが選ばれ、なければ DeepSeek が選ばれます。キーを選ぶか新規作成し、推奨モデルのまま **「Test」** を押します。ノートを開き、処理したい項目を選んで **「Generate suggestions」** を押します。

**動作環境** Obsidian <!-- DOCS-SYNC:START min -->1.13<!-- DOCS-SYNC:END --> 以降のデスクトップまたはモバイルと、API キー、ローカルモデル、またはコンピューターでログイン済みの Claude Code か Codex が必要です。**費用** プラグインは無料です。モデルの料金は選んだプロバイダーに使用量に応じて支払います。ローカルモデルには API 利用料がかかりません。

## その他

<details>
<summary><b>AI エージェントから使う</b></summary>

[`skills/ai-assistant-suite/`](skills/ai-assistant-suite/) に、エージェントからこのプラグインを操作する手順があります。
フォルダーごと、Claude Code なら `~/.claude/skills/`、Codex なら `~/.codex/skills/` にコピーしてください。
Obsidian デスクトップ版の「設定 → 一般」でコマンドラインインターフェースを有効にしてください。

</details>

<details>
<summary><b>うまく動かないときは</b></summary>

うまく動かないときは、[AI アシスタントに貼る確認用プロンプト](docs/troubleshooting.ja.md)をどうぞ。

</details>

<details>
<summary><b>使い方</b></summary>

開いているノートについて、タイトル、要約、タグ、保存先フォルダー、整理した本文を AI に提案させます。これらの提案は、適用するまでノートに反映されません。適用した変更は元に戻せます。

1. 「Tidy」で、タイトルと要約、タグ、フォルダー、本文の整理、日本語のふりがなから選び、**「Generate suggestions」** を押します。
2. 提案は「This note」に、項目ごとに 1 行ずつ並びます。行を開くと内容を編集したり、「Leave this out」で外したりできます。**「Apply」** でその項目だけを、**「Accept all」** で残した項目をまとめて書き込みます。
3. **「Compare」** を押すと、整理した本文と元の本文を変更箇所ごとに上下で見比べられます。不要な変更はオフにでき、残した変更だけを書き込みます。
4. 提案のあとにノートが編集されていた場合は、何も書き込みません。今の本文から提案を作り直せます。適用した変更はノートごとに取り消せます。フォルダーを一括処理した場合も、結果はノートごとに確認します。

カスタムアクションの出力先に「Change preview」を選ぶと、内容を確認してから適用できます。次の 2 つのモードでは、プレビューを表示せずに結果を書き込みます。「Append to current note」では、生成中に編集した内容も含め、最新の本文の末尾に結果を追記します。「Create new note」では、結果を新しいノートに保存します。

![整理した本文と元の本文を変更箇所ごとに比べる画面と、その横に並ぶタイトル、タグ、フォルダー、本文の提案](docs/screenshots/hero.png)

「Suggest tags for the current note」では、保管庫で使用中のタグを使用回数とともに、新しいタグとは分けて表示します。新しいタグが既存タグとよく似ている場合は横にその既存タグが表示され、ワンクリックで置き換えられます。初期状態ではどれも選択されません。既存タグを最初から選択しておくには、設定の「Pre-select existing tags」をオンにします。

![タグの提案：planning と admin は保管庫にある既存タグ、moving と Tasks は新しいタグで、Tasks の横に既存の task が表示されている](docs/screenshots/tags.png)

「Merge the current note with another into a draft」（ファイルメニューからも、2 つのノートを選んで右クリックしても実行できます）は、1 つ目のノートの隣に新しい下書きを作ります。最初に食い違う箇所を両方の原文付きで並べ、続いて両方に書かれている内容と、片方にしかない内容をまとめます。どの段落も原文をそのまま写し、出典を示します。元の 2 つのノートは変更しません。「Undo the last merge draft」で下書きをゴミ箱に移せます。

設定では、提案を保管庫のルールに合わせられます。毎回 AI に送る常設の指示（「Vault rules」）、使ってよいタグのルート、親子タグは子だけを残す設定、既存フォルダーだけを使う設定、ノートに足りないときに補うプロパティを指定できます。

![接続設定：この端末で最初に使う設定、DeepSeek の次に Ollama という送信順、プロバイダー、キーチェーンのキー、モデル](docs/screenshots/connection.png)

</details>

<details>
<summary><b>必要なものと費用</b></summary>

- **動作環境：** Obsidian <!-- DOCS-SYNC:START min -->1.13<!-- DOCS-SYNC:END --> 以降のデスクトップまたはモバイルと、次のいずれかが必要です。モデルの API キー、コンピューター上のローカルモデル（Ollama、LM Studio）、またはコンピューターにインストールしてログイン済みの Claude Code か Codex（デスクトップのみ）。
- **プラグイン：** 無料のオープンソースです（MIT）。開発者側のアカウント登録やサブスクリプションは不要です。利用状況の収集もありません。
- **モデル：** 選んだプロバイダーの従量課金です。ローカルモデルには API 利用料がかかりません。無料枠や新規登録時のクレジットがあるサービスもあります。料金は変わるため、各社の料金ページで確認してください。**「Test」** は短い文を一つ送り、短い返答を求めます。通常の費用は 1 セントを大きく下回ります。

</details>

<details>
<summary><b>データの送信先と保存先</b></summary>

| 項目 | 内容 |
|---|---|
| **送信する内容** | 処理を開始したノートまたは選択範囲の本文と、その処理の指示を送ります。タグやフォルダーの提案には、保管庫内の既存のタグ名とフォルダー名も送ります。処理を開始するまで送信しません。 |
| **送信先** | 送信順の先頭の接続設定を使います。送信順は設定画面に名前の並びで表示されます。最初に使う設定は端末ごとに選べるので、スマートフォンではクラウド、Mac ではローカルモデルといった使い分けができます。失敗した場合は「Allow as backup」を有効にした設定だけを試します。初期状態では無効です。予備の設定がなければ停止し、理由を表示します。一括処理の前には、送るノート数、文字数、送信先を表示します。クラウド接続を予備に指定せずローカルモデルだけを使う場合、内容はコンピューターの外に出ません。Claude Code、Codex、Antigravity（agy）は、それぞれのクラウドサービスにノートを送ります。Antigravity は会話（ノート本文を含む）をこのパソコンの `~/.gemini/antigravity-cli` にも保存します。プラグインは、リクエストごとにできた会話を終了後に削除します。 |
| **キーの保存先** | この端末の Obsidian のキーチェーン（「Settings → Keychain」）です。プラグインの設定ファイルには `deepseek-api-key` などのキー名だけを保存します。同じ名前を使う他のプラグインからも選べます。キーは対応するプロバイダーにだけ送信します。「Copy diagnostics」にはキー、完全な接続先 URL、ノート本文を含めません。 |
| **別の端末** | キーは保管庫と一緒には同期されません。別の端末では接続設定を開き、キーを選ぶか新規作成してください。 |
| **その他** | 提案、取り消し用のスナップショット、処理履歴はプラグインのデータに保存します。利用状況は送信しません。 |

</details>

<details>
<summary><b>プロバイダー</b></summary>

| プロバイダー | 既定の接続先 | 推奨モデル |
|---|---|---|
| OpenAI | `https://api.openai.com/v1` | gpt-6-luna、gpt-6.1-terra、gpt-6.2-sol |
| Anthropic (Claude) | `https://api.anthropic.com/v1` | claude-haiku-5-5、claude-sonnet-5-6、claude-opus-5-6 |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta` | gemini-3.5-flash-lite、gemini-3.8-flash |
| DeepSeek | `https://api.deepseek.com` | deepseek-flash |
| OpenRouter | `https://openrouter.ai/api/v1` | プロバイダーの一覧から選択 |
| Qwen（Alibaba Model Studio） | `https://dashscope.aliyuncs.com/compatible-mode/v1` | qwen-plus |
| Kimi（Moonshot） | `https://api.moonshot.cn/v1` | プロバイダーの一覧から選択 |
| Zhipu GLM | `https://open.bigmodel.cn/api/paas/v4` | glm-5.3-flash、glm-5.3 |
| SiliconFlow | `https://api.siliconflow.cn/v1` | deepseek-ai/DeepSeek-V4.1-Flash |
| Ollama | `http://localhost:11434` | ダウンロードしたモデル |
| LM Studio | `http://localhost:1234/v1` | 読み込んだモデル |
| Claude Code（このパソコン） | インストール済みのプログラム | haiku、sonnet、opus |
| Codex（このパソコン） | インストール済みのプログラム | gpt-6-luna、gpt-6.1-terra、gpt-6.2-sol |
| Gemini（このパソコンの Antigravity） | インストール済みの `agy` | gemini-4-neon-low、gemini-4-neon-medium、gemini-4-neon-xhigh |
| その他（OpenAI 互換） | 入力した接続先 | 任意 |

接続先は「Advanced」にあります。空欄なら公式のアドレスを使い、プロキシや自前のサーバーを使うときだけ入力します。「Refresh list」でプロバイダーのモデル一覧をすべて取得でき、モデル名を直接入力することもできます。設定を開いただけでは通信しません。Claude Code、Codex、Antigravity は、ターミナルでログインしたプログラムを 1 件ずつ呼び出します。デスクトップ専用です。モデルを選んでいないときは、プログラムが自分で選びます。

</details>

<details>
<summary><b>言語とテーマ</b></summary>

エラーや空の状態を含め、画面の言語は Obsidian の設定に従います。中国語の設定では中国語、それ以外では英語です。モデルに送るプロンプトは設定で編集できます。編集したプロンプトは、更新で既定が改善されても自分の版のまま使われます。設定に *Default updated* と表示され、自分の変更と新しい既定の変更を並べて確認し、自分の版を残すか、新しい既定にするか、統合版を編集するかを選べます。

色はテーマの変数を使います。スタイルはプラグインのビュー内にだけ適用します。設定の「Look」で、標準の見た目と手帳風の見た目を切り替えられます。

</details>

<details>
<summary><b>制限</b></summary>

- 提案の品質はモデルに左右されます。特に本文の書き換えは、適用前に確認してください。
- 一括処理ではノートごとにリクエストを送ります。フォルダーが大きいほど費用も増えます。
- 回答は逐次表示されません。Obsidian の `requestUrl` を使うため、モバイルでも動作し、CORS の制限を受けませんが、回答全体を受信してから表示します。既存のテストでは、DeepSeek Flash で 1 万文字のノートを整理するのに約 48 秒かかりました。
- スマートフォンの既定の `localhost` アドレスからは、コンピューター上のモデルに接続できません。

</details>

<details>
<summary><b>開発とリリースの検証</b></summary>

チェック項目と問題の報告方法は [CONTRIBUTING.md](.github/CONTRIBUTING.md)、変更履歴は [CHANGELOG.md](CHANGELOG.md) を参照してください。

1.7.1 以降のリリースファイルには GitHub のビルド証明が付いています。`gh attestation verify main.js -R Rexxall/obsidian-ai-assistant-suite` で検証できます。

</details>

MIT ライセンス
