"use strict";
/* Ward 13: the hub, as a page of its own. Everything you can get there, by the person who gives it,
   plus what you can make right now with the materials in your bag (from the game save). */
const WD_SKIP = new Set(["cass", "aberration-event", "labyrinth"]); // not in Ward 13 itself
const WD_NPCS = [
  ["McCabe", /McCabe/, "Makes weapons from boss materials and sells mods."],
  ["Dwell", /Dwell/, "Corrupted weapons and mutators."],
  ["Brabus", /Brabus/, "Weapons."],
  ["Reggie", /Reggie/, "Rings and amulets."],
  ["Whispers", /Whispers/, "Armor."],
  ["Mudtooth", /Mudtooth/, "Stories, and the odd thing to buy."],
  ["Spark", /Spark/, "Rings and amulets from special items, after his mission."],
  ["Duane", /Duane|garden|Root Plant|Thaen Seed/, "The garden."],
  ["Dr. Norah", /Norah/, "Medic things."],
  ["Wallace", /Wallace/, "Archetype engrams."],
];
const WD_COMMON = /^(\d|scrap|lumenite|relic dust|.*alloy$|.*iron$)/i;

/** Who gives it: the crafter if there is one, else the first person named. */
function wdNpc(src) {
  const text = `${src.craft || ""} ${src.how}`;
  if (/McCabe/.test(src.craft || "") || /→\s*McCabe/.test(src.how)) return "McCabe";
  let best = null, at = Infinity;
  for (const [n, re] of WD_NPCS) { const m = text.match(re); if (m && m.index < at) { best = n; at = m.index; } }
  return best || "Other";
}
let wdHad = null;
function wdAll() {
  if (wdHad) return wdHad;
  const out = [];
  for (const it of DB.items) {
    if (builtInWeapon(it) || it.sources.every((s) => /unlocked from the start/.test(s.how))) continue;
    const src = it.sources.find((s) => (DB.loc.get(s.loc)?.kind === "ward13" && !WD_SKIP.has(s.loc)) || /McCabe/.test(s.craft || ""));
    if (!src || /^(Starting|Tutorial|Story unlock|Level the)|archetype trait/.test(src.how)) continue; // nothing to go and get
    out.push({ it, src, npc: wdNpc(src) });
  }
  return (wdHad = out);
}
let wdIdsHad = null;
const wdIds = () => wdIdsHad || (wdIdsHad = new Set(wdAll().map((x) => x.it.id)));
const wdUnique = (src) => (src.mats || []).map((m) => m.replace(/\s*\(.*?\)/g, "")).filter((m) => !WD_COMMON.test(m.trim()));
/** True when your bag has every special material it takes (and you have what it needs). */
function wdReady(x) {
  if (!P.bag || owned(x.it.id) || !dlcOn(x.it)) return false;
  const u = wdUnique(x.src), bag = new Set(P.bag);
  return u.length > 0 && u.every((m) => bag.has(svPlain(m))) && (x.src.needs || []).every(owned);
}
const wdReadyList = () => wdAll().filter(wdReady);

function wdRow({ it, src, npc }, ready) {
  const needs = (src.needs || []).filter((n) => !owned(n));
  return `<div class="item-row ${owned(it.id) ? "owned" : "available"}" data-act="item" data-id="${it.id}">${checkBox(it.id)}${thumb(it)}
    <div class="info"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="nm">${esc(it.name)}</span>
      <span class="dim" style="font-size:12px">${esc(subLabel(it) || TYPE[it.type].label.replace(/s$/, ""))}</span>${pillDlc(it)}</div>
      <div class="how">${ready ? `Bring ${wdUnique(src).map((m) => `<b>${esc(m)}</b>`).join(" + ")} to ${esc(npc)}. You have ${wdUnique(src).length > 1 ? "them" : "it"}.` : lk(src.how, it.id)}</div>
      ${needs.length ? `<div class="row" style="gap:4px;margin-top:3px;flex-wrap:wrap"><span class="dim" style="font-size:11.5px">Needs</span>${needs.map((n) => itemChip(n)).join("")}</div>` : ""}</div></div>`;
}
/** Just the "ready to make" list, for Follow me when you're back in town. */
function wdReadyHtml(title = "You can make these now") {
  const r = wdReadyList();
  return r.length ? `<div class="section-title">${title}</div><div class="item-list">${r.map((x) => wdRow(x, true)).join("")}</div>` : "";
}

function wdView() {
  const all = wdAll().filter((x) => dlcOn(x.it));
  const ready = wdReadyList();
  const back = P.activeRun && getRun(P.activeRun) ? `<a href="#/run/${P.activeRun}" class="dim">← Back to your run</a>` : `<a href="#/runs" class="dim">← Runs</a>`;
  const groups = [...WD_NPCS.map(([n, , blurb]) => [n, blurb]), ["Other", "Unlocks and the rest."]].map(([n, blurb]) => {
    const list = all.filter((x) => x.npc === n);
    if (!list.length) return "";
    const miss = list.filter((x) => !owned(x.it.id)), rest = miss.filter((x) => !wdReady(x)).sort((a, b) => a.it.name.localeCompare(b.it.name)), now = miss.length - rest.length;
    return `<div class="wd-npc panel"><div class="wd-head"><h2>${esc(n)}</h2><span class="dim">${esc(blurb)}</span><span class="spacer"></span>
        <span class="pill ${miss.length ? "" : "ok"}">${list.length - miss.length} / ${list.length}</span></div>
      ${now ? `<p class="dim">${plural(now, "item")} you can make now: see above.</p>` : ""}
      ${rest.length ? `<div class="item-list">${rest.map((x) => wdRow(x)).join("")}</div>` : now ? "" : `<p class="dim">✓ You have everything from ${esc(n)}.</p>`}</div>`;
  }).join("");
  return `<div class="page-head"><div>${back}<h1>Ward 13</h1><p>The hub. What you can still get here, whatever world you're in.</p></div></div>
    ${ready.length ? `<div class="panel wd-ready">${wdReadyHtml(`Ready to make (${ready.length})`)}<p class="dim">From the materials in your bag, last time the game saved.</p></div>` : ""}
    <div class="wd-grid">${groups}</div>`;
}
