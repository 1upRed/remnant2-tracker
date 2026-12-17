"use strict";
/* Remnant 2 · Run Compass
   Plain JS single-page app. Data comes from /api/data (data/worlds/*.js).
   Progress lives in localStorage and, when the server allows it, in progress.json. */

// ---------------------------------------------------------------- helpers
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

const TYPES = [
  { id: "weapon", label: "Weapons", icon: "⚔" },
  { id: "armor", label: "Armor", icon: "⛨" },
  { id: "ring", label: "Rings", icon: "◯" },
  { id: "amulet", label: "Amulets", icon: "❖" },
  { id: "relic", label: "Relics", icon: "♥" },
  { id: "mutator", label: "Mutators", icon: "✦" },
  { id: "mod", label: "Mods", icon: "⚙" },
  { id: "trait", label: "Traits", icon: "✧" },
  { id: "archetype", label: "Archetypes", icon: "♜" },
];
const TYPE = Object.fromEntries(TYPES.map((t) => [t.id, t]));
// Sub-categories for the checklist filter (Long Guns, Melee, Headgear, ...)
const MELEE_MUTATORS = new Set(["hyper charger", "volatile strike", "battle mage", "gladiator", "executor", "guts", "tainted blade", "dervish", "disengage",
  "edgelord", "latency", "misfortune", "opportunist", "overdrive", "reinvigorate", "resentment", "shielded strike", "shocker", "steadfast",
  "stormbringer", "striker", "transference", "vampire blade", "vengeful strike", "weaponlord", "shield breaker"]);
const SUBS = {
  weapon: [["Long Gun", "Long guns"], ["Hand Gun", "Hand guns"], ["Melee", "Melee"]],
  armor: [["Set", "Full sets"], ["Headgear", "Headgear"]],
  mutator: [["Ranged", "Ranged"], ["Melee", "Melee"]],
  mod: [["Craftable", "Swappable"], ["Built-in", "Built into a weapon"]],
  trait: [["Core", "Core"], ["Archetype", "Archetype"], ["Other", "Found in the world"]],
};
const ARCH_TRAITS = new Set(["ammo-reserves", "kinship", "swiftness", "triage", "longshot", "potency", "regrowth", "strong-back", "untouchable", "fortify",
  "flash-caster", "affliction", "gifted", "barrier"]);
const CORE_TRAITS = new Set(["vigor", "endurance", "spirit", "expertise"]);
function subOf(it) {
  if (it.type === "armor") return / Set$/.test(it.name) ? "Set" : "Headgear";
  if (it.type === "mod") return it.sources.some((s) => s.comesWith) ? "Built-in" : "Craftable";
  if (it.type === "mutator") return it.sub || (MELEE_MUTATORS.has(it.name.toLowerCase()) ? "Melee" : "Ranged");
  if (it.type === "trait") return CORE_TRAITS.has(it.id) ? "Core" : ARCH_TRAITS.has(it.id) || /archetype to 10/i.test(it.sources[0]?.how || "") ? "Archetype" : "Other";
  return it.sub || "";
}
const subLabel = (it) => { const k = subOf(it); const hit = (SUBS[it.type] || []).find(([v]) => v === k); return hit ? hit[1].replace(/s$/, "") : k; };
const KIND_LABEL = {
  zone: "Story zone", "world-boss": "World boss", boss: "Boss dungeon", side: "Side dungeon",
  "world-event": "World event", event: "Event", special: "Secret", area: "Area", "fixed-event": "Event (always there)", random: "Anywhere", ward13: "Ward 13", field: "Field area",
};
const DLC_LABEL = { base: "Base game", tak: "The Awakened King", tfk: "The Forgotten Kingdom", tdh: "The Dark Horizon" };
// Worlds that aren't filled in yet. Add a data/worlds/<id>.js file and it appears automatically.
const PLANNED_WORLDS = [
  { id: "yaesha", name: "Yaesha" }, { id: "nerud", name: "N'Erud" },
  { id: "root-earth", name: "Root Earth" }, { id: "labyrinth", name: "Labyrinth" },
];
const IMG_BASE = "https://remnant2.wiki.gg/images/";

// ---------------------------------------------------------------- zoom
const ZOOM_KEY = "r2compass.zoom";
let zoom = 1;
try { const z = parseFloat(localStorage.getItem(ZOOM_KEY)); if (z >= 0.5 && z <= 2.5) zoom = z; } catch { /* ignore */ }
function applyZoom() {
  document.documentElement.style.zoom = zoom;
  const w = window.innerWidth / zoom;
  document.body.classList.toggle("narrow", w < 1150);
  document.body.classList.toggle("mobile", w < 760);
  document.body.classList.toggle("wide", w >= 1350);
  document.documentElement.style.setProperty("--vh", window.innerHeight / zoom + "px");
  placeZoomBox();
  const v = document.getElementById("zoomVal");
  if (v) v.textContent = Math.round(zoom * 100) + "%";
}
// The zoom control sits at the right end of the top bar, where it covers nothing.
// It cancels the page zoom, so it keeps the same size and the same spot on screen while you click + or −.
// On the "Follow me" page the top bar is hidden, so it goes back to the bottom-right corner.
function placeZoomBox() {
  const box = document.getElementById("zoomBox");
  if (!box) return;
  box.style.transform = `scale(${1 / zoom})`;
  const bar = document.querySelector(".topbar");
  const inBar = bar && !document.body.classList.contains("follow");
  box.classList.toggle("in-bar", !!inBar);
  box.style.right = `${(inBar ? 24 : 16) / zoom}px`;
  if (inBar) {
    box.style.bottom = "auto";
    box.style.top = `${Math.max(0, bar.offsetHeight * zoom - box.offsetHeight) / 2 / zoom}px`;
    document.documentElement.style.setProperty("--zoom-room", `${(box.offsetWidth + 20) / zoom}px`);
  } else {
    box.style.top = "auto";
    box.style.bottom = `${16 / zoom}px`;
  }
}
applyZoom();
window.addEventListener("resize", applyZoom);

// ---------------------------------------------------------------- data index
const DB = { worlds: [], world: new Map(), item: new Map(), loc: new Map(), choice: new Map(), items: [], puzzles: [], merged: {} };

function indexData(worlds) {
  DB.worlds = worlds;
  for (const w of worlds) {
    const wid = w.world.id;
    DB.world.set(wid, w);
    Object.assign(DB.merged, w.merged || {});
    for (const l of w.locations) DB.loc.set(l.id, { ...l, world: wid });
    for (const c of w.choices) DB.choice.set(c.id, { ...c, world: wid });
    for (const z of w.puzzles || []) DB.puzzles.push({ ...z, world: wid });
    for (const it of w.items) { const x = { ...it, world: wid }; DB.item.set(it.id, x); DB.items.push(x); }
  }
}

// ---------------------------------------------------------------- progress
const STORE_KEY = "r2compass.progress.v1";
let serverSave = false;
let P = blankProgress();
const ui = { type: "all", sub: "all", reward: "all", world: "all", show: "all", q: "", hunt: "all" };

function blankProgress() {
  return { version: 1, owned: {}, wanted: {}, runs: [], activeRun: null, settings: { dlc: { base: true, tak: true, tfk: true, tdh: true } } };
}

async function loadProgress() {
  let local = null;
  try { local = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { /* storage unavailable */ }
  let remote = null;
  if (serverSave) {
    try { const r = await fetch("/api/progress"); if (r.ok) remote = await r.json(); } catch { /* offline */ }
  }
  // newest save wins
  const pick = [remote, local].filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
  P = Object.assign(blankProgress(), pick || {});
  P.settings = Object.assign(blankProgress().settings, P.settings || {});
  P.wanted = P.wanted || {};
}

let saveTimer = null;
function save() {
  P.savedAt = Date.now();
  if (typeof stTrack === "function") stTrack(); // the day each new item showed up, for Stats
  try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch { /* ignore */ }
  const st = $("#saveState");
  if (!serverSave) { st.textContent = "Saved in browser"; return; }
  st.textContent = "Saving…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      const r = await fetch("/api/progress", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(P) });
      st.textContent = r.ok ? "Saved" : "Save failed";
    } catch { st.textContent = "Offline, saved in browser"; }
  }, 400);
}

// ---------------------------------------------------------------- import / export progress.json
let desktopInfo = null; // filled in by the desktop app: { test, version, build, dataDir }
const progressCounts = (p) => `${plural(p.runs.length, "run")}, ${plural(Object.values(p.owned || {}).filter(Boolean).length, "item")} ticked`;
const looksLikeProgress = (p) => !!p && typeof p === "object" && !!p.owned && typeof p.owned === "object" && Array.isArray(p.runs);

