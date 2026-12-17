"use strict";
/* The Prism page: pick what you want to be good at, then it says what to feed, what to take and when you're done.
   The thinking is done in prism.js. */
const pbUi = { step: 0, who: null, edit: false, odds: {}, routes: {}, opened: null };
const PB_COLORS = { R: "#c7503f", B: "#5b95c9", Y: "#d9a94e" }, PB_WORDS = { R: "red", B: "blue", Y: "yellow" };
const PB_TILES = { rng: "Your shots hurt more", mel: "Your swings hurt more", mod: "Stronger mods, more often", skl: "Stronger skills, more often", sts: "Burning, bleeding and shocking", tank: "You can take more hits" };
const pbNum = (v, unit) => `${v > 0 ? "+" : ""}${v}${unit}`;
const pbName = (id) => (PR.row.get(id) || {}).name || xtPart(id);
/** What a bonus gives at +10: [["Ranged Damage", "+10%"], ...] */
function pbGives(id) {
  const x = PR.row.get(id), one = (p, v) => { const s = PR.row.get(p); return [s.name, pbNum(Math.abs(v) * Math.sign(s.top), s.unit)]; };
  return x.parts ? x.parts.map((p, i) => one(p, x.top[i])) : [one(id, x.top)];
}
const pbGivesText = (id) => pbGives(id).map(([n, v]) => `${v} ${esc(n)}`).join(" · ");
const pbDots = (id) => { const x = PR.row.get(id); return `<span class="pb-dots">${(x.parts || [id]).map((p) => `<i style="background:${PB_COLORS[PR.row.get(p).color]}"></i>`).join("")}</span>`; };
/** One slot of a prism, filled up as far as it's leveled. */
function pbHex(id, lv, max = 10, cls = "") {
  const c = id ? (PR.row.get(id).parts || [id]).map((p) => PB_COLORS[PR.row.get(p).color]) : ["#2a2f38"];
  const f = id ? Math.min(100, (100 * lv) / max) : 0;
  return `<span class="pb-hex ${cls} ${id ? "" : "empty"}" style="--a:${c[0]};--b:${c[1] || c[0]};--f:${f}%"><b>${id ? lv : ""}</b></span>`;
}

// ---------------------------------------------------------------- goals: what you're making
const pbGoals = () => (P.prismGoals = P.prismGoals || []);
const pbGoal = () => pbGoals().find((g) => g.id === P.prismGoal) || null;
const pbStyleOf = (g) => g.style || (LO_STYLES.find(([, l]) => l === g.name) || ["own"])[0];
/** Go for what fits a way of fighting. Your own changes stay. */
function pbChoose(style) {
  let g = pbGoals().find((x) => pbStyleOf(x) === style);
  if (!g) { g = { id: uid(), name: loStyleName(style), style, segs: [], leg: "" }; pbGoals().push(g); }
  g.style = style;
  if (style !== "own" && !g.edited) pbSuggest(g);
  P.prismGoal = g.id;
  pbUi.edit = false;
}
function pbSuggest(g) { const x = loBestPrism(loParts(), pbStyleOf(g)); g.segs = x.segs; g.leg = x.leg; g.edited = false; }

// ---------------------------------------------------------------- the prism you're working on
function pbPrisms() {
  return (((P.prisms || {})[P.char] || {}).list || []).map((p) => ({ ...p, name: (XT.prisms.find((x) => x.id === p.id) || {}).name || xtWords(p.id) }));
}
/** The prism from your save, or a new one, plus what you clicked since the last save. */
function pbPrism() {
  const list = pbPrisms(), want = (P.prismUse || {})[P.char];
  const p = want === "new" ? null : list.find((x) => x.id === want) || loPrism();
  const parts = p ? p.parts.filter(([id]) => PR.row.has(id)) : [];
  const out = { id: p ? p.id : "new", name: p ? p.name : "A new prism", S: Object.fromEntries(parts), fed: p ? Object.fromEntries(p.fed || []) : {}, seed: p ? p.seed : undefined, all: p ? p.parts : [], leg: p ? (p.parts.find(([id]) => PR.isLeg(id)) || [])[0] || "" : "", hist: [], mine: {}, skip: false };
  out.key = JSON.stringify([parts, out.fed, out.seed]);
  const h = (P.prismHand || {})[`${P.char}:${out.id}`];
  if (h && h.key === out.key) Object.assign(out, { S: h.S, fed: { ...out.fed, ...h.fed }, seed: h.seed, hist: h.hist, mine: h.fed, skip: !!h.skip });
  return out;
}
/** What you clicked yourself. It's dropped as soon as the game saves something newer. */
function pbHand() {
  const p = pbPrism(), all = (P.prismHand = P.prismHand || {}), k = `${P.char}:${p.id}`;
  if (!all[k] || all[k].key !== p.key) all[k] = { key: p.key, S: p.S, fed: {}, seed: p.seed, hist: [] };
  return all[k];
}
function pbTook(id) {
  const p = pbPrism(), h = pbHand();
  h.hist.push([h.S, h.seed, pbGoal().segs, pbGoal().edited, pbGoal().id, id]);
  if (h.seed !== undefined) h.seed = PR.roll(h.S, p.fed, h.seed >>> 0).seed;
  h.S = PR.take(h.S, id);
}
/** Back to how it was after n level ups. The plan goes back too. */
function pbBack(n) {
  const h = pbHand();
  while (h.hist.length > n) {
    const [S, seed, segs, edited, goal] = h.hist.pop(), g = goal ? pbGoals().find((x) => x.id === goal) : pbGoal();
    h.S = S; h.seed = seed;
    if (g && segs) { g.segs = segs; g.edited = edited; }
  }
}
const pbKey = (g, p) => JSON.stringify([g.segs, g.leg, p.S, p.fed, p.seed]);
/** The goal can't be reached anymore: the best that's still possible with what's on the prism. */
function pbRescue(g, S) {
  const mine = (id) => g.segs.includes(id) || g.segs.some((x) => (PR.row.get(x).parts || []).includes(id));
  const wild = Object.keys(S).filter((id) => !mine(id)), style = pbStyleOf(g) === "own" ? loSet().style : pbStyleOf(g);
  let best = null;
  for (let bits = 0; bits < 1 << g.segs.length; bits++) {
    const segs = [];
    for (const id of [...Object.keys(S).filter((x) => PR.row.get(x).parts), ...g.segs.filter((_, i) => bits & (1 << i)), ...wild]) if (!PR.clash(segs, id)) segs.push(id);
    for (const id of Object.keys(S)) if (!PR.clash(segs, id) && !segs.some((x) => (PR.row.get(x).parts || []).includes(id))) segs.push(id);
    if (!segs.length || !PR.possible(S, segs)) continue;
    const rate = loRate(loParts(), segs.map((id) => [id, 10]), { style }) + segs.length / 100;
    if (!best || rate > best.rate) best = { segs, rate };
  }
  return best && !PR.maxed(S) ? best.segs : null;
}

