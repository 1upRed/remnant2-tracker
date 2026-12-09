/* Only does something inside the desktop app: shows a card when a newer version is out,
   and marks the test version so it can't be mistaken for the real one. */
(function () {
  const app = window.runCompass;
  if (!app) return;
  if (app.buildInfo) app.buildInfo().then((b) => {
    if (!b || !b.test) return;
    document.body.classList.add("test-build");
    document.title = "TEST · " + document.title;
    const bar = document.createElement("div");
    bar.className = "test-bar";
    bar.textContent = `TEST VERSION ${b.version} · ${b.build} · separate progress, your real runs are not touched`;
    document.body.prepend(bar);
  }).catch(() => { /* older app */ });
  // Checks at start, every hour while the app is open, and when you come back to the window
  // after a while. "Later" hides that version until the next start; a newer one still shows.
  const HOUR = 60 * 60 * 1000;
  let lastCheck = 0;
  let laterFor = "";
  function showUpdate(update) {
    if (!update || update.version === laterFor) return;
    const old = document.querySelector(".update-card");
    if (old) { if (old.dataset.version === update.version) return; old.remove(); }
    const el = (tag, cls, text) => { const x = document.createElement(tag); x.className = cls; x.textContent = text; return x; };
    const card = el("div", "update-card", "");
    card.dataset.version = update.version;
    card.setAttribute("role", "status");
    card.append(el("b", "", `Version ${update.version} is available`));
    const notes = el("div", "update-notes", "");
    let list = null;
    for (const line of (update.notes || "Your progress stays when you update.").split(/\r?\n/)) { // "- text" lines become a list
      const t = line.replace(/\*\*/g, "").trim();
      if (!t) continue;
      if (/^[-*] /.test(t)) { if (!list) notes.append((list = el("ul", "", ""))); list.append(el("li", "", t.slice(2))); }
      else { list = null; notes.append(el(/^#/.test(t) ? "h3" : "p", "", t.replace(/^#+ */, ""))); }
    }
    card.append(notes);
    const btns = el("div", "update-btns", "");
    const get = el("button", "btn", "Download");
    const later = el("button", "btn ghost", "Later");
    get.onclick = () => { app.downloadUpdate(); card.remove(); };
    later.onclick = () => { laterFor = update.version; card.remove(); };
    btns.append(get, later);
    card.append(btns);
    document.body.append(card);
  }
  function check() {
    lastCheck = Date.now();
    app.checkForUpdate().then(showUpdate).catch(() => { /* offline: try again later */ });
  }
  check();
  setInterval(check, HOUR);
  window.addEventListener("focus", () => { if (Date.now() - lastCheck > 15 * 60 * 1000) check(); });
})();