function exportProgress(name = "progress.json") {
  const url = URL.createObjectURL(new Blob([JSON.stringify(P, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function applyProgress(p) {
  P = Object.assign(blankProgress(), p);
  P.settings = Object.assign(blankProgress().settings, P.settings || {});
  P.wanted = P.wanted || {};
  chMigrate();
  syncBuiltIns();
  migrateRuns();
  P.runs = P.runs.filter((r) => DB.world.has(r.world));
  if (P.activeRun && !P.runs.some((r) => r.id === P.activeRun)) P.activeRun = null;
  save(); // newest save wins, so this replaces progress.json too
}

function importProgress() {
  // the desktop app has its own file picker, and keeps progress-before-import.json in the save folder
  if (window.runCompass && window.runCompass.importProgress) { window.runCompass.importProgress(); return; }
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    if (/\.(sav|bak\d*)$/i.test(f.name)) { alert(`${f.name} is a Remnant 2 game save, not a progress.json. Use “Read game save” for that one.`); return; }
    let p;
    try { p = JSON.parse(await f.text()); } catch { alert(`${f.name} isn't a readable progress file.`); return; }
    if (!looksLikeProgress(p)) { alert(`${f.name} isn't a Run Compass progress file.`); return; }
    const have = P.runs.length || Object.values(P.owned).some(Boolean);
    if (have && !confirm(`Replace what's here now (${progressCounts(P)}) with ${f.name} (${progressCounts(p)})?\n\nA copy of what's here now is downloaded first, as progress-before-import.json.`)) return;
    if (have) await backupProgress("progress-before-import.json");
    applyProgress(p);
    location.hash = "#/runs"; render();
    toast(`Progress imported: ${progressCounts(P)}`);
  };
  inp.click();
}

function progressHelp() {
  const d = desktopInfo;
  const here = d
    ? `In <code>${esc(d.dataDir)}</code>`
    : serverSave ? "In the Run Compass folder, next to <code>start.bat</code>" : "This page saves in this browser only";
  return `<details class="progress-help">
    <summary>📂 Already have progress? <b>Game save</b> or <b>progress.json</b>: which one do I need?</summary>
    <div class="progress-help-body">
      <p>These are two different files. <b>New to Run Compass? Use your game save.</b> Used Run Compass before? Import your progress.json.</p>
      <div class="which">
        <div class="which-card">
          <h3>🎮 Game save</h3>
          <p class="which-by">Made by <b>Remnant 2</b> · <code>profile.sav</code>, <code>save_0.sav</code>…</p>
          <p><b>Use it when</b> you've been playing and want Run Compass to know what you have.</p>
          <p><b>Fills in</b> your current run, its dungeons and events, and every item you own.</p>
          <p><b>What's here now</b> stays; it only adds to it.</p>
          <p class="dim">${d ? "Run Compass finds it by itself" : "You find it in"} <code>Saved Games\\Remnant2\\Steam\\…</code></p>
          <div class="row">${svButton("Read game save", "btn primary")}</div>
        </div>
        <div class="which-card">
          <h3>🧭 progress.json</h3>
          <p class="which-by">Made by <b>Run Compass</b></p>
          <p><b>Use it when</b> you come from the browser version or another PC, or want a backup back.</p>
          <p><b>Holds</b> all your runs, ticks, hunt list, reminders and choices.</p>
          <p><b>What's here now</b> gets replaced (a copy is kept as <code>progress-before-import.json</code>).</p>
          <p class="dim">${here}. ${d ? "From the browser version: in its folder, next to <code>start.bat</code>." : "From the Windows app: in <code>%APPDATA%\\Run Compass</code>."}</p>
          <div class="row"><button class="btn" data-act="import-progress">Import progress.json…</button><button class="btn ghost" data-act="export-progress">Save a copy</button>${d ? `<button class="btn ghost" data-act="open-save-folder">Open folder</button>` : ""}</div>
        </div>
      </div>
      <p class="dim">Have both? Import progress.json first, then read your game save on top of it.</p>
    </div>
  </details>`;
}

// ---------------------------------------------------------------- settings
const REPO_URL = "https://github.com/1upRed/remnant2-tracker";

// keeps a copy before something replaces or wipes your progress
// (app: in the save folder; browser: downloaded)
async function backupProgress(name) {
  if (window.runCompass && window.runCompass.backupProgress) {
    await window.runCompass.backupProgress(name, JSON.stringify(P, null, 2)).catch(() => {});
    return `${name} in the progress.json folder`;
  }
  exportProgress(name);
  return `${name} (downloaded)`;
}

const RESETS = {
  runs: {
    title: "Delete all runs?",
    what: () => `This deletes all ${plural(P.runs.length, "run")} of ${P.char === "m" ? "your list" : chInfo(P.char).name} and everything inside them: route, done marks, reminders and choices. Your ticked items and hunt list stay.`,
    button: "Delete all runs",
    file: "progress-before-deleting-runs.json",
    apply: () => { P.runs = []; P.campaigns = {}; P.activeRun = null; },
    done: "All runs deleted",
  },
  items: {
    title: "Untick all items?",
    what: () => `This unticks all ${plural(Object.values(P.owned).filter(Boolean).length, "item")} in the checklist of ${P.char === "m" ? "your list" : chInfo(P.char).name}. Your runs and hunt list stay.`,
    button: "Untick all items",
    file: "progress-before-unticking.json",
    apply: () => { P.owned = {}; if (P.settings.saveLink) P.settings.saveLink.items = false; }, // or live updating would tick them all again
    done: "All items unticked",
  },
  all: {
    title: "Reset everything?",
    what: () => `This wipes Run Compass back to a fresh install: every character with its runs and ticked items, your hunt lists, your DLC settings and the look (theme, colours, background). Use this to start over from scratch.`,
    button: "Reset everything",
    file: "progress-before-reset.json",
    apply: () => { P = blankProgress(); P.settings.fresh = true; svForget(); theme = themeDefault(); saveTheme(); applyTheme(); },
    done: "Run Compass is reset",
    typed: "RESET",
  },
};

function resetModal(kind) {
  const r = RESETS[kind];
  openModal(`<div class="reset-modal">
    <h2>⚠ ${esc(r.title)}</h2>
    <p>${esc(r.what())}</p>
    <p class="dim">A copy of your progress is kept first as <b>${esc(r.file)}</b>, so you can import it again if you change your mind.</p>
    ${r.typed ? `<label class="reset-typed"><span>Type <b>${r.typed}</b> to confirm</span><input id="resetTyped" autocomplete="off" spellcheck="false" /></label>` : ""}
    <div class="row"><span class="spacer"></span>
      <button class="btn ghost" data-close>Cancel</button>
      <button class="btn danger-solid" data-act="reset-go" data-id="${kind}" ${r.typed ? "disabled" : ""}>${esc(r.button)}</button></div>
  </div>`);
  const inp = $("#resetTyped");
  if (inp) {
    inp.focus();
    inp.addEventListener("input", () => { $("[data-act=reset-go]").disabled = inp.value.trim().toUpperCase() !== r.typed; });
  }
}

async function doReset(kind) {
  const r = RESETS[kind];
  const kept = await backupProgress(r.file);
  for (let i = 0; i < 25 && SV.busy; i++) await new Promise((ok) => setTimeout(ok, 200)); // a live update in between would put things back
  r.apply();
  applyProgress(P);
  closeModal();
  render();
  svRefreshNow(); svPill();
  toast(`${r.done}. Copy kept: ${kept}`);
}

function viewSettings() {
  const d = desktopInfo;
  const where = d ? `In <code>${esc(d.dataDir)}</code>`
    : serverSave ? "In <b>progress.json</b> in the Run Compass folder (next to <code>start.bat</code>)"
    : "In this browser only";
  const dlcRows = Object.entries(DLC_LABEL).filter(([k]) => DB.items.some((i) => (i.dlc || "base") === k)).map(([k, v]) => {
    const n = DB.items.filter((i) => (i.dlc || "base") === k).length;
    const on = P.settings.dlc[k] !== false;
    return `<label class="set-toggle"><input type="checkbox" data-act="set-dlc" data-id="${k}" ${on ? "checked" : ""} ${k === "base" ? "disabled" : ""}/>
      <span><b>${esc(v)}</b><small>${plural(n, "item")}</small></span></label>`;
  }).join("");
  return `
    <div class="page-head"><div><h1>Settings</h1><p>Your progress, which DLC you own, how it looks, and starting over.</p></div></div>
    <div class="set-cols">
    ${svKnown() ? "" : progressHelp()}
    <section class="panel set-sect">
      <h2>Your Run Compass progress <span class="dim">(progress.json)</span></h2>
      <p>${progressCounts(P)}${P.savedAt ? ` · last saved ${new Date(P.savedAt).toLocaleString()}` : ""}</p>
      <p class="dim">Run Compass's own file, with your ticks, runs, hunt list and choices. Saved: ${where}.</p>
      <div class="row">
        <button class="btn" data-act="import-progress">Import progress.json…</button>
        <button class="btn ghost" data-act="export-progress">Save a copy</button>
        ${d ? `<button class="btn ghost" data-act="open-save-folder">Open progress.json folder</button>` : ""}
      </div>
    </section>

    ${svSettings()}

    <section class="panel set-sect">
      <h2>DLC</h2>
      <p class="dim">Switch off DLC you don't own: its items, places and storylines are hidden everywhere. Nothing you ticked is lost.</p>
      <div class="set-toggles">${dlcRows}</div>
    </section>

    ${lookSection()}

    <section class="panel set-sect danger-zone">
      <h2>Start over</h2>
      <p class="dim">Each of these asks first, and keeps a copy of your progress before it changes anything.</p>
      <div class="set-reset"><div><b>Delete all runs</b><small>Keeps your ticked items and hunt list.</small></div><button class="btn danger" data-act="reset" data-id="runs" ${P.runs.length ? "" : "disabled"}>Delete all runs</button></div>
      <div class="set-reset"><div><b>Untick all items</b><small>Keeps your runs and hunt list.</small></div><button class="btn danger" data-act="reset" data-id="items" ${Object.values(P.owned).some(Boolean) ? "" : "disabled"}>Untick all items</button></div>
      <div class="set-reset"><div><b>Reset everything</b><small>Back to a fresh install: runs, items, hunt list, settings and look.</small></div><button class="btn danger-solid" data-act="reset" data-id="all">Reset everything</button></div>
    </section>

    <section class="panel set-sect">
      <h2>About</h2>
      <p>${d ? `Run Compass ${d.test ? "test version " : ""}${esc(d.version)}${d.build ? ` (${esc(d.build)})` : ""}` : "Run Compass, browser version"} · <a href="${REPO_URL}" target="_blank" rel="noopener">GitHub</a> </p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn small" href="${esc(rpBugUrl())}" target="_blank" rel="noopener">Report a problem</a><a class="btn small ghost" href="${REPO_URL}/issues/new?template=wrong-info.yml" target="_blank" rel="noopener">Report wrong info</a></div>
      <p class="dim" style="font-size:12.5px">Report a problem opens a GitHub issue that's filled in with your version, the page you're on and the last errors Run Compass noted. Nothing from your game save goes with it, and nothing is sent until you send the issue yourself.</p>
    </section></div>`;
}

// ---------------------------------------------------------------- look: themes, colours, background
// Kept per PC/browser (not in progress.json), so a background picture doesn't bloat your save.
const THEME_KEY = "r2compass.theme.v1";
const THEMES = {
  compass: { name: "Run Compass", bg: "#0c0d10", panel: "#171a20", text: "#e8e2d4", accent: "#c7503f", highlight: "#d9a94e" },
  root: { name: "Root", bg: "#0e0708", panel: "#1d1113", text: "#ecdcd6", accent: "#d0342c", highlight: "#e58a64" },
  yaesha: { name: "Yaesha", bg: "#080d0a", panel: "#131d16", text: "#e3e9d8", accent: "#5b9e5f", highlight: "#cdb45a" },
  nerud: { name: "N'Erud", bg: "#060b0e", panel: "#101b21", text: "#dbe8ec", accent: "#2b9fb0", highlight: "#8fd6e2" },
  losomn: { name: "Losomn", bg: "#0b0910", panel: "#191420", text: "#e7e0ee", accent: "#9467cc", highlight: "#dcae58" },
  labyrinth: { name: "Labyrinth", bg: "#090b10", panel: "#151a23", text: "#e7ecf3", accent: "#4f86da", highlight: "#e9d89c" },
};
const COLOR_FIELDS = [
  ["accent", "Accent", "buttons, active tab, progress bars"],
  ["highlight", "Highlight", "links, owned items, headings"],
  ["bg", "Background", "behind everything"],
  ["panel", "Panels", "cards and boxes"],
  ["text", "Text", ""],
];
const themeDefault = () => ({ preset: "compass", colors: {}, image: null, darken: 0.55, seeThrough: 0.15, blur: 6 });
let theme = themeDefault();
try { theme = Object.assign(themeDefault(), JSON.parse(localStorage.getItem(THEME_KEY)) || {}); } catch { /* first start */ }

const hexRgb = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbHex = (c) => "#" + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => rgbHex(hexRgb(a).map((x, i) => x + (hexRgb(b)[i] - x) * t));
const rgba = (h, a) => `rgba(${hexRgb(h).join(", ")}, ${a})`;
const themeColors = () => Object.assign({}, THEMES[theme.preset] || THEMES.compass, theme.colors);

function saveTheme() {
  try { localStorage.setItem(THEME_KEY, JSON.stringify(theme)); return true; }
  catch { return false; } // storage full: picture too big
}

function applyTheme() {
  const c = themeColors();
  const pic = !!theme.image;
  const see = pic ? theme.seeThrough : 0;
  const v = {
    "--bg": c.bg, "--bg2": rgba(mix(c.bg, c.panel, 0.5), 1 - see),
    "--panel": rgba(c.panel, 1 - see), "--panel2": rgba(mix(c.panel, c.text, 0.05), 1 - see),
    "--line": mix(c.panel, c.text, 0.12), "--line2": mix(c.panel, c.text, 0.2),
    "--text": c.text, "--muted": mix(c.text, c.bg, 0.38), "--dim": mix(c.text, c.bg, 0.55),
    "--red": c.accent, "--red-soft": rgba(c.accent, 0.14),
    "--gold": c.highlight, "--gold-soft": rgba(c.highlight, 0.14),
    "--topbar": rgba(c.bg, pic ? 0.8 : 0.92), "--well": mix(c.bg, "#000000", 0.2),
  };
  const root = document.documentElement.style;
  for (const [k, val] of Object.entries(v)) root.setProperty(k, val);
  const b = document.body.style;
  if (pic) {
    b.background = `linear-gradient(${rgba(c.bg, theme.darken)}, ${rgba(c.bg, theme.darken)}), url("${theme.image}") center / cover fixed no-repeat, ${c.bg}`;
  } else {
    b.background = `radial-gradient(1200px 600px at 80% -10%, ${rgba(c.accent, 0.08)}, transparent 60%), radial-gradient(900px 500px at -10% 10%, ${rgba(c.highlight, 0.05)}, transparent 60%), ${c.bg}`;
  }
  document.body.classList.toggle("has-bg-image", pic);
  root.setProperty("--panel-blur", pic ? `blur(${theme.blur}px)` : "none");
}

// shrinks the picture so it fits in the browser's storage (and stays fast)
function pickBackground() {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = "image/*";
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const old = theme.image;
      for (const [max, q] of [[2560, 0.85], [1920, 0.8], [1280, 0.75]]) {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        theme.image = cv.toDataURL("image/jpeg", q);
        if (saveTheme()) { applyTheme(); render(); toast("Background set"); return; }
      }
      theme.image = old; saveTheme();
      toast("That picture is too big to keep. Try a smaller one.");
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast(`${f.name} isn't a picture this can show`); };
    img.src = url;
  };
  inp.click();
}

function lookSection() {
  const c = themeColors();
  const presets = Object.entries(THEMES).map(([k, t]) => `<button class="theme-swatch ${theme.preset === k ? "on" : ""}" data-act="theme" data-id="${k}" title="${esc(t.name)}">
      <span class="sw" style="background:${t.bg};border-color:${mix(t.panel, t.text, 0.15)}"><i style="background:${t.panel}"></i><i style="background:${t.accent}"></i><i style="background:${t.highlight}"></i></span>${esc(t.name)}</button>`).join("");
  const colors = COLOR_FIELDS.map(([k, label, hint]) => `<label class="set-color"><input type="color" value="${c[k]}" data-act="theme-color" data-id="${k}" />
      <span><b>${label}</b>${hint ? `<small>${hint}</small>` : ""}</span>${theme.colors[k] ? `<button class="btn tiny ghost" data-act="theme-color-reset" data-id="${k}" title="Back to the theme's colour">↺</button>` : ""}</label>`).join("");
  const slider = (k, label, min, max, step, fmt) => `<label class="set-slider"><span>${label} <b data-val="${k}">${fmt(theme[k])}</b></span>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${theme[k]}" data-act="theme-range" data-id="${k}" /></label>`;
  const pct = (x) => Math.round(x * 100) + "%";
  return `<section class="panel set-sect">
      <h2>Look</h2>
      <p class="dim">Saved on this ${desktopInfo ? "PC" : "browser"} only, not in your progress.json.</p>
      <div class="set-sub">Theme</div>
      <div class="theme-swatches">${presets}</div>
      <div class="set-sub">Colours</div>
      <div class="set-colors">${colors}</div>
      <div class="set-sub">Background picture</div>
      <div class="row">
        <button class="btn" data-act="theme-image">${theme.image ? "Change picture…" : "Choose a picture…"}</button>
        ${theme.image ? `<button class="btn ghost" data-act="theme-image-remove">Remove picture</button>` : ""}
      </div>
      ${theme.image ? `<div class="set-sliders">
        ${slider("darken", "Darken the picture", 0, 0.9, 0.05, pct)}
        ${slider("seeThrough", "See-through panels", 0, 0.6, 0.05, pct)}
        ${slider("blur", "Blur behind panels", 0, 20, 1, (x) => x + "px")}
      </div>` : `<p class="dim">Any picture from your PC: a screenshot from the game works great. It's darkened so text stays readable.</p>`}
      <div class="row"><button class="btn ghost" data-act="theme-reset">Restore the default look</button></div>
    </section>`;
}

const dlcOn = (x) => P.settings.dlc[x.dlc || "base"] !== false;
const visibleItems = () => DB.items.filter(dlcOn);
const owned = (id) => !!P.owned[id];
// built-in mods can't be removed from their weapon, so they follow it
const builtInWeapon = (it) => it.sources.find((s) => s.comesWith)?.comesWith;
function setOwned(id, val) {
  const w = builtInWeapon(DB.item.get(id) || { sources: [] });
  if (w) id = w; // ticking a built-in mod ticks its weapon
  if (val) P.owned[id] = true; else delete P.owned[id];
  for (const it of DB.items) if (it.sources.some((s) => s.comesWith === id)) { if (val) P.owned[it.id] = true; else delete P.owned[it.id]; }
  save();
}
// places that were merged or renamed in the data: move old saves over
function migrateRuns() {
  let changed = false;
  P.campaigns = P.campaigns || {};
  for (const r of [...P.runs].sort((a, b) => a.created - b.created)) {
    if (!r.campaign) { r.campaign = uid(); changed = true; }
    if (!P.campaigns[r.campaign]) {
      const first = P.runs.filter((x) => x.campaign === r.campaign).sort((a, b) => a.created - b.created)[0];
      const st = storyOf(first)?.name || "", wn = worldShort(first.world);
      P.campaigns[r.campaign] = { name: `Run ${Object.keys(P.campaigns).length + 1} · ${st && st !== wn ? `${wn} · ${st}` : wn}`, created: first.created };
      changed = true;
    }
  }
  const to = (id) => (id in DB.merged ? DB.merged[id] : id);
  for (const r of P.runs) {
    const locs = [...new Set((r.locs || []).map(to))].filter((id) => DB.loc.has(id));
    if (locs.join() !== (r.locs || []).join()) { r.locs = locs; changed = true; }
    for (const obj of [r.done, r.remind]) if (obj) for (const [k, v] of Object.entries(obj)) {
      const n = to(v); if (typeof v === "string" && n !== v) { obj[k] = n; changed = true; }
      if (obj === r.done && to(k) !== k) { obj[to(k)] = v; delete obj[k]; changed = true; }
    }
  }
  if (changed) save();
}
function syncBuiltIns() {
  let changed = false;
  for (const it of DB.items) {
    const w = builtInWeapon(it);
    if (w && !!P.owned[w] !== !!P.owned[it.id]) { if (P.owned[w]) P.owned[it.id] = true; else delete P.owned[it.id]; changed = true; }
  }
  if (changed) save();
}

// items that get used up when you craft/trade for another one
const consumesOf = (it) => [...new Set(it.sources.flatMap((s) => s.consumes || []))];
const consumedBy = (id) => DB.items.filter((it) => it.sources.some((s) => (s.consumes || []).includes(id)));
function consumeModal(id) {
  const it = DB.item.get(id);
  const gone = consumesOf(it).filter(owned);
  const notes = it.sources.map((s) => s.consumesNote).filter(Boolean);
  openModal(`<div class="consume-modal"><h2>⚠ ${esc(it.name)} uses up items</h2>
    <p>Making ${esc(it.name)} takes these from your inventory:</p>
    <div class="row" style="flex-wrap:wrap;gap:6px">${gone.map((g) => itemChip(g)).join("")}</div>
    ${notes.map((n) => `<p class="dim">${esc(n)}</p>`).join("")}
    <p>Untick them so the checklist shows you still need to get them again?</p>
    <div class="modal-actions"><span class="spacer"></span>
      <button class="btn ghost" data-act="consume-keep" data-id="${id}">Keep them ticked</button>
      <button class="btn primary" data-act="consume-untick" data-id="${id}">Untick them</button></div></div>`);
}

// ---------------------------------------------------------------- run engine
const getRun = (id) => P.runs.find((r) => r.id === id);
const storyOf = (run) => DB.world.get(run.world).storylines.find((s) => s.id === run.storyline);

/** Everything that is reachable in this run right now. */
let huntUnveil = false; // true while the hunt check counts every place that rolled, also the ones you haven't seen yet
function activeLocs(run) {
  const w = DB.world.get(run.world);
  const s = storyOf(run);
  const unseen = huntUnveil ? [] : svHidden(run); // places you haven't been to yet stay a surprise
  const set = new Set([...s.zones.filter((z) => !unseen.includes(z) || run.locs.includes(z)), ...run.locs, ...(huntUnveil && run.saved ? run.saved.hidden || [] : [])]);
  for (const l of w.locations) {
    if ((l.kind === "random" || l.kind === "ward13") && l.storylines.includes(s.id) && dlcOn(l)) set.add(l.id);
  }
  let grew = true;
  while (grew) {
    grew = false;
    for (const l of w.locations) {
      if (l.within && set.has(l.within) && !set.has(l.id) && l.storylines.includes(s.id)) { set.add(l.id); grew = true; }
    }
  }
  return set;
}

/** Builds the run context: active locations, rejected choice options and locked items. */
function runCtx(run) {
  const story = storyOf(run);
  const active = activeLocs(run);
  const rejected = new Set();
  for (const [cid, oid] of Object.entries(run.choices || {})) {
    const c = DB.choice.get(cid);
    if (c) for (const o of c.options) if (o.id !== oid) rejected.add(`${cid}:${o.id}`);
  }
  const relevant = (it) => it.sources.filter((s) => DB.loc.get(s.loc)?.storylines.includes(story.id));
  // An item is locked when every way to get it in this storyline is dead:
  // its choice option was rejected, or it needs another item that is itself locked.
  const locked = new Set();
  let grew = true;
  const deadSource = (s) => (s.choice && rejected.has(s.choice)) || (s.needs || []).some((n) => locked.has(n) && !owned(n)) ||
    (s.comesWith && locked.has(s.comesWith) && !owned(s.comesWith));
  while (grew) {
    grew = false;
    for (const it of DB.items) {
      if (locked.has(it.id) || it.world !== run.world) continue;
      const rel = relevant(it);
      if (rel.length && rel.every(deadSource)) { locked.add(it.id); grew = true; }
    }
  }
  return { run, story, active, rejected, locked, relevant, deadSource };
}

/** Status of one item inside a run. */
function statusIn(it, ctx) {
  if (owned(it.id)) return { st: "owned" };
  const rel = ctx.relevant(it);
  if (!rel.length) return { st: "elsewhere" };
  if (ctx.locked.has(it.id)) return { st: "locked" };
  const live = rel.filter((s) => !ctx.deadSource(s));
  let here = live.filter((s) => srcInRun(s, ctx) && !svNotHere(ctx.run, it, s));
  if (!here.length) {
    // its own place is here, but a place it needs the quest item from isn't: say which (the Pulse Rifle without Terminus Station)
    const near = live.find((s) => ctx.active.has(s.loc));
    const short = near ? [...(near.alsoLocs || []).filter((l) => !ctx.active.has(l)), ...((near.anyLocs || []).some((l) => ctx.active.has(l)) ? [] : near.anyLocs || [])] : [];
    // the event is here, but in the other kind of dungeon: "This run it's in the Council Chamber, it needs a Shaed dungeon"
    const h = near && !short.length && (near.inside || []).length && !srcInside(near, ctx) ? eventHost(near, ctx) : "";
    const why = h ? `This run it's in ${DB.loc.get(h) ? DB.loc.get(h).name : h}; it needs ${near.insideName || "another dungeon"}` : near && (near.inside || []).length && !srcInside(near, ctx) ? `Needs ${near.insideName || "another dungeon"} in this run` : "";
    return { st: "not-rolled", sources: live, short, why };
  }
  // only during the fight (no hit, wearing something): once the save says that boss is beaten, it's gone this run
  const sv = ctx.run.saved, beaten = (x) => x.atKill && (sv ? (sv.beat || []).includes(x.loc) || (sv.finished && DB.loc.get(x.loc).kind === "world-boss") : (ctx.run.done || {})[x.loc]);
  if (here.every(beaten)) return { st: "not-rolled", sources: here, short: [], why: `You already beat the boss in ${DB.loc.get(here[0].loc).name} this run, and this only comes during that fight` };
  here = here.filter((x) => !beaten(x));
  const A = ctx.run.absent || {};
  const shut = (ctx.run.saved && ctx.run.saved.closed) || {}; // the save says you can't get in anymore this run (a Bone Harvester's lair)
  const gone = (x) => A[it.id] || (x.chanceKey && A["k:" + x.chanceKey]) || shut[x.loc];
  if (here.every(gone)) return { st: "absent", sources: here };
  here = here.filter((x) => !gone(x));
  const ready = here.filter((s) => (s.needs || []).every(owned));
  if (ready.length) return { st: "available", sources: ready };
  const missing = [...new Set(here.flatMap((s) => (s.needs || []).filter((n) => !owned(n))))];
  return { st: "blocked", sources: here, missing };
}

/** Needed items (available or blocked) obtainable at one location in this run. */
function neededAt(locId, ctx) {
  return visibleItems().filter((it) => {
    if (!owned(it.id) && svDropsAt(ctx.run, locId).some((d) => d.item === it.id)) return true; // known from the save
    if (it.world !== ctx.run.world) return false;
    if (DB.loc.get(locId)?.kind === "random" && svDrop(ctx.run, it.id)) return false; // the save says where it lies: listed there
    const s = statusIn(it, ctx);
    return (s.st === "available" || s.st === "blocked") && s.sources.some((x) => x.loc === locId) && toGet(ctx.run, it, s);
  });
}

/** This way of getting an item can be done in this run: its place rolled, and so did the places of the quest items it needs
    (alsoLocs: all of them, anyLocs: at least one, like the Core Booster that takes Memory Core II or the Decorum Cipher). */
const srcInRun = (s, ctx) => ctx.active.has(s.loc) && (s.alsoLocs || []).every((l) => ctx.active.has(l)) && (!(s.anyLocs || []).length || s.anyLocs.some((l) => ctx.active.has(l))) && srcInside(s, ctx);
/** An event that only gives this inside certain dungeons (the Statues: Golden Halls or Shaed). The save says which dungeon it's in;
    without that, one of those dungeons has to be in the run. */
const eventHost = (s, ctx) => ((ctx.run.saved && ctx.run.saved.host) || {})[s.loc] || "";
const srcInside = (s, ctx) => { if (!(s.inside || []).length) return true; const h = eventHost(s, ctx); return h ? s.inside.includes(h) : s.inside.some((l) => ctx.active.has(l)); };
/** A rare way of getting an item: it needs two or more places from the random pool in the same run, like the Pulse Rifle
    (Memory Core II from the Dormant N'Erudian Facility and the Decorum Cipher from Terminus Station). */
const POOL_KINDS = ["boss", "side", "world-event", "field", "event"];
const rareParts = (s, story) => [s.loc, ...(s.alsoLocs || [])].filter((l) => POOL_KINDS.includes(DB.loc.get(l).kind) && !story.zones.includes(l));
const rareSrc = (s, story) => rareParts(s, story).length >= 2;
/** A way of getting something that depends on luck: a quest item from another random dungeon, or an event in the right kind of dungeon */
const luckySrc = (s) => !!((s.alsoLocs || []).length || (s.anyLocs || []).length || (s.inside || []).length);
/** Items you still need that this run can give in a rare way: [{ it, src, via }]
    1. it needs two or more random dungeons in one run, and they all rolled (the Pulse Rifle)
    2. it's made from items, you miss one, and this run gives exactly that one by luck (Nimue's Ribbon: you have the Golden Ribbon,
       and this run's statues are in a Shaed dungeon). via: the missing items and where they come from */
let rareMemo = { key: "", list: [] };
function rareHere(run, ctx) {
  const key = `${run.id}|${Object.keys(P.owned).length}|${JSON.stringify(run.choices || {})}|${run.locs.join()}|${JSON.stringify((run.saved && run.saved.host) || {})}|${JSON.stringify(run.absent || {})}|${Object.keys(P.owned).sort().join()}`;
  if (rareMemo.key === key) return rareMemo.list;
  const list = visibleItems().filter((it) => it.world === run.world && !owned(it.id)).map((it) => {
    const s = statusIn(it, ctx);
    const src = ["available", "blocked"].includes(s.st) && s.sources.find((x) => rareSrc(x, ctx.story) && srcInRun(x, ctx));
    if (src) return { it, src, via: [] };
    if (s.st !== "blocked") return null;
    for (const x of s.sources) {
      const miss = (x.needs || []).filter((n) => !owned(n)), via = [];
      for (const m of miss) {
        const mi = DB.item.get(m), ms = mi && statusIn(mi, ctx), lucky = ms && ms.st === "available" && ms.sources.find(luckySrc);
        if (!lucky) break;
        via.push({ it: mi, src: lucky });
      }
      if (miss.length && via.length === miss.length) return { it, src: x, via };
    }
    return null;
  }).filter(Boolean);
  rareMemo = { key, list };
  return list;
}
/** Is this item, here, part of a rare chance in this run (the item itself, or the missing piece for one)? */
const rareAt = (run, itId, locId) => rareHere(run, runCtx(run)).some((r) => (r.it.id === itId && r.src.loc === locId) || r.via.some((v) => v.it.id === itId && v.src.loc === locId));
/** What a rare way needs, in words: "Memory Core II (Dormant N'Erudian Facility) + Decorum Cipher (Terminus Station)" */
const rareNeeds = (src) => (src.alsoLocs || []).map((l) => { const q = XT.quest.find((x) => x.loc === l && xtUses(src, x)); return `${q ? esc(wkPlain(q.name)) + " from " : ""}${esc(DB.loc.get(l).name)}`; }).join(" + ");
/** Choices at active locations that are still open. Always-reachable spots (Ward 13, random drops) don't count on their own:
    the choice needs a place that actually rolled. A choice with "after" only shows once you have that item. */
const ALWAYS_THERE = ["ward13", "random"];
const choiceHere = (c, ctx) => c.locs.some((l) => ctx.active.has(l) && !ALWAYS_THERE.includes(DB.loc.get(l).kind));
const choiceReady = (c, ctx) => !c.after || owned(c.after) || Object.entries(ctx.run.choices || {}).some(([cid, oid]) => {
  const o = DB.choice.get(cid) && DB.choice.get(cid).options.find((x) => x.id === oid);
  return o && o.gives.includes(c.after);
});
/** A choice about a quest item you can't get this campaign (Dria's Anklet when Harvester's Reach didn't roll) isn't a choice. */
let choiceSrcs = null;
function choiceCanStill(c, ctx) {
  if (!choiceSrcs) { choiceSrcs = new Map(); for (const it of DB.item.values()) for (const x of it.sources) if (x.choice && (x.mats || []).length) { const k = x.choice.split(":")[0]; (choiceSrcs.get(k) || choiceSrcs.set(k, []).get(k)).push(x); } }
  const q = choiceSrcs.get(c.id) || [];
  return !q.length || q.some((x) => xtQuestOk(ctx.run, x));
}
function openChoices(ctx) {
  return [...DB.choice.values()].filter((c) =>
    c.world === ctx.run.world && !(ctx.run.choices || {})[c.id] && !(c.chanceKey && (ctx.run.absent || {})["k:" + c.chanceKey])
    && (c.alsoLocs || []).every((l) => ctx.active.has(l))
    && (choiceHere(c, ctx) || (c.after && owned(c.after) && c.locs.some((l) => ctx.active.has(l)))) && choiceReady(c, ctx) && dlcOn({ dlc: DB.loc.get(c.locs[0]).dlc }) && choiceCanStill(c, ctx));
}

function choiceNeeds(c, ctx) {
  // count still-needed items per option, only the ones this run can actually give (the place for it rolled)
  const here = (it, o) => it.sources.some((s) => (!s.choice || s.choice === `${c.id}:${o.id}`) && srcInRun(s, ctx));
  return c.options.map((o) => ({ o, need: o.gives.filter((g) => { const it = DB.item.get(g); return it && dlcOn(it) && !owned(g) && !ctx.locked.has(g) && here(it, o); }) }));
}

/** Candidate locations from the random pool that would give needed items. */
function poolFor(run, ctx) {
  const w = DB.world.get(run.world);
  const story = storyOf(run);
  return w.locations
    .filter((l) => l.storylines.includes(story.id) && !l.within && dlcOn(l) && ["boss", "side", "world-event", "field", "event"].includes(l.kind) && !story.zones.includes(l.id))
    .map((l) => ({ l, n: neededForPool(l.id, ctx).length }));
}
function neededForPool(locId, ctx) {
  // what this location (and its sub-locations) could give if you found it
  const ids = new Set([locId, ...[...DB.loc.values()].filter((x) => x.within === locId).map((x) => x.id)]);
  return visibleItems().filter((it) => {
    if (it.world !== ctx.run.world || owned(it.id) || ctx.locked.has(it.id)) return false;
    return ctx.relevant(it).some((s) => ids.has(s.loc) && !ctx.deadSource(s));
  });
}

// ---------------------------------------------------------------- render bits
function imgUrl(it) { return /^https?:/.test(it.img || "") ? it.img : IMG_BASE + encodeURIComponent(it.img || it.name.replace(/ /g, "_") + ".png"); }
function thumb(it, cls = "") {
  const icon = TYPE[it.type]?.icon || "?";
  return `<div class="thumb ${cls}"><img src="${imgUrl(it)}" alt="" loading="lazy" referrerpolicy="no-referrer"
    onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'fallback',textContent:'${icon}'}))"></div>`;
}
const pillDlc = (x) => (x.dlc && x.dlc !== "base" ? `<span class="pill dlc">${esc(DLC_LABEL[x.dlc] || x.dlc)}</span>` : "")
  + (x.coop && x.type ? `<span class="pill coop" title="You can only get this playing together with someone else">Co-op only</span>` : ""); // an item you can't get solo
const pillVerify = (x) => (x.verify ? `<span class="pill verify" title="The wikis were unclear here. Check in-game.">verify</span>` : "");
const STATUS_PILL = {
  owned: `<span class="pill owned">✓ Have it</span>`,
  available: `<span class="pill need">Get it here</span>`,
  blocked: `<span class="pill blocked">Needs something first</span>`,
  locked: `<span class="pill locked">Locked this run</span>`,
  "not-rolled": `<span class="pill">Not in this run yet</span>`,
  absent: `<span class="pill absent">Wasn't there this run</span>`,
  elsewhere: `<span class="pill">Other storyline</span>`,
};
const itemChip = (id, cls = "") => {
  const it = DB.item.get(id);
  if (!it) return `<span class="chip">${esc(id)}</span>`;
  return `<span class="chip link ${owned(id) ? "have" : "need"} ${cls}" data-act="item" data-id="${id}">${esc(it.name)}</span>`;
};
/** Something an item needs, for this run: "have", "can" (this campaign gives it), "later" (a world your campaign may still take you to), "no". */
function needState(run, id) {
  const it = DB.item.get(id);
  if (!it || owned(id)) return "have";
  if (it.sources.some((x) => DB.loc.get(x.loc)?.kind === "ward13")) return "can"; // Ward 13 is there in every run
  const r = campaignRuns(run).find((x) => x.world === it.world);
  if (!r) return worldCanCome(run, it.world) ? "later" : "no";
  const s = statusIn(it, runCtx(r));
  return ["available", "blocked"].includes(s.st) && canStill(run, it, s) ? "can" : "no";
}
/** A chip for something an item needs: green ✓ when you have it, blue when this run can give it, red ✗ when it can't. */
function needChip(id, run = P.activeRun && getRun(P.activeRun)) {
  const it = DB.item.get(id);
  if (!it || !run) return itemChip(id);
  const st = needState(run, id), a = `data-act="item" data-id="${id}"`;
  if (st === "have") return `<span class="chip link nd have-it" ${a} title="You have it">✓ ${esc(it.name)}</span>`;
  if (st === "no") return `<span class="chip link nd no" ${a} title="This campaign can't give you this">✗ ${esc(it.name)} · not in this run</span>`;
  return `<span class="chip link nd can" ${a} title="${st === "later" ? `If your campaign takes you to ${esc(worldShort(it.world))}` : "You can get it in this run"}">${esc(it.name)}</span>`;
}
const bundledOf = (id) => DB.items.filter((it) => it.sources.some((s) => s.comesWith === id));
const checkBox = (id) => `<button class="check ${owned(id) ? "on" : ""}" data-act="own" data-id="${id}" title="Mark as obtained">✓</button>`;

function bar(n, total) { return `<div class="bar"><i style="width:${total ? (100 * n) / total : 0}%"></i></div>`; }

function renderOverall() {
  const vis = visibleItems();
  const n = vis.filter((i) => owned(i.id)).length;
  $("#overall").innerHTML = `<span>${n} / ${vis.length} items</span>${bar(n, vis.length)}`;
  chChip();
}

// ---------------------------------------------------------------- views
function render() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const [view, a, b] = parts;
  document.querySelectorAll("[data-nav]").forEach((el) => el.classList.toggle("active", el.dataset.nav === (view === "run" || view === "new" || view === "ward13" ? "runs" : view || "runs")));
  huntCache = null;
  document.body.classList.toggle("follow", view === "follow");
  document.body.dataset.view = view || "runs"; // lets a page use the whole width of a big screen
  renderOverall();
  const el = $("#view");
  // remember where you were, so picking a place or ticking an item doesn't jump back to the top
  const pageKey = view === "hunt" ? `hunt/${a || ""}/${b || ""}` : view === "follow" ? flKey() : `${view || "runs"}/${a || ""}`;
  const samePage = pageKey === lastPageKey;
  const keep = { y: window.scrollY, panels: [...el.querySelectorAll(".panel.sticky")].map((p) => p.scrollTop) };
  if (view === "checklist" && (a === "prisms" || a === "builder")) { location.replace("#/loadouts/prism"); return; } // it moved
  if (view === "checklist") el.innerHTML = a ? viewExtras(a) : viewChecklist();
  else if (view === "loadouts") el.innerHTML = a === "prism" ? pbView() : a === "builds" ? viewBuilds() : a === "traits" ? trView() : viewLoadouts();
  else if (view === "hunt") el.innerHTML = a === "dranception" ? viewDranGuide() : a && b ? viewHuntRoute(a, b) : viewHunt();
  else if (view === "new") el.innerHTML = viewNewRun(a);
  else if (view === "run" && getRun(a)) el.innerHTML = viewRun(getRun(a), b);
  else if (view === "characters") el.innerHTML = viewCharacters();
  else if (view === "follow") el.innerHTML = flView();
  else if (view === "ward13") el.innerHTML = wdView(a);
  else if (view === "settings") el.innerHTML = viewSettings();
  else el.innerHTML = viewRuns();
  if (samePage) {
    el.querySelectorAll(".panel.sticky").forEach((p, i) => { p.scrollTop = keep.panels[i] || 0; });
    const locPanel = el.querySelector(".run-grid > section.panel");
    const oneColumn = document.body.classList.contains("mobile");
    window.scrollTo(0, keep.y);
    // picked a new place: make sure its details are on screen (phone layout, or when they start above the screen)
    if (view === "run" && b && b !== lastPageSel && locPanel && (oneColumn || locPanel.getBoundingClientRect().top < 60 || locPanel.getBoundingClientRect().top > window.innerHeight * 0.7)) locPanel.scrollIntoView({ block: "start" });
  } else window.scrollTo(0, 0);
  if (view === "run" && b && b !== lastPageSel) document.getElementById("inner-" + b)?.scrollIntoView({ block: "start" }); // a secret, area or event: its part of the place's page
  lastPageKey = pageKey;
  lastPageSel = b;
  placeZoomBox();
  syncCardHeight();
}
let lastPageKey = null, lastPageSel = null;

