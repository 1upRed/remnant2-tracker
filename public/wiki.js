"use strict";
/* The explanation from the wiki, right inside the item box, and clickable names.
   The text isn't part of Run Compass: it's read from remnant2.wiki.gg when you open the box (CC BY-NC-SA 4.0, with credit and a link). */

// ---------------------------------------------------------------- names you can click, in our own texts
const WK_NPCS = ["Ava McCabe", "McCabe", "Wallace", "Whispers", "Brabus", "Dr. Norah", "Mudtooth", "Leywise", "Nimue", "Duane", "Dwell", "Cass", "Custodian", "Drzyr Replicator", "Bedel of the Vaunnt", "Red Prince"];
let wkNamesHad = null;
const wkPlain = (m) => m.replace(/^\d+ /, "").replace(/ \(.*\)$/, "").trim();
/** name -> { act, id } of everything that has a box of its own. */
function wkNames() {
  if (wkNamesHad) return wkNamesHad;
  const by = new Map(), add = (name, act, id) => { if (name && name.length > 3 && !by.has(name)) by.set(name, { act, id }); };
  const common = ["mutator", "mod", "trait"]; // one-word names of these are ordinary words too, like Recovery or Striker
  for (const it of DB.items) if (it.name.includes(" ") || !common.includes(it.type)) add(it.name, "item", it.id);
  for (const q of XT.quest) { add(wkPlain(q.name), "xt-quest", q.id); if (/s$/.test(wkPlain(q.name))) add(wkPlain(q.name).slice(0, -1), "xt-quest", q.id); }
  for (const it of DB.items) for (const s of it.sources) for (const m of s.mats || []) if (!/Scrap$/.test(m) && !/ or /.test(m)) add(wkPlain(m), "wk", wkPlain(m));
  for (const l of DB.loc.values()) if (!["random", "ward13"].includes(l.kind)) for (const n of [l.name, ...(l.aka || [])]) if (n.includes(" ") || n.length > 5) { add(n, "place", l.id); if (/^The /.test(n) && n.split(" ").length > 2) add(n.slice(4), "place", l.id); }
  for (const b of window.BOSSES.bosses) { add(b.name, "place", b.loc); if (/^The /.test(b.name)) add(b.name.slice(4), "place", b.loc); }
  for (const n of WK_NPCS) add(n, "wk", n);
  by.re = new RegExp("(?<![\\w'’])(?:" + [...by.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![\\w])", "g");
  return (wkNamesHad = by);
}
const wkA = (ref, text, cls = "lk") => `<a class="${cls}" data-act="${ref.act}" data-id="${esc(ref.id)}">${esc(text)}</a>`;
/** Text with clickable names. self: ids that are already on screen. */
function lk(text, ...self) {
  const by = wkNames();
  let out = "", i = 0;
  for (const m of String(text || "").matchAll(by.re)) {
    const ref = by.get(m[0]);
    if (self.includes(ref.id)) continue;
    out += esc(text.slice(i, m.index)) + wkA(ref, m[0]);
    i = m.index + m[0].length;
  }
  return out + esc(String(text || "").slice(i));
}
/** Something you need, as a chip that opens its own box. */
function wkChip(name) {
  const ref = wkNames().get(wkPlain(name));
  if (!ref) return `<span class="chip"><span>${lk(name)}</span></span>`;
  return ref.act === "item" ? itemChip(ref.id) : wkA(ref, name, "chip link");
}

// ---------------------------------------------------------------- going back through the boxes
const wkTrail = []; // boxes you came through: { key, name, top }
let wkNow = null, wkFresh = false, wkTop = false;
/** Call at the start of a box that can be opened from another box. */
function wkStep(act, id, name, run = "") {
  const key = JSON.stringify([act, id, run]);
  if ($("#modal").hidden) wkTrail.length = 0;
  else if (wkNow && wkNow.key !== key) wkTrail.push({ ...wkNow, top: $("#modal").scrollTop });
  wkFresh = !wkNow || $("#modal").hidden || wkNow.key !== key ? "new" : "same";
  wkNow = { key, name };
}
function wkBack() {
  const to = wkTrail.pop();
  if (!to) return;
  const [act, id, run] = JSON.parse(to.key);
  wkNow = { key: to.key, name: to.name };
  wkOpen(act, id, run);
  $("#modal").scrollTop = to.top || 0;
}
function wkOpen(act, id, run) {
  if (act === "item") itemModal(id);
  else if (act === "place") placeModal(id);
  else if (act === "xt-quest") xtQuestModal(id, run);
  else wikiModal(id);
}
/** Used by openModal: the way back, if there is one. */
function wkBackBar() {
  wkTop = wkFresh === "new";
  if (!wkFresh) { wkNow = null; wkTrail.length = 0; }
  wkFresh = false;
  const to = wkTrail[wkTrail.length - 1];
  return to ? `<button class="btn small ghost wk-back" data-act="wk-back">‹ Back to ${esc(to.name)}</button>` : "";
}

// ---------------------------------------------------------------- reading the wiki
const WK_API = "https://remnant2.wiki.gg/api.php?format=json&formatversion=2&origin=*&action=query", WK_KEEP = "r2compass.wiki", WK_DAYS = 14;
const wkMem = new Map();
const wkStore = () => { try { return JSON.parse(localStorage.getItem(WK_KEEP)) || {}; } catch { return {}; } };
function wkRemember(title, page) {
  const all = wkStore(), names = Object.keys(all);
  if (names.length > 150) for (const n of names.sort((a, b) => all[a].at - all[b].at).slice(0, 50)) delete all[n];
  all[title] = { at: Date.now(), page };
  try { localStorage.setItem(WK_KEEP, JSON.stringify(all)); } catch { try { localStorage.removeItem(WK_KEEP); } catch { /* full or off: then it's read again next time */ } }
}
async function wkAsk(params, again = true) {
  let r;
  try {
    r = await fetch(WK_API + params, { signal: AbortSignal.timeout(9000), referrerPolicy: "no-referrer" }); // the wiki refuses a request that says it comes from 127.0.0.1
  } catch (err) {
    // a short blip (or the wiki saying "slow down", which the browser only shows as Failed to fetch): try once more
    if (again && err.name !== "TimeoutError") { await new Promise((res) => setTimeout(res, 1500)); return wkAsk(params, false); }
    throw err;
  }
  if (again && [429, 502, 503, 504].includes(r.status)) { await new Promise((res) => setTimeout(res, 1500)); return wkAsk(params, false); }
  if (!r.ok) throw new Error("wiki " + r.status);
  return (await r.json()).query || {};
}
/** A page from the wiki: { title, text }, or null when there is none. The wiki comes first; when it can't be reached
    (it's down, or doing a security check against bots), the copy saved earlier is used, however old. Throws when there's none. */
let wkOldHits = 0; // how often a saved copy stood in for the wiki: wkFill says so in the box
function wkPage(title) {
  if (wkMem.has(title)) return wkMem.get(title);
  let old = false;
  const job = (async () => {
    const had = wkStore()[title];
    if (had && Date.now() - had.at < WK_DAYS * 864e5) return had.page;
    try {
      const get = async (t) => { const p = ((await wkAsk(`&prop=revisions&rvprop=content&rvslots=main&redirects=1&titles=${encodeURIComponent(t)}`)).pages || [])[0]; return p && p.revisions ? { title: p.title, text: p.revisions[0].slots.main.content } : null; };
      let page = await get(title);
      if (!page) { // written a bit differently there?
        const hit = ((await wkAsk(`&list=search&srlimit=1&srsearch=${encodeURIComponent(title)}`)).search || [])[0], k = (x) => svKey(x).replace(/^the/, "");
        if (hit && [k(title), k(title) + "s"].includes(k(hit.title) + (k(title).endsWith("s") && !k(hit.title).endsWith("s") ? "s" : ""))) page = await get(hit.title);
      }
      if (page) page.text = wkSlim(page.text);
      wkRemember(title, page);
      return page;
    } catch (err) {
      if (had) { old = true; wkOldHits++; return had.page; }
      err.title = title;
      throw err;
    }
  })();
  wkMem.set(title, job);
  job.then(() => { if (old) wkMem.delete(title); }, () => wkMem.delete(title)); // try the wiki again next time
  return job;
}
/** Drop what we never show, so it takes less room. */
const wkSlim = (w) => w.replace(/<!--[\s\S]*?-->/g, "").replace(/\{\{\s*navbox[^}]*\}\}/gi, "").replace(/\[\[Category:[^\]]*\]\]/gi, "").replace(/^==\s*(upgrades|levels|update history|trivia|gallery|see also|references|enemies|motion values|connected to)\s*==[\s\S]*?(?=^==[^=]|(?![\s\S]))/gim, "");

