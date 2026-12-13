"use strict";
/* Reporting problems. Errors are only remembered while the app is open (the last 20, nothing is saved on your PC),
   and only go to GitHub when you click Report and send the issue yourself. Loaded first, so it also catches errors while the app starts. */
let rpShown = false, rpKept = [], rpCount = 0; // rpCount: every note so far, also the ones no longer kept
try { localStorage.removeItem("r2compass.errors"); } catch {} // 1.5.1 test builds kept them between starts
const rpLog = () => rpKept;
function rpNote(kind, msg, where) {
  rpKept = [...rpKept, { n: ++rpCount, t: new Date().toTimeString().slice(0, 8), kind, msg: String(msg || "").slice(0, 400), where: String(where || "").slice(0, 200), page: location.hash || "#/" }].slice(-20);
}
/** A problem the app didn't expect: remember it, and offer to report it (once per start). */
function rpCrash(msg, where) {
  rpNote("error", msg, where);
  if (rpShown || !document.body) return;
  rpShown = true;
  const el = document.createElement("div");
  el.className = "rp-oops";
  el.innerHTML = `<span>⚠ Something went wrong in Run Compass.</span><a href="${rpBugUrl()}" target="_blank" rel="noopener">Report it</a><button aria-label="Close">✕</button>`;
  el.querySelector("button").onclick = () => el.remove();
  el.querySelector("a").onclick = () => setTimeout(() => el.remove(), 300);
  document.body.append(el);
}
window.addEventListener("error", (e) => { if (e.error || e.message) rpCrash(e.message, e.error && e.error.stack ? e.error.stack.split("\n").slice(0, 3).join(" | ") : `${e.filename || ""}:${e.lineno || ""}`); });
window.addEventListener("unhandledrejection", (e) => { const r = e.reason || {}; rpCrash(r.message || String(r), r.stack ? r.stack.split("\n").slice(0, 3).join(" | ") : ""); });
{ const ce = console.error.bind(console); console.error = (...a) => { rpNote("note", a.map((x) => (x && x.message) || String(x)).join(" ")); ce(...a); }; }

// The last pages you opened (this start only), so a report from Settings still shows where the problem was.
let rpTrail = [];
const rpStep = () => { const h = location.hash || "#/"; if (rpTrail[rpTrail.length - 1] !== h) rpTrail = [...rpTrail, h].slice(-5); };
rpStep();
window.addEventListener("hashchange", rpStep);

// ---------------------------------------------------------------- GitHub issues, filled in for you
const rpRepo = () => (typeof REPO_URL !== "undefined" ? REPO_URL : "https://github.com/1upRed/remnant2-tracker");
const rpVersion = () => { const d = typeof desktopInfo !== "undefined" && desktopInfo; return d ? `${d.version}${d.test ? ` test ${d.build || ""}` : ""}` : "browser version"; };
const rpHow = () => (window.runCompass ? "Windows app" : "In the browser (start.bat / npm start)");
const rpQ = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
/** What helps to find a bug: where you were, and the last errors. Nothing from your save. */
function rpInfo() {
  const errs = rpLog().slice(-6).map((x) => `${x.t} ${x.kind} on ${x.page}: ${x.msg}${x.where ? `\n    at ${x.where}` : ""}`).join("\n");
  rpStep();
  return `Last pages: ${rpTrail.join(" → ")} (now)\nScreen: ${innerWidth}x${innerHeight} at ${devicePixelRatio}x\n${errs ? `Errors since the app was opened:\n\`\`\`\n${errs.slice(-1400)}\n\`\`\`` : "No errors since the app was opened."}`;
}
const rpBugUrl = () => `${rpRepo()}/issues/new?${rpQ({ template: "bug.yml", how: rpHow(), version: rpVersion(), extra: rpInfo() })}`;
/** "This is wrong" for one item or place. */
const rpWrongUrl = (name, says) => `${rpRepo()}/issues/new?${rpQ({ template: "wrong-info.yml", title: `Wrong info: ${name}`, what: name, wrong: `Run Compass says: ${says || "…"}\nWhat's right: `, version: rpVersion() })}`;
/** The small link at the bottom of an item or place box. */
const rpWrong = (name, says) => `<a class="rp-wrong" target="_blank" rel="noopener" href="${esc(rpWrongUrl(name, says))}" title="Tell us what's wrong here (opens GitHub)">⚑ Wrong info?</a>`;
const rpOpen = () => window.open(rpBugUrl(), "_blank", "noopener");
// Help → Report a problem… in the app's menu
if (window.runCompass && window.runCompass.onReport) window.runCompass.onReport(rpOpen);
