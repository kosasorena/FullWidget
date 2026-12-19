(function () {
  const store = window.FullWidgetStore;
  const engine = window.FullWidgetEngine;
  const root = document.getElementById("app");
  const hud = document.getElementById("hud");

  let config = store.load();
  store.applyTheme(config.theme);

  function renderBoot() {
    hud.style.display = "none";
    root.className = "boot-screen";
    root.innerHTML = `
      <div class="boot-box">
        <div class="boot-label">FullWidget / Boot</div>
        <h1 class="boot-title">Setup</h1>
        <p class="boot-desc">
          全画面AFKウィジェットの初期設定方法を選択してください。後からいつでも切り替えできます。
        </p>
        <div class="boot-options">
          <a class="boot-card" href="cui.html">
            <span class="boot-card-key">[1] CUI</span>
            <span class="boot-card-name">WebConsole</span>
            <span class="boot-card-sub">コマンド入力で必要なウィジェットとテーマを導入</span>
          </a>
          <a class="boot-card" href="gui.html">
            <span class="boot-card-key">[2] GUI</span>
            <span class="boot-card-name">Setup Wizard</span>
            <span class="boot-card-sub">画面の案内に従って選択していく標準セットアップ</span>
          </a>
        </div>
      </div>
    `;
  }

  function renderStage() {
    hud.style.display = "flex";
    root.className = "stage";
    engine.render(root, config, store);
  }

  function cycleTheme() {
    const idx = store.THEMES.indexOf(config.theme);
    const next = store.THEMES[(idx + 1) % store.THEMES.length];
    config = store.update({ theme: next });
    store.applyTheme(next);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  document.getElementById("btn-theme")?.addEventListener("click", cycleTheme);
  document.getElementById("btn-fs")?.addEventListener("click", toggleFullscreen);

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT") return;

    const k = e.key.toLowerCase();
    if (k === "f") toggleFullscreen();
    if (k === "t") cycleTheme();
    if (k === "c") location.href = "cui.html";
    if (k === "g") location.href = "gui.html";
  });

  if (!config.installed) {
    renderBoot();
  } else {
    renderStage();
  }
})();
