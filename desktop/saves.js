const fs = require("fs");
const path = require("path");
const WGS = require("../public/wgs.js");

const SAV = /^(profile|save_\d+)\.sav$/i;
const dirs = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => path.join(d, x.name)); } catch { return []; } };
const stat = (p) => { try { return fs.statSync(p); } catch { return null; } };

function pcSaves(bases) {
  const first = bases.flatMap(dirs);
  return [...bases, ...first, ...first.flatMap(dirs)].filter((d) => stat(path.join(d, "profile.sav"))).map((dir) => {
    let files = [];
    try { files = fs.readdirSync(dir).filter((f) => SAV.test(f)).map((name) => ({ name, path: path.join(dir, name) })); } catch { }
    return { kind: /[\\/]epic|[\\/]eos/i.test(dir) ? "epic" : "steam", dir, files };
  });
}

function xboxStores(roots) {
  const out = [];
  for (const root of roots) {
    for (const pkg of dirs(root).filter((d) => /^PerfectWorldEntertainment\.GFREMP2_/i.test(path.basename(d)))) out.push(...dirs(path.join(pkg, "SystemAppData", "wgs")));
  }
  return out.filter((d) => stat(path.join(d, "containers.index")));
}
function xboxSaveStores(drives) {
  return drives.flatMap((d) => dirs(path.join(d, "XboxGames", "GameSave", "wgs"))).filter((d) => {
    try { return WGS.isGame(WGS.index(fs.readFileSync(path.join(d, "containers.index"))).pkg); } catch { return false; }
  });
}

function readStore(dir) {
  const idx = WGS.index(fs.readFileSync(path.join(dir, "containers.index")));
  const files = [];
  for (const c of idx.containers) {
    const name = WGS.fileName(c);
    if (!name || files.some((f) => f.name === name)) continue;
    const folder = path.join(dir, c.folder);
    let blob = null;
    try { blob = WGS.pickBlob(WGS.container(fs.readFileSync(path.join(folder, `container.${c.num}`)))); } catch { continue; }
    if (!blob) continue;
    const p = [blob.file, blob.cloud].map((g) => path.join(folder, g)).find((x) => stat(x));
    if (p) files.push({ name, path: p });
  }
  return { kind: "xbox", dir, files };
}

function newest(list) {
  const when = (s) => { const p = s.files.find((f) => f.name.toLowerCase() === "profile.sav"), st = p && stat(p.path); return st ? st.mtimeMs : 0; };
  return list.map((s) => [when(s), s]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1])[0] || null;
}

function findSave(bases, stores) {
  const list = pcSaves(bases);
  for (const d of stores) { try { list.push(readStore(d)); } catch { } }
  return newest(list);
}

module.exports = { findSave, xboxStores, xboxSaveStores, readStore };