// ---- runs list
// ---- runs list: one run = one whole campaign (start world → Labyrinth → two more worlds → Root Earth)
const campaignOf = (r) => (P.campaigns || {})[r.campaign] || {};
const campaignName = (r) => campaignOf(r).name || r.name;
function viewRuns() {
  const { list, cards } = runCards();
  return runsPage(list, cards);
}
/** The run cards, one per campaign, in your order: { list, cards (html) }. Also used to size the character cards. */
function runCards() {
  const groups = new Map();
  for (const r of P.runs) { const k = r.campaign || r.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  // newest first, unless you dragged the cards into your own order (P.runOrder); new runs go in front
  const keyOf = (rs) => rs[0].campaign || rs[0].id;
  const order = new Map((P.runOrder || []).map((k, i) => [k, i]));
  const list = [...groups.values()].map((rs) => rs.sort((a, b) => a.created - b.created))
    .sort((a, b) => Math.max(...b.map((r) => r.created)) - Math.max(...a.map((r) => r.created)))
    .sort((a, b) => (order.has(keyOf(a)) ? order.get(keyOf(a)) : -1) - (order.has(keyOf(b)) ? order.get(keyOf(b)) : -1));
  const cards = list.map((rs) => {
    const first = rs[0];
    const now = rs.find((r) => !r.finished) || rs[rs.length - 1];
    const done = rs.some((r) => r.world === "root-earth" && r.finished);
    let avail = 0, open = 0, rem = 0;
    for (const r of rs) {
      const ctx = runCtx(r);
      avail += visibleItems().filter((it) => it.world === r.world && statusIn(it, ctx).st === "available").length;
      open += openChoices(ctx).length; rem += remindsOf(r).length;
    }
    const active = rs.some((r) => r.id === P.activeRun);
    // Built like a character card (characters.js), so both pages look the same:
    // emblem + name + two-line subtitle + status, item count with bar, a box with the details, then actions.
    const worldIds = [...new Set(rs.map((r) => r.world))];
    const its = visibleItems().filter((it) => worldIds.includes(it.world)), got = its.filter((it) => owned(it.id)).length;
    const kind = campaignOf(first).kind;
    // same pills as the run rows on a character card; where you are now shows in the emblem and the bold world
    const status = done ? `<span class="pill owned">✓ Finished</span>` : svIsNow(rs) ? `<span class="pill sv-nowpill">In game</span>`
      : svIsLast(rs) ? `<span class="pill sv-lastpill">Last run</span>` : "";
    const worlds = rs.map((r) => `<a class="ch-world w-${r.world} ${r.finished ? "done" : ""} ${r === now && !done ? "cur" : ""}" href="#/run/${r.id}" data-act="go" data-href="#/run/${r.id}">${r.finished ? "✓ " : ""}${runLabel(r)}</a>`).join("");
    return `<article class="ch-card run-card ${active ? "shown" : ""}" data-key="${esc(keyOf(rs))}" data-world="${now.world}" style="--ch:var(--w)" data-act="go" data-href="#/run/${now.id}">
      <header><span class="ch-emblem lg"><span class="ch-letter">${esc(worldShort(now.world).replace(/^The /, "").slice(0, 1))}</span></span>
        <div class="ch-title"><h2>${esc(campaignName(first))}</h2>
          <div class="dim">${kind ? (kind === "adventure" ? "Adventure" : "Campaign") + " · " : ""}Started ${new Date(first.created).toLocaleDateString()} · ${plural(rs.length, "world")}</div></div></header>
      <div class="ch-items"><b>${got}</b> <span class="dim">/ ${its.length} items in ${worldIds.length > 1 ? "these worlds" : "this world"}</span>${bar(got, its.length)}</div>
      <div class="ch-runs"><div class="ch-run">${status}${first.campaign && huntWanted().length ? (() => { const hl = huntLine(first.campaign); return hl ? `<span class="pill hunt-pill" title="Your hunt list in this run, counting places you haven't seen yet">🎯 ${esc(hl)}</span>` : ""; })() : ""}<span class="pill need">${plural(avail, "item")} to grab</span>${rem ? `<span class="pill remind">🔔 ${rem} to come back for</span>` : ""}${open ? `<span class="pill locked">${plural(open, "choice")} ahead</span>` : ""}
        <span class="ch-worlds">${worlds}</span></div></div>
      <footer><button class="btn ch-btn" data-act="go" data-href="#/run/${now.id}">Open this run</button>
        <span class="spacer"></span>
        <details class="ch-more" data-act="menu"><summary aria-label="More">⋯</summary><div class="ch-menu">
          <button class="btn small ghost danger" data-act="del-campaign" data-id="${first.id}">Delete this run</button></div></details></footer>
    </article>`;
  }).join("");
  return { list, cards };
}
function runsPage(list, cards) {
  return `
    <div class="page-head"><div><h1>${P.char === "m" ? "Your runs" : `${chEmblem(P.char)} ${esc(chInfo(P.char).name)}`}</h1>${list.length ? "" : `<p>One run = one whole campaign: your first world, the Labyrinth, two more worlds and Root Earth. An Adventure mode reroll is a run with one world.</p>`}</div>
      <span class="spacer"></span><div class="row" style="gap:8px">${list.length ? "" : svButton()}<a class="btn ${svKnown() ? "ghost" : "primary"}" href="#/new"${svKnown() ? ` title="Your own runs show up by themselves. Use this for a run in somebody else's game"` : ""}>+ New run</a></div></div>
    ${svNow()}
    ${list.length ? `<div class="run-cards">${cards}</div>${list.length > 1 ? `<p class="dim runs-tip">Drag a card to put your runs in your own order.</p>` : ""}<p class="dim runs-foot">Looking for your game save or progress.json? They're in <a href="#/settings">Settings</a>.</p>`
      : `${progressHelp()}<div class="section-title">Or start a run by hand: pick the world you landed in</div>${worldCards()}`}`;
}

// In campaign order: the three worlds you can start in, then the Labyrinth and Root Earth.
const WORLD_ORDER = ["losomn", "nerud", "yaesha", "labyrinth", "root-earth"];
const worldRank = (id) => { const i = WORLD_ORDER.indexOf(id); return i < 0 ? WORLD_ORDER.length : i; };
function worldCards() {
  const live = [...DB.worlds].sort((a, b) => worldRank(a.world.id) - worldRank(b.world.id)).map((w) => {
    const its = visibleItems().filter((i) => i.world === w.world.id);
    const n = its.filter((i) => owned(i.id)).length;
    return `<div class="card world-card" data-world="${w.world.id}" data-act="go" data-href="#/new/${w.world.id}">
      <h2>${esc(w.world.name)}</h2><p class="muted" style="margin:0">${esc(w.world.blurb)}</p>
      <div class="meta">${n} / ${its.length} items collected</div>${bar(n, its.length)}</div>`;
  }).join("");
  const planned = PLANNED_WORLDS.filter((p) => !DB.world.has(p.id))
    .map((p) => `<div class="card disabled"><h2>${p.name}</h2><div class="meta">Coming soon. Add data/worlds/${p.id}.js</div></div>`).join("");
  return `<div class="cards world-cards">${live}${planned}</div>`;
}

// ---- new run: pick storyline
function viewNewRun(worldId) {
  if (!worldId || !DB.world.has(worldId)) {
    return `<div class="page-head"><div><h1>New run</h1><p>Which world did you land in?</p></div></div>${worldCards()}`;
  }
  const w = DB.world.get(worldId);
  const cards = w.storylines.filter(dlcOn).map((s) => {
    const fake = { id: "_", world: worldId, storyline: s.id, locs: [], choices: {} };
    const ctx = runCtx(fake);
    const its = visibleItems().filter((it) => it.world === worldId);
    const sure = its.filter((it) => ["available", "blocked"].includes(statusIn(it, ctx).st)).length;
    const maybe = its.filter((it) => statusIn(it, ctx).st === "not-rolled").length;
    const sg = storySigns(worldId, s, true);
    return `<div class="card story-card" data-act="new-run" data-world="${worldId}" data-story="${s.id}" data-find="${esc(sg.text)}" data-name="${esc(s.name)}">
      <div class="row"><h2>${esc(s.name)}</h2><span class="spacer"></span>${pillDlc(s)}</div>
      <p>${esc(s.blurb)}</p>${sg.html}
      <div class="count">${sure}<small>needed items here for sure</small></div>
      <div class="meta">+ ${maybe} more if the right dungeons and events roll · World boss: ${esc(s.worldBoss)}</div>
    </div>`;
  }).join("");
  return `<div class="page-head"><div><a href="#/new" class="muted">← Worlds</a><h1>${esc(w.world.name)}: which storyline?</h1>
    <p>Pick the one your run started in. You'll add the dungeons and events you actually find as you play.</p></div></div>
    ${storyFinder("newrun")}
    <div class="cards">${cards}</div>`;
}

// ---- run view
function viewRun(run, selLoc) {
  P.activeRun = run.id;
  const ctx = runCtx(run);
  const story = ctx.story;
  const picked = selLoc && DB.loc.has(selLoc) ? selLoc : story.start, sel = pageOf(run, ctx, picked); // secrets, areas and events are shown on their place's page
  return `
    <div class="run-head">
      <a href="#/runs" class="muted">← Runs</a>
      <label class="run-name-wrap" title="Click to rename this run (all its worlds)"><input class="run-name" value="${esc(campaignName(run))}" size="${campaignName(run).length + 1}" data-act="rename" data-id="${run.id}" spellcheck="false" /><span class="run-edit" aria-hidden="true">✎</span></label>
      <span class="pill world-pill" data-world="${run.world}">${esc(DB.world.get(run.world).world.name)}</span><span class="pill">${esc(story.name)}</span>${DLC_LABEL[story.dlc] !== story.name ? pillDlc(story) : ""}
      <span class="spacer"></span>
      <button class="btn ghost" data-act="run-summary" data-id="${run.id}">Summary</button>
      ${run.saved && svFollowing() ? "" : svButton(run.saved ? "Update from game save" : "Read game save")}
      ${run.saved ? "" : `<button class="btn" data-act="add-loc" data-id="${run.id}">+ Add what you found</button>`}
    </div>
    ${campaignBar(run)}
    ${svNow(run)}
    <div class="run-grid">
      <aside class="panel sticky">${routePanel(run, ctx, sel)}</aside>
      <section class="panel ${svLift(run, sel)}">${locationPanel(run, ctx, sel)}</section>
      <aside class="panel sticky next-col">${nextPanel(run, ctx)}</aside>
    </div>`;
}

/** inner: an event inside a place this run. It's listed for the overview, its info is on the place's page. */
function routeRow(run, ctx, l, sel, child = false, inner = false) {
  const n = neededAt(l.id, ctx).length;
  const warn = !!l.warning || openChoices(ctx).some((c) => c.locs.includes(l.id) && choiceNeeds(c, ctx).some((x) => x.need.length));
  const done = (run.done || {})[l.id];
  return `<div class="route-item ${sel === l.id ? "sel" : ""} ${done ? "done" : ""} ${child ? "child" : ""} ${inner ? "inner" : ""} ${svLift(run, l.id)}" ${inner ? `title="Shown on the page of the place it's in"` : `data-act="go" data-href="#/run/${run.id}/${l.id}"`}>
    <span class="dot" ${inner ? "" : `data-act="toggle-done" data-id="${run.id}" data-loc="${l.id}" title="Mark done"`}></span>
    <span class="name">${esc(l.name)}<small>${esc(KIND_LABEL[l.kind] || l.kind)}</small></span>
    ${warn ? `<span class="warn" title="A choice here locks rewards">⚠</span>` : ""}
    ${DB.puzzles.some((z) => z.loc === l.id && (z.rewards || []).some((r) => !owned(r))) ? `<span class="puz" title="Puzzle here">🧩</span>` : ""}
    <span class="need-count ${n ? "" : "zero"}">${n || "–"}</span></div>`;
}

/** Where an event is in this run, from the game save: the dungeon or area it spawned in (if that's part of the run). */
const hostIn = (run, ctx, id) => { const h = ((run.saved && run.saved.host) || {})[id]; return h && h !== id && ctx.active.has(h) ? h : null; };
/** The events the save says rolled inside this place this run. */
const eventsIn = (run, ctx, id) => [...new Set([...run.locs, ...ctx.active])].filter((x) => DB.loc.has(x) && FOLD_KIND.has(DB.loc.get(x).kind) && hostIn(run, ctx, x) === id && DB.loc.get(x).within !== id);
/** Kinds that are part of a place (secrets, areas, events): their info is on that place's page. A dungeon inside a place keeps its own page. */
const FOLD_KIND = new Set(["special", "area", "fixed-event", "event"]);
function foldUp(run, ctx, id) { const l = DB.loc.get(id); if (!l || !FOLD_KIND.has(l.kind)) return null; return l.within && ctx.active.has(l.within) ? l.within : hostIn(run, ctx, id); }
/** The place whose page shows this one (itself when it has its own page). */
function pageOf(run, ctx, id) { let cur = id; for (let i = 0; i < 8; i++) { const up = foldUp(run, ctx, cur); if (!up || up === id) break; cur = up; } return cur; }
/** Everything shown on a place's page besides the place itself, in order: its secrets, areas and events this run, and what's inside those. */
function foldedIn(run, ctx, id, out = []) {
  const kids = [...DB.loc.values()].filter((x) => x.within === id && FOLD_KIND.has(x.kind) && ctx.active.has(x.id)).map((x) => x.id);
  for (const k of [...kids, ...eventsIn(run, ctx, id).filter((x) => !kids.includes(x))]) if (DB.loc.has(k) && !out.includes(k) && out.length < 40) { out.push(k); foldedIn(run, ctx, k, out); }
  return out;
}
function withChildren(run, ctx, l, sel) {
  const own = [...DB.loc.values()].filter((x) => x.within === l.id && !FOLD_KIND.has(x.kind) && ctx.active.has(x.id));
  const rows = [...own.map((k) => routeRow(run, ctx, k, sel, true)), ...foldedIn(run, ctx, l.id).map((id) => routeRow(run, ctx, DB.loc.get(id), sel, true, true))];
  return rows.length ? `<div class="route-host">${routeRow(run, ctx, l, sel)}<div class="route-kids">${rows.join("")}</div></div>` : routeRow(run, ctx, l, sel);
}

function routePanel(run, ctx, sel) {
  const story = ctx.story;
  const L = (id) => DB.loc.get(id);
  const zones = story.zones.map((id) => (ctx.active.has(id) ? withChildren(run, ctx, L(id), sel) : svVeilRow(run, id))).join("");
  const found = run.locs.map(L).filter((l) => l && !l.within && !foldUp(run, ctx, l.id)); // events inside a dungeon or area are listed under it
  const veiled = svHidden(run).filter((id) => !story.zones.includes(id) && !ctx.active.has(id) && ["boss", "side"].includes(L(id)?.kind));
  const found_html = found.length || veiled.length ? found.map((l) => withChildren(run, ctx, l, sel)).join("") + veiled.map((id) => svVeilRow(run, id)).join("")
    : `<div class="dim" style="padding:6px 10px;font-size:12.5px">${run.saved ? "Nothing yet. Dungeons and events show up here when you reach them." : "Nothing yet. Add dungeons, events and the world event as you find them."}</div>`;
  const always = [...ctx.active].map(L).filter((l) => l.kind === "random" || l.kind === "ward13").map((l) => routeRow(run, ctx, l, sel)).join("");
  return `
    <div class="section-title route-title" style="margin-top:0">Story route${svHidden(run).length ? `<button class="btn tiny ghost" data-act="sv-reveal-all" data-id="${run.id}" title="Show everything that rolled in this world">Reveal all</button>` : ""}</div><div class="route-group">${zones}</div>
    <div class="section-title">Found in this run</div><div class="route-group">${found_html}</div>
    ${run.saved ? "" : `<button class="btn small" style="width:100%;justify-content:center" data-act="add-loc" data-id="${run.id}">+ Add dungeon / event</button>`}
    <div class="section-title">Anywhere</div><div class="route-group">${always}</div>
    <p class="dim" style="font-size:12px;margin:10px 4px 0">Numbers = items you still need there. ${run.saved ? "The dot fills when you're done there." : "Click the dot to mark a place done."}</p>`;
}

// Other names (from the other wiki) and world stones named on the wikis
const akaOf = (l) => (DB.loc.get(l.id) || l).aka || [];
const stonesOf = (l) => (DB.loc.get(l.id) || l).stones || [];
function akaLine(l) {
  const a = akaOf(l).filter((x) => norm(x) !== norm(l.name));
  const st = stonesOf(l);
  return `${a.length ? `<div class="aka">Also called: ${a.map(esc).join(" · ")}</div>` : ""}${st.length ? `<div class="stones" title="World stone / checkpoint names, as the wikis give them"><span class="ws">◈</span> World stone${st.length > 1 ? "s" : ""}: ${st.map(esc).join(" · ")}</div>` : ""}`;
}
const locSearchText = (l) => [l.name, ...akaOf(l), ...stonesOf(l)].join(" ");
// Place pictures (from remnant2.wiki.gg, see loc-images.js) and injectable labels
function locImg(l) { const base = DB.loc.get(l.id) || l; const v = l.img || base.img || (window.LOC_IMG || {})[(l.world || base.world) + ":" + l.id]; return v ? imgSrc(/^https?:|^gg:/.test(v) ? v : "gg:" + v) : ""; }
const NOT_INJECTABLE = new Set(["feast-event", "head-doctor-safe", "lost-dran-children", "bells-event", "bloodmoon-altar", "lurking-dran"]);
function isInjectable(l) { return l.injectable === true || (l.kind === "event" && l.injectable !== false && !NOT_INJECTABLE.has(l.id)); }
// a 480px copy is plenty for these small pictures; if wiki.gg can't make one, the original is used
function locPic(l, cls) { const u = locImg(l); return u ? `<img class="${cls}" src="${esc(thumbOf(u, 480))}" data-full="${esc(u)}" alt="" title="Picture: remnant2.wiki.gg" loading="lazy" referrerpolicy="no-referrer" onerror="${IMG_FALLBACK}">` : ""; }
const pillInj = (l) => isInjectable(l) ? `<span class="pill inj" title="An injectable: a random event that can show up inside a dungeon or area">Injectable</span>` : "";

// puzzles at a place, plus those in its fixed sub-areas (e.g. the Water Harp in the Lost Temple)
function puzzlesAt(locId) {
  const ids = new Set([locId]);
  for (let grew = true; grew;) { grew = false; for (const l of DB.loc.values()) if (l.within && ids.has(l.within) && !ids.has(l.id) && ["special", "area", "fixed-event"].includes(l.kind)) { ids.add(l.id); grew = true; } }
  return DB.puzzles.filter((z) => ids.has(z.loc));
}

// the place-picture galleries were removed again; clear their old cache
try { localStorage.removeItem("r2compass.pictures.v1"); } catch { /* ignore */ }

// ---- lightbox: big picture, arrows, a strip to scroll through, click the picture to see it full size
let lb = { key: null, i: 0 };
function openLightbox(key, i = 0) {
  lb = { key, i };
  let box = document.getElementById("lightbox");
  if (!box) {
    box = document.createElement("div"); box.id = "lightbox"; box.hidden = true;
    box.innerHTML = `<button class="lb-btn lb-close" data-lb="close" title="Close (Esc)">×</button><button class="lb-btn lb-prev" data-lb="prev" title="Previous (←)">‹</button>
      <div class="lb-stage" data-lb="stage"><img class="lb-img" data-lb="zoom" referrerpolicy="no-referrer" alt=""></div><button class="lb-btn lb-next" data-lb="next" title="Next (→)">›</button>
      <div class="lb-bar"><span class="lb-cap"></span><span class="dim lb-hint">click the picture to zoom in</span><a class="lb-src" target="_blank" rel="noopener">open original ↗</a></div><div class="lb-strip"></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-lbi]"); if (t) { lb.i = +t.dataset.lbi; drawLightbox(); return; }
      const b = e.target.closest("[data-lb]"); if (!b) return;
      const a = b.dataset.lb;
      if (a === "close" || (a === "stage" && e.target === b)) closeLightbox();
      else if (a === "prev") stepLightbox(-1); else if (a === "next") stepLightbox(1);
      else if (a === "zoom") box.classList.toggle("zoomed");
    });
  }
  box.hidden = false;
  drawLightbox();
}
function drawLightbox(keepPic) {
  const box = document.getElementById("lightbox"); const list = GALLERIES.get(lb.key) || [];
  if (!list.length) { box.querySelector(".lb-cap").textContent = "Looking for pictures…"; box.querySelector(".lb-img").removeAttribute("src"); return; }
  lb.i = ((lb.i % list.length) + list.length) % list.length;
  const x = list[lb.i];
  if (!keepPic) { box.classList.remove("zoomed"); box.querySelector(".lb-img").src = x.src; }
  box.querySelector(".lb-cap").textContent = `${lb.i + 1} / ${list.length}${x.cap ? " · " + x.cap : ""}${x.from ? " · " + x.from : ""}`;
  box.querySelector(".lb-src").href = x.src;
  box.querySelector(".lb-prev").hidden = box.querySelector(".lb-next").hidden = list.length < 2;
  box.querySelector(".lb-strip").innerHTML = list.length > 1 ? list.map((y, i) => `<img src="${esc(thumbOf(y.src, 180))}" data-full="${esc(y.src)}" data-lbi="${i}" class="${i === lb.i ? "on" : ""}" loading="lazy" referrerpolicy="no-referrer" alt="" onerror="${IMG_FALLBACK}">`).join("") : "";
  box.querySelector(".lb-strip .on")?.scrollIntoView({ block: "nearest", inline: "center" });
}
const stepLightbox = (d) => { lb.i += d; drawLightbox(); };
function closeLightbox() { const box = document.getElementById("lightbox"); if (box) box.hidden = true; }
document.addEventListener("keydown", (e) => {
  const box = document.getElementById("lightbox"); if (!box || box.hidden) return;
  if (e.key === "Escape") { closeLightbox(); e.stopImmediatePropagation(); e.preventDefault(); }
  else if (e.key === "ArrowLeft") stepLightbox(-1); else if (e.key === "ArrowRight") stepLightbox(1);
}, true);

