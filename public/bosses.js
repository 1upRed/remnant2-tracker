"use strict";
/* Bosses and aberrations: the Bosses tab of the checklist, the line at a place, and which loadout you use where. */
const BS = window.BOSSES;
const BS_EL = { shock: "shock", fire: "fire", bleed: "bleed" };
const bsOf = (id) => BS.bosses.find((b) => b.id === id) || null;
const bsShown = (b) => dlcOn(DB.loc.get(b.loc));
const bsDone = (b) => !!b.done && ((P.reward || {})[P.char] || []).includes(b.done);
const bsTags = (b) => [b.weak && `<span class="xt-chip gold">weak to ${BS_EL[b.weak]}</span>`, b.resist && `<span class="xt-chip">resists ${BS_EL[b.resist]}</span>`, b.immune && `<span class="xt-chip">${BS_EL[b.immune]} does nothing</span>`, b.nostatus && `<span class="xt-chip">status effects do nothing</span>`].filter(Boolean).join("");
const bsLoads = () => (P.bossLoads = P.bossLoads || {});
const bsLoad = (id) => loadouts().find((l) => l.id === bsLoads()[id]) || null;
const bsButton = (b) => { const l = bsLoad(b.id); return `<button class="btn tiny ghost" data-act="bs-load" data-id="${b.id}" title="See what's best for this boss">${l ? `★ ${esc(l.name)}` : "Loadout"}</button>`; };
/** Things at a boss's place that you don't have yet. */
const bsDrops = (b) => visibleItems().filter((it) => !owned(it.id) && !builtInWeapon(it) && it.sources.some((s) => s.loc === b.loc));
const bsChoice = (b) => [...DB.choice.values()].some((c) => c.locs.includes(b.loc) && c.options.filter((o) => o.gives.length).length > 1);

// ---------------------------------------------------------------- how to fight them, from remnant2.wiki.gg (like the item explanations)
const BS_WIKI = { kelroth: "The Amalgam Duo" }; // where a boss is on the wiki, if it's not simply its name
const bsWikiHad = new Map(); // boss id -> Promise of { title, els, spot, fight }
const BS_RES = [["bleed", "bleed_res"], ["fire", "fire_res"], ["shock", "shock_res"], ["acid", "corrosive_res"]];
function bsWiki(b) {
  if (bsWikiHad.has(b.id)) return bsWikiHad.get(b.id);
  const job = (async () => {
    const page = await wkPage(BS_WIKI[b.id] || b.name);
    if (!page) return null;
    const cut = wkCut(page.text), boxes = cut.boxes.filter((x) => x.kind === "creature");
    const box = boxes.find((x) => svKey(x.p.name || "") === svKey(b.name)) || boxes[0];
    const els = box ? BS_RES.map(([n, k]) => [n, parseFloat(box.p[k])]).filter(([, v]) => v && !isNaN(v)) : [];
    const how = wkPart(cut, "strategy", "behavior", "tips"), notes = wkPart(cut, "notes", "notes & trivia");
    return { title: page.title, els, fight: how && wkHtml(how + (notes ? "\n\n=== Good to know ===\n" + notes : ""), "bs:" + b.id) };
  })();
  bsWikiHad.set(b.id, job);
  job.catch(() => bsWikiHad.delete(b.id)); // try again next time
  return job;
}
// the wiki's numbers: negative is extra damage, 100 is immune
const bsEls = (els) => els.map(([n, v]) => v < 0 ? `<span class="xt-chip gold">takes ${-v}% more ${n}</span>` : v >= 100 ? `<span class="xt-chip">immune to ${n}</span>` : `<span class="xt-chip">resists ${v}% ${n}</span>`).join("");
/** "How to fight", folded. At a place it's filled straight away (for the resistances too); in the Bosses tab when you open it. */
const bsReady = new Map(); // boss id -> { html, els } once the wiki answered, so a redraw doesn't flash "Getting the fight…" again
function bsFold(b, now = false) {
  const r = bsReady.get(b.id);
  if (now && !r) bsSoon(b.id);
  return xtFold("bsf-" + b.id, "How to fight", `<div class="wk bs-fight" data-bs-fight="${b.id}" ${r ? `data-done="1"` : ""}>${r ? r.html : `<p class="dim">Getting the fight from the wiki…</p>`}</div>`);
}
/** The weak and strong elements: the wiki's numbers when we have them, else what boss-data.js says. */
const bsElsNow = (b) => { const r = bsReady.get(b.id); return r && r.els.length ? bsEls(r.els) : bsTags(b); };
const bsWaiting = new Set();
function bsSoon(id) { // after the page is drawn
  if (!bsWaiting.size) setTimeout(() => { const ids = [...bsWaiting]; bsWaiting.clear(); ids.forEach(bsFill); });
  bsWaiting.add(id);
}
async function bsFill(id) {
  const b = bsOf(id), spots = () => [...document.querySelectorAll(`[data-bs-fight="${id}"]`)];
  if (!b || !spots().length) return;
  let w = null, html;
  try {
    w = await bsWiki(b);
    html = !w ? `<p class="dim">The wiki has no page for this boss.</p>`
      : (w.fight ? `<div class="wk-text">${w.fight}</div>` : `<p class="dim">The wiki has no fight guide for this boss yet.</p>`) + wkCredit(w.title);
  } catch (err) {
    rpNote("note", `the wiki didn't answer (${(err && err.message) || err})`);
    html = `<p class="dim">The wiki didn't answer. <a class="lk" data-act="bs-again" data-id="${esc(id)}">Try again</a></p>`;
  }
  if (w) bsReady.set(id, { html, els: w.els });
  for (const el of spots()) if (el.dataset.done !== "1") { el.innerHTML = html; if (w) el.dataset.done = "1"; }
  if (w && w.els.length) for (const el of document.querySelectorAll(`[data-bs-els="${id}"]`)) el.innerHTML = bsEls(w.els);
}
// opening "How to fight" in the Bosses tab gets it; "Try again" asks the wiki once more
document.addEventListener("toggle", (e) => { const k = e.target.dataset && e.target.dataset.xt; if (k && e.target.open && k.startsWith("bsf-")) bsFill(k.slice(4)); }, true);
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act=bs-again]");
  if (!el) return;
  e.preventDefault();
  document.querySelectorAll(`[data-bs-fight="${el.dataset.id}"]`).forEach((x) => { x.innerHTML = `<p class="dim">Getting the fight from the wiki…</p>`; });
  bsFill(el.dataset.id);
});

