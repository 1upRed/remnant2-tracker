"use strict";
/* "Read my save": fills in your run and ticks the items you own from the Remnant 2 save files.
   Reading the files themselves happens in save-reader.js; the game's names are translated in save-map.js.
   Only reads: the save files are never changed. */
const SV = { files: null, profile: null, slot: 0, worlds: new Map(), opt: null, busy: false };
const svKey = (t) => norm(t).normalize("NFD").replace(/[^a-z0-9]/g, "").replace(/^the/, "");
const WORLD_DROPS = new Set(SAVE_MAP.worldDrops);

// ---------------------------------------------------------------- getting the files
// [{ name, mtime, data }] from the app, or from files the player picks
async function svFindFiles() {
  if (!(window.runCompass && window.runCompass.readSave)) return null;
  const r = await window.runCompass.readSave().catch(() => null);
  return r && r.files && r.files.length ? r.files : null;
}
function svPickFiles() {
  return new Promise((resolve) => {
    const inp = document.createElement("input");
    inp.type = "file"; inp.multiple = true; inp.accept = ".sav";
    inp.oncancel = () => resolve(null);
    inp.onchange = async () => resolve(await Promise.all([...inp.files].map(async (f) => ({ name: f.name, mtime: f.lastModified, data: new Uint8Array(await f.arrayBuffer()) }))));
    inp.click();
  });
}
const svFile = (name) => SV.files.find((f) => f.name.toLowerCase() === name);

// Reads the profile and the world of every character. Files that didn't change aren't read again.
const svCache = new Map();
async function svLoad(files) {
  SV.files = files;
  if (files.some((f) => /\.json$/i.test(f.name))) throw new Error("That's a progress.json, Run Compass's own file. Use “Import progress.json” for that one. Here you need the game's .sav files.");
  const prof = svFile("profile.sav");
  if (!prof) throw new Error("profile.sav isn't among these files. Pick profile.sav together with the save_0.sav, save_1.sav… files.");
  const profile = SaveReader.characters(await SaveReader.parse(prof.data));
  if (!profile.characters.length) throw new Error("There's no character in this save yet.");
  const worlds = new Map(), broken = [];
  for (const c of profile.characters) {
    const f = svFile(`save_${c.slot}.sav`);
    if (!f) continue;
    const id = `${f.mtime}:${f.data.length}`, had = svCache.get(c.slot);
    if (had && had.id === id) { worlds.set(c.slot, had.w); continue; }
    try {
      const w = SaveReader.world(await SaveReader.parse(f.data));
      w.mtime = f.mtime;
      svCache.set(c.slot, { id, w });
      worlds.set(c.slot, w);
    } catch (err) { console.warn(f.name, err); broken.push(c.slot); worlds.set(c.slot, { error: err.message }); }
  }
  SV.profile = profile; SV.worlds = worlds;
  xtFromSave(profile);
  delete P.settings.fresh;
  P.settings.saveRead = true; // from now on we may follow the game, also before a character is picked
  svLast = Math.max(prof.mtime, ...[...worlds.values()].map((w) => w.mtime || 0));
  return broken;
}

