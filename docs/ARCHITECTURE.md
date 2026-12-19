# Architecture

FullWidget は以下の3層で構成されています。

1. **Core (`assets/js/core/`)**
   - `store.js`: `localStorage` の読み書きと、デフォルト設定とのマージを担当。
   - `engine.js`: 有効なウィジェットを `config.layout` に応じて全画面コンテナへマウント・アンマウントします。

2. **Widgets (`assets/js/widgets/`)**
   各ウィジェットは `window.FullWidgets[id]` にオブジェクトとして登録されます。
   ```js
   window.FullWidgets.example = {
     id: "example",
     name: "Example",
     description: "説明",
     mount(container, config, store) {
       // DOM生成とタイマー開始
       return () => {
         // クリーンアップ処理（clearInterval など）
       };
     }
   };
   ```

3. **Installers (`cui.html`, `gui.html`)**
   どちらも同じ `FullWidgetStore` を操作し、完了後に `index.html` へ遷移します。