/** The line at a place in your run: who you meet there. */
function bsHere(run, locId) {
  const bosses = BS.bosses.filter((b) => b.loc === locId && bsShown(b)), abs = BS.aberrations.filter((a) => a.loc === locId && DB.item.has(a.item));
  return bosses.map((b) => { const drops = bsDrops(b); return `<div class="bs-line bs-here"><span class="bs-mark">☠</span><div><b>${esc(b.name)}</b>${bsDone(b) ? ` <span class="pill" title="This character killed it before">✓ beaten</span>` : ""}${b.spot ? ` <span class="muted">Weak spot: ${esc(b.spot.charAt(0).toLowerCase() + b.spot.slice(1))}</span>` : ""}
    <div class="xt-needs" data-bs-els="${b.id}">${bsElsNow(b)}</div>
    ${drops.length ? `<div class="xt-needs"><span class="muted">Still to get:</span> ${drops.map((it) => itemChip(it.id)).join("")}</div>` : ""}
    ${bsFold(b, true)}</div>${bsButton(b)}</div>`; }).join("")
    + abs.map((a) => `<div class="bs-line"><span class="bs-mark">✦</span><div><b>${esc(a.name)}</b> <span class="muted">aberration, drops</span> ${itemChip(a.item)}</div></div>`).join("");
}

function bsView() {
  const row = (b) => {
    const l = DB.loc.get(b.loc), drops = bsDrops(b);
    return `<div class="xt-row flat bs-row"><div class="xt-info"><div class="bs-head"><b>${esc(b.name)}</b>${bsDone(b) ? ` <span class="pill" title="This character killed it before">✓ beaten</span>` : ""} <span class="xt-chip link" data-act="xt-place" data-id="${l.id}">⌖ ${esc(l.name)}</span> ${pillDlc(l)}</div>
      <span>${b.spot ? `Weak spot: ${esc(b.spot.charAt(0).toLowerCase() + b.spot.slice(1))}` : "Weak spot not known yet."}</span>
      <div class="xt-needs" data-bs-els="${b.id}">${bsElsNow(b)}</div>
      ${bsFold(b)}
      ${drops.length ? `<div class="xt-needs">Still to get here: ${drops.map((it) => itemChip(it.id)).join("")}${bsChoice(b) ? ` <span class="xt-chip gold link" data-act="xt-place" data-id="${l.id}" title="What you do here decides what you get">⚠ depends on your choice</span>` : ""}</div>` : `<div class="xt-needs"></div>`}</div>${bsButton(b)}</div>`;
  };
  const ab = (a) => { const l = DB.loc.get(a.loc), it = DB.item.get(a.item); return `<div class="xt-row ${owned(a.item) ? "done" : ""}" data-act="item" data-id="${a.item}">${checkBox(a.item)}<div class="xt-info"><b>${esc(a.name)}</b><span>${esc(it.name)} · ${esc(l.name)}</span></div></div>`; };
  const blocks = DB.worlds.map((w) => {
    const bosses = BS.bosses.filter((b) => DB.loc.get(b.loc).world === w.world.id && bsShown(b));
    const abs = BS.aberrations.filter((a) => DB.item.has(a.item) && dlcOn(DB.item.get(a.item)) && DB.loc.get(a.loc).world === w.world.id).sort((a, b) => Number(owned(a.item)) - Number(owned(b.item)) || a.name.localeCompare(b.name));
    const pool = BS.pool[w.world.id] || [], got = abs.filter((a) => owned(a.item)).length;
    if (!bosses.length && !abs.length) return "";
    return `<div class="type-block"><div class="type-block-head"><h2>${esc(w.world.name)}</h2></div>
      <div class="xt-grid bs-grid">${bosses.map(row).join("")}</div>
      ${abs.length ? xtFold("ab-" + w.world.id, `Aberrations with their own mutator (${got} of ${abs.length})`, `<div class="xt-grid">${abs.map(ab).join("")}</div>${pool.length ? `<p class="dim pb-note">These can turn up anywhere in this world: ${pool.map(esc).join(", ")}.</p>` : ""}`) : ""}</div>`;
  }).join("");
  return xtHead("bosses", "Bosses", "Where to hit them, what they leave behind and which loadout you use.") + blocks;
}

