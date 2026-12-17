"use strict";
/* Loadouts: what you're wearing, how much damage it adds up to, what you own that's better and what's worth getting.
   The Builds tab pairs up archetypes; the Prism tab is in prism-view.js. */
const LO = window.LOADOUT;
const LO_STYLES = [["rng", "Guns", "⌖"], ["mel", "Melee", "⚔"], ["mod", "Mods", "⚙"], ["skl", "Skills", "✦"], ["sts", "Status effects", "☣"], ["tank", "Staying alive", "⛨"]];
const loStyleName = (s) => (LO_STYLES.find(([id]) => id === s) || ["", "your own"])[1];
const LO_STAT = { all: "damage", rng: "gun damage", mel: "melee damage", mod: "mod damage", skl: "skill damage", sts: "status damage", cc: "crit chance", cd: "crit damage", rcc: "gun crit chance", mcc: "melee crit chance", occ: "mod crit chance", scc: "skill crit chance", ws: "weak spot damage", fr: "fire rate", ms: "melee speed", rl: "reload speed", gen: "mod power", cdn: "faster skills", dr: "less damage taken", hp: "health" };
const LO_SLOTS = [["a0", "First archetype"], ["a1", "Second archetype"], ["long", "Long gun"], ["hand", "Handgun"], ["melee", "Melee"], ["relic", "Relic"], ["amulet", "Amulet"], ["r0", "Ring"], ["r1", "Ring"], ["r2", "Ring"], ["r3", "Ring"]];
const LO_RINGS = ["r0", "r1", "r2", "r3"], LO_ARCH = ["a0", "a1"], LO_WORN = ["amulet", ...LO_RINGS];
// the moments under "Your fights": each has its own icon, also next to the items that need it
const LO_ICON = { cast: "✦", relic: "♥", dodge: "↯", still: "▮", swap: "⇄", charge: "◔", melee: "⚔", close: "⤢", summon: "♟", status: "☣", kill: "☠", ally: "⚑", safe: "◎", hurt: "✹", low: "▽", grey: "◐", selfstat: "☁", shield: "⛨", bulwark: "▣", haste: "»", light: "◇", heavy: "◆" };
const LO_GROUPS = [["What you do", ["cast", "relic", "dodge", "still", "swap", "charge", "melee", "close", "summon"]], ["The enemy", ["status", "kill", "ally"]], ["Your health", ["safe", "hurt", "low", "grey", "selfstat"]], ["What you have", ["shield", "bulwark", "haste", "light", "heavy"]]];
const loSet = () => { if (!P.loSet || !P.loSet.style) P.loSet = { style: "rng", needs: ["status", "cast"], sel: "now" }; return P.loSet; };
const loMine = () => Object.keys(P.owned).filter((id) => owned(id) && DB.item.has(id) && dlcOn(DB.item.get(id)));

// ---------------------------------------------------------------- what happens in your fights
/** Moments your archetypes make happen: { status: "ritualist" } */
const loGives = (parts) => Object.fromEntries(LO_ARCH.flatMap((k) => ((LO.arch[parts[k]] || {}).gives || []).map((n) => [n, parts[k]])));
// what doesn't happen at the boss you picked
const loOff = () => { const b = loBoss(); return b ? ["kill", ...(b.nostatus ? ["status"] : [])] : []; };
function loNeeds(parts = loParts(), style = loSet().style) {
  const n = new Set([...loSet().needs, ...Object.keys(loGives(parts)), ...(style === "mel" ? ["melee", "close"] : [])]);
  for (const k of loOff()) n.delete(k);
  return n;
}
/** The little label that says when a bonus counts. Click it to turn that on. */
const loNeedChip = (k, on, click = true) => `<span class="need ${on ? "on" : ""}" ${click ? `data-act="lo-need" data-id="${k}" title="${on ? "Counted" : "Not counted. Click to count it"}"` : ""}>${LO_ICON[k]} ${LO.needs[k].toLowerCase()}</span>`;

// ---------------------------------------------------------------- the numbers
function loAdd(sum, list, needs, f = 1) { for (const e of list || []) if (!e.need || needs.has(e.need)) for (const k in e.b) sum[k] = (sum[k] || 0) + e.b[k] * f; return sum; }
function loPrismAdd(sum, parts, needs) { // parts: [[bonus, level]]
  for (const [id, lv] of parts) {
    if (PR.isLeg(id)) { if (LO.legendary[id]) loAdd(sum, [LO.legendary[id]], needs); continue; }
    const x = PR.row.get(id);
    if (!x) continue;
    (x.parts || [id]).forEach((p, i) => { const k = LO.prism[p]; if (k) sum[k] = (sum[k] || 0) + Math.abs(x.parts ? x.top[i] : x.top) * lv / 10; });
  }
  return sum;
}
/** How far an archetype is on this character: 0 to 10, or undefined when we don't know. */
const loLevel = (id) => { const t = (loSaved() || {}).traits; return t ? t["archetype_" + id] || 1 : undefined; };
function loArchAdd(sum, parts, needs, style, full) {
  LO_ARCH.forEach((k) => {
    const a = LO.arch[parts[k]];
    if (!a) return;
    const lv = loLevel(parts[k]), f = full || lv === undefined ? 1 : Math.max(1, lv) / 10;
    loAdd(sum, a.perk, needs, f);
    if (k === "a0") loAdd(sum, a.prime, needs);
    if (needs.has("cast") && a.skill[style]) loAdd(sum, [{ b: a.skill[style][2] }], needs);
  });
}
// relic fragments: the game's own curve from their lowest to their highest value
function loCurve(t) {
  const a1 = Math.atan(0.6837475), a2 = Math.atan(2.4205856), x1 = Math.cos(a1) * 0.20159891, y1 = Math.sin(a1) * 0.20159891, x2 = 1 - Math.cos(a2) * 0.7202413, y2 = 1 - Math.sin(a2) * 0.7202413;
  const at = (p1, p2, u) => 3 * (1 - u) * (1 - u) * u * p1 + 3 * (1 - u) * u * u * p2 + u * u * u;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(x1, x2, m) < t) lo = m; else hi = m; }
  return at(y1, y2, lo);
}
const loFragOf = (fid) => XT.slots.find((x) => x.fid === fid);
const loFragVal = (x, lv) => Math.abs(lv >= 31 ? x.top : x.lo + loCurve(lv / 31) * (x.hi - x.lo));
function loFragAdd(sum, frags) { for (const [fid, lv] of frags || []) { const x = loFragOf(fid), k = x && LO.prism[x.id]; if (k) sum[k] = (sum[k] || 0) + loFragVal(x, lv); } }
const loFrags = () => (loSaved() || {}).frags || [];

