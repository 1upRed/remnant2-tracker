"use strict";
/* Traits: where your trait points go. Shows what you have (from the game save), what's free from your archetypes,
   a suggested spread for how you fight, and lets you plan one per loadout. Data: trait-data.js. */
const TR = window.TRAITS;
const TR_CORE = ["vigor", "endurance", "spirit", "expertise"];

// ---------------------------------------------------------------- what you have
/** Points you spent per trait, from the game save (free points not included). */
function trWorn() {
  const t = (loSaved() || {}).traits;
  if (!t) return null;
  const out = {};
  for (const [k, v] of Object.entries(t)) { if (k.startsWith("archetype_")) continue; const id = SAVE_MAP.items["trait_" + k]; if (id && TR.info[id]) out[id] = v; }
  return out;
}
/** Points earned so far. Without a save: the most you can have. */
const trEarned = () => { const w = loSaved(); return w && w.points ? Math.min(TR.max, w.points) : TR.max; };
const trKnown = () => !!(loSaved() && loSaved().points !== undefined);
/** The spread that counts: the loadout's own plan, or what you have in game. */
const trSpent = (l = loCurrent()) => (l && l.traits) || trWorn() || {};
const trArchOf = (id) => Object.keys(TR.arch).find((a) => TR.arch[a] === id) || "";
const trEquipped = (id, parts) => { const a = trArchOf(id); return !!a && LO_ARCH.some((k) => parts[k] === a); };
/** Free levels: the primary archetype's core points, and the trait of each archetype you wear (at its level). */
function trFree(parts) {
  const f = {};
  for (const [k, v] of Object.entries(TR.core[parts.a0] || {})) f[k] = (f[k] || 0) + v;
  for (const k of LO_ARCH) { const a = parts[k], id = TR.arch[a]; if (id) { const lv = loLevel(a); f[id] = Math.max(f[id] || 0, lv === undefined ? 10 : lv); } }
  return f;
}
/** Can you put points in it? Core: always. Archetype traits: once that archetype is level 10 (and it isn't worn: then it's free). */
function trCan(id, parts) {
  const it = DB.item.get(id);
  if (!it || !dlcOn(it)) return false;
  const a = trArchOf(id);
  if (a) return !trEquipped(id, parts) && (loLevel(a) === undefined ? owned(id) : loLevel(a) === 10);
  return TR_CORE.includes(id) || owned(id);
}
/** Level that counts, 0-10. */
const trLevel = (id, parts, spent) => Math.min(10, (trFree(parts)[id] || 0) + (trEquipped(id, parts) ? 0 : spent[id] || 0));
/** Points this spread costs (points in a worn archetype's trait come back, as in the game). */
const trCost = (spent, parts) => Object.entries(spent).reduce((n, [id, v]) => n + (trEquipped(id, parts) ? 0 : v), 0);
/** What it does at a level, in words. */
function trSays(id, lv) {
  const x = TR.info[id], v = Math.round(x.per * lv * 100) / 100;
  return x.t.replace("{v}", v);
}
/** For the loadout numbers: health, damage taken, mod power, skill cooldowns. */
function trAdd(sum, parts, spent = trSpent()) {
  for (const id in TR.info) { const b = TR.info[id].b; if (!b) continue; const lv = trLevel(id, parts, spent); if (lv) for (const k in b) sum[k] = (sum[k] || 0) + b[k] * lv; }
  return sum;
}

