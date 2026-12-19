(function () {
  window.FullWidgets = window.FullWidgets || {};

  window.FullWidgets.memo = {
    id: "memo",
    name: "Memo / AFK",
    description: "離席メッセージと編集可能なメモ",
    mount(container, config, store) {
      const wrap = document.createElement("div");
      wrap.className = "memo-wrap";

      const title = document.createElement("h1");
      title.className = "memo-title";
      title.textContent = config.title || "AFK";

      const input = document.createElement("textarea");
      input.className = "memo-input";
      input.value = config.memoText || "";
      input.placeholder = "離席メッセージを入力...";
      input.spellcheck = false;

      input.addEventListener("input", () => {
        store.update({ memoText: input.value });
      });

      wrap.appendChild(title);
      wrap.appendChild(input);
      container.appendChild(wrap);
    }
  };
})();