function loScore(s, style) {
  const v = (k) => s[k] || 0;
  if (style === "tank") return (1 + v("hp") / 100) / Math.max(0.2, 1 - v("dr") / 100);
  const own = { rng: "rcc", mel: "mcc", mod: "occ", skl: "scc" }[style];
  const crit = own ? 1 + (Math.min(100, 10 + v("cc") + v(own)) / 100) * (0.5 + v("cd") / 100) : 1;
  const share = { rng: 0.5, mel: 0.25 }[style] || 0; // how many hits land on a weak spot
  const weak = v("nows") ? 1 : 1 + share * (1 + v("ws") / 100);
  const speed = { rng: (1 + v("fr") / 100) * (1 + v("rl") / 400), mel: 1 + v("ms") / 100, mod: 1 + v("gen") / 100, skl: (1 + 1 / (1 - Math.min(80, v("cdn")) / 100)) / 2 }[style] || 1;
  return (1 + (v("all") + v(style)) / 100) * crit * weak * speed;
}
/** How a loadout does, in %. 100 = none of it. full: as if the archetypes are at level 10. */
function loRate(parts, prism, { style = loSet().style, needs = loNeeds(parts, style), frags = loFrags(), full = false } = {}) {
  const s = {};
  loArchAdd(s, parts, needs, style, full);
  for (const k of LO_WORN) if (parts[k]) loAdd(s, LO.items[parts[k]], needs);
  loFragAdd(s, frags);
  loPrismAdd(s, prism || [], needs);
  trAdd(s, parts);
  return 100 * loScore(s, style) / loScore({}, style);
}
/** The best amulet and rings out of a list of ids. fixed: the archetypes. */
function loBest(ids, prism, fixed = {}, opt = {}) {
  const style = opt.style || loSet().style, o = { needs: loNeeds(fixed, style), frags: loFrags(), ...opt, style };
  const base = loRate(fixed, prism, o);
  const useful = ids.filter((id) => LO.items[id] && !LO.risky.includes(id) && !bsUseless().includes(id) && loRate({ ...fixed, amulet: id }, prism, o) !== base);
  const rings = useful.filter((id) => DB.item.get(id).type === "ring"), amulets = useful.filter((id) => DB.item.get(id).type === "amulet");
  let best = { rate: 0, parts: {} };
  for (const amulet of [null, ...amulets]) {
    const parts = { ...fixed, amulet };
    for (let pass = 0; pass < 2; pass++) for (const slot of LO_RINGS) {
      let top = loRate({ ...parts, [slot]: null }, prism, o), pick = null;
      for (const id of rings) {
        if (LO_RINGS.some((r) => r !== slot && parts[r] === id)) continue;
        const r = loRate({ ...parts, [slot]: id }, prism, o);
        if (r > top + 1e-9) { top = r; pick = id; }
      }
      parts[slot] = pick;
    }
    const rate = loRate(parts, prism, o);
    if (rate > best.rate + 1e-9) best = { rate, parts };
  }
  return best;
}
// when upgrades add the same, or nothing we can count: what players take for it
const LO_FILL = {
  rng: [["Meta", "Munitions", "Gunfighter", "Sniper"], ["DamageReduction", "HealthPercent"]],
  mel: [["Warrior", "Meta", "Rogue", "Tank"], ["HealthPercent", "DamageReduction"]],
  mod: [["Mage", "Wizard", "Meta", "Flash", "Longevity"], ["DamageReduction", "HealthPercent"]],
  skl: [["Wizard", "Revitalize", "Meta", "Longevity", "Flash"], ["SkillDamage", "DamageReduction"]],
  sts: [["Revitalize", "Longevity", "Munitions", "Flash"], ["StatusDamage", "DamageReduction"]],
  tank: [["Tank", "Hulk", "Revitalize", "Cleric"], ["HealthFlat", "ArmorFlat"]],
};
/** The prism that fits best: four fusions, a single and a legendary. */
function loBestPrism(parts, style = loSet().style) {
  const segs = [], o = { style, needs: loNeeds(parts, style), frags: loFrags() }, [wantF, wantS] = LO_FILL[style];
  const liked = wantF.map((n) => XT.fusion.find((x) => x.name === n)).filter(Boolean), fus = [...liked, ...XT.fusion.filter((x) => !liked.includes(x))];
  const one = [...wantS.map((id) => PR.row.get(id)), ...XT.slots];
  const rate = (list) => loRate(parts, list.map((id) => [id, 10]), o), fits = (x) => !PR.clash(segs, x.id);
  for (const pool of [fus, fus, fus, fus, one]) {
    let top = rate(segs) + 0.01, pick = null;
    for (const x of pool) if (fits(x)) { const r = rate([...segs, x.id]); if (r > top + 0.001) { top = r; pick = x.id; } }
    if (pick) segs.push(pick);
  }
  for (const x of liked) if (segs.length < 5 && segs.filter((id) => PR.row.get(id).parts).length < 4 && fits(x)) segs.push(x.id);
  for (const x of one) if (segs.length < 5 && fits(x)) segs.push(x.id);
  let leg = "", top = rate(segs) + 0.01;
  for (const id in LO.legendary) if (rate([...segs, id]) > top) { top = rate([...segs, id]); leg = id; }
  return { segs, leg, parts: [...segs, ...(leg ? [leg] : [])].map((id) => [id, 10]) };
}
/** The three relic fragments you own that help most. */
function loBestFrags(parts, prism, style = loSet().style) {
  const mine = Object.entries(((P.prisms || {})[P.char] || {}).fragments || {}).filter(([fid]) => { const x = loFragOf(fid); return x && LO.prism[x.id]; });
  const out = [];
  for (let i = 0; i < 3; i++) {
    let top = loRate(parts, prism, { style, frags: out }) + 0.01, pick = null;
    for (const f of mine) if (!out.includes(f)) { const r = loRate(parts, prism, { style, frags: [...out, f] }); if (r > top) { top = r; pick = f; } }
    if (pick) out.push(pick);
  }
  return out;
}

