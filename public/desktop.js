/* Only does something inside the desktop app: shows a card when a newer version is out. */
(function () {
  const app = window.runCompass;
  if (!app) return;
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
