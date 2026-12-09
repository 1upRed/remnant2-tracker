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
  app.checkForUpdate().then((update) => {
    if (!update) return;
    const el = (tag, cls, text) => { const x = document.createElement(tag); x.className = cls; x.textContent = text; return x; };
    const card = el("div", "update-card", "");
    card.setAttribute("role", "status");
    card.append(el("b", "", `Version ${update.version} is available`));
    card.append(el("div", "update-notes", update.notes || "Your progress stays when you update."));
    const btns = el("div", "update-btns", "");
    const get = el("button", "btn", "Download");
    const later = el("button", "btn ghost", "Later");
    get.onclick = () => { app.downloadUpdate(); card.remove(); };
    later.onclick = () => card.remove();
    btns.append(get, later);
    card.append(btns);
    document.body.append(card);
  }).catch(() => { /* offline: just carry on */ });
})();