// ---------------------------------------------------------------- the page
function pbView() {
  if (!pbGoal()) pbChoose(loSet().style);
  const g = pbGoal(), p = pbPrism(), style = pbStyleOf(g), how = P.settings.prismHow !== false;
  const tiles = [...LO_STYLES.map(([id, l, icon]) => [id, icon, l, PB_TILES[id]]), ...(pbGoals().some((x) => pbStyleOf(x) === "own") ? [["own", "✎", "My own", "The one you put together"]] : [])];
  return `${pageTabs("loadouts", "prism")}
    <div class="page-head"><div><h1>Prism</h1><p>A stone in your relic that gets stronger while you play. You decide what it becomes.</p></div><span class="spacer"></span><button class="btn small ghost" data-act="pb-how">${how ? "Hide the explanation" : "How does it work?"}</button></div>
    ${how ? pbExplain() : ""}
    ${pbSteps(g, p, style, tiles)}
    <div class="pb-more">${xtPrisms()}</div>`;
}

/** The four little pictures. */
function pbExplain() {
  const hx = (x, y, r, fill, t = "") => `<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => `${(x + r * Math.sin(i * Math.PI / 3)).toFixed(1)},${(y - r * Math.cos(i * Math.PI / 3)).toFixed(1)}`).join(" ")}" fill="${fill}" stroke="rgba(255,255,255,.18)"/>${t ? `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="#fff">${t}</text>` : ""}`;
  const R = PB_COLORS.R, B = PB_COLORS.B, Y = PB_COLORS.Y, no = "#2a2f38";
  const svg = (inner) => `<svg viewBox="0 0 150 56" aria-hidden="true">${inner}</svg>`;
  const arrow = (x) => `<path d="M${x} 28h14m-5-5 5 5-5 5" fill="none" stroke="#d9a94e" stroke-width="2"/>`;
  const pics = [
    [svg(hx(16, 28, 13, R, "3") + hx(45, 28, 13, B, "1") + hx(74, 28, 13, no) + hx(103, 28, 13, no) + hx(132, 28, 13, no)), "It has 5 slots", "Play with it on and it levels up. Every time, the game shows three upgrades and you keep one."],
    [svg(hx(20, 28, 14, Y) + arrow(43) + hx(80, 28, 13, Y) + hx(108, 28, 13, Y) + hx(136, 28, 13, R)), "You can steer it", "Feed it a relic fragment, and that upgrade shows up much more often. The fragment is gone after that."],
    [svg(hx(18, 28, 15, R, "5") + `<text x="42" y="33" text-anchor="middle" font-size="16" fill="#9a958a">+</text>` + hx(66, 28, 15, B, "5") + arrow(88) + hx(128, 28, 18, "url(#pbg)", "both") + `<defs><linearGradient id="pbg"><stop offset="50%" stop-color="${R}"/><stop offset="50%" stop-color="${B}"/></linearGradient></defs>`), "Two can become one", "Some upgrades are a pair. With both at 5 they can melt into one, a fusion. You keep both effects and get a slot back. That's the trick."],
    [svg([16, 42, 68, 94, 120].map((x, i) => hx(x, 28, 11, [R, B, Y, R, B][i], "10")).join("") + `<text x="141" y="35" text-anchor="middle" font-size="20" fill="#d9a94e">★</text>`), "All five at 10?", "Then you choose a legendary bonus. That's the strongest one, and your prism is done."],
  ];
  return `<div class="pb-exp">${pics.map(([pic, t, s]) => `<div>${pic}<b>${t}</b><span>${s}</span></div>`).join("")}</div>`;
}