/** inner = { fold, seen } when this is a secret, area or event shown further down its place's page. */
function locationPanel(run, ctx, locId, inner = null) {
  const l = DB.loc.get(locId);
  const isActive = ctx.active.has(locId);
  const inRunLocs = run.locs.includes(locId);
  const fold = inner ? inner.fold : new Set(foldedIn(run, ctx, locId)), seen = inner ? inner.seen : new Set(); // a choice or puzzle shows once on the page
  const choices = [...DB.choice.values()].filter((c) => c.locs.includes(locId) && !seen.has(c.id));
  choices.forEach((c) => seen.add(c.id));
  const items = visibleItems().filter((it) => it.world === run.world && it.sources.some((s) => s.loc === locId));
  const order = { available: 0, blocked: 1, absent: 2, "not-rolled": 3, locked: 4, elsewhere: 5, owned: 6 };
  const rows = items.map((it) => ({ it, s: statusIn(it, ctx) })).sort((a, b) => order[a.s.st] - order[b.s.st] || a.it.name.localeCompare(b.it.name));
  const host = !l.within && foldUp(run, ctx, locId), parent = l.within ? DB.loc.get(l.within) : host ? DB.loc.get(host) : null;
  const rest = `${choices.map((c) => choiceCard(run, ctx, c)).join("")}
    ${puzzlesAt(locId).filter((z) => z.loc === locId || !fold.has(z.loc)).map((z) => puzzleCard(z)).join("")}
    ${xtHere(run, locId)}
    ${svDropsHtml(run, locId)}`;
  if (inner) return `<div class="inner-head">${locPic(l, "inner-pic")}<div><div class="row"><span class="pill kind">${esc(KIND_LABEL[l.kind] || l.kind)}</span>${pillInj(l)}${pillDlc(l)}</div>
      <h3>${esc(l.name)}</h3>${akaLine(l)}<p class="dim">${esc(l.blurb || "")}</p>
      ${run.saved ? "" : `<button class="btn tiny" data-act="toggle-done" data-id="${run.id}" data-loc="${l.id}">${(run.done || {})[l.id] ? "Mark not done" : "Mark done"}</button>`}</div></div>
    ${l.warning ? `<div class="choice"><h3>Careful: can't be undone</h3><p>${esc(l.warning)}</p></div>` : ""}${rest}
    ${rows.length ? `<div class="section-title">Items in ${esc(l.name)}</div><div class="item-list">${rows.map(({ it, s }) => itemRow(it, s, locId, run)).join("")}</div>` : ""}`;
  const inside = [...fold];
  return `
    <div class="loc-head">${locPic(l, "loc-pic")}<div style="flex:1">
      <div class="row"><span class="pill kind">${esc(KIND_LABEL[l.kind] || l.kind)}</span>${pillInj(l)}${l.biome ? `<span class="pill">${esc(l.biome)}</span>` : ""}${pillDlc(l)}${pillVerify(l)}</div>
      <h2 style="margin-top:8px">${esc(l.name)}</h2>${akaLine(l)}
      ${l.look ? `<p class="look"><b>What you'll see:</b> ${esc(l.look)}</p>` : ""}
      <p>${l.look && l.blurb && /event\.?$|Injectable event|location\.$/i.test(l.blurb) ? "" : esc(l.blurb || "")}${parent ? ` <span class="dim">${host ? "This run it's inside" : "Part of"} <a class="lk" data-act="go" data-href="#/run/${run.id}/${parent.id}">${esc(parent.name)}</a>.</span>` : ""}</p>
    </div>
    <div class="row">
      ${isActive && !run.saved ? `<button class="btn small" data-act="toggle-done" data-id="${run.id}" data-loc="${l.id}">${(run.done || {})[l.id] ? "Mark not done" : "Mark done"}</button>` : ""}
      ${inRunLocs && !((run.saved || {}).locs || []).includes(locId) ? `<button class="btn small ghost" data-act="remove-loc" data-id="${run.id}" data-loc="${l.id}">Remove</button>` : ""}
      ${!isActive && !run.saved ? `<button class="btn small primary" data-act="add-this-loc" data-id="${run.id}" data-loc="${l.id}">I found this</button>` : ""}
    </div></div>
    ${l.warning ? `<div class="choice"><h3>Careful: can't be undone</h3><p>${esc(l.warning)}</p></div>` : ""}
    ${!isActive ? `<div class="verify-note">${run.saved ? "You haven't found this place in this run." : "This place isn't in your run yet. If it shows up, click “I found this”."}</div>` : ""}
    ${inside.length ? `<p class="inner-note">Also in ${esc(l.name)} this run: ${inside.map((id) => `<a class="lk" data-act="inner-jump" data-id="${id}">${esc(DB.loc.get(id).name)}</a> <span class="dim">(${esc((KIND_LABEL[DB.loc.get(id).kind] || "").toLowerCase().replace(/ \((.+)\)$/, ", $1"))})</span>`).join(", ")}. Everything about ${inside.length === 1 ? "it" : "them"} is further down this page.</p>` : ""}
    ${rest}
    ${l.kind === "ward13" && !WD_SKIP.has(l.id) ? `<a class="btn small" href="#/ward13" style="margin:4px 0 10px">Open the Ward 13 page ›</a>` : ""}
    <div class="section-title">Items here</div>
    <div class="item-list">${rows.length ? rows.map(({ it, s }) => itemRow(it, s, locId, run)).join("") : `<div class="empty">No tracked items here.</div>`}</div>
    ${inside.map((id) => `<section class="inner-event" id="inner-${id}">${locationPanel(run, ctx, id, { fold, seen })}</section>`).join("")}`;
}

// ---- not-guaranteed items, reminders, run summary
const CHANCE_LOCS = new Set(["cass", "aberration-event"]);
/** Why an item might not be there in a run (or "" when it's a sure thing). */
function chanceOf(it, src) {
  const list = src ? [src] : it.sources;
  for (const x of list) {
    if (x.chance) return x.chance;
    const l = DB.loc.get(x.loc);
    if (l && l.kind === "random") return "Random drop: it can show up anywhere in this world, or not at all.";
    if (CHANCE_LOCS.has(x.loc)) return "Random stock or drop: not there every time.";
    if (/\b(random|sometimes|some say|chance)\b/i.test(x.how || "")) return "Not guaranteed: " + x.how;
  }
  return "";
}
const pillChance = (it, src, run) => {
  if (src && src.chanceKey === "blood-moon" && run && (campaignOf(run).bloodMoon || {}).on) return `<span class="pill moon-up" title="Your game save says a Blood Moon is up right now">🌕 Blood Moon now</span>`;
  const c = chanceOf(it, src); return c ? `<span class="pill chance" title="${esc(c)}">🎲 Not guaranteed</span>` : "";
};
/** Yaesha: is a Blood Moon up right now, or how likely at the next area you load into (from the game save) */
function bloodMoonLine(run) {
  const b = run && run.world === "yaesha" && campaignOf(run).bloodMoon;
  if (!b || (!b.on && b.chance == null)) return "";
  return b.on ? `<div class="moon-line up">🌕 <b>A Blood Moon is up right now.</b> Shoot the purple wisps for Blood Moon Essence; the Blood Moon doors are open.</div>`
    : `<div class="moon-line">🌑 No Blood Moon right now.${b.chance != null ? ` The next area you load into in Yaesha has a <b>${b.chance}%</b> chance.` : ""}</div>`;
}
const remindsOf = (run) => Object.entries(run.remind || {}).filter(([id]) => DB.item.has(id) && !owned(id));
function toggleAbsent(run, itemId, locId) {
  const it = DB.item.get(itemId);
  const src = it.sources.find((x) => x.loc === locId && x.chanceKey) || it.sources.find((x) => x.chanceKey && activeLocs(run).has(x.loc));
  const key = src ? "k:" + src.chanceKey : itemId;
  run.absent = run.absent || {};
  if (run.absent[key] || run.absent[itemId]) { delete run.absent[key]; delete run.absent[itemId]; } else run.absent[key] = true;
  save();
}
function runSummary(run) {
  const ctx = runCtx(run);
  const its = visibleItems().filter((it) => it.world === run.world);
  const inRun = (it) => ctx.relevant(it).some((x) => ctx.active.has(x.loc) && DB.loc.get(x.loc)?.kind !== "random");
  const got = its.filter((it) => owned(it.id) && inRun(it));
  const st = new Map(its.map((it) => [it.id, statusIn(it, ctx)]));
  const reminds = remindsOf(run);
  const firstLoc = (it) => (st.get(it.id).sources || []).map((x) => x.loc).find((l) => ctx.active.has(l));
  const remIds = new Set(reminds.map(([id]) => id));
  const fixedHere = (it) => (st.get(it.id).sources || []).some((x) => DB.loc.get(x.loc)?.kind !== "random");
  const left = its.filter((it) => ["available", "blocked"].includes(st.get(it.id).st) && toGet(run, it, st.get(it.id)) && !remIds.has(it.id) && fixedHere(it))
    .sort((a, b) => (DB.loc.get(firstLoc(a))?.name || "").localeCompare(DB.loc.get(firstLoc(b))?.name || ""));
  const randomLeft = its.filter((it) => st.get(it.id).st === "available" && !fixedHere(it)).length;
  const absent = its.filter((it) => st.get(it.id).st === "absent");
  const locked = its.filter((it) => st.get(it.id).st === "locked");
  const notRolled = its.filter((it) => st.get(it.id).st === "not-rolled" && !chanceOf(it));
  const places = [...ctx.active].map((id) => DB.loc.get(id)).filter((l) => l && !["random", "ward13"].includes(l.kind));
  const done = places.filter((l) => (run.done || {})[l.id]).length;
  const choices = Object.entries(run.choices || {}).map(([cid, oid]) => { const c = DB.choice.get(cid); const o = c && c.options.find((x) => x.id === oid); return c && o ? `<li>${esc(c.title)}: <b>${esc(o.label)}</b></li>` : ""; }).join("");
  const sect = (title, list, sub, cls = "") => list.length ? `<div class="sum-sect ${cls}"><div class="next-group-title">${title} (${list.length})</div>${list.map((x) => miniItem(x.it || x, sub(x))).join("")}</div>` : "";
  const locName = (id) => esc(DB.loc.get(id)?.name || "");
  openModal(`<div class="run-summary">
    <div class="row" style="flex-wrap:wrap;gap:6px"><span class="pill">${esc(DB.world.get(run.world).world.name)}</span><span class="pill">${esc(ctx.story.name)}</span>${run.finished ? `<span class="pill owned">✓ Finished</span>` : ""}</div>
    <h1 style="margin:10px 0 4px">Run summary</h1>
    <div class="sum-stats">
      <div><b>${got.length}</b><span>items from this run</span></div>
      <div><b>${done}/${places.length}</b><span>places done</span></div>
      <div><b>${reminds.length}</b><span>to come back for</span></div>
      <div><b>${left.length}</b><span>left behind</span></div>
    </div>
    ${sect("🔔 Come back for", reminds.map(([id, loc]) => ({ it: DB.item.get(id), loc })), (x) => locName(x.loc) || "Remind me later", "remind")}
    ${sect("Still here, not picked up", left, (it) => (st.get(it.id).st === "blocked" ? "Needs something first · " : "") + locName(firstLoc(it)))}
    ${leftElsewhere(run).map(({ r, list }) => `<div class="sum-sect"><div class="next-group-title behind-title">Left behind in ${esc(worldShort(r.world))} (${list.length})</div>${list.map(elsewhereRow).join("")}</div>`).join("")}
    ${sect("✓ Got in this run", got, (it) => esc(TYPE[it.type].label.replace(/s$/, "")))}
    ${sect("Wasn't there this run", absent, (it) => "Try again in another run")}
    ${sect("Locked by a choice", locked, () => "Needs another run")}
    ${(() => { const h = xtReroll(run); return h ? `<div class="sum-sect">${h}</div>` : ""; })()}
    ${choices ? `<div class="next-group-title">Choices you made</div><ul class="sum-choices">${choices}</ul>` : ""}
    ${randomLeft ? `<p class="dim">Plus ${plural(randomLeft, "random world drop")} you can still pick up anywhere in this world.</p>` : ""}
    ${notRolled.length ? `<p class="dim">${plural(notRolled.length, "more item")} in ${esc(ctx.story.name)} need places that didn't roll this time. <a href="#/hunt/${run.world}/${ctx.story.id}" data-close>See the Hunt route ›</a></p>` : ""}
    <div class="modal-actions"><span class="spacer"></span>
      ${!run.finished && !run.saved ? `<button class="btn" data-act="camp-finish" data-id="${run.id}">✓ I finished this world</button>` : ""}
      ${run.saved ? `<button class="btn primary" data-close>Close</button>` : `<button class="btn primary" data-act="camp-next" data-id="${run.id}">Next world ›</button>`}</div>
  </div>`);
}

/** For a random drop in a run from the save: where the save says it lies. */
function svWhere(run, it, locId) {
  const shut = run && run.saved && (run.saved.closed || {})[locId];
  if (shut && !owned(it.id)) return `⚠ ${esc(shut)}`;
  if (!run || !run.saved || owned(it.id) || DB.loc.get(locId)?.kind !== "random" || !WORLD_DROPS.has(it.id)) return "";
  const d = svDrop(run, it.id);
  if (d) return `Your save says it lies in ${DB.loc.has(d.loc) ? `<a class="lk" data-act="place" data-id="${esc(d.loc)}">${esc(DB.loc.get(d.loc).name)}</a>` : esc(d.place)}.`;
  if (svLaterDrop(run, it.id)) return "Your save says it lies in a place you haven't been to yet.";
  return "";
}
function itemRow(it, s, locId, run) {
  const sure = run && (svDrop(run, it.id) || svLaterDrop(run, it.id)); // the save says it's there
  const src = it.sources.find((x) => x.loc === locId) || it.sources[0];
  const needs = (src.needs || []).length ? `<div class="row" style="gap:4px;margin-top:3px;flex-wrap:wrap"><span class="dim" style="font-size:11.5px">Needs</span>${src.needs.map((n) => needChip(n, run)).join("")}</div>` : "";
  return `<div class="item-row ${s.st}" data-act="item" data-id="${it.id}">
    ${checkBox(it.id)}${thumb(it)}
    <div class="info"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="nm">${esc(it.name)}</span>
      <span class="dim" style="font-size:12px">${esc(subLabel(it) || TYPE[it.type].label.replace(/s$/, ""))}</span>${pillDlc(it)}${pillVerify(it)}${sure ? "" : pillChance(it, src, run)}</div>
      <div class="how">${svWhere(run, it, locId) || esc(src.how)}</div>${s.why ? `<div class="dim" style="font-size:12px">${esc(s.why)}.</div>` : ""}${needs}${s.st === "blocked" && run && (s.missing || []).length ? `<div class="xt-need">First get: ${s.missing.map((m) => needWhere(run, m)).join("; ")}</div>` : ""}${xtNeedLine(src, run, it)}
      ${run && ["available", "blocked", "absent"].includes(s.st) && !((run.saved || {}).closed || {})[locId] ? `<div class="row-acts">
        ${run.saved && !(run.remind || {})[it.id] ? "" : `<button class="btn tiny ${(run.remind || {})[it.id] ? "on" : "ghost"}" data-act="remind" data-id="${run.id}" data-item="${it.id}" data-loc="${locId}" title="Keep this on a list so you remember to come back for it">🔔 ${(run.remind || {})[it.id] ? "Reminding you" : "Remind me later"}</button>`}
        ${!run.saved || s.st === "absent" || (!sure && chanceOf(it, src)) ? `<button class="btn tiny ${s.st === "absent" ? "on" : "ghost"}" data-act="absent" data-id="${run.id}" data-item="${it.id}" data-loc="${locId}" title="The event or drop for this item didn't show up in this run">${s.st === "absent" ? "↺ It was there after all" : "✕ Not in this run"}</button>` : ""}
      </div>` : ""}</div>
    ${["available", "blocked"].includes(s.st) && run && rareAt(run, it.id, locId) ? `<span class="pill rare" title="Needs a lucky roll, and this run has it">★ Rare chance</span>` : ""}
    ${(s.short || []).length ? `<span class="pill nd-no-pill" title="It needs that place in the same run, and it didn't roll">No ${esc(s.short.map((l) => DB.loc.get(l).name).join(" or "))} this run</span>` : s.why ? `<span class="pill" title="${esc(s.why)}">Not this run</span>` : ["available", "blocked"].includes(s.st) && run && !canStill(run, it, s) ? `<span class="pill" title="Something it needs can't be had in this campaign (see the line under the name)">Not this run</span>` : STATUS_PILL[s.st] || ""}</div>`;
}

function choiceCard(run, ctx, c) {
  const chosen = (run.choices || {})[c.id];
  const counts = choiceNeeds(c, ctx);
  const best = Math.max(...counts.map((x) => x.need.length)), can = chosen || choiceCanStill(c, ctx);
  const opts = counts.map(({ o, need }) => {
    const cls = chosen ? (chosen === o.id ? "chosen" : "rejected") : "";
    const tie = counts.filter((x) => x.need.length === best).length > 1;
    const rec = can && !chosen && best > 0 && need.length === best && !tie ? `<span class="rec">★ Most items you still need</span>` : "";
    return `<button class="option ${cls}" ${chosen ? "" : `data-act="choose" data-id="${run.id}" data-choice="${c.id}" data-opt="${o.id}"`}>
      ${rec}<span class="lbl">${chosen === o.id ? "✓ " : ""}${esc(o.label)}</span>
      <span class="txt">${esc(o.text || "")}</span>
      <span class="gives">${o.gives.map((g) => itemChip(g)).join("")}</span></button>`;
  }).join("");
  return `<div class="choice">
    <div class="row"><h3>${esc(c.title)}</h3>${pillVerify(c)}<span class="spacer"></span>
      ${chosen ? `${(run.auto || {})[c.id] ? `<span class="pill" title="Filled in from your game save">✓ From your game</span>` : ""}<button class="btn small ghost" data-act="unchoose" data-id="${run.id}" data-choice="${c.id}">${(run.auto || {})[c.id] ? "That's wrong" : "Undo (misclick)"}</button>` : `<span class="pill locked">Can't be undone in-game</span>`}</div>
    ${c.blurb ? `<p>${esc(c.blurb)}</p>` : ""}${can ? "" : `<p class="need-no">Not this run: what this choice needs can't be had in this campaign.</p>`}
    <div class="options">${opts}</div></div>`;
}

// ---- pictures: "gg:<file>" = remnant2.wiki.gg, or a full URL
function imgSrc(x) { return x.startsWith("gg:") ? "https://remnant2.wiki.gg/images/" + encodeURIComponent(x.slice(3).trim().replace(/[ _]+/g, "_")).replace(/%2C/g, ",") : x; }
const GALLERIES = new Map(); // key -> [{ src, cap, from }]
// smaller copy for previews (wiki.gg makes thumbnails on request); the lightbox shows the original
const thumbOf = (src, w) => { const m = src.match(/^(https:\/\/remnant2\.wiki\.gg\/images\/)([^/]+)$/); return m ? `${m[1]}thumb/${m[2]}/${w}px-${m[2]}` : src; };
const IMG_FALLBACK = `if(this.dataset.full&&this.src!==this.dataset.full){this.src=this.dataset.full}else{this.remove()}`;
const imgTag = (src, key, i, cls = "", w = 360) => `<img class="${cls}" src="${esc(thumbOf(src, w))}" data-full="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-act="lightbox" data-gal="${esc(key)}" data-i="${i}" onerror="${IMG_FALLBACK}">`;
const strip = (key, list, start = 0) => list.length > start ? `<div class="thumb-strip">${list.slice(start).map((x, i) => imgTag(x.src, key, i + start, "", 240)).join("")}</div>` : "";

const openPuzzles = new Set();
const pegGrid = (g) => `<div class="peg-grid"><div class="pg-label">${esc(g.label)}</div>
  ${g.rows.map((v, r) => `<div class="pg-row"><span class="pg-n">${r + 1}</span>${Array.from({ length: g.cols }, (_, c) => `<span class="pg-cell ${v === c + 1 ? "on" : ""}"></span>`).join("")}<span class="pg-v">${v || "–"}</span></div>`).join("")}</div>`;
function puzzleCard(z, compact = false, openIt = false) { // openIt: in an item's box, the solution with its pictures shows right away
  const tags = `${z.varies ? `<span class="pill" title="Part of the answer changes between runs">varies per run</span>` : ""}${z.coop ? `<span class="pill">part needs co-op</span>` : ""}`;
  const key = "pz:" + z.id;
  const pics = (z.images || []).map((x) => { const [f, cap] = x.split("|"); return { src: imgSrc(f), cap: cap ? cap.trim() : z.title, own: !!cap, from: "remnant2.wiki.gg" }; });
  GALLERIES.set(key, pics);
  const gives = (z.rewards || []).map((r) => DB.item.get(r)?.name).filter(Boolean);
  return `<details class="puzzle ${compact ? "compact" : ""}" data-pz="${z.id}" ${openPuzzles.has(z.id) || (openIt && pics.length) ? "open" : ""}>
    <summary><span class="pz-ic">🧩</span><span class="pz-title">${esc(z.title)}${gives.length ? `<small>→ ${gives.map(esc).join(", ")}</small>` : ""}</span>${tags}
      <span class="spacer"></span><span class="pz-show">${pics.length ? `📷 ${pics.length} · ` : ""}<span class="pz-open">Show solution</span><span class="pz-close">Hide</span></span></summary>
    <div class="pz-body">
      ${compact ? "" : `<div class="gives" style="margin:2px 0 6px">${(z.rewards || []).map((r) => itemChip(r)).join("")}</div>`}
      <ol>${z.steps.map((x) => `<li>${lk(x)}</li>`).join("")}</ol>
      ${(z.grids || []).length ? `<div class="peg-grids">${z.grids.map(pegGrid).join("")}</div>` : ""}
      ${z.tip ? `<div class="puzzle-tip">${esc(z.tip)}</div>` : ""}
      ${pics.length ? `<div class="pz-pics">${pics.every((p) => p.own)
        ? `<div class="wk-gal">${pics.map((p, j) => `<figure>${imgTag(p.src, key, j, "", 320)}<figcaption><b>${j + 1}</b>${esc(p.cap)}</figcaption></figure>`).join("")}</div>`
        : strip(key, pics)}<div class="dim pz-note">Click a picture to zoom</div></div>` : ""}
      ${z.wiki ? `<a class="btn small ghost" target="_blank" rel="noopener" href="https://remnant2.wiki.fextralife.com/${z.wiki}">Fextralife page ↗</a>` : ""}
    </div>
  </details>`;
}
document.addEventListener("toggle", (e) => { const d = e.target; if (d.matches?.("details.puzzle")) { if (d.open) openPuzzles.add(d.dataset.pz); else openPuzzles.delete(d.dataset.pz); } }, true);

/** A link out for a way to get an item, like the live Genesis code on the wiki. Only to remnant2.wiki.gg or GitHub. */
const srcLink = (s) => s.link && /^https:\/\/(remnant2\.wiki\.gg|github\.com)\//.test(s.link[1]) ? `<a class="btn small src-link" href="${esc(s.link[1])}" target="_blank" rel="noopener">${esc(s.link[0])} ↗</a>` : "";
/** An item you need first: its name, and whether this campaign can give it to you (and where), or why not. */
function needWhere(run, id) {
  const it = DB.item.get(id), name = esc((it || { name: id }).name);
  if (!it || owned(id)) return name;
  const r = campaignRuns(run).find((x) => x.world === it.world);
  const stories = [...new Set(it.sources.flatMap((s) => (DB.loc.get(s.loc) || { storylines: [] }).storylines))].map((sid) => (DB.world.get(it.world) || { storylines: [] }).storylines.find((x) => x.id === sid)).filter(Boolean).map((x) => x.name);
  const elsewhere = `${stories.length ? `it comes from ${esc(stories.join(" or "))}. ` : ""}Items stay with your character when you reroll, so you can get it in an Adventure or your next campaign`;
  if (!r) return `${name} <span class="need-no">(${esc(worldShort(it.world))} isn't in this campaign: ${elsewhere})</span>`;
  const ctx = runCtx(r), s = statusIn(it, ctx);
  if (s.st === "available" || s.st === "blocked") { const at = (s.sources || []).map((x) => x.loc).find((l) => ctx.active.has(l)); return `${name}${at ? ` <span class="dim">at ${esc(DB.loc.get(at).name)}${r !== run ? `, ${esc(worldShort(r.world))}` : ""}</span>` : ""}`; }
  if (s.st === "locked") return `${name} <span class="need-no">(a choice this run closed it: ${elsewhere})</span>`;
  return `${name} <span class="need-no">(not in this campaign: ${elsewhere})</span>`;
}
/** A campaign you haven't finished can still take you to a world it hasn't shown yet (it has three of Losomn, Yaesha and N'Erud). */
const worldCanCome = (run, world) => ["losomn", "yaesha", "nerud"].includes(world) && run.campaign && campaignOf(run).kind !== "adventure"
  && campaignRuns(run).filter((r) => ["losomn", "yaesha", "nerud"].includes(r.world)).length < 3;
/** Can this campaign still give you the item? Lists only show what you can still get: what it needs first has to come from
    this campaign (or be in your bag), and a quest item it needs has to have rolled. s: its status in its own world's run. */
function canStill(run, it, s, depth = 0) {
  if (!it || owned(it.id)) return true;
  if (it.id === "anguish") return !xtDranCheck(run).some((x) => ["no", "never"].includes(x.st));
  const srcs = (s.sources || []).filter((x) => DB.loc.get(x.loc)?.world !== it.world || activeLocs(campaignRuns(run).find((r) => r.world === it.world) || run).has(x.loc));
  if (srcs.length && !srcs.some((x) => xtQuestOk(run, x))) return false;
  if (s.st !== "blocked") return true;
  return (s.missing || []).every((m) => {
    const need = DB.item.get(m);
    if (!need || owned(m)) return true;
    if (need.sources.some((x) => DB.loc.get(x.loc)?.kind === "ward13")) return true; // Ward 13 is there in every run
    const r = campaignRuns(run).find((x) => x.world === need.world);
    if (!r) return worldCanCome(run, need.world);
    const s2 = statusIn(need, runCtx(r));
    return (s2.st === "available" || (s2.st === "blocked" && depth < 3)) && canStill(run, need, s2, depth + 1);
  });
}
/** For the lists (Next steps, Left behind, counts): what you still get at a place. An archetype trait isn't: it comes with levelling its archetype to 10. */
const toGet = (run, it, s) => !ARCH_TRAITS.has(it.id) && canStill(run, it, s);
function miniItem(it, sub) {
  return `<div class="mini-item" data-act="item" data-id="${it.id}">${thumb(it)}<div><div class="nm">${esc(it.name)}</div><div class="sub">${sub}</div></div></div>`;
}

/** What's still to get in the other worlds of the same campaign: you can travel back to them through the World Stone in Ward 13. */
const openElsewhere = new Set();
function leftElsewhere(run) {
  return campaignRuns(run).filter((r) => r.id !== run.id && r.world !== run.world).map((r) => {
    const ctx = runCtx(r), seen = new Set();
    const list = visibleItems().filter((it) => it.world === r.world).map((it) => ({ it, s: statusIn(it, ctx) }))
      .filter(({ it, s }) => ["available", "blocked"].includes(s.st) && toGet(run, it, s))
      .map(({ it, s }) => ({ it, blocked: s.st === "blocked", missing: s.missing || [], loc: (s.sources || []).map((x) => x.loc).find((l) => ctx.active.has(l) && !["random", "ward13"].includes(DB.loc.get(l)?.kind)) }))
      .filter((x) => x.loc && !seen.has(x.it.id) && seen.add(x.it.id))
      .sort((a, b) => (DB.loc.get(a.loc).name).localeCompare(DB.loc.get(b.loc).name) || a.it.name.localeCompare(b.it.name));
    return { r, list };
  }).filter((x) => x.list.length);
}
const elsewhereRow = (x) => miniItem(x.it, `${esc(DB.loc.get(x.loc).name)}${x.blocked ? ` · first get: ${x.missing.map((m) => esc(DB.item.get(m)?.name || m)).join(", ")}` : ""}`);
function elsewhereHtml(run) {
  const worlds = leftElsewhere(run);
  if (!worlds.length) return "";
  return `<div class="next-group-title behind-title">Left behind in other worlds (${worlds.reduce((n, w) => n + w.list.length, 0)})</div>
    <div class="dim" style="font-size:12px">From this campaign. Travel back through the World Stone in Ward 13.</div>
    ${worlds.map(({ r, list }) => `<details class="elsewhere" data-run="${r.id}" ${openElsewhere.has(r.id) ? "open" : ""}>
      <summary><span>${runLabel(r)}</span><span class="pill need">${list.length}</span></summary>
      <div class="elsewhere-list">${list.map(elsewhereRow).join("")}</div>
      <a class="btn small ghost" href="#/run/${r.id}">Open this world ›</a></details>`).join("")}`;
}
document.addEventListener("toggle", (e) => { const d = e.target; if (d.matches?.("details.elsewhere")) { if (d.open) openElsewhere.add(d.dataset.run); else openElsewhere.delete(d.dataset.run); } }, true);

function nextPanel(run, ctx) {
  const its = visibleItems().filter((it) => it.world === run.world);
  const st = new Map(its.map((it) => [it.id, statusIn(it, ctx)]));
  const zoneOrder = [...ctx.story.zones, ...run.locs];
  const rank = (locId) => { const l = DB.loc.get(locId); const i = zoneOrder.indexOf(l.within || locId); return i < 0 ? 999 : i; };

  // 1. decisions coming up
  const decide = openChoices(ctx).map((c) => ({ c, counts: choiceNeeds(c, ctx) })).filter((x) => x.counts.some((y) => y.need.length));
  const decideHtml = decide.map(({ c, counts }) => {
    const top = Math.max(...counts.map((x) => x.need.length));
    const bests = counts.filter((x) => x.need.length === top);
    const others = counts.filter((x) => !bests.includes(x) && x.need.length);
    const advice = bests.length > 1
      ? `Even split: each option gives ${plural(top, "item")} you need. Pick one; ${bests.length > 2 ? "the others need" : "the other needs"} another run.`
      : `Best pick for you: <b style="color:var(--text)">${esc(bests[0].o.label)}</b> (${plural(top, "needed item")}).
        ${others.length ? `The other path keeps ${others.map((x) => plural(x.need.length, "item")).join(" / ")} for a later run.` : ""}`;
    return `<div class="step decide" data-act="go" data-href="#/run/${run.id}/${c.locs.find((l) => ctx.active.has(l))}" style="cursor:pointer">
      <div class="t">${esc(c.title)}</div><div class="s">${advice}</div></div>`;
  }).join("");

  // 2. grab now, grouped by location in route order
  const dropAt = (it) => { const d = svDrop(run, it.id); return d && d.loc; }; // a world drop the save knows the place of
  const avail = [...its.filter((it) => (st.get(it.id).st === "available" && toGet(run, it, st.get(it.id))) || (dropAt(it) && !owned(it.id))), ...svDrops(run).map((d) => DB.item.get(d.item)).filter((it) => it.world !== run.world && !owned(it.id) && dropAt(it))]
    .map((it) => ({ it, loc: dropAt(it) || st.get(it.id).sources.map((s) => s.loc).sort((a, b) => rank(a) - rank(b))[0] }))
    .sort((a, b) => rank(a.loc) - rank(b.loc) || a.it.name.localeCompare(b.it.name));
  const undecidedChoiceOf = (it) => it.sources.some((s) => s.choice && ctx.active.has(s.loc) && !(run.choices || {})[s.choice.split(":")[0]]);
  const usesUp = (it) => { const g = consumesOf(it).filter(owned); return g.length ? ` · <span class="mini-consume">⚠ uses up your ${g.map((x) => esc(DB.item.get(x).name)).join(", ")}</span>` : ""; };
  const grabRow = ({ it, loc }) => miniItem(it, `${esc(DB.loc.get(loc).name)}${dropAt(it) === loc ? " · world drop" : ""}${undecidedChoiceOf(it) ? " · depends on a choice" : ""}${usesUp(it)}`);
  const grab = avail.map(grabRow).join(""), split = run.saved ? svSplit(run, avail) : null;
  const part = (title, list, cls = "") => (list.length ? `<div class="next-group-title ${cls}">${title} (${list.length})</div>${list.map(grabRow).join("")}` : "");

  // 3. blocked
  const blocked = its.filter((it) => st.get(it.id).st === "blocked" && toGet(run, it, st.get(it.id)))
    .map((it) => miniItem(it, `First get: ${st.get(it.id).missing.map((m) => needWhere(run, m)).join("; ")}`)).join("");

  // 4. hope to roll: pool locations that would give needed items. A run from your game save already knows what rolled
  const pool = run.saved ? [] : poolFor(run, ctx).filter((x) => x.n > 0 && !ctx.active.has(x.l.id)).sort((a, b) => b.n - a.n).slice(0, 8);
  const poolHtml = pool.map((x) => `<div class="mini-item" data-act="go" data-href="#/run/${run.id}/${x.l.id}">
      <div class="thumb"><span class="fallback">⌖</span></div><div style="flex:1"><div class="nm">${esc(x.l.name)}</div><div class="sub">${esc(KIND_LABEL[x.l.kind])}</div></div>
      <span class="pill need">${x.n}</span></div>`).join("");

  // 5. locked
  const locked = its.filter((it) => st.get(it.id).st === "locked");

  const rem = remindsOf(run).map(([id, loc]) => miniItem(DB.item.get(id), `🔔 ${esc(DB.loc.get(loc)?.name || "Come back later")}`)).join("");
  const absentN = its.filter((it) => st.get(it.id).st === "absent").length;
  const rare = rareHere(run, ctx);
  const rareHtml = rare.length ? `<div class="rare-box"><div class="rare-title">★ Rare chance this run</div>
      <p>${rare.length === 1 ? "This needs" : "These need"} a lucky roll, and this run has it. That doesn't happen often, so get ${rare.length === 1 ? "it" : "them"} before you reroll.</p>
      ${rare.map(({ it, src, via }) => miniItem(it, via.length
        ? `${esc(DB.loc.get(src.loc).name)} · you have the ${(src.needs || []).filter(owned).map((n) => esc(DB.item.get(n).name)).join(" and the ")}, and in this run ${via.map((v) => { const h = eventHost(v.src, ctx); return `the ${esc(DB.loc.get(v.src.loc).name.replace(/^The /, ""))}${h && DB.loc.get(h) ? ` in ${esc(DB.loc.get(h).name)}` : ""} gives the ${esc(v.it.name)}`; }).join(", and ")}`
        : `${esc(DB.loc.get(src.loc).name)} · with ${rareNeeds(src)}`)).join("")}</div>` : "";
  return `<div class="row"><h2 style="margin:0">Next steps</h2></div>
    ${huntBox(run)}${bloodMoonLine(run)}
    ${xtDranLit(run)}
    ${rem ? `<div class="next-group-title remind-title">🔔 Come back for</div>${rem}` : ""}
    ${rareHtml}
    ${xtRun(run)}
    ${decideHtml ? `<div class="next-group-title">Choices ahead</div>${decideHtml}` : ""}
    ${split && avail.length ? part("Right here", split.here, "here-title") + part("Left behind", split.behind, "behind-title") + part("Further on", split.ahead) + part("Anywhere", split.any) + (split.town.length ? `<a class="next-town" href="#/ward13">Ward 13 <span>${plural(split.town.length, "item")} on its own page ›</span></a>` : "") : `<div class="next-group-title">Grab in this run (${avail.length})</div>
    ${grab || `<div class="dim" style="font-size:12.5px">${run.saved ? "Nothing left to grab in the places you've found so far." : "Nothing left to grab in the places you've added. Add what you found, or check the list below."}</div>`}`}
    ${blocked ? `<div class="next-group-title">Needs something first</div>${blocked}` : ""}
    ${elsewhereHtml(run)}
    ${poolHtml ? `<div class="next-group-title">Hope these roll</div><div class="dim" style="font-size:12px">These can appear in this storyline and have items you need.</div>${poolHtml}` : ""}
    ${locked.length ? `<div class="next-group-title">Locked this run (${locked.length})</div>
      <div class="dim" style="font-size:12px;margin-bottom:4px">Needs another run (reroll or adventure).</div>
      ${locked.map((it) => miniItem(it, "Locked by a choice")).join("")}` : ""}
    ${absentN ? `<div class="dim" style="font-size:12px;margin-top:10px">${plural(absentN, "item")} marked as not there this run.</div>` : ""}
    ${xtReroll(run)}`;
}

// ---- checklist
function viewChecklist() {
  const q = ui.q.trim().toLowerCase();
  const vis = visibleItems();
  const match = (it) =>
    (ui.type === "all" || it.type === ui.type) &&
    (ui.sub === "all" || subOf(it) === ui.sub) &&
    (ui.world === "all" || it.world === ui.world) &&
    (ui.show === "all" || (ui.show === "missing" ? !owned(it.id) : owned(it.id))) &&
    (ui.reward === "all" || (xtReward(it.id) && (ui.reward === "any" || (ui.reward === "Hardcore") === (xtReward(it.id).tag === "Hardcore")))) &&
    (!q || it.name.toLowerCase().includes(q) || it.sources.some((s) => (DB.loc.get(s.loc)?.name || "").toLowerCase().includes(q)));
  const tabs = [{ id: "all", label: "All" }, ...TYPES].map((t) => {
    const all = vis.filter((i) => (t.id === "all" || i.type === t.id) && (ui.world === "all" || i.world === ui.world));
    const n = all.filter((i) => owned(i.id)).length;
    return `<button class="type-tab ${ui.type === t.id ? "on" : ""}" data-act="ftype" data-id="${t.id}">${t.icon ? t.icon + " " : ""}${t.label}<b>${n}/${all.length}</b></button>`;
  }).join("");
  const inWorld = (i) => ui.world === "all" || i.world === ui.world;
  const groups = [];
  for (const t of TYPES.filter((t) => ui.type === "all" || ui.type === t.id)) {
    if (ui.type === t.id && SUBS[t.id]) {
      for (const [v, label] of SUBS[t.id]) if (ui.sub === "all" || ui.sub === v)
        groups.push({ title: `${t.icon} ${label}`, all: vis.filter((i) => i.type === t.id && subOf(i) === v && inWorld(i)) });
    } else groups.push({ title: `${t.icon} ${t.label}`, all: vis.filter((i) => i.type === t.id && inWorld(i)) });
  }
  const blocks = groups.map(({ title, all }) => {
    const list = all.filter(match).sort((a, b) => Number(owned(a.id)) - Number(owned(b.id)) || a.name.localeCompare(b.name));
    if (!list.length) return "";
    const n = all.filter((i) => owned(i.id)).length;
    return `<div class="type-block"><div class="type-block-head"><h2>${title}</h2><span class="muted">${n} / ${all.length}</span>${bar(n, all.length)}</div>
      <div class="grid-items">${list.map(checklistCard).join("")}</div></div>`;
  }).join("");
  const subChips = SUBS[ui.type] ? `<div class="type-tabs sub-tabs">${[["all", "All " + TYPE[ui.type].label.toLowerCase()], ...SUBS[ui.type]].map(([v, label]) => {
    const all = vis.filter((i) => i.type === ui.type && inWorld(i) && (v === "all" || subOf(i) === v));
    const n = all.filter((i) => owned(i.id)).length;
    return `<button class="type-tab ${ui.sub === v ? "on" : ""}" data-act="fsub" data-id="${v}">${esc(label)}<b>${n}/${all.length}</b></button>`;
  }).join("")}</div>` : "";
  const worldSel = `<select data-act="fworld" class="world-sel"><option value="all">All worlds</option>${DB.worlds.map((w) =>
    `<option value="${w.world.id}" ${ui.world === w.world.id ? "selected" : ""}>${esc(w.world.name)}</option>`).join("")}</select>`;
  const dlcToggles = Object.entries(DLC_LABEL).filter(([k]) => DB.items.some((i) => (i.dlc || "base") === k))
    .map(([k, v]) => `<button class="${P.settings.dlc[k] !== false ? "on" : ""}" data-act="fdlc" data-id="${k}">${esc(v)}</button>`).join("");
  return `
    ${pageTabs("checklist", "")}
    <div class="page-head"><div><h1>Checklist</h1><p>Tick what you have. Click any item for a step-by-step guide.</p></div></div>
    <div class="filters">
      <input type="search" placeholder="Search items or places…" value="${esc(ui.q)}" data-act="search" />
      <div class="seg">${["all", "missing", "owned"].map((s) => `<button class="${ui.show === s ? "on" : ""}" data-act="fshow" data-id="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join("")}</div>
      ${worldSel}
      <select data-act="freward" class="world-sel" title="Items you get for finishing the campaign"><option value="all">Every item</option>${[["any", "All rewards"], ["Campaign", "Campaign rewards"], ["Hardcore", "Hardcore rewards"]].map(([k, l]) => `<option value="${k}" ${ui.reward === k ? "selected" : ""}>${l}</option>`).join("")}</select>
      <div class="seg" title="Which content to include">${dlcToggles}</div>
    </div>
    <div class="type-tabs" style="margin-bottom:${subChips ? 10 : 20}px">${tabs}</div>
    ${subChips}
    ${ui.show === "missing" && q ? (() => { const hid = vis.filter((it) => owned(it.id) && it.name.toLowerCase().includes(q)).length;
      return hid ? `<div class="hidden-note">${plural(hid, "matching item")} hidden because you've ticked ${hid === 1 ? "it" : "them"}. <button class="btn small ghost" data-act="fshow" data-id="all">Show all</button></div>` : ""; })() : ""}
    ${blocks || `<div class="empty">Nothing matches.</div>`}`;
}

function checklistCard(it) {
  const src = it.sources[0];
  const loc = DB.loc.get(src.loc);
  const lit = it.id === "anguish" && xtDranOk(P.activeRun && getRun(P.activeRun)); // this campaign has every Dran stop
  return `<div class="item-row ${owned(it.id) ? "owned" : ""} ${lit ? "lit" : ""}" data-act="item" data-id="${it.id}" ${lit ? `title="Your campaign has every Dran stop for the Occult Vessel"` : ""}>
    ${checkBox(it.id)}${thumb(it)}
    <div class="info"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="nm">${esc(it.name)}</span>${xtRewardPill(it.id)}${pillDlc(it)}${pillVerify(it)}</div>
    <div class="how">${xtReward(it.id) && !owned(it.id) ? esc(xtRewardText(it.id)) : builtInWeapon(it) ? `<span class="built-in">⚔ Built into <b>${esc(DB.item.get(builtInWeapon(it))?.name || "")}</b></span>` : `${esc(DB.world.get(it.world).world.name)} · ${esc(loc?.name || src.loc)}`}</div></div></div>`;
}

// ---------------------------------------------------------------- modals
function openModal(html) {
  $("#modalBody").innerHTML = wkBackBar() + html;
  $("#modal").hidden = false;
  if (wkTop) $("#modal").scrollTop = 0;
}
function closeModal() { $("#modal").hidden = true; $("#modalBody").innerHTML = ""; }

/** A place an item also needs in the same run: green ✓ when it's in your run, blue when it rolled but you haven't been there, red ✗ when it isn't. */
function placeNeedChip(id, run, ctx) {
  const n = esc(DB.loc.get(id).name), a = `data-act="place" data-id="${id}"`;
  if (!ctx) return `<a class="chip link" ${a}>${n}</a>`;
  if (run.saved && (run.saved.hidden || []).includes(id)) return `<a class="chip link nd can" ${a}>${n} · in this run, you haven't been there yet</a>`;
  if (ctx.active.has(id)) return `<a class="chip link nd have-it" ${a}>✓ ${n} · in this run</a>`;
  return run.saved ? `<a class="chip link nd no" ${a}>✗ ${n} · not in this run</a>` : `<a class="chip link nd can" ${a}>${n} · not added to your run</a>`;
}
function itemModal(id) {
  const it = DB.item.get(id);
  if (!it) return;
  wkStep("item", id, it.name);
  const w = DB.world.get(it.world);
  const run = P.activeRun && getRun(P.activeRun);
  const ctx = run && run.world === it.world ? runCtx(run) : null;
  const st = ctx ? statusIn(it, ctx) : null;

  const sources = it.sources.map((s) => {
    const l = DB.loc.get(s.loc);
    const stories = w.storylines.filter((x) => l.storylines.includes(x.id));
    const parent = l.within ? DB.loc.get(l.within) : null;
    let lock = "";
    if (s.choice) {
      const [cid, oid] = s.choice.split(":");
      const c = DB.choice.get(cid);
      const opt = c.options.find((o) => o.id === oid);
      const lose = [...new Set(c.options.filter((o) => o.id !== oid).flatMap((o) => o.gives))].filter((g) => !opt.gives.includes(g));
      lock = `<div class="lockbox"><b>Choice: ${esc(c.title)}.</b> You need “${esc(opt.label)}”. That locks for the rest of the run:
        ${lose.map((g) => itemChip(g)).join(" ") || "nothing"}</div>`;
    }
    return `<div class="source">
      <div class="where">${stories.map((x) => `<span class="pill">${esc(x.name)}</span>`).join("")}
        <span class="pill kind">${esc(KIND_LABEL[l.kind] || l.kind)}</span><b><a class="lk" data-act="place" data-id="${l.id}">${esc(l.name)}</a></b>${parent ? `<span class="dim">in <a class="lk" data-act="place" data-id="${parent.id}">${esc(parent.name)}</a></span>` : ""}${pillDlc(l)}</div>
      <div class="how">${lk(s.how, id)}</div>
      ${s.steps ? `<ol>${s.steps.map((x) => `<li>${lk(x, id)}</li>`).join("")}</ol>` : ""}
      ${srcLink(s)}${xtNeedLine(s, run, it)}
      ${(s.needs || []).length ? `<div class="kv">You need first: ${s.needs.map((n) => needChip(n)).join("")}</div>` : ""}
      ${run && run.world === it.world && rareSrc(s, storyOf(run)) ? `<div class="kv rare-kv">★ Rare: needs ${rareNeeds(s)} in the same run. Both dungeons are random, so most runs don't have them together.</div>` : ""}
      ${(s.alsoLocs || []).length ? `<div class="kv">Also needs these in the same run: ${s.alsoLocs.map((x) => placeNeedChip(x, run, ctx)).join("")}</div>` : ""}
      ${(s.anyLocs || []).length ? `<div class="kv">Also needs one of these in the same run: ${s.anyLocs.map((x) => `<a class="chip link" data-act="place" data-id="${x}">${esc(DB.loc.get(x).name)}</a>`).join("")}</div>` : ""}
      ${s.comesWith ? `<div class="kv">Built into: ${itemChip(s.comesWith)}. It can't be taken off, so this is ticked and unticked together with the weapon.</div>` : ""}
      ${(s.mats || []).length ? `<div class="kv">Materials / quest items: ${s.mats.map(wkChip).join("")}</div>` : ""}
      ${s.craft ? `<div class="kv">Crafted at: <span class="chip"><span>${lk(s.craft)}</span></span></div>` : ""}
      ${lock}
      ${(s.consumes || []).length ? `<div class="lockbox consume"><b>⚠ Uses up:</b> ${s.consumes.map((g) => itemChip(g)).join(" ")}
        <div>They disappear from your inventory. Get a second copy first if you want to keep them.${s.consumesNote ? " " + esc(s.consumesNote) : ""}</div></div>` : ""}
      ${DB.puzzles.filter((z) => z.loc === s.loc && (z.rewards || []).includes(it.id)).map((z) => puzzleCard(z, true, true)).join("")}
      ${runButtons(it, s, l, run, ctx)}
    </div>`;
  }).join("");

  openModal(`
    <div class="item-hero">${thumb(it, "lg")}
      <div class="t"><h1>${esc(it.name)}</h1>
        <div class="tags"><span class="pill">${esc(TYPE[it.type].label.replace(/s$/, ""))}${subLabel(it) ? " · " + esc(subLabel(it)) : ""}</span>
          <span class="pill">${esc(w.world.name)}</span>${xtRewardPill(id)}${pillDlc(it)}${pillVerify(it)}${st ? ((st.short || []).length ? `<span class="pill nd-no-pill" title="It needs that place in the same run, and it didn't roll">No ${esc(st.short.map((l) => DB.loc.get(l).name).join(" or "))} this run</span>` : st.why ? `<span class="pill" title="${esc(st.why)}">Not this run</span>` : STATUS_PILL[st.st] || "") : ""}</div>
        ${st && !(st.short || []).length && st.why ? `<div class="dim item-why">${esc(st.why)}.</div>` : ""}
        <div class="wk-does" id="wkDoes" data-id="${id}"></div>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ${owned(id) ? "" : "primary"}" data-act="own-modal" data-id="${id}">${owned(id) ? "✓ I have this (undo)" : "Mark as obtained"}</button>
        ${owned(id) ? "" : `<button class="btn ghost" data-act="want" data-id="${id}">${P.wanted[id] ? "★ On your hunt list" : "☆ Add to hunt list"}</button>`}</div>
      </div></div>
    ${xtRewardBox(id)}
    <div class="section-title">How to get it</div>
    ${sources}
    ${typeof brItemNote === "function" ? brItemNote(id) : ""}
    ${(() => { // what this one opens up, also in other worlds: the Dreamcatcher → the Invader in Root Earth
      const used = DB.items.filter((x) => dlcOn(x) && x.id !== id && x.sources.some((s) => (s.needs || []).includes(id)) && !consumedBy(id).some((c) => c.id === x.id));
      return used.length ? `<div class="kv needed-for">You need it for: ${used.map((x) => itemChip(x.id) + (x.world !== it.world ? ` <span class="dim">(${esc(worldShort(x.world))})</span>` : "")).join(" ")}</div>` : "";
    })()}
    ${consumedBy(id).length ? `<div class="lockbox consume"><b>⚠ Can be used up:</b> trading this in for ${consumedBy(id).map((x) => itemChip(x.id)).join(" ")} takes it away. Get that one last, or get a spare of this first.</div>` : ""}
    ${wkSpot("item:" + id)}
    ${it.verify ? `<div class="verify-note">Some details here weren't clear on the wikis. Check them in-game and fix them in <code>data/worlds/${esc(it.world)}.js</code>.</div>` : ""}
    <div class="modal-actions">${rpWrong(it.name, it.sources.map((x) => `${DB.loc.get(x.loc)?.name || x.loc}: ${x.how}`).join(" / "))}<span class="spacer"></span>
      <a class="btn ghost" target="_blank" rel="noopener" href="${esc(wkUrl(wkTitle(it)))}">wiki.gg ↗</a>
      <a class="btn ghost" target="_blank" rel="noopener" href="https://remnant2.wiki.fextralife.com/${encodeURIComponent(it.name).replace(/%20/g, "+")}">Fextralife ↗</a></div>`);
  wkFillItem(it);
}

function runButtons(it, s, l, run, ctx) {
  if (owned(it.id)) return "";
  const btns = [];
  const pickable = !["zone", "world-boss", "random", "ward13"].includes(l.kind);
  const target = l.within && pickable ? l.within : l.id;
  const targetIsZone = DB.loc.get(target).kind === "zone" || DB.loc.get(target).kind === "world-boss";
  if (ctx && !run.saved && l.storylines.includes(run.storyline) && !ctx.active.has(l.id) && !ctx.active.has(target) && pickable && !targetIsZone) {
    btns.push(`<button class="btn small" data-act="add-this-loc" data-id="${run.id}" data-loc="${target}">+ Add ${esc(DB.loc.get(target).name)} to “${esc(run.name)}”</button>`);
  }
  if (!svKnown()) for (const sid of l.storylines) { // otherwise your runs come from the game
    const story = DB.world.get(it.world).storylines.find((x) => x.id === sid);
    if (!story || !dlcOn(story)) continue;
    btns.push(`<button class="btn small ghost" data-act="new-run" data-world="${it.world}" data-story="${sid}" data-loc="${pickable ? target : ""}">New run: ${esc(story.name)}</button>`);
  }
  return btns.length ? `<div class="row" style="flex-wrap:wrap;margin-top:10px">${btns.join("")}</div>` : "";
}

function addLocModal(runId) {
  const run = getRun(runId);
  const ctx = runCtx(run);
  const story = storyOf(run);
  const pool = poolFor(run, ctx);
  const groups = [["world-event", "World events (one per run)"], ["field", "Field areas"], ["boss", "Boss dungeons"], ["side", "Side dungeons"], ["event", "Injectables (random events inside dungeons and areas)"]];
  const html = groups.map(([k, label]) => {
    const list = pool.filter((x) => x.l.kind === k).sort((a, b) => b.n - a.n || a.l.name.localeCompare(b.l.name));
    if (!list.length) return "";
    return `<div class="picker-group" data-group="${k}"><div class="section-title">${label} <span class="dim">(${list.length})</span></div><div class="picker-list">
      ${list.map((x) => { const desc = x.l.look || x.l.blurb || ""; const want = neededForPool(x.l.id, ctx);
        return `<button class="pick ${run.locs.includes(x.l.id) ? "on" : ""}" data-act="pick-loc" data-id="${run.id}" data-loc="${x.l.id}" data-search="${esc(norm(locSearchText(x.l) + " " + desc + " " + want.map((i) => i.name).join(" ")))}">
        ${locPic(x.l, "pick-pic")}<span class="pick-main"><span class="nm">${esc(x.l.name)}${isInjectable(x.l) ? ` <span class="pill inj">Injectable</span>` : ""}${x.l.dlc && x.l.dlc !== "base" ? ` <span class="pill dlc">DLC</span>` : ""}</span>
          ${akaOf(x.l).length ? `<span class="pick-aka">aka ${akaOf(x.l).map(esc).join(" · ")}</span>` : ""}
          ${desc ? `<span class="pick-desc">${esc(desc)}</span>` : ""}
          ${want.length ? `<span class="pick-items">${want.slice(0, 4).map((i) => esc(i.name)).join(", ")}${want.length > 4 ? ` +${want.length - 4}` : ""}</span>` : ""}</span>
        <span class="n ${x.n ? "" : "zero"}" title="Items you still need here">${x.n || "–"}</span></button>`; }).join("")}
    </div></div>`;
  }).join("");
  openModal(`<h2>What did you find in this run?</h2>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><span class="pill">${esc(DB.world.get(run.world).world.name)}</span><span class="pill">${esc(story.name)}</span></div>
    <p class="muted">Every dungeon and event that can show up in this storyline. Toggle the ones you found. The number is how many items you still need there.</p>
    <input type="search" class="loc-filter" data-act="loc-filter" placeholder="Search by name, or by what you saw (e.g. coffin, pistons, bells, fuse)…" autocomplete="off" />
    <div class="picker-empty dim" hidden>Nothing matches. This storyline can't roll that place, or it isn't in the data yet.</div>
    ${html}
    <div class="modal-actions"><span class="spacer"></span><button class="btn primary" data-close>Done</button></div>`);
  setTimeout(() => $(".loc-filter")?.focus(), 30);
}

function confirmChoice(run, cid, oid) {
  const c = DB.choice.get(cid);
  const opt = c.options.find((o) => o.id === oid);
  const lose = [...new Set(c.options.filter((o) => o.id !== oid).flatMap((o) => o.gives))].filter((g) => !opt.gives.includes(g));
  const loseNeeded = lose.filter((g) => !owned(g));
  openModal(`<h2>⚠ This can't be undone in-game</h2>
    <p><b>${esc(c.title)}:</b> ${esc(opt.label)}</p>
    <div class="section-title">You get</div><div class="row" style="flex-wrap:wrap;gap:4px">${opt.gives.map((g) => itemChip(g)).join("")}</div>
    <div class="section-title">Locked for the rest of this run</div>
    <div class="row" style="flex-wrap:wrap;gap:4px">${lose.map((g) => itemChip(g)).join("") || "Nothing"}</div>
    ${loseNeeded.length ? `<div class="lockbox" style="margin-top:12px">You still need ${plural(loseNeeded.length, "of these", "of these")}. You'll need another run (reroll or adventure) for ${loseNeeded.length === 1 ? "it" : "them"}.</div>` : ""}
    <div class="modal-actions"><span class="spacer"></span>
      <button class="btn ghost" data-close>Cancel</button>
      <button class="btn primary" data-act="confirm-choice" data-id="${run.id}" data-choice="${cid}" data-opt="${oid}">Yes, I did this</button></div>`);
}

function toast(msg, ms = 2200) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), ms);
}

// ---------------------------------------------------------------- global search
const norm = (t) => String(t || "").toLowerCase().replace(/['’]/g, "");
let searchHits = [];

function searchAll(raw) {
  const q = norm(raw).trim();
  if (q.length < 2) return null;
  const items = [];
  for (const it of visibleItems()) {
    const n = norm(it.name);
    let score = n.startsWith(q) ? 0 : n.includes(q) ? 1 : -1;
    let via = "";
    if (score < 0) {
      const m = it.sources.flatMap((x) => x.mats || []).find((m) => norm(m).includes(q));
      if (m) { score = 2; via = m; }
    }
    if (score >= 0) items.push({ it, score, via });
  }
  items.sort((a, b) => a.score - b.score || a.it.name.localeCompare(b.it.name));
  const places = [...DB.loc.values()].filter((l) => dlcOn(l) && norm(locSearchText(l)).includes(q))
    .sort((a, b) => Number(!norm(a.name).startsWith(q)) - Number(!norm(b.name).startsWith(q)) || a.name.localeCompare(b.name)).slice(0, 8);
  const puzzles = DB.puzzles.filter((z) => norm(z.title).includes(q) || (z.rewards || []).some((r) => norm(DB.item.get(r)?.name).includes(q))).slice(0, 6);
  return { items: items.slice(0, 14), places, puzzles };
}

function renderSearch() {
  const box = $("#searchResults");
  const res = searchAll($("#globalSearch").value);
  if (!res) { box.hidden = true; searchHits = []; return; }
  searchHits = [];
  const row = (act, id, icon, nm, sub) => { searchHits.push({ act, id }); return `<div class="sr-row" data-act="${act}" data-id="${id}">${icon}<div style="min-width:0"><div class="nm">${nm}</div><div class="sub">${sub}</div></div></div>`; };
  let html = "";
  if (res.items.length) html += `<div class="sr-title">Items</div>` + res.items.map(({ it, via }) => {
    const loc = DB.loc.get(it.sources[0].loc);
    const sub = `${esc(TYPE[it.type].label.replace(/s$/, ""))}${subLabel(it) ? " · " + esc(subLabel(it)) : ""} · ${esc(DB.world.get(it.world).world.name)} · ${esc(loc?.name || "")}${via ? ` · <span style="color:var(--gold)">via ${esc(via)}</span>` : ""}${owned(it.id) ? ` · <span style="color:var(--green)">✓ have it</span>` : ""}`;
    return row("sr-item", it.id, thumb(it), esc(it.name), sub);
  }).join("");
  if (res.places.length) html += `<div class="sr-title">Places</div>` + res.places.map((l) =>
    row("place", l.id, `<div class="ic">⌖</div>`, esc(l.name), `${esc(KIND_LABEL[l.kind] || l.kind)} · ${esc(DB.world.get(l.world).world.name)}${(() => {
      const q = norm($("#globalSearch").value); if (norm(l.name).includes(q)) return "";
      const st = stonesOf(l).find((x) => norm(x).includes(q)); if (st) return ` · <span style="color:var(--gold)">world stone ${esc(st)}</span>`;
      const a = akaOf(l).find((x) => norm(x).includes(q)); return a ? ` · <span style="color:var(--gold)">aka ${esc(a)}</span>` : "";
    })()}`)).join("");
  if (res.puzzles.length) html += `<div class="sr-title">Puzzles</div>` + res.puzzles.map((z) =>
    row("place", z.loc, `<div class="ic">🧩</div>`, esc(z.title), `${esc(DB.loc.get(z.loc).name)} · ${esc(DB.world.get(z.world).world.name)}`)).join("");
  box.innerHTML = html || `<div class="sr-empty">Nothing found.</div>`;
  box.hidden = false;
}
function hideSearch() { const b = $("#searchResults"); if (b) b.hidden = true; }

/** A place guide that works without a run: items, choices, puzzles. */
function placeModal(id) {
  const l = DB.loc.get(id);
  if (!l) return;
  wkStep("place", id, l.name);
  const w = DB.world.get(l.world);
  const stories = w.storylines.filter((x) => l.storylines.includes(x.id) && dlcOn(x));
  const items = visibleItems().filter((it) => it.sources.some((x) => x.loc === id))
    .sort((a, b) => Number(owned(a.id)) - Number(owned(b.id)) || a.name.localeCompare(b.name));
  const choices = [...DB.choice.values()].filter((c) => c.locs.includes(id));
  const puzzles = puzzlesAt(id);
  const parent = l.within ? DB.loc.get(l.within) : null;
  const run = P.activeRun && getRun(P.activeRun);
  const pickable = !["zone", "world-boss", "random", "ward13"].includes(l.kind);
  const target = l.within && pickable ? l.within : id;
  const canAdd = run && run.world === l.world && l.storylines.includes(run.storyline) && pickable && !activeLocs(run).has(target);
  openModal(`
    ${locPic(l, "place-pic")}
    <div class="row" style="flex-wrap:wrap"><span class="pill kind">${esc(KIND_LABEL[l.kind] || l.kind)}</span>${pillInj(l)}<span class="pill">${esc(w.world.name)}</span>${stories.map((x) => `<span class="pill">${esc(x.name)}</span>`).join("")}${l.biome ? `<span class="pill">${esc(l.biome)}</span>` : ""}${pillDlc(l)}${pillVerify(l)}</div>
    <h1 style="margin-top:10px">${esc(l.name)}</h1>${akaLine(l)}
    ${l.look ? `<p class="look"><b>What you'll see:</b> ${esc(l.look)}</p>` : ""}
    <p class="muted">${lk(l.blurb, id)}${parent ? ` Part of <a class="lk" data-act="place" data-id="${parent.id}">${esc(parent.name)}</a>.` : ""}</p>
    ${l.warning ? `<div class="choice"><h3>Careful: can't be undone</h3><p>${lk(l.warning, id)}</p></div>` : ""}
    ${choices.map((c) => `<div class="choice"><h3>${esc(c.title)}</h3>${c.blurb ? `<p>${lk(c.blurb, id)}</p>` : ""}
      ${c.options.map((o) => `<div style="margin:6px 0"><b>${esc(o.label)}</b>: <span class="muted">${lk(o.text, id)}</span> ${o.gives.map((g) => itemChip(g)).join(" ")}</div>`).join("")}</div>`).join("")}
    ${puzzles.map((z) => puzzleCard(z)).join("")}
    ${xtHere(null, id)}
    <div class="section-title">Items here (${items.length})</div>
    <div class="item-list">${items.map(checklistCard).join("") || `<div class="empty">No tracked items here.</div>`}</div>
    <div class="modal-actions">${rpWrong(l.name, l.blurb || "")}<span class="spacer"></span>
      ${canAdd ? `<button class="btn ${run.saved ? "small ghost" : "primary"}" data-act="add-this-loc" data-id="${run.id}" data-loc="${target}">+ Add to “${esc(run.name)}”</button>` : ""}
      ${svKnown() ? "" : stories.map((x) => `<button class="btn small ghost" data-act="new-run" data-world="${l.world}" data-story="${x.id}" data-loc="${pickable ? target : ""}">New run: ${esc(x.name)}</button>`).join("")}
    </div>
    ${["random", "ward13"].includes(l.kind) ? "" : wkSpot("place:" + id)}`);
  if (!["random", "ward13"].includes(l.kind)) wkFillPlace(l);
}

document.addEventListener("input", (e) => { if (e.target.id === "globalSearch") renderSearch(); });
document.addEventListener("focusin", (e) => { if (e.target.id === "globalSearch" && e.target.value) renderSearch(); });
document.addEventListener("keydown", (e) => {
  const inField = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || "");
  if ((e.key === "/" && !inField) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) {
    e.preventDefault(); const s = $("#globalSearch"); s.focus(); s.select();
  }
  if (e.target.id === "globalSearch") {
    if (e.key === "Escape") { e.target.value = ""; hideSearch(); e.target.blur(); }
    if (e.key === "Enter" && searchHits[0]) {
      const h = searchHits[0]; hideSearch();
      if (h.act === "sr-item") itemModal(h.id); else placeModal(h.id);
    }
  }
});

// ---------------------------------------------------------------- hunt check: is this campaign worth playing for your hunt list?
// Counts every place that rolled, also the ones you haven't seen yet and worlds you haven't reached (from the game save),
// but only ever says WHICH ITEMS are possible, never which places rolled: the surprise stays.
const huntWanted = () => Object.keys(P.wanted || {}).filter((id) => P.wanted[id] && !owned(id) && DB.item.has(id)).map((id) => DB.item.get(id)).filter(dlcOn);
/** Worlds of this campaign that are in the game save but not in Run Compass yet (you haven't been there), as runs to check with */
function huntUnseenWorlds(cid) {
  const out = [];
  if (typeof svSeen === "undefined" || !svSeen || !svSeen.world || !svSeen.link) return out;
  for (const mode of ["campaign", "adventure"]) {
    const roll = svSeen.world[mode];
    if (!roll || (P.campaigns[cid] || {}).save !== `${svSeen.link.slot}:${mode}:${roll.rollId}`) continue;
    for (const w of roll.worlds) {
      const x = svWorld(w, mode);
      if (!x.world || !x.story || P.runs.some((r) => r.campaign === cid && r.world === x.world)) continue;
      out.push({ id: "_unseen" + out.length, campaign: cid, world: x.world, storyline: x.story, locs: [...x.locs, ...x.hidden], choices: {}, done: {}, saved: { hidden: [] } });
    }
  }
  return out;
}
/** Your hunt list in one campaign: [{ it, st: "yes" | "later" | "no", chance }]. "later": a world the campaign hasn't shown yet */
function huntVerdict(cid) {
  if (!cid || !P.campaigns[cid]) return [];
  return huntCheck(cid, huntUnseenWorlds(cid));
}
/** A roll in the game save you haven't set foot in yet (just rerolled): it has no runs in Run Compass, so check it straight from the save */
function huntRollVerdict(mode, roll) {
  const id = "_roll", runs = roll.worlds.map((w) => svWorld(w, mode)).filter((x) => x.world && x.story)
    .map((x, i) => ({ id: "_rolled" + i, campaign: id, world: x.world, storyline: x.story, locs: [...x.locs, ...x.hidden], choices: {}, done: {}, saved: { hidden: [] } }));
  const had = P.campaigns[id];
  P.campaigns[id] = { kind: mode };
  try { return huntCheck(id, runs); } finally { if (had) P.campaigns[id] = had; else delete P.campaigns[id]; }
}
function huntCheck(cid, extra) {
  const wanted = huntWanted();
  if (!wanted.length) return [];
  const runs0 = P.runs;
  huntUnveil = true; P.runs = [...runs0, ...extra];
  try {
    const runs = P.runs.filter((r) => r.campaign === cid), adventure = (P.campaigns[cid] || {}).kind === "adventure";
    if (!runs.length) return [];
    return wanted.map((it) => {
      if (it.id === "anguish") { // the Dran stops (xtDranCheck): how many are missing, not which (that would give the places away)
        const d = xtDranCheck(runs[0]), miss = d.filter((x) => ["no", "never"].includes(x.st)).length;
        return { it, st: d.every((x) => ["yes", "always"].includes(x.st)) ? "yes" : miss ? "no" : "later", why: miss ? `${miss} of the ${d.length} Dran stops missing` : "" };
      }
      if (it.sources.every((s) => ["ward13"].includes(DB.loc.get(s.loc)?.kind))) return null; // no run needed
      const r = runs.find((x) => x.world === it.world);
      if (!r) return { it, st: !adventure && (["labyrinth", "root-earth"].includes(it.world) || worldCanCome(runs[0], it.world)) ? "later" : "no" };
      const s = statusIn(it, runCtx(r));
      return { it, st: ["available", "blocked"].includes(s.st) && canStill(r, it, s) ? "yes" : "no", chance: !!chanceOf(it) };
    }).filter(Boolean);
  } finally { huntUnveil = false; P.runs = runs0; }
}
/** One line for a campaign card or a toast: "3 of 7 hunted · ✓ Anguish" */
function huntLine(cid, v = huntVerdict(cid)) {
  if (!v.length) return "";
  const yes = v.filter((x) => x.st === "yes"), f = v.find((x) => x.it.id === P.huntFocus);
  return `${yes.length} of ${v.length} hunted possible${f ? ` · ${f.st === "yes" ? "✓" : f.st === "later" ? "?" : "✗"} ${f.it.name}` : ""}`;
}
/** The roll you're playing now, straight from the game save (also right after a reroll, before you've set foot in it):
    { mode, worlds: [{ world, story }], v: verdict }, or null without a live game save */
function huntNowRoll() {
  if (typeof svSeen === "undefined" || !svSeen || !svSeen.world) return null;
  const mode = svSeen.world.active === "adventure" ? "adventure" : "campaign", roll = svSeen.world[mode];
  if (!roll) return null;
  const worlds = roll.worlds.map((w) => svWorld(w, mode)).filter((x) => x.world && x.story).map((x) => ({ world: x.world, story: x.story }));
  return { mode, worlds, v: huntRollVerdict(mode, roll) };
}
/** Reroll counter: every new campaign or adventure of the same character counts (P.huntRolls = { n, last, focus }).
    It starts again when you pick another focus item, or with ↺. */
function huntCountRoll(slot, w) {
  const mode = w && (w.active === "adventure" ? "adventure" : w.active === "campaign" ? "campaign" : "");
  const roll = mode && w[mode];
  if (!roll) return;
  const key = `${slot}:${mode}:${roll.rollId}`, c = P.huntRolls = P.huntRolls || { n: 0, last: "" };
  if (c.last === key) return;
  if (c.last && c.last.replace(/[^:]+$/, "") === key.replace(/[^:]+$/, "")) c.n++; // same character and mode, another roll
  c.last = key;
}
function huntRollsHtml() {
  const c = P.huntRolls || { n: 0 }, f = P.huntFocus && DB.item.get(P.huntFocus);
  return `<div class="hunt-rolls"><span>🎲 <b>${c.n}</b> ${c.n === 1 ? "reroll" : "rerolls"}${f ? ` since you picked ${esc(f.name)}` : ""}</span><button class="btn tiny ghost" data-act="hunt-rolls-reset" title="Start counting again">↺</button></div>`;
}
/** The box at the top of Next steps: keep this campaign or reroll? */
function huntBox(run) {
  return huntBoxHtml(huntVerdict(run.campaign), campaignOf(run).kind === "adventure");
}
function huntBoxHtml(v, adventure, title = "Your hunt list here", extra = "") {
  if (!v.length) return "";
  const f = v.find((x) => x.it.id === P.huntFocus), rest = v.filter((x) => x !== f);
  const chip = (x) => `<span class="chip link hunt-${x.st}" data-act="item" data-id="${x.it.id}" title="${x.st === "yes" ? (x.chance ? "Possible in this campaign, but it's a chance drop" : "Possible in this campaign") : x.st === "later" ? "Comes from a world this campaign hasn't shown yet" : "Not possible in this campaign"}">${x.st === "yes" ? "✓" : x.st === "later" ? "?" : "✗"} ${esc(x.it.name)}${x.chance && x.st === "yes" ? " (chance)" : ""}</span>`;
  const yes = v.filter((x) => x.st === "yes").length;
  const head = f ? (f.st === "yes" ? `<b>✓ ${esc(f.it.name)} is possible in this ${adventure ? "adventure" : "campaign"}.</b> Keep it.`
    : f.st === "later" ? `<b>? ${esc(f.it.name)}</b> depends on a world this campaign hasn't shown yet.`
    : `<b>✗ No ${esc(f.it.name)} in this ${adventure ? "adventure" : "campaign"}${f.why ? ` (${esc(f.why)})` : ""}.</b> Reroll if that's what you're after.`) : "";
  const oneWorld = v.filter((x) => x.st !== "yes" && x.it.id !== "anguish" && ["losomn", "yaesha", "nerud"].includes(x.it.world));
  const tip = !adventure && oneWorld.length ? `<p class="dim hunt-tip">Tip: ${oneWorld.slice(0, 4).map((x) => `${esc(x.it.name)} (${esc(worldShort(x.it.world))})`).join(", ")}${oneWorld.length > 4 ? "…" : ""} only ${oneWorld.length === 1 ? "needs" : "need"} one world. An Adventure of that world rerolls faster than a whole campaign.</p>` : "";
  return `<div class="hunt-box ${f ? "f-" + f.st : ""}"><div class="hunt-box-title">🎯 ${title}: ${yes} of ${v.length}</div>
    ${head ? `<p>${head}</p>` : `<p class="dim">Mark one item as your focus on the <a class="lk" data-act="go" data-href="#/hunt">Hunt</a> page, and this says right away whether to keep this run or reroll.</p>`}
    <div class="hunt-chips">${rest.map(chip).join("")}</div>${tip}
    <p class="dim hunt-tip">Counts the places you haven't seen yet too, without telling which ones.${extra ? " After a reroll, the game only saves the new roll once you load into it: this updates right after that." : ""}</p>${extra}</div>`;
}

// ---------------------------------------------------------------- hunt (plan a run for missing items)
let huntCache = null;
const WARD_KINDS = new Set(["ward13"]);
function huntTargets() {
  const wanted = Object.keys(P.wanted).filter((id) => P.wanted[id] && !owned(id));
  return visibleItems().filter((it) => !owned(it.id) && !builtInWeapon(it) && (ui.hunt === "all" || wanted.includes(it.id)));
}
/** Sort a target's sources in one storyline into sure / if-it-rolls / random-drop. */
function huntClass(it, ctx) {
  const out = { sure: [], maybe: [], rnd: [] };
  for (const s of ctx.relevant(it)) {
    if (ctx.deadSource(s)) continue;
    const l = DB.loc.get(s.loc);
    if (WARD_KINDS.has(l.kind)) continue;
    if (l.kind === "random") out.rnd.push(s);
    else if (ctx.active.has(l.id)) out.sure.push(s);
    else out.maybe.push(s);
  }
  return out;
}
function huntPlans() {
  if (huntCache) return huntCache;
  const targets = huntTargets();
  const plans = [];
  for (const w of DB.worlds) for (const story of w.storylines) {
    if (!dlcOn(story)) continue;
    const ctx = runCtx({ id: "_hunt", world: w.world.id, storyline: story.id, locs: [], choices: {} });
    const sure = [], maybe = [], rnd = [];
    for (const it of targets) {
      if (it.world !== w.world.id) continue;
      const c = huntClass(it, ctx);
      if (c.sure.length) sure.push(it); else if (c.maybe.length) maybe.push(it); else if (c.rnd.length) rnd.push(it);
    }
    const score = sure.length * 3 + maybe.length + rnd.length * 0.3;
    if (score > 0) plans.push({ w, story, ctx, sure, maybe, rnd, score });
  }
  plans.sort((a, b) => b.score - a.score);
  const ward = targets.filter((it) => it.sources.some((s) => WARD_KINDS.has(DB.loc.get(s.loc).kind)));
  huntCache = { targets, plans, ward };
  return huntCache;
}
const thumbs = (list, n = 10) => `<div class="hunt-thumbs">${list.slice(0, n).map((it) => `<span data-act="item" data-id="${it.id}" title="${esc(it.name)}">${thumb(it)}</span>`).join("")}${list.length > n ? `<span class="more">+${list.length - n}</span>` : ""}</div>`;

function viewHunt() {
  const { targets, plans, ward } = huntPlans();
  const wantedIds = Object.keys(P.wanted).filter((id) => P.wanted[id] && !owned(id) && DB.item.has(id));
  const wishlist = wantedIds.length ? `<div class="hunt-wish">${wantedIds.map((id) => `<span class="chip ${P.huntFocus === id ? "focus" : ""}"><button class="x" data-act="hunt-focus" data-id="${id}" title="${P.huntFocus === id ? "Your focus: the item you're rerolling for. Click to unset" : "Make this your focus: Next steps then says right away whether a new run has it"}">${P.huntFocus === id ? "◉" : "○"}</button> ${esc(DB.item.get(id).name)} <button class="x" data-act="unwant" data-id="${id}" title="Remove">✕</button></span>`).join("")}
      <button class="btn small ghost" data-act="clear-wants">Clear list</button></div>`
    : `<p class="dim">Your hunt list is empty. Open any item (from the checklist or the search) and press <b>☆ Add to hunt list</b>.</p>`;
  const now = huntNowRoll(), nowName = now ? (now.mode === "adventure" ? "adventure" : "campaign") : "";
  const inNow = (wid, sid) => !!now && now.worlds.some((x) => x.world === wid && x.story === sid);
  const nowBox = now && now.v.length ? huntBoxHtml(now.v, now.mode === "adventure", `Your current ${nowName} in game`, huntRollsHtml()) : "";
  const cards = plans.slice(0, 9).map((p, i) => `
    <div class="hunt-plan ${i === 0 ? "best" : ""} ${inNow(p.w.world.id, p.story.id) ? "in-now" : ""}">
      <div class="row">${i === 0 ? `<span class="pill rec-pill">★ Best pick</span>` : `<span class="pill">#${i + 1}</span>`}<span class="dim">${esc(p.w.world.name)}</span>${pillDlc(p.story)}${inNow(p.w.world.id, p.story.id) ? `<span class="pill hunt-in" title="This storyline is in the ${nowName} you're playing">✓ In your ${nowName}</span>` : ""}</div>
      <h3>${esc(p.story.name)}</h3>
      <div class="hunt-counts"><span><b>${p.sure.length}</b> guaranteed</span><span><b>${p.maybe.length}</b> if a dungeon rolls</span><span><b>${p.rnd.length}</b> random drops</span></div>
      ${thumbs([...p.sure, ...p.maybe])}
      <button class="btn ${i === 0 ? "primary" : ""}" data-act="go" data-href="#/hunt/${p.w.world.id}/${p.story.id}">Show the route →</button>
    </div>`).join("");
  const dranCard = P.wanted.anguish && !owned("anguish") ? `
    <div class="hunt-plan dran-plan"><div class="row"><span class="pill rec-pill">Anguish</span><span class="dim">Campaign + Adventure</span>${pillDlc({ dlc: "tak" })}</div>
      <h3>The Dranception</h3>
      <p class="dim" style="font-size:13px">Six Dran stops in a row without dying. Your Campaign does most of them; a few you can roll in Adventure mode.</p>
      <button class="btn" data-act="go" data-href="#/hunt/dranception">Show the route →</button></div>` : "";
  const wardBlock = ward.length ? `<div class="panel"><div class="section-title">No run needed: Ward 13, shops & unlocks (${ward.length})</div>
      <p class="dim">Bought, crafted or unlocked from the hub, or tied to difficulty or co-op conditions.</p>
      <div class="hunt-ward">${ward.slice(0, 60).map((it) => huntItem(it, it.sources.find((s) => WARD_KINDS.has(DB.loc.get(s.loc).kind)))).join("")}</div>
      ${ward.length > 60 ? `<p class="dim">…and ${ward.length - 60} more. Use the checklist for the rest.</p>` : ""}</div>` : "";
  return `
    <div class="page-head"><div><h1>Hunt</h1><p>Pick what you're after. Run Compass works out which storyline gets you the most of it and gives you the route.</p></div></div>
    <div class="panel">
      <div class="row" style="flex-wrap:wrap;gap:12px"><b>Hunt for:</b>
        <div class="seg"><button class="${ui.hunt === "all" ? "on" : ""}" data-act="hunt-mode" data-id="all">Everything I'm missing (${visibleItems().filter((i) => !owned(i.id) && !builtInWeapon(i)).length})</button>
          <button class="${ui.hunt === "wanted" ? "on" : ""}" data-act="hunt-mode" data-id="wanted">Only my hunt list (${wantedIds.length})</button></div></div>
      <div style="margin-top:10px">${wishlist}</div>
    </div>
    ${nowBox}
    ${targets.length ? `<div class="section-title">Best runs for this (${targets.length} items)</div><div class="hunt-grid">${dranCard}${cards || `<div class="empty">None of these come from a world run.</div>`}</div>` : `<div class="empty">Nothing to hunt. ${ui.hunt === "wanted" ? "Add items to your hunt list first." : "You have everything!"}</div>`}
    ${wardBlock}`;
}

function huntItem(it, s) {
  const needs = (s?.needs || []).filter((n) => !owned(n));
  return `<div class="hunt-item">${checkBox(it.id)}<span data-act="item" data-id="${it.id}" class="hi-thumb">${thumb(it)}</span>
    <div class="hi-body" data-act="item" data-id="${it.id}"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="nm">${esc(it.name)}</span><span class="dim">${esc(subLabel(it) || TYPE[it.type].label.replace(/s$/, ""))}</span>${pillDlc(it)}${pillVerify(it)}</div>
      <div class="how">${esc(s?.how || "")}</div>
      ${s?.steps ? `<ol class="hi-steps">${s.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
      ${s ? srcLink(s) : ""}
      ${needs.length ? `<div class="kv">First get: ${needs.map((n) => needChip(n)).join("")}</div>` : ""}
      ${(s?.consumes || []).some(owned) ? `<div class="mini-consume">⚠ uses up ${s.consumes.filter(owned).map((x) => esc(DB.item.get(x).name)).join(", ")}</div>` : ""}</div></div>`;
}

function viewHuntRoute(worldId, storyId) {
  const w = DB.world.get(worldId);
  const story = w?.storylines.find((x) => x.id === storyId);
  if (!story) return viewHunt();
  const { targets } = huntPlans();
  const tset = new Set(targets.map((t) => t.id));
  const ctx = runCtx({ id: "_hunt", world: worldId, storyline: storyId, locs: [], choices: {} });
  const mine = targets.filter((it) => it.world === worldId);
  const cls = new Map(mine.map((it) => [it.id, huntClass(it, ctx)]));
  const top = (l) => (l.within ? top(DB.loc.get(l.within)) : l);
  const byLoc = (pick) => { const m = new Map(); for (const it of mine) { const s = pick(cls.get(it.id)); if (!s) continue; const k = top(DB.loc.get(s.loc)).id; if (!m.has(k)) m.set(k, []); m.get(k).push([it, s]); } return m; };
  const sure = byLoc((c) => c.sure[0]);
  const maybe = byLoc((c) => (c.sure.length ? null : c.maybe[0]));
  const rnd = mine.filter((it) => { const c = cls.get(it.id); return !c.sure.length && !c.maybe.length && c.rnd.length; });
  const nSure = mine.filter((it) => cls.get(it.id).sure.length).length;
  const nMaybe = mine.filter((it) => !cls.get(it.id).sure.length && cls.get(it.id).maybe.length).length;
  const choicesAt = (locIds) => [...DB.choice.values()].filter((c) => c.world === worldId && c.locs.some((l) => locIds.has(l)) && dlcOn({ dlc: DB.loc.get(c.locs[0]).dlc }));
  const descend = (id) => new Set([id, ...[...DB.loc.values()].filter((x) => top(x).id === id).map((x) => x.id)]);
  const shownChoices = new Set();
  const choiceAdvice = (c) => {
    if (shownChoices.has(c.id)) return ""; shownChoices.add(c.id);
    const counts = c.options.map((o) => ({ o, n: o.gives.filter((g) => tset.has(g)) }));
    if (!counts.some((x) => x.n.length)) return "";
    const best = counts.reduce((a, b) => (b.n.length > a.n.length ? b : a));
    const lose = [...new Set(counts.filter((x) => x !== best).flatMap((x) => x.n))];
    return `<div class="lockbox"><b>Choice: ${esc(c.title)}.</b> Pick <b>“${esc(best.o.label)}”</b> → ${best.n.map((g) => itemChip(g)).join(" ")}
      ${lose.length ? `<div>This locks you out of ${lose.map((g) => itemChip(g)).join(" ")} for this run. You'll need another run of this story for those.</div>` : ""}</div>`;
  };
  const puzzlesFor = (pairs) => DB.puzzles.filter((z) => pairs.some(([it]) => (z.rewards || []).includes(it.id)));
  const step = (locId, pairs, n) => {
    const l = DB.loc.get(locId);
    const ids = descend(locId);
    return `<div class="hunt-step"><div class="step-no">${n}</div><div class="step-body">
      <div class="row" style="flex-wrap:wrap"><h3>${esc(l.name)}</h3><span class="pill kind">${esc(KIND_LABEL[l.kind] || l.kind)}</span>${pillDlc(l)}</div>
      ${l.warning ? `<div class="lockbox">⚠ ${esc(l.warning)}</div>` : ""}
      ${choicesAt(ids).map(choiceAdvice).join("")}
      ${pairs.map(([it, s]) => huntItem(it, s)).join("")}
      ${puzzlesFor(pairs).map((z) => puzzleCard(z, true)).join("")}</div></div>`;
  };
  let n = 0;
  const route = story.zones.filter((z) => sure.has(z)).map((z) => step(z, sure.get(z), ++n)).join("")
    + [...sure.keys()].filter((k) => !story.zones.includes(k)).map((k) => step(k, sure.get(k), ++n)).join("");
  const pool = [...maybe.entries()].sort((a, b) => b[1].length - a[1].length);
  return `
    <div class="page-head"><div><a href="#/hunt" class="dim">← Hunt</a><h1>${esc(story.name)}</h1>
      <p>${esc(w.world.name)} · <b>${nSure}</b> guaranteed · <b>${nMaybe}</b> if a dungeon rolls · <b>${rnd.length}</b> random drops</p></div><span class="spacer"></span>
      <button class="btn primary" data-act="new-run" data-world="${worldId}" data-story="${storyId}">▶ Start this run</button></div>
    ${huntRouteNow(worldId, storyId)}
    <div class="hunt-intro dim">Reroll ${esc(w.world.name)} (campaign or Adventure mode) until you get <b>${esc(story.name)}</b>, then follow the steps in order and tick items as you get them. “Start this run” also tracks it under Runs, so you can add the dungeons you find and see what's left.</div>
    ${route ? `<div class="section-title">Guaranteed on this route</div>${route}` : ""}
    ${pool.length ? `<div class="section-title">If one of these dungeons or events rolls</div><p class="dim">The game picks these at random. If you see one, go in.</p>
      ${pool.map(([k, pairs]) => step(k, pairs, "?")).join("")}` : ""}
    ${rnd.length ? `<div class="section-title">Random drops in ${esc(w.world.name)} (${rnd.length})</div><p class="dim">These can drop anywhere in this world. Open every chest and breakable.</p>
      <div class="panel">${rnd.map((it) => huntItem(it, cls.get(it.id).rnd[0])).join("")}</div>` : ""}
    <div class="row" style="margin-top:20px"><span class="spacer"></span><button class="btn primary" data-act="new-run" data-world="${worldId}" data-story="${storyId}">▶ Start this run</button></div>`;
}

/** On a route: does the roll you're playing have this storyline, and what of your hunt list can it give in this world? */
function huntRouteNow(worldId, storyId) {
  const now = huntNowRoll();
  if (!now) return "";
  const name = now.mode === "adventure" ? "adventure" : "campaign", here = now.worlds.find((x) => x.world === worldId);
  const story = (sid) => (DB.world.get(worldId).storylines.find((x) => x.id === sid) || {}).name || sid;
  if (!here) return `<div class="hunt-box"><div class="hunt-box-title">🎯 Your current ${name} in game</div><p>It doesn't go to ${esc(worldShort(worldId))}${now.mode === "adventure" ? "" : " (or not yet)"}. Reroll for this one.</p></div>`;
  if (here.story !== storyId) return `<div class="hunt-box f-no"><div class="hunt-box-title">🎯 Your current ${name} in game</div><p><b>✗ Not this storyline.</b> Your ${esc(worldShort(worldId))} is ${esc(story(here.story))}. Reroll for ${esc(story(storyId))}.</p></div>`;
  const v = now.v.filter((x) => x.it.world === worldId || x.it.id === "anguish");
  return (v.length ? huntBoxHtml(v, now.mode === "adventure", `✓ Your current ${name} has this storyline. Your hunt list in this world`) : "")
    || `<div class="hunt-box f-yes"><div class="hunt-box-title">🎯 ✓ Your current ${name} in game has this storyline.</div></div>`;
}

/** The Dranception for Anguish, done with your Campaign plus Adventure rerolls. From remnant2.wiki.gg (Anguish, Dreaming Dran)
    and Fextralife (Lurking Dran Event), checked against each other in Dec 2026. Each stop shows whether your campaign has it. */
function viewDranGuide() {
  const isCamp = (r) => r && r.campaign && campaignOf(r).kind !== "adventure", act = getRun(P.activeRun);
  const camp = isCamp(act) ? act : [...P.runs].reverse().find(isCamp) || null; // the campaign you're looking at, or the newest
  const st = new Map(camp ? xtDranCheck(camp).map((x) => [x.id, x.st]) : []);
  const PILL = { yes: ["✓ in your campaign", "nd have-it"], always: ["✓ every campaign has it", "nd have-it"], hidden: ["✓ in your campaign, not reached yet", "nd can"],
    later: ["? your campaign hasn't shown it yet", "nd can"], no: ["✗ not in your campaign", "nd no"], never: ["✗ not in an Adventure", "nd no"] };
  const pill = (id, adv) => { const s = st.get(id); if (!camp || !s) return ""; if (adv && s === "no") return `<span class="chip nd can">Adventure reroll</span>`; const [t, c] = PILL[s] || []; return t ? `<span class="chip ${c}">${t}</span>` : ""; };
  // every step the same way: what to roll, where to travel, where the Dran stands, what to watch out for
  const step = (n, title, mode, id, adv, rows) => `<div class="hunt-step"><div class="step-no">${n}</div><div class="step-body">
      <div class="row" style="flex-wrap:wrap;gap:6px"><h3>${title}</h3><span class="pill ${mode === "Adventure" ? "dlc" : "kind"}">${mode}</span>${id ? pill(id, adv) : ""}</div>
      <dl class="dran-rows">${rows.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl></div></div>`;
  return `
    <div class="page-head"><div><a href="#/hunt" class="dim">← Hunt</a><h1>The Dranception: Anguish</h1>
      <p>Talk to the same Dran in six places, in this order, then use Dran's Dream to reach the Occult Vessel. McCabe makes Anguish from it.</p></div></div>
    <div class="hunt-box f-no" style="margin-top:0"><div class="hunt-box-title">⚠ Don't die</div>
      <p>The Dranception starts at the Consecrated Throne (step 2). From then on, <b>dying in any way ends it</b> and you start over, also deaths the game forces on you (paying the Red Prince's tribute is one). Survivor difficulty is the easy way. Clear the places beforehand so you can walk straight to each Dran.</p>
      <p>Every world you use has to be made after The Awakened King came out (patch 396,261): the Dran don't show up in older worlds. In co-op, a player who dies is out; the others can go on.</p></div>
    <div class="section-title">Get ready (before step 2)</div>
    ${step(1, "A Campaign for steps 5 to 9", "Campaign", "", false, [
      ["Roll", `A <b>Campaign</b> where N'Erud is the <b>Tal Ratha</b> story (the one with the Forgotten Prison). Which world your campaign started in doesn't matter, only which story each world rolled. Losomn as <b>The Nightweaver</b> (Morrow Parish, the Tormented Asylum) is handy, but not a must: step 8 can be done in an Adventure. The Labyrinth and Root Earth come in every campaign. An old, finished campaign works too, as long as you don't reroll it. The Hunt page says right after a reroll whether you have them (load into the new world first).${camp ? ` <span class="dim">Your campaign now: ${campaignRuns(camp).map((r) => runLabel(r)).join(", ")}.</span>` : ""}`],
      ["Play to", `Root Earth's <b>Ashen Wasteland</b>, past the trainyard fight, to the <b>second small checkpoint</b>. Then you can travel straight there in step 7. On the way, make sure you can get into the <b>Tormented Asylum</b> (Losomn: it opens with the Soulkey Tribute in the Nightweaver story) and into <b>Tal'Ratha's Refuge</b> (N'Erud: far left of the Eon Vault's world stone).`],
      ["Bring", `<b>Liquid Escape</b> on your quick-use bar (you've had it since the start; in Hardcore there's none, use something that hurts yourself, like an explosive). A <b>flashlight</b> helps in step 6.`],
    ])}
    <div class="section-title">The route</div>
    ${step(2, "Ethereal Manor → Consecrated Throne", "Adventure", "ethereal-manor", true, [
      ["Roll", `In Ward 13 at the World Stone: <b>Adventure</b>, <b>Losomn</b>. Reroll until the <b>Ethereal Manor</b> event rolls: it's in a Burning City dungeon, so <b>Cotton's Kiln, Butcher's Quarter, the Sunken Haunt or the Derelict Lighthouse</b>. <span class="dim">If your Campaign's Losomn already has it, you can do this step there.</span>`],
      ["Go to", `That dungeon. Find the manor and go in.`],
      ["Do", `Walk upstairs to the Dran and talk to him: he pulls you into the dream version of the manor. There, use <b>Liquid Escape</b>. You wake up at the <b>Consecrated Throne</b> (pick up the Crimson Dreamstone from the throne). Then use the <b>small checkpoint stone</b> there to go to Ward 13. <b>From here on: don't die.</b>`],
    ])}
    ${step(3, "Ward 13", "Any", "", false, [
      ["Go to", `You land in Ward 13 from the Consecrated Throne.`],
      ["Find the Dran", `By the fire next to the gate to the Old Ward: the spot where Ford took you at the very start of the game.`],
    ])}
    ${step(4, "The Red Throne", "Adventure", "red-throne", true, [
      ["Roll", `In Ward 13: <b>Adventure</b>, <b>Yaesha</b>. Reroll until it's <b>The Eternal Empress</b> (you start at the Red Throne). <span class="dim">If your Campaign's Yaesha is The Eternal Empress, use that instead.</span>`],
      ["Go to", `The Red Throne world stone.`],
      ["Find the Dran", `Go into the <b>first building on the right</b> and follow the corridor to the very end: a room with a broken wall and a treasure chest.`],
    ])}
    ${step(5, "Fractured Ingress", "Campaign", "fractured-ingress", false, [
      ["Roll", `Nothing. In Ward 13 switch to your <b>Campaign</b> (World Stone, World Settings).`],
      ["Go to", `The Labyrinth: the <b>Fractured Ingress</b> world stone.`],
      ["Find the Dran", `Climb the stairs on either side of the big portal all the way up: he's on the catwalk on top, above and behind the portal.`],
    ])}
    ${step(6, "Tal'Ratha's Refuge", "Campaign", "talratha-refuge", false, [
      ["Go to", `N'Erud: the <b>Eon Vault</b> world stone, then the far left of it into <b>Tal'Ratha's Refuge</b> (the second half of the Forgotten Prison).`],
      ["Find the Dran", `In the chamber just before the Tal'Ratha fight. It's dark there: he's hard to spot without a flashlight. Don't start the boss fight.`],
      ["Note", `<span class="dim">Not tested yet: this stop may also work from an N'Erud Adventure that rolls Tal Ratha.</span>`],
    ])}
    ${step(7, "Ashen Wasteland", "Campaign", "ashen-wasteland", false, [
      ["Go to", `Root Earth: <b>Ashen Wasteland</b>, past the trainyard fight.`],
      ["Find the Dran", `By the fence, right at the <b>second small checkpoint</b>.`],
    ])}
    ${step(8, "The Tormented Asylum", "Campaign", "tormented-asylum", true, [
      ["Go to", `Losomn: into <b>The Tormented Asylum</b> (the dream side of the Morrow Sanatorium, where the Nightweaver lives). <span class="dim">Is your Campaign's Losomn the other story (The One True King)? Then do this stop in a Losomn <b>Adventure</b>: reroll until you start in Morrow Parish (The Nightweaver). Step 9 needs your Campaign again.</span>`],
      ["Find the Dran", `In the small corridor to the left of the Strange Web (the web that works as a portal between the two realms). He gives you <b>Dran's Dream</b>.`],
    ])}
    ${step(9, "Forgotten Null", "Campaign", "", false, [
      ["Do", `Put <b>Dran's Dream</b> on your quick-use bar and use it. <b>Dreams only work in Campaign mode.</b> You're taken to the Forgotten Null, a shore.`],
      ["Find", `The <b>Occult Vessel</b>, on the shore next to a sitting Dran. Pick it up.`],
    ])}
    ${step(10, "Anguish", "Ward 13", "", false, [
      ["Go to", `McCabe in Ward 13, Crafting.`],
      ["Make", `Anguish: the Occult Vessel, 7 Lumenite Crystal and 1,000 Scrap.`],
    ])}
    <div class="hunt-box"><div class="hunt-box-title">Died on the way?</div><p>Start again at step 2: a Losomn Adventure with the Ethereal Manor, the Consecrated Throne, then all the stops in order. Your Campaign stays as it is, so steps 5 to 9 go quickly the second time.</p></div>
    <p class="wk-credit">Put together from <a target="_blank" rel="noopener" href="https://remnant2.wiki.gg/wiki/Anguish">Anguish</a>, <a target="_blank" rel="noopener" href="https://remnant2.wiki.gg/wiki/Ethereal_Manor">Ethereal Manor</a> and <a target="_blank" rel="noopener" href="https://remnant2.wiki.gg/wiki/Dran%27s_Dream">Dran's Dream on remnant2.wiki.gg ↗</a> (CC BY-NC-SA 4.0) and <a target="_blank" rel="noopener" href="https://remnant2.wiki.fextralife.com/Lurking+Dran+Event">Lurking Dran Event on Fextralife ↗</a>.</p>`;
}

