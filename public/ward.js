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
    // bought or found in Ward 13, or made there by someone (McCabe, Wallace's engrams, ...) from something you bring
    const src = it.sources.find((s) => (DB.loc.get(s.loc)?.kind === "ward13" && !WD_SKIP.has(s.loc)) || /McCabe|Ward 13/.test(s.craft || ""));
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
/** Just the "ready to make" list, for the Full screen page when you're back in town. */
function wdReadyHtml(title = "You can make these now") {
  const r = wdReadyList();
  return r.length ? `<div class="section-title">${title}</div><div class="item-list">${r.map((x) => wdRow(x, true)).join("")}</div>` : "";
}

const wdSlug = (n) => n.toLowerCase().replace(/[^a-z]/g, "");
const WD_NAMES = () => [...WD_NPCS.map(([n, , blurb]) => [n, blurb]), ["Other", "Unlocks and the rest."]];

/** Ward 13 as a page like a world in your run: people on the left, the one you picked in the middle, what you can do now on the right. */
function wdView(pick) {
  const all = wdAll().filter((x) => dlcOn(x.it));
  const ready = wdReadyList();
  const run = P.activeRun && getRun(P.activeRun);
  const people = WD_NAMES().map(([n, blurb]) => ({ n, blurb, list: all.filter((x) => x.npc === n) })).filter((p) => p.list.length);
  const miss = (p) => p.list.filter((x) => !owned(x.it.id));
  const sel = people.find((p) => wdSlug(p.n) === pick) || people.find((p) => p.list.some(wdReady)) || people[0];
  const row = (p) => {
    const n = miss(p).length, r = p.list.filter(wdReady).length;
    return `<div class="route-item ${p === sel ? "sel" : ""} ${n ? "" : "done"}" data-act="go" data-href="#/ward13/${wdSlug(p.n)}">
      <span class="dot"></span><span class="name">${esc(p.n)}<small>${esc(p.blurb.replace(/\.$/, ""))}</small></span>
      ${r ? `<span class="puz" title="You can make something here now">★</span>` : ""}<span class="need-count ${n ? "" : "zero"}">${n || "–"}</span></div>`;
  };
  const rest = miss(sel).filter((x) => !wdReady(x)).sort((a, b) => a.it.name.localeCompare(b.it.name));
  const now = sel.list.filter(wdReady), have = sel.list.filter((x) => owned(x.it.id)).sort((a, b) => a.it.name.localeCompare(b.it.name));
  const total = people.reduce((a, p) => a + miss(p).length, 0);
  return `
    <div class="run-head">
      ${run ? `<a href="#/run/${run.id}" class="muted">← Back to your run</a>` : `<a href="#/runs" class="muted">← Runs</a>`}
      <h1 class="wd-title">Ward 13</h1><span class="pill">The hub</span>
    </div>
    ${run ? campaignBar(run, true) + svNow(run) : ""}
    <div class="run-grid">
      <aside class="panel sticky">
        <div class="section-title" style="margin-top:0">People</div><div class="route-group">${people.map(row).join("")}</div>
        <p class="dim" style="font-size:12px;margin:10px 4px 0">Numbers = items you still need from them. ★ = you can make something now.</p>
      </aside>
      <section class="panel">
        <div class="loc-head"><div style="flex:1">
          <div class="row"><span class="pill kind">Ward 13</span></div>
          <h2 style="margin-top:8px">${esc(sel.n)}</h2><p>${esc(sel.blurb)}</p></div></div>
        ${now.length ? `<div class="section-title">You can make these now</div><div class="item-list">${now.map((x) => wdRow(x, true)).join("")}</div>` : ""}
        <div class="section-title">Still to get (${rest.length + now.length})</div>
        <div class="item-list">${rest.length ? rest.map((x) => wdRow(x)).join("") : `<div class="empty">${now.length ? "Only what's above." : `✓ You have everything from ${esc(sel.n)}.`}</div>`}</div>
        ${have.length ? `<details class="wd-have"><summary>You have ${plural(have.length, "item")} from ${esc(sel.n)}</summary><div class="item-list">${have.map((x) => wdRow(x)).join("")}</div></details>` : ""}
      </section>
      <aside class="panel sticky next-col">
        <div class="row"><h2 style="margin:0">Next steps</h2></div>
        ${ready.length ? `<div class="next-group-title here-title">Make now (${ready.length})</div>${ready.map((x) => miniItem(x.it, `${esc(wdUnique(x.src).join(" + "))} → ${esc(x.npc)}`)).join("")}`
          : `<div class="dim" style="font-size:12.5px;margin-top:8px">${P.bag ? "Nothing to make from what's in your bag right now." : "Read your game save to see what you can make from what's in your bag."}</div>`}
        <div class="next-group-title">Still to get here</div>
        <div class="dim" style="font-size:12.5px">${plural(total, "item")} from ${plural(people.filter((p) => miss(p).length).length, "person", "people")} in Ward 13.</div>
      </aside>
    </div>`;
}