/** Your prism now, next to what it's going to be. */
function pbCompare(g, p, style) {
  const list = pbPrisms(), real = style !== "own", st = real ? style : loSet().style, opt = { style: st, needs: loNeeds(loParts(), st) };
  const none = loRate(loParts(), [], opt), with_ = (parts) => Math.round(100 * (loRate(loParts(), parts, opt) / none - 1));
  const have = Object.entries(p.S), mine = [...have, ...(p.leg ? [[p.leg, 1]] : [])], goal = [...g.segs, ...(g.leg ? [g.leg] : [])].map((id) => [id, 10]);
  const gain = with_(mine), best = with_(goal), word = loWord(st), what = loStyleName(st).toLowerCase();
  const helps = (id) => Math.abs(loRate(loParts(), mine.filter(([x]) => x !== id), opt) - loRate(loParts(), mine, opt)) > 0.01;
  const mateOf = (id) => g.segs.map((x) => PR.row.get(x)).find((x) => x.parts && x.parts.includes(id));
  const which = `<select data-pb="use" class="world-sel">${list.map((x) => `<option value="${x.id}" ${p.id === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}<option value="new" ${p.id === "new" ? "selected" : ""}>A new prism</option></select>`;
  const cell = (id, lv, sub, cls = "") => `<div class="pb-cell ${cls}">${pbHex(id, lv)}<b>${id ? esc(pbName(id)) : "Empty"}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const star = (id, cls = "") => id ? `<div class="pb-cell leg ${cls}"><span class="pb-star">★</span><b>${esc(xtPart(id))}</b><small>${esc((XT.legendary.find((x) => x.id === id) || { text: "" }).text)}</small></div>` : "";
  const possible = PR.possible(p.S, g.segs), done = possible && PR.maxed(p.S) && PR.complete(p.S, g.segs) && (!g.leg || p.leg === g.leg);
  const With = st === "tank" ? "This one" : `With ${what}, this one`;
  const says = !have.length ? `It's still empty. The one on the right would give you <b>${best > 0 ? "+" : ""}${best}% ${word}</b>.`
    : gain >= best - 1 ? `${With} gives you <b>+${gain}% ${word}</b>. That's as good as it gets.`
    : `${With} gives you <b>+${gain}% ${word}</b>. The one on the right gives <b>+${best}%</b>.`;
  return `<div class="pb-vs">
      <div><header><h3>${p.id === "new" ? "A new prism" : "Your prism now"}</h3>${list.length ? which : ""}</header>
        <div class="pb-cells">${have.map(([id, lv]) => { const mate = mateOf(id), ok = mate || g.segs.includes(id) || helps(id); return cell(id, lv, mate ? `half of ${esc(mate.name)}` : !real ? "" : ok ? "helps" : st === "tank" ? "no use for this" : `no use for ${what}`, real && !ok ? "dim" : ""); }).join("")}${Array.from({ length: Math.max(0, 5 - have.length) }, () => cell("", 0, "")).join("")}${star(p.leg)}</div>
        <p>${says}</p></div>
      <div class="pb-arrow">➜</div>
      <div class="goal"><header><h3>What you're making</h3><button class="btn tiny ghost" data-act="pb-edit">${pbUi.edit ? "Done" : "Change it"}</button>${g.edited && real ? `<button class="btn tiny ghost" data-act="pb-suggest">Back to the suggestion</button>` : ""}</header>
        ${pbUi.edit ? pbEditor(g) : `<div class="pb-cells">${g.segs.map((id) => cell(id, 10, pbGives(id).map(([n, v]) => `${v} ${esc(n)}`).join("<br>"))).join("")}${star(g.leg)}</div>${g.segs.length ? "" : `<p class="dim">Nothing yet. Click Change it and choose.</p>`}`}</div>
    </div>
    ${done ? `<p class="pb-good">✓ Your prism is finished. Nothing left to do.</p>` : !possible && g.segs.length ? pbStuck(g, p) : ""}`;
}

/** This prism can't become what you want: what now? */
function pbStuck(g, p) {
  const full = PR.maxed(p.S), rescue = pbRescue(g, p.S);
  return `<div class="pb-stuck"><b>Your ${p.id === "new" ? "prism" : esc(p.name)} can't become that one.</b>
    <span>${full ? "All five slots are taken and at their highest, and an upgrade can't be taken off." : "An upgrade can't be taken off, and there's no slot left for what's missing."} You have three choices:</span>
    <ul>
      <li><b>Keep it.</b> Fine too, if you like it.</li>
      ${rescue ? `<li><b>Make the best of it:</b> ${rescue.map((id) => esc(pbName(id))).join(" + ")}. <button class="btn tiny" data-act="pb-rescue">Do that</button></li>` : ""}
      <li><b>Start over.</b> In game you can reset the whole prism, or use another one. You lose what's on it, and it's a long job: about 100 level ups.<button class="btn tiny" data-act="pb-fresh">Show me the steps</button></li>
    </ul></div>`;
}

// ---------------------------------------------------------------- the steps
function pbSteps(g, p, style, tiles) {
  const ok = g.segs.length && PR.possible(p.S, g.segs), feed = ok ? PR.feedNow(p.S, p.fed, g.segs) : [], maxed = PR.maxed(p.S), done = maxed && (!g.leg || p.leg === g.leg);
  if (pbUi.who !== P.char) { pbUi.who = P.char; pbUi.step = 0; }
  // where to start. After that it only changes when you click.
  if (!pbUi.step) pbUi.step = !ok || done || !(P.settings.prismPicked || p.hist.length) ? 1 : maxed ? 4 : feed.length && !p.skip ? 2 : 3;
  const on = pbUi.step;
  const tabs = [[1, "Choose it", loTileName(tiles, style), ok], [2, "Feed it", !ok ? "" : feed.length ? `${feed.length} to feed` : "done", ok && !feed.length], [3, "Level it up", !ok ? "" : maxed ? "done" : `level ${PR.levelOf(p.S)}`, ok && maxed], [4, "Legendary", !ok ? "" : done ? "done" : "when all is at 10", ok && done]];
  const bodies = {
    1: () => `<h2>What should it make you good at?</h2>
      <div class="pb-tiles">${tiles.map(([id, icon, l, t]) => `<button class="${style === id ? "on" : ""}" data-act="pb-style" data-id="${id}"><i>${icon}</i><b>${l}</b><span>${t}</span></button>`).join("")}</div>
      ${pbCompare(g, p, style)}
      ${ok && !done ? `<div class="row lo-do"><button class="btn primary" data-act="pb-step" data-id="2">Next: feed it</button></div>` : ""}`,
    2: () => `<h2>Feed it</h2>${ok ? pbFeed(g, p, feed) : pbNoPlan(g, p)}`,
    3: () => ok ? pbLevel(g, p, maxed) : `<h2>Level it up</h2>${pbNoPlan(g, p)}`,
    4: () => `<h2>Choose the legendary</h2>${ok ? pbLegendary(g, p, maxed) : pbNoPlan(g, p)}`,
  };
  return `<div class="pb-nav">${tabs.map(([n, t, sub, d]) => `<button class="${on === n ? "on" : ""} ${d ? "ok" : ""}" data-act="pb-step" data-id="${n}"><i class="pb-no">${d && on !== n ? "✓" : n}</i><span><b>${t}</b><small>${esc(sub)}</small></span></button>`).join("")}<button class="reset" data-act="pb-reset" title="Clear what you clicked here" ${p.hist.length || Object.keys(p.mine).length || p.skip ? "" : "disabled"}>↺ Reset</button></div>
    <section class="panel pb-panel">${bodies[on]()}</section>`;
}
const loTileName = (tiles, style) => (tiles.find(([id]) => id === style) || ["", "", ""])[2];
const pbNoPlan = (g, p) => g.segs.length ? pbStuck(g, p) : `<p>First choose what it should become. <button class="btn tiny" data-act="pb-step" data-id="1">Choose it</button></p>`;
/** All fragments of the plan, always in the same place. */
// ---------------------------------------------------------------- the game's fragment wheel
/* Laid out as on the game's Fragments screen: red on top, blue on the right, yellow on the left, each color in two rings.
   The first 8 of a color (in the game's own order) go round the outer ring clockwise, the other 7 round the inner ring. */