// ---------------------------------------------------------------- how to recognise a storyline (checked against Fextralife's Game Progress Route)
const STORY_SIGNS = {
  asylum: ["You arrive in Morrow Parish: gothic Dran town streets", "The Asylum, with the Head Doctor locked up inside", "Bring her three Stone-Carved Dolls", "Ends with the Nightweaver in the Tormented Asylum"],
  imposter: ["You arrive in the Palace Courtyard (Beatific Palace): a locked gate with a big mural missing its faces", "The Jester gives you the Magic Quill", "Dark Portals lead into the dark Shaed side (Malefic Palace)", "Two mural pieces open a giant ornate door", "Ends with Faelin or Faerin (you pick one)"],
  otk: ["You arrive on the Forlorn Coast: seaside cliffs, bells, Leywise the scribe", "The Palace of the One True King", "Nimue is chained up", "Ends with the One True King"],
  empress: ["You arrive at the Red Throne: the Eternal Empress and her assistant", "The Flautist waits at a door", "Ends with the Corruptor at the Great Bole (the giant Thaen tree)"],
  ravager: ["You arrive in the Forbidden Grove: Bedel of the Vaunnt", "Bedel wants you to kill the Ravager", "The Doe", "Ends with the Ravager in its lair"],
  tfk: ["You arrive in the Ancient Canopy", "Lydusa: a giant stone goddess head", "Ends with Lydusa at the Bloodless Throne"],
  alepsis: ["You arrive at Seeker's Rest: your first Seeker's Key is there", "Collect 3 Seeker's Keys (Seeker's Rest, The Hatchery, Astropath's Respite)", "A tall tower in Timeless Horizon with a white sphere on top", "The Custodian", "Ends with Sha'Hala at Sentinel's Keep"],
  talratha: ["You arrive in the Forgotten Prison", "A voice over a communicator (it's Tal Ratha)", "Fetch the Soul Spark Cylinder from the Eon Vault", "Ends with Tal Ratha in his refuge"],
  tdh: ["Robot-tended farmlands (Agronomy Sector)", "Withered Necropolis", "Ends at the Convergence (Alepsis-Taura)"],
  "labyrinth-run": ["Floating platforms and portals between worlds", "Clementine and the Keeper (a giant eye)", "Ends with the Labyrinth Sentinel"],
  "root-campaign": ["Ruined Earth overrun by the Root", "Ashen Wasteland → Corrupted Harbor → Blackened Citadel", "Ends with Annihilation"],
};
function storySigns(worldId, story, sameParts = false) {
  const w = DB.world.get(worldId);
  const L = (id) => w.locations.find((l) => l.id === id)?.name || "";
  const signs = STORY_SIGNS[story.id] || [];
  const areas = story.zones.map(L).filter(Boolean);
  // fixed parts of those areas (e.g. the Lost Temple in the Forbidden Grove) and the world stones in them
  const inZone = (l) => { for (let x = l, n = 0; x && n < 6; x = w.locations.find((y) => y.id === x.within), n++) if (story.zones.includes(x.id)) return true; return false; };
  const fixed = w.locations.filter((l) => story.zones.includes(l.id) || (l.within && l.storylines.includes(story.id) && ["special", "area", "fixed-event", "zone", "world-boss"].includes(l.kind) && inZone(l)));
  const stones = [...new Set(fixed.flatMap((l) => l.stones || []))];
  const aka = story.aka || [];
  const text = norm([story.name, ...aka, story.worldBoss, ...signs, ...areas, ...stones, ...fixed.map((l) => l.name)].join(" "));
  // sameParts: every part is there, even when empty, so storyline cards next to each other line up
  const html = `${aka.length ? `<div class="aka">Also called: ${aka.map(esc).join(" · ")}</div>` : sameParts ? `<div class="aka"></div>` : ""}<ul class="story-signs">${signs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <div class="story-areas"><span class="dim">Areas:</span> ${areas.map((a) => `<span class="chip">${esc(a)}</span>`).join(" ")}</div>
    ${stones.length ? `<div class="story-areas"><span class="dim">World stones:</span> ${stones.map((a) => `<span class="chip stone">◈ ${esc(a)}</span>`).join(" ")}</div>` : sameParts ? `<div class="story-areas"></div>` : ""}`;
  return { html, text };
}
const storyFinder = (scope) => `<div class="story-finder"><input type="search" data-act="story-find" data-scope="${scope}" placeholder="Not sure which storyline? Type a place, boss or character you've seen (e.g. Sentinel's Keep)…" autocomplete="off" />
  <div class="story-find-hint dim" hidden></div></div>`;