// ---------------------------------------------------------------- a suggested spread
/** Moments that count: Your fights, plus what the gear you wear needs. */
function trNeeds(parts, style) {
  const n = new Set(loNeeds(parts, style));
  for (const k of LO_WORN) for (const e of LO.items[parts[k]] || []) if (e.need) n.add(e.need);
  return n;
}
/** How useful each trait is for you, with the reason that weighs most. */
function trScores(parts, style) {
  const needs = trNeeds(parts, style), gear = Object.values(parts).filter(Boolean), out = {};
  for (const id in TR.info) {
    const x = TR.info[id], why = [];
    let s = (x.w || {})[style] || 0;
    if (s >= 5) why.push([s, `good for ${loStyleName(style).toLowerCase()}`]);
    for (const [k, v] of Object.entries(x.need || {})) if (needs.has(k)) { s += v; why.push([v, LO.needs[k].toLowerCase()]); }
    for (const g of gear) { const v = (TR.pairs[g] || {})[id]; if (v) { s += v; why.push([v, `goes with your ${DB.item.get(g).name}`]); } }
    why.sort((a, b) => b[0] - a[0]);
    out[id] = { s, why: why.slice(0, 2).map((w) => w[1]) };
  }
  return out;
}
/** Fill your points: the most useful traits first, each up to level 10. */
function trSuggest(parts, style = loSet().style, points = trEarned()) {
  const sc = trScores(parts, style), free = trFree(parts), out = {};
  const ids = Object.keys(TR.info).filter((id) => trCan(id, parts) && sc[id].s > 0).sort((a, b) => sc[b].s - sc[a].s || a.localeCompare(b));
  let left = points;
  for (const id of ids) {
    if (left <= 0) break;
    const add = Math.min(10 - Math.min(10, free[id] || 0), left);
    if (add > 0) { out[id] = add; left -= add; }
  }
  return out;
}

