(function () {
  const MODS_KEY = "fullwidget.mods.v1";

  function loadAll() {
    try {
      const raw = localStorage.getItem(MODS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveAll(mods) {
    localStorage.setItem(MODS_KEY, JSON.stringify(mods));
    return mods;
  }

  function normalizeId(rawId) {
    const clean = String(rawId || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
    if (!clean) throw new Error("mod id must be alphanumeric (a-z, 0-9, -, _)");
    return clean;
  }

  /**
   * Build runtime context values passed into FormatOrder (.fo) placeholders.
   */
  function getContext(config, mod) {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const hms = `${hm}:${pad(now.getSeconds())}`;
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

    return {
      Title: config.title || "AFK",
      Subtitle: config.subtitle || "",
      Memo: config.memoText || "",
      Time: hm,
      TimeSec: hms,
      Date: date,
      Online: navigator.onLine,
      Theme: config.theme || "monochrome",
      ViewportW: window.innerWidth,
      ViewportH: window.innerHeight,
      TimerMin: Number(config.timerMinutes) || 25,
      Widgets: Array.isArray(config.widgets) ? config.widgets : [],
      ...(mod.vars || {})
    };
  }

  function createWidgetFromMod(mod) {
    const parsed = window.FormatOrder.parseFormatOrder(mod.source);
    return {
      id: mod.id,
      name: mod.name || mod.id,
      description: `[MOD .fo] ${mod.description || "FormatOrder custom widget"}`,
      isMod: true,
      mount(container, config) {
        const wrap = document.createElement("div");
        wrap.className = "fo-mod-wrap";

        const out = document.createElement("pre");
        out.className = "fo-mod-output";

        function render() {
          const ctx = getContext(config, mod);
          out.textContent = parsed.format(ctx, { strict: false });
        }

        render();
        const timer = setInterval(render, 1000);
        wrap.appendChild(out);
        container.appendChild(wrap);

        return () => clearInterval(timer);
      }
    };
  }

  function registerAll() {
    window.FullWidgets = window.FullWidgets || {};
    const mods = loadAll();
    mods.forEach((mod) => {
      try {
        window.FullWidgets[mod.id] = createWidgetFromMod(mod);
      } catch (e) {
        console.error("Failed to register mod:", mod.id, e);
      }
    });
    return mods;
  }

  function add(rawId, source, meta = {}) {
    const id = normalizeId(rawId);
    // Validate .fo syntax before saving
    const parsed = window.FormatOrder.parseFormatOrder(source);

    const mods = loadAll().filter((m) => m.id !== id);
    const entry = {
      id,
      name: meta.name || id,
      description: meta.description || "",
      source: String(source),
      vars: meta.vars || {},
      placeholders: parsed.fields
    };
    mods.push(entry);
    saveAll(mods);

    window.FullWidgets = window.FullWidgets || {};
    window.FullWidgets[id] = createWidgetFromMod(entry);
    return entry;
  }

  function remove(rawId) {
    const id = normalizeId(rawId);
    const mods = loadAll();
    const next = mods.filter((m) => m.id !== id);
    saveAll(next);
    if (window.FullWidgets && window.FullWidgets[id]?.isMod) {
      delete window.FullWidgets[id];
    }
    return mods.length !== next.length;
  }

  function setVar(rawId, key, rawVal) {
    const id = normalizeId(rawId);
    const mods = loadAll();
    const target = mods.find((m) => m.id === id);
    if (!target) throw new Error(`mod not found: ${id}`);

    target.vars = target.vars || {};
    target.vars[key] = rawVal;
    saveAll(mods);
    window.FullWidgets[id] = createWidgetFromMod(target);
    return target;
  }

  function get(rawId) {
    const id = normalizeId(rawId);
    return loadAll().find((m) => m.id === id) || null;
  }

  function clearAll() {
    localStorage.removeItem(MODS_KEY);
  }

  // Auto-register saved mods on script load
  registerAll();

  window.FullWidgetMods = {
    MODS_KEY,
    loadAll,
    add,
    remove,
    setVar,
    get,
    clearAll,
    registerAll
  };
})();
