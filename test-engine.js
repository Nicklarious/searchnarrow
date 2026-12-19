"use strict";
const path = require("path");
const engine = require(path.join(__dirname, "engine.js"));
const assert = (c, m) => {
  if (!c) throw new Error(m);
};

const brew = engine.understand("brew install nginx");
assert(brew.os === "mac", "brew is mac");
assert(brew.intent === "install", "install intent");

const apt = engine.understand("apt install nginx on ubuntu");
assert(apt.os === "linux", "apt is linux");
assert(apt.distro === "ubuntu", "ubuntu distro");

const win = engine.understand("winget install nginx");
assert(win.os === "windows", "winget is windows");

const pyErr = engine.understand("python traceback module not found");
assert(pyErr.language === "python", "python language");
assert(pyErr.intent === "error", "error intent");

const cats = engine.understand("pictures of cats");
assert(cats.technical === false, "cats is not technical");
const catChips = engine.chipsFor(cats, "google");
assert(catChips.length === 0, "no chips on a non-technical query");

const chips = engine.chipsFor(brew, "google", new Date("2026-12-18T00:00:00Z"));
const ids = chips.map((c) => c.id);
assert(ids.indexOf("mac") !== -1, "mac chip");
assert(ids.indexOf("github") !== -1, "github chip for technical install");
assert(ids.indexOf("year") !== -1, "past year on google");
assert(ids.indexOf("cli") !== -1, "cli chip");

const ddgChips = engine.chipsFor(brew, "duckduckgo", new Date("2026-12-18T00:00:00Z"));
assert(ddgChips.every((c) => c.id !== "year"), "no after: on DuckDuckGo");

const withGh = engine.applyChip("brew install nginx", { operator: "site:github.com" }, true);
assert(withGh.indexOf("site:github.com") !== -1, "adds site");
const withoutGh = engine.applyChip(withGh, { operator: "site:github.com" }, false);
assert(withoutGh.indexOf("site:github.com") === -1, "removes site");
assert(withoutGh.indexOf("brew install nginx") !== -1, "keeps text");

const dated = engine.applyChip("nginx", { id: "year", operator: "after:2025-12-18" }, true);
assert(/\bafter:2025-12-18\b/.test(dated), "adds after");
const undated = engine.applyChip(dated, { id: "year", operator: "after:2025-12-18" }, false);
assert(!/\bafter:/.test(undated), "removes after");

assert(engine.detectEngine("https://www.google.com/search?q=x") === "google", "google engine");
assert(engine.detectEngine("https://duckduckgo.com/?q=x") === "duckduckgo", "ddg engine");
assert(engine.queryFromURL("https://www.google.com/search?q=brew+install") === "brew install", "read q");

const next = engine.urlWithQuery("https://www.google.com/search?q=brew+install&hl=en", "brew install macos");
assert(next.indexOf("q=brew+install+macos") !== -1 || next.indexOf("q=brew%20install%20macos") !== -1, "write q");
assert(next.indexOf("hl=en") !== -1, "keep other params");

console.log("ok");
