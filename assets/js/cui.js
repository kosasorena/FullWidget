(function () {
  const store = window.FullWidgetStore;
  const mods = window.FullWidgetMods;
  const output = document.getElementById("output");
  const input = document.getElementById("cmd");
  const form = document.getElementById("form");

  const history = [];
  let histIdx = 0;

  function print(text, cls = "") {
    const line = document.createElement("div");
    line.className = "tty-line " + cls;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }

  function banner() {
    print("FullWidget WebConsole (v1.3 — Git .cfw mod installer)", "tty-ok");
    print("Type 'help' for available commands, 'start' to launch.", "tty-muted");
    print("");
  }

  /**
   * Parse GitHub repository reference:
   *   - owner/repo
   *   - owner/repo@branch
   *   - https://github.com/owner/repo
   *   - https://github.com/owner/repo.git
   *   - https://github.com/owner/repo/tree/branch
   */
  function parseGitHubRepo(input) {
    let ref = null;
    let cleaned = String(input || "").trim();

    if (cleaned.includes("@") && !cleaned.startsWith("http")) {
      const idx = cleaned.lastIndexOf("@");
      ref = cleaned.slice(idx + 1).trim();
      cleaned = cleaned.slice(0, idx).trim();
    }

    const urlMatch = cleaned.match(
      /^https?:\/\/github\.com\/([^/\s]+)\/([^/\s#?]+?)(?:\.git)?(?:\/tree\/([^/\s#?]+))?\/?$/i
    );
    if (urlMatch) {
      return {
        owner: urlMatch[1],
        repo: urlMatch[2],
        ref: urlMatch[3] || ref || null
      };
    }

    const shortMatch = cleaned.match(/^([^/\s]+)\/([^/\s]+?)(?:\.git)?$/);
    if (shortMatch) {
      return {
        owner: shortMatch[1],
        repo: shortMatch[2],
        ref: ref || null
      };
    }

    throw new Error(`Invalid GitHub repository: ${input}`);
  }

  async function installFromGit(rawRepo) {
    const { owner, repo, ref } = parseGitHubRepo(rawRepo);
    const refQuery = ref ? `?ref=${encodeURIComponent(ref)}` : "";
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/.fullwidget${refQuery}`;

    print(`fetching ${owner}/${repo}/.fullwidget${ref ? ` (${ref})` : ""} ...`, "tty-muted");

    const res = await fetch(apiUrl, {
      headers: { Accept: "application/vnd.github.v3+json" }
    });

    if (res.status === 404) {
      throw new Error(`.fullwidget/ directory not found in ${owner}/${repo}`);
    }
    if (!res.ok) {
      throw new Error(`GitHub API error: HTTP ${res.status}`);
    }

    const entries = await res.json();
    if (!Array.isArray(entries)) {
      throw new Error(".fullwidget must be a directory containing .cfw files");
    }

    const cfwFiles = entries.filter(
      (item) => item.type === "file" && item.name.toLowerCase().endsWith(".cfw")
    );

    if (cfwFiles.length === 0) {
      throw new Error(`no .cfw files found in ${owner}/${repo}/.fullwidget/`);
    }

    const cfg = store.load();
    const nextWidgets = new Set(cfg.widgets);
    let installedCount = 0;

    for (const file of cfwFiles) {
      const fileRes = await fetch(file.download_url);
      if (!fileRes.ok) {
        print(`failed: ${file.name} (HTTP ${fileRes.status})`, "tty-err");
        continue;
      }
      const source = await fileRes.text();
      const baseName = file.name.replace(/\.cfw$/i, "");
      const modId = `${repo}-${baseName}`.toLowerCase().replace(/[^a-z0-9_-]/g, "");

      const entry = mods.add(modId, source, {
        name: `${baseName}`,
        description: `${owner}/${repo} (.fullwidget/${file.name})`
      });
      nextWidgets.add(entry.id);
      installedCount++;
      print(`installed: ${entry.id}  <-  .fullwidget/${file.name}`, "tty-ok");
    }

    if (installedCount > 0) {
      store.update({ widgets: Array.from(nextWidgets), installed: true });
      print(`done: ${installedCount} mod(s) installed from ${owner}/${repo}`, "tty-ok");
    }
  }

  async function handleMod(args) {
    const sub = (args[0] || "list").toLowerCase();
    const cfg = store.load();

    if (sub === "list") {
      const list = mods.loadAll();
      if (list.length === 0) {
        print("No .cfw mods installed.", "tty-muted");
        return;
      }
      list.forEach((m) => {
        const active = cfg.widgets.includes(m.id) ? "[x]" : "[ ]";
        const ph = (m.placeholders || []).map((f) => `${f.name}:${f.type}`).join(", ");
        print(`  ${active} ${m.id.padEnd(20)} { ${ph || "-"} }`);
      });
      return;
    }

    if (sub === "install") {
      if (args[1] === "git") {
        const target = args[2];
        if (!target) {
          print("usage: mod install git <owner/repo[@branch] | GitHub URL>", "tty-warn");
          return;
        }
        try {
          await installFromGit(target);
        } catch (e) {
          print(`error: ${e.message}`, "tty-err");
        }
        return;
      }
      print("usage: mod install git <owner/repo[@branch] | GitHub URL>", "tty-warn");
      return;
    }

    if (sub === "add") {
      const id = args[1];
      const source = args.slice(2).join(" ");
      if (!id || !source) {
        print("usage: mod add <id> <FormatOrder(.cfw) template>", "tty-warn");
        return;
      }
      try {
        const entry = mods.add(id, source);
        const next = new Set(cfg.widgets);
        next.add(entry.id);
        store.update({ widgets: Array.from(next), installed: true });
        print(`mod added & enabled: ${entry.id}`, "tty-ok");
      } catch (e) {
        print(`error: ${e.message}`, "tty-err");
      }
      return;
    }

    if (sub === "load") {
      const id = args[1];
      const url = args[2];
      if (!id || !url) {
        print("usage: mod load <id> <url_to_file.cfw>", "tty-warn");
        return;
      }
      try {
        if (!url.toLowerCase().endsWith(".cfw")) {
          print("warn: expected a .cfw (CustomFullWidget) file extension", "tty-warn");
        }
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const entry = mods.add(id, text, { description: `loaded from ${url}` });
        const next = new Set(cfg.widgets);
        next.add(entry.id);
        store.update({ widgets: Array.from(next), installed: true });
        print(`mod loaded & enabled: ${entry.id} (${url})`, "tty-ok");
      } catch (e) {
        print(`error: ${e.message}`, "tty-err");
      }
      return;
    }

    if (sub === "set") {
      const id = args[1];
      const key = args[2];
      const val = args.slice(3).join(" ");
      if (!id || !key) {
        print("usage: mod set <id> <placeholder> <value>", "tty-warn");
        return;
      }
      try {
        mods.setVar(id, key, val);
        print(`mod var set: ${id}.${key} = ${val}`, "tty-ok");
      } catch (e) {
        print(`error: ${e.message}`, "tty-err");
      }
      return;
    }

    if (sub === "show") {
      const id = args[1];
      const m = id ? mods.get(id) : null;
      if (!m) {
        print(`mod not found: ${id || ""}`, "tty-err");
        return;
      }
      print(JSON.stringify(m, null, 2));
      return;
    }

    if (sub === "remove" || sub === "rm") {
      const id = args[1];
      if (!id) {
        print("usage: mod remove <id>", "tty-warn");
        return;
      }
      const removed = mods.remove(id);
      if (removed) {
        store.update({ widgets: cfg.widgets.filter((w) => w !== id) });
        print(`mod removed: ${id}`, "tty-ok");
      } else {
        print(`mod not found: ${id}`, "tty-err");
      }
      return;
    }

    print("usage: mod <list|install git|add|load|set|show|remove>", "tty-warn");
  }

  async function run(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    histIdx = history.length;

    print(`root@fullwidget ~ # ${line}`, "tty-muted");

    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const cfg = store.load();
    const catalog = window.FullWidgets || {};

    switch (cmd) {
      case "help":
        print("Commands:");
        print("  list                           利用可能なウィジェット / mod 一覧");
        print("  install <id ...>               ウィジェットまたは mod を有効化");
        print("  remove <id ...>                ウィジェットまたは mod を無効化");
        print("  mod list                       インストール済み .cfw mod 一覧");
        print("  mod install git <repo>         GitHub の .fullwidget/*.cfw を導入");
        print("  mod add <id> <cfw>             FormatOrder 書式の文字列から mod を追加");
        print("  mod load <id> <url>            URL から .cfw ファイルを読込");
        print("  mod set <id> <key> <val>       mod 内のプレースホルダー値を上書き");
        print("  mod show <id>                  mod の詳細を表示");
        print("  mod remove <id>                mod を削除");
        print("  theme <name>                   monochrome | ink | amber | paper");
        print("  layout <mode>                  focus | split | grid");
        print("  set title <text>               見出し / AFKタイトルを設定");
        print("  set memo <text>                メモ本文を設定");
        print("  status                         現在の設定を表示");
        print("  start                          インストール完了としてメイン画面を起動");
        print("  gui                            GUIインストーラーへ移動");
        print("  clear                          画面を消去");
        print("  reset                          設定を初期化");
        break;

      case "list":
        Object.values(catalog).forEach((w) => {
          const mark = cfg.widgets.includes(w.id) ? "[x]" : "[ ]";
          print(`  ${mark} ${w.id.padEnd(20)} ${w.description}`);
        });
        break;

      case "mod":
        await handleMod(args);
        break;

      case "install": {
        if (args.length === 0) {
          print("usage: install <widget_id ...>", "tty-warn");
          break;
        }
        const next = new Set(cfg.widgets);
        args.forEach((id) => {
          if (catalog[id]) {
            next.add(id);
            print(`installed: ${id}`, "tty-ok");
          } else {
            print(`unknown widget: ${id}`, "tty-err");
          }
        });
        store.update({ widgets: Array.from(next), installed: true });
        break;
      }

      case "remove": {
        if (args.length === 0) {
          print("usage: remove <widget_id ...>", "tty-warn");
          break;
        }
        const next = cfg.widgets.filter((id) => !args.includes(id));
        store.update({ widgets: next });
        print(`active widgets: ${next.join(", ") || "(none)"}`, "tty-ok");
        break;
      }

      case "theme":
        if (!store.THEMES.includes(args[0])) {
          print(`usage: theme <${store.THEMES.join(" | ")}>`, "tty-warn");
          break;
        }
        store.update({ theme: args[0] });
        print(`theme set to ${args[0]}`, "tty-ok");
        break;

      case "layout":
        if (!store.LAYOUTS.includes(args[0])) {
          print(`usage: layout <${store.LAYOUTS.join(" | ")}>`, "tty-warn");
          break;
        }
        store.update({ layout: args[0] });
        print(`layout set to ${args[0]}`, "tty-ok");
        break;

      case "set": {
        const key = args[0];
        const value = args.slice(1).join(" ");
        if (key === "title" && value) {
          store.update({ title: value });
          print(`title = "${value}"`, "tty-ok");
        } else if (key === "memo" && value) {
          store.update({ memoText: value });
          print(`memo updated`, "tty-ok");
        } else {
          print("usage: set <title|memo> <text>", "tty-warn");
        }
        break;
      }

      case "status":
        print(JSON.stringify(cfg, null, 2));
        break;

      case "start":
        store.update({ installed: true });
        print("starting FullWidget...", "tty-ok");
        setTimeout(() => {
          location.href = "Widget.html";
        }, 250);
        break;

      case "gui":
        location.href = "gui.html";
        break;

      case "clear":
        output.innerHTML = "";
        break;

      case "reset":
        store.reset();
        mods.clearAll();
        print("config and mods reset.", "tty-warn");
        break;

      default:
        print(`command not found: ${cmd} (type 'help')`, "tty-err");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      if (histIdx > 0) histIdx--;
      input.value = history[histIdx] || "";
    } else if (e.key === "ArrowDown") {
      if (histIdx < history.length) histIdx++;
      input.value = history[histIdx] || "";
    }
  });

  banner();
  input.focus();
})();
