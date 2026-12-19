(function () {
  const store = window.FullWidgetStore;
  const output = document.getElementById("output");
  const input = document.getElementById("cmd");
  const form = document.getElementById("form");

  const catalog = window.FullWidgets || {};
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
    print("FullWidget WebConsole (v1.0)", "tty-ok");
    print("Type 'help' for available commands, 'start' to launch.", "tty-muted");
    print("");
  }

  function run(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    histIdx = history.length;

    print(`root@fullwidget ~ # ${line}`, "tty-muted");

    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const cfg = store.load();

    switch (cmd) {
      case "help":
        print("Commands:");
        print("  list                     利用可能なウィジェット一覧");
        print("  install <id ...>         ウィジェットを追加 (例: install clock sys)");
        print("  remove <id ...>          ウィジェットを削除");
        print("  theme <name>             monochrome | ink | amber | paper");
        print("  layout <mode>            focus | split | grid");
        print("  set title <text>         見出し / AFKタイトルを設定");
        print("  set memo <text>          メモ本文を設定");
        print("  status                   現在の設定を表示");
        print("  start                    インストール完了としてメイン画面を起動");
        print("  gui                      GUIインストーラーへ移動");
        print("  clear                    画面を消去");
        print("  reset                    設定を初期化");
        break;

      case "list":
        Object.values(catalog).forEach((w) => {
          const mark = cfg.widgets.includes(w.id) ? "[x]" : "[ ]";
          print(`  ${mark} ${w.id.padEnd(10)} ${w.description}`);
        });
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
          location.href = "index.html";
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
        print("config reset to defaults.", "tty-warn");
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
