/* SearchNarrow engine. Understand the query, then offer narrowing chips. No network, no AI. */
(function (root) {
  "use strict";

  var DISTROS = [
    { id: "ubuntu", label: "Ubuntu", re: /\bubuntu\b/i, token: "ubuntu" },
    { id: "debian", label: "Debian", re: /\bdebian\b/i, token: "debian" },
    { id: "fedora", label: "Fedora", re: /\bfedora\b/i, token: "fedora" },
    { id: "arch", label: "Arch", re: /\barch(linux)?\b/i, token: "arch linux" }
  ];

  var LANGUAGES = [
    { id: "python", label: "Python", re: /\b(python|pip3?|pyproject|django|pytest)\b/i },
    { id: "javascript", label: "JavaScript", re: /\b(javascript|nodejs|node\.js|\bnpm\b|\byarn\b|\bpnpm\b)\b/i },
    { id: "swift", label: "Swift", re: /\b(swiftui|\bswift\b|xcode)\b/i },
    { id: "rust", label: "Rust", re: /\b(rustc|\bcargo\b|\brust\b)\b/i },
    { id: "go", label: "Go", re: /\b(golang|\bgo mod\b)\b/i }
  ];

  function stripOps(q) {
    return String(q || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function hasToken(q, token) {
    var escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|\\s)" + escaped + "(?=\\s|$)", "i").test(q);
  }

  function hasSite(q, host) {
    return new RegExp("\\bsite:" + host.replace(/\./g, "\\.") + "\\b", "i").test(q);
  }

  function hasFiletype(q, ext) {
    return new RegExp("\\bfiletype:" + ext + "\\b", "i").test(q);
  }

  function hasAfter(q) {
    return /\bafter:\d{4}-\d{2}-\d{2}\b/i.test(q);
  }

  function understand(raw) {
    var q = stripOps(raw);
    var text = q.replace(/\b(site|filetype|after|before|intitle|inurl):[^\s]+/gi, " ");
    var os = null;
    if (/\b(macos|mac os|\bos x\b|homebrew|\bbrew install\b|macports|osascript|apple silicon|\bm1\b|\bm2\b|\bm3\b|\bm4\b|finder\.app)\b/i.test(text) ||
        /\b(swiftui|xcode)\b/i.test(text)) {
      os = "mac";
    } else if (/\b(windows|win10|win11|powershell|winget|chocolatey|regedit|cmd\.exe)\b/i.test(text)) {
      os = "windows";
    } else if (/\b(linux|ubuntu|debian|fedora|arch linux|pacman|apt-get|\bapt \b|dnf |systemd)\b/i.test(text)) {
      os = "linux";
    }

    var distro = null;
    for (var i = 0; i < DISTROS.length; i++) {
      if (DISTROS[i].re.test(text)) {
        distro = DISTROS[i].id;
        os = "linux";
        break;
      }
    }

    var language = null;
    for (var j = 0; j < LANGUAGES.length; j++) {
      if (LANGUAGES[j].re.test(text)) {
        language = LANGUAGES[j].id;
        break;
      }
    }

    var intent = "general";
    if (/\b(error|exception|traceback|failed|errno|undefined is not)\b/i.test(text)) intent = "error";
    else if (/\b(install|setup|download|get started)\b/i.test(text)) intent = "install";
    else if (/\b(docs|documentation|man page|reference|api)\b/i.test(text)) intent = "docs";
    else if (/\b(how to|tutorial|guide)\b/i.test(text)) intent = "howto";
    else if (/\b vs \b|\bversus\b|\bcompare\b/i.test(text)) intent = "compare";

    var technical = !!(os || language || intent !== "general" ||
      /\b(cli|terminal|command|package|library|framework|server|config)\b/i.test(text));

    return {
      query: q,
      os: os,
      distro: distro,
      language: language,
      intent: intent,
      technical: technical
    };
  }

  function yearAgoISO(now) {
    var d = now ? new Date(now) : new Date();
    d.setFullYear(d.getFullYear() - 1);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function chipsFor(info, engine, now) {
    engine = engine || "google";
    var q = info.query || "";
    var chips = [];
    var showOS = info.technical || info.intent === "install" || info.intent === "error" || info.intent === "howto";

    function push(chip) {
      if (chip.present) chip.selected = true;
      chips.push(chip);
    }

    if (showOS) {
      push({
        id: "mac",
        group: "os",
        label: "Mac",
        why: "Limit results to macOS.",
        present: info.os === "mac" || /\bmacos\b/i.test(q),
        token: "macos"
      });
      push({
        id: "windows",
        group: "os",
        label: "Windows",
        why: "Limit results to Windows.",
        present: info.os === "windows" || /\bwindows\b/i.test(q),
        token: "windows"
      });
      push({
        id: "linux",
        group: "os",
        label: "Linux",
        why: "Limit results to Linux.",
        present: info.os === "linux" || /\blinux\b/i.test(q),
        token: "linux"
      });
    }

    if (info.os === "linux" || info.distro || (showOS && info.os === "linux")) {
      DISTROS.forEach(function (d) {
        push({
          id: d.id,
          group: "distro",
          label: d.label,
          why: "Narrow to " + d.label + ".",
          present: info.distro === d.id || hasToken(q, d.token),
          token: d.token
        });
      });
    }

    if (info.technical || info.intent === "install") {
      push({
        id: "cli",
        group: "shape",
        label: "CLI",
        why: "Prefer terminal commands.",
        present: /\b(cli|terminal|command)\b/i.test(q),
        token: "cli"
      });
      push({
        id: "app",
        group: "shape",
        label: "App",
        why: "Prefer graphical apps.",
        present: /\b(gui|\bapp\b)\b/i.test(q),
        token: "app"
      });
    }

    if (info.technical || info.intent === "error" || info.language) {
      push({
        id: "github",
        group: "place",
        label: "GitHub",
        why: "Only github.com.",
        present: hasSite(q, "github.com"),
        operator: "site:github.com"
      });
    }

    if (info.intent === "docs" || info.intent === "howto" || info.intent === "install") {
      push({
        id: "docs",
        group: "place",
        label: "Docs",
        why: "Prefer documentation pages.",
        present: /\b(documentation|docs)\b/i.test(q),
        token: "documentation"
      });
    }

    if (info.language) {
      var lang = LANGUAGES.filter(function (l) { return l.id === info.language; })[0];
      if (lang) {
        push({
          id: "lang-" + lang.id,
          group: "lang",
          label: lang.label,
          why: "Keep this language in the query.",
          present: true,
          token: lang.label.toLowerCase()
        });
      }
    }

    if (info.intent === "howto" || info.intent === "docs") {
      push({
        id: "pdf",
        group: "type",
        label: "PDF",
        why: "Only PDF files.",
        present: hasFiletype(q, "pdf"),
        operator: "filetype:pdf"
      });
    }

    if (engine !== "duckduckgo" && (info.intent === "install" || info.intent === "error" || info.technical)) {
      push({
        id: "year",
        group: "time",
        label: "Past year",
        why: "Pages indexed in the last year.",
        present: hasAfter(q),
        operator: "after:" + yearAgoISO(now)
      });
    }

    if (info.language && (info.intent === "install" || info.intent === "compare")) {
      push({
        id: "mit",
        group: "license",
        label: "MIT",
        why: "Look for MIT-licensed projects.",
        present: /"mit license"|\bmit license\b/i.test(q),
        token: '"MIT license"'
      });
    }

    return chips;
  }

  function applyChip(q, chip, on) {
    q = stripOps(q);
    var piece = chip.operator || chip.token;
    if (!piece) return q;
    if (on) {
      if (chip.operator && q.indexOf(chip.operator.split(":")[0] + ":") !== -1 && chip.id === "year") {
        q = q.replace(/\bafter:\d{4}-\d{2}-\d{2}\b/ig, "").replace(/\s+/g, " ").trim();
      }
      if (chip.operator && q.toLowerCase().indexOf(piece.toLowerCase()) !== -1) return q;
      if (chip.token && hasToken(q, chip.token.replace(/"/g, ""))) return q;
      return (q + " " + piece).replace(/\s+/g, " ").trim();
    }
    if (chip.operator) {
      var opRe = new RegExp("\\s*" + chip.operator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "ig");
      if (chip.id === "year") opRe = /\s*after:\d{4}-\d{2}-\d{2}\b/ig;
      return q.replace(opRe, " ").replace(/\s+/g, " ").trim();
    }
    var token = chip.token.replace(/"/g, "");
    var re = new RegExp('(\\s|^)"?' + token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"?(?=\\s|$)', "ig");
    return q.replace(re, " ").replace(/\s+/g, " ").trim();
  }

  function detectEngine(href) {
    var u = String(href || "");
    if (/duckduckgo\.com/i.test(u)) return "duckduckgo";
    if (/bing\.com/i.test(u)) return "bing";
    return "google";
  }

  function queryFromURL(href) {
    try {
      var url = new URL(href);
      return url.searchParams.get("q") || "";
    } catch (e) {
      return "";
    }
  }

  function urlWithQuery(href, q) {
    var url = new URL(href);
    url.searchParams.set("q", q);
    return url.toString();
  }

  var api = {
    stripOps: stripOps,
    understand: understand,
    chipsFor: chipsFor,
    applyChip: applyChip,
    detectEngine: detectEngine,
    queryFromURL: queryFromURL,
    urlWithQuery: urlWithQuery,
    yearAgoISO: yearAgoISO
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.SearchNarrow = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
