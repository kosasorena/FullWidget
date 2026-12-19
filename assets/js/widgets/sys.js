(function () {
  window.FullWidgets = window.FullWidgets || {};

  window.FullWidgets.sys = {
    id: "sys",
    name: "System",
    description: "稼働時間・接続状態・画面解像度",
    mount(container) {
      const startAt = Date.now();
      const list = document.createElement("dl");
      list.className = "sys-list";

      function row(k, v) {
        const dt = document.createElement("dt");
        dt.className = "sys-key";
        dt.textContent = k;
        const dd = document.createElement("dd");
        dd.textContent = v;
        list.appendChild(dt);
        list.appendChild(dd);
        return dd;
      }

      const uptimeEl = row("Uptime", "00:00:00");
      const netEl = row("Network", navigator.onLine ? "online" : "offline");
      const resEl = row("Viewport", `${window.innerWidth} x ${window.innerHeight}`);
      row("Timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "local");

      container.appendChild(list);

      function fmtUptime(ms) {
        const s = Math.floor(ms / 1000);
        const h = String(Math.floor(s / 3600)).padStart(2, "0");
        const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
        const sec = String(s % 60).padStart(2, "0");
        return `${h}:${m}:${sec}`;
      }

      const timer = setInterval(() => {
        uptimeEl.textContent = fmtUptime(Date.now() - startAt);
        netEl.textContent = navigator.onLine ? "online" : "offline";
      }, 1000);

      function onResize() {
        resEl.textContent = `${window.innerWidth} x ${window.innerHeight}`;
      }
      window.addEventListener("resize", onResize);

      return () => {
        clearInterval(timer);
        window.removeEventListener("resize", onResize);
      };
    }
  };
})();
