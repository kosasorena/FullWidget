(function () {
  const store = window.FullWidgetStore;
  const catalog = Object.values(window.FullWidgets || {});
  const body = document.getElementById("step-body");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const stepItems = Array.from(document.querySelectorAll(".step-item"));

  const state = store.load();
  let step = 0;

  store.applyTheme(state.theme);

  function updateSidebar() {
    stepItems.forEach((el, i) => {
      el.classList.toggle("active", i === step);
      el.classList.toggle("done", i < step);
    });
    prevBtn.style.visibility = step === 0 ? "hidden" : "visible";
    nextBtn.textContent = step === 3 ? "Finish & Launch" : "Next";
  }

  function renderStep() {
    updateSidebar();
    body.innerHTML = "";

    if (step === 0) {
      body.innerHTML = `
        <h1 class="wizard-heading">Widgets</h1>
        <p class="wizard-sub">全画面に表示するウィジェットを選択してください（複数可）。</p>
        <div class="option-grid" id="w-grid"></div>
      `;
      const grid = document.getElementById("w-grid");
      catalog.forEach((w) => {
        const selected = state.widgets.includes(w.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-tile" + (selected ? " selected" : "");
        btn.innerHTML = `
          <span class="option-title">${w.name}</span>
          <span class="option-desc">${w.description}</span>
        `;
        btn.addEventListener("click", () => {
          if (state.widgets.includes(w.id)) {
            if (state.widgets.length > 1) {
              state.widgets = state.widgets.filter((id) => id !== w.id);
            }
          } else {
            state.widgets = [...state.widgets, w.id];
          }
          renderStep();
        });
        grid.appendChild(btn);
      });
    }

    if (step === 1) {
      body.innerHTML = `
        <h1 class="wizard-heading">Layout</h1>
        <p class="wizard-sub">画面の分割方法を選択してください。</p>
        <div class="option-grid" id="l-grid"></div>
      `;
      const labels = {
        focus: "1列で縦に大きく表示",
        split: "画面幅に合わせて自動分割",
        grid: "2カラムの均等グリッド"
      };
      const grid = document.getElementById("l-grid");
      store.LAYOUTS.forEach((layout) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-tile" + (state.layout === layout ? " selected" : "");
        btn.innerHTML = `
          <span class="option-title">${layout}</span>
          <span class="option-desc">${labels[layout]}</span>
        `;
        btn.addEventListener("click", () => {
          state.layout = layout;
          renderStep();
        });
        grid.appendChild(btn);
      });
    }

    if (step === 2) {
      body.innerHTML = `
        <h1 class="wizard-heading">Theme</h1>
        <p class="wizard-sub">表示の配色を選択してください。</p>
        <div class="option-grid" id="t-grid"></div>
      `;
      const descs = {
        monochrome: "黒背景と白文字の標準テーマ",
        ink: "落ち着いた青灰のダークテーマ",
        amber: "目に優しいアンバー表示",
        paper: "明るい紙面風のライトテーマ"
      };
      const grid = document.getElementById("t-grid");
      store.THEMES.forEach((theme) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-tile" + (state.theme === theme ? " selected" : "");
        btn.innerHTML = `
          <span class="option-title">${theme}</span>
          <span class="option-desc">${descs[theme]}</span>
        `;
        btn.addEventListener("click", () => {
          state.theme = theme;
          store.applyTheme(theme);
          renderStep();
        });
        grid.appendChild(btn);
      });
    }

    if (step === 3) {
      body.innerHTML = `
        <h1 class="wizard-heading">AFK Message</h1>
        <p class="wizard-sub">離席中などに表示するタイトルとメモを設定します。</p>
        <div class="field">
          <label for="f-title">TITLE</label>
          <input id="f-title" type="text" value="${state.title.replace(/"/g, "&quot;")}" />
        </div>
        <div class="field">
          <label for="f-memo">MEMO</label>
          <textarea id="f-memo" rows="4">${state.memoText}</textarea>
        </div>
      `;
      document.getElementById("f-title").addEventListener("input", (e) => {
        state.title = e.target.value;
      });
      document.getElementById("f-memo").addEventListener("input", (e) => {
        state.memoText = e.target.value;
      });
    }
  }

  prevBtn.addEventListener("click", () => {
    if (step > 0) {
      step--;
      renderStep();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (step < 3) {
      step++;
      renderStep();
    } else {
      state.installed = true;
      store.save(state);
      location.href = "Widget.html";
    }
  });

  renderStep();
})();
