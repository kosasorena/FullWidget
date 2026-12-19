(function () {
  window.FullWidgets = window.FullWidgets || {};

  function format(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  window.FullWidgets.timer = {
    id: "timer",
    name: "Timer",
    description: "シンプルなカウントダウンタイマー",
    mount(container, config) {
      const baseSec = (Number(config.timerMinutes) || 25) * 60;
      let remaining = baseSec;
      let interval = null;

      const wrap = document.createElement("div");
      wrap.className = "timer-wrap";

      const display = document.createElement("div");
      display.className = "timer-display";
      display.textContent = format(remaining);

      const controls = document.createElement("div");
      controls.className = "timer-controls";

      const toggleBtn = document.createElement("button");
      toggleBtn.className = "btn btn-primary";
      toggleBtn.textContent = "Start";

      const resetBtn = document.createElement("button");
      resetBtn.className = "btn";
      resetBtn.textContent = "Reset";

      function stop() {
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
        toggleBtn.textContent = "Start";
      }

      toggleBtn.addEventListener("click", () => {
        if (interval) {
          stop();
          return;
        }
        toggleBtn.textContent = "Pause";
        interval = setInterval(() => {
          remaining = Math.max(0, remaining - 1);
          display.textContent = format(remaining);
          if (remaining === 0) {
            stop();
          }
        }, 1000);
      });

      resetBtn.addEventListener("click", () => {
        stop();
        remaining = baseSec;
        display.textContent = format(remaining);
      });

      controls.appendChild(toggleBtn);
      controls.appendChild(resetBtn);
      wrap.appendChild(display);
      wrap.appendChild(controls);
      container.appendChild(wrap);

      return () => stop();
    }
  };
})();
