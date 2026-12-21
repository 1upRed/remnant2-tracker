"use strict";
const SH_SLOTS = LO_SLOTS.map(([s]) => s);
const SH_LABEL = Object.fromEntries(LO_SLOTS);
let shNow = null;

function shBuild() {
  const cur = loCurrent(), parts = loParts(), p = loPrism(), spent = trSpent();
  const traits = Object.keys(TR.info).map((id) => [id, trLevel(id, parts, spent)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  return {
    name: cur ? cur.name : P.char === "m" ? "My build" : chInfo(P.char).name,
    style: loSet().style,
    parts: SH_SLOTS.map((s) => parts[s] || ""),
    frags: cur ? [] : loFrags().map(([f, lv]) => [f, lv]),
    prism: p ? p.parts.filter(([id]) => PR.row.has(id) || PR.isLeg(id)) : [],
    traits,
  };
}

async function shZip(text, back) {
  const stream = new Blob([text]).stream().pipeThrough(back ? new DecompressionStream("deflate-raw") : new CompressionStream("deflate-raw"));
  return back ? new Response(stream).text() : new Uint8Array(await new Response(stream).arrayBuffer());
}
async function shEncode(b) {
  const z = await shZip(JSON.stringify([1, b.name, b.style, b.parts, b.frags, b.prism, b.traits]));
  let s = "";
  for (const c of z) s += String.fromCharCode(c);
  return "RC1-" + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function shDecode(code) {
  const m = /RC1-([A-Za-z0-9_-]+)/.exec(code || "");
  if (!m) throw new Error("That isn't a Run Compass build code. It starts with RC1-.");
  let v, name, style, parts, frags, prism, traits;
  try {
    const bin = atob(m[1].replace(/-/g, "+").replace(/_/g, "/"));
    [v, name, style, parts, frags, prism, traits] = JSON.parse(await shZip(Uint8Array.from(bin, (c) => c.charCodeAt(0)), true));
  } catch { throw new Error("This build code is damaged. Copy it again, all of it."); }
  if (v !== 1) throw new Error("This build code comes from a newer Run Compass. Update the app first.");
  const item = (id) => (typeof id === "string" && DB.item.has(id) ? id : "");
  return {
    name: String(name || "Shared build").slice(0, 40),
    style: LO_STYLES.some(([s]) => s === style) ? style : "",
    parts: SH_SLOTS.map((s, i) => item((parts || [])[i])),
    frags: (frags || []).filter(([f]) => loFragOf(f)).slice(0, 3),
    prism: (prism || []).filter(([id]) => PR.row.has(id) || PR.isLeg(id)).slice(0, 6),
    traits: (traits || []).filter(([id]) => DB.item.has(id)).slice(0, 40),
  };
}

function shCard(b) {
  const it = (s) => { const id = b.parts[SH_SLOTS.indexOf(s)]; return id ? DB.item.get(id) : null; };
  const cell = (s) => { const x = it(s); return `<div class="bc-cell ${x ? "" : "none"}">${x ? thumb(x) : `<div class="thumb"></div>`}<div><small>${esc(SH_LABEL[s])}</small><b>${x ? esc(x.name) : "Nothing"}</b></div></div>`; };
  const line = (t, list) => (list.length ? `<p class="bc-line"><span>${t}</span>${list.join(" · ")}</p>` : "");
  const arch = ["a0", "a1"].map(it).filter(Boolean);
  return `<div class="bc" id="buildCard">
    <header><span class="bc-mark">◈</span><div><h2>${esc(b.name)}</h2><small>${arch.length && arch.map((x) => x.name).join(" / ") !== b.name ? esc(arch.map((x) => x.name).join(" / ")) + " · " : ""}${b.style ? esc(loStyleName(b.style)) : "Remnant 2"}</small></div></header>
    <div class="bc-grid">${SH_SLOTS.map(cell).join("")}</div>
    ${line("Relic fragments", b.frags.map(([f, lv]) => `${esc(loFragOf(f).frag)} <em>${lv}</em>`))}
    ${line("Prism", b.prism.map(([id, lv]) => `${esc(pbName(id))}${PR.isLeg(id) ? "" : ` <em>${lv}</em>`}`))}
    ${line("Traits", b.traits.slice(0, 12).map(([id, lv]) => `${esc(DB.item.get(id).name)} <em>${lv}</em>`))}
    <footer>Made with Run Compass</footer>
  </div>`;
}

async function shOpen() {
  const b = shBuild();
  shNow = { b, code: await shEncode(b) };
  const app = !!(window.runCompass && window.runCompass.capture);
  openModal(`<h2>Share this build</h2>
    <p class="dim">Copy the code and post it anywhere. Anyone with Run Compass can open it with <b>Open a shared build</b> on their Loadouts page.</p>
    ${shCard(b)}
    <div class="sh-code"><code>${esc(shNow.code)}</code></div>
    <div class="modal-actions"><span class="spacer"></span>${app ? `<button class="btn ghost" data-act="sh-save">Save picture…</button><button class="btn" data-act="sh-pic">Copy picture</button>` : ""}<button class="btn primary" data-act="sh-copy">Copy code</button></div>`);
}
function shImport() {
  openModal(`<h2>Open a shared build</h2>
    <p class="dim">Paste a build code someone shared. It starts with RC1-.</p>
    <textarea class="sh-paste" data-sh="paste" rows="3" placeholder="RC1-…"></textarea>
    <div id="shPreview"></div>
    <div class="modal-actions"><span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn primary" data-act="sh-keep" disabled>Save as a loadout</button></div>`);
  $(".sh-paste").focus();
}
async function shPreview(text) {
  const box = $("#shPreview"), keep = $("[data-act=sh-keep]");
  if (!box) return;
  if (!text.trim()) { box.innerHTML = ""; keep.disabled = true; shNow = null; return; }
  try {
    const b = await shDecode(text);
    shNow = { b };
    box.innerHTML = shCard(b);
    keep.disabled = false;
  } catch (err) { shNow = null; box.innerHTML = `<p class="sh-bad">${esc(err.message)}</p>`; keep.disabled = true; }
}
async function shPicture(mode) {
  const card = $("#buildCard");
  if (!card) return;
  card.scrollIntoView({ block: "nearest" });
  await Promise.all([...card.querySelectorAll("img")].map((im) => (im.complete ? null : new Promise((ok) => { im.onload = im.onerror = ok; setTimeout(ok, 3000); }))));
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  const r = card.getBoundingClientRect(), rect = { x: r.left, y: r.top, width: r.width, height: r.height };
  const why = (err) => String((err && err.message) || err || "").replace(/^.*Error: /, "");
  if (mode === "save") {
    try { if (await window.runCompass.capture(rect, "save", shNow.b.name)) toast("Picture saved"); }
    catch (err) { toast(`Couldn't save the picture: ${why(err)}`); }
    return;
  }
  const fail = [];
  try {
    if (await window.runCompass.capture(rect, "copy", shNow.b.name)) return toast("Picture copied: paste it in Discord or Reddit");
  } catch (err) { fail.push(why(err)); }
  try {
    const png = await window.runCompass.capture(rect, "png", shNow.b.name);
    await navigator.clipboard.write([new ClipboardItem({ "image/png": new Blob([png], { type: "image/png" }) })]);
    return toast("Picture copied: paste it in Discord or Reddit");
  } catch (err) { fail.push(why(err)); }
  toast(`Couldn't copy the picture (${fail.filter(Boolean).join("; ") || "no reason given"}). Use Save picture… instead.`);
}

document.addEventListener("input", (e) => { if (e.target.matches("[data-sh=paste]")) shPreview(e.target.value); });
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act^=sh-]");
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === "sh-share") shOpen();
  else if (act === "sh-import") shImport();
  else if (act === "sh-copy") navigator.clipboard.writeText(shNow.code).then(() => toast("Build code copied"), () => toast("Couldn't copy: select the code and copy it yourself"));
  else if (act === "sh-pic") shPicture("copy");
  else if (act === "sh-save") shPicture("save");
  else if (act === "sh-keep" && shNow) {
    const parts = {};
    SH_SLOTS.forEach((s, i) => { if (shNow.b.parts[i]) parts[s] = shNow.b.parts[i]; });
    loNew(shNow.b.name, parts);
    closeModal(); save();
    location.hash = "#/loadouts";
    render();
    toast(`Saved as the loadout “${loCurrent().name}”`);
  }
});
