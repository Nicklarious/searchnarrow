(function () {
  "use strict";
  var E = globalThis.SearchNarrow;
  if (!E) return;
  if (document.getElementById("searchnarrow-root")) return;

  var BASE_KEY = "searchnarrow.base";
  var href = location.href;
  var engine = E.detectEngine(href);
  var current = E.queryFromURL(href);
  if (!current) return;

  try {
    if (!sessionStorage.getItem(BASE_KEY)) {
      sessionStorage.setItem(BASE_KEY, current);
    }
  } catch (err) {}

  var info = E.understand(current);
  var chips = E.chipsFor(info, engine);
  if (!chips.length) return;

  var root = document.createElement("div");
  root.id = "searchnarrow-root";
  root.className = "searchnarrow-bar";

  var why = "Understood this as";
  if (info.os) why += " a " + info.os + " search";
  else if (info.technical) why += " a technical search";
  else why += " a search";
  if (info.language) why += " about " + info.language;
  if (info.intent && info.intent !== "general") why += " (" + info.intent + ")";
  why += ". Pick chips to narrow it.";

  var head = document.createElement("div");
  head.className = "searchnarrow-head";
  var title = document.createElement("div");
  title.className = "searchnarrow-title";
  title.textContent = "SearchNarrow";
  var whyEl = document.createElement("div");
  whyEl.className = "searchnarrow-why";
  whyEl.textContent = why;
  var actions = document.createElement("div");
  actions.className = "searchnarrow-actions";
  var reset = document.createElement("button");
  reset.className = "searchnarrow-reset";
  reset.type = "button";
  reset.textContent = "Reset";
  reset.addEventListener("click", function () {
    var base = current;
    try {
      base = sessionStorage.getItem(BASE_KEY) || current;
    } catch (err2) {}
    location.href = E.urlWithQuery(location.href, base);
  });
  actions.appendChild(reset);
  head.appendChild(title);
  head.appendChild(whyEl);
  head.appendChild(actions);

  var row = document.createElement("div");
  row.className = "searchnarrow-chips";
  chips.forEach(function (chip) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = chip.label;
    btn.title = chip.why;
    if (chip.present) btn.className = "searchnarrow-on";
    btn.addEventListener("click", function () {
      var next = E.applyChip(current, chip, !chip.present);
      location.href = E.urlWithQuery(location.href, next);
    });
    row.appendChild(btn);
  });

  root.appendChild(head);
  root.appendChild(row);

  function mount() {
    if (document.getElementById("searchnarrow-root")) return true;
    var google = document.querySelector("#appbar") || document.querySelector("#top_nav") || document.querySelector("#center_col");
    var ddg = document.querySelector("#header_wrapper") || document.querySelector("#react-layout") || document.querySelector("#links");
    var bing = document.querySelector("#b_header") || document.querySelector("#b_content");
    var host = google || ddg || bing || document.body;
    if (!host) return false;
    if (host.parentNode && (host.id === "center_col" || host.id === "b_content" || host.id === "links")) {
      host.parentNode.insertBefore(root, host);
    } else if (host.nextSibling) {
      host.parentNode.insertBefore(root, host.nextSibling);
    } else {
      host.appendChild(root);
    }
    return true;
  }

  if (!mount()) {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (mount() || tries > 20) clearInterval(timer);
    }, 250);
  }
})();