// ---------------------------------------------------------------- in the Loadouts tab
const loBoss = () => bsOf(loSet().boss);
const bsUseless = () => { const b = loBoss(); return (b && BS.useless[b.immune || b.resist]) || []; };
/** Bosses you can run into in the run you're looking at. */
function bsInRun() {
  const run = P.activeRun && getRun(P.activeRun);
  if (!run) return [];
  const here = new Set(P.runs.filter((r) => (run.campaign ? r.campaign === run.campaign : r === run)).flatMap((r) => [...activeLocs(r)].filter((l) => !(r.done || {})[l])));
  return BS.bosses.filter((b) => here.has(b.loc) && bsShown(b));
}
function bsSelect() {
  const b = loBoss(), mine = bsInRun(), opt = (x) => `<option value="${x.id}" ${b === x ? "selected" : ""}>${bsLoads()[x.id] && bsLoad(x.id) ? "★ " : ""}${esc(x.name)}</option>`;
  const rest = DB.worlds.map((w) => [w.world.name, BS.bosses.filter((x) => bsShown(x) && !mine.includes(x) && DB.loc.get(x.loc).world === w.world.id)]).filter((x) => x[1].length);
  return `<select data-lo="boss" class="world-sel"><option value="">any fight</option>${mine.length ? `<optgroup label="In your run">${mine.map(opt).join("")}</optgroup>` : ""}${rest.map(([n, l]) => `<optgroup label="${esc(n)}">${l.map(opt).join("")}</optgroup>`).join("")}</select>`;
}
function bsCard() {
  const b = loBoss();
  if (!b) return "";
  const cur = loCurrent(), on = cur && bsLoads()[b.id] === cur.id, help = b.weak ? BS.helps[b.weak].filter((id) => DB.item.has(id)) : [];
  return `<div class="panel bs-card"><span class="bs-mark">☠</span><div><b>${esc(b.name)}</b> <span class="muted">${b.spot ? `Weak spot: ${esc(b.spot.charAt(0).toLowerCase() + b.spot.slice(1))}` : "Weak spot not known yet."}</span>
    ${bsTags(b) || help.length ? `<div class="xt-needs">${bsTags(b)}${help.length ? ` Worth a try with a ${BS_EL[b.weak]} weapon or mod: ${help.map((id) => itemChip(id)).join("")}` : ""}</div>` : ""}</div>
    ${cur ? `<button class="btn small ${on ? "" : "ghost"}" data-act="bs-set" data-id="${b.id}">${on ? "★ Your loadout for this boss" : "☆ Use this loadout here"}</button>` : ""}</div>`;
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=bs-]");
  if (!el) return;
  e.stopPropagation();
  const { act, id } = el.dataset;
  if (act === "bs-load") { const l = bsLoad(id); loSet().boss = id; if (l) loSet().sel = l.id; save(); closeModal(); location.hash = "#/loadouts"; render(); }
  else if (act === "bs-set") { const l = loCurrent(); if (bsLoads()[id] === l.id) delete bsLoads()[id]; else bsLoads()[id] = l.id; save(); render(); }
});
document.addEventListener("change", (e) => {
  if (!e.target.dataset || e.target.dataset.lo !== "boss") return;
  const set = loSet(); set.boss = e.target.value;
  const l = bsLoad(set.boss); if (l) set.sel = l.id;
  save(); render();
});
