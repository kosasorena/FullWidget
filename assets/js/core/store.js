(function () {
  const STORAGE_KEY = "fullwidget.config.v1";

  const DEFAULTS = {
    installed: false,
    theme: "monochrome",
    layout: "split",
    title: "AFK",
    subtitle: "Away from keyboard",
    showSeconds: true,
    widgets: ["clock", "memo"],
    memoText: "離席中です。\n用件はメッセージでお願いします。",
    timerMinutes: 25
  };

  const THEMES = ["monochrome", "ink", "amber", "paper"];
  const LAYOUTS = ["focus", "split", "grid"];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULTS,
        ...parsed,
        widgets: Array.isArray(parsed.widgets) && parsed.widgets.length > 0
          ? parsed.widgets
          : [...DEFAULTS.widgets]
      };
    } catch {
      return { ...DEFAULTS };
    }
  }

  function save(config) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return config;
  }

  function update(patch) {
    const next = { ...load(), ...patch };
    return save(next);
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return { ...DEFAULTS };
  }

  function applyTheme(theme) {
    const valid = THEMES.includes(theme) ? theme : "monochrome";
    document.documentElement.setAttribute("data-theme", valid);
    return valid;
  }

  window.FullWidgetStore = {
    STORAGE_KEY,
    DEFAULTS,
    THEMES,
    LAYOUTS,
    load,
    save,
    update,
    reset,
    applyTheme
  };
})();
