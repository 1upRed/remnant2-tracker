/* Page check for the smoke test (desktop/main.js --smoke-test, run by GitHub on every build).
   Runs inside the app: opens every page without a save, then again for each character in tests/fixture-save.json,
   and reports any page that throws an error or comes up empty. FIX is that file (null without it). */
async (FIX) => {
  const fails = [], seen = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errorsAfter = (n) => rpLog().filter((x) => x.kind === "error" && x.n > n); // numbered, so none is missed when old ones drop off
  P.settings.saveFade = false;
  async function visit(hash, what) {
    const before = rpCount;
    location.hash = hash;
    await wait(300);
    const view = document.querySelector("#view"), text = view ? view.innerText.trim() : "";
    const errs = errorsAfter(before);
    seen.push(hash);
    if (errs.length) fails.push(`${what}: ${errs.map((e) => e.msg).join(" / ")}`);
    else if (text.length < 20) fails.push(`${what}: the page is empty`);
  }
  async function box(fn, what) {
    const before = rpCount;
    try { fn(); await wait(150); } catch (e) { fails.push(`${what}: ${e.message}`); }
    if (errorsAfter(before).length) fails.push(`${what}: ${errorsAfter(before).map((e) => e.msg).join(" / ")}`);
    closeModal();
  }
  const pages = ["#/runs", "#/characters", "#/hunt", "#/settings", "#/ward13", "#/follow",
    ...XT_TABS.checklist.map(([id]) => "#/checklist" + (id ? "/" + id : "")), ...XT_TABS.loadouts.map(([id]) => "#/loadouts" + (id ? "/" + id : ""))];

  for (const h of pages) await visit(h, `no save, ${h}`);
  await box(() => itemModal(DB.items[0].id), "no save, an item box");

  if (FIX) {
    // the game save, already read: only game progress (items, worlds, archetypes), made from a real save
    SaveReader.parse = async (d) => d;
    SaveReader.characters = () => JSON.parse(JSON.stringify(FIX.profile));
    SaveReader.world = (d) => JSON.parse(JSON.stringify(FIX.worlds[d.slot]));
    const slots = Object.keys(FIX.worlds);
    const files = [{ name: "profile.sav", mtime: 1, data: { length: 1 } }, ...slots.map((s) => ({ name: `save_${s}.sav`, mtime: 1, data: { slot: s, length: 1 } }))];
    try { await svLoad(files); } catch (e) { fails.push(`reading the save: ${e.message}`); }
    for (const s of slots) {
      try { await chUse("s" + s, { keep: false, quiet: true }); } catch (e) { fails.push(`character ${s}: ${e.message}`); continue; }
      await wait(300);
      if (!P.runs.some((r) => r.saved)) fails.push(`character ${s}: no runs were filled in from the save`);
      for (const h of pages) await visit(h, `character ${s}, ${h}`);
      for (const r of P.runs) {
        await visit(`#/run/${r.id}`, `character ${s}, run ${r.name}`);
        const loc = [...activeLocs(r)][0];
        if (loc) { await visit(`#/run/${r.id}/${loc}`, `character ${s}, ${r.name} › ${loc}`); await box(() => placeModal(loc), `character ${s}, place box ${loc}`); }
      }
      const it = DB.items.find((x) => owned(x.id));
      if (it) await box(() => itemModal(it.id), `character ${s}, item box ${it.id}`);
    }
  }
  return { fails, pages: seen.length };
}