/** fix: opened from "Fix these…" on the Characters page, so show the window there instead of going to that page */
async function svOpen(pick, fix = false) {
  if (P.char === "m" && !pick) { location.hash = "#/characters"; return; } // first pick which character
  if (SV.busy) { if (!SV.live) return; while (SV.busy) await new Promise((r) => setTimeout(r, 100)); } // a live update is nearly done
  SV.busy = true;
  try {
    const files = pick ? await svPickFiles() : await svFindFiles();
    if (!files) { if (!pick) svHelp(); return; }
    await svLoad(files);
    if (P.char === "m" || !chFromGame(P.char) || (!fix && /^#\/characters/.test(location.hash))) { closeModal(); location.hash = "#/characters"; render(); return; }
    svSetup(chSlot(P.char));
    svModal();
  } catch (err) {
    console.error(err);
    svHelp(err.message);
  } finally { SV.busy = false; }
}

function svSetup(slot) {
  SV.slot = slot;
  const w = SV.worlds.get(slot);
  SV.opt = { items: true, untick: false, campaign: !!(w && w.campaign), adventure: !!(w && w.adventure), target: {} };
  for (const mode of ["campaign", "adventure"]) if (SV.opt[mode]) SV.opt.target[mode] = svMatch(mode);
}

// ---------------------------------------------------------------- translating
const svPlace = (world, name) => [...DB.loc.values()].find((l) => l.world === world && [l.name, ...(l.aka || [])].some((n) => svKey(n) === svKey(name)));

/** One rolled world from the save -> Run Compass world, storyline, places and world drops. */
function svWorld(w, mode) {
  let story = SAVE_MAP.stories[w.story] || (w.part === "RootEarth" ? "root-campaign" : "");
  const world = DB.worlds.find((x) => x.storylines.some((s) => s.id === story));
  if (!world) return { unknown: w.story || w.category || w.part };
  const wid = world.world.id, st = world.storylines.find((s) => s.id === story);
  const fits = (id) => { const l = DB.loc.get(id); return l && l.world === wid && l.storylines.includes(story); };
  const out = { world: wid, story, name: st.name, dlc: st.dlc, visited: w.visited, locs: new Set(), hidden: new Set(), inside: {}, host: {}, closed: {}, done: new Set(), choices: {}, drops: [], pick: {}, unknown: [], finished: w.storyDone, been: new Set(), busy: new Set(), took: [] };
  out.took = (w.took || []).map((x) => SAVE_MAP.items[x.toLowerCase()]).filter((x) => DB.item.has(x));
  if (wid === "labyrinth" && w.visited) for (const z of st.zones) out.been.add(z);
  for (const p of w.places) {
    const place = wid === "labyrinth" ? null : svPlace(wid, p.name);
    const pick = {}; // Tome of Knowledge, Simulacrum: true when you took it
    if (p.trait) pick.tome = p.trait.taken;
    if (p.simulacrum) pick.sim = p.simulacrum.taken;
    if (svSurprise() && !p.visited) { // not been here yet: remember it's there, but tell nothing
      if (place && fits(place.id)) out.hidden.add(place.id);
      const ev = p.events.flatMap((e) => (SAVE_MAP.events[e.name] || []).filter(fits));
      for (const l of ev) { out.hidden.add(l); if (place && fits(place.id) && l !== place.id) out.host[l] = place.id; }
      if (place) out.inside[place.id] = { locs: ev, pick, drops: p.drops.map((d) => ({ item: SAVE_MAP.items[d.name.toLowerCase()], loc: place.id, place: p.name, taken: d.taken })).filter((d) => DB.item.has(d.item)) };
      continue;
    }
    if (place && Object.keys(pick).length) out.pick[place.id] = pick;
    if (place && p.visited && fits(place.id)) {
      out.been.add(place.id);
      if (p.events.some((e) => !e.done && /^Quest_(Boss|Miniboss|SideD|RootEarth)/.test(e.name))) out.busy.add(place.id);
    }
    if (place && fits(place.id)) out.locs.add(place.id);
    else if (wid !== "labyrinth") out.unknown.push(p.name);
    for (const e of p.events) {
      const ids = (SAVE_MAP.events[e.name] || []).filter(fits);
      ids.forEach((id) => { out.locs.add(id); if (p.visited) out.been.add(id); if (place && fits(place.id) && id !== place.id) out.host[id] = place.id; }); // host: the dungeon or area the event is in
      if (!ids.length && !place && !SAVE_MAP.ignore.includes(e.name)) out.unknown.push(e.name);
      if (!ids.length && place && /^Quest_Injectable/.test(e.name) && !SAVE_MAP.ignore.includes(e.name)) out.unknown.push(e.name);
      if (e.done && place && /^Quest_(Boss|Miniboss|SideD|RootEarth)/.test(e.name)) out.done.add(place.id);
      if (e.done && SAVE_MAP.choices[e.name]) out.choices[SAVE_MAP.choices[e.name][0]] = SAVE_MAP.choices[e.name][1];
      if (/BoneHarvesterLair$/.test(e.name) && !e.done) { // both grabs used up and the albino still alive: it won't grab you anymore this run
        const n = e.notes || {}, grabs = Object.keys(n).filter((k) => /^gone_Emerge_BoneHarvesterGrab/.test(k));
        if (grabs.length && grabs.every((k) => n[k] > 0) && !n.gone_BoneHarvester1) ids.forEach((id) => { out.closed[id] = "Your save says both grates have already been tried, so the Bone Harvester won't grab you anymore this run. Its lair is closed until you reroll."; });
      }
      for (const [ev, when, c, o] of SAVE_MAP.choiceNotes || []) if (ev === e.name && Object.entries(when).every(([k, v]) => (e.notes || {})[k] === v)) out.choices[c] = o;
      if (e.done && e.name === "Quest_RootEarth_TowerBoss") out.finished = true;
    }
    for (const d of p.drops) {
      const item = SAVE_MAP.items[d.name.toLowerCase()];
      if (item && DB.item.has(item)) out.drops.push({ item, loc: place ? place.id : null, place: p.name, taken: d.taken });
    }
  }
  for (const l of out.locs) out.hidden.delete(l);
  for (const z of st.zones) out.locs.delete(z); // story zones are always part of the run
  return out;
}
function svWorlds(mode) {
  const w = SV.worlds.get(SV.slot);
  return w && w[mode] ? w[mode].worlds.map((x) => svWorld(x, mode)).filter((x) => x.world) : [];
}
const svOpenedWorld = (mode, x) => ((P.campaigns[SV.opt.target[mode]] || {}).seen || []).includes(x.story); // clicked open by hand
const svShown = (mode) => svWorlds(mode).filter((x) => !svSurprise() || x.visited || svOpenedWorld(mode, x));
const svRunKey = (mode) => `${SV.slot}:${mode}:${SV.worlds.get(SV.slot)[mode].rollId}`;

/** The run in Run Compass this campaign belongs to, or "" for a new one. */
function svMatch(mode) {
  const key = svRunKey(mode), all = svWorlds(mode);
  const runs = (cid) => P.runs.filter((r) => r.campaign === cid);
  const known = Object.keys(P.campaigns || {}).find((cid) => P.campaigns[cid].save === key && runs(cid).length);
  if (known) return known;
  // a run you made by hand: same worlds and storylines, and not from another save
  const ids = [...new Set(P.runs.map((r) => r.campaign))].filter((cid) => cid && !campaignOf({ campaign: cid }).save);
  const same = ids.filter((cid) => runs(cid).every((r) => all.some((x) => x.world === r.world && x.story === r.storyline)) &&
    (mode === "campaign" || !runs(cid).every((r) => svWorlds("campaign").some((x) => x.world === r.world && x.story === r.storyline))));
  return same.sort((a, b) => Math.max(...runs(b).map((r) => r.created)) - Math.max(...runs(a).map((r) => r.created)))[0] || "";
}

/** Run Compass item ids the character owns. Built-in mods follow their weapon, so they're left out. */
function svOwned(slot = SV.slot) {
  const have = new Set(SV.profile.characters.find((c) => c.slot === slot).owned.map((x) => x.toLowerCase()));
  const ids = new Set();
  for (const g of have) {
    let id = SAVE_MAP.items[g];
    if (!id) { // new in the game? try the plain name
      const m = /^(weapon|ring|amulet|trait|mod|relic_consumable|metagem)_(.+)$/.exec(g);
      const type = m && { relic_consumable: "relic", metagem: "mutator" }[m[1]] || (m && m[1]);
      const hit = m && DB.items.find((i) => i.type === type && norm(i.name).replace(/[^a-z0-9]/g, "") === m[2].replace(/[^a-z0-9]/g, ""));
      id = hit && hit.id;
    }
    if (id && DB.item.has(id) && !builtInWeapon(DB.item.get(id))) ids.add(id);
  }
  for (const [set, parts] of Object.entries(SAVE_MAP.sets)) if (DB.item.has(set) && parts.every((x) => have.has(x))) ids.add(set);
  // an archetype's own trait comes with the archetype (Potency with the Alchemist), even when the save doesn't list it yet
  for (const [arch, trait] of Object.entries((window.TRAITS || {}).arch || {})) if (ids.has(arch) && DB.item.has(trait)) ids.add(trait);
  return ids;
}
/** Gone from your game because something you have used it up (the Profane Soul Stone became the Profane Heart).
    It's unticked by itself, so the checklist shows you can get it again in another run. have: what the save says you own */
const svUsedUp = (id, have) => consumedBy(id).some((x) => owned(x.id) || (have && have.has(x.id)));
const SV_KNOWN = new Set([...Object.values(SAVE_MAP.items), ...Object.keys(SAVE_MAP.sets)]);
function svItemPlan() {
  const have = svOwned();
  const add = DB.items.filter((i) => have.has(i.id) && !owned(i.id));
  const gone = DB.items.filter((i) => owned(i.id) && SV_KNOWN.has(i.id) && !have.has(i.id) && !builtInWeapon(i));
  const used = gone.filter((i) => svUsedUp(i.id, have)), extra = gone.filter((i) => !used.includes(i));
  return { have, add, extra, used };
}

// ---------------------------------------------------------------- windows
function svHelp(problem) {
  const app = !!(window.runCompass && window.runCompass.readSave);
  openModal(`<h2>Read your Remnant 2 game save</h2>
    ${problem ? `<div class="choice"><h3>That didn't work</h3><p>${esc(problem)}</p></div>` : app ? `<p>Run Compass couldn't find your game save by itself, so please point it out.</p>` : ""}
    <p>Run Compass fills in your current run and ticks off what you own. It only reads the files; your save is never changed, and nothing leaves your PC.</p>
    <ol><li>Click <b>Choose save files…</b></li>
      <li>Paste this in the address bar of the window that opens, and press Enter:<br><code>%USERPROFILE%\\Saved Games\\Remnant2\\Steam</code></li>
      <li>Open the folder with the number, and select <b>profile.sav</b> and <b>every save_….sav</b> (hold Ctrl).</li></ol>
    <p class="dim">Game Pass saves work differently and can't be read yet.</p>
    <div class="modal-actions"><span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn primary" data-act="sv-pick">Choose save files…</button></div>`);
}

function svModeHtml(mode) {
  const w = SV.worlds.get(SV.slot), roll = w && w[mode];
  if (!roll) return "";
  const all = svWorlds(mode), shown = svShown(mode), hidden = all.length - shown.length;
  const on = SV.opt[mode] && shown.length;
  const cid = SV.opt.target[mode];
  const bad = [...new Set(shown.flatMap((x) => x.unknown))];
  const own = [...new Set(P.runs.map((r) => r.campaign))].filter((c) => c && (!campaignOf({ campaign: c }).save || campaignOf({ campaign: c }).save === svRunKey(mode)));
  return `<section class="sv-sect ${on ? "" : "off"}">
    <label class="sv-check"><input type="checkbox" data-sv="${mode}" ${on ? "checked" : ""} ${shown.length ? "" : "disabled"}/><b>${mode === "campaign" ? "Campaign" : "Adventure"}</b> <span class="dim">${esc(roll.difficulty)}${w.active === mode ? " · playing now" : ""}</span></label>
    <div class="sv-worlds">${shown.map((x) => `<span class="pill">${x.finished ? "✓ " : ""}${esc(worldShort(x.world))}${x.name !== worldShort(x.world) ? " · " + esc(x.name) : ""}${x.locs.size ? ` <small>${plural(x.locs.size, "place")}</small>` : ""}</span>`).join("")}
${hidden ? `<span class="dim sv-small">${plural(hidden, "world")} still a surprise</span>` : ""}</div>
    ${on ? `<label class="sv-target">Goes into <select data-sv="target-${mode}"><option value="">a new run</option>${own.map((c) => `<option value="${esc(c)}" ${c === cid ? "selected" : ""}>${esc(campaignOf({ campaign: c }).name || "Run")}</option>`).join("")}</select></label>` : ""}
    ${on && bad.length ? `<p class="dim sv-small">Not recognised: ${bad.map(esc).join(", ")}</p>` : ""}
  </section>`;
}

function svModal() {
  const w = SV.worlds.get(SV.slot), plan = svItemPlan(), o = SV.opt;
  const prof = svFile("profile.sav");
  openModal(`<div class="sv"><h2>From your game save</h2>
    <p class="dim sv-small">Saved by the game ${new Date(prof.mtime).toLocaleString()}</p>
    <p class="sv-who">${chEmblem(P.char)} <b>${esc(chInfo(P.char).name)}</b> <span class="dim">· <a href="#/characters" data-close>other character?</a></span></p>
    ${w && w.error ? `<p class="dim">This character's world couldn't be read: ${esc(w.error)}</p>` : !w ? `<p class="dim">There's no save_${SV.slot}.sav here, so only the items can be read.</p>` : ""}
    ${svModeHtml("campaign")}${svModeHtml("adventure")}
    <section class="sv-sect ${o.items ? "" : "off"}">
      <label class="sv-check"><input type="checkbox" data-sv="items" ${o.items ? "checked" : ""}/><b>Items</b> <span class="dim">${plan.add.length ? `tick ${plural(plan.add.length, "item")} you own` : "your checklist already has everything you own"}</span></label>
      ${plan.add.length ? `<div class="sv-thumbs">${plan.add.slice(0, 14).map((i) => `<span title="${esc(i.name)}">${thumb(i)}</span>`).join("")}${plan.add.length > 14 ? `<span class="more">+${plan.add.length - 14}</span>` : ""}</div>` : ""}
      ${plan.extra.length ? `<details><summary>${plural(plan.extra.length, "ticked item")} this character doesn't have: ${plan.extra.length === 1 ? "it" : "they"}'ll be unticked</summary>
        <p class="dim sv-small">Probably ticked by hand for this character by mistake. Items stay with a character in Remnant 2, so your game save is what counts.</p>
        <div class="sv-names">${plan.extra.map((i) => `<span class="chip">${esc(i.name)}</span>`).join("")}</div></details>` : ""}
      ${plan.used.length ? `<p class="dim sv-small">Used up, so they'll be unticked and you can get them again: ${plan.used.map((i) => esc(i.name)).join(", ")}.</p>` : ""}
    </section>
    <div class="modal-actions"><button class="btn ghost" data-act="sv-pick">Other save files…</button><span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn primary" data-act="sv-apply" ${o.items || o.campaign || o.adventure ? "" : "disabled"}>Fill it in</button></div></div>`);
}

// ---------------------------------------------------------------- filling it in
function svApplyMode(mode, live = false) {
  const worlds = svShown(mode);
  if (!worlds.length) return null;
  P.campaigns = P.campaigns || {};
  let cid = SV.opt.target[mode];
  const key = svRunKey(mode), now = Date.now();
  if (!cid || !P.runs.some((r) => r.campaign === cid)) {
    cid = uid();
    const x = worlds[0], wn = worldShort(x.world);
    P.campaigns[cid] = { name: `Run ${Object.keys(P.campaigns).length + 1} · ${x.name === wn ? wn : `${wn} · ${x.name}`}`, created: now };
  }
  P.campaigns[cid] = { ...P.campaigns[cid], bloodMoon: SV.worlds.get(SV.slot)[mode].bloodMoon || null, save: key, kind: mode, carry: SV.worlds.get(SV.slot)[mode].carry, carryN: SV.worlds.get(SV.slot)[mode].carryN, difficulty: SV.worlds.get(SV.slot)[mode].difficulty, unseen: svWorlds(mode).filter((x) => !x.visited && !svOpenedWorld(mode, x)).map((x) => x.story) };
  let places = 0, current = null;
  const found = []; // places that were a surprise until now
  if (svSurprise()) for (const x of svWorlds(mode)) if (!x.visited && !svOpenedWorld(mode, x)) // added by an older version, or before surprises were switched on
    P.runs = P.runs.filter((r) => !(r.campaign === cid && r.world === x.world && r.storyline === x.story && r.saved && ![r.done, r.choices, r.remind].some((o) => Object.keys(o || {}).length)));
  if (P.activeRun && !getRun(P.activeRun)) P.activeRun = null;
  const chose = []; // choices the save gave away
  const fresh = []; // worlds that weren't in Run Compass yet
  worlds.forEach((x, i) => {
    let run = P.runs.find((r) => r.campaign === cid && r.world === x.world && r.storyline === x.story);
    if (!run) {
      const wn = worldShort(x.world);
      run = { id: uid(), name: x.name === wn ? wn : `${wn} · ${x.name}`, world: x.world, storyline: x.story, created: (P.campaigns[cid].created || now) + i, locs: [], choices: {}, done: {}, campaign: cid };
      P.runs.push(run);
      fresh.push(run);
    }
    // live updates only bring news, so they don't undo what you changed by hand
    const prev = (live && run.saved) || {}, old = (list, v) => (list || []).includes(v);
    const was = run.saved || {};
    run.locs = run.locs.filter((l) => !(x.hidden.has(l) && (was.locs || []).includes(l) && !(was.seen || []).includes(l)));
    const hidden = [...x.hidden].filter((l) => !run.locs.includes(l) && !(was.seen || []).includes(l));
    if (was.hidden) for (const l of was.hidden) if (!x.hidden.has(l)) { found.push(l); svFresh.set(run.id + l, Date.now()); }
    for (const l of x.locs) if (!run.locs.includes(l) && !old(prev.locs, l)) { run.locs.push(l); places++; }
    const beaten = x.finished || (x.world === "labyrinth" && worlds.slice(i + 1).some((y) => y.visited)); // the Labyrinth is behind you once you've reached a world after it
    run.saved = { slot: SV.slot, mode, at: now, been: [...x.been], drops: x.drops, pick: x.pick, locs: [...x.locs], done: prev.done || [], beat: [...x.done], finished: beaten, hidden, seen: was.seen || [], inside: x.inside, host: x.host, closed: x.closed };
    for (const l of run.saved.seen) if (x.inside[l]) { run.saved.drops = [...run.saved.drops, ...x.inside[l].drops]; run.saved.pick = { ...run.saved.pick, [l]: x.inside[l].pick }; } // clicked open by hand
    if (beaten && !prev.finished) run.finished = true;
    // filled in from what the game notes on an event, but the notes don't say so (anymore): take it out again
    const noted = new Set((SAVE_MAP.choiceNotes || []).map((n) => n[2]));
    const byNote = run.autoNote || Object.fromEntries(Object.keys(run.auto || {}).filter((c) => noted.has(c)).map((c) => [c, true])); // older versions didn't keep track
    run.autoNote = {};
    for (const c of Object.keys(byNote)) if ((run.auto || {})[c]) { if (x.choices[c] !== run.choices[c]) { delete run.choices[c]; delete run.auto[c]; } else run.autoNote[c] = true; }
    for (const [c, o] of Object.entries({ ...svGuess(run, x), ...x.choices })) if (!run.choices[c] && !(run.notAuto || {})[c]) { // what you filled in yourself wins
      run.choices[c] = o;
      run.auto = { ...run.auto, [c]: true };
      if (x.choices[c] === o) run.autoNote[c] = true;
      chose.push(DB.choice.get(c).options.find((y) => y.id === o).label);
    }
    const ctx = runCtx(run);
    run.done = run.done || {};
    for (const l of new Set([...x.done, ...x.been])) if (!run.done[l] && !x.busy.has(l) && !old(prev.done, l) && !neededAt(l, ctx).length) { run.done[l] = true; run.saved.done.push(l); }
    if (x.visited && (!current || !run.finished)) current = run;
  });
  return { cid, places, current, fresh, found, chose };
}

// ---- which choice did you make? The save doesn't say it outright, but a reward that only one option gives does.
const svPlain = (x) => String(x).toLowerCase().replace(/^\d+ /, "").replace(/[^a-z0-9]/g, "");
/** Boss materials that only come from one option of one choice: name -> "choice:option". */
let svMatsHad = null;
function svMats() {
  if (svMatsHad) return svMatsHad;
  const by = new Map();
  for (const it of DB.items) for (const src of it.sources) for (const m of src.mats || []) {
    const k = svPlain(m), at = /McCabe/.test(src.craft || "") && !/pin$/i.test(m) ? src.choice || "" : ""; // a pin is something you use, so having it proves nothing
    by.set(k, by.has(k) && by.get(k) !== at ? "" : at);
  }
  return (svMatsHad = by);
}
let svGain = null; // what's new since the last save: { items, mats, had }
/** Call before svApplyMode. first: nothing is known about what you had before. */
function svNews(add) {
  const me = SV.profile && SV.profile.characters.find((c) => c.slot === SV.slot);
  if (!me) { svGain = null; return; }
  const now = me.owned.filter((x) => /^Material_(?!Engram|HiddenContainer)/.test(x)).map((x) => svPlain(x.slice(9))), had = P.bag;
  svGain = { items: new Set(had ? add.map((i) => i.id) : []), mats: new Set(now.filter((x) => !had || !had.includes(x))), had: new Set(had || []) };
  P.bag = now;
}
/** { choice: option } for this run, as far as it's certain. */
function svGuess(run, x) {
  const out = {}, took = new Set(x.took), near = (id) => { for (let l = DB.loc.get(id); l; l = DB.loc.get(l.within)) if (x.been.has(l.id)) return true; return false; };
  for (const c of DB.choice.values()) {
    if (c.world !== run.world || run.choices[c.id] || !c.locs.some(near)) continue;
    const sure = c.options.filter((o) => {
      const key = `${c.id}:${o.id}`;
      if (svGain && [...svGain.mats].some((m) => svMats().get(m) === key)) return true;
      return o.gives.some((g) => {
        if (c.options.some((y) => y !== o && y.gives.includes(g))) return false;
        const src = (DB.item.get(g) || { sources: [] }).sources.find((y) => y.choice === key);
        if (!src) return false;
        // something you crafted now with a material you already had may be from an earlier run
        return took.has(g) || (svGain && svGain.items.has(g) && !(src.mats || []).some((m) => svGain.had.has(svPlain(m))));
      });
    });
    if (sure.length === 1) out[c.id] = sure[0].id;
  }
  return out;
}

/** Puts what's chosen in SV.opt into the character that's shown. Doesn't save or redraw. */
function svFill() {
  const o = SV.opt, plan = svItemPlan(), said = [];
  if (o.items) {
    for (const i of plan.add) P.owned[i.id] = true;
    for (const i of plan.extra) delete P.owned[i.id]; // not in this character's game: the save counts
    for (const i of plan.used) delete P.owned[i.id]; // used up: you can get it again
    syncBuiltIns();
    if (plan.add.length) said.push(`${plural(plan.add.length, "item")} ticked`);
    if (plan.extra.length) said.push(`${plural(plan.extra.length, "item")} unticked: not in your game`);
    if (plan.used.length) said.push(`${plan.used.map((i) => i.name).join(", ")} unticked: used up`);
  }
  svNews(plan.add);
  const w = SV.worlds.get(SV.slot);
  // what live updating should keep following. "none": there's nothing yet, but follow it when it comes
  const link = { slot: SV.slot, items: o.items };
  let go = null, places = 0;
  for (const mode of ["campaign", "adventure"]) {
    if (!w || !w[mode]) { link[mode] = "none"; continue; }
    if (!o[mode]) { link[mode] = "off"; continue; } // you unticked it: leave it alone
    const r = svApplyMode(mode);
    link[mode] = r ? svRunKey(mode) : "none";
    if (!r) continue;
    places += r.places;
    if (r.current && (!go || mode === w.active)) go = r.current;
  }
  svGain = null;
  if (places) said.push(`${plural(places, "place")} added`);
  P.settings.saveLink = link;
  return { said, go };
}

async function svApply() {
  const o = SV.opt;
  if (window.runCompass && window.runCompass.backupProgress) await backupProgress("progress-before-save-import.json");
  else if (o.items && svItemPlan().extra.length) await backupProgress("progress-before-save-import.json");
  const { said, go } = svFill();
  if (go) P.activeRun = go.id;
  save();
  svPill();
  closeModal();
  if (go) location.hash = `#/run/${go.id}`;
  render();
  if (svCanLive()) svLive();
  toast(said.length ? `From your save: ${said.join(", ")}` : "Already up to date with your save");
}

// ---------------------------------------------------------------- bits used by the other pages
// the "Now in game" panel
let svGame = false; // Remnant 2 is running
let svGameSince = 0; // when it was started, as far as we know
/** You've loaded into the world with a character. In the main menu we can't know yet who you'll pick: the game writes
    a character's save when you load in, so that's what we wait for. */
function svInWorld() {
  const w = svGame && SV.profile && SV.worlds.get(SV.profile.active);
  return !!w && (w.mtime || 0) >= svGameSince;
}
let svSeen = null; // what was in the game save last time we looked
let svFeed = []; // what live updating did since the app started
function svAgo(t) {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : new Date(t).toDateString() === new Date().toDateString() ? `at ${new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : new Date(t).toLocaleDateString();
}
const svMode = () => (svSeen && svSeen.world ? svSeen.world.active : "");
function svNowCampaign() {
  const mode = svMode(), roll = mode && svSeen.world[mode];
  if (!roll) return null;
  const key = `${svSeen.link.slot}:${mode}:${roll.rollId}`;
  return Object.keys(P.campaigns || {}).find((c) => P.campaigns[c].save === key) || null;
}
const svIsNow = (rs) => svFollowing() && svInWorld() && chIsGame(P.char) && !!svSeen && !!rs[0].campaign && rs[0].campaign === svNowCampaign();
/** Where Run Compass and the game don't agree. */
function svDiffs() {
  const have = svSeen.have, out = { add: [], extra: [], places: [] };
  for (const i of visibleItems()) {
    if (builtInWeapon(i)) continue;
    if (have.has(i.id) && !owned(i.id)) out.add.push(i);
    if (!have.has(i.id) && owned(i.id) && SV_KNOWN.has(i.id) && !svUsedUp(i.id, have)) out.extra.push(i);
  }
  for (const mode of ["campaign", "adventure"]) {
    const roll = svSeen.world && svSeen.world[mode];
    if (!roll || svSeen.link[mode] === "off") continue;
    const cid = Object.keys(P.campaigns || {}).find((c) => P.campaigns[c].save === `${svSeen.link.slot}:${mode}:${roll.rollId}`);
    if (!cid) continue;
    for (const x of roll.worlds.map((w) => svWorld(w, mode))) {
      const run = x.world && P.runs.find((r) => r.campaign === cid && r.world === x.world && r.storyline === x.story);
      if (run) for (const l of x.locs) if (!run.locs.includes(l)) out.places.push(DB.loc.get(l));
    }
  }
  out.n = out.add.length + out.extra.length + out.places.length;
  return out;
}
function svNowHtml(run, full) {
  if (!svFollowing() || !SV.profile) return svLastHtml(run);
  const gkey = "s" + SV.profile.active;
  if (svGame && !svInWorld()) return run ? "" : `<div class="sv-now-head"><span class="sv-now-badge">Main menu</span><div class="sv-now-main"><b>Load a character in Remnant 2</b><span class="dim">Its run opens here by itself</span></div>${svLastButton()}</div>`;
  if (!chIsGame(P.char)) return svInWorld() && !run ? `<div class="sv-now-head"><span class="sv-now-badge">Now in game</span><div class="sv-now-main"><b>${esc(chInfo(gkey).name)}</b><span class="dim">You're looking at ${esc(chInfo(P.char).name)}</span></div><button class="btn small" data-act="ch-use" data-id="${gkey}">Show ${esc(chInfo(gkey).name)}</button></div>` : svLastHtml(run);
  if (!svSeen) return svLastHtml(run);
  const cid = svNowCampaign();
  if (run && run.campaign !== cid) return ""; // another run than the one you're playing
  const mode = svMode(), roll = mode && svSeen.world[mode], at = roll && svHere(roll, mode);
  const x = at && at.world >= 0 && roll.worlds[at.world] ? svWorld(roll.worlds[at.world], mode) : null;
  const go = svNowRun();
  const place = x && x.world && svPlace(x.world, at.place);
  const where = !at ? "" : at.place === "Ward 13" ? "Ward 13" : `${x && x.world && worldShort(x.world) !== at.place ? worldShort(x.world) + " · " : ""}${at.place}${at.stone ? ` (${at.stone})` : ""}`;
  const d = svDiffs();
  const names = (l) => l.slice(0, 12).map((i) => `<span class="chip">${esc(i.name)}</span>`).join("") + (l.length > 12 ? `<span class="dim">+${l.length - 12}</span>` : "");
  const row = (label, l) => (l.length ? `<div class="sv-diff"><span class="dim">${label} (${l.length})</span><div class="sv-names">${names(l)}</div></div>` : "");
  return `<div class="sv-now-head"><span class="sv-now-badge">${svInWorld() ? "Now in game" : "Last run"}</span>
      <div class="sv-now-main"><b>${where ? esc(where) : "Remnant 2"}</b>
        <span class="dim">${[svSeen.char.archetypes.join(" / "), mode ? ({ campaign: "Campaign", adventure: "Adventure", bossrush: "Boss Rush" }[mode] || "") : "", roll ? roll.difficulty : "", `saved ${svAgo(svLast)}`].filter(Boolean).map(esc).join(" · ")}</span>${svInWorld() ? `<span class="sv-tip">Picked something up? Rest at a World Stone to see it here.</span>` : ""}</div>
      ${d.n ? (full ? "" : `<a class="sv-mini" href="#/characters">${plural(d.n, "difference")}</a>`) : `<span class="sv-same">✓ Same as your game</span>`}
      ${at && at.place === "Ward 13" && svInWorld() ? (/^#\/ward13/.test(location.hash) ? "" : `<a class="btn small" href="#/ward13">Show Ward 13 ›</a>`) : go ? (run && run.id === go.id ? (place && place.storylines.includes(go.storyline) ? `<a class="btn small ghost" href="#/run/${go.id}/${place.id}">Show ${esc(place.name)}</a>` : "") : `<a class="btn small" href="#/run/${go.id}${place && place.storylines.includes(go.storyline) ? "/" + place.id : ""}">${svInWorld() ? "Open this run" : "Open last run"} ›</a>`) : ""}${svFollowBtn()}</div>
    ${!full ? "" : svFeed.length ? `<ul class="sv-feed">${svFeed.slice(0, 3).map((f) => `<li><span class="dim">${new Date(f.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span> ${esc(f.text)}</li>`).join("")}</ul>` : ""}
    ${!full ? "" : d.n ? `<details class="sv-diffs" ${svDiffOpen ? "open" : ""}><summary>${plural(d.n, "difference")} between Run Compass and your game</summary>
        ${row("In your game, not ticked here", d.add)}${row("Ticked here, not in your game", d.extra)}${row("In your game, not in your run here", d.places)}
        <p class="dim sv-small">Ticked here but not in your game? You probably ticked it by hand for this character by mistake. It's unticked the next time your save is read.</p>
        <button class="btn small" data-act="sv-fix">Fix these…</button></details>`
      : ""}`;
}
/** The run you played last, for when you're not in game: { key, run, ... } or null. */
function svLastRun() {
  const l = P.lastRun, d = l && chData(l.key);
  if (d && d.runs.some((r) => r.id === l.run)) return l;
  const r = P.activeRun && getRun(P.activeRun); // never read a game save: the run you opened last
  return r ? { key: P.char, run: r.id, world: r.world, story: r.storyline } : null;
}
const svIsLast = (rs, key = P.char) => { const l = !svInWorld() && svLastRun(); return !!l && l.key === key && rs.some((r) => r.id === l.run); };
const svLastButton = () => { const l = svLastRun(); return l ? `<button class="btn small" data-act="ch-use" data-id="${l.key}" data-run="${l.run}">Open last run ›</button>` : ""; };
const svFollowBtn = () => `<a class="btn small primary" href="#/follow" data-act="fl-go-full" title="One big page that goes along with you. Nice on a second screen">Full screen</a>`;
function svLastHtml(run) {
  const l = !run && svLastRun();
  if (!l) return "";
  const st = (DB.world.get(l.world)?.storylines || []).find((s) => s.id === l.story), wn = worldShort(l.world);
  return `<div class="sv-now-head"><span class="sv-now-badge">Last run</span>${l.key === "m" ? "" : chEmblem(l.key)}
    <div class="sv-now-main"><b>${esc(wn)}${st && st.name !== wn ? " · " + esc(st.name) : ""}</b>
      <span class="dim">${[l.key === "m" ? "" : chInfo(l.key).name, l.mode ? ({ campaign: "Campaign", adventure: "Adventure", bossrush: "Boss Rush" }[l.mode] || "") : "", l.difficulty, l.place && l.place !== wn ? l.place : "", l.at ? `saved ${svAgo(l.at)}` : ""].filter(Boolean).map(esc).join(" · ")}</span></div>
    ${svLastButton()}${svFollowBtn()}</div>`;
}
/** Called while the character you play in game is at the top level. */
function svRememberRun(key) {
  const r = svNowRun(), mode = svMode(), roll = mode && svSeen.world[mode];
  if (!r || !roll) return;
  const at = svHere(roll, mode);
  P.lastRun = { key, run: r.id, world: r.world, story: r.storyline, mode, difficulty: roll.difficulty, place: at ? at.place : "", at: svSeen.world.mtime };
}
let svDiffOpen = false;
const svNow = (run, full) => { const h = svNowHtml(run, full); return `<section class="sv-now ${svInWorld() ? "on" : ""}" id="svNow" data-full="${full ? 1 : ""}" data-run="${run ? run.id : ""}" ${h ? "" : "hidden"}>${h}</section>`; };
function svRefreshNow() {
  const ago = $("#flAgo");
  if (ago) ago.textContent = flAgo();
  const el = $("#svNow");
  if (!el) return;
  const h = svNowHtml(el.dataset.run ? getRun(el.dataset.run) : null, !!el.dataset.full);
  el.innerHTML = h; el.hidden = !h;
  el.classList.toggle("on", svInWorld());
}
document.addEventListener("toggle", (e) => { if (e.target.matches && e.target.matches("#svNow .sv-diffs")) svDiffOpen = e.target.open; }, true);

// ---- surprises: what rolled stays hidden until you've been there in this run
const svSurprise = () => P.settings.surprise !== false;
const svHidden = (run) => (svSurprise() && run.saved && run.saved.hidden) || [];
const svFresh = new Map(); // places that were just discovered: run id + place -> when
let svTidied = false;
const svLift = (run, id) => (Date.now() - (svFresh.get(run.id + id) || 0) < 9000 ? "lift" : "");
const svVeilRow = (run, id) => `<div class="route-item veil" data-act="sv-reveal" data-id="${run.id}" data-loc="${id}" title="You haven't been here yet in this run. Click to reveal it">
    <span class="dot"></span><span class="name"><span class="veil-text">Undiscovered</span><small>Click to reveal</small></span></div>`;
function svReveal(run, id) { // no id: everything in this world
  if (!run || !run.saved) return;
  const before = svHidden(run), ids = id ? [id] : before, parts = run.saved.inside || {}; // what rolled in each place
  const open = new Set(ids.flatMap((x) => [x, ...((parts[x] || {}).locs || [])]));
  const had = new Set((run.saved.drops || []).map((d) => d.loc + d.item));
  run.saved.drops = [...(run.saved.drops || []), ...ids.flatMap((x) => (parts[x] || {}).drops || []).filter((d) => !had.has(d.loc + d.item))];
  for (const x of ids) if (parts[x] && parts[x].pick) run.saved.pick = { ...run.saved.pick, [x]: parts[x].pick };
  run.saved.seen = [...new Set([...(run.saved.seen || []), ...open])];
  run.saved.hidden = (run.saved.hidden || []).filter((l) => !open.has(l));
  for (const l of open) {
    if (!run.locs.includes(l) && !storyOf(run).zones.includes(l)) run.locs.push(l);
    svFresh.set(run.id + l, Date.now());
  }
  save();
  if (id) location.hash = `#/run/${run.id}/${id}`;
  render();
  if (!id) toast(`Everything in ${worldShort(run.world)} is revealed`);
}
const svVeilSteps = (run) => (svSurprise() ? (campaignOf(run).unseen || []) : []).map((story) => `<span class="camp-arrow">→</span><button class="camp-step veil" data-act="sv-reveal-world" data-id="${run.id}" data-loc="${story}" title="You haven't been to this world yet. Click to reveal it"><span class="veil-text">Undiscovered</span></button>`).join("");
function svRevealWorld(run, story) {
  const c = run && campaignOf(run), w = DB.worlds.find((x) => x.storylines.some((s) => s.id === story));
  if (!c || !w) return;
  c.seen = [...(c.seen || []), story];
  c.unseen = (c.unseen || []).filter((x) => x !== story);
  svRefill(); // fills in what's known about it
  let r = P.runs.find((x) => x.campaign === run.campaign && x.world === w.world.id && x.storyline === story);
  if (!r) { // the save isn't at hand: just the world then
    const st = w.storylines.find((s) => s.id === story), wn = worldShort(w.world.id);
    r = { id: uid(), name: st.name === wn ? wn : `${wn} · ${st.name}`, world: w.world.id, storyline: story, created: Date.now(), locs: [], choices: {}, done: {}, campaign: run.campaign };
    P.runs.push(r);
  }
  save(); render();
}
/** Brings what's shown and hidden up to date for every character that's followed. Doesn't save or redraw. */
function svRefill() {
  if (!SV.profile) return;
  const view = P.char, slot = SV.slot, opt = SV.opt;
  for (const key of Object.keys(P.chars)) {
    const w = SV.worlds.get(chSlot(key));
    if (!w || w.error) continue;
    chSwap(key);
    const link = P.settings.saveLink;
    if (!link) continue;
    SV.slot = chSlot(key); SV.opt = { target: {} };
    for (const mode of ["campaign", "adventure"]) {
      if (!w[mode] || link[mode] !== svRunKey(mode)) continue;
      const cid = Object.keys(P.campaigns).find((c) => P.campaigns[c].save === link[mode] && P.runs.some((r) => r.campaign === c));
      if (cid) { SV.opt.target[mode] = cid; svApplyMode(mode, true); }
    }
  }
  chSwap(view);
  SV.slot = slot; SV.opt = opt;
}

const svButton = (label = "Read game save", cls = "btn") => `<button class="${cls}" data-act="sv-open" title="Fill in your run and tick what you own, straight from your Remnant 2 save">⟳ ${label}</button>`;
const svDrops = (run) => ((run.saved && run.saved.drops) || []).filter((d) => DB.item.has(d.item) && dlcOn(DB.item.get(d.item)));
const svDropsAt = (run, locId) => svDrops(run).filter((d) => d.loc === locId);
const svDrop = (run, id) => svDrops(run).find((d) => d.item === id);
/** True when the save proves this ring or amulet isn't lying around in this run. */
/** True when the save has this ring or amulet in a place you haven't been to yet (kept a surprise). */
const svLaterDrop = (run, id) => !!run.saved && Object.values(run.saved.inside || {}).some((x) => (x.drops || []).some((d) => d.item === id));
const svNotHere = (run, it, src) => !!run.saved && WORLD_DROPS.has(it.id) && DB.loc.get(src.loc)?.kind === "random" && !svDrop(run, it.id) && !svLaterDrop(run, it.id);

function svDropsHtml(run, locId) {
  const list = svDropsAt(run, locId);
  if (!list.length) return "";
  return `<div class="section-title">World drop here <span class="dim">(from your save)</span></div>
    <div class="item-list">${list.map((d) => { const it = DB.item.get(d.item), have = owned(it.id);
      return `<div class="item-row ${have ? "owned" : "available"}" data-act="item" data-id="${it.id}">${checkBox(it.id)}${thumb(it)}
        <div class="info"><span class="nm">${esc(it.name)}</span><div class="how">${d.taken ? "You already picked this one up." : "Lies somewhere in this area in this run."}</div></div>${STATUS_PILL[have ? "owned" : "available"] || ""}</div>`; }).join("")}</div>`;
}
function svSettings() {
  return `<section class="panel set-sect"><h2>Remnant 2 game save</h2>
    <p>Fills in your current run (storyline, dungeons, events and world drops) and ticks the items you own.</p>
    <p class="dim">It only reads: your save is never changed, and nothing leaves your PC.</p>
    <div class="row">${svButton()}</div>
    <label class="sv-check" style="margin-top:12px"><input type="checkbox" data-sv="surprise" ${svSurprise() ? "checked" : ""}/><span><b>Keep my runs a surprise</b> <span class="dim">Worlds and places from your game save stay hidden until you've been there in that run</span></span></label>
    ${svCanLive() ? `<label class="sv-check" style="margin-top:12px"><input type="checkbox" data-sv="auto" ${P.settings.saveAuto === false ? "" : "checked"}/><span><b>Live updates</b> <span class="dim">${svFollowing() || P.settings.saveLink ? "While the app is open, every time the game saves, for example when you rest at a World Stone" : "Start after you've read your game save once"}</span></span></label>
      <label class="sv-check" style="margin-top:8px"><input type="checkbox" data-sv="fade" ${svFadeOn() ? "checked" : ""}/><span><b>Title card when you go somewhere</b> <span class="dim">When you reach another dungeon or world in game, Run Compass opens it and shows its name</span></span></label>
      <button class="btn small ghost" style="margin-top:8px" data-act="sv-fade-try">Show me</button>` : ""}</section>`;
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=sv-]");
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === "sv-open") svOpen(false);
  else if (act === "sv-fix") svOpen(false, true);
  else if (act === "sv-pick") svOpen(true);
  else if (act === "sv-fade-try") svFadeTry();
  else if (act === "sv-reveal-world") svRevealWorld(getRun(el.dataset.id), el.dataset.loc);
  else if (act === "sv-reveal-all") svReveal(getRun(el.dataset.id));
  else if (act === "sv-reveal") svReveal(getRun(el.dataset.id), el.dataset.loc);
  else if (act === "sv-apply") { el.disabled = true; svApply(); }
});
document.addEventListener("change", (e) => {
  const k = e.target.dataset.sv;
  if (!k) return;
  if (k === "surprise") { P.settings.surprise = e.target.checked; svRefill(); save(); svSeen && svRefreshNow(); toast(e.target.checked ? "Places stay hidden until you get there" : "Everything that rolled is shown now"); return; }
  if (k === "fade") { P.settings.saveFade = e.target.checked; save(); return; }
  if (k === "auto") { P.settings.saveAuto = e.target.checked; save(); svPill(); if (e.target.checked) svLive(); return; }
  if (k.startsWith("target-")) SV.opt.target[k.slice(7)] = e.target.value;
  else { SV.opt[k] = e.target.checked; if (k !== "untick") svModal(); }
});

