(function () {
  window.FullWidgets = window.FullWidgets || {};

  window.FullWidgets.ambient = {
    id: "ambient",
    name: "Ambient",
    description: "静かな幾何学パルス（AFK用）",
    mount(container, config) {
      const wrap = document.createElement("div");
      wrap.className = "ambient-wrap";

      const ring = document.createElement("div");
      ring.className = "ambient-ring";

      const label = document.createElement("div");
      label.className = "ambient-label";
      label.textContent = config.subtitle || "standby";

      wrap.appendChild(ring);
      wrap.appendChild(label);
      container.appendChild(wrap);
    }
  };
})();