// where an item is on the wiki, if it's not simply its name
const WK_AS = { "alpha-omega": "Alpha / Omega", "Alpha-Omega": "Alpha / Omega", "A'taerii Booster": "A'Taerii Booster", "Polygun (mod)": "Polygun", "Ring of Phantom Pain": "Ring Of Phantom Pain" };
const WK_SETS = { "Academic's": "Academic's Hat", Bandit: "Bandit's Mask", Battle: "Battle Helmet", Bruiser: "Bruiser Helmet", "Crimson Guard": "Crimson Guard Shroud", Cultist: "Cultist Hat", Dendroid: "Dendroid Mask", Disciple: "Disciple Headpiece", Elder: "Elder Headdress", "Fae Royal": "Fae Royal Headcover", "Field Medic": "Field Medic Mask", "High Noon": "High Noon Hat", Labyrinth: "Labyrinth Headplate", Knotted: "Knotted Helm", "Leto's Mark I": "Leto Mark 1 Helmet", "Leto's Mark II": "Leto Mark II Helmet", Nanoplated: "Nanoplated Transmitter", Nightstalker: "Nightstalker Shroud", Phetyr: "Phetyr Sensor", Radiant: "Radiant Visage", Realmwalker: "Realmwalker Beret", "Red Widow": "Red Widow Headdress", "Space Worker": "Space Worker Mask", Survivor: "Survivor Overcoat", Technician: "Technician Helmet", Trainer: "Trainer Cap", Void: "Void Skull", "Zealot's": "Zealot's Hat" };
function wkTitle(it) {
  const weapon = builtInWeapon(it), set = it.type === "armor" && it.name.match(/^(.*) Set$/);
  if (weapon && DB.item.has(weapon)) return wkTitle(DB.item.get(weapon)); // a built-in mod is on its weapon's page
  if (set && WK_SETS[set[1]]) return WK_SETS[set[1]];
  if (it.type === "mutator" && it.name === "Bandit") return "Bandit (Mutator)";
  return WK_AS[it.name] || it.name;
}

