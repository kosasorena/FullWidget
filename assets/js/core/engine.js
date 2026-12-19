(function () {
  window.FullWidgets = window.FullWidgets || {};

  let cleanups = [];

  function clear() {
    cleanups.forEach((fn) => {
      try {
        if (typeof fn === "function") fn();
      } catch {}
    });
    cleanups = [];
  }

  function render(container, config, store) {
    clear();
    container.innerHTML = "";
    container.setAttribute("data-layout", config.layout || "split");

    const list = (config.widgets || []).filter((id) => window.FullWidgets[id]);
    if (list.length === 0) {
      list.push("clock");
    }

    list.forEach((id) => {
      const def = window.FullWidgets[id];
      const cell = document.createElement("section");
      cell.className = "widget-cell";

      const tag = document.createElement("div");
      tag.className = "widget-tag";
      tag.textContent = def.id;
      cell.appendChild(tag);

      const content = document.createElement("div");
      cell.appendChild(content);

      const cleanup = def.mount(content, config, store);
      if (typeof cleanup === "function") {
        cleanups.push(cleanup);
      }
      container.appendChild(cell);
    });
  }

  window.FullWidgetEngine = {
    render,
    clear
  };
})();
