"use strict";
const flShown = new Set();
function flNow() {
  const live = svSeen && P.char === chKey(svSeen.link.slot) ? svNowRun() : null, last = P.lastRun && P.lastRun.key === P.char ? P.lastRun : null;
  const run = live || (last && getRun(last.run)) || (P.activeRun && getRun(P.activeRun)) || null;
  if (!run) return { run: null, loc: "", town: false };
  const roll = live && svSeen.world[svMode()], at = roll && svHere(roll, svMode());
  const was = !at && last && last.run === run.id && last.place ? svPlace(run.world, last.place) : null;
  return { run, loc: svAtLoc(run) || (was && was.storylines.includes(run.storyline) ? was.id : ""), town: (at ? at.place : last && last.place) === "Ward 13" };
}
const flKey = () => { const n = flNow(); return `follow/${n.run ? n.run.id : ""}/${n.loc}`; };
const flAgo = () => (svLast && svSeen && P.char === chKey(svSeen.link.slot) ? `game saved ${svAgo(svLast)}` : "");

function flView(overlay = false) {
  const { run, loc, town } = flNow();
  const bar = `<div class="fl-bar"><span class="sv-now-badge fl-badge ${svInWorld() ? "on" : ""}">${svInWorld() ? "Now in game" : svGame ? "Main menu" : "Last run"}</span>
    ${run ? `<b>${esc(worldShort(run.world))}</b>${storyOf(run).name !== worldShort(run.world) ? `<span>${esc(storyOf(run).name)}</span>` : ""}` : ""}<span class="dim" id="flAgo">${flAgo()}</span>
    <span class="spacer"></span><button class="btn small ghost" data-act="fl-full">${document.fullscreenElement ? "Exit full screen" : "Full screen"}</button><button class="btn small" data-act="fl-close">Close</button></div>`;
  if (!run && overlay) return `<div class="ov"><div class="ov-head"><span class="ov-dot"></span><b>Run Compass</b></div><p class="ov-note">Load a character in Remnant 2, and this follows you.</p></div>`;
  if (!run) return `<div class="fl">${bar}<div class="fl-empty"><h1>No run yet</h1><p>Load a character in Remnant 2, and this page follows you.</p></div></div>`;

  const ctx = runCtx(run), L = (id) => DB.loc.get(id), l = loc && L(loc);
  const dropAt = (it) => { const d = svDrop(run, it.id); return d && d.loc; };
  const its = visibleItems().filter((it) => it.world === run.world || dropAt(it)).filter((it) => !owned(it.id) && !builtInWeapon(it));
  const st = new Map(its.map((it) => [it.id, statusIn(it, ctx)]));
  const placeOf = (it) => {
    if (dropAt(it)) return dropAt(it);
    const at = (st.get(it.id).sources || []).map((x) => x.loc);
    return (loc && at.find((x) => svInside(x, loc))) || at.find((x) => svBeen(run, x)) || at[0];
  };
  const can = its.filter((it) => (st.get(it.id).st === "available" && toGet(run, it, st.get(it.id))) || dropAt(it)).map((it) => ({ it, loc: placeOf(it) })).filter((x) => x.loc);
  const wait = its.filter((it) => st.get(it.id).st === "blocked" && !dropAt(it) && toGet(run, it, st.get(it.id))).map((it) => ({ it, loc: placeOf(it), missing: st.get(it.id).missing }));
  const all = svSplit(run, can), waitHere = loc ? wait.filter((x) => svInside(x.loc, loc)) : [];
  if (loc && !svAtLoc(run)) for (const k of ["behind", "ahead"]) { all.here.push(...all[k].filter((x) => svInside(x.loc, loc))); all[k] = all[k].filter((x) => !svInside(x.loc, loc)); }

  const choices = loc ? openChoices(ctx).filter((c) => c.locs.some((x) => svInside(x, loc))).map((c) => ({ c, counts: choiceNeeds(c, ctx) })).filter((x) => x.counts.some((y) => y.need.length)) : [];
  const choice = ({ c, counts }) => {
    const top = Math.max(...counts.map((x) => x.need.length)), best = counts.filter((x) => x.need.length === top);
    return `<div class="fl-choice"><h3>⚠ ${esc(c.title)}</h3><p>${c.blurb ? esc(c.blurb) + " " : ""}<b>You can't undo this.</b></p>
      ${counts.map((x) => `<div class="fl-opt ${best.length === 1 && best[0] === x ? "best" : ""}"><b>${esc(x.o.label)}</b>${best.length === 1 && best[0] === x ? `<em>★ best for you</em>` : ""}<span>${x.need.length ? x.need.map((g) => esc(DB.item.get(g).name)).join(", ") : "nothing you still need"}</span></div>`).join("")}</div>`;
  };
  const card = ({ it, loc: at, missing }) => {
    const src = it.sources.find((x) => x.loc === at) || it.sources[0], drop = dropAt(it) === at;
    return `<div class="fl-item ${missing ? "wait" : ""}" data-act="item" data-id="${it.id}">${thumb(it)}<div><b>${esc(it.name)}</b>${at !== loc ? `<small>${esc(L(at).name)}</small>` : ""}
      <p>${missing ? `First get ${missing.map((m) => esc((DB.item.get(m) || { name: m }).name)).join(", ")}.` : drop ? "Lies somewhere in this area." : esc(src.how)}</p></div></div>`;
  };
  const puzzles = loc ? [...new Map([...DB.loc.values()].filter((x) => svInside(x.id, loc) && ctx.active.has(x.id)).flatMap((x) => puzzlesAt(x.id)).map((z) => [z.id, z])).values()].filter((z) => (z.rewards || []).some((x) => DB.item.has(x) && !owned(x))) : [];
  if (overlay) return flOverlay({ run, ctx, loc, l, town, all, waitHere, choices, puzzles, L });
  for (const z of puzzles) if (!flShown.has(z.id)) { flShown.add(z.id); openPuzzles.add(z.id); }
  const pic = l ? locImg(l) : "";
  const title = l ? l.name : town ? "Ward 13" : worldShort(run.world);
  const here = [...all.here, ...waitHere];

  const group = (list) => { const m = new Map(); for (const x of list) { if (!m.has(x.loc)) m.set(x.loc, []); m.get(x.loc).push(x.it); } return [...m]; };
  const keys = XT.quest.filter((q) => xtGot(run, q)), keyFor = (it) => keys.find((q) => q.gives.includes(it.id));
  const row = ([at, items]) => `<li><b>${esc(L(at).name)}</b><span>${items.map((it) => `${esc(it.name)}${keyFor(it) ? ` <em>🗝 you have ${esc(keyFor(it).name)}</em>` : ""}`).join(", ")}</span></li>`;
  const side = (t, list, cls, max = 7) => { const g = group(list); return g.length ? `<section class="${cls}"><h3>${t}</h3><ul>${g.slice(0, max).map(row).join("")}</ul>${g.length > max ? `<p class="dim">and ${plural(g.length - max, "more place")}</p>` : ""}</section>` : ""; };
  const carry = xtRun(run);
  return `<div class="fl">${bar}
    <header class="fl-hero">${pic ? `<img src="${esc(pic)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<div><span>${l ? esc(KIND_LABEL[l.kind] || "") : town ? "Back in town" : "Your run"}</span><h1>${esc(title)}</h1>
      <p>${!l ? "Go back into the world and this page follows you." : all.here.length ? `${plural(all.here.length, "item")} to get here` : waitHere.length ? "Nothing you can get yet" : "✓ You have everything here"}</p></div></header>
    <div class="fl-grid ${l ? "" : "wide"}"><main>
      ${svSpot && svSpot.left && svInWorld() ? `<div class="fl-left">↩ ${esc(svSpot.left)}</div>` : ""}
      ${choices.map(choice).join("")}
      ${here.length ? `<div class="fl-items">${here.map(card).join("")}</div>` : ""}
      ${!l && town ? wdReadyHtml() : ""}
      ${l ? xtHere(run, loc) : ""}
      ${puzzles.map((z) => puzzleCard(z)).join("")}
    </main><aside>
      ${side("Left behind", all.behind, "behind")}
      ${side("Further on", all.ahead, "")}
      ${carry.trim() ? `<section>${carry}</section>` : ""}
      ${all.any.length ? `<section><p class="dim">Plus ${plural(all.any.length, "item")} you can come across anywhere.</p></section>` : ""}
      ${all.town.length ? `<section><p class="dim">${plural(all.town.length, "item")} to get in Ward 13.</p></section>` : ""}
    </aside></div></div>`;
}
function flClose() {
  const { run, loc } = flNow();
  if (document.fullscreenElement) document.exitFullscreen();
  location.hash = run ? `#/run/${run.id}${loc ? "/" + loc : ""}` : "#/runs";
}
const flFull = (on) => (on ? document.documentElement.requestFullscreen() : document.fullscreenElement ? document.exitFullscreen() : Promise.resolve()).catch(() => {});
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=fl-]");
  if (!el) return;
  e.preventDefault();
  if (el.dataset.act === "fl-close") flClose();
  else if (el.dataset.act === "fl-overlay-menu") ovMenu();
  else if (el.dataset.act === "fl-ov-preset") return;
  else if (el.dataset.act === "fl-overlay") window.runCompass.overlayToggle().then(ovSet);
  else if (el.dataset.act === "fl-overlay-move") window.runCompass.overlayAdjust().then(ovSet);
  else if (el.dataset.act === "fl-go-full") { location.hash = "#/follow"; flFull(true); }
  else flFull(!document.fullscreenElement);
});
document.addEventListener("fullscreenchange", () => { const b = document.querySelector("[data-act=fl-full]"); if (b) b.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && /^#\/follow/.test(location.hash) && $("#modal").hidden && !svFading && !document.fullscreenElement) flClose(); });

const OV_PRESETS = {
  compact: { items: 3, boss: true, run: false, choices: true, puzzles: true, steps: false, behind: false, ahead: false, carry: false, moon: false, hunt: false, saved: false },
  normal: { items: 6, boss: true, run: true, choices: true, puzzles: true, steps: true, behind: true, ahead: false, carry: false, moon: true, hunt: true, saved: false },
  everything: { items: 99, boss: true, run: true, choices: true, puzzles: true, steps: true, behind: true, ahead: true, carry: true, moon: true, hunt: true, saved: true },
};
const OV_SHOW = [["run", "World and storyline"], ["choices", "Choices you can't undo"], ["boss", "Bosses and aberrations here"], ["puzzles", "Puzzles here"], ["steps", "Puzzle answers"], ["behind", "Left behind"], ["ahead", "Further on"], ["carry", "Keys and quest items you carry"], ["moon", "Blood Moon"], ["hunt", "Your hunt list"], ["saved", "When the game last saved"]];
const OV_ITEMS = [[0, "None"], [3, "3"], [6, "6"], [10, "10"], [99, "All"]];
function ovOpt() {
  return (P.settings.overlay = { opacity: 0.85, size: 1, shape: "square", ...OV_PRESETS.normal, ...(P.settings.overlay || {}) });
}
const ovPreset = (o) => Object.keys(OV_PRESETS).find((k) => Object.entries(OV_PRESETS[k]).every(([f, v]) => o[f] === v)) || "";

function flOverlay({ run, ctx, loc, l, town, all, waitHere, choices, puzzles, L }) {
  const o = ovOpt(), live = svInWorld(), story = storyOf(run).name, world = worldShort(run.world);
  const title = l ? l.name : town ? "Ward 13" : world;
  const atPlace = l ? visibleItems().filter((it) => !builtInWeapon(it) && it.sources.some((x) => svInside(x.loc, loc))).map((it) => statusIn(it, ctx).st).filter((st) => ["owned", "available", "blocked"].includes(st)) : [];
  const got = atPlace.filter((st) => st === "owned").length, total = atPlace.length;
  const keys = XT.quest.filter((q) => xtGot(run, q)), keyFor = (it) => keys.find((q) => q.gives.includes(it.id));
  const items = [...all.here.map((x) => ({ ...x, wait: false })), ...waitHere.map((x) => ({ ...x, wait: true }))]
    .sort((a, b) => a.wait - b.wait || !!keyFor(b.it) - !!keyFor(a.it));
  const best = ({ c, counts }) => { const top = Math.max(...counts.map((x) => x.need.length)), b = counts.filter((x) => x.need.length === top); return { c, b: b.length === 1 ? b[0] : null }; };
  const bosses = l && o.boss ? BS.bosses.filter((b) => svInside(b.loc, loc) && bsShown(b) && !bsDone(b)) : [];
  const abs = l && o.boss ? BS.aberrations.filter((a) => svInside(a.loc, loc) && DB.item.has(a.item) && !owned(a.item)) : [];
  const groups = (list) => { const m = new Map(); for (const x of list) m.set(x.loc, (m.get(x.loc) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
  const behind = groups(all.behind), ahead = groups(all.ahead), hunt = o.hunt && run.campaign ? huntLine(run.campaign) : "";
  const moon = o.moon && run.world === "yaesha" && (campaignOf(run).bloodMoon || {}).on;
  const status = !l ? (town ? "Back in town" : "Go back into the world") : items.length ? `${plural(all.here.length, "item")} to get here` : "Nothing left to get here";
  const placeList = (list) => list.slice(0, 3).map(([at, n]) => `<b>${esc(L(at).name)}</b> ${n}`).join(" · ") + (list.length > 3 ? ` · +${list.length - 3}` : "");

  if (o.shape === "round") {
    const n = o.items ? items.slice(0, o.items) : [], frac = total ? got / total : 0;
    return `<div class="ovr" data-place="${esc(title)}">
      ${total ? `<svg class="ovr-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="bg"/>${got ? `<circle cx="50" cy="50" r="46" class="fg" pathLength="100" stroke-dasharray="${(frac * 100).toFixed(1)} 100" transform="rotate(-90 50 50)"/>` : ""}</svg>` : ""}
      ${o.run ? `<span class="ovr-world">${esc(world)}${story !== world ? ` · ${esc(story)}` : ""}</span>` : ""}
      <b class="ovr-title">${esc(title)}</b>
      <span class="ovr-status"><i class="ov-dot ${live ? "on" : ""}"></i>${total ? `${got} of ${total} here` : esc(status)}</span>
      ${n.length ? `<div class="ovr-thumbs">${n.map((x) => `<span class="${x.wait ? "wait" : ""} ${keyFor(x.it) ? "key" : ""}">${thumb(x.it)}</span>`).join("")}${items.length > n.length ? `<em>+${items.length - n.length}</em>` : ""}</div>` : ""}
      ${o.choices ? choices.map(best).map(({ c, b }) => `<span class="ovr-warn">⚠ ${esc(b ? b.o.label : c.title)}</span>`).join("") : ""}
      ${bosses.map((b) => `<span class="ovr-line boss">☠ ${esc(b.name)}${b.spot ? ` · ${esc(b.spot.split(/[.,]/)[0].toLowerCase())}` : ""}</span>`).join("")}
      ${o.puzzles ? puzzles.map((z) => `<span class="ovr-line">🧩 ${esc(z.title)}</span>`).join("") : ""}
      ${!items.length && ahead.length ? `<span class="ovr-line">Next: ${esc(L(ahead[0][0]).name)} (${ahead[0][1]})</span>` : ""}
      ${o.behind && behind.length ? `<span class="ovr-line behind">↩ ${plural(all.behind.length, "item")} left behind</span>` : ""}
      ${moon ? `<span class="ovr-line moon">🌕 Blood Moon</span>` : ""}</div>`;
  }

  const row = ({ it, loc: at, wait, missing }) => {
    const src = it.sources.find((x) => x.loc === at) || it.sources[0], k = keyFor(it), chance = chanceOf(it, src);
    const tags = [k ? `<i class="ov-tag key">🗝 You have ${esc(k.name)}</i>` : "", chance ? `<i class="ov-tag">Not guaranteed</i>` : "", at !== loc && L(at) ? `<i class="ov-tag place">${esc(L(at).name)}</i>` : ""].join("");
    return `<li class="${wait ? "wait" : ""}">${thumb(it)}<div><b>${esc(it.name)}</b>${tags ? `<span class="ov-tags">${tags}</span>` : ""}<span class="ov-how">${wait && missing ? `First get ${missing.map((m) => esc((DB.item.get(m) || { name: m }).name)).join(", ")}` : esc(src.how)}</span></div></li>`;
  };
  const puzzle = (z) => `<section class="ov-sect"><h4>Puzzle · ${esc(z.title)}</h4>${o.steps ? `<ol class="ov-steps">${z.steps.map((x) => `<li>${lk(x)}</li>`).join("")}</ol>${(z.grids || []).length ? `<div class="peg-grids">${z.grids.map(pegGrid).join("")}</div>` : ""}` : ""}</section>`;
  const carry = o.carry ? xtRun(run).trim() : "";
  return `<div class="ov" data-place="${esc(title)}">
    <header class="ov-top">
      ${o.run ? `<div class="ov-meta"><span>${esc(world)}${story !== world ? ` · ${esc(story)}` : ""}</span></div>` : ""}
      <h3 class="ov-title"><i class="ov-dot ${live ? "on" : ""}"></i>${esc(title)}</h3>
      ${total ? `<div class="ov-prog"><span>${got === total ? "✓ Everything here" : `${got} of ${total} here`}</span><i><b style="width:${Math.round((got / total) * 100)}%"></b></i></div>` : `<div class="ov-prog"><span>${esc(status)}</span></div>`}
    </header>
    ${moon ? `<div class="ov-card moon">🌕 <b>Blood Moon is up.</b> Blood Moon items can drop now.</div>` : ""}
    ${o.choices ? choices.map(best).map(({ c, b }) => `<div class="ov-card warn"><h4>Choice · you can't undo it</h4><b>${esc(c.title)}</b><span>${b ? `Best for you: <em>${esc(b.o.label)}</em> · ${b.need.map((g) => esc(DB.item.get(g).name)).join(", ")}` : "Every option gives something you still need"}</span></div>`).join("") : ""}
    ${bosses.map((b) => `<div class="ov-card boss"><h4>Boss</h4><b>${esc(b.name)}</b><span>${b.spot ? `Weak spot: ${esc(b.spot)}` : ""}${b.weak ? ` · Weak to ${esc(b.weak)}` : ""}${b.resist ? ` · Resists ${esc(b.resist)}` : ""}${b.immune ? ` · Immune to ${esc(b.immune)}` : ""}</span></div>`).join("")}
    ${abs.length ? `<div class="ov-card boss"><h4>${abs.length === 1 ? "Aberration" : "Aberrations"}</h4>${abs.map((a) => `<span><b>${esc(a.name)}</b> drops ${esc(DB.item.get(a.item).name)}</span>`).join("")}</div>` : ""}
    ${items.length && o.items ? `<section class="ov-sect"><h4>Here</h4><ul class="ov-items">${items.slice(0, o.items).map(row).join("")}</ul>${items.length > o.items ? `<p class="ov-more">+${plural(items.length - o.items, "more item")}</p>` : ""}</section>` : ""}
    ${o.puzzles ? puzzles.map(puzzle).join("") : ""}
    ${!items.length && ahead.length ? `<section class="ov-sect"><h4>Next</h4><p class="ov-line"><b>${esc(L(ahead[0][0]).name)}</b> · ${plural(ahead[0][1], "item")}</p></section>` : ""}
    ${o.behind && (behind.length || (svSpot && svSpot.left && live)) ? `<section class="ov-sect"><h4 class="behind">Left behind</h4><p class="ov-line">${svSpot && svSpot.left && live ? esc(svSpot.left) : placeList(behind)}</p></section>` : ""}
    ${o.ahead && ahead.length && items.length ? `<section class="ov-sect"><h4>Further on</h4><p class="ov-line">${placeList(ahead)}</p></section>` : ""}
    ${carry ? `<section class="ov-sect"><h4>You carry</h4><div class="ov-carry">${carry}</div></section>` : ""}
    ${hunt ? `<section class="ov-sect"><h4>Hunt list</h4><p class="ov-line">${esc(hunt)}</p></section>` : ""}
    ${o.saved ? `<footer class="ov-foot"><i class="ov-dot ${live ? "on" : ""}"></i>${live ? "Live" : svGame ? "Main menu" : "Last run"}${flAgo() ? ` · ${esc(flAgo())}` : ""}</footer>` : ""}
  </div>`;
}

let ovOn = false, ovAdj = false, ovSent = "", ovFlash = "", ovTaken = [], ovKeys = {}, ovListen = "";
const OV_KEYS = [["toggle", "Show or close the overlay"], ["preset", "Compact, Normal or Everything"], ["shape", "Square or round"], ["bigger", "Text bigger"], ["smaller", "Text smaller"]];
const ovKeyName = (acc) => (acc ? acc.replace("CommandOrControl", "Ctrl").split("+").map((k) => ({ Up: "↑", Down: "↓", Left: "←", Right: "→" })[k] || k).join(" + ") : "None");
function ovKeyFrom(e) {
  const code = e.code, key = /^Key[A-Z]$/.test(code) ? code.slice(3) : /^Digit\d$/.test(code) ? code.slice(5) : /^F\d{1,2}$/.test(code) ? code : /^Numpad\d$/.test(code) ? "num" + code.slice(6) : { ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right", Insert: "Insert", Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown" }[code];
  if (!key) return "";
  const mods = [e.ctrlKey && "CommandOrControl", e.altKey && "Alt", e.shiftKey && "Shift"].filter(Boolean);
  if (!mods.length && !/^F\d/.test(key)) return "";
  return [...mods, key].join("+");
}
function ovKeysApply() {
  if (!(window.runCompass && window.runCompass.overlayKeys)) return;
  window.runCompass.overlayKeys(ovOpt().keys || {}).then(ovSet, () => {});
}
function ovKeyListen(what) {
  ovListen = what;
  if (what) window.runCompass.overlayKeysPause();
  else ovKeysApply();
  ovMenu(true);
}
window.addEventListener("keydown", (e) => {
  if (!ovListen) return;
  e.preventDefault(); e.stopPropagation();
  if (e.key === "Escape") { ovKeyListen(""); return; }
  if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
  const acc = ovKeyFrom(e);
  if (!acc) { const b = document.querySelector(`[data-act=fl-ov-key][data-id="${ovListen}"]`); if (b) b.textContent = "Use Ctrl, Shift or Alt with a key"; return; }
  const o = ovOpt(), keys = (o.keys = { ...(o.keys || {}) }), what = ovListen;
  for (const [k, v] of Object.entries({ ...ovKeys, ...keys })) if (k !== what && v === acc) keys[k] = "";
  keys[what] = acc;
  save();
  ovKeyListen("");
}, true);
function ovPush(force = false) {
  if (!ovOn) return;
  let html;
  try { html = flView(true); } catch (err) { console.warn(err); return; }
  const o = ovOpt(), data = { html, root: document.documentElement.style.cssText, size: o.size, alpha: o.opacity, round: o.shape === "round", flash: ovFlash };
  ovFlash = "";
  const key = JSON.stringify(data);
  if (!force && key === ovSent) return;
  ovSent = key;
  window.runCompass.overlayShow(data);
}
function ovMenuHtml() {
  const o = ovOpt(), pre = ovPreset(o);
  const sw = (k, t, sub = "", off = false) => `<label class="ios-row"><span>${t}${sub ? `<small>${sub}</small>` : ""}</span><input type="checkbox" class="ios-switch" data-ov="${k}" ${o[k] ? "checked" : ""} ${off ? "disabled" : ""}/></label>`;
  const seg = (list, act, on) => `<div class="ios-seg">${list.map(([v, t]) => `<button class="${on === v ? "on" : ""}" data-act="${act}" data-id="${v}">${t}</button>`).join("")}</div>`;
  const slider = (k, t, min, max, step) => `<div class="ios-row ios-slide"><span>${t}<b data-ov-val="${k}">${Math.round(o[k] * 100)}%</b></span><input type="range" class="ios-range" min="${min}" max="${max}" step="${step}" value="${o[k]}" data-ov="${k}" /></div>`;
  const corner = (c, t) => `<button data-act="fl-ov-corner" data-id="${c}" title="${t}" ${ovOn ? "" : "disabled"}><i class="c-${c}"></i></button>`;
  return `<div class="ios-top"><div><b>Overlay</b><small>${ovOn ? (ovAdj ? "Drag it, or drag its edges" : "On top of the game") : "Off"}</small></div>
      <input type="checkbox" class="ios-switch big" data-act="fl-overlay" ${ovOn ? "checked" : ""} title="${ovOn ? "Close the overlay" : "Show the overlay"}"/></div>
    <div class="ios-title">Place</div>
    <div class="ios-group">
      <div class="ios-row"><span>Corner</span><div class="ios-corners">${corner("top-left", "Top left")}${corner("top-right", "Top right")}${corner("bottom-left", "Bottom left")}${corner("bottom-right", "Bottom right")}</div></div>
      <button class="ios-row ios-btn" data-act="fl-overlay-move" ${ovOn ? "" : "disabled"}><span>${ovAdj ? "Done moving" : "Move or resize by hand"}</span><em>›</em></button>
    </div>
    <div class="ios-title">How much it shows</div>
    <div class="ios-group">
      <div class="ios-row ios-full">${seg(Object.keys(OV_PRESETS).map((k) => [k, k[0].toUpperCase() + k.slice(1)]), "fl-ov-preset", pre)}</div>
      <div class="ios-row ios-stack"><span>Items to get here</span>${seg(OV_ITEMS, "fl-ov-items", o.items)}</div>
      ${OV_SHOW.map(([k, t]) => sw(k, t, "", k === "steps" && !o.puzzles)).join("")}
    </div>
    <div class="ios-title">Look</div>
    <div class="ios-group"><div class="ios-row"><span>Shape</span>${seg([["square", "Square"], ["round", "Round"]], "fl-ov-shape", o.shape === "round" ? "round" : "square")}</div>${slider("opacity", "Background", 0.3, 1, 0.05)}${slider("size", "Text size", 0.7, 1.6, 0.05)}</div>
    <div class="ios-title">Hotkeys, also inside the game</div>
    <div class="ios-group">${OV_KEYS.map(([k, t]) => { const acc = ovKeys[k] || "", taken = acc && ovTaken.includes(k), on = ovListen === k; return `<div class="ios-row"><span>${t}${taken ? `<small class="ios-warn">Another program already uses this. Click it to pick another.</small>` : on ? `<small>Press the keys you want, or Esc to keep the old ones</small>` : ""}</span><button class="ios-key ${taken ? "taken" : ""} ${on ? "listening" : ""}" data-act="fl-ov-key" data-id="${k}" title="Click to change">${on ? "Press keys…" : esc(ovKeyName(acc))}</button></div>`; }).join("")}</div>
    <p class="ios-foot">Click a hotkey to change it.</p>
    <div class="ios-group ios-gap"><button class="ios-row ios-btn ios-danger" data-act="fl-ov-reset"><span>Reset to default</span></button></div>
    <p class="ios-foot">Your mouse goes straight through the overlay. Remnant 2 has to run in Borderless or Windowed mode.</p>`;
}
function ovMenu(open) {
  let m = $("#ovMenu");
  if (open === undefined) open = !m;
  if (!open) { if (m) m.remove(); return; }
  if (!m) { m = document.createElement("div"); m.id = "ovMenu"; m.className = "ov-menu"; document.body.appendChild(m); }
  const b = $("#ovBtn").getBoundingClientRect();
  m.style.top = `${Math.round(b.bottom + 6)}px`;
  m.style.right = `${Math.max(8, Math.round(window.innerWidth - b.right))}px`;
  m.innerHTML = ovMenuHtml();
}
function ovSet(st) {
  ovOn = !!(st && st.open);
  ovAdj = !!(st && st.adjust);
  ovTaken = (st && st.taken) || [];
  if (st && st.keys) ovKeys = st.keys;
  const b = $("#ovBtn");
  if (b) b.classList.toggle("on", ovOn);
  if ($("#ovMenu")) ovMenu(true);
  if (ovOn) ovPush(true);
}
document.addEventListener("input", (e) => {
  const el = e.target.closest("[data-ov]");
  if (el && el.matches("[data-act]")) return;
  if (!el) return;
  const o = ovOpt(), k = el.dataset.ov;
  if (el.type === "checkbox") o[k] = el.checked;
  else o[k] = +el.value;
  const v = document.querySelector(`[data-ov-val="${k}"]`);
  if (v) v.textContent = Math.round(o[k] * 100) + "%";
  ovChanged();
});
let ovSaveTimer = 0, ovPushFrame = 0;
function ovChanged() {
  ovSync();
  if (!ovPushFrame) ovPushFrame = setTimeout(() => { ovPushFrame = 0; ovPush(true); }, 0);
  clearTimeout(ovSaveTimer);
  ovSaveTimer = setTimeout(save, 400);
}
function ovSync() {
  const m = $("#ovMenu");
  if (!m) return;
  const o = ovOpt(), pre = ovPreset(o);
  m.querySelectorAll("[data-act=fl-ov-preset]").forEach((b) => b.classList.toggle("on", b.dataset.id === pre));
  m.querySelectorAll("[data-act=fl-ov-items]").forEach((b) => b.classList.toggle("on", +b.dataset.id === o.items));
  m.querySelectorAll("[data-act=fl-ov-shape]").forEach((b) => b.classList.toggle("on", b.dataset.id === (o.shape === "round" ? "round" : "square")));
  m.querySelectorAll("input[data-ov]").forEach((i) => {
    const k = i.dataset.ov;
    if (i.type === "checkbox") { i.checked = !!o[k]; if (k === "steps") i.disabled = !o.puzzles; }
    else if (+i.value !== o[k]) { i.value = o[k]; const v = m.querySelector(`[data-ov-val="${k}"]`); if (v) v.textContent = Math.round(o[k] * 100) + "%"; }
  });
}
document.addEventListener("click", (e) => {
  const m = $("#ovMenu");
  if (!m) return;
  const p = e.target.closest("[data-act=fl-ov-preset]");
  if (p) { Object.assign(ovOpt(), OV_PRESETS[p.dataset.id]); ovChanged(); return; }
  const it = e.target.closest("[data-act=fl-ov-items]");
  if (it) { e.stopPropagation(); ovOpt().items = +it.dataset.id; ovChanged(); return; }
  if (e.target.closest("[data-act=fl-ov-reset]")) {
    e.stopPropagation();
    if (!confirm("Put all overlay settings and hotkeys back to how they started?\n\nWhere the overlay is and its size stay as they are.")) return;
    P.settings.overlay = {};
    ovOpt();
    ovChanged();
    ovKeysApply();
    return;
  }
  const sh = e.target.closest("[data-act=fl-ov-shape]");
  if (sh) { e.stopPropagation(); ovOpt().shape = sh.dataset.id; ovChanged(); return; }
  const kb = e.target.closest("[data-act=fl-ov-key]");
  if (kb) { e.stopPropagation(); ovKeyListen(ovListen === kb.dataset.id ? "" : kb.dataset.id); return; }
  const c = e.target.closest("[data-act=fl-ov-corner]");
  if (c) { e.stopPropagation(); window.runCompass.overlayCorner(c.dataset.id).then(ovSet); return; }
  if (e.target.isConnected && !m.contains(e.target) && !e.target.closest("#ovBtn")) { if (ovListen) ovKeyListen(""); ovMenu(false); }
}, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#ovMenu")) ovMenu(false); });
if (window.runCompass && window.runCompass.overlayToggle) {
  const b = $("#ovBtn");
  if (b) b.hidden = false;
  window.runCompass.onOverlayState(ovSet);
  ovKeysApply();
  if (window.runCompass.onOverlayKey) window.runCompass.onOverlayKey((what) => {
    const o = ovOpt(), names = Object.keys(OV_PRESETS), now = names.indexOf(ovPreset(o));
    if (what === "preset") { const k = names[(now + 1) % names.length]; Object.assign(o, OV_PRESETS[k]); ovFlash = k[0].toUpperCase() + k.slice(1); }
    else if (what === "shape") { o.shape = o.shape === "round" ? "square" : "round"; ovFlash = o.shape === "round" ? "Round" : "Square"; }
    else if (what === "bigger" || what === "smaller") { o.size = Math.min(1.6, Math.max(0.7, Math.round((o.size + (what === "bigger" ? 0.1 : -0.1)) * 100) / 100)); ovFlash = `Text ${Math.round(o.size * 100)}%`; }
    ovChanged();
  });
  window.runCompass.overlayState().then(ovSet, () => {});
  setInterval(() => ovPush(), 15000);
}