const PB_RING = { R: 0, B: 1, Y: 2 };
function pbRingSpot(id) {
  const x = PR.row.get(id), list = [...PR.row.values()].filter((y) => !y.parts && y.color === x.color).sort((a, b) => a.o - b.o);
  const i = list.findIndex((y) => y.id === id), c = PB_RING[x.color], outer = i < 8;
  const deg = outer ? -56 + 15 * (c * 8 + i) : -54 + (360 / 21) * (c * 7 + i - 8), r = outer ? 41 : 30.5, a = (deg * Math.PI) / 180;
  return { left: 50 + r * Math.sin(a), top: 50 - r * Math.cos(a), deg };
}
const pbFragPic = (x) => { const f = encodeURIComponent(`${x.frag} (fragment).png`.replace(/ /g, "_")); return `https://remnant2.wiki.gg/images/thumb/${f}/96px-${f}`; };
/** All 45 fragments where the game shows them. marks: { id: { n, cls, tip } } for the ones that matter now. */
function pbWheel(marks, have, center) {
  const all = [...PR.row.values()].filter((x) => !x.parts && x.color);
  return `<div class="pb-wheel">${all.map((x) => {
    const m = marks[x.id], at = pbRingSpot(x.id), lv = have && have[x.fid];
    return `<button class="pb-wf ${m ? m.cls : "off"} c${x.color}" style="left:${at.left.toFixed(2)}%;top:${at.top.toFixed(2)}%;--rot:${at.deg.toFixed(1)}deg" data-ring="${x.id}"
      ${m && m.act ? `data-act="${m.act}" data-id="${x.id}"` : "disabled"} title="${esc(x.frag)}${lv ? ` · yours: level ${lv}` : have ? " · you don't have it" : ""}${m && m.tip ? ` · ${esc(m.tip)}` : ""}">
      <img src="${pbFragPic(x)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><span class="pb-wf-stone"></span>${m && m.n ? `<i>${m.n}</i>` : ""}${lv && !m ? `<s></s>` : ""}</button>`;
  }).join("")}<div class="pb-wheel-mid">${center}</div></div>`;
}
// point at a fragment in the list, and it lights up in the wheel (and the other way round)
document.addEventListener("mouseover", (e) => {
  const el = e.target.closest("[data-ring]"), id = el && el.dataset.ring;
  document.querySelectorAll(".pb-hl").forEach((x) => { if (!id || x.dataset.ring !== id) x.classList.remove("pb-hl"); });
  if (id) document.querySelectorAll(`[data-ring="${CSS.escape(id)}"]`).forEach((x) => x.classList.add("pb-hl"));
});

function pbFeed(g, p, feed) {
  const me = (P.prisms || {})[P.char] || {}, have = me.fragments, dust = (me.materials || {}).RelicDust;
  const real = pbPrisms().find((x) => x.id === p.id), worn = new Set(loFrags().map(([fid]) => fid)), st = pbWornStyle(g, real), used = new Set([...worn, ...loBestFrags(loWorn(), real ? real.parts : [], st).map(([fid]) => fid)]);
  const all = g.segs.flatMap((id) => (PR.row.get(id).parts || [id]).map((x) => [x, PR.row.get(id).parts ? id : ""]));
  const nums = {}, marks = {};
  all.forEach(([id], i) => { nums[id] = i + 1; });
  const card = ([id, whole]) => {
    const x = PR.row.get(id), lv = have && have[x.fid], mine = p.mine[id], fed = mine || (p.fed[id] || 0) >= 31, need = feed.includes(id);
    const later = !need && !fed && !whole && !(id in p.S);
    const text = mine ? "Click again if you didn't" : fed ? "Your save says it's fed" : later ? "Not yet, there's no room for it" : !need ? "Not needed anymore"
      : !have ? `${PB_WORDS[x.color]} fragment` : lv && used.has(x.fid) ? `${worn.has(x.fid) ? "In your relic" : "One of your best for your relic"}: ${kp.verdicts[x.fid] === false ? "keep it for now" : "feed it"} ↓` : lv ? `You have it, level ${lv}` : `You don't have one yet (it's ${PB_WORDS[x.color]})`;
    marks[id] = { n: nums[id], cls: fed ? "fed" : need ? "need" : "later", act: need || mine ? "pb-fed" : "", tip: text };
    return `<button class="pb-frag ${fed ? "fed" : ""}" data-ring="${id}" data-act="pb-fed" data-id="${id}" ${need || mine ? "" : "disabled"}><span class="pb-frag-n c${x.color}">${nums[id]}</span><span><b>${esc(x.frag)}</b><small>${whole ? `for ${esc(pbName(whole))}` : "on its own"}</small><em class="${need && lv ? (used.has(x.fid) ? "keep" : "have") : ""}">${esc(text)}</em></span><u>${fed ? "✓ Fed" : need ? "Fed it" : later ? "Later" : "✓"}</u></button>`;
  };
  const kp = pbKeepers(p, feed, have, worn, used, real, st, all.filter(([id, whole]) => feed.includes(id) || (!whole && !(id in p.S) && !p.mine[id] && (p.fed[id] || 0) < 31)).map(([id]) => PR.row.get(id).fid));
  const cards = all.map(card).join("");
  for (const id of kp.swaps) marks[id] = { ...(marks[id] || { act: "" }), cls: `${(marks[id] || {}).cls || ""} swap`, tip: `${marks[id] && marks[id].tip ? `${marks[id].tip} · ` : ""}suggested for your relic` }; // easy to find in the wheel
  return `<p>Put these relic fragments into the prism. From then on those upgrades show up far more often. <span class="dim">You lose the fragments. One Mythic of each is enough, or a few weaker ones.</span></p>
    <div class="pb-feedgrid"><div class="pb-frags">${cards}</div>
      ${pbWheel(marks, have, `<b>${feed.length || "✓"}</b><span>${feed.length ? `to feed` : "all fed"}</span>`)}</div>
    ${kp.html}
    <p class="dim pb-note">The wheel is laid out like the game's Fragments screen, so you can find them in the same spot. Numbered ones go into this prism. A small dot means you have it.</p>
    <div class="row lo-do"><button class="btn small" data-act="pb-fedall" ${feed.length ? "" : "disabled"}>I fed them all</button><button class="btn small primary" data-act="pb-skip">Next: level it up</button></div>
    <p class="dim pb-note">Missing some? Dwell in Ward 13 sells a random one per color for Relic Dust${dust ? `, you have ${dust.toLocaleString("en")}` : ""}. Chests and strong enemies drop them too.</p>`;
}
/** The way of fighting that what you wear now fits best. A tie goes to this prism's plan, then to My loadout's setting. */
function pbWornStyle(g, real) {
  const parts = loWorn(), prism = real ? real.parts : [], prefer = [pbStyleOf(g), loSet().style];
  const rate = (st) => loRate(parts, prism, { style: st }) + (prefer.indexOf(st) < 0 ? 0 : 0.6 - 0.3 * prefer.indexOf(st)); // within 1%: the tie-break decides
  return LO_STYLES.map(([st]) => st).filter((st) => st !== "tank").sort((a, b) => rate(b) - rate(a))[0];
}
/** Fragments to feed that you'd rather keep in your relic: what to do instead, and which fragment you own could take its place. */
function pbKeepers(p, feed, have, worn, used, real, style, planned) {
  const keep = feed.map((id) => PR.row.get(id)).filter((x) => have && have[x.fid] && used.has(x.fid));
  if (!keep.length) return { html: "", swaps: [], verdicts: {} };
  const parts = loWorn(), prism = real ? real.parts : [], best = loBestFrags(parts, prism, style), feeding = new Set(planned); // everything this prism still has to eat, now or later
  const inPrism = (id) => id in p.S || Object.keys(p.S).some((k) => (PR.row.get(k).parts || []).includes(id));
  const named = (fid, lv) => { const x = loFragOf(fid); return `<b class="pb-ring-link" ${x ? `data-ring="${x.id}"` : ""}>${esc(x ? x.frag : xtWords(fid))}</b> (level ${lv})`; };
  const plus = (fid) => { const x = loFragOf(fid); return x && inPrism(x.id) ? ` It's also in your prism: the two add up.` : ""; };
  const swaps = [], verdicts = {};
  const taken = new Set(); // two keepers shouldn't both be told to swap in the same fragment
  const rows = keep.map((x) => {
    const inRelic = worn.has(x.fid), full = inRelic ? loFrags() : best, base = full.filter(([f]) => f !== x.fid);
    const now = loRate(parts, prism, { style, frags: full }), without = loRate(parts, prism, { style, frags: base }), pct = (r) => Math.round((100 * (now - r)) / now);
    let pick = null, top = without; // the best fragment you own that isn't in the relic already, about to be fed, or suggested for another one
    for (const f of Object.entries(have)) {
      if (f[0] === x.fid || feeding.has(f[0]) || taken.has(f[0]) || base.some(([b]) => b === f[0])) continue;
      const r = loRate(parts, prism, { style, frags: [...base, f] });
      if (r > top + 1e-6) { top = r; pick = f; }
    }
    if (pick) { taken.add(pick[0]); if (loFragOf(pick[0])) swaps.push(loFragOf(pick[0]).id); }
    const loss = pick ? pct(top) : pct(without), feedIt = loss <= 5;
    verdicts[x.fid] = feedIt;
    const swapIn = pick ? ` Put ${named(...pick)} in its place.${plus(pick[0])}` : loss < 1 ? " Put any fragment you like in its place." : ` None of your other fragments helps here, so the slot can stay empty until you find a second ${esc(x.frag)} one.`;
    const how = feedIt
      ? `${loss < 1 ? "It adds almost nothing to what you wear now." : `You'll be about ${loss}% weaker, a small price for a prism that comes out right.`}${swapIn}`
      : `Feeding it would make you about ${loss}% weaker, too much to lose. Feed a second ${esc(x.frag)} fragment when you find one: Dwell in Ward 13 sells random ${PB_WORDS[x.color]} ones.`;
    return `<li><p>${named(x.fid, have[x.fid])} ${inRelic ? "is in your relic" : "isn't in your relic, but it's one of your best for it"}: <b class="${feedIt ? "pb-do" : "pb-wait"}">${feedIt ? "feed it" : "keep it for now"}</b>.</p><p class="dim">${how}</p></li>`;
  }).join("");
  return { swaps, verdicts, html: `<div class="hunt-box pb-keep"><div class="hunt-box-title">Fragments in your relic</div>
    <p class="dim">Worked out for what you're wearing now${loSaved() ? "" : " (read your game save first)"}, which fits <b>${esc(loStyleName(style))}</b> best. Point at a fragment to find it in the wheel; the ones marked ⇄ go in your relic.</p><ul>${rows}</ul></div>` };
}
/** The upgrades worth taking now, best first. */
const pbWanted = (g, p) => PR.pool(p.S).map((x) => ({ id: x.id, w: PR.worth(p.S, x.id, g.segs) })).filter((x) => x.w > 5).sort((a, b) => b.w - a.w).map((x) => x.id);
/** Which prism this follows. When that isn't the one in your relic, say so: the advice and the look ahead are for this one only. */
function pbFollowing(p) {
  const list = pbPrisms(), w = loSaved(), worn = w && list.find((x) => x.id === w.prism);
  const which = `<select data-pb="use" class="world-sel">${list.map((x) => `<option value="${x.id}" ${p.id === x.id ? "selected" : ""}>${esc(x.name)}${worn === x ? " (in your relic)" : ""}</option>`).join("")}<option value="new" ${p.id === "new" ? "selected" : ""}>A new prism (practice)</option></select>`;
  const warn = worn && worn.id !== p.id ? `<div class="pb-warn">⚠ This follows <b>${esc(p.name)}</b>, but your relic has <b>${esc(worn.name)}</b> (level ${worn.level} in your save). What's shown here is for the other prism. <button class="btn tiny primary" data-act="pb-use-worn" data-id="${worn.id}">Follow ${esc(worn.name)}</button></div>` : "";
  const behind = p.id !== "new" && worn === list.find((x) => x.id === p.id) && !(p.hist || []).length ? `<span class="dim">Level ${worn.level} in your save. Leveled up since then? Click those upgrades below in the order you took them, or wait until the game saves.</span>` : "";
  return `<div class="pb-following"><span>Following</span>${which}${behind}</div>${warn}`;
}
function pbLevel(g, p, maxed) {
  const n = p.hist.length, name = (x) => (x[5] ? pbName(x[5]) : "level up");
  return `<div class="pb-bar"><h2>Level it up</h2><span class="spacer"></span>
      <button class="btn small ghost" data-act="pb-none" ${maxed || pbWanted(g, p).length === PR.pool(p.S).length ? `disabled title="Can't happen now: everything the game can show is in your plan"` : ""}>None of these showed up</button>
      <select class="world-sel" data-pb="back" title="Go back more than one step" ${n ? "" : "disabled"}><option value="">Go back to…</option>${p.hist.map((x, i) => `<option value="${i}">${i ? `${i}. after ${esc(name(p.hist[i - 1]))}` : "The start"}</option>`).reverse().join("")}</select>
      <button class="btn small" data-act="pb-undo" ${n ? `title="Undo ${esc(name(p.hist[n - 1]))}"` : "disabled"}>↶ Undo</button></div>
    <p class="pb-say">${maxed ? `<b>Everything is at 10.</b> <button class="btn tiny primary" data-act="pb-step" data-id="4">Next: choose the legendary</button>` : `Put it in your relic and play. When it levels up the game shows three upgrades. <b>Of those three, take the one with the lowest number in front of it</b> (1 matters most), and click it here too. The hexagon shows how far each one is.`}</p>
    ${pbFollowing(p)}
    ${pbBoard(g, p)}
    ${pbOddsLine(g, p)}
    ${pbPeek(g, p)}`;
}
/** The plan as five rows. Everything keeps its place, only the numbers change. */
function pbBoard(g, p) {
  const want = pbWanted(g, p), next = pbPeekNext(g, p), feed = PR.feedNow(p.S, p.fed, g.segs), S = p.S;
  const tile = (id, whole, max) => {
    const x = PR.row.get(id), lv = S[id] || 0, rank = want.indexOf(id) + 1, gone = whole && whole in S, done = gone || lv >= 10;
    const text = gone ? `in ${pbName(whole)}` : done ? "done" : x.parts && !(id in S) ? (rank ? "ready, take it!" : "both have to be 5") : rank ? (lv >= max ? "ready, only if nothing better" : feed.includes(id) && !(id in S) && !(p.skip && whole) ? "feed it first" : `${lv} of ${max}`) : "not yet, no room for it";
    return `<button class="pb-up ${done ? "done" : rank ? "can" : ""} ${rank === 1 && !next ? "first" : ""} ${next && next.pick === id ? "next" : ""}" data-act="pb-took" data-id="${id}" ${rank ? "" : "disabled"}><i>${done ? "✓" : rank || ""}</i>${pbHex(id, gone ? max : lv, max)}<span><b>${esc(x.name)}</b><small>${esc(text)}</small></span>${next && next.pick === id ? `<em>${next.feed.length && next.asIs !== id ? "after feeding" : "next up"}</em>` : ""}</button>`;
  };
  const row = (id, note) => { const x = PR.row.get(id);
    return `<div class="pb-line">${x.parts ? `${tile(x.parts[0], id, 5)}<s>+</s>${tile(x.parts[1], id, 5)}<s>➜</s>` : `<div class="pb-alone">${note}</div>`}${tile(id, "", 10)}</div>`; };
  const extra = Object.keys(S).filter((id) => !g.segs.includes(id) && !g.segs.some((s) => !(s in S) && (PR.row.get(s).parts || []).includes(id)));
  const free = Math.max(0, 5 - g.segs.length - extra.length);
  return `<div class="pb-board">${g.segs.map((id) => row(id, "On its own")).join("")}${extra.map((id) => `<div class="pb-line"><div class="pb-alone">Not in your plan</div>${tile(id, "", 10)}</div>`).join("")}${`<div class="pb-line"><div class="pb-alone">Free slot</div><div class="pb-up none">Anything you like</div></div>`.repeat(free)}</div>`;
}
function pbLegendary(g, p, maxed) {
  const leg = XT.legendary.find((x) => x.id === g.leg);
  if (!maxed) return `<p>Not yet. First everything has to be at 10. ${leg ? `Then you go for <b>${esc(leg.name)}</b>: ${esc(leg.text.toLowerCase())}.` : "Then you choose the one you like."}</p>`;
  return p.leg && g.leg ? `<p>Your prism has <b>${esc(xtPart(p.leg))}</b>, and you wanted <b>${esc(xtPart(g.leg))}</b>. In game you can reset only the legendary, then level up once more and choose again.</p>`
    : `<p>All five slots are done. Level up one more time${g.leg ? ` and choose <b>${esc(xtPart(g.leg))}</b>: ${esc((XT.legendary.find((x) => x.id === g.leg) || { text: "" }).text.toLowerCase())}` : " and choose what you like"}.</p>
    ${g.leg ? `<p class="dim">Not there? Take another, reset only the legendary in game, and try again. Each try takes 50,000 XP.</p>` : ""}`;
}