// ---------------------------------------------------------------- campaign chain (world → Labyrinth → world → world → Root Earth)
const MAIN_WORLDS = ["losomn", "yaesha", "nerud"];
const campaignRuns = (run) => (run.campaign ? P.runs.filter((r) => r.campaign === run.campaign).sort((a, b) => a.created - b.created) : [run]);
const worldShort = (w) => (w === "labyrinth" ? "The Labyrinth" : DB.world.get(w)?.world.name || w);
const runLabel = (r) => { const st = storyOf(r)?.name || ""; const wn = worldShort(r.world); return `${esc(wn)}${st && st !== wn ? ` <small>${esc(st)}</small>` : ""}`; };

function campaignBar(run, ward = false) {
  const list = campaignRuns(run);
  const last = list.length > 1 ? list[list.length - 1] : null;
  const steps = list.map((r) => `<span class="camp-step-wrap"><a class="camp-step ${r.id === run.id && !ward ? "cur" : ""} ${r.finished ? "done" : ""}" data-world="${r.world}" href="#/run/${r.id}">${r.finished ? "✓ " : ""}${runLabel(r)}</a>${r === last && !r.saved ? `<button class="camp-x" data-act="camp-remove" data-id="${r.id}" title="Picked the wrong world? Remove this step">×</button>` : ""}</span>`).join(`<span class="camp-arrow">→</span>`);
  const rootDone = list.some((r) => r.world === "root-earth" && r.finished);
  return `<div class="camp-bar"><span class="camp-title">Campaign</span><a class="camp-step ward ${ward ? "cur" : ""}" data-world="labyrinth" href="#/ward13">Ward 13</a><span class="camp-arrow">→</span>${steps}${svVeilSteps(run)}
    ${rootDone ? `<span class="pill">Campaign finished</span>` : run.saved ? "" : `<span class="camp-arrow">→</span><button class="btn small primary" data-act="camp-next" data-id="${run.id}">Next: where did you go? ›</button>`}
    <span class="spacer"></span>${run.saved ? "" : run.finished ? `<button class="btn small ghost" data-act="camp-unfinish" data-id="${run.id}">Not finished yet</button>` : `<button class="btn small ghost" data-act="camp-finish" data-id="${run.id}">✓ I finished this world</button>`}</div>`;
}

