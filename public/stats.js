"use strict";
/* Stats: how far you are per world and per kind of item, and how your collection grows.
   The game save doesn't say when you got something, so from the first start with this version Run Compass notes the day
   each new item shows up (P.ownedAt, per character). What you had before counts as the starting point. */

/** Called on every save: notes the day new items showed up, and forgets items you unticked. */
function stTrack() {
  const at = P.ownedAt || (P.ownedAt = {}), today = stDay(new Date());
  if (!at._since) { // first time: what you have now is the starting point
    at._since = today;
    for (const id in P.owned) if (P.owned[id]) at[id] = 0;
    return;
  }
  for (const id in P.owned) if (P.owned[id] && !(id in at)) at[id] = today;
  for (const id in at) if (id !== "_since" && !P.owned[id]) delete at[id];
}
const stDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; // your own day, not UTC
const stDate = (day) => new Date(day + "T12:00:00");
function stWhen(day) {
  const n = Math.round((stDate(stDay(new Date())) - stDate(day)) / 864e5);
  return n === 0 ? "today" : n === 1 ? "yesterday" : n < 7 ? `${n} days ago` : stDate(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(n > 300 ? { year: "numeric" } : {}) });
}
const stPct = (n, all) => (all ? Math.floor((100 * n) / all) : 0) + "%";

/** One row: name, bar, n / all, and how many to go. Clicking it shows what's missing in the checklist. */
function stRow(label, list, go) {
  const n = list.filter((it) => owned(it.id)).length, left = list.length - n;
  return `<button class="st-row" data-act="st-go" ${Object.entries(go).map(([k, v]) => `data-${k}="${esc(v)}"`).join(" ")} title="${left ? "See what's missing" : "All found"}">
    <span class="st-name">${label}</span>${bar(n, list.length)}<span class="st-n">${n} / ${list.length}</span><span class="st-left ${left ? "" : "done"}">${left ? `${left} to go` : "✓ all"}</span></button>`;
}

