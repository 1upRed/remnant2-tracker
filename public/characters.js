"use strict";
/* Characters: every Remnant 2 character has its own checklist, runs and hunt list, and the Characters tab to pick one.
   The character you're looking at lives at the top level of P (P.owned, P.runs, ...), so the rest of the site doesn't
   need to know about characters. The others wait in P.chars[key].data. Keys: "s0".."s4" = the character slots of the
   game, "m" = a list that isn't linked to a game character. */
const CH_COLORS = ["#e0a63c", "#5fa8d3", "#7fc97f", "#c18be8", "#ef7d6c", "#4fc3b5", "#e88bb5", "#b9b4a7"];
const CH_FIELDS = { owned: () => ({}), wanted: () => ({}), runs: () => [], campaigns: () => ({}), activeRun: () => null, prismGoals: () => [], prismGoal: () => null, loadouts: () => [], loSet: () => ({}), bossLoads: () => ({}), bag: () => null, ownedAt: () => ({}) };
const chSlot = (key) => (key === "m" ? -1 : +key.slice(1));
const chUi = { type: "weapon", only: true, compare: false, loading: false, problem: "" };

// progress from before there were characters: it belongs to the character it was filled from
function chMigrate() {
  if (!P.chars || typeof P.chars !== "object") P.chars = {};
  if (!P.char) P.char = P.settings.saveLink ? "s" + P.settings.saveLink.slot : "m";
  if (!P.chars[P.char]) P.chars[P.char] = {};
  delete P.chars[P.char].data; // the shown one lives at the top level
}
const chHasProgress = (d) => Object.values(d.owned || {}).some(Boolean) || (d.runs || []).length > 0 || Object.keys(d.wanted || {}).length > 0;
const chData = (key) => (key === P.char ? P : P.chars[key] && P.chars[key].data) || null;

/** Put another character at the top level. Doesn't save or redraw. */
function chSwap(key) {
  if (key === P.char) return;
  const out = {};
  for (const f of Object.keys(CH_FIELDS)) out[f] = P[f];
  out.link = P.settings.saveLink || null;
  if (P.char === "m" && !chHasProgress(out)) delete P.chars.m; // an empty list isn't worth keeping
  else P.chars[P.char] = { ...P.chars[P.char], data: out };
  const c = (P.chars[key] = P.chars[key] || {}), d = c.data || {};
  for (const [f, make] of Object.entries(CH_FIELDS)) P[f] = d[f] || make();
  if (d.link) P.settings.saveLink = d.link; else delete P.settings.saveLink;
  delete c.data;
  P.char = key;
}

// ---------------------------------------------------------------- who is who
const chFromGame = (key) => (SV.profile ? SV.profile.characters.find((c) => c.slot === chSlot(key)) : null);
const chIsGame = (key) => !!SV.profile && key === "s" + SV.profile.active;
function chInfo(key) {
  const g = chFromGame(key), m = P.chars[key] || {}, w = SV.worlds.get(chSlot(key));
  const i = g ? { archetypes: g.archetypes, hardcore: g.hardcore, traitRank: g.traitRank, time: w && w.timePlayed, saved: w && w.mtime } : m.info || { archetypes: [] };
  return { ...i, name: m.name || (key === "m" ? "My own list" : (i.archetypes.join(" / ") || `Character ${chSlot(key) + 1}`) + (i.hardcore ? " (Hardcore)" : "")), color: m.color || (key === "m" ? CH_COLORS[7] : CH_COLORS[chSlot(key) % 5]) };
}
function chEmblem(key, cls = "") {
  const i = chInfo(key);
  const pics = i.archetypes.map((a) => DB.item.get(SAVE_MAP.items["engram_" + a.toLowerCase()])).filter(Boolean);
  return `<span class="ch-emblem ${cls}" style="--ch:${i.color}">${pics.length ? pics.slice(0, 2).map((p) => thumb(p)).join("") : `<span class="ch-letter">${esc(i.name.slice(0, 1).toUpperCase())}</span>`}</span>`;
}
/** Item ids a character has: from Run Compass when it's in here, else straight from the game save. */
function chOwned(key) {
  const d = P.chars[key] ? chData(key) : null;
  if (d) return new Set(Object.keys(d.owned).filter((x) => d.owned[x]));
  if (!chFromGame(key)) return new Set();
  const ids = svOwned(chSlot(key));
  for (const it of DB.items) { const w = builtInWeapon(it); if (w && ids.has(w)) ids.add(it.id); }
  return ids;
}
function chKeys() {
  const keys = new Set(Object.keys(P.chars));
  if (SV.profile) for (const c of SV.profile.characters) keys.add("s" + c.slot);
  if (keys.has("m") && P.char !== "m" && !chHasProgress(chData("m") || {})) keys.delete("m");
  if (P.char === "m" && keys.size > 1 && !chHasProgress(P)) keys.delete("m");
  return [...keys].sort((a, b) => chSlot(a) - chSlot(b));
}
function chRemember() { // so the cards still make sense when the save can't be read
  for (const key of Object.keys(P.chars)) if (chFromGame(key)) { const { archetypes, hardcore, traitRank, time, saved } = chInfo(key); P.chars[key].info = { archetypes, hardcore, traitRank, time, saved }; }
}

