(function () {
  window.FullWidgets = window.FullWidgets || {};

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  window.FullWidgets.clock = {
    id: "clock",
    name: "Clock",
    description: "大型デジタル時計と日付表示",
    mount(container, config) {
      const wrap = document.createElement("div");
      wrap.className = "clock-wrap";

      const timeEl = document.createElement("div");
      timeEl.className = "clock-time";

      const dateEl = document.createElement("div");
      dateEl.className = "clock-date";

      wrap.appendChild(timeEl);
      wrap.appendChild(dateEl);
      container.appendChild(wrap);

      const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

      function tick() {
        const now = new Date();
        const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        if (config.showSeconds !== false) {
          timeEl.innerHTML = `${hm}<span class="clock-sec">${pad(now.getSeconds())}</span>`;
        } else {
          timeEl.textContent = hm;
        }
        dateEl.textContent = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${days[now.getDay()]}`;
      }

      tick();
      const timer = setInterval(tick, 1000);
      return () => clearInterval(timer);
    }
  };
})();
