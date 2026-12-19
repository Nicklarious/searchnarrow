# SearchNarrow

A Chromium **add-on**, not a Mac app. It is not an AI search box and it does not log you in.

When you search on **Google, DuckDuckGo, or Bing**, SearchNarrow **reads the query**, decides what it looks like (Mac vs Windows vs Linux, install vs error vs docs, language), then shows **only the chips that fit**. Click a chip to rewrite the query. **Reset** restores the query from the start of this tab.

It uses local heuristics. There is no account and no model API.

<img src="docs/images/bar.png" width="720" alt="SearchNarrow bar on a search page with Mac, CLI, GitHub, Docs, and Reset chips">

It is not a blank dork builder. Extensions such as Advanced Search Builder already offer every operator at once. SearchNarrow waits until it understands the query, then narrows.

Chips can add:

- Mac / Windows / Linux, then Ubuntu, Debian, Fedora, or Arch when the query is already Linux
- CLI vs app
- `site:github.com`
- documentation
- `filetype:pdf`
- `after:` (Google and Bing only; DuckDuckGo’s documented syntax does not list it)
- `"MIT license"` when you are looking for a library

`inurl:` is not used on Google (Google’s current help list does not document it). DuckDuckGo still documents `site:`, `filetype:`, and `inurl:`.

## Install (Chrome, Edge, Opera GX)

1. Open `chrome://extensions`, `edge://extensions`, or `opera://extensions`.
2. Turn on **Developer mode**.
3. **Load unpacked** and pick this folder (the one with `manifest.json`).

Search on Google, DuckDuckGo, or Bing. The bar appears above the results when the query looks worth narrowing. A cat-photo search stays alone.

Do not email this folder. Gmail blocks `.js` attachments. Clone or download the zip from GitHub instead.

## Tests

```bash
node test-engine.js
```

## See also

- [FitSend](https://github.com/Nicklarious/fitsend) — shrink or zip a file so it fits the attach cap
- [DataWhy](https://github.com/Nicklarious/datawhy) — names what fills System Data
- [FrameLock](https://github.com/Nicklarious/framelock)
- [PulseClick](https://github.com/Nicklarious/pulseclick)
- [PulseReplay](https://github.com/Nicklarious/pulsereplay)
- [Cookie Save](https://github.com/Nicklarious/cookie-save)
- [Locked Drive Format](https://github.com/Nicklarious/locked-drive-format)

## License

MIT. Copyright (c) 2026 Nicklarious.
