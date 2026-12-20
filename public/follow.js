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

function flView(screen = false) {
  const { run, loc, town } = flNow();
  const bar = `<div class="fl-bar"><span class="sv-now-badge fl-badge ${svInWorld() ? "on" : ""}">${svInWorld() ? "Now in game" : svGame ? "Main menu" : "Last run"}</span>
    ${run ? `<b>${esc(worldShort(run.world))}</b>${storyOf(run).name !== worldShort(run.world) ? `<span>${esc(storyOf(run).name)}</span>` : ""}` : ""}<span class="dim" id="flAgo">${flAgo()}</span>
    ${screen ? "" : `<span class="spacer"></span><button class="btn small ghost" data-act="fl-full">${document.fullscreenElement ? "Exit full screen" : "Full screen"}</button><button class="btn small" data-act="fl-close">Close</button>`}</div>`;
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
  if (!screen) for (const z of puzzles) if (!flShown.has(z.id)) { flShown.add(z.id); openPuzzles.add(z.id); }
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
  else if (el.dataset.act === "fl-screen") window.runCompass.screenToggle();
  else if (el.dataset.act === "fl-go-full") { location.hash = "#/follow"; flFull(true); }
  else flFull(!document.fullscreenElement);
});
document.addEventListener("fullscreenchange", () => { const b = document.querySelector("[data-act=fl-full]"); if (b) b.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen"; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && /^#\/follow/.test(location.hash) && $("#modal").hidden && !svFading && !document.fullscreenElement) flClose(); });

let scOn = false, scSent = "";
function scPush(force = false) {
  if (!scOn) return;
  let html;
  try { html = flView(true); } catch (err) { console.warn(err); return; }
  const data = { html, root: document.documentElement.style.cssText, body: document.body.style.cssText, cls: document.body.classList.contains("has-bg-image") ? "has-bg-image" : "" };
  const key = JSON.stringify(data);
  if (!force && key === scSent) return;
  scSent = key;
  window.runCompass.screenShow(data);
}
function scSet(on) {
  scOn = !!on;
  const b = $("#screenBtn");
  if (b) { b.classList.toggle("on", scOn); b.title = scOn ? "Close the second-screen window" : "Open a window for your second screen that follows you in game"; }
  if (scOn) scPush(true);
}
if (window.runCompass && window.runCompass.screenToggle) {
  const b = $("#screenBtn");
  if (b) b.hidden = false;
  window.runCompass.onScreenState(scSet);
  window.runCompass.screenOpen().then(scSet, () => {});
  setInterval(() => scPush(), 15000);
}