/** The line: how many items you had on each day since Run Compass started counting. */
function stGrowth(vis) {
  const at = P.ownedAt || {}, ids = new Set(vis.map((it) => it.id));
  const days = new Map();
  let start = 0;
  for (const [id, d] of Object.entries(at)) if (id !== "_since" && ids.has(id)) { if (d === 0) start++; else days.set(d, (days.get(d) || 0) + 1); }
  const since = at._since || stDay(new Date());
  const pts = [[since, start, 0]];
  let n = start;
  for (const d of [...days.keys()].sort()) { n += days.get(d); if (d === since) { pts[0][1] = n; pts[0][2] += days.get(d); } else pts.push([d, n, days.get(d)]); }
  const latest = Object.entries(at).filter(([id, d]) => id !== "_since" && d && ids.has(id)).sort((a, b) => (a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0)).slice(0, 10);
  const intro = `<p class="muted">Run Compass started keeping track on ${stDate(since).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, when you had ${plural(start, "item")}.</p>`;
  const chart = pts.length < 2 ? `<p class="dim st-wait">The line starts as soon as you find something new on another day.</p>` : stChart(pts);
  const list = latest.length ? `<h3 class="st-sub">Latest finds</h3><div class="st-latest">${latest.map(([id, d]) => `<div><a class="xt-chip link" data-act="item" data-id="${esc(id)}">${esc(DB.item.get(id).name)}</a><span class="dim">${stWhen(d)}</span></div>`).join("")}</div>` : "";
  return intro + chart + list;
}
/** A simple line in one color, with a few grid lines and a tooltip for each day. */
function stChart(pts) {
  const W = 640, H = 190, L = 44, R = 12, T = 12, B = 26;
  const t0 = stDate(pts[0][0]).getTime(), t1 = Math.max(stDate(pts[pts.length - 1][0]).getTime(), t0 + 864e5);
  const lo = pts[0][1], hi = Math.max(pts[pts.length - 1][1], lo + 1), step = Math.max(1, Math.ceil((hi - lo) / 3));
  const x = (d) => L + ((stDate(d).getTime() - t0) / (t1 - t0)) * (W - L - R), y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const grid = [0, 1, 2, 3].map((i) => lo + i * step).filter((v) => v <= hi).map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
  const line = pts.map(([d, v], i) => `${i ? "L" : "M"}${x(d).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const dates = [pts[0], pts[pts.length - 1]].map(([d], i) => `<text x="${x(d)}" y="${H - 6}" text-anchor="${i ? "end" : "start"}">${stDate(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</text>`).join("");
  const spots = pts.map(([d, v, add]) => `<g class="st-pt" data-tip="${esc(`${stDate(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${v} items${add ? ` (+${add})` : ""}`)}"><line class="st-x" x1="${x(d)}" x2="${x(d)}" y1="${T}" y2="${H - B}"/><circle cx="${x(d)}" cy="${y(v)}" r="4.5"/><rect x="${x(d) - 14}" y="${T}" width="28" height="${H - T - B}"/></g>`).join("");
  return `<div class="st-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Items you had, by day, from ${pts[0][1]} to ${pts[pts.length - 1][1]}">
    <g class="st-grid">${grid}</g><g class="st-axis">${dates}</g><path class="st-line" d="${line}"/>${spots}</svg><div class="st-tip" hidden></div></div>`;
}

function stView() {
  const vis = visibleItems(), n = vis.filter((it) => owned(it.id)).length;
  const bosses = BS.bosses.filter((b) => b.done && bsShown(b)), beaten = bosses.filter(bsDone).length;
  const ach = XT.achievements.filter(xtAchieved).length;
  const week = stDay(new Date(Date.now() - 6 * 864e5)), newThisWeek = Object.entries(P.ownedAt || {}).filter(([id, d]) => id !== "_since" && d && d >= week).length;
  const tile = (big, small, sub) => `<div class="st-tile"><b>${big}</b><span>${small}</span>${sub ? `<em>${sub}</em>` : ""}</div>`;
  const worldIds = new Set(DB.worlds.map((w) => w.world.id));
  const worlds = DB.worlds.map((w) => [w.world.name, vis.filter((it) => it.world === w.world.id), { world: w.world.id }]).filter(([, l]) => l.length);
  const elsewhere = vis.filter((it) => !worldIds.has(it.world));
  const kinds = TYPES.map((t) => [t, vis.filter((it) => it.type === t.id)]).filter(([, l]) => l.length);
  const kindRows = kinds.map(([t, list]) => stRow(`${t.icon} ${t.label}`, list, { type: t.id })
    + (SUBS[t.id] ? SUBS[t.id].map(([v, label]) => [label, list.filter((it) => subOf(it) === v), v]).filter(([, l]) => l.length).map(([label, l, v]) => stRow(`<span class="st-in">${esc(label)}</span>`, l, { type: t.id, sub: v })).join("") : "")).join("");
  return `${xtHead("stats", "Stats", `How far ${P.char === "m" ? "you are" : esc(chInfo(P.char).name) + " is"}, and how the collection grows.`)}
    <div class="st-tiles">
      ${tile(stPct(n, vis.length), "of all items", `${n} of ${vis.length}`)}
      ${tile(`${beaten}<small> / ${bosses.length}</small>`, "bosses beaten", "")}
      ${tile(`${ach}<small> / ${XT.achievements.length}</small>`, "achievements", "for all characters")}
      ${tile(String(newThisWeek), "new this week", "")}
    </div>
    <div class="st-cols">
      <section class="panel st-box"><h2>By world</h2>${worlds.map(([name, list, go]) => stRow(esc(name), list, go)).join("")}${elsewhere.length ? stRow("Ward 13 & anywhere", elsewhere, { world: "elsewhere" }) : ""}</section>
      <section class="panel st-box"><h2>By kind</h2>${kindRows}</section>
    </div>
    <section class="panel st-box"><h2>Your collection over time</h2>${stGrowth(vis)}</section>`;
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act=st-go]");
  if (!el) return;
  const d = el.dataset;
  Object.assign(ui, { q: "", type: d.type || "all", sub: d.sub || "all", world: d.world && d.world !== "elsewhere" ? d.world : "all", show: "missing", reward: "all" });
  location.hash = "#/checklist";
});
// the tooltip on the line
document.addEventListener("mouseover", (e) => {
  const pt = e.target.closest && e.target.closest(".st-pt"), box = pt && pt.closest(".st-chart");
  document.querySelectorAll(".st-pt.on").forEach((x) => x !== pt && x.classList.remove("on"));
  const tip = document.querySelector(".st-tip");
  if (!pt || !box) { if (tip) tip.hidden = true; return; }
  pt.classList.add("on");
  const c = pt.querySelector("circle").getBoundingClientRect(), b = box.getBoundingClientRect();
  tip.textContent = pt.dataset.tip;
  tip.hidden = false;
  tip.style.left = Math.min(Math.max(c.left - b.left + c.width / 2, 60), b.width - 60) + "px";
  tip.style.top = c.top - b.top - 8 + "px";
});