// ---------------------------------------------------------------- what you wear
function loItem(game) {
  const g = game.toLowerCase();
  if (SAVE_MAP.items[g]) return SAVE_MAP.items[g];
  const m = /^(weapon|ring|amulet|trait|mod|relic_consumable|metagem)_(.+)$/.exec(g);
  const type = m && ({ relic_consumable: "relic", metagem: "mutator" }[m[1]] || m[1]);
  const hit = m && DB.items.find((i) => i.type === type && norm(i.name).replace(/[^a-z0-9]/g, "") === m[2].replace(/[^a-z0-9]/g, ""));
  return hit ? hit.id : "";
}
const LO_GAME = { 0: "long", 1: "hand", 3: "melee", 6: "amulet", 10: "relic", 12: "r0", 13: "r1", 14: "r2", 15: "r3", 21: "a0", 22: "a1" };
const loSaved = () => ((P.prisms || {})[P.char] || {}).worn || null;
function loWorn() {
  const w = loSaved(), parts = {};
  if (w) for (const x of w.items) { const slot = LO_GAME[x.slot], id = slot && (loItem(x.id) || (slot === "relic" ? loItem(x.id.replace(/^Consumable/, "Relic_Consumable")) : "")); if (id && DB.item.has(id)) parts[slot] = id; }
  return parts;
}
function loArmor() { // the sets your armor belongs to
  const w = loSaved();
  if (!w) return "";
  const sets = w.items.filter((x) => [5, 7, 8, 9].includes(x.slot)).map((x) => Object.keys(SAVE_MAP.sets).find((s) => SAVE_MAP.sets[s].includes(x.id.toLowerCase()))).filter(Boolean);
  return [...new Set(sets)].map((s) => (DB.item.get(s) || {}).name).filter(Boolean).join(" + ");
}
/** The prism that counts: the one in your relic. */
function loPrism() {
  const w = loSaved(), list = pbPrisms();
  return list.find((x) => w && x.id === w.prism) || list[0] || null;
}
const loadouts = () => (P.loadouts = P.loadouts || []);
const loCurrent = () => loadouts().find((x) => x.id === loSet().sel) || null;
function loParts() {
  const worn = loWorn(), l = loCurrent();
  if (!l) return worn;
  return { ...Object.fromEntries(LO_ARCH.map((k) => [k, worn[k]])), ...l.parts }; // a loadout from before archetypes counted
}
function loChange(slot, id) {
  let l = loCurrent();
  if (!l) { l = { id: uid(), name: `Loadout ${loadouts().length + 1}`, parts: { ...loWorn() } }; loadouts().push(l); loSet().sel = l.id; }
  l.parts = { ...loParts() };
  const group = [LO_RINGS, LO_ARCH].find((g) => g.includes(slot)) || [];
  if (id) for (const r of group) if (r !== slot && l.parts[r] === id) l.parts[r] = l.parts[slot]; // it moves over
  l.parts[slot] = id || null;
}

// ---------------------------------------------------------------- in words
const loPct = (x) => `${Math.round(x)}%`;
const loGain = (a, b) => { const d = Math.round(100 * (a / b - 1)); return `${d > 0 ? "+" : ""}${d}%`; };
const loWord = (style = loSet().style) => (style === "tank" ? "toughness" : "damage");
const loBonus = (b) => Object.entries(b).filter(([k]) => LO_STAT[k]).map(([k, v]) => (v < 0 && k === "dr" ? `${-v}% more damage taken` : v < 0 && k === "cdn" ? `${-v}% slower skills` : k === "dr" || k === "cdn" ? `${v}% ${LO_STAT[k]}` : `${v > 0 ? "+" : ""}${v}% ${LO_STAT[k]}`)).join(", ");
/** What an item or archetype does. Bonuses that aren't counted are dim. */
function loText(id, needs = loNeeds(), click = true) {
  const list = LO.items[id] || (LO.arch[id] && LO.arch[id].perk);
  return (list || []).map((e) => { const on = !e.need || needs.has(e.need); return `<span class="${on ? "" : "lo-off"}">${loBonus(e.b)}</span>${e.need ? ` ${loNeedChip(e.need, on, click)}` : ""}`; }).join(" · ");
}
const loStyleBar = () => `<div class="lo-styles">${LO_STYLES.map(([id, l, icon]) => `<button class="${loSet().style === id ? "on" : ""}" data-act="lo-style" data-id="${id}"><i>${icon}</i>${l}</button>`).join("")}</div>`;

