# FullWidget

「ウィジェットは画面の端に置くもの」という前提を外した、全画面・AFK（離席中）向けのWebウィジェットです。
ブラウザで開くだけで動作し、ビルドツールや外部依存ライブラリは不要です。

## 特徴

- **全画面ファースト**: 時計、離席メッセージ、タイマー、システム情報などを画面全体に表示します。
- **2つのセットアップ方式**:
  - **CUI (`cui.html`)**: ブラウザ上で動く WebConsole。コマンドで必要なウィジェット・テーマ・mod を導入できます。
  - **GUI (`gui.html`)**: ステップ形式で選択していくシンプルなウィザード。
- **CustomFullWidget (`.cfw`) mod**: FormatOrder (`.fo`) 書式のテンプレートファイルを mod として追加できます。
- **GitHub から mod 導入**: `mod install git <GitRepo>` で、対象リポジトリの `.fullwidget/` 配下にある `.cfw` を一括取得できます。
- **ゼロ依存**: HTML / CSS / バニラ JavaScript のみ。GitHub Pages でそのまま公開できます。

## 使い方

1. リポジトリをクローンまたは ZIP を展開します。
2. ローカルサーバーまたは GitHub Pages で開きます（`index.html`）。
3. 初回起動時は `cui.html`（WebConsole）または `gui.html`（ウィザード）から初期設定を行います。

## CUI コマンド例

```text
help                         コマンド一覧を表示
list                         利用可能なウィジェット / mod 一覧
install <widget>             ウィジェットまたは mod を有効化
remove <widget>              ウィジェットまたは mod を無効化
mod list                     インストール済み .cfw mod 一覧
mod install git <GitRepo>    GitHub リポジトリから .cfw mod を導入
mod load <id> <url>          URL から .cfw ファイルを読込
mod add <id> <cfw>           FormatOrder 書式の文字列から mod を追加
mod set <id> <key> <val>     mod 内のプレースホルダー値を上書き
mod remove <id>              mod を削除
theme <name>                 テーマ変更 (monochrome | ink | amber | paper)
layout <mode>                レイアウト変更 (focus | split | grid)
set title <text>             AFKメッセージ／見出しを変更
status                       現在の設定を表示
start                        FullWidget を起動
reset                        設定と mod を初期化
```

### `mod install git` の指定形式

```text
mod install git owner/repo
mod install git owner/repo@main
mod install git https://github.com/owner/repo
mod install git https://github.com/owner/repo/tree/develop
```

## mod 用 Git リポジトリのフォルダ構成

`mod install git` で配布するリポジトリは、ルート直下に `.fullwidget/` フォルダを作り、その中に `.cfw` ファイルを置きます。

```text
your-mod-repo/
├── README.md
└── .fullwidget/
    ├── afk-banner.cfw
    └── status-card.cfw
```

- インストールされる mod の ID は `<repo>-<ファイル名>`（小文字・英数字・`-`・`_`）になります。
- `.cfw` の書式は FormatOrder (`.fo`) 準拠です（コメント `//`, `#`, `/* ... */` および型指定 `{Name:type}` に対応）。

### 組み込みプレースホルダー

| プレースホルダー | 説明 |
| :--- | :--- |
| `{Title:string}` | AFK タイトル |
| `{Subtitle:string}` | サブタイトル |
| `{Memo:string}` | メモ本文 |
| `{Time:string}` | `HH:MM` |
| `{TimeSec:string}` | `HH:MM:SS` |
| `{Date:string}` | `YYYY-MM-DD` |
| `{Online:boolean}` | ネットワーク接続状態 |
| `{Theme:string}` | 現在のテーマ名 |
| `{ViewportW:number}` | 画面幅 |
| `{ViewportH:number}` | 画面高さ |
| `{TimerMin:number}` | タイマー基準分数 |
| `{Widgets:array}` | 有効なウィジェット一覧 (JSON) |

## キーボードショートカット（メイン画面）

| キー | 動作 |
| :--- | :--- |
| `F` | フルスクリーン表示の切り替え |
| `T` | テーマを順番に切り替え |
| `C` | WebConsole (`cui.html`) を開く |
| `G` | GUI セットアップ (`gui.html`) を開く |

## ディレクトリ構成

```text
FullWidget/
├── index.html          # メイン画面（未設定時はブート選択画面）
├── cui.html            # CUI インストーラー（WebConsole）
├── gui.html            # GUI インストーラー（ウィザード）
├── config/
│   └── defaults.json   # デフォルト設定定義
├── mods/               # 同梱のサンプル .cfw mod
├── assets/
│   ├── css/            # スタイルシート（トークン・テーマ・各画面）
│   └── js/
│       ├── core/       # store / engine / formatorder / mods
│       └── widgets/    # 個別ウィジェットモジュール
└── docs/
    └── ARCHITECTURE.md # 拡張・開発ガイド
```

## リンク

[WebConsole](https://github.com/kosasorena/webconsole.git)

[FormatOrder](https://github.com/kosasorena/formatoder.git)