// ---------------------------------------------------------------- chances and predictions
function pbOddsLine(g, p) {
  const key = pbKey(g, p), x = pbUi.odds[key];
  if (x === undefined) setTimeout(() => { if (pbUi.odds[key] !== undefined) return; pbUi.odds[key] = PR.odds(p.S, p.fed, g.segs); const el = document.getElementById("pbOdds"); if (el && el.dataset.key === key) el.innerHTML = pbOddsText(pbUi.odds[key]); }, 60);
  return `<p class="dim pb-note" id="pbOdds" data-key="${esc(key)}">${x === undefined ? "Working out your chances…" : pbOddsText(x)}</p>`;
}
const pbOddsText = (x) => `Chance that it becomes exactly this: <b>${x > 0.97 ? "almost certain" : `about ${Math.max(1, Math.round(x * 10))} in 10`}</b>, when you feed everything. If it goes wrong you lose one slot, not the whole prism.`;
function pbRoute(g, p) {
  const key = pbKey(g, p);
  if (pbUi.routes[key] === undefined) { setTimeout(() => { if (pbUi.routes[key] === undefined) { pbUi.routes[key] = PR.route(p.S, p.fed, p.seed, g.segs, g.leg); if (/prism$/.test(location.hash)) render(); } }, 60); return undefined; }
  return pbUi.routes[key];
}
// only a prism from your save has the game's own random numbers; "A new prism" would just be a guess
const pbPeekOn = (p) => !!P.settings.prismPeek && p.id !== "new" && p.seed !== undefined;
function pbPeekNext(g, p) { const r = pbPeekOn(p) ? pbUi.routes[pbKey(g, p)] : null; return r ? { ...r.steps[0], asIs: pbAsIs(g, p).best } : null; }
/** What the next level up shows if you feed nothing more, and the best of those for the plan. */
function pbAsIs(g, p) {
  const offers = PR.roll(p.S, p.fed, p.seed >>> 0).offers, want = pbWanted(g, p);
  return { offers, best: offers.filter((id) => want.includes(id)).sort((a, b) => want.indexOf(a) - want.indexOf(b))[0] };
}
/** The upcoming rolls, worked out from the save. */
function pbPeek(g, p) {
  const on = !!P.settings.prismPeek, c = P.prismCheck;
  const box = `<label class="pb-peek"><input type="checkbox" data-pb="peek" ${on ? "checked" : ""} /> <span><b>Look ahead</b> <small>Run Compass works out which upgrades are coming. It spoils the surprise, and it's still a test${c ? `: right ${c.ok} of ${c.ok + c.miss} times so far` : ""}.</small></span></label>`;
  if (!on) return box;
  if (p.id === "new" || p.seed === undefined) return box + `<p class="dim pb-note">This only works with a prism from your game save.</p>`;
  const r = pbRoute(g, p), now = PR.roll(p.S, p.fed, p.seed >>> 0).offers.map((id) => esc(pbName(id))).join(", ");
  if (r === undefined) return box + `<p class="dim pb-note">Looking ahead…</p>`;
  if (!r) return box + `<p class="dim pb-note">Next you'd see: ${now}. No certain way found, so follow the list.</p>`;
  const s = r.steps[0], list = (ids) => ids.map((id) => esc(pbName(id))).join(", ");
  // feeding changes what the game shows, so when the route feeds first, also say what comes if you don't
  const { offers: raw, best } = pbAsIs(g, p), same = best === s.pick && raw.join() === s.offers.join(), feeds = s.feed.map((id) => esc(PR.row.get(id).frag)).join(", ");
  const asIs = `Next level up shows <b>${list(raw)}</b>. ${best ? `Take <b>${esc(pbName(best))}</b>.` : `None of those is in your plan: click "None of these showed up".`}`;
  return box + (s.feed.length ? `<p class="pb-note">${asIs}</p>
    <p class="pb-note">${same ? `Feed <b>${feeds}</b> to the max as well: it doesn't change this one, but the level ups after it count on it.` : `Better: first feed <b>${feeds}</b> to the max, before it levels up. Then it shows <b>${list(s.offers)}</b> instead. Take <b>${esc(pbName(s.pick))}</b>.`}</p>`
    : `<p class="pb-note">Next level up shows <b>${list(s.offers)}</b>. Take <b>${esc(pbName(s.pick))}</b>.</p>`) + `
    <p class="dim pb-note">${s.feed.length ? "With feeding, after that" : "After that"} ${plural(r.steps.length - 1, "more level up", "more level ups")}${g.leg ? `, and ${esc(xtPart(g.leg))} ${r.rerolls ? `after ${plural(r.rerolls, "legendary reset")}` : "right away"}` : ""}.</p>
    ${xtFold("prism-route", "Every step", `<ul class="pb-route">${r.steps.map((x) => `${x.feed.length ? `<li class="feed"><b>Feed</b> ${x.feed.map((id) => esc(PR.row.get(id).frag)).join(", ")}</li>` : ""}<li><b>${esc(pbName(x.pick))} ${x.level}</b> <small>from ${x.offers.map((id) => esc(pbName(id))).join(", ")}</small></li>`).join("")}</ul><p class="dim pb-note">Does the game show something else? Then turn this off and follow the list.</p>`)}`;
}