// ---------------------------------------------------------------- the page
function trRow(id, parts, spent, edit, left = 1) {
  const it = DB.item.get(id), free = Math.min(10, trFree(parts)[id] || 0), worn = trEquipped(id, parts), mine = worn ? 0 : spent[id] || 0;
  const lv = Math.min(10, free + mine), can = trCan(id, parts), a = trArchOf(id);
  const cells = Array.from({ length: 10 }, (_, i) => `<i class="${i < free ? "free" : i < lv ? "on" : ""}"></i>`).join("");
  const note = worn ? `free from your ${DB.item.get(a).name}` : free ? `${free} free from your ${DB.item.get(parts.a0).name}` : !can && a ? `${DB.item.get(a).name} needs level 10 first` : "";
  return `<div class="tr-row ${lv ? "" : "zero"} ${edit ? "" : "ro"}">
    <div class="tr-name" data-act="item" data-id="${id}">${thumb(it)}<div><b>${esc(it.name)}</b>
      <span>${lv ? esc(trSays(id, lv)) : `<span class="dim">at 10: ${esc(trSays(id, 10))}</span>`}</span>${note ? `<small>${esc(note)}</small>` : ""}</div></div>
    <b class="tr-lv">${lv}</b>
    <div class="tr-bar" title="${free ? `${free} free, ` : ""}${mine} from your points">${cells}</div>
    ${edit ? `<div class="tr-btns"><button class="btn tiny ghost" data-act="tr-sub" data-id="${id}" ${mine && !worn ? "" : "disabled"} title="One point less">−</button><button class="btn tiny ghost" data-act="tr-add" data-id="${id}" ${can && lv < 10 && left > 0 ? "" : "disabled"} title="${left > 0 ? "One point more" : "No points left"}">+</button></div>` : ""}
  </div>`;
}
/** Tomes of Knowledge still lying in the run you played last (each one is a trait point). */
function trTomes() {
  const run = P.activeRun && getRun(P.activeRun), cid = run && run.campaign;
  if (!cid) return 0;
  let n = 0;
  for (const r of P.runs) {
    if (r.campaign !== cid || !r.saved) continue;
    for (const p of Object.values(r.saved.pick || {})) if (p.tome === false) n++;
    for (const x of Object.values(r.saved.inside || {})) if (x.pick && x.pick.tome === false) n++;
  }
  return n;
}
function trView() {
  const cur = loCurrent(), parts = loParts(), spent = trSpent(cur), style = loSet().style;
  const earned = trEarned(), used = trCost(spent, parts), left = earned - used, known = trKnown(), w = loSaved();
  const ids = Object.keys(TR.info).filter((id) => DB.item.has(id) && dlcOn(DB.item.get(id)));
  // fixed groups, alphabetical, so nothing moves while you change points
  const name = (id) => DB.item.get(id).name, archIds = new Set(Object.values(TR.arch));
  const shown = (id) => trCan(id, parts) || trLevel(id, parts, spent) > 0;
  const groups = [["Core traits", ids.filter((id) => TR_CORE.includes(id))], ["Archetype traits", ids.filter((id) => archIds.has(id))], ["Traits you unlocked", ids.filter((id) => !TR_CORE.includes(id) && !archIds.has(id))]]
    .map(([t, l]) => [t, l.filter(shown).sort((a, b) => name(a).localeCompare(name(b)))]).filter(([, l]) => l.length);
  const locked = ids.filter((id) => !shown(id)).sort((a, b) => name(a).localeCompare(name(b)));
  const free = trFree(parts), freeList = Object.entries(free).filter(([, v]) => v).map(([id, v]) => `${esc(DB.item.get(id).name)} ${Math.min(10, v)}`);
  const tomes = trTomes();

  // the suggestion, as changes to this spread
  const sug = trSuggest(parts, style, earned), sc = trScores(parts, style);
  const plus = Object.keys(sug).filter((id) => (sug[id] || 0) > (trEquipped(id, parts) ? 0 : spent[id] || 0)).sort((a, b) => sc[b].s - sc[a].s);
  const minus = Object.keys(spent).filter((id) => !trEquipped(id, parts) && (spent[id] || 0) > (sug[id] || 0));
  const delta = (id) => (sug[id] || 0) - (trEquipped(id, parts) ? 0 : spent[id] || 0);
  const change = (id) => `<div class="tr-change ${delta(id) > 0 ? "up" : "down"}" data-act="item" data-id="${id}"><b>${delta(id) > 0 ? "+" : "−"}${Math.abs(delta(id))}</b><div><span>${esc(DB.item.get(id).name)} → ${trLevel(id, parts, sug)}</span>${delta(id) > 0 && sc[id].why.length ? `<small>${esc(sc[id].why.join(", "))}</small>` : ""}</div></div>`;

  return `${pageTabs("loadouts", "traits")}
    <div class="page-head"><div><h1>Traits</h1><p>Where to put your trait points, for how you fight.</p></div></div>
    <div class="lo-top"><span class="muted">I fight with</span>${loStyleBar()}</div>
    <div class="pb-goals"><button class="type-tab ${cur ? "" : "on"}" data-act="lo-sel" data-id="now">Wearing now</button>${loadouts().map((l) => `<button class="type-tab ${l === cur ? "on" : ""}" data-act="lo-sel" data-id="${l.id}">${esc(l.name)}</button>`).join("")}</div>
    <div class="lo-grid tr-grid">
      <aside class="panel lo-side tr-side">
        <header><h2>Your points</h2></header>
        <div class="lo-rate"><b>${used}</b><span>of ${earned} points used${known ? "" : " (the most you can have)"}</span></div>
        ${left > 0 ? `<p class="pb-good"><b>${plural(left, "point")} to spend.</b></p>` : left < 0 ? `<p class="tr-over"><b>${plural(-left, "point")} too many.</b> Take some out.</p>` : `<p class="dim">All points are in use.</p>`}
        ${known && earned < TR.max ? `<p class="dim">You can earn ${TR.max - earned} more: each boss and each Tome of Knowledge gives one.</p>` : ""}
        ${tomes ? `<p><a class="xt-chip link" href="#/run/${P.activeRun}">📖 ${plural(tomes, "Tome of Knowledge", "Tomes of Knowledge")}</a> still to find in your current run.</p>` : ""}
        ${freeList.length ? `<div class="section-title">Free from your archetypes</div><p class="dim">${freeList.join(", ")}. These don't cost points.</p>` : ""}
        <div class="section-title">Changing them</div>
        <p class="dim">${w ? (w.orb ? "✓ You have the Orb of Undoing, so you can move your points around at any time." : "To move points you've spent, you need the Orb of Undoing from Wallace in Ward 13. You keep it after buying.") : "Points you've spent can be moved with the Orb of Undoing from Wallace in Ward 13."}</p>
      </aside>
      <section class="panel">
        <div class="row tr-head">${cur ? `<input class="pb-name" value="${esc(cur.name)}" data-lo="name" maxlength="40" title="Name of this loadout" />` : `<h2>${w ? "Your traits now" : "Your traits"}</h2>`}<span class="spacer"></span>
          ${cur && cur.traits ? `<button class="btn tiny ghost" data-act="tr-reset" title="Use the traits you have in game again">Back to my traits</button>` : ""}</div>
        <p class="dim pb-note tr-note">${cur ? "This plan is saved with the loadout." : "A change is saved as a new loadout. Your game stays as it is."} <span class="tr-key"><i class="free"></i> free <i class="on"></i> your points</span></p>
        ${groups.map(([t, l]) => `<div class="section-title">${t}</div><div class="tr-list">${l.map((id) => trRow(id, parts, spent, true, left)).join("")}</div>`).join("")}
        ${locked.length ? xtFold("tr-locked", `Not unlocked yet (${locked.length})`, `<div class="tr-list">${locked.map((id) => trRow(id, parts, spent, false)).join("")}</div>`) : ""}
      </section>
      <section class="panel">
        <h2>Suggested for ${esc(loStyleName(style).toLowerCase())}</h2>
        <p class="dim">For how you fight, what you turned on under Your fights, and the gear in this loadout.</p>
        ${plus.length || minus.length ? `<div class="tr-changes">${plus.map(change).join("")}${minus.map(change).join("")}</div>
          <div class="row lo-do"><button class="btn small primary" data-act="tr-use">${cur ? "Use this plan" : "Make this a loadout"}</button></div>`
          : `<p class="pb-good">✓ Your traits already fit this.</p>`}
        <div class="section-title">Good to know</div>
        <ul class="pb-help"><li>Each trait goes up to level 10. Your primary archetype gives 5 free points to the four core traits, and every archetype you wear gives its own trait for free.</li>
          <li>Once an archetype is level 10, its trait can be bought by any build. Strong Back and Swiftness are popular that way.</li>
          <li>Health, damage taken, mod power and skill cooldowns from traits count in My loadout's numbers.</li></ul>
      </section>
    </div>`;
}

// ---------------------------------------------------------------- changing a plan
/** The loadout to change; looking at Wearing now makes a new one with your current gear and traits. */
function trPlan() {
  let l = loCurrent();
  if (!l) { loNew("Traits plan", { ...loParts() }); l = loCurrent(); }
  if (!l.traits) l.traits = { ...(trWorn() || {}) };
  return l;
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=tr-]");
  if (!el) return;
  const { act, id } = el.dataset, done = () => { save(); render(); };
  if (act === "tr-add") { if (trCost(trSpent(), loParts()) >= trEarned()) return; const l = trPlan(); l.traits[id] = Math.min(10, (l.traits[id] || 0) + 1); done(); }
  else if (act === "tr-sub") { const l = trPlan(); l.traits[id] = Math.max(0, (l.traits[id] || 0) - 1); if (!l.traits[id]) delete l.traits[id]; done(); }
  else if (act === "tr-use") { const parts = loParts(), sug = trSuggest(parts); const l = loCurrent(); if (l) l.traits = sug; else loNew(`Traits for ${loStyleName(loSet().style).toLowerCase()}`, { ...parts }), (loCurrent().traits = sug); done(); toast("Saved with the loadout"); }
  else if (act === "tr-reset") { const l = loCurrent(); if (l) delete l.traits; done(); }
});