// ---------------------------------------------------------------- the page
function viewLoadouts() {
  const cur = loCurrent(), parts = loParts(), p = loPrism(), prism = p ? p.parts : [], rate = loRate(parts, prism);
  return `${pageTabs("loadouts", "")}
    <div class="page-head"><div><h1>My loadout</h1><p>What you wear, how strong it is, and what would be better.</p></div></div>
    <div class="lo-top"><span class="muted">I fight with</span>${loStyleBar()}<span class="muted">against</span>${bsSelect()}</div>
    ${bsCard()}
    <div class="pb-goals"><button class="type-tab ${cur ? "" : "on"}" data-act="lo-sel" data-id="now">Wearing now</button>${loadouts().map((l) => `<button class="type-tab ${l === cur ? "on" : ""}" data-act="lo-sel" data-id="${l.id}">${esc(l.name)}</button>`).join("")}</div>
    <div class="lo-grid">
      <aside class="panel lo-side">${loSide(parts, prism, rate)}</aside>
      <section class="panel">
        <div class="row">${cur ? `<input class="pb-name" value="${esc(cur.name)}" data-lo="name" maxlength="40" title="Name of this loadout" />` : `<h2>Wearing now</h2>`}<span class="spacer"></span>${cur ? `<button class="btn tiny ghost" data-act="lo-delete">Delete</button>` : ""}</div>
        <div class="lo-rate"><b>${loPct(rate)}</b><span>${loWord()}, where 100% is wearing nothing at all</span></div>
        <div class="lo-slots">${LO_SLOTS.map(([slot, label]) => loSlot(slot, label, parts, prism, rate)).join("")}</div>
        ${loFrags().length ? `<p class="dim pb-note">Fragments in your relic: ${loFrags().map(([f, lv]) => `${esc((loFragOf(f) || { frag: xtWords(f) }).frag)} ${lv}`).join(", ")}</p>` : ""}
        ${!cur && loArmor() ? `<p class="dim pb-note">Armor: ${esc(loArmor())}</p>` : ""}
        ${loTraitsLine(parts)}
        ${!loSaved() ? `<p class="dim pb-note">Read your game save to see what you're wearing. Or click a slot and choose.</p>` : ""}
      </section>
      <section class="panel">${loAdvice(parts, p, rate)}</section>
    </div>
    ${xtFold("lo-how", "How this is counted", `<ul class="pb-help"><li>It's an estimate to compare with, not the exact numbers in game. It adds up your damage, crits, weak spots and speed.</li><li>Half of your shots, and a quarter of your melee hits, count as weak spot hits. Your weapon has 10% crit chance of its own.</li>
      <li>Archetypes, rings, amulets, relic fragments, your prism and your traits (health, damage taken, mod power, skill cooldowns) are counted. Weapons, mutators, mods, relics and armor aren't yet.</li><li>The numbers come from wikis and guides, so one may be out of date. The gun numbers are from when the game came out.${LO.unknown.length ? ` Not known yet: ${LO.unknown.map((id) => esc((DB.item.get(id) || { name: id }).name)).join(", ")}.` : ""}</li></ul>`)}`;
}
/** Left side: what happens in your fights. The number is what it adds to the loadout you're looking at. */
function loSide(parts, prism, rate) {
  const set = loSet(), needs = loNeeds(parts), gives = loGives(parts);
  const row = (k) => {
    const none = loOff().includes(k), by = gives[k], auto = set.style === "mel" && ["melee", "close"].includes(k), locked = none || by || auto, on = needs.has(k), other = new Set(needs);
    if (on) other.delete(k); else other.add(k);
    const r = loRate(parts, prism, { needs: other }), d = Math.round(100 * (on ? rate / r - 1 : r / rate - 1));
    const why = none ? "doesn't count at this boss" : by ? `by your ${DB.item.get(by).name}` : auto ? "you fight with melee" : "";
    return `<button class="lo-need ${on ? "on" : ""}" data-act="lo-need" data-id="${k}" ${locked ? "disabled" : ""}><i>${LO_ICON[k]}</i><span>${LO.needs[k]}${why ? `<small>${esc(why)}</small>` : ""}</span>${d && !none ? `<em>${d > 0 ? "+" : ""}${d}%</em>` : ""}<u></u></button>`;
  };
  return `<header><h2>Your fights</h2><b>${needs.size} on</b></header><p>Some items only work at certain moments. Turn on what fits how you play.</p>
    <div class="lo-fights">${[LO_GROUPS.slice(0, 2), LO_GROUPS.slice(2)].map((half) => `<div class="lo-half">${half.map(([title, list]) => `<div class="lo-group"><div class="section-title">${title}</div>${list.map(row).join("")}</div>`).join("")}</div>`).join("")}</div>`;
}
function loSlot(slot, label, parts, prism, rate) {
  const it = parts[slot] && DB.item.get(parts[slot]), arch = LO_ARCH.includes(slot);
  const counts = arch || LO_WORN.includes(slot), a = arch && it && LO.arch[it.id];
  const gain = it && counts ? loGain(rate, loRate({ ...parts, [slot]: null }, prism)) : "";
  const gun = it && LO.guns[it.id], lv = arch && it ? loLevel(it.id) : undefined;
  const sub = it ? a ? `${loText(it.id)}${slot === "a0" ? `<br>${esc(a.primeText)}` : ""}` : counts ? loText(it.id) || "No damage bonus" : gun ? loGun(gun) : "" : "";
  return `<div class="lo-slot ${it ? "" : "none"}" data-act="lo-pick" data-id="${slot}">${it ? thumb(it) : `<div class="thumb"></div>`}<div><small>${label}</small><b>${it ? esc(it.name) : "Nothing"}${lv !== undefined && lv < 10 ? ` <span class="pill">level ${lv}</span>` : ""}</b>${sub ? `<span>${sub}</span>` : ""}</div>${gain && gain !== "0%" ? `<em class="${gain[0] === "-" ? "bad" : ""}">${gain}</em>` : ""}${it && !owned(it.id) ? `<span class="pill">not yet</span>` : ""}</div>`;
}
/** One line with the traits that count, linking to the Traits tab. */
function loTraitsLine(parts) {
  const spent = trSpent(), list = Object.keys(TR.info).map((id) => [id, trLevel(id, parts, spent)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  if (!list.length) return "";
  return `<p class="dim pb-note">Traits: ${list.slice(0, 8).map(([id, v]) => `${esc(DB.item.get(id).name)} ${v}`).join(", ")}${list.length > 8 ? ` and ${list.length - 8} more` : ""} · <a class="lk" data-act="go" data-href="#/loadouts/traits">Change</a></p>`;
}
const loGun = ([dmg, rps, mag]) => `${dmg} damage · ${rps} shots a second · ${mag === 1 ? "single shot" : `${mag} in the magazine`}`;

/** Right side: better things you own, your prism, and what's worth getting. */
function loAdvice(parts, p, rate) {
  const prism = p ? p.parts : [], arch = Object.fromEntries(LO_ARCH.map((k) => [k, parts[k]])), word = loWord(), out = [];
  const best = loBest(loMine(), prism, arch);
  const now = LO_WORN.map((r) => parts[r]).filter(Boolean), want = LO_WORN.map((r) => best.parts[r]).filter(Boolean);
  const off = now.filter((id) => !want.includes(id)), on = want.filter((id) => !now.includes(id)).map((id) => DB.item.get(id));
  const better = best.rate > rate * 1.005 && on.length;
  out.push(["Wear this", better ? `<div class="lo-swap">${on.map((it) => `<div data-act="item" data-id="${it.id}">${thumb(it)}<div><b>${esc(it.name)}</b><span>${loText(it.id)}</span></div></div>`).join("")}</div>
      ${off.length ? `<p class="dim pb-note">Take off: ${off.map((id) => esc(DB.item.get(id).name)).join(", ")}</p>` : ""}
      <div class="row lo-do"><button class="btn small primary" data-act="lo-best">Make this a loadout</button><span class="pb-good">${loPct(rate)} → ${loPct(best.rate)} ${word}</span></div>`
    : `<p class="pb-good">✓ These are the best rings and amulet you own for this.</p>`]);
  const base = better ? { ...parts, ...best.parts } : parts, baseRate = better ? best.rate : rate;

  const frags = loBestFrags(base, prism), fragRate = loRate(base, prism, { frags });
  if (loSaved() && frags.length && fragRate > baseRate * 1.01) out.push(["Put these fragments in your relic", `<p>${frags.map(([f, lv]) => `<b>${esc(loFragOf(f).frag)}</b> <span class="dim">level ${lv}</span>`).join(" · ")}</p><span class="pb-good">${loPct(baseRate)} → ${loPct(fragRate)} ${word}</span>`]);

  const ideal = loBestPrism(base), idealRate = loRate(base, ideal.parts), has = new Set(prism.map(([id]) => id));
  const same = ideal.segs.every((id) => has.has(id)) && (!ideal.leg || has.has(ideal.leg));
  if (idealRate > baseRate * 1.005 || same) out.push(["Make a better prism", same ? `<p class="pb-good">✓ Your prism is the best one for this.</p>`
    : `<p><b>${ideal.segs.map((id) => esc(pbName(id))).join(" + ")}</b>${ideal.leg ? `, with ${esc(xtPart(ideal.leg))}` : ""}</p>
      <div class="row lo-do"><button class="btn small" data-act="lo-prism">Show me how</button><span class="pb-good">${loPct(baseRate)} → ${loPct(idealRate)} ${word}</span></div>`]);

  const get = Object.keys(LO.items).filter((id) => DB.item.has(id) && !owned(id) && !LO.risky.includes(id) && !bsUseless().includes(id) && dlcOn(DB.item.get(id))).map((id) => {
    const slots = DB.item.get(id).type === "amulet" ? ["amulet"] : LO_RINGS;
    return { it: DB.item.get(id), rate: Math.max(...slots.map((s) => loRate({ ...base, [s]: id }, prism))) };
  }).filter((x) => x.rate > baseRate * 1.005).sort((a, b) => b.rate - a.rate).slice(0, 5);
  out.push(["Worth getting", get.length ? `<div class="lo-get">${get.map(({ it, rate: r }) => `<div data-act="item" data-id="${it.id}">${thumb(it)}<div><b>${esc(it.name)}</b><span>${loText(it.id)}</span><span class="dim">${xtReward(it.id) ? `${xtRewardPill(it.id)} ${esc(xtRewardText(it.id))}` : `${esc(DB.world.get(it.world).world.name)} · ${esc((DB.loc.get(it.sources[0].loc) || {}).name || "")}`}</span></div><em>${loGain(r, baseRate)}</em><button class="btn tiny ghost" data-act="lo-hunt" data-id="${it.id}" title="${P.wanted[it.id] ? "On your hunt list" : "Add to your hunt list"}">${P.wanted[it.id] ? "★" : "☆"}</button></div>`).join("")}</div>`
    : `<p class="pb-good">✓ No ring or amulet you're missing would make this better.</p>`]);

  const left = trEarned() - trCost(trSpent(), parts);
  if (trKnown() && left > 0) out.push(["Spend your trait points", `<p>You have <b>${plural(left, "trait point")}</b> left.</p><div class="row lo-do"><button class="btn small" data-act="go" data-href="#/loadouts/traits">Show me where</button></div>`]);
  const pair = loPairs()[0];
  if (pair && pair.rate > idealRate * 1.03 && LO_ARCH.some((k) => parts[k] !== pair.a0 && parts[k] !== pair.a1)) out.push(["Another pair of archetypes", `<p><b>${esc(DB.item.get(pair.a0).name)} + ${esc(DB.item.get(pair.a1).name)}</b> fits ${loStyleName(loSet().style).toLowerCase()} better.</p>
      <div class="row lo-do"><button class="btn small" data-act="go" data-href="#/loadouts/builds">See builds</button><span class="pb-good">${loPct(baseRate)} → ${loPct(pair.rate)} ${word}</span></div>`]);
  return `<h2>How to get stronger</h2><div class="lo-adv">${out.map(([t, html], i) => `<div><h3><i>${i + 1}</i>${t}</h3>${html}</div>`).join("")}</div>`;
}