// ---------------------------------------------------------------- putting one together yourself
function pbEditor(g) {
  const leg = XT.legendary.find((x) => x.id === g.leg), n = g.segs.reduce((a, id) => a + pbGives(id).length, 0);
  const slot = (id) => `<div class="pb-slot">${pbDots(id)}<div><b>${esc(pbName(id))}</b>${PR.row.get(id).parts ? ` <small>fusion</small>` : ""}<span>${pbGivesText(id)}</span></div><button class="btn tiny ghost" data-act="pb-drop" data-id="${id}" title="Remove">✕</button></div>`;
  return `<div class="pb-slots">${g.segs.map(slot).join("")}${g.segs.length < 5 ? `<button class="pb-slot empty" data-act="pb-add">+ Add (${5 - g.segs.length} left)</button>` : ""}
      ${leg ? `<div class="pb-slot leg"><span class="pb-dots">★</span><div><b>${esc(leg.name)}</b> <small>legendary</small><span>${esc(leg.text)}</span></div><button class="btn tiny ghost" data-act="pb-leg-drop" title="Remove">✕</button></div>` : `<button class="pb-slot leg empty" data-act="pb-leg">★ Choose a legendary</button>`}</div>
    <p class="dim pb-note">${n} effects in ${plural(g.segs.length, "slot")}. Fusions give two effects in one slot; four is the most that fits.</p>`;
}
function pbModal(kind) {
  const g = pbGoal(), leg = kind === "leg";
  const opt = (id, name, sub, why, extra) => `<button class="pb-opt" data-act="${leg ? "pb-leg-pick" : "pb-pick"}" data-id="${id}" data-find="${esc((name + " " + sub).toLowerCase())}" ${why ? "disabled" : ""}>${extra || ""}<span><b>${esc(name)}</b><small>${sub}</small>${why ? `<em>${esc(why)}</em>` : ""}</span></button>`;
  const open = (l) => [...l].sort((a, b) => !!PR.clash(g.segs, a.id) - !!PR.clash(g.segs, b.id)); // what you can still pick comes first
  const seg = (x) => opt(x.id, x.name, pbGivesText(x.id), PR.clash(g.segs, x.id), pbDots(x.id));
  openModal(`<h2>${leg ? "Choose a legendary" : "Add to your prism"}</h2>
    <input type="search" class="pb-find" data-pb="find" placeholder="Search, like crit or reload…" />
    ${leg ? `<div class="pb-opts">${XT.legendary.map((x) => opt(x.id, x.name, esc(x.text), "")).join("")}</div>`
      : `<div class="pb-part"><div class="section-title">Fusions: two effects in one slot</div><div class="pb-opts">${open(XT.fusion).map(seg).join("")}</div></div>
         <div class="pb-part"><div class="section-title">Single upgrades</div><div class="pb-opts">${open([...XT.slots].sort((a, b) => a.name.localeCompare(b.name))).map(seg).join("")}</div></div>`}`);
  $(".pb-find").focus();
}
/** Nothing good came up: which one did you have to take? */
function pbNone() {
  const g = pbGoal(), p = pbPrism(), list = PR.pool(p.S).map((x) => ({ x, w: PR.worth(p.S, x.id, g.segs) })).filter(({ w }) => w <= 5).sort((a, b) => b.w - a.w || a.x.name.localeCompare(b.x.name));
  openModal(`<h2>Bad luck</h2><p>You have to take one of the three. ${list.some(({ w }) => w >= 0) ? "The ones on top don't get in the way." : "Take the one you like best: it will cost you a slot."} Then click it here, and I'll change the plan.</p>
    <input type="search" class="pb-find" data-pb="find" placeholder="Search…" />
    <div class="pb-opts">${list.map(({ x, w }) => `<button class="pb-opt" data-act="pb-took" data-id="${x.id}" data-find="${esc(x.name.toLowerCase())}">${pbDots(x.id)}<span><b>${esc(x.name)}</b><small>${w >= 0 ? "doesn't get in the way" : "takes a slot"}</small></span></button>`).join("")}</div>`);
  $(".pb-find").focus();
}