/** Items you still need that this storyline can give, plus what they need from other worlds. */
function storyOutlook(worldId, storyId) {
  const ctx = runCtx({ id: "_peek", world: worldId, storyline: storyId, locs: [], choices: {} });
  const need = [], cross = [];
  for (const it of visibleItems()) {
    if (it.world !== worldId || owned(it.id) || builtInWeapon(it)) continue;
    const live = ctx.relevant(it).filter((s) => !ctx.deadSource(s) && DB.loc.get(s.loc).kind !== "ward13");
    if (!live.length) continue;
    need.push(it);
    for (const s of live) for (const n of s.needs || []) {
      const dep = DB.item.get(n);
      if (dep && dep.world !== worldId && !owned(n)) cross.push([it, dep]);
    }
  }
  return { need, cross };
}

function campNextModal(runId) {
  const run = getRun(runId);
  const list = campaignRuns(run);
  const visited = new Set(list.map((r) => r.world));
  const mainDone = MAIN_WORLDS.filter((w) => visited.has(w));
  const labSeen = visited.has("labyrinth");
  const card = (world, story, rec, note) => {
    const o = storyOutlook(world, story.id);
    const crossTxt = o.cross.length ? `<div class="camp-warn">⚠ Needs something from another world first: ${[...new Map(o.cross.map(([it, dep]) => [it.id + dep.id, `<b>${esc(it.name)}</b> needs ${itemChip(dep.id)} (${esc(DB.world.get(dep.world).world.name)})`])).values()].slice(0, 4).join("; ")}${o.cross.length > 4 ? " …" : ""}. You can still travel back later through any World Stone.</div>` : "";
    const sg = storySigns(world, story);
    return `<button class="camp-option ${rec ? "rec" : ""}" data-act="camp-go" data-id="${run.id}" data-world="${world}" data-story="${story.id}" data-find="${esc(sg.text)}" data-name="${esc(worldShort(world) + " · " + story.name)}">
      <span class="row" style="gap:6px;flex-wrap:wrap">${rec ? `<span class="pill rec-pill">★ ${esc(rec)}</span>` : ""}<b>${esc(worldShort(world))}</b>${story.name !== worldShort(world) ? `<span>· ${esc(story.name)}</span>` : ""}${DLC_LABEL[story.dlc] !== story.name ? pillDlc(story) : `<span class="pill dlc">DLC</span>`}</span>
      ${note ? `<span class="camp-note">${note}</span>` : ""}
      ${sg.html}
      <span class="camp-note"><b>${o.need.length}</b> items you still need can come from this storyline.</span>
      ${o.need.length ? thumbs(o.need, 8) : ""}${crossTxt}</button>`;
  };
  const lab = DB.world.get("labyrinth"), root = DB.world.get("root-earth");
  const sections = [];
  if (!labSeen && lab) sections.push(`<div class="section-title">After your first world</div>
    ${card("labyrinth", lab.storylines[0], "This is next", "After the first world boss you always go to the Labyrinth: Energy Event → Master Portal Key → Labyrinth Sentinel → the Keeper gives you the Biome Portal Key, which opens the way to the other two worlds.")}`);
  const left = MAIN_WORLDS.filter((w) => !visited.has(w) && DB.world.has(w));
  if (left.length) sections.push(`<div class="section-title">${labSeen ? "Next world (pick the portal you took)" : "Other worlds (normally after the Labyrinth)"}</div>
    <p class="dim">In the campaign each world plays one storyline. Pick the one you got. DLC storylines can roll here too, and DLC dungeons can show up inside the base storylines.</p>
    ${storyFinder("camp")}
    ${left.map((w) => DB.world.get(w).storylines.filter(dlcOn).map((s) => card(w, s, "", "")).join("")).join("")}`);
  if (mainDone.length === 3 && root && !visited.has("root-earth")) sections.push(`<div class="section-title">Final world</div>
    ${card("root-earth", root.storylines[0], "This is next", "With all three Segments, go back to the Keeper in the Labyrinth: he opens the portal to Root Earth. Campaign only, and you can't come back once you've beaten Annihilation without rerolling.")}`);
  const back = list.filter((r) => r.id !== run.id);
  openModal(`<h2>Where did you go next?</h2>
    <p class="muted">Campaign order: first world → the Labyrinth → second world → third world → Root Earth. The first three worlds come in a random order, so pick what you got. ${run.finished ? "" : "This marks your current run as finished."}</p>
    ${sections.join("") || `<div class="empty">You've been everywhere in this campaign.</div>`}
    ${back.length ? `<div class="section-title">Back to an earlier world</div><p class="dim">You can travel back to unlocked worlds from any World Stone.</p>
      <div class="row" style="flex-wrap:wrap;gap:6px">${back.map((r) => `<a class="btn small ghost" href="#/run/${r.id}" data-close>${runLabel(r)}</a>`).join("")}</div>` : ""}
    <div class="modal-actions"><span class="spacer"></span><button class="btn" data-close>Cancel</button></div>`);
}

function campaignGo(fromId, world, story) {
  const from = getRun(fromId);
  const wasFinished = !!from.finished;
  from.campaign = from.campaign || uid();
  from.finished = true;
  createRun(world, story, null, from.campaign);
  const created = P.runs[P.runs.length - 1];
  created.campFrom = { id: from.id, wasFinished }; // so a misclick can be undone
  const sn = DB.world.get(world).storylines.find((s) => s.id === story).name;
  created.name = sn === worldShort(world) ? sn : `${worldShort(world)} · ${sn}`;
  save();
  toast(`${worldShort(world)} added to your campaign`);
}

// remove the newest step of a campaign (misclick in "where did you go?")
function campaignRemove(runId) {
  const run = getRun(runId); if (!run) return;
  const list = campaignRuns(run);
  const i = list.indexOf(run);
  if (i !== list.length - 1 || list.length < 2) return;
  const prev = run.campFrom ? getRun(run.campFrom.id) || list[i - 1] : list[i - 1];
  const progress = (run.locs || []).length + Object.keys(run.done || {}).length + Object.keys(run.choices || {}).length;
  const st = storyOf(run)?.name, wn = worldShort(run.world);
  const name = st && st !== wn ? `${wn} · ${st}` : wn;
  if (progress && !confirm(`Remove “${name}” from this campaign? You already added ${plural(progress, "place or choice", "places or choices")} to it; those are deleted too. Your item checklist is not affected.`)) return;
  P.runs = P.runs.filter((r) => r !== run);
  if (prev && run.campFrom && run.campFrom.id === prev.id) prev.finished = run.campFrom.wasFinished;
  P.activeRun = prev ? prev.id : null;
  save();
  location.hash = prev ? `#/run/${prev.id}` : "#/runs";
  render();
  toast(`${name} removed. Pick the right world with “Next: where did you go?”`);
}

// ---------------------------------------------------------------- actions
function createRun(world, storyline, loc, campaign) {
  const story = DB.world.get(world).storylines.find((s) => s.id === storyline);
  const wn = worldShort(world);
  const run = { id: uid(), name: story.name === wn ? wn : `${wn} · ${story.name}`, world, storyline, created: Date.now(), locs: [], choices: {}, done: {} };
  P.campaigns = P.campaigns || {};
  if (campaign) run.campaign = campaign;
  else { run.campaign = uid(); P.campaigns[run.campaign] = { name: `Run ${Object.keys(P.campaigns).length + 1} · ${run.name}`, created: run.created }; }
  if (loc && !story.zones.includes(loc)) run.locs.push(loc);
  P.runs.push(run);
  P.activeRun = run.id;
  save();
  closeModal();
  location.hash = `#/run/${run.id}${loc ? "/" + loc : ""}`;
}


document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]") || e.target.id === "modal") { closeModal(); render(); return; }
  if (!e.target.closest(".search-wrap")) hideSearch();
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const { act, id } = el.dataset;
  const run = id && getRun(id);
  switch (act) {
    case "go": location.hash = el.dataset.href; break;
    case "sv-go-now": svGoNow(); break;
    case "inner-jump": { const t = document.getElementById("inner-" + el.dataset.id); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); break; }
    case "lightbox": e.preventDefault(); e.stopPropagation(); openLightbox(el.dataset.gal, +el.dataset.i || 0); break;
    case "item": hideSearch(); itemModal(id); break;
    case "sr-item": hideSearch(); itemModal(id); break;
    case "place": hideSearch(); placeModal(id); break;
    case "own":
      e.stopPropagation();
      setOwned(id, !owned(id));
      render();
      if (owned(id) && consumesOf(DB.item.get(id)).some(owned)) { consumeModal(id); break; }
      if (!$("#modal").hidden) itemModal($("#modalBody [data-act=own-modal]")?.dataset.id || id);
      break;
    case "own-modal":
      setOwned(id, !owned(id)); render(); itemModal(id);
      if (owned(id) && consumesOf(DB.item.get(id)).some(owned)) { consumeModal(id); break; }
      toast(owned(id) ? `${DB.item.get(id).name} obtained ✓${bundledOf(id).length ? " (+ " + bundledOf(id).map((x) => x.name).join(", ") + ")" : ""}` : "Unmarked");
      break;
    case "consume-untick":
      for (const g of consumesOf(DB.item.get(id))) setOwned(g, false);
      render(); closeModal(); toast("Unticked what was used up"); break;
    case "consume-keep": closeModal(); break;
    case "camp-next": campNextModal(id); break;
    case "camp-go": campaignGo(id, el.dataset.world, el.dataset.story); break;
    case "camp-remove": e.preventDefault(); e.stopPropagation(); campaignRemove(id); break;
    case "camp-unfinish": run.finished = false; save(); render(); break;
    case "camp-finish": run.finished = true; run.campaign = run.campaign || uid(); save(); render(); runSummary(run); break;
    case "run-summary": e.stopPropagation(); runSummary(run); break;
    case "remind": { e.stopPropagation(); run.remind = run.remind || {}; const iid = el.dataset.item;
      if (run.remind[iid]) delete run.remind[iid]; else run.remind[iid] = el.dataset.loc; save(); render(); toast(run.remind[iid] ? "Added to Come back for" : "Reminder removed"); break; }
    case "absent": e.stopPropagation(); toggleAbsent(run, el.dataset.item, el.dataset.loc); render(); break;
    case "want": if (P.wanted[id]) delete P.wanted[id]; else P.wanted[id] = true; save(); itemModal(id); toast(P.wanted[id] ? "Added to your hunt list" : "Removed from your hunt list"); if (location.hash.startsWith("#/hunt")) { render(); itemModal(id); } break;
    case "unwant": delete P.wanted[id]; if (P.huntFocus === id) P.huntFocus = null; save(); render(); break;
    case "clear-wants": P.wanted = {}; save(); render(); break;
    case "hunt-mode": ui.hunt = id; render(); break;
    case "hunt-focus": P.huntFocus = P.huntFocus === id ? null : id; if (P.huntFocus) P.wanted[id] = true; P.huntRolls = { ...(P.huntRolls || {}), n: 0 }; save(); render(); break;
    case "hunt-rolls-reset": P.huntRolls = { ...(P.huntRolls || {}), n: 0 }; save(); render(); break;
    case "import-progress": importProgress(); break;
    case "reset": resetModal(id); break;
    case "theme": theme.preset = id; theme.colors = {}; saveTheme(); applyTheme(); render(); break;
    case "theme-color-reset": delete theme.colors[id]; saveTheme(); applyTheme(); render(); break;
    case "theme-image": pickBackground(); break;
    case "theme-image-remove": theme.image = null; saveTheme(); applyTheme(); render(); break;
    case "theme-reset": if (confirm("Go back to the default theme, colours and no background picture?")) { theme = themeDefault(); saveTheme(); applyTheme(); render(); } break;
    case "reset-go": doReset(id); break;
    case "export-progress": exportProgress(); toast("Saved a copy of your progress"); break;
    case "open-save-folder": if (window.runCompass && window.runCompass.openSaveFolder) window.runCompass.openSaveFolder(); break;
    case "new-run": createRun(el.dataset.world, el.dataset.story, el.dataset.loc || null); break;
    case "del-campaign": {
      e.stopPropagation();
      const rs = P.runs.filter((r) => r.campaign === run.campaign);
      if (confirm(`Delete “${campaignName(run)}” with all its worlds (${rs.map((r) => worldShort(r.world)).join(", ")})? Your item checklist is not affected.`)) {
        P.runs = P.runs.filter((r) => r.campaign !== run.campaign);
        if (P.campaigns) delete P.campaigns[run.campaign];
        if (rs.some((r) => r.id === P.activeRun)) P.activeRun = null;
        save(); render();
      }
      break;
    }
    case "add-loc": addLocModal(id); break;
    case "pick-loc": {
      const l = el.dataset.loc;
      run.locs = run.locs.includes(l) ? run.locs.filter((x) => x !== l) : [...run.locs, l];
      save(); render();
      el.classList.toggle("on", run.locs.includes(l)); // keep the window (and its search) open
      break;
    }
    case "add-this-loc": {
      const l = el.dataset.loc;
      if (!run.locs.includes(l)) run.locs.push(l);
      save(); closeModal();
      location.hash = `#/run/${run.id}/${l}`; render();
      toast(`${DB.loc.get(l).name} added to your run`);
      break;
    }
    case "remove-loc":
      run.locs = run.locs.filter((x) => x !== el.dataset.loc);
      save(); location.hash = `#/run/${run.id}`;
      break;
    case "toggle-done":
      e.stopPropagation();
      run.done = run.done || {};
      if (run.done[el.dataset.loc]) delete run.done[el.dataset.loc]; else run.done[el.dataset.loc] = true;
      save(); render();
      break;
    case "choose": confirmChoice(run, el.dataset.choice, el.dataset.opt); break;
    case "confirm-choice":
      run.choices[el.dataset.choice] = el.dataset.opt;
      if (run.auto) delete run.auto[el.dataset.choice];
      save(); closeModal(); render();
      toast("Choice saved. Locked items moved to “Locked this run”.");
      break;
    case "unchoose":
      if (confirm("Undo this choice in the tracker? (In-game it can't be undone. Only do this if you clicked the wrong one.)")) {
        delete run.choices[el.dataset.choice];
        if ((run.auto || {})[el.dataset.choice]) { delete run.auto[el.dataset.choice]; run.notAuto = { ...run.notAuto, [el.dataset.choice]: true }; } // don't fill it in again
        save(); render();
      }
      break;
    case "zoom":
      zoom = Math.min(2.5, Math.max(0.5, Math.round((zoom + 0.1 * Number(id)) * 10) / 10));
      try { localStorage.setItem(ZOOM_KEY, String(zoom)); } catch { /* ignore */ }
      applyZoom();
      break;
    case "ftype": ui.type = id; ui.sub = "all"; render(); break;
    case "fsub": ui.sub = id; render(); break;
    case "fshow": ui.show = id; render(); break;
    case "fdlc": P.settings.dlc[id] = P.settings.dlc[id] === false; save(); render(); break;
  }
});