// ---------------------------------------------------------------- switching
/** Show a character. The first time it gets filled in from the game save. keep: what's on "My own list" belongs to it. */
async function chUse(key, { keep, run, quiet } = {}) {
  if (!quiet && svLastSlot === null && SV.profile) svLastSlot = SV.profile.active; // you picked one yourself: don't pull you back
  if (key !== P.char) {
    const known = !!P.chars[key];
    if (!known && P.char === "m" && chHasProgress(P) && keep === undefined) { if (!quiet) chAsk(key); return false; }
    if (!known && P.char === "m" && keep !== false) { P.chars[key] = P.chars.m || {}; delete P.chars.m; P.char = key; } // it becomes this character's
    else chSwap(key);
    syncBuiltIns(); migrateRuns();
  }
  if (!P.settings.saveLink && chFromGame(key)) {
    if (window.runCompass && window.runCompass.backupProgress) await backupProgress("progress-before-save-import.json");
    svSetup(chSlot(key));
    const r = svFill();
    if (r.go) P.activeRun = r.go.id;
  }
  chRemember();
  save();
  closeModal();
  svPill();
  if (run && getRun(run)) location.hash = `#/run/${run}`;
  else if (/^#\/run\//.test(location.hash)) location.hash = "#/runs";
  render();
  if (!quiet) toast(`Now showing ${chInfo(key).name}`);
  if (!quiet) svLive(); // starts following right away: shows Now in game, and opens the run if you're playing this one
  return true;
}
function chAsk(key) {
  const i = chInfo(key);
  openModal(`<h2>Does what's here belong to ${esc(i.name)}?</h2>
    <p>Run Compass already has ${progressCounts(P)} that ${P.runs.length + Object.keys(P.owned).length === 1 ? "isn't" : "aren't"} linked to a character yet.</p>
    <div class="modal-actions"><button class="btn ghost" data-close>Cancel</button><span class="spacer"></span>
      <button class="btn" data-act="ch-use" data-id="${key}" data-keep="no">No, keep it separate</button>
      <button class="btn primary" data-act="ch-use" data-id="${key}" data-keep="yes">Yes, it's ${esc(i.name)}'s</button></div>`);
}
async function chRestart(key) {
  const i = chInfo(key);
  if (!confirm(`Start ${i.name} over from the game save?\n\nThis clears this character's ticks and runs in Run Compass, and fills them in again from the game. Other characters aren't touched. A copy of your progress is kept.`)) return;
  await backupProgress("progress-before-restart.json");
  chSwap(key);
  P.owned = {}; P.runs = []; P.campaigns = {}; P.activeRun = null;
  delete P.settings.saveLink;
  await chUse(key);
}
async function chRemove(key) {
  const i = chInfo(key);
  if (!confirm(`Remove ${i.name} from Run Compass?\n\nIts ticks and runs in Run Compass are deleted. Your game isn't touched. A copy of your progress is kept.`)) return;
  await backupProgress("progress-before-removing.json");
  delete P.chars[key];
  save(); render();
}
function chStyleModal(key) {
  const i = chInfo(key), m = P.chars[key] || {};
  openModal(`<div class="ch-style"><h2>Name and colour</h2>
    <label class="reset-typed">Name<input id="chName" value="${esc(m.name || "")}" placeholder="${esc(i.archetypes.join(" / ") || i.name)}" maxlength="30" autocomplete="off" /></label>
    <div class="ch-swatches">${CH_COLORS.map((c) => `<button class="ch-swatch ${c === i.color ? "on" : ""}" style="background:${c}" data-act="ch-color" data-id="${c}" aria-label="Colour ${c}"></button>`).join("")}</div>
    <div class="modal-actions"><span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn primary" data-act="ch-style-save" data-id="${key}">Save</button></div></div>`);
}

// ---------------------------------------------------------------- the tab
async function chLoad() {
  if (chUi.loading || SV.profile || !(window.runCompass && window.runCompass.readSave)) return;
  chUi.loading = true; chUi.problem = "";
  try {
    const files = await svFindFiles();
    if (files) await svLoad(files); else chUi.problem = "Run Compass couldn't find your game save by itself.";
  } catch (err) { console.error(err); chUi.problem = err.message; }
  chUi.loading = false;
  if (chUi.problem && !SV.profile) chUi.failed = true;
  if (SV.profile) { save(); svPill(); svLive(); }
  if (/^#\/characters/.test(location.hash)) render();
}

function chRunRows(key) {
  const d = P.chars[key] ? chData(key) : null;
  const rows = [];
  if (d && d.runs.length) {
    const groups = new Map();
    for (const r of d.runs) { const k = r.campaign || r.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    for (const [cid, rs] of groups) {
      rs.sort((a, b) => a.created - b.created);
      const c = (d.campaigns || {})[cid] || {}, now = rs.find((r) => r.id === d.activeRun) || [...rs].reverse().find((r) => !r.finished) || rs[rs.length - 1];
      rows.push({ last: svIsLast(rs, key), kind: c.kind, diff: c.difficulty, name: c.name, run: now.id, worlds: rs.map((r) => ({ n: worldShort(r.world), w: r.world, done: r.finished })), save: c.save });
    }
  } else {
    const w = SV.worlds.get(chSlot(key));
    for (const mode of ["campaign", "adventure"]) if (w && w[mode]) {
      const ws = w[mode].worlds.map((x) => svWorld(x, mode)).filter((x) => x.world && x.visited);
      if (ws.length) rows.push({ kind: mode, diff: w[mode].difficulty, worlds: ws.map((x) => ({ n: worldShort(x.world), w: x.world, done: x.finished })) });
    }
  }
  const w = SV.worlds.get(chSlot(key)), playing = chIsGame(key) && svInWorld() && w && w[w.active] ? `${chSlot(key)}:${w.active}:${w[w.active].rollId}` : "";
  if (!rows.length) return `<div class="dim ch-norun">No runs yet</div>`;
  return rows.map((r) => `<button class="ch-run" data-act="ch-use" data-id="${key}" data-run="${r.run || ""}">
      <span class="ch-kind ${r.kind || ""}">${r.kind === "adventure" ? "Adventure" : r.kind === "campaign" ? "Campaign" : esc(r.name || "Run")}</span>${r.diff ? `<span class="dim">${esc(r.diff)}</span>` : ""}${playing && r.save === playing ? `<span class="pill sv-nowpill">In game</span>` : r.last ? `<span class="pill sv-lastpill">Last run</span>` : ""}
      <span class="ch-worlds">${r.worlds.map((x) => `<span class="ch-world w-${x.w} ${x.done ? "done" : ""}">${x.done ? "✓ " : ""}${esc(x.n)}</span>`).join("")}</span></button>`).join("");
}

function chCard(key) {
  const i = chInfo(key), shown = key === P.char, mine = !!P.chars[key], g = chFromGame(key);
  const vis = visibleItems(), own = chOwned(key), n = vis.filter((x) => own.has(x.id)).length;
  const hours = i.time ? (i.time >= 3600 ? `${Math.round(i.time / 3600)} h played` : `${Math.max(1, Math.round(i.time / 60))} min played`) : "";
  const bits = [i.hardcore && P.chars[key] && P.chars[key].name ? "Hardcore" : "", i.traitRank ? `Trait rank ${i.traitRank}` : "", hours].filter(Boolean);
  return `<article class="ch-card ${shown ? "shown" : ""}" style="--ch:${i.color}">
    <header>${chEmblem(key, "lg")}<div class="ch-title"><h2>${esc(i.name)}</h2>
        <div class="dim">${P.chars[key] && P.chars[key].name && i.archetypes.length ? esc(i.archetypes.join(" / ")) + " · " : ""}${bits.join(" · ") || (key === "m" ? "Not linked to a game character" : "")}</div></div>
      ${chIsGame(key) ? `<span class="ch-ingame ${svInWorld() ? "on" : ""}">${svInWorld() ? "Playing now" : "Last played"}</span>` : ""}</header>
    <div class="ch-items"><b>${n}</b> <span class="dim">/ ${vis.length} items</span>${bar(n, vis.length)}</div>
    <div class="ch-runs">${chRunRows(key)}</div>
    <footer>${shown ? `<span class="ch-shown">✓ Shown in Run Compass</span>` : `<button class="btn ch-btn" data-act="ch-use" data-id="${key}">Show this character</button>`}
      <span class="spacer"></span>
      <details class="ch-more"><summary aria-label="More">⋯</summary><div class="ch-menu">
        <button class="btn small ghost" data-act="ch-style" data-id="${key}">Name and colour</button>
        ${mine && g ? `<button class="btn small ghost" data-act="ch-restart" data-id="${key}">Start over from game save</button>` : ""}
        ${mine && !shown ? `<button class="btn small ghost danger" data-act="ch-remove" data-id="${key}">Remove from Run Compass</button>` : ""}</div></details></footer>
  </article>`;
}

function chCompare(keys) {
  if (!chUi.compare) return "";
  const sets = keys.map(chOwned);
  let items = visibleItems().filter((i) => i.type === chUi.type && !builtInWeapon(i)).sort((a, b) => a.name.localeCompare(b.name));
  const all = items.length;
  if (chUi.only) items = items.filter((i) => { const k = sets.filter((s) => s.has(i.id)).length; return k > 0 && k < sets.length; });
  return `<div class="ch-cmp-bar"><div class="seg">${TYPES.map((t) => `<button class="${chUi.type === t.id ? "on" : ""}" data-act="ch-type" data-id="${t.id}">${t.label}</button>`).join("")}</div>
      <label class="sv-check"><input type="checkbox" data-ch="only" ${chUi.only ? "checked" : ""}/> Only where they differ</label></div>
    ${items.length ? `<div class="ch-cmp"><table><thead><tr><th>${items.length} of ${all}</th>${keys.map((k) => `<th style="--ch:${chInfo(k).color}">${chEmblem(k)}<span>${esc(chInfo(k).name)}</span></th>`).join("")}</tr></thead>
      <tbody>${items.map((i) => `<tr><td data-act="item" data-id="${i.id}">${thumb(i)}<span>${esc(i.name)}</span></td>${sets.map((s, n) => `<td class="${s.has(i.id) ? "has" : ""}" style="--ch:${chInfo(keys[n]).color}">${s.has(i.id) ? "✓" : "–"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : `<div class="empty">${chUi.only ? "No differences here." : "Nothing here."}</div>`}`;
}

function viewCharacters() {
  const canRead = !!(window.runCompass && window.runCompass.readSave);
  const fresh = !!P.settings.fresh && !SV.profile; // just reset: wait until you ask for it
  if (canRead && !SV.profile && !chUi.failed && !fresh) chLoad();
  const keys = chKeys();
  const real = keys.filter((k) => k !== "m" || chHasProgress(chData("m") || {}));
  return `<div class="page-head"><div><h1>Characters</h1><p>Each character has its own items, runs and hunt list. Pick the one Run Compass shows.</p></div><span class="spacer"></span>
      ${!canRead ? `<button class="btn" data-act="ch-files">Choose game save files…</button>` : SV.profile ? "" : `<button class="btn" data-act="ch-files">${chUi.loading ? "Reading…" : "Choose game save files…"}</button>`}</div>
    ${chUi.problem && !SV.profile ? `<div class="verify-note">${esc(chUi.problem)}</div>` : ""}
    ${svNow(null, true)}
    ${real.length ? `<div class="ch-grid">${real.map(chCard).join("")}</div>` : fresh && canRead ? `<div class="empty">No characters yet.<br><br><button class="btn primary" data-act="ch-read">Read my game save</button></div>` : chUi.loading || (canRead && !SV.profile && !chUi.failed) ? `<div class="empty">Reading your game save…</div>`
      : `<div class="empty">Choose your game save files to see your characters.</div>`}
    ${svCanLive() && SV.profile && keys.length > 1 ? `<label class="sv-check ch-follow"><input type="checkbox" data-ch="follow" ${P.settings.followGame === false ? "" : "checked"}/> Switch by itself when I play another character</label>` : ""}
    ${real.length > 1 ? `<div class="section-title">Compare items</div><button class="btn small ${chUi.compare ? "" : "ghost"}" data-act="ch-compare">${chUi.compare ? "Hide" : "Who has what?"}</button>${chCompare(real)}` : ""}`;
}

// the character shown, in the top bar
function chChip() {
  const el = $("#charChip");
  if (!el || !P.char) return;
  const one = P.char === "m";
  el.hidden = one && Object.keys(P.chars).length < 2;
  const i = chInfo(P.char);
  el.innerHTML = `${chEmblem(P.char)}<span class="ch-chip-name">${esc(i.name)}</span>`;
  el.style.setProperty("--ch", i.color);
  el.title = `Showing ${i.name}. Click to switch character.`;
  document.body.style.setProperty("--ch", one ? "transparent" : i.color);
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=ch-]");
  if (!el) return;
  const { act, id } = el.dataset;
  if (act === "ch-use") chUse(id, { run: el.dataset.run || null, keep: el.dataset.keep ? el.dataset.keep === "yes" : undefined });
  else if (act === "ch-read") { delete P.settings.fresh; render(); }
  else if (act === "ch-files") svOpen(true);
  else if (act === "ch-style") chStyleModal(id);
  else if (act === "ch-restart") chRestart(id);
  else if (act === "ch-remove") chRemove(id);
  else if (act === "ch-compare") { chUi.compare = !chUi.compare; render(); }
  else if (act === "ch-type") { chUi.type = id; render(); }
  else if (act === "ch-color") document.querySelectorAll(".ch-swatch").forEach((x) => x.classList.toggle("on", x === el));
  else if (act === "ch-style-save") {
    const on = document.querySelector(".ch-swatch.on"), name = $("#chName").value.trim();
    const known = !!P.chars[id];
    if (!known) P.chars[id] = { data: Object.fromEntries(Object.entries(CH_FIELDS).map(([f, make]) => [f, make()])) };
    const c = P.chars[id];
    if (name) c.name = name; else delete c.name;
    if (on) c.color = on.dataset.id;
    save(); closeModal(); render();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.ch === "follow") { P.settings.followGame = e.target.checked; save(); }
  if (e.target.dataset.ch === "only") { chUi.only = e.target.checked; render(); }
});
