"use strict";
/* Boss Rush: its tab in the checklist, laid out like the game's Boss Rush screen at the World Stone.
   Which kind you're doing, every boss of your run in order (from the game save), and what the end of a run can give you. */
const BR = window.BOSSRUSH;
const brS = () => {
  const s = (P.bossRush = P.bossRush || {});
  s.mode = s.mode || "trial"; s.diff = s.diff || "survivor";
  return s;
};
/** The Boss Rush in the save of the character you're looking at: { kind, rounds: [{ code, done }] }, or null. */
function brLive() {
  if (typeof SV === "undefined" || !SV.worlds || !P.char || P.char === "m") return null;
  const w = SV.worlds.get(chSlot(P.char));
  return (w && w.bossrush) || null;
}
const brModeOf = (live) => (live && BR.modes.find((m) => m.rounds === live.rounds.length)) || null;
const brMode = (live = brLive()) => brModeOf(live) || BR.modes.find((m) => m.id === brS().mode) || BR.modes[1];
const brDiff = () => BR.diffs.find((d) => d[0] === brS().diff) || BR.diffs[0];
const brXp = (m, d) => Math.round((m.xpBoss * m.rounds + m.xpDone) * d[2]);
const brNum = (n) => (Math.round(n * 10) / 10).toLocaleString("en");

// ---------------------------------------------------------------- pictures from remnant2.wiki.gg, with a mark when there's none
const brFile = (f) => `https://remnant2.wiki.gg/wiki/Special:FilePath/${encodeURIComponent(f.replace(/ /g, "_"))}`;
function brPic(files, mark, cls = "") {
  const [a, b] = files.filter(Boolean).map(brFile);
  return `<span class="br-pic ${cls}"><em>${mark}</em>${a ? `<img src="${a}" ${b ? `data-alt="${b}"` : ""} alt="" loading="lazy" referrerpolicy="no-referrer"
    onerror="if(this.dataset.alt){this.src=this.dataset.alt;this.dataset.alt=''}else{this.remove()}">` : ""}</span>`;
}
const brLootPic = (k) => brPic([BR.loot[k][0]], BR.loot[k][1]);

