// Checks the world data for broken references. Run: npm run check
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "..", "data", "worlds");
let errors = 0;
const allIds = new Map(); // item id -> file, ids must be unique across worlds
const allOther = new Map(); // location/choice/storyline ids, also unique across worlds
const err = (m) => { errors++; console.error("  ✗ " + m); };

const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js"));
const everyItem = new Set(files.flatMap((f) => require(path.join(dir, f)).items.map((i) => i.id)));
for (const f of files) {
  const w = require(path.join(dir, f));
  console.log(`${f}: ${w.items.length} items, ${w.locations.length} locations, ${w.choices.length} choices, ${(w.puzzles || []).length} puzzles`);
  const ids = (arr, label) => {
    const s = new Set();
    for (const x of arr) { if (s.has(x.id)) err(`duplicate ${label} id ${x.id}`); s.add(x.id); }
    return s;
  };
  const locs = ids(w.locations, "location");
  for (const x of [...w.locations, ...w.choices, ...w.storylines]) { if (allOther.has(x.id)) err(`id ${x.id} also used in ${allOther.get(x.id)}`); allOther.set(x.id, f); }
  const items = ids(w.items, "item");
  for (const it of w.items) { if (allIds.has(it.id)) err(`item id ${it.id} also used in ${allIds.get(it.id)}`); allIds.set(it.id, f); }
  const stories = ids(w.storylines, "storyline");
  const choices = new Map(w.choices.map((c) => [c.id, c]));
  for (const s of w.storylines) if (!locs.has(s.start)) err(`storyline ${s.id}: unknown start ${s.start}`);
  const TYPES = ["weapon", "armor", "ring", "amulet", "relic", "mutator", "mod", "trait", "archetype"];

  for (const s of w.storylines) {
    for (const z of s.zones) if (!locs.has(z)) err(`storyline ${s.id}: unknown zone ${z}`);
    for (const z of s.worldEvents) if (!locs.has(z)) err(`storyline ${s.id}: unknown world event ${z}`);
  }
  for (const l of w.locations) {
    for (const s of l.storylines) if (!stories.has(s)) err(`location ${l.id}: unknown storyline ${s}`);
    if (l.within && !locs.has(l.within)) err(`location ${l.id}: unknown parent ${l.within}`);
  }
  for (const c of w.choices) {
    for (const l of c.locs) if (!locs.has(l)) err(`choice ${c.id}: unknown location ${l}`);
    if (c.after && !everyItem.has(c.after)) err(`choice ${c.id}: unknown item after ${c.after}`);
    for (const l of c.alsoLocs || []) if (!locs.has(l)) err(`choice ${c.id}: unknown location ${l} in alsoLocs`);
    for (const o of c.options) for (const g of o.gives) if (!items.has(g)) err(`choice ${c.id}/${o.id}: unknown item ${g}`);
  }
  for (const p of w.puzzles || []) {
    if (!locs.has(p.loc)) err(`puzzle ${p.id}: unknown location ${p.loc}`);
    for (const r of p.rewards || []) if (!everyItem.has(r)) err(`puzzle ${p.id}: unknown reward ${r}`);
    if (!(p.steps || []).length) err(`puzzle ${p.id}: no steps`);
  }
  for (const it of w.items) {
    if (!TYPES.includes(it.type)) err(`item ${it.id}: bad type ${it.type}`);
    if (!it.sources || !it.sources.length) err(`item ${it.id}: no sources`);
    for (const s of it.sources || []) {
      if (!locs.has(s.loc)) err(`item ${it.id}: unknown location ${s.loc}`);
      for (const n of s.needs || []) if (!everyItem.has(n)) err(`item ${it.id}: unknown need ${n}`);
      if (s.comesWith && !items.has(s.comesWith)) err(`item ${it.id}: unknown comesWith ${s.comesWith}`);
      for (const l of s.alsoLocs || []) if (!locs.has(l)) err(`item ${it.id}: unknown alsoLoc ${l}`);
      for (const l of s.anyLocs || []) if (!locs.has(l)) err(`item ${it.id}: unknown anyLoc ${l}`);
      for (const l of s.inside || []) if (!locs.has(l)) err(`item ${it.id}: unknown inside ${l}`);
      if (s.choice) {
        const [cid, oid] = s.choice.split(":");
        const c = choices.get(cid);
        if (!c) err(`item ${it.id}: unknown choice ${cid}`);
        else if (!c.options.find((o) => o.id === oid)) err(`item ${it.id}: unknown option ${s.choice}`);
        else if (!c.options.find((o) => o.id === oid).gives.includes(it.id)) err(`item ${it.id}: option ${s.choice} doesn't list it in gives`);
      }
    }
  }
}
console.log(errors ? `\n${errors} problem(s) found.` : "\nAll good.");
process.exit(errors ? 1 : 0);
