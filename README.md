# FullWidget

「ウィジェットは画面の端に置くもの」という前提を外した、全画面・AFK（離席中）向けのWebウィジェットです。
ブラウザで開くだけで動作し、ビルドツールや外部依存ライブラリは不要です。

## 特徴

- **全画面ファースト**: 時計、離席メッセージ、タイマー、システム情報などを画面全体に表示します。
- **2つのセットアップ方式**:
  - **CUI (`cui.html`)**: ブラウザ上で動く WebConsole。コマンドで必要なウィジェットとテーマだけをインストール・設定できます。
  - **GUI (`gui.html`)**: ステップ形式で選択していくシンプルなウィザード。
- **ゼロ依存**: HTML / CSS / バニラ JavaScript のみ。GitHub Pages でそのまま公開できます。
- **ローカル完結**: 設定はすべてブラウザの `localStorage` に保存され、JSONで書き出し・読み込みが可能です。

## 使い方

1. リポジトリをクローンまたは ZIP を展開します。
2. ローカルサーバーで開くか、`index.html` を直接ブラウザで開きます。
   ```bash
   # 例: Python で簡易サーバーを起動する場合
   python -m http.server 8080
   ```
3. 初回起動時は `cui.html`（WebConsole）または `gui.html`（ウィザード）から初期設定を行います。

## CUI コマンド例

`cui.html` で使える主なコマンド:

```text
help                   コマンド一覧を表示
list                   利用可能なウィジェットと状態を表示
install <widget>       ウィジェットを追加（複数指定可）
remove <widget>        ウィジェットを削除
theme <name>           テーマを変更 (monochrome | ink | amber | paper)
set title <text>       AFKメッセージ／見出しを変更
set layout <mode>      レイアウトを変更 (focus | split | grid)
status                 現在の設定を表示
start                  FullWidget を起動
reset                  設定を初期化
```

## キーボードショートカット（メイン画面）

| キー | 動作 |
| :--- | :--- |
| `F` | フルスクリーン表示の切り替え |
| `T` | テーマを順番に切り替え |
| `C` | WebConsole (`cui.html`) を開く |
| `G` | GUI セットアップ (`gui.html`) を開く |
| `Esc` | ヘルプ／オーバーレイを閉じる |

## ディレクトリ構成

```text
FullWidget/
├── index.html          # メイン画面（未設定時はブート選択画面）
├── cui.html            # CUI インストーラー（WebConsole）
├── gui.html            # GUI インストーラー（ウィザード）
├── config/
│   └── defaults.json   # デフォルト設定定義
├── assets/
│   ├── css/            # スタイルシート（トークン・テーマ・各画面）
│   └── js/
│       ├── core/       # 状態管理・描画エンジン
│       └── widgets/    # 個別ウィジェットモジュール
└── docs/
    └── ARCHITECTURE.md # 拡張・開発ガイド
```