// ---------------------------------------------------------------- rounds and who you meet
// Boss, Boss, World Boss, over and over. The last round of the long ones is Annihilation.
const BR_KIND = { boss: ["☠", "Boss"], world: ["♛", "World boss"], last: ["✹", "Annihilation"] };
const brKind = (m, n) => (m.last && n === m.rounds ? "last" : n % 3 === 0 ? "world" : "boss");
const brIn = (b) => !BR.notIn.includes(b.id) && bsShown(b);
/** The boss for the name the game uses in the save. */
const brBossOf = (code) => bsOf(BR.codes[code] || BR.codes[code.split("_")[0]]) || null;
const brName = (code, b) => (b ? b.name : code === "FaelinFaerin" ? "Faelin or Faerin" : code.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2"));

// ---------------------------------------------------------------- what the end of a run can give you
// Rings and amulets: random world drops and the Ward 13 stock you don't have to unlock.
// Weapons and mods: the ones crafted from what bosses drop, and McCabe's mods for Scrap.
const BR_SHOP = /^(Random stock from Cass$|Buy from (Reggie|Whispers) in Ward 13)/;
function brCan(it) {
  if (!it || BR.never.includes(it.id)) return "";
  if (it.type === "ring" || it.type === "amulet") {
    return it.sources.some((s) => { const l = DB.loc.get(s.loc); return (l && l.kind === "random") || (BR_SHOP.test(s.how || "") && !/after|once|unlock/i.test(s.how) && !s.steps); }) ? "trinket" : "";
  }
  if (it.type === "weapon" || it.type === "mod") {
    if (it.sources.some((s) => s.comesWith)) return ""; // comes with its weapon
    return it.sources.some((s) => { const l = DB.loc.get(s.loc); return (l && (l.kind === "boss" || l.kind === "world-boss") && s.craft) || /^Buy from Ava McCabe/.test(s.how || ""); }) ? "gear" : "";
  }
  return "";
}
/** The line in an item box. */
function brItemNote(id) {
  const k = brCan(DB.item.get(id));
  if (!k) return "";
  return `<div class="br-note"><span>⚔</span><span>Boss Rush can give you this as a reward at the end of a run${k === "gear" ? ", in Trial by Fire or The Gauntlet" : ""}. It favors things you don't have yet. <a class="lk" data-act="br-open">See Boss Rush</a></span></div>`;
}

// ---------------------------------------------------------------- the page
function brView() {
  const live = brLive(), m = brMode(live), d = brDiff();
  return xtHead("bossrush", "Boss Rush", "Boss after boss, with a fight against waves of enemies in between. Free for everyone, no DLC needed: start it at the World Stone in Ward 13, under World Settings.")
    + `<section class="br-stone">${brModes(m, live)}${brDiffs(d)}${brLoot(m, d)}</section>
    ${brLineup(m, live)}
    ${brWants(m)}`;
}

function brModes(m, live) {
  const pip = (x, n) => { const k = brKind(x, n); return `<i class="br-pip ${k}" title="Round ${n}: ${BR_KIND[k][1]}"></i>`; };
  return `<div class="br-modes">${BR.modes.map((x) => `<button class="br-mode br-${x.id} ${x === m ? "on" : ""}" ${live ? "disabled" : `data-act="br-mode" data-id="${x.id}"`}>
      ${live && x === m ? `<span class="br-yours">Your run</span>` : ""}<b>${esc(x.name)}</b>
      <span class="br-art"><span class="br-count">${x.rounds}</span><span class="br-bosses">bosses</span><span class="br-pips">${Array.from({ length: x.rounds }, (_, i) => pip(x, i + 1)).join("")}</span></span>
      <span class="br-text">${esc(x.text)}</span></button>`).join("")}</div>`;
}
function brDiffs(d) {
  return `<div class="br-diffs">${BR.diffs.map((x, i) => `<button class="br-diff ${x === d ? "on" : ""}" data-act="br-diff" data-id="${x[0]}"><i>${"☠".repeat(i + 1)}</i>${x[1]}</button>`).join("")}</div>`;
}
function brLoot(m, d) {
  return `<div class="br-loot"><span class="br-loot-t">If you make it to the end</span>
    ${m.loot.map(([k, n]) => `<span class="br-reward" title="${esc(BR.loot[k][2])}">${brLootPic(k)}<b>${n === "50%" ? "50% chance" : "× " + n}</b><span>${esc(BR.loot[k][2])}</span></span>`).join("")}
    <span class="br-reward br-xp"><b>+${brNum(brXp(m, d))}</b><span>XP on ${d[1]}</span></span></div>
    <p class="dim br-small">Rewards wait for you back in Ward 13. Die halfway and you still get a ring or amulet and a Corrupted Shard for every world boss you beat. The XP comes at the end too, also when you die.</p>`;
}

/** Every boss of your run, in order, from the game save. Without a save: who can show up. */
function brLineup(m, live) {
  if (!live) {
    const pool = (kind) => BS.bosses.filter((b) => brIn(b) && b.id !== "annihilation" && (DB.loc.get(b.loc).kind === "world-boss") === (kind === "world"));
    const chips = (l) => `<div class="xt-needs">${l.map((b) => `<span class="xt-chip">${esc(b.name)}</span>`).join("")}</div>`;
    return `<section class="panel br-lineup"><h2>Your bosses</h2>
      <p class="muted">Start a Boss Rush and read your game save: every boss of your run shows up here in order, with where to hit it and how to fight it. It moves along each time the game saves.</p>
      ${typeof svButton === "function" ? `<div class="row br-do">${svButton()}</div>` : ""}
      ${xtFold("br-pool", "Who can show up", `<p class="dim">Bosses (rounds 1 and 2 of every three)</p>${chips(pool("boss"))}<p class="dim">World bosses (every third round)</p>${chips(pool("world"))}<p class="dim">The long runs end with Annihilation.</p>`)}</section>`;
  }
  const now = live.rounds.findIndex((r) => !r.done), beaten = live.rounds.filter((r) => r.done).length;
  const row = (r, i) => {
    const b = brBossOf(r.code), kind = r.code === "RootEarth_TowerBoss" ? "last" : i % 3 === 2 ? "world" : "boss", st = r.done ? "done" : i === now ? "now" : "";
    return `<div class="br-round ${st}"><span class="br-r ${kind} ${st}" title="Round ${i + 1}: ${BR_KIND[kind][1]}">${r.done ? "✓" : i + 1}</span>
      <div class="br-rinfo"><span class="br-rkind">Round ${i + 1} · ${BR_KIND[kind][1]}${r.done ? " · beaten" : i === now ? " · <b>up next</b>" : ""}</span>
        <b class="br-rname">${esc(brName(r.code, b))}</b>
        ${b && !r.done ? `${b.spot ? `<span class="muted">Weak spot: ${esc(b.spot.charAt(0).toLowerCase() + b.spot.slice(1))}</span>` : ""}
          <div class="xt-needs" data-bs-els="${b.id}">${bsElsNow(b)}</div>${bsFold(b, i === now)}` : ""}</div>
      ${b && !r.done ? bsButton(b) : ""}</div>`;
  };
  return `<section class="panel br-lineup"><header class="br-head"><h2>Your bosses</h2><span class="spacer"></span>
      <span class="muted">${now < 0 ? "✓ All beaten. Your rewards wait in Ward 13." : `${beaten} of ${live.rounds.length} beaten`}</span></header>
    <p class="dim br-small">From your game save. It moves along each time the game saves.</p>
    <div class="br-rounds">${live.rounds.map(row).join("")}</div></section>`;
}

/** What it can still give you, from what you don't have yet. */
function brWants(m) {
  const left = visibleItems().filter((it) => !owned(it.id)), all = visibleItems();
  const t = left.filter((it) => brCan(it) === "trinket"), g = left.filter((it) => brCan(it) === "gear");
  const tAll = all.filter((it) => brCan(it) === "trinket").length, gAll = all.filter((it) => brCan(it) === "gear").length;
  const list = (l) => `<div class="xt-needs">${l.sort((a, b) => a.name.localeCompare(b.name)).map((it) => itemChip(it.id)).join("")}</div>`;
  const gearOk = m.id !== "triple";
  return `<section class="panel br-want"><h2>What it can still give you</h2>
    <p class="muted">The rewards favor things you don't have yet, so Boss Rush is the quick way to fill these gaps. Puzzle, quest and event items never come from it.</p>
    ${t.length ? xtFold("br-t", `Rings and amulets: ${t.length} of ${tAll} still to get`, list(t)) : `<p>✓ You have every ring and amulet it can give.</p>`}
    ${g.length ? xtFold("br-g", `Weapons and mods: ${g.length} of ${gAll} still to get${gearOk ? "" : " (not in Triple Threat)"}`, (gearOk ? "" : `<p class="dim">Triple Threat never gives these. Trial by Fire and The Gauntlet do.</p>`) + list(g)) : `<p>✓ You have every weapon and mod it can give.</p>`}</section>`;
}

// ---------------------------------------------------------------- clicks
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=br-]");
  if (!el) return;
  e.preventDefault();
  e.stopPropagation();
  const s = brS(), { act, id } = el.dataset;
  if (act === "br-open") { closeModal(); location.hash = "#/checklist/bossrush"; return; }
  if (act === "br-mode") s.mode = id;
  else if (act === "br-diff") s.diff = id;
  save(); render();
});