// ---------------------------------------------------------------- clicks
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=pb-]");
  if (!el || el.disabled) return;
  const { act, id } = el.dataset, g = pbGoal(), done = () => { save(); render(); };
  if (act === "pb-how") { P.settings.prismHow = P.settings.prismHow === false; done(); }
  else if (act === "pb-step") { pbUi.step = +id; P.settings.prismPicked = true; done(); }
  else if (act === "pb-style") { pbChoose(id); P.settings.prismPicked = true; done(); }
  else if (act === "pb-reset") {
    const p = pbPrism();
    if (!confirm(`Clear everything you clicked for this prism?\n\nIt goes back to ${p.id === "new" ? "an empty prism" : "what your game save says"}. Your real prism doesn't change.`)) return;
    pbBack(0);
    delete P.prismHand[`${P.char}:${p.id}`];
    if (pbUi.step === 4) pbUi.step = 3;
    done();
  }
  else if (act === "pb-edit") { pbUi.edit = !pbUi.edit; render(); }
  else if (act === "pb-suggest") { pbSuggest(g); pbUi.edit = false; done(); }
  else if (act === "pb-rescue") { g.segs = pbRescue(g, pbPrism().S) || g.segs; g.edited = true; done(); }
  else if (act === "pb-use-worn") { P.prismUse = { ...P.prismUse, [P.char]: id }; save(); render(); toast(`Following ${(pbPrisms().find((x) => x.id === id) || { name: id }).name}`); }
  else if (act === "pb-fresh") { P.prismUse = { ...P.prismUse, [P.char]: "new" }; pbUi.step = 2; done(); toast("These are the steps for an empty prism"); }
  else if (act === "pb-add") pbModal("seg");
  else if (act === "pb-leg") pbModal("leg");
  else if (act === "pb-pick") { if (!PR.clash(g.segs, id)) g.segs = [...g.segs, id]; g.edited = true; done(); if (g.segs.length < 5) { const y = $("#modal").scrollTop; pbModal("seg"); $("#modal").scrollTop = y; } else closeModal(); }
  else if (act === "pb-leg-pick") { g.leg = id; g.edited = true; closeModal(); done(); }
  else if (act === "pb-leg-drop") { g.leg = ""; g.edited = true; done(); }
  else if (act === "pb-drop") { g.segs = g.segs.filter((x) => x !== id); g.edited = true; done(); }
  else if (act === "pb-fed") { const f = pbHand().fed; if (f[id]) delete f[id]; else f[id] = 32; done(); }
  else if (act === "pb-fedall") { const p = pbPrism(), h = pbHand(); for (const x of PR.feedNow(p.S, p.fed, g.segs)) h.fed[x] = 32; pbUi.step = 3; done(); }
  else if (act === "pb-skip") { pbHand().skip = true; pbUi.step = 3; done(); }
  else if (act === "pb-none") pbNone();
  else if (act === "pb-undo") { pbBack(Math.max(0, pbHand().hist.length - 1)); done(); }
  else if (act === "pb-took") {
    const name = pbName(id);
    pbTook(id); closeModal();
    const p = pbPrism();
    if (!PR.possible(p.S, g.segs)) { // it got in the way: change the plan to what still fits
      const to = pbRescue(g, p.S);
      if (to) { g.segs = to; g.edited = true; toast(`${name} is in the plan now`, 4000); }
    }
    done();
  }
});
document.addEventListener("change", (e) => {
  const k = e.target.dataset && e.target.dataset.pb;
  if (k === "use") { P.prismUse = { ...P.prismUse, [P.char]: e.target.value }; save(); render(); }
  else if (k === "back") { if (e.target.value !== "") { pbBack(+e.target.value); save(); render(); } }
  else if (k === "peek") { P.settings.prismPeek = e.target.checked; save(); render(); }
});
document.addEventListener("input", (e) => {
  if (!e.target.dataset || e.target.dataset.pb !== "find") return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll("#modalBody .pb-opt").forEach((o) => { o.hidden = !!q && !q.split(/\s+/).every((w) => o.dataset.find.includes(w)); });
  document.querySelectorAll("#modalBody .pb-part").forEach((d) => { d.hidden = ![...d.querySelectorAll(".pb-opt")].some((o) => !o.hidden); });
});