document.addEventListener("input", (e) => {
  if (e.target.dataset.act === "story-find") {
    const q = norm(e.target.value.trim());
    const root = e.target.dataset.scope === "camp" ? $("#modalBody") : $("#view");
    const cards = [...root.querySelectorAll("[data-find]")];
    let hits = 0;
    for (const c of cards) { const ok = !q || c.dataset.find.includes(q); c.classList.toggle("find-miss", !ok); c.classList.toggle("find-hit", !!q && ok); if (ok) hits++; }
    const hint = e.target.parentElement.querySelector(".story-find-hint");
    hint.hidden = !q;
    const names = cards.filter((c) => c.classList.contains("find-hit")).map((c) => c.dataset.name);
    hint.textContent = !q ? "" : hits === 0 ? "No storyline matches that. Try another place or character." : hits === 1 ? `That's ${names[0]}.` : `${hits} storylines match. Add another place to narrow it down.`;
    return;
  }
  if (e.target.dataset.act === "loc-filter") {
    const q = norm(e.target.value.trim());
    let shown = 0;
    document.querySelectorAll("#modalBody .picker-group").forEach((g) => {
      let n = 0;
      g.querySelectorAll(".pick").forEach((b) => { const ok = !q || b.dataset.search.includes(q); b.hidden = !ok; if (ok) n++; });
      g.hidden = !n; shown += n;
    });
    $("#modalBody .picker-empty").hidden = shown > 0;
    return;
  }
  if (e.target.dataset.act === "search") {
    ui.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const s = $("[data-act=search]"); s.focus(); s.setSelectionRange(pos, pos);
  }
});
// colour pickers and sliders change the look live while you drag
document.addEventListener("input", (e) => {
  const { act, id } = e.target.dataset || {};
  if (act === "theme-color") { theme.colors[id] = e.target.value; applyTheme(); }
  else if (act === "theme-range") {
    theme[id] = +e.target.value; applyTheme();
    const out = document.querySelector(`[data-val="${id}"]`);
    if (out) out.textContent = id === "blur" ? theme[id] + "px" : Math.round(theme[id] * 100) + "%";
  } else return;
  clearTimeout(themeSaveTimer); themeSaveTimer = setTimeout(saveTheme, 300);
});
let themeSaveTimer = null;
document.addEventListener("change", (e) => {
  if (e.target.dataset.act === "theme-color") { saveTheme(); render(); return; }
  if (e.target.dataset.act === "freward") { ui.reward = e.target.value; render(); return; }
  if (e.target.dataset.act === "fworld") { ui.world = e.target.value; render(); return; }
  if (e.target.dataset.act === "set-dlc") { P.settings.dlc[e.target.dataset.id] = e.target.checked; save(); renderOverall(); toast(`${DLC_LABEL[e.target.dataset.id]} ${e.target.checked ? "shown" : "hidden"}`); return; }
  if (e.target.dataset.act === "rename") {
    const run = getRun(e.target.dataset.id);
    const v = e.target.value.trim();
    if (v) { P.campaigns = P.campaigns || {}; P.campaigns[run.campaign] = { ...campaignOf(run), name: v }; }
    save(); renderOverall();
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").hidden) { closeModal(); render(); } });
// the run's name: Enter saves it, Escape puts the old one back, and the box grows with the text
document.addEventListener("keydown", (e) => {
  if (e.target.dataset?.act !== "rename") return;
  if (e.key === "Enter") e.target.blur();
  if (e.key === "Escape") { e.target.value = campaignName(getRun(e.target.dataset.id)); e.target.blur(); }
});
document.addEventListener("input", (e) => { if (e.target.dataset?.act === "rename") e.target.size = Math.max(4, e.target.value.length + 1); });

// ---------------------------------------------------------------- boot
(async function init() {
  applyTheme(); // before anything shows, so there's no flash of the default colours
  try {
    const [data, cfg] = await Promise.all([
      fetch("/api/data").then((r) => r.json()),
      fetch("/api/config").then((r) => (r.ok ? r.json() : { serverSave: false })).catch(() => ({ serverSave: false })),
    ]);
    if (data.error) throw new Error(data.error);
    serverSave = !!cfg.serverSave;
    if (window.runCompass && window.runCompass.buildInfo) desktopInfo = await window.runCompass.buildInfo().catch(() => null);
    indexData(data.worlds);
    await loadProgress();
    chMigrate();
    syncBuiltIns();
    migrateRuns();
    // drop runs whose world file was removed
    P.runs = P.runs.filter((r) => DB.world.has(r.world));
    window.addEventListener("hashchange", render);
    render();
    $("#saveState").textContent = serverSave ? "Saves to progress.json" : "Saved in browser";
    svStart();
  } catch (err) {
    $("#view").innerHTML = `<div class="empty">Couldn't load the data: ${esc(err.message)}</div>`;
  }
})();

// Keyboard: clickable cards and rows (divs with data-act) can be reached with Tab and opened with Enter or Space.
const KEYABLE = "[data-act]:not(button):not(a):not(input):not(select):not(textarea):not(label):not(option):not(details):not([tabindex])";
const makeKeyable = (root) => root.querySelectorAll?.(KEYABLE).forEach((el) => { el.tabIndex = 0; el.setAttribute("role", "button"); });
new MutationObserver((muts) => { for (const m of muts) m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches(KEYABLE)) makeKeyable(n.parentNode); makeKeyable(n); } }); })
  .observe(document.body, { childList: true, subtree: true });
makeKeyable(document.body);
document.addEventListener("keydown", (e) => {
  if ((e.key !== "Enter" && e.key !== " ") || e.target.getAttribute("role") !== "button" || !e.target.matches("[data-act]")) return;
  if (e.target.matches("button, a, input, select, textarea")) return;
  e.preventDefault(); e.target.click();
});


// ---- runs page: drag a card to another spot. The other cards slide out of the way and the card snaps into place.
// The order is saved in progress.json as runOrder (campaign ids). A short click still opens the run.
(() => {
  let drag = null, justDragged = false, frame = 0, lastMove = null;
  const cardsIn = (box) => [...box.querySelectorAll(":scope > .run-card")];
  // slide a card from where it was on screen to its new spot (also from the middle of an earlier slide)
  const slideFrom = (c, r) => {
    const n = c.getBoundingClientRect(), dx = (r.left - n.left) / zoom, dy = (r.top - n.top) / zoom;
    if (c._slide) c._slide.cancel();
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    c._slide = c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 180, easing: "ease-out" });
  };
  const follow = (e) => { // keep the dragged card under the pointer, wherever it now sits in the layout
    const c = drag.card; c.style.transform = "";
    const r = c.getBoundingClientRect();
    c.style.transform = `translate(${(e.clientX - drag.dx - r.left) / zoom}px, ${(e.clientY - drag.dy - r.top) / zoom}px)`;
  };
  const step = () => {
    frame = 0;
    const e = lastMove; if (!drag || !e) return;
    // near the top or bottom of the window the page scrolls along, so you can drag to a card out of sight
    const edge = 70, v = e.clientY < edge ? -(edge - e.clientY) : e.clientY > innerHeight - edge ? e.clientY - (innerHeight - edge) : 0;
    if (v) { window.scrollBy(0, v / 3); frame = requestAnimationFrame(step); }
    // the spot under the pointer, from where the cards sit in the layout (not where they are mid-slide), so a
    // card that is still sliding out of the way never swaps straight back
    const b = drag.box.getBoundingClientRect(), px = (e.clientX - b.left) / zoom, py = (e.clientY - b.top) / zoom;
    const list = cardsIn(drag.box), from = list.indexOf(drag.card);
    const over = list.find((c) => c !== drag.card && px > c.offsetLeft && px < c.offsetLeft + c.offsetWidth && py > c.offsetTop && py < c.offsetTop + c.offsetHeight);
    if (over) {
      const to = list.indexOf(over), before = new Map(list.filter((c) => c !== drag.card).map((c) => [c, c.getBoundingClientRect()]));
      if (to > from) over.after(drag.card); else over.before(drag.card);
      for (const [c, r] of before) slideFrom(c, r);
    }
    follow(e);
  };
  document.addEventListener("pointerdown", (e) => {
    const card = e.button === 0 && e.target.closest(".run-cards > .run-card");
    if (!card || drag || e.target.closest("button, a, summary, details, input")) return;
    if (card._snap) card._snap.cancel();
    e.preventDefault(); // no text selection, and the page doesn't jump to show the whole card
    const r = card.getBoundingClientRect();
    drag = { card, box: card.parentElement, id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, on: false };
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.on = true; drag.card.classList.add("dragging"); document.body.classList.add("drag-runs");
      try { drag.card.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    }
    e.preventDefault();
    lastMove = e;
    if (!frame) frame = requestAnimationFrame(step); // at most one update per screen refresh
  });
  const drop = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (frame) { cancelAnimationFrame(frame); step(); } // the last move still counts
    const { card, box, on } = drag; drag = null; lastMove = null;
    if (!on) return;
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    document.body.classList.remove("drag-runs");
    // snap into its spot: from where you let go to where it belongs
    const t = card.style.transform; card.style.transform = "";
    card._snap = card.animate([{ transform: t || "none" }, { transform: "none" }], { duration: 180, easing: "ease-out" });
    card._snap.onfinish = card._snap.oncancel = () => card.classList.remove("dragging");
    const keys = cardsIn(box).map((c) => c.dataset.key);
    P.runOrder = [...keys, ...(P.runOrder || []).filter((k) => !keys.includes(k))];
    save();
  };
  document.addEventListener("pointerup", drop);
  document.addEventListener("pointercancel", drop);
  // the click that ends a drag doesn't open the run
  document.addEventListener("click", (e) => { if (justDragged && e.target.closest(".run-card")) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();

// ---- runs and characters: every card on both pages gets the same height, the height the fullest card needs
// (on either page), so the two pages look the same and nothing has to scroll inside a card.
function syncCardHeight() {
  const view = document.body.dataset.view;
  if (view !== "runs" && view !== "characters") return;
  const root = document.documentElement;
  root.style.setProperty("--card-h", "0px");
  const shown = [...document.querySelectorAll(".run-cards > .ch-card, .ch-grid > .ch-card")];
  // the cards of the other page, drawn out of sight just to measure them
  let other = "";
  try {
    if (view === "runs" && typeof chCard === "function") other = chKeys().filter((k) => k !== "m" || chHasProgress(chData("m") || {})).map(chCard).join("");
    else if (view === "characters") other = runCards().cards;
  } catch { other = ""; }
  const probe = document.createElement("div");
  probe.className = view === "runs" ? "ch-grid card-probe" : "run-cards card-probe";
  probe.innerHTML = other;
  document.body.append(probe);
  const h = Math.max(0, ...[...shown, ...probe.querySelectorAll(".ch-card")].map((c) => c.offsetHeight));
  probe.remove();
  root.style.setProperty("--card-h", h + "px");
}