/** Cut a page in pieces: the boxes on top ({{Infobox ...}}) and the chapters. */
function wkCut(w) {
  const boxes = [];
  for (const m of w.matchAll(/\{\{\s*(Infobox [\w ]+?|Archetype banner)\s*(?=[|\n])/gi)) {
    let depth = 0, i = m.index;
    for (; i < w.length; i++) { const two = w.slice(i, i + 2); if (two === "{{" || two === "[[") { depth++; i++; } else if (two === "}}" || two === "]]") { depth--; i++; if (!depth) break; } }
    const body = w.slice(m.index + m[0].length, i - 1), p = {};
    let d = 0, from = 0;
    const part = (s) => { const x = s.match(/^\s*([\w ]+?)\s*=([\s\S]*)$/); if (x) p[x[1].toLowerCase()] = x[2].trim(); };
    for (let k = 0; k < body.length; k++) { const two = body.slice(k, k + 2); if (two === "{{" || two === "[[") { d++; k++; } else if (two === "}}" || two === "]]") { d--; k++; } else if (body[k] === "|" && !d) { part(body.slice(from, k)); from = k + 1; } }
    part(body.slice(from));
    boxes.push({ kind: m[1].toLowerCase().replace("infobox ", ""), p });
  }
  const parts = {}, bits = w.split(/^==\s*([^=\n]+?)\s*==\s*$/m);
  for (let i = 1; i < bits.length; i += 2) { const k = bits[i].toLowerCase(); parts[k] = (parts[k] ? parts[k] + "\n" : "") + bits[i + 1].trim(); }
  return { boxes, parts, intro: bits[0] };
}
const wkPart = (cut, ...names) => { for (const n of names) if (cut.parts[n]) return cut.parts[n]; return ""; };
/** What it does: the description out of the box on top. */
function wkDoes(cut, type) {
  const kinds = { weapon: ["ranged", "melee"], mod: ["mod"], mutator: ["mutator"], trait: ["trait"], archetype: [] }[type] || ["trinket"];
  const fill = (p, t) => t.replace(/(?<!\{)\{(\w+)\}(?!\})/g, (all, k) => p[k.toLowerCase()] || "");
  const box = cut.boxes.find((b) => kinds.includes(b.kind));
  if (!box) return "";
  const text = box.kind === "trait" ? box.p["10"] : box.p.description;
  const mod = type === "weapon" && cut.boxes.find((b) => b.kind === "mod" && b.p.description);
  return [text && fill(box.p, text), mod && `'''${mod.p.name || "Mod"}:''' ${fill(mod.p, mod.p.description)}`].filter(Boolean).join("<br>");
}

/** Wiki text -> our own html. Everything is escaped first: nothing from the wiki ends up in the page as html. */
function wkHtml(w, key = "wk", seen = null) { // seen: picture names already shown in this box, so each shows once
  const keep = [], token = (html) => `\u0001${keep.push(html) - 1}\u0002`, pics = [];
  let s = w.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<references[^>]*\/?>/gi, "").replace(/__[A-Z]+__/g, "");
  const file = (name, cap) => { const src = imgSrc("gg:" + name.trim()); if (!/\.(png|jpe?g|webp|gif)$/i.test(name.trim())) return ""; const k = name.trim().replace(/ /g, "_").toLowerCase(); if (seen) { if (seen.has(k)) return ""; seen.add(k); } pics.push({ src, cap: cap || "", from: "wiki.gg" }); return ""; };
  // a gallery stays where it is in the text, each picture with its caption: on the wiki these are the steps of the way there
  const capText = (c) => (c || "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'{2,}/g, "").replace(/\{\{[^}]*\}\}/g, "").trim();
  s = s.replace(/<gallery[^>]*>([\s\S]*?)<\/gallery>/gi, (all, body) => {
    const start = pics.length;
    for (const line of body.split("\n")) { const m = line.match(/^\s*(?:File:)?([^|]+\.\w+)\s*(?:\|(.*))?$/i); if (m) file(m[1], capText(m[2])); }
    const mine = pics.slice(start);
    if (!mine.length) return "";
    mine.forEach((p) => { p.inline = true; });
    return "\n" + token(`<div class="wk-gal">${mine.map((p, j) => `<figure>${imgTag(p.src, key, start + j, "", 320)}${p.cap ? `<figcaption><b>${j + 1}</b>${esc(p.cap)}</figcaption>` : ""}</figure>`).join("")}</div>`) + "\n";
  });
  s = s.replace(/\[\[(?:File|Image):([^|\]]+)((?:\|(?:[^[\]]|\[\[[^\]]*\]\])*)?)\]\]/gi, (all, name) => file(name, ""));
  s = s.replace(/\{\|[\s\S]*?\n\|\}/g, ""); // tables
  s = s.replace(/^\|-\|(.*?)=[ \t]*$/gm, "=== $1 ===").replace(/<\/?tabber>/gi, "").replace(/\{\{=\}\}/g, "=");
  // links
  s = s.replace(/\[\[:?([^\]|#]*)(#[^\]|]*)?(?:\|([^\]]*))?\]\](\w*)/g, (all, to, hash, text, tail) => {
    const say = ((text || to || (hash || "").slice(1).replace(/-\d+$/, "").replace(/_/g, " ")).replace(/^Lore: /, "") + (tail || "")).replace(/'{2,}/g, ""), page = to.replace(/_/g, " ").trim();
    return !page || /^Category:/i.test(page) ? token(esc(say)) : token(wkA({ act: "wk", id: page[0].toUpperCase() + page.slice(1) }, say));
  });
  s = s.replace(/\[(https?:\/\/[^\s\]]+)\s*([^\]]*)\]/g, (all, url, text) => token(`<a target="_blank" rel="noopener" href="${esc(url)}">${esc(text || "link")} ↗</a>`));
  // templates, from the inside out
  for (let n = 0; n < 12 && s.includes("{{"); n++) {
    const was = s;
    s = s.replace(/\{\{([^{}]*)\}\}/g, (all, inner) => {
      const at = inner.indexOf("|"), name = (at < 0 ? inner : inner.slice(0, at)).trim(), low = name.toLowerCase(), named = {}, args = [];
      if (at >= 0) for (const a of inner.slice(at + 1).split("|")) { const m = a.match(/^\s*(\w+)\s*=([\s\S]*)$/); if (m) { named[m[1].toLowerCase()] = m[2].trim(); if (/^\d+$/.test(m[1])) args[m[1] - 1] = m[2].trim(); } else args.push(a.trim()); }
      const first = args[0] || "", link = (t) => token(wkA({ act: "wk", id: t }, t));
      if (low.startsWith("#ev:youtube")) return /^[\w-]{6,20}/.test(first) ? "\n" + token(`<a class="btn tiny ghost" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(first.match(/^[\w-]+/)[0])}">▶ Video</a>`) + "\n" : "";
      if (low === "v") return `'''${first}'''`;
      if (low === "icon") { const what = first.replace(/ Icon$/, ""), say = args[1] || ""; return say.includes(what) ? say : `${say} ${what}`.trim(); }
      if (low === "scrap") return `${first} Scrap`.trim();
      if (low === "il" || low === "trait link") return first ? link(first) : "";
      if (low === "collapse") return `\n${named.expand ? `'''${named.expand}'''\n` : ""}${named.content || first}\n`;
      if (low === "color") return args[1] || first;
      if (low === "tt") return first;
      if (low === "main") return "";
      if (low === "spoiler") return args[args.length - 1] || "";
      if (low === "checklist") return "\n" + args.map((x) => "* " + x).join("\n") + "\n";
      if (low === "pagename") return "it";
      if (at < 0 && /^[a-z' -]+$/i.test(name) && !/^(navbox|stub|clear|spoiler|transcluded|infobox|dlc)/i.test(name)) return name[0].toUpperCase() + name.slice(1); // {{burning}}
      return "";
    });
    if (s === was) break;
  }
  s = s.replace(/\{\{|\}\}/g, "");
  s = esc(s).replace(/&lt;br ?\/?&gt;/gi, "\n").replace(/&lt;\/?[a-z][^&]*?(?:&quot;[^&]*?&quot;[^&]*?)*&gt;/gi, "").replace(/&amp;(#?\w+;)/g, "&$1");
  s = s.replace(/(?:'|&#39;){3}([\s\S]*?)(?:'|&#39;){3}/g, "<b>$1</b>").replace(/(?:'|&#39;){2}([^\n]*?)(?:'|&#39;){2}/g, "<i>$1</i>");
  // lines
  let out = "", open = [];
  const shut = (n) => { while (open.length > n) out += `</li></${open.pop()}>`; };
  for (const line of s.split("\n")) {
    const li = line.match(/^([*#:;]+)\s*(.*)$/), head = line.match(/^={3,}\s*(.*?)\s*={3,}\s*$/);
    if (li && /[*#]/.test(li[1])) {
      if (!li[2].trim()) continue;
      const marks = li[1].replace(/[:;]/g, "").split("").map((c) => (c === "#" ? "ol" : "ul"));
      let same = 0;
      while (same < open.length && same < marks.length && open[same] === marks[same]) same++;
      if (same === marks.length && same === open.length) out += "</li>";
      else { shut(same); if (same === marks.length && same) out += "</li>"; for (const t of marks.slice(same)) { out += `<${t}>`; open.push(t); if (open.length < marks.length) out += `<li class="bare">`; } }
      out += `<li>${li[2]}`;
    } else if (line.trim()) {
      shut(0);
      out += head ? `<h4>${head[1]}</h4>` : /^\u0001\d+\u0002$/.test(line.trim()) ? line.trim() : `<p>${line.replace(/^[:;]+\s*/, "")}</p>`;
    }
  }
  shut(0);
  for (let n = 0; n < 3; n++) out = out.replace(/\u0001(\d+)\u0002/g, (all, i) => keep[i]);
  if (pics.length) {
    GALLERIES.set(key, pics);
    const rest = pics.map((p, i) => ({ p, i })).filter((x) => !x.p.inline); // loose pictures, not in a gallery: a strip at the end, like before
    if (rest.length) out += `<div class="pz-pics"><div class="thumb-strip">${rest.map((x) => imgTag(x.p.src, key, x.i, "", 240)).join("")}</div></div>`;
  }
  return out;
}

// ---------------------------------------------------------------- in the boxes
const wkUrl = (title) => `https://remnant2.wiki.gg/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
// credit as the wiki's license asks: where it's from, the license, and that it was shortened
const wkCredit = (title) => `<p class="wk-credit">Shortened from <a target="_blank" rel="noopener" href="${esc(wkUrl(title))}">${esc(title)} on remnant2.wiki.gg ↗</a>, by the wiki's editors, under <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0 ↗</a></p>`;
const wkFold = (title, text, key, seen = null) => { const h = text && wkHtml(text, key, seen); return h ? `<details class="xt-fold"><summary>${title}</summary><div class="wk-text">${h}</div></details>` : ""; };
/** What to do about a page: how to get it, or the walkthrough of a place. */
const wkHow = (cut) => wkPart(cut, "acquisition", "obtaining", "how to obtain", "location", "locations", "walkthrough", "description");
/** The empty spot in a box. It's filled as soon as the wiki answers. */
const wkSpot = (key) => `<div class="wk" id="wkSpot" data-key="${esc(key)}"><p class="dim">Getting the full explanation…</p></div>`;
const wkAgain = new Map(); // key -> how to fill it, for "Try again"
async function wkFill(key, make) {
  const at = () => { const el = document.getElementById("wkSpot"); return el && el.dataset.key === key ? el : null; };
  let html;
  const hits = wkOldHits;
  try {
    html = await make();
    if (wkOldHits > hits && html) html = `<p class="dim wk-old">remnant2.wiki.gg can't be reached right now, so this is the copy Run Compass saved earlier.</p>${html}`;
  } catch (err) {
    rpNote("note", `the wiki didn't answer (${(err && err.message) || err})`);
    wkAgain.set(key, make);
    const open = err && err.title ? ` · <a target="_blank" rel="noopener" href="${esc(wkUrl(err.title))}">Open it on the wiki ↗</a>` : "";
    html = `<p class="dim">remnant2.wiki.gg can't be reached right now (it may be doing a security check against bots), so there's no wiki text here. What Run Compass knows itself is still shown. <a class="lk" data-act="wk-again" data-id="${esc(key)}">Try again</a>${open}</p>`;
  }
  const el = at();
  if (el) el.innerHTML = html;
}
function wkFillItem(it) {
  const title = wkTitle(it);
  wkFill("item:" + it.id, async () => {
    const page = await wkPage(title);
    if (!page) return `<p class="dim">The wiki has no page with this name.</p>`;
    const cut = wkCut(page.text), does = wkDoes(cut, it.type), el = document.getElementById("wkDoes");
    if (el && el.dataset.id === it.id && does) el.innerHTML = wkHtml(does);
    let html = "";
    const how = wkHow(cut), seen = new Set(); // the item and what it's made of often show the same pictures (Mirage and Blossoming Core)
    // pictures the solution above already shows (with our own captions) aren't shown a second time
    for (const z of DB.puzzles) if ((z.rewards || []).includes(it.id) && it.sources.some((s) => s.loc === z.loc))
      for (const x of z.images || []) if (x.startsWith("gg:")) seen.add(x.slice(3).split("|")[0].trim().replace(/ /g, "_").toLowerCase());
    if (how) html += `<div class="wk-text">${wkHtml(how, "wk:" + it.id, seen)}</div>`;
    // what it's made of has its own way to get it
    const mats = [...new Set(it.sources.flatMap((s) => s.mats || []).map(wkPlain))].filter((m) => !/^(Scrap|Lumenite Crystal)$/.test(m) && !/ or /.test(m)).slice(0, 4);
    for (const m of mats) {
      const p = await wkPage(m).catch(() => null), h = p && wkHow(wkCut(p.text));
      if (h) html += `<h3 class="wk-mat">Where to get ${wkA(wkNames().get(m) || { act: "wk", id: m }, m)}</h3><div class="wk-text">${wkHtml(h, "wk:" + m, seen)}</div>`;
    }
    html += wkFold("Good to know", wkPart(cut, "notes"), "wkn:" + it.id, seen);
    return (html ? `<div class="section-title">Full explanation</div>${html}` : "") + wkCredit(page.title);
  });
}
function wkFillPlace(l) {
  wkFill("place:" + l.id, async () => {
    for (const n of [...new Set([l.name, ...(l.aka || []), l.name.replace(/^The /, "").replace(/ Event$/, "")])]) {
      const page = await wkPage(n);
      if (!page) continue;
      const cut = wkCut(page.text), walk = wkPart(cut, "walkthrough", "description"), notes = wkPart(cut, "notes"), win = wkPart(cut, "rewards", "items");
      if (!walk && !notes && !win) return "";
      return `${walk ? `<div class="section-title">Walkthrough</div><div class="wk-text">${wkHtml(walk, "wk:" + l.id)}</div>` : ""}${wkFold("Good to know", notes, "wkn:" + l.id)}${wkFold("What's here, says the wiki", win, "wkw:" + l.id)}${wkCredit(page.title)}`;
    }
    return "";
  });
}
/** A box for something that's only on the wiki: a material, a person, an enemy... */
function wikiModal(title) {
  wkStep("wk", title, title);
  openModal(`<h1>${esc(title)}</h1>${wkSpot("wk:" + title)}`);
  wkFillName("wk:" + title, title);
}
function wkFillName(key, title) {
  wkFill(key, async () => {
    const page = await wkPage(title);
    const more = `<div class="modal-actions"><span class="spacer"></span><a class="btn ghost" target="_blank" rel="noopener" href="${esc(wkUrl(title))}">Open on the wiki ↗</a></div>`;
    if (!page) return `<p class="dim">The wiki has no page with this name.</p>${more}`;
    const cut = wkCut(page.text), box = cut.boxes[0], does = box && box.p.description, how = wkHow(cut), intro = wkHtml(cut.intro);
    return `${does ? `<div class="wk-does">${wkHtml(does)}</div>` : ""}${intro ? `<div class="wk-text">${intro}</div>` : ""}${how ? `<div class="section-title">${cut.parts.walkthrough === how ? "Walkthrough" : "Where to find it"}</div><div class="wk-text">${wkHtml(how, "wk:" + title)}</div>` : ""}
      ${wkFold("Good to know", wkPart(cut, "notes"), "wkn:" + title)}${wkFold("What it's used for", wkPart(cut, "uses"), "wku:" + title)}${wkCredit(page.title)}${more}`;
  });
}
/** A link in a wiki text: to our own box if we have one. */
function wkGo(title) {
  const k = svKey(title), it = DB.items.find((x) => svKey(x.name) === k);
  if (it) return itemModal(it.id);
  const set = Object.entries(WK_SETS).find(([n]) => svKey(n + " set") === k || svKey(n.replace("'s", "") + " set") === k), armor = set && DB.items.find((x) => x.name === set[0] + " Set");
  if (armor) return itemModal(armor.id);
  const q = XT.quest.find((x) => svKey(wkPlain(x.name)) === k);
  if (q) return xtQuestModal(q.id);
  const l = [...DB.loc.values()].find((x) => !["random", "ward13"].includes(x.kind) && [x.name, ...(x.aka || [])].some((n) => svKey(n) === k || svKey(n) === "the" + k));
  if (l) return placeModal(l.id);
  wikiModal(title);
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act=wk], [data-act=wk-back], [data-act=wk-again], a.lk");
  if (!el) return;
  e.preventDefault();
  if (el.dataset.act === "wk-back") wkBack();
  else if (el.dataset.act === "wk-again") {
    const key = el.dataset.id, make = wkAgain.get(key), spot = document.getElementById("wkSpot");
    if (!make || !spot) return;
    spot.innerHTML = `<p class="dim">Getting the full explanation…</p>`;
    wkFill(key, make);
  }
  else if (el.dataset.act === "wk") { hideSearch(); wkGo(el.dataset.id); }
});