// ---------------------------------------------------------------- live updating (desktop app only)
const svCanLive = () => !!(window.runCompass && window.runCompass.watchSave);
/** Your game save has been read, so runs and items come from there. */
const svKnown = () => !!P.settings.saveLink || !!P.settings.saveRead || Object.keys(P.chars || {}).some((k) => k !== "m");
const svFollowing = () => svCanLive() && P.settings.saveAuto !== false && (!!P.settings.saveRead || Object.keys(P.chars || {}).some((k) => k !== "m"));
let svLast = null; // when the game last saved, as far as we've read
let svAgain = null;

function svPill(flash) {
  const el = $("#saveLive");
  el.hidden = !svFollowing();
  el.classList.toggle("idle", !svInWorld());
  el.textContent = svInWorld() ? "Live" : svGame ? "In menu" : "Game closed";
  el.title = `Run Compass updates by itself whenever Remnant 2 saves.${svLast ? ` Last time: ${new Date(svLast).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.` : ""} Click to go to the run you're playing. You can switch this off in Settings.`;
  if (flash) { el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 4000); }
}

async function svLive(tries = 0) {
  if (!svFollowing()) return;
  const retry = (n) => { clearTimeout(svAgain); svAgain = setTimeout(() => svLive(n), 3000); };
  if (SV.busy || $("#modalBody .sv")) return retry(tries); // you're reading a save by hand: after that
  SV.busy = SV.live = true;
  try {
    const files = await svFindFiles();
    if (!files) throw new Error("no save files");
    const broken = await svLoad(files);
    if (!svFollowing()) return;
    const slot = SV.profile.active, key = "s" + slot;
    if (broken.includes(slot)) throw new Error("the game is still saving");
    // you started playing another character: show that one
    // (only when that changes, so you can still look at another one. A new character that isn't complete yet is tried again at the next save)
    if (!svInWorld()) { /* not playing, or still in the main menu: nothing to follow yet */ }
    else if (P.char === "m" && chHasProgress(P) && chFromGame(key)) { // things ticked by hand: whose are they?
      if (!svAsked && svFree() && P.settings.followGame !== false && !P.chars[key]) { svAsked = true; chAsk(key); }
    } else if (chFromGame(key)) {
      if (svLastSlot !== slot && key !== P.char && P.settings.followGame !== false && await chUse(key, { quiet: true }))
        toast(`You're playing ${chInfo(key).name}, so Run Compass switched too`, 5000);
      svLastSlot = slot;
    }
    if (!svTidied) { svTidied = true; svRefill(); save(); }
    const view = P.char, lastRun = JSON.stringify(P.lastRun);
    if (P.chars[key]) {
      chSwap(key); // the character you play gets updated, also while you look at another one
      try {
        const link = P.settings.saveLink;
        if (link) {
          SV.slot = slot;
          SV.opt = { items: !!link.items, untick: false, target: {} };
          svSeen = { link, world: SV.worlds.get(slot), have: svOwned(), char: chFromGame(key) };
          huntCountRoll(slot, svSeen.world);
          svTake(link, SV.worlds.get(slot), view !== key);
          if (!svSwitched(view === key)) svArrive(view === key);
          else svArrive(false); // remember where you are, the switch already went there
        }
      } finally {
        svRememberRun(key);
        if (view !== key) chSwap(view);
        if (view !== key || JSON.stringify(P.lastRun) !== lastRun) save();
      }
    } else svSeen = null;
    chRemember();
    svPill(true);
    svRefreshNow();
    if (/^#\/(characters|follow)/.test(location.hash)) svRender();
  } catch (err) {
    console.warn("live update:", err);
    if (tries < 4) retry(tries + 1); // probably read it while the game was writing
  } finally { SV.busy = SV.live = false; }
}

function svTake(link, world, away) {
  const shot = () => JSON.stringify([P.bag, P.owned, P.campaigns, P.runs.map((r) => ({ ...r, saved: { ...r.saved, at: 0 } }))]);
  const before = shot(), said = [];
  let jump = null;
  const plan = svItemPlan(), stuck = svStuck(), carried = svCarried(), news = plan.add;
  if (link.items) {
    const add = news;
    for (const i of add) P.owned[i.id] = true;
    for (const i of plan.used) delete P.owned[i.id]; // used up (the Profane Soul Stone for the Profane Heart): you can get it again
    if (plan.extra.length && window.runCompass && window.runCompass.backupProgress) window.runCompass.backupProgress("progress-before-unticking.json", JSON.stringify(P, null, 2)).catch(() => {}); // as it was, just in case
    for (const i of plan.extra) delete P.owned[i.id]; // not in this character's game: the save counts
    if (plan.extra.length) said.push(`${plan.extra.length > 3 ? plural(plan.extra.length, "item") : plan.extra.map((i) => i.name).join(", ")} unticked: not in your game`);
    if (plan.used.length) said.push(`${plan.used.map((i) => i.name).join(", ")} used up: unticked, so you can get ${plan.used.length === 1 ? "it" : "them"} again`);
    syncBuiltIns();
    if (add.length) said.push(add.length > 3 ? `${add.length} items ticked` : `Got ${add.map((i) => i.name).join(", ")}`);
  }
  svNews(news);
  for (const mode of ["campaign", "adventure"]) {
    if (!world || !world[mode] || link[mode] === "off") continue; // not in the link yet (rolled later): follow it too
    const key = svRunKey(mode);
    const cid = Object.keys(P.campaigns || {}).find((c) => P.campaigns[c].save === key && P.runs.some((r) => r.campaign === c));
    if (!cid && link[mode] === key) continue; // you deleted this run: leave it deleted
    SV.opt.target[mode] = cid || ""; // no run yet: you rerolled, so it gets a new one
    const r = svApplyMode(mode, true);
    if (!r) continue;
    link[mode] = key;
    if (r.fresh.length) {
      said.push(`${cid ? "You reached" : "New run:"} ${r.fresh.map((x) => worldShort(x.world)).join(", ")}`);
      const here = /^#\/run\/([^/]+)/.exec(location.hash);
      const open = here && getRun(here[1]);
      if (open && r.current && open.campaign === r.cid && open !== r.current) jump = r.current; // you're following along: go with you
    } else if (r.found.length) said.push(`Discovered ${r.found.map((l) => DB.loc.get(l).name).slice(0, 3).join(", ")}`);
    else if (r.places) said.push(`${plural(r.places, "place")} added`);
    if (r.chose.length) said.push(`Choice filled in: ${r.chose.join(", ")}`);
  }
  svGain = null;
  said.push(...svNowPossible(stuck, carried));
  if (said.length) { svFeed.unshift({ t: Date.now(), text: said.join(" · ") }); svFeed.length = Math.min(svFeed.length, 4); }
  if (shot() === before) return;
  if (away) return;
  save();
  if (jump && !svFadeOn()) { P.activeRun = jump.id; location.hash = `#/run/${jump.id}`; }
  svRender();
  if (said.length) toast(said.join(" · "), 5000);
}

// ---- things you couldn't get before, and now you can
const svRunsNow = () => { const c = svNowCampaign(); return c ? P.runs.filter((r) => r.campaign === c && r.saved) : []; };
const svCarried = () => new Set(svRunsNow().slice(0, 1).flatMap(xtCarry));
/** Items you saw but couldn't get yet: run id + item id. */
function svStuck() {
  const out = new Set();
  for (const r of svRunsNow()) { const ctx = runCtx(r); for (const it of visibleItems()) if (it.world === r.world && statusIn(it, ctx).st === "blocked") out.add(r.id + it.id); }
  return out;
}
function svNowPossible(stuck, carried) {
  const said = [];
  for (const r of svRunsNow()) {
    const ctx = runCtx(r);
    for (const it of visibleItems()) {
      if (!stuck.has(r.id + it.id)) continue;
      const st = statusIn(it, ctx), at = st.st === "available" && st.sources.find((x) => svBeen(r, x.loc));
      if (at) said.push(`You can get ${it.name} now: go back to ${DB.loc.get(at.loc).name}`);
    }
  }
  const now = svCarried();
  for (const q of XT.quest) if (q.game.some((g) => now.has(g) && !carried.has(g)) && q.gives.some((g) => DB.item.has(g) && !owned(g))) said.push(`You found ${q.name}: ${q.use}`);
  return said;
}

// ---- where you are, and what's behind you
/** The place in this run where the game last saw you, or "". */
function svAtLoc(run) {
  if (!run || !svSeen || !run.campaign || run.campaign !== svNowCampaign()) return "";
  const mode = svMode(), roll = svSeen.world[mode], at = roll && svHere(roll, mode);
  if (!at || !(at.world >= 0) || !roll.worlds[at.world]) return "";
  const x = svWorld(roll.worlds[at.world], mode);
  if (x.world !== run.world || x.story !== run.storyline) return "";
  const l = svPlace(x.world, at.place) || (at.stone && svPlace(x.world, at.stone));
  return l && l.storylines.includes(run.storyline) ? l.id : "";
}
/** Have you been there in this run? */
function svBeen(run, id) {
  const been = (run.saved && run.saved.been) || [];
  for (let l = DB.loc.get(id); l; l = DB.loc.get(l.within)) if (been.includes(l.id)) return true;
  return false;
}
/** Is a place in (or the same as) another one? Also counts an event the save says rolled inside it, in the run you're looking at. */
const svInside = (id, outer) => {
  const host = (((getRun(P.activeRun) || {}).saved || {}).host) || {};
  for (let l = DB.loc.get(id), n = 0; l && n < 8; l = DB.loc.get(l.within || host[l.id]), n++) if (l.id === outer) return true;
  return false;
};
/** Items you can get right now in a place and what's inside it. */
function svLeftAt(run, place) {
  const ctx = runCtx(run);
  return visibleItems().filter((it) => {
    if (owned(it.id)) return false;
    if (svDrops(run).some((d) => d.item === it.id && !d.taken && svInside(d.loc, place))) return true;
    const st = it.world === run.world ? statusIn(it, ctx) : {};
    return st.st === "available" && st.sources.some((x) => svInside(x.loc, place));
  });
}
/** What you can still get in this run: where you are, behind you, further on, and things that can be anywhere. */
function svSplit(run, list) { // list: [{ it, loc }]
  const at = svAtLoc(run), out = { here: [], behind: [], ahead: [], any: [], town: [] };
  for (const x of list) {
    const k = DB.loc.get(x.loc).kind;
    (k === "ward13" && wdIds().has(x.it.id) ? out.town : at && svInside(x.loc, at) ? out.here : k === "random" || k === "ward13" ? out.any : svBeen(run, x.loc) ? out.behind : out.ahead).push(x);
  }
  return out;
}

// don't rebuild the page under your fingers while you're typing in it
function svRender() {
  const a = document.activeElement;
  if (a && a.matches("#view input:not([type=checkbox]), #view select, #view textarea")) a.addEventListener("blur", () => setTimeout(render, 150), { once: true });
  else render();
}

let svStarted = 0;
/** Everything that was read from the game, after a reset. */
function svForget() {
  SV.files = SV.profile = SV.opt = null;
  SV.worlds = new Map();
  svCache.clear(); svFresh.clear();
  svSeen = svLast = svLastSlot = svSpot = null;
  svFeed = []; svWas = "";
  svOpened = svAsked = svTidied = svDiffOpen = false;
  chUi.failed = chUi.compare = false; chUi.problem = "";
  clearTimeout(svAgain);
}
function svStart() {
  svStarted = Date.now();
  if (window.runCompass && window.runCompass.onReadSave) window.runCompass.onReadSave(() => { location.hash = "#/characters"; });
  if (!svCanLive()) return;
  window.runCompass.watchSave(() => svLive());
  if (window.runCompass.watchGame) window.runCompass.watchGame((on) => { if (on !== svGame) { svGame = on; if (on) { // the game was started: follow it again, whoever you were looking at
      svLastSlot = null; svOpened = false;
      // we look every 10 seconds, so it may be running a bit longer. Was it already running when this app was started? Then a recent save counts too
      svGameSince = Date.now() - (Date.now() - svStarted < 20000 ? 15 * 60000 : 15000);
      svLive();
    }
    svPill(); svRefreshNow(); if (/^#\/(characters|runs|follow)?/.test(location.hash)) svRender(); } });
  setInterval(svRefreshNow, 30000); // keeps "2 minutes ago" right
  svPill();
  svLive(); // catch up with what happened while the app was closed
}

// ---------------------------------------------------------------- fading to where you are
let svAsked = false;
let svLastSlot = null; // the character you were playing when we last looked
let svOpened = false; // opened the run you're playing since the game was first seen running
let svWas = ""; // and the run: character, mode and roll
/** The run of the world you're in. In Ward 13: the world you were busy with. */
function svNowRun() {
  const mode = svMode(), roll = mode && svSeen.world[mode], cid = roll && svNowCampaign();
  if (!cid) return null;
  const find = (w) => { const x = svWorld(w, mode); return x.world && P.runs.find((r) => r.campaign === cid && r.world === x.world && r.storyline === x.story); };
  const at = svHere(roll, mode);
  if (at && at.world >= 0) { const r = find(roll.worlds[at.world]); if (r) return r; }
  const been = roll.worlds.filter((w) => w.visited).map(find).filter(Boolean);
  const left = been.filter((r) => !r.finished);
  return left[left.length - 1] || been[been.length - 1] || P.runs.find((r) => r.campaign === cid) || null;
}
/** The Live pill in the top bar: take you to the run you're playing, at the place you're in (Ward 13: its page). */
async function svGoNow() {
  if (!svFollowing()) return;
  if (SV.profile && !chIsGame(P.char)) { await chUse("s" + SV.profile.active, { quiet: true }); await svLive(); } // you were looking at another character
  const run = svSeen && svNowRun();
  if (!run) { location.hash = "#/runs"; return; }
  const mode = svMode(), at = svHere(svSeen.world[mode], mode), l = at && at.world >= 0 && svPlace(run.world, at.place);
  P.activeRun = run.id; save(); closeModal();
  location.hash = at && at.place === "Ward 13" ? "#/ward13" : `#/run/${run.id}${l && l.storylines.includes(run.storyline) ? "/" + l.id : ""}`;
}
/** Once per new roll: what it can give from your hunt list, straight from the save */
let huntToldRoll = "";
function huntRollNote(mode, roll, key) {
  if (huntToldRoll === key) return;
  huntToldRoll = key;
  const hl = huntLine(null, huntRollVerdict(mode, roll));
  if (hl) toast(`🎯 New ${mode === "adventure" ? "adventure" : "campaign"}: ${hl}`, 9000);
}
/** Nothing open that shouldn't be interrupted? */
function svFree() {
  const box = $("#lightbox"), a = document.activeElement;
  return $("#modal").hidden && !(box && !box.hidden) && !(a && a.matches("input:not([type=checkbox]), select, textarea"));
}
/** Another character, or campaign <-> adventure, or a reroll: go to that run. */
function svSwitched(shown) {
  const mode = svMode(), roll = mode && svSeen.world[mode];
  if (!roll || !svInWorld()) return false;
  const now = `${svSeen.link.slot}:${mode}:${roll.rollId}`, was = svWas || now;
  const first = !svOpened; // the first time since the game was started
  if (shown) svOpened = true;
  if (was === now && !first) { svWas = now; return false; }
  if (was !== now) huntRollNote(mode, roll, now); // just rerolled: is it worth playing for your hunt list? Said before you set foot in it
  const run = shown && svNowRun();
  if (shown && !run) { svOpened = !first; svWas = was; return false; } // rolled, but you haven't set foot in it yet: wait for that
  svWas = now;
  const open = /^#\/run\/([^/]+)/.exec(location.hash), cur = open && getRun(open[1]);
  if (was === now && cur && cur.campaign === run.campaign) return false; // you already have it open
  if (!run || !svFree() || !/^(#?\/?$|#\/(runs?|characters|follow|ward13)(\/|$))/.test(location.hash)) return true;
  const other = was.split(":")[0] !== String(svSeen.link.slot);
  const at = svHere(roll, mode), l = at && at.world >= 0 && svPlace(run.world, at.place);
  const town = !!at && at.place === "Ward 13"; // in town: the Ward 13 page, not the world you were last in
  const go = () => { P.activeRun = run.id; save(); if (!/^#\/follow/.test(location.hash)) location.hash = town ? "#/ward13" : `#/run/${run.id}${l && l.storylines.includes(run.storyline) ? "/" + l.id : ""}`; render();
    const hl = huntToldRoll !== now && huntLine(run.campaign); if (hl) setTimeout(() => toast("🎯 " + hl, 7000), 900); }; // a new run: worth keeping for your hunt list?
  const kind = mode === "adventure" ? "Adventure" : "Campaign", st = storyOf(run).name, wn = worldShort(run.world);
  if (!svFadeOn()) { go(); return true; }
  svFade({ world: town ? "ward13" : run.world, big: true, over: other ? `Now playing ${chInfo(P.char).name}` : "Now playing", title: kind,
    under: town ? "In Ward 13" : st !== wn ? `${wn} · ${st}` : wn, note: roll.difficulty }, go);
  return true;
}

const svFadeOn = () => P.settings.saveFade !== false;
let svSpot = null; // where we last saw you: { key, id, been, newer }

/** Where you are, as far as the save tells: an area you just set foot in, or else your last World Stone or checkpoint. */
function svHere(roll, mode) {
  return svSpot && svSpot.newer && svSpot.roll === `${svSeen.link.slot}:${mode}:${roll.rollId}` ? svSpot.newer : roll.at;
}
let svRushAt = "", svRushKey = ""; // in Boss Rush mode: "rush" or "town" (Ward 13), last time we looked; and what its rounds were
function svArrive(shown) {
  const mode = svMode(), roll = mode && svSeen.world[mode];
  // Boss Rush only counts while you're actually in the game, not with the game closed or in the main menu
  const br = mode === "bossrush" && svInWorld() ? svSeen.world.rush : null;
  const where = !br ? "" : /ward_?13|town/i.test(svSeen.world.where || "") || br.rounds.every((r) => r.done) ? "town" : "rush";
  const rk = JSON.stringify(br), page = location.hash;
  if (where && where !== svRushAt && shown && svFadeOn() && svFree()) {
    if (where === "rush" && !/^#\/checklist\/bossrush/.test(page))
      svFade({ world: "bossrush", big: true, over: "Now playing", title: "Boss Rush" }, () => { location.hash = "#/checklist/bossrush"; });
    else if (where === "town" && !/^#\/ward13/.test(page))
      svFade({ world: "ward13", over: "Back in", title: "Ward 13" }, () => { location.hash = "#/ward13"; });
  } else if (where === "rush" && rk !== svRushKey && shown && /^#\/checklist\/bossrush/.test(page)) svRender(); // a boss beaten: the page moves along
  svRushAt = where; svRushKey = rk;
  if (!roll) return;
  const rollKey = `${svSeen.link.slot}:${mode}:${roll.rollId}`;
  const id = roll.at ? `${roll.at.place}/${roll.at.stone || ""}` : "";
  const been = new Set(roll.worlds.flatMap((w) => w.places.filter((p) => p.visited).map((p) => p.name)));
  const prev = svSpot && svSpot.roll === rollKey ? svSpot : null;
  let newer = null;
  if (prev && prev.id === id) {
    newer = prev.newer;
    roll.worlds.forEach((w, i) => { for (const p of w.places) if (p.visited && !prev.been.has(p.name)) newer = { place: p.name, stone: "", world: i }; });
  }
  svSpot = { roll: rollKey, id, been, newer, last: prev ? prev.last : "", at: prev ? prev.at : null, left: "" };
  const at = newer || roll.at;
  if (!at) return;
  const name = `${at.world}:${at.place}:${at.place === "The Labyrinth" ? at.stone : ""}`;
  const moved = svSpot.last && svSpot.last !== name;
  const otherWorld = moved && svSpot.last.split(":")[0] !== String(at.world);
  svSpot.last = name;
  // did you leave something in the place you came from?
  const from = svSpot.at;
  svSpot.at = at;
  svSpot.left = "";
  if (moved && from && from.world >= 0) {
    const x = svWorld(roll.worlds[from.world], mode), cid = svNowCampaign(), l = x.world && svPlace(x.world, from.place);
    const run = l && !["zone", "world-boss"].includes(l.kind) && P.runs.find((r) => r.campaign === cid && r.world === x.world && r.storyline === x.story);
    const left = run ? svLeftAt(run, l.id) : [];
    if (left.length) {
      svSpot.left = `You left ${left.slice(0, 2).map((i) => i.name).join(left.length > 2 ? ", " : " and ")}${left.length > 2 ? ` and ${left.length - 2} more` : ""} in ${l.name}`;
      svFeed.unshift({ t: Date.now(), text: svSpot.left }); svFeed.length = Math.min(svFeed.length, 4);
      if (shown) toast($("#toast").hidden ? svSpot.left : `${$("#toast").textContent} · ${svSpot.left}`, 6000);
    }
  }
  if (moved && shown && svFadeOn()) svGoThere(roll, mode, at, otherWorld);
}
function svGoThere(roll, mode, at, otherWorld) {
  const cid = svNowCampaign();
  // only when you're following along: not while you look something up, type, or have a window open
  const open = /^#\/(run\/([^/]+)|runs|ward13)?/.exec(location.hash || "#/"), seen = open && open[2] && getRun(open[2]);
  const fl = /^#\/follow/.test(location.hash);
  const here = fl || /^#?\/?$/.test(location.hash) || (open && (open[1] === "runs" || open[1] === "ward13")) || (seen && seen.campaign === cid);
  if (at.place === "Ward 13") { // back in town: open the Ward 13 page
    if (!here || !svFree() || open[1] === "ward13") return;
    const n = wdReadyList().length;
    svFade({ world: "ward13", over: "Back in", title: "Ward 13", note: n ? `${plural(n, "thing")} you can make now` : "", left: svSpot.left },
      () => { if (fl) render(); else location.hash = "#/ward13"; });
    return;
  }
  if (!(at.world >= 0)) return;
  const x = svWorld(roll.worlds[at.world], mode);
  const run = x.world && P.runs.find((r) => r.campaign === cid && r.world === x.world && r.storyline === x.story);
  if (!run || !here || !svFree()) return;
  const l = svPlace(x.world, at.place) || (at.stone && svPlace(x.world, at.stone));
  const fits = l && l.storylines.includes(run.storyline);
  const need = fits ? neededAt(l.id, runCtx(run)).length : 0;
  svFade({
    world: x.world, big: otherWorld,
    over: otherWorld ? "Now entering" : `${worldShort(x.world)}${x.name !== worldShort(x.world) ? " · " + x.name : ""}`,
    title: otherWorld ? worldShort(x.world) : fits ? l.name : at.place,
    under: otherWorld ? (x.name !== worldShort(x.world) ? x.name : "") : "",
    note: need ? `${plural(need, "item")} you still need here` : "",
    left: svSpot.left,
    img: fits ? locImg(l) : "",
  }, () => { P.activeRun = run.id; save(); if (fl) render(); else location.hash = `#/run/${run.id}${fits ? "/" + l.id : ""}`; });
}

const SV_FADE_COLORS = { bossrush: "#5a1c1c", ward13: "#5b4b38", losomn: "#7a4a22", yaesha: "#2f5a2c", nerud: "#23506e", labyrinth: "#4a4570", "root-earth": "#6b2320" };
let svFading = null;
/** The title card: a band across the middle of the screen, over the page you're taken to. then() changes the page first,
    so nothing big has to be redrawn while the card moves (a full-screen fade stuttered while the game was busy with the graphics card). */
async function svFade(f, then) {
  if (svFading) svFading();
  if (document.hidden) { then(); return; } // minimised: nobody to show it to
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pic = null;
  if (f.img) pic = await new Promise((ok) => { // a slow picture shouldn't hold things up
    const im = new Image();
    im.referrerPolicy = "no-referrer"; im.alt = "";
    im.onerror = () => ok(null);
    setTimeout(() => ok(null), 1500);
    im.src = f.img;
    im.decode().then(() => ok(im), () => ok(null)); // decoded before it shows, so the first frames don't hitch
  });
  then();
  const el = document.createElement("div");
  el.className = `sv-fade ${f.big ? "big" : ""} ${calm ? "calm" : ""}`;
  el.setAttribute("role", "status");
  el.style.setProperty("--w", SV_FADE_COLORS[f.world] || "#333");
  el.innerHTML = `<div class="sv-fade-text"><span class="sv-fade-over">${esc(f.over)}</span><h1>${esc(f.title)}</h1><i></i>
      ${f.under ? `<span class="sv-fade-under">${esc(f.under)}</span>` : ""}${f.note ? `<span class="sv-fade-note">${esc(f.note)}</span>` : ""}${f.left ? `<span class="sv-fade-left">${esc(f.left)}</span>` : ""}</div>`;
  if (pic) el.prepend(pic);
  document.body.append(el);
  const T = calm ? [150, 2000, 150] : [350, f.big ? 2800 : 2200, 500]; // in, hold, out (ms)
  const times = [];
  let over = false;
  const end = (ms) => {
    if (over) return;
    over = true; times.forEach(clearTimeout);
    el.style.transitionDuration = ms + "ms"; el.classList.remove("on");
    setTimeout(() => el.remove(), ms + 60);
    document.removeEventListener("keydown", key); svFading = null;
  };
  const key = (e) => { if (e.key === "Escape") end(200); };
  svFading = () => end(0);
  el.addEventListener("click", () => end(200)); // in a hurry? click it away
  document.addEventListener("keydown", key);
  el.style.transitionDuration = T[0] + "ms";
  // two frames later: the new page has been drawn by then, so the card starts on a quiet screen
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!over) el.classList.add("on"); }));
  times.push(setTimeout(() => end(T[2]), T[0] + T[1] + 40));
}
function svFadeTry() {
  const roll = svSeen && svMode() && svSeen.world[svMode()];
  const at = roll && svHere(roll, svMode());
  const x = at && at.world >= 0 ? svWorld(roll.worlds[at.world], svMode()) : null;
  const l = (x && x.world && svPlace(x.world, at.place)) || DB.loc.get("great-sewers") || DB.worlds[0].locations[0];
  const w = DB.worlds.find((y) => y.locations.some((z) => z.id === l.id));
  svFade({ world: w.world.id, over: worldShort(w.world.id), title: l.name, note: "This is how it looks", img: locImg({ ...l, world: w.world.id }) }, () => {});
}
