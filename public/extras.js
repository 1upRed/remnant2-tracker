"use strict";
/* The small stuff besides items: quest items, Tomes and Simulacrum in a run, and the Archetypes, Prisms and
   Achievements tabs of the checklist. Kept small on purpose. The lists are in extras-data.js. */
const XT = window.EXTRAS;
const XT_TABS = {
  checklist: [["", "☑", "Items"], ["archetypes", "♜", "Archetypes"], ["bosses", "☠", "Bosses"], ["bossrush", "⚔", "Boss Rush"], ["achievements", "★", "Achievements"], ["stats", "▤", "Stats"]],
  loadouts: [["", "⛨", "My loadout"], ["builds", "⚭", "Builds"], ["traits", "✚", "Traits"], ["prism", "◈", "Prism"]],
};
const XT_PICK = { tome: ["📖", "Tome of Knowledge"], sim: ["◆", "Simulacrum"] };
const xtOpen = new Set(); // lists that are folded out

/** Remembers what the profile says about achievements, prisms and materials, so it's there without the save too. */
function xtFromSave(profile) {
  xtCheckRolls(profile);
  const before = JSON.stringify([P.goals, P.prisms, P.awards, P.reward]);
  const reward = {}; // bosses each character killed for the campaign rewards
  for (const c of profile.characters) reward["s" + c.slot] = [...Object.values(XT.challenges).flat().map(([id]) => id), ...BS.bosses.map((b) => b.done).filter(Boolean)].filter((id) => c.goals[id]);
  P.awards = profile.awards; P.reward = reward;
  const goals = { ...P.goals }, prisms = { ...P.prisms };
  for (const c of profile.characters) {
    for (const a of XT.achievements) if (c.goals[a.id]) goals[a.id] = Math.max(goals[a.id] || 0, c.goals[a.id]); // they count for the whole account
    const key = "s" + c.slot;
    prisms[key] = { hand: (prisms[key] || {}).hand || {}, list: c.prisms, materials: c.materials, fragments: c.fragments, worn: c.worn };
  }
  P.goals = goals; P.prisms = prisms;
  if (JSON.stringify([P.goals, P.prisms, P.awards, P.reward]) === before) return;
  save();
  if (/^#\/(checklist\/.|loadouts)/.test(location.hash)) svRender();
}

// ---------------------------------------------------------------- campaign and Hardcore rewards
const xtReward = (id) => XT.rewards[id] || null;
/** Your account has unlocked it, so every character can buy it. */
function xtUnlocked(id) {
  const r = xtReward(id), have = P.awards || [];
  return !!r && !!r.award && (r.award === "any" ? have.some((a) => /^AccountAward_FinishCampaign_/.test(a)) : have.includes(r.award));
}
function xtRewardPill(id) {
  const r = xtReward(id);
  if (!r) return "";
  return `<span class="pill xt-reward" title="${esc(r.text)}${xtUnlocked(id) ? `. Unlocked: buy it from ${r.buy}` : ""}">${r.tag === "Hardcore" ? "☠ " : "⚑ "}${r.tag}</span>`;
}
/** One line: how to get it, or that you can buy it already. */
const xtRewardText = (id) => { const r = xtReward(id); return !r ? "" : xtUnlocked(id) ? `Unlocked: buy it from ${r.buy} in Ward 13` : r.text + (r.buy ? `, then buy it from ${r.buy}` : ""); };
function xtRewardBox(id) {
  const r = xtReward(id);
  if (!r || owned(id)) return "";
  const list = XT.challenges[r.award], done = (P.reward || {})[P.char];
  return `<div class="lockbox xt-rewardbox"><b>${r.tag === "Hardcore" ? "☠ Hardcore reward" : r.tag === "Campaign" ? "⚑ Campaign reward" : `⚑ Reward for ${r.tag}`}</b>
    <div>${xtUnlocked(id) ? `✓ Your account has unlocked this. Any of your characters can buy it from ${r.buy} in Ward 13.` : `${esc(r.text)}.${r.buy ? ` After that, any of your characters can buy it from ${r.buy} in Ward 13.` : ""}`}</div>
    ${!xtUnlocked(id) && list && done ? `<div class="xt-needs">${esc(chInfo(P.char).name)}: ${list.map(([g, name]) => `<span class="xt-chip ${done.includes(g) ? "got" : ""}">${esc(name)}${done.includes(g) ? " ✓" : ""}</span>`).join("")}</div>` : ""}</div>`;
}

// ---------------------------------------------------------------- in a run
const xtCarry = (run) => (run && campaignOf(run).carry) || [];
const xtQuest = (id) => XT.quest.find((q) => q.id === id);
/** A dream in the inventory of the character you're looking at (from the profile, so it stays after a reroll) */
function xtDreamHave(q) {
  if (typeof SV === "undefined" || !SV.profile || !P.char || P.char === "m") return false;
  const c = (SV.profile.characters || []).find((x) => x.slot === chSlot(P.char));
  return !!c && q.game.some((g) => (c.owned || []).includes(g));
}
/** How many pieces of a quest item you have in this run, from the save or ticked by hand. */
function xtGot(run, q) {
  if (q.dream) return xtDreamHave(q) || (run && (run.quest || {})[q.id]) ? 1 : 0;
  const n = q.game.filter((g) => xtCarry(run).includes(g)).length;
  return n || (run && (run.quest || {})[q.id] ? q.game.length : 0);
}
/** Quest items you need more of, like "Trinity Mementos (3)": how many you carry now, out of how many. */
const xtNeed = (q) => +((/\((\d+)\)$/.exec(q.name) || [])[1] || 0);
function xtHave(run, q) {
  if (!run || !xtGot(run, q)) return 0;
  if (!q.game.some((g) => xtCarry(run).includes(g))) return xtNeed(q); // ticked by hand
  if (q.game.length > 1) return q.game.filter((g) => xtCarry(run).includes(g)).length; // separate pieces, like the dolls
  return (campaignOf(run).carryN || {})[q.game[0]] || 1; // one stack, like the coins
}
function xtQuestName(q, run) {
  const need = xtNeed(q), have = need && xtHave(run, q);
  return need && have && have < need ? `${q.name.replace(/\s*\(\d+\)$/, "")} ${have} / ${need}` : q.name;
}
/** The rare items this quest item opens in this run (it's one of the pieces they need): item names */
function xtRareFor(q, run) {
  if (!run || !q.loc) return [];
  return rareHere(run, runCtx(run)).filter((x) => ((x.src.alsoLocs || []).includes(q.loc) && xtUses(x.src, q)) || x.via.some((v) => xtUses(v.src, q))).map((x) => x.it.name);
}
const xtQuestChip = (q, run) => {
  const rare = xtRareFor(q, run), noCatcher = q.dream && !owned("dreamcatcher");
  const title = rare.length ? `Needed for ${rare.join(", ")}, a rare chance this run` : noCatcher ? "A dream to catch here, once you have the Dreamcatcher" : q.dream ? "A dream to catch here with the Dreamcatcher" : "";
  return `<span class="xt-chip link ${run && xtGot(run, q) ? "got" : ""} ${rare.length ? "rare" : ""} ${noCatcher ? "dim" : ""}" data-act="xt-quest" data-id="${q.id}" data-run="${run ? run.id : ""}" ${title ? `title="${esc(title)}"` : ""}>${rare.length ? "★" : q.dream ? "☾" : "🗝"} ${esc(xtQuestName(q, run))}${run && xtGot(run, q) ? " ✓" : ""}</span>`;
};

/** The "Also here" line of a place. */
function xtHere(run, locId) {
  const pick = (run && run.saved && (run.saved.pick || {})[locId]) || {};
  const chips = Object.keys(XT_PICK).filter((k) => k in pick).map((k) => `<span class="xt-chip ${pick[k] ? "got" : ""}" title="${pick[k] ? "You picked it up in this run" : "Lies somewhere in this area in this run"}">${XT_PICK[k][0]} ${XT_PICK[k][1]}${pick[k] ? " ✓" : ""}</span>`);
  chips.push(...XT.quest.filter((q) => q.loc === locId).map((q) => xtQuestChip(q, run)));
  return bsHere(run, locId) + (chips.length ? `<div class="xt-line"><span>Also here</span>${chips.join("")}</div>` : "");
}

/** Does this way of getting an item use the quest item? ("Memory Core 2" and "Memory Core II" are the same thing) */
const xtNorm = (x) => wkPlain(String(x)).toLowerCase().replace(/\bii\b/g, "2");
const xtUses = (src, q) => (src.mats || []).some((m) => xtNorm(m).includes(xtNorm(q.name)));
// The Dranception: talk to a Dran in six places, in this order, without dying, for the Occult Vessel (Anguish). wiki.gg + Fextralife
const XT_DRAN = [["ethereal-manor", "Ethereal Manor, escape with a Liquid Escape"], ["red-throne", "The Red Throne"], ["fractured-ingress", "Fractured Ingress"],
  ["talratha-refuge", "Tal Ratha's Refuge, through the Eon Vault"], ["ashen-wasteland", "Ashen Wasteland, past the trainyard"], ["tormented-asylum", "Tormented Asylum: Dran's Dream"]];
/** Is each Dran place in this campaign? st: yes, always (Labyrinth and Root Earth are in every campaign), hidden, no, later, never */
function xtDranCheck(run) {
  const runs = campaignRuns(run), adventure = campaignOf(run).kind === "adventure";
  return XT_DRAN.map(([id, label]) => {
    const L = DB.loc.get(id), r = runs.find((x) => x.world === L.world), fixed = ["labyrinth", "root-earth"].includes(L.world);
    const st = !r ? (adventure ? (fixed ? "never" : "no") : fixed ? "always" : "later") : activeLocs(r).has(id) ? "yes" : r.saved && (r.saved.hidden || []).includes(id) ? "hidden" : "no";
    return { id, label, world: L.world, st };
  });
}
/** Does this campaign have every Dran stop? Then Anguish lights up. */
const xtDranOk = (run) => !!run && !owned("anguish") && xtDranCheck(run).every((x) => ["yes", "always"].includes(x.st));
/** Anguish, lit up, for Next steps: only when this campaign has every stop. */
const xtDranLit = (run) => xtDranOk(run) ? `<div class="dran-lit">${miniItem(DB.item.get("anguish"), "🔮 This campaign has every Dran stop for the Occult Vessel")}</div>` : "";
/** The checklist of the six stops, for the Anguish box. */
function xtDran(run, full = false) {
  const rules = `<p class="dim">From the Ethereal Manor on you mustn't die, or you start over (forced deaths count, and paying the Red Prince too, say players). Dran's Dream only works in your Campaign; the Losomn, Yaesha and N'Erud stops can also be done in Adventure rerolls.</p>`;
  if (!run) return full ? `<div class="dran"><b>Occult Vessel: the six Dran</b><ol>${XT_DRAN.map(([, l]) => `<li>${esc(l)}</li>`).join("")}</ol>${rules}</div>` : "";
  const c = xtDranCheck(run), ok = c.every((x) => ["yes", "always"].includes(x.st));
  if (!full && !ok) return "";
  const say = { yes: "✓", always: "✓", hidden: "◌", no: "✗", later: "…", never: "✗" };
  const why = { yes: "in this campaign", always: "in every campaign", hidden: "in this campaign, not found yet", no: "didn't roll this time", later: "world not reached yet", never: "only in a Campaign" };
  return `<div class="dran ${ok ? "ok" : ""}"><b>${ok ? "🔮 This campaign has everything for the Occult Vessel" : "Occult Vessel in this campaign"}</b>
    <ol>${c.map((x) => `<li class="${x.st}"><span>${say[x.st]}</span> <a class="lk" data-act="place" data-id="${x.id}">${esc(x.label)}</a> <small>${esc(worldShort(x.world))} · ${why[x.st]}</small></li>`).join("")}</ol>
    ${ok && !full ? `<p class="dim">Talk to the Dran in this order to get Anguish. <a class="lk" data-act="item" data-id="anguish">All steps</a></p>` : ""}${rules}</div>`;
}

/** For a way to get an item that uses a quest item (Dria's Anklet, a key, ...): do you carry it, and if not,
    where to get it and whether that place is in this campaign. */
/** Already past this quest item: you carry what came out of it (the Bookbound Medallion from inside the Misplaced Memoir). */
const xtOpened = (run, q) => XT.quest.some((x) => x.from === q.id && xtGot(run, x));
function xtNeedLine(src, run, it) {
  if (!src || (it && owned(it.id))) return "";
  if (it && it.id === "anguish") return xtDran(run, true);
  return XT.quest.filter((q) => !q.dream && xtUses(src, q) && !(run && xtOpened(run, q))).map((q) => {
    const name = esc(wkPlain(q.name)), L = q.loc && DB.loc.get(q.loc);
    if (run && xtGot(run, q)) return `<div class="xt-need got">🗝 You carry ${name} ✓</div>`;
    if (!L) return `<div class="xt-need">🗝 First get ${name}</div>`;
    let where = "";
    if (run) {
      const r = campaignRuns(run).find((x) => x.world === L.world), other = r && r !== run ? ` (${esc(worldShort(L.world))})` : "";
      where = !r ? ` · ${esc(worldShort(L.world))} isn't in this campaign`
        : activeLocs(r).has(L.id) ? ` · <b>in this run</b>${other}`
        : r.saved && (r.saved.hidden || []).includes(L.id) ? ` · in this run${other}, you haven't been there yet`
        : " · didn't roll this run";
    }
    return `<div class="xt-need">🗝 First get ${name} at <a class="lk" data-act="place" data-id="${L.id}">${esc(L.name)}</a>${where}</div>`;
  }).join("");
}
/** Could you have the quest items this way of getting something needs? false only when one isn't in your bag and its place
    can't be in this campaign anymore (its world isn't in it, or the game save says it didn't roll). */
function xtQuestOk(run, src) {
  return XT.quest.filter((q) => !q.dream && xtUses(src, q)).every((q) => {
    const L = q.loc && DB.loc.get(q.loc);
    if (!L || xtGot(run, q) || xtOpened(run, q)) return true;
    const r = campaignRuns(run).find((x) => x.world === L.world);
    if (!r) return worldCanCome(run, L.world);
    return !r.saved || activeLocs(r).has(L.id) || (r.saved.hidden || []).includes(L.id);
  });
}
/** Before you reroll: what the quest items you carry can still get you, in every world of this campaign,
    or why not anymore (a choice you made, or the place didn't roll). */
function xtCanStill(run) {
  const runs = campaignRuns(run), ctxs = new Map(), ctxOf = (r) => ctxs.get(r) || ctxs.set(r, runCtx(r)).get(r);
  const out = [];
  for (const q of XT.quest.filter((x) => !x.dream && xtGot(run, x))) {
    for (const id of q.gives) {
      const it = DB.item.get(id);
      if (!it || !dlcOn(it) || owned(id)) continue;
      const r = runs.find((x) => x.world === it.world);
      if (!r) { out.push({ q, it, ok: false, why: `${worldShort(it.world)} isn't in this campaign` }); continue; }
      const ctx = ctxOf(r), s = statusIn(it, ctx);
      // only the ways that use this quest item count (the Repair Tool is also Warden starting gear, which has nothing to do with Memory Core II)
      const uses = it.sources.filter((x) => xtUses(x, q));
      if (uses.length && !uses.some((x) => srcInRun(x, ctx))) {
        if (uses.some((x) => DB.loc.get(x.loc).storylines.includes(r.storyline))) out.push({ q, it, ok: false, why: s.why ? s.why.replace(/^./, (c) => c.toLowerCase()) : "the place for it didn't roll" });
        continue; // only in another storyline: this quest item can never get it
      }
      if (s.st === "available" || s.st === "blocked") {
        const at = (s.sources || []).map((x) => x.loc).find((l) => ctx.active.has(l));
        out.push({ q, it, ok: true, run: r, at, why: s.st === "blocked" ? `first get ${s.missing.map((m) => (DB.item.get(m) || { name: m }).name).join(", ")}` : "" });
      } else if (s.st === "locked") {
        const src = ctx.relevant(it).find((x) => x.choice && ctx.rejected.has(x.choice)), [cid] = src ? src.choice.split(":") : [];
        const c = cid && DB.choice.get(cid), o = c && c.options.find((x) => x.id === (r.choices || {})[cid]);
        out.push({ q, it, ok: false, why: o ? `you chose “${o.label}”` : "a choice you made closed it" });
      } else if (s.st !== "elsewhere") out.push({ q, it, ok: false, why: s.st === "absent" ? "it wasn't there this time" : "the place for it didn't roll" });
      // "elsewhere": only in another storyline. Quest items reset every run, so this one can never get it: not worth a line
    }
  }
  return out;
}
function xtReroll(run) {
  const list = xtCanStill(run);
  if (!list.length) return "";
  const yes = list.filter((x) => x.ok), no = list.filter((x) => !x.ok);
  const sub = (x) => `🗝 ${esc(xtQuestName(x.q, run))} · ${x.ok ? [x.at && esc(DB.loc.get(x.at).name), x.run !== run && esc(worldShort(x.run.world)), x.why && esc(x.why)].filter(Boolean).join(" · ") : esc(x.why)}`;
  return `<div class="next-group-title">Before you reroll</div>
    <div class="dim" style="font-size:12px;margin-bottom:4px">${yes.length ? "What you carry can still get you, in all worlds of this campaign." : "What you carry can't get you anything new anymore this campaign."}</div>
    ${yes.map((x) => miniItem(x.it, sub(x))).join("")}
    ${no.length ? `<div class="xt-gone">${yes.length ? `<div class="dim" style="font-size:12px;margin:8px 0 4px">Not anymore this campaign</div>` : ""}${no.map((x) => miniItem(x.it, sub(x))).join("")}</div>` : ""}`;
}

/** Two small lines in Next steps: pickups that are left in this world, and the quest items you carry. */
function xtRun(run) {
  // what still lies in places of this run, per kind: "📖 Tomes of Knowledge still in: Phantom Wasteland, The Hatchery"
  const picks = Object.entries((run.saved && run.saved.pick) || {}).filter(([loc]) => DB.loc.has(loc));
  const left = Object.keys(XT_PICK).map((k) => {
    const at = picks.filter(([, p]) => p[k] === false).map(([loc]) => loc);
    if (!at.length) return "";
    const what = k === "tome" ? (at.length === 1 ? "Tome of Knowledge" : "Tomes of Knowledge") : XT_PICK[k][1];
    return `<div class="xt-line"><span>${XT_PICK[k][0]} ${what} still in</span>${at.map((loc) => `<span class="xt-chip link" data-act="go" data-href="#/run/${run.id}/${loc}" title="Open ${esc(DB.loc.get(loc).name)}">${esc(DB.loc.get(loc).name)}</span>`).join("")}</div>`;
  }).join("");
  // a dream stays in your inventory for good: only show it in a run of the world it's used in
  const carry = XT.quest.filter((q) => xtGot(run, q) && (!q.dream || (DB.loc.get(q.loc) || {}).world === run.world)).map((q) => xtQuestChip(q, run).replace(" got", "").replace(" ✓", ""));
  for (const g of xtCarry(run)) if (!XT.quest.some((q) => q.game.includes(g))) carry.push(`<span class="xt-chip">🗝 ${esc(xtWords(g.split("_").pop()))}</span>`); // one that isn't in the list
  return `${left}
    ${carry.length ? `<div class="xt-line"><span>You carry</span>${carry.join("")}</div>` : ""}`;
}

function xtQuestModal(id, runId) {
  const q = xtQuest(id), run = runId && getRun(runId), l = q.loc && DB.loc.get(q.loc);
  const got = run ? xtGot(run, q) : q.dream && xtDreamHave(q) ? 1 : 0, fromSave = q.dream ? xtDreamHave(q) : run && q.game.some((g) => xtCarry(run).includes(g));
  const all = q.gives.filter((g) => DB.item.has(g) && dlcOn(DB.item.get(g)));
  // in a run: what it can get you there, and apart from that what it does in another storyline (quest items reset every run)
  const away = (g) => { const it = DB.item.get(g), r = run && campaignRuns(run).find((x) => x.world === it.world); return !!r && statusIn(it, runCtx(r)).st === "elsewhere"; };
  const gives = all.filter((g) => !away(g)), other = all.filter(away);
  wkStep("xt-quest", id, q.name, runId || "");
  openModal(`<div class="row" style="flex-wrap:wrap">${q.dream ? `<span class="pill kind">Dream</span><span class="pill">Caught with the Dreamcatcher</span><span class="pill">Stays after a reroll</span>${owned("dreamcatcher") ? "" : `<span class="pill blocked">You need the Dreamcatcher first</span>`}` : `<span class="pill kind">Quest item</span><span class="pill">Resets every run</span>`}${got ? `<span class="pill">${(() => { const need = xtNeed(q) || q.game.length, have = xtNeed(q) ? xtHave(run, q) : got; return need > 1 && have < need ? `You have ${have} of ${need}` : "You have it"; })()}</span>` : ""}</div>
    <h1 style="margin-top:10px">${q.dream ? "☾" : "🗝"} ${esc(q.name)}</h1>
    <p class="muted">${lk(q.use, q.id)}</p>
    ${l ? `<p>${q.dream ? "Caught in" : "Found in"}: <a href="#" data-act="xt-place" data-id="${l.id}">${esc(l.name)}</a></p>` : ""}
    ${gives.length ? `<div class="section-title">Can get you</div><div class="gives">${gives.map((g) => itemChip(g)).join(" ")}</div>` : ""}
    ${other.length ? `<p class="dim">In another storyline it's also used for ${other.map((g) => itemChip(g)).join(" ")}. Quest items reset every run, so not with this one.</p>` : ""}
    <div class="modal-actions">${rpWrong(wkPlain(q.name), q.use || "")}<span class="spacer"></span>${run && !fromSave ? `<button class="btn small" data-act="xt-have" data-id="${q.id}" data-run="${run.id}">${got ? "I don't have it" : "I have it"}</button>` : ""}</div>${wkSpot("quest:" + id)}`);
  wkFillName("quest:" + id, wkPlain(q.name));
}

// ---------------------------------------------------------------- checklist tabs
/** The tabs on top of a page. */
const pageTabs = (group, on) => `<nav class="ptabs">${XT_TABS[group].map(([id, icon, label]) => `<button class="${on === id ? "on" : ""}" data-act="go" data-href="#/${group}${id ? "/" + id : ""}"><i>${icon}</i>${label}</button>`).join("")}</nav>`;
const xtHead = (id, title, text) => `${pageTabs("checklist", id)}<div class="page-head"><div><h1>${title}</h1><p>${text}</p></div></div>`;
const xtFold = (id, title, html) => `<details class="xt-fold" data-xt="${id}" ${xtOpen.has(id) ? "open" : ""}><summary>${title}</summary>${html}</details>`;
const xtTick = (act, id, on, title) => `<button class="check ${on ? "on" : ""}" data-act="${act}" data-id="${id}" title="${title}">✓</button>`;
function viewExtras(tab) {
  return tab === "bosses" ? bsView() : tab === "bossrush" ? brView() : tab === "achievements" ? xtAchievements() : tab === "stats" ? stView() : xtArchetypes();
}

function xtArchetypes() {
  const all = visibleItems().filter((it) => it.type === "archetype");
  const shop = (it) => it.sources[0].loc === "ward13-shops";
  const row = (it) => {
    const s = it.sources[0], needs = (s.needs || []).filter((n) => DB.item.has(n)), have = owned(it.id);
    return `<div class="xt-row ${have ? "done" : ""}" data-act="item" data-id="${it.id}">${checkBox(it.id)}${thumb(it)}<div class="xt-info"><b>${esc(it.name)}</b> ${pillDlc(it)}<span>${esc(s.how || "")}</span>
      ${needs.length && !have ? `<div class="xt-needs">Needs ${needs.filter(owned).length} of ${needs.length}: ${needs.map((n) => itemChip(n)).join("")}</div>` : ""}</div></div>`;
  };
  const block = (title, list) => { list.sort((a, b) => Number(owned(a.id)) - Number(owned(b.id)) || a.name.localeCompare(b.name)); const n = list.filter((x) => owned(x.id)).length;
    return `<div class="type-block"><div class="type-block-head"><h2>${title}</h2><span class="muted">${n} / ${list.length}</span></div><div class="xt-grid">${list.map(row).join("")}</div></div>`; };
  return xtHead("archetypes", "Archetypes", "How to unlock each one. Click for all the steps.") + block("Hidden in the worlds", all.filter((x) => !shop(x))) + block("From Ward 13", all.filter(shop));
}

const xtWords = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2");
const xtPart = (id) => (XT.legendary.find((x) => x.id === id) || XT.fusion.find((x) => x.id === id) || XT.slots.find((x) => x.id === id) || {}).name || xtWords(id);
function xtHasPrism(id) {
  const p = (P.prisms || {})[P.char] || {}, hand = (p.hand || {})[id];
  return hand !== undefined ? hand : (p.list || []).some((x) => x.id === id);
}
/** Below the prism page: the lists to look things up in. */
function xtPrisms() {
  const p = (P.prisms || {})[P.char] || {};
  const rows = XT.prisms.map((x) => {
    const have = xtHasPrism(x.id), mine = (p.list || []).find((y) => y.id === x.id);
    return `<div class="xt-row flat ${have && !mine ? "done" : ""}">${xtTick("xt-prism", x.id, have, "I have this prism")}<div class="xt-info"><b>${esc(x.name)}</b>${mine && mine.level ? ` <span class="pill">Level ${mine.level}</span>` : ""}<span>${esc(x.how)}</span></div></div>`;
  }).join("");
  const list = (rows2) => `<div class="xt-list">${rows2.join("")}</div>`;
  return `${xtFold("prism-get", `Where to get more prisms (you have ${XT.prisms.filter((x) => xtHasPrism(x.id)).length} of ${XT.prisms.length})`, `<div class="xt-grid">${rows}</div>`)}
    ${xtFold("fusion", `All fusions (${XT.fusion.length})`, list(XT.fusion.map((x) => `<div><b>${esc(x.name)}</b><span>${x.parts.map((y) => esc(xtPart(y))).join(" + ")}</span></div>`)))}
    ${xtFold("legendary", `All legendary bonuses (${XT.legendary.length})`, list(XT.legendary.map((x) => `<div><b>${esc(x.name)}</b><span>${esc(x.text)}</span></div>`)))}`;
}
/** A prism that leveled up since the last time we looked: did we predict it right? */
function xtCheckRolls(profile) {
  for (const c of profile.characters) for (const now of c.prisms) {
    const was = (((P.prisms || {})["s" + c.slot] || {}).list || []).find((x) => x.id === now.id);
    if (!was || was.seed === undefined || was.seed === now.seed || !now.parts.length) continue;
    let seed = was.seed >>> 0, ok = false;
    let n = 0;
    for (; n < 60 && !ok; n++) { seed = (Math.imul(seed, 196314165) + 907633515) >>> 0; ok = seed === now.seed >>> 0; }
    if (ok && n <= 3) { // one level: then we can also see if it was one of the three
      const S = Object.fromEntries(was.parts.filter(([id]) => PR.row.has(id))), up = now.parts.find(([id, lv]) => lv > (S[id] || 0));
      ok = !up || PR.isLeg(up[0]) || PR.roll(S, Object.fromEntries(now.fed || []), was.seed >>> 0).offers.includes(up[0]);
    }
    P.prismCheck = P.prismCheck || { ok: 0, miss: 0 };
    P.prismCheck[ok ? "ok" : "miss"]++;
  }
}

function xtAchieved(a) {
  const hand = (P.ach || {})[a.id];
  return hand !== undefined ? hand : ((P.goals || {})[a.id] || 0) >= a.n;
}
function xtAchievements() {
  const row = (a) => {
    const on = xtAchieved(a), n = (P.goals || {})[a.id] || 0, l = a.loc && DB.loc.get(a.loc);
    return `<div class="xt-row flat ${on ? "done" : ""}">${xtTick("xt-ach", a.id, on, "Done")}<div class="xt-info"><b>${esc(a.name)}</b>${!on && a.n > 1 && n ? ` <span class="pill">${n.toLocaleString("en")} / ${a.n.toLocaleString("en")}</span>` : ""}<span>${esc(a.text)}</span>
      ${!on && (l || a.item) ? `<div class="xt-needs">${l ? `<span class="xt-chip link" data-act="xt-place" data-id="${l.id}">⌖ ${esc(l.name)}</span>` : ""}${a.item ? itemChip(a.item) : ""}</div>` : ""}</div></div>`;
  };
  const todo = XT.achievements.filter((a) => !xtAchieved(a)), done = XT.achievements.filter(xtAchieved);
  return `${xtHead("achievements", "Achievements", `${done.length} of ${XT.achievements.length} done. They count for all your characters together.`)}
    <div class="xt-grid" style="margin-bottom:22px">${todo.map(row).join("") || `<div class="empty">All done!</div>`}</div>
    ${done.length ? xtFold("ach-done", `Done (${done.length})`, `<div class="xt-grid">${done.map(row).join("")}</div>`) : ""}`;
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=xt-]");
  if (!el) return;
  const { act, id } = el.dataset;
  if (act === "xt-quest") xtQuestModal(id, el.dataset.run);
  else if (act === "xt-place") { e.preventDefault(); placeModal(id); }
  else if (act === "xt-have") { const run = getRun(el.dataset.run); run.quest = { ...run.quest, [id]: !(run.quest || {})[id] }; save(); render(); closeModal(); }
  else if (act === "xt-ach") { P.ach = { ...P.ach, [id]: !xtAchieved(XT.achievements.find((a) => a.id === id)) }; save(); render(); }
  else if (act === "xt-prism") {
    const all = (P.prisms = P.prisms || {}), p = (all[P.char] = all[P.char] || {});
    p.hand = { ...p.hand, [id]: !xtHasPrism(id) }; save(); render();
  }
});
document.addEventListener("toggle", (e) => { const k = e.target.dataset && e.target.dataset.xt; if (k) { if (e.target.open) xtOpen.add(k); else xtOpen.delete(k); } }, true);