// ---------------------------------------------------------------- builds: two archetypes that fit together
const loReady = () => Object.keys(LO.arch).filter((id) => loLevel(id) === 10);
const loOnlyMine = () => loReady().length > 1 && loSet().mine !== false;
/** The best pairs for how you fight, best first, with the gear you own. */
let loPairsHad = null;
function loPairs() {
  const style = loSet().style, p = loPrism(), prism = p ? p.parts : [], only = loOnlyMine(), mine = loMine();
  const key = JSON.stringify([P.char, style, loSet().needs, loSet().boss, only, mine.length, prism, loFrags(), P.settings.dlc, loReady(), trSpent()]);
  if (loPairsHad && loPairsHad.key === key) return loPairsHad.list;
  const ids = (only ? loReady() : Object.keys(LO.arch)).filter((id) => DB.item.has(id) && dlcOn(DB.item.get(id))), list = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const like = (id) => LO.arch[id].first[style] || 0, rate = (a0, a1) => loRate({ a0, a1 }, prism, { full: true });
    const x = rate(ids[i], ids[j]), y = rate(ids[j], ids[i]), turn = y > x + 0.5 || (Math.abs(x - y) <= 0.5 && like(ids[j]) > like(ids[i]));
    list.push({ a0: turn ? ids[j] : ids[i], a1: turn ? ids[i] : ids[j], bare: Math.max(x, y) + like(ids[i]) + like(ids[j]) });
  }
  const top = list.sort((a, b) => b.bare - a.bare).slice(0, 14);
  for (const x of top) { const b = loBest(mine, prism, { a0: x.a0, a1: x.a1 }, { full: true }); x.parts = b.parts; x.rate = b.rate; }
  top.sort((a, b) => b.rate - a.rate);
  loPairsHad = { key, list: top };
  return top;
}
function viewBuilds() {
  const style = loSet().style, list = loPairs().slice(0, 6), ready = loReady();
  const now = loRate(loParts(), (loPrism() || { parts: [] }).parts);
  const prisms = [...new Set(list.map((x) => loPrismText(loBestPrism(x.parts, style))))], same = prisms.length === 1;
  return `${pageTabs("loadouts", "builds")}
    <div class="page-head"><div><h1>Builds</h1><p>Which two archetypes work well together, and what to wear with them.</p></div></div>
    <div class="lo-top"><span class="muted">I fight with</span>${loStyleBar()}<span class="muted">against</span>${bsSelect()}
      ${ready.length > 1 ? `<label class="sv-check lo-mine"><input type="checkbox" data-lo="mine" ${loOnlyMine() ? "checked" : ""}/> Only archetypes I've leveled to 10 (${ready.length})</label>` : ""}</div>
    ${bsCard()}
    <div class="bd-grid">${list.map((x, i) => loBuild(x, i, now, !same)).join("")}</div>
    <section class="panel bd-all"><h3>Good with all of these</h3>${same ? `<p><b>Prism:</b> ${esc(prisms[0])} <button class="btn tiny" data-act="lo-prism">Show me how</button></p>` : ""}<p><b>Traits first:</b> ${LO.traits[style].slice(0, 6).map((t) => esc(DB.item.get(t).name)).join(", ")}</p></section>
    <p class="dim pb-note">Compared with the ${loPct(now)} of the loadout you're looking at now, with the rings and amulets you own and your own prism. It's an estimate: how well you play it counts too.</p>`;
}
const LO_GIVES = { status: "puts a status effect on enemies", summon: "brings minions", shield: "gives you a shield", bulwark: "gives you Bulwark", haste: "gives you Haste", ally: "draws the enemies away from you" };
const loPrismText = (x) => x.segs.map(pbName).join(" + ") + (x.leg ? `, with ${xtPart(x.leg)}` : "");
/** prism: show it here, because it's not the same for every pair. */
function loBuild(x, i, now, prism) {
  const style = loSet().style, gives = loGives(x), gear = LO_WORN.map((k) => x.parts[k]).filter(Boolean), ideal = loBestPrism(x.parts, style);
  const who = (id, first) => { const a = LO.arch[id], it = DB.item.get(id), lv = loLevel(id), sk = a.skill[style] || a.any;
    return `<div class="bd-who">${thumb(it)}<div><b>${esc(it.name)}</b>${first ? ` <span class="pill rec-pill">put first</span>` : ""}${!owned(id) ? ` <span class="pill">not unlocked yet</span>` : lv !== undefined && lv < 10 ? ` <span class="pill">level ${lv} now</span>` : ""}
      <span>${loText(id, loNeeds(x))}</span>${first ? `<span>${esc(a.primeText)}.</span>` : ""}<span>Skill: <b>${esc(sk[0])}</b>, ${esc(sk[1])}.</span></div></div>`; };
  // gear that only works because of the archetypes
  const fits = gear.filter((id) => (LO.items[id] || []).some((e) => e.need && gives[e.need]));
  const groups = [...new Set(fits.map((id) => LO.items[id].find((y) => y.need && gives[y.need]).need))];
  const combo = groups.map((n) => `<p class="bd-combo">⚭ <b>${fits.filter((id) => LO.items[id].find((y) => y.need && gives[y.need]).need === n).map((id) => esc(DB.item.get(id).name)).join(" and ")}</b> ${LO_GIVES[n] ? `because your ${esc(DB.item.get(gives[n]).name)} ${LO_GIVES[n]}` : `thanks to your ${esc(DB.item.get(gives[n]).name)}`}.</p>`).join("");
  return `<section class="panel bd ${i ? "" : "best"}" style="--parts:${prism ? 9 : 7}"><header><h2>${esc(DB.item.get(x.a0).name)} + ${esc(DB.item.get(x.a1).name)}</h2>${i ? "" : `<span class="pill rec-pill">best for this</span>`}<span class="spacer"></span><b class="bd-rate">${loPct(x.rate)}</b></header>
    ${who(x.a0, true)}${who(x.a1, false)}
    <div class="bd-combos">${combo}</div>
    <div class="section-title">Wear</div><div class="xt-needs">${gear.map((id) => `<span class="bd-gear" data-act="item" data-id="${id}" title="${esc(DB.item.get(id).name)}">${thumb(DB.item.get(id))}${esc(DB.item.get(id).name)}</span>`).join("")}</div>
    ${prism ? `<div class="section-title">Prism</div><div>${esc(loPrismText(ideal))}</div>` : ""}
    <div class="row lo-do"><button class="btn small ${i ? "" : "primary"}" data-act="lo-build" data-id="${x.a0}:${x.a1}">Make this a loadout</button><span class="${x.rate > now * 1.005 ? "pb-good" : "dim"}">${loPct(now)} → ${loPct(x.rate)} ${loWord()}</span></div></section>`;
}

function loPicker(slot) {
  const label = LO_SLOTS.find(([s]) => s === slot)[1], parts = loParts(), prism = (loPrism() || { parts: [] }).parts, ring = LO_RINGS.includes(slot), arch = LO_ARCH.includes(slot), counts = ring || arch || slot === "amulet";
  const fits = (it) => arch ? it.type === "archetype" : ring ? it.type === "ring" : slot === "amulet" ? it.type === "amulet" : slot === "relic" ? it.type === "relic" : it.type === "weapon" && it.sub === label.replace("Long gun", "Long Gun").replace("Handgun", "Hand Gun");
  const rate = loRate(parts, prism);
  const list = visibleItems().filter((it) => slot === "melee" ? it.type === "weapon" && /^Melee/.test(it.sub || "") : fits(it)).map((it) => ({ it, r: counts ? loRate({ ...parts, [slot]: it.id }, prism, { full: arch }) : 0 }))
    .sort((a, b) => Number(owned(b.it.id)) - Number(owned(a.it.id)) || Math.round(10 * (b.r - a.r)) || a.it.name.localeCompare(b.it.name));
  openModal(`<h2>${label}</h2><input type="search" class="pb-find" data-pb="find" placeholder="Search…" />
    <div class="lo-filter">
      <div class="seg">${[["", "All"], ["have", "I have"], ["miss", "Not yet"]].map(([k, l]) => `<button class="${loUi.own === k ? "on" : ""}" data-act="lo-own" data-id="${k}">${l}</button>`).join("")}</div>
      ${counts && !arch ? `${Object.entries(LO_KINDS).map(([k, [l]]) => `<button class="type-tab ${loUi.kind === k ? "on" : ""}" data-act="lo-kind" data-id="${k}">${l}</button>`).join("")}<button class="type-tab ${loUi.now ? "on" : ""}" data-act="lo-now" title="Only items that work with what's turned on under Your fights">Works in my fights</button>` : ""}<button class="type-tab ${loUi.reward ? "on" : ""}" data-act="lo-reward" title="For finishing the campaign, or with a Hardcore character" ${arch ? "hidden" : ""}>Campaign rewards</button>
    </div>
    <div class="pb-opts">${parts[slot] ? `<button class="pb-opt" data-act="lo-put" data-slot="${slot}" data-id="" data-find=""><span><b>Nothing</b></span></button>` : ""}${list.map(({ it, r }) => `<button class="pb-opt lo-opt" data-act="lo-put" data-slot="${slot}" data-id="${it.id}" data-find="${esc((it.name + " " + (LO.items[it.id] || []).flatMap((e) => Object.keys(e.b).map((k) => LO_STAT[k] || "")).join(" ")).toLowerCase())}" data-own="${owned(it.id) ? 1 : ""}" data-kinds="${loKinds(it.id)}" data-reward="${xtReward(it.id) ? 1 : ""}" data-now="${counts && loActive(it.id) ? 1 : ""}">${thumb(it)}<span><b>${esc(it.name)} ${xtRewardPill(it.id)}</b>${!counts && LO.guns[it.id] ? `<small>${loGun(LO.guns[it.id])}</small>` : ""}${counts ? `<small>${loText(it.id, loNeeds(), false) || (LO.unknown.includes(it.id) ? "Not known yet" : "No damage bonus")}</small>` : ""}${owned(it.id) ? "" : `<em>${xtUnlocked(it.id) ? esc(xtRewardText(it.id)) : "You don't have this yet"}</em>`}</span>${counts && parts[slot] !== it.id && Math.abs(r - rate) > rate * 0.005 ? `<u class="${r < rate ? "bad" : ""}">${loGain(r, rate)}</u>` : parts[slot] === it.id ? `<u class="dim">on</u>` : ""}</button>`).join("")}</div>`);
  $(".pb-find").focus();
  loFilter(counts && !arch);
}
// the filters of the item picker, remembered while the app is open
const loUi = { own: "", kind: "", now: false, reward: false };
const LO_KINDS = { dmg: ["Damage", ["all", "rng", "mel", "mod", "skl", "sts"]], crit: ["Crits", ["cc", "cd", "mcc"]], weak: ["Weak spots", ["ws"]], speed: ["Attack speed", ["fr", "ms", "rl"]], power: ["Mods and skills", ["mod", "skl", "gen", "cdn"]], def: ["Staying alive", ["dr", "hp"]] };
const loKinds = (id) => Object.keys(LO_KINDS).filter((k) => (LO.items[id] || []).some((e) => Object.entries(e.b).some(([s, v]) => v > 0 && LO_KINDS[k][1].includes(s)))).join(" ");
const loActive = (id, needs = loNeeds()) => (LO.items[id] || []).some((e) => !e.need || needs.has(e.need));
function loFilter(counts = !!$(".lo-filter [data-act=lo-kind]")) {
  const q = $(".pb-find").value.trim().toLowerCase().split(/\s+/), kind = counts && loUi.kind, now = counts && loUi.now;
  let n = 0;
  document.querySelectorAll("#modalBody .lo-opt").forEach((o) => {
    const d = o.dataset;
    o.hidden = !(q.every((w) => d.find.includes(w)) && (!loUi.own || !!d.own === (loUi.own === "have")) && (!kind || d.kinds.split(" ").includes(kind)) && (!now || d.now) && (!loUi.reward || d.reward || !document.querySelector(".lo-filter [data-act=lo-reward]:not([hidden])")));
    if (!o.hidden) n++;
  });
  let none = $("#modalBody .lo-none");
  if (!none) { none = document.createElement("p"); none.className = "empty lo-none"; none.textContent = "Nothing matches."; $("#modalBody").append(none); }
  none.hidden = n > 0;
  document.querySelectorAll(".lo-filter [data-act]").forEach((b) => b.classList.toggle("on", b.dataset.act === "lo-own" ? b.dataset.id === loUi.own : b.dataset.act === "lo-kind" ? b.dataset.id === loUi.kind : b.dataset.act === "lo-reward" ? loUi.reward : loUi.now));
}
/** A loadout with the best items filled in; a ring is never in it twice. */
function loFill(parts, best) {
  const fill = { ...parts, ...Object.fromEntries(Object.entries(best).filter(([, v]) => v)) };
  for (const s of LO_RINGS) if (fill[s] && LO_RINGS.some((x) => x < s && fill[x] === fill[s])) fill[s] = null;
  return fill;
}
function loNew(name, parts) {
  let n = 1, free = name;
  while (loadouts().some((l) => l.name === free)) free = `${name} ${++n}`;
  const l = { id: uid(), name: free, parts };
  loadouts().push(l); loSet().sel = l.id;
}
document.addEventListener("input", (e) => { if (e.target.matches(".pb-find") && $(".lo-filter")) loFilter(); });

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=lo-]");
  if (!el) return;
  const { act, id } = el.dataset, set = loSet(), done = () => { save(); render(); };
  if (act === "lo-style") { set.style = id; done(); }
  else if (act === "lo-sel") { set.sel = id; done(); }
  else if (act === "lo-need") { set.needs = set.needs.includes(id) ? set.needs.filter((x) => x !== id) : [...set.needs, id]; done(); }
  else if (act === "lo-own") { loUi.own = id; loFilter(); }
  else if (act === "lo-kind") { loUi.kind = loUi.kind === id ? "" : id; loFilter(); }
  else if (act === "lo-reward") { loUi.reward = !loUi.reward; loFilter(); }
  else if (act === "lo-now") { loUi.now = !loUi.now; loFilter(); }
  else if (act === "lo-pick") loPicker(id);
  else if (act === "lo-put") { loChange(el.dataset.slot, id); closeModal(); done(); }
  else if (act === "lo-best") {
    const parts = loParts(), best = loBest(loMine(), (loPrism() || { parts: [] }).parts, Object.fromEntries(LO_ARCH.map((k) => [k, parts[k]]))).parts;
    const l = loCurrent(), fill = loFill(parts, best);
    if (l) l.parts = fill; else loNew(`Best for ${loStyleName(set.style).toLowerCase()}`, fill);
    done();
  }
  else if (act === "lo-build") {
    const [a0, a1] = id.split(":"), x = loPairs().find((y) => y.a0 === a0 && y.a1 === a1), name = `${DB.item.get(a0).name} + ${DB.item.get(a1).name}`;
    loNew(name, { ...loFill(loParts(), x.parts), a0, a1 });
    save(); location.hash = "#/loadouts"; toast(`Saved as ${name}`);
  }
  else if (act === "lo-delete") { const l = loCurrent(); if (!confirm(`Delete “${l.name}”?`)) return; P.loadouts = loadouts().filter((x) => x !== l); set.sel = "now"; done(); }
  else if (act === "lo-hunt") { e.stopPropagation(); if (P.wanted[id]) delete P.wanted[id]; else P.wanted[id] = true; done(); toast(P.wanted[id] ? "Added to your hunt list" : "Removed from your hunt list"); }
  else if (act === "lo-prism") { pbChoose(set.style); save(); location.hash = "#/loadouts/prism"; }
});
document.addEventListener("change", (e) => { if (e.target.dataset && e.target.dataset.lo === "mine") { loSet().mine = e.target.checked; save(); render(); return; } if (e.target.dataset && e.target.dataset.lo === "name") { loCurrent().name = e.target.value.trim() || "Loadout"; save(); render(); } });
