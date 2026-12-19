"use strict";
const WGS = (() => {
  const SLOT = /^(profile|save_\d+)$/i;
  const ORDER = [3, 2, 1, 0, 5, 4, 7, 6, 8, 9, 10, 11, 12, 13, 14, 15];
  function reader(bytes, what) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let at = 0;
    const need = (n) => { if (at + n > bytes.length) throw new Error(`${what} ended early`); };
    const r = {
      u8() { need(1); return v.getUint8(at++); },
      u32() { need(4); const x = v.getUint32(at, true); at += 4; return x; },
      u64() { need(8); const x = v.getUint32(at + 4, true) * 4294967296 + v.getUint32(at, true); at += 8; return x; },
      text(n) { need(n * 2); let s = ""; for (let i = 0; i < n; i++) s += String.fromCharCode(v.getUint16(at + 2 * i, true)); at += n * 2; return s; },
      str() { const n = r.u32(); if (n > 2048) throw new Error(`${what} isn't the kind Run Compass knows`); return r.text(n); },
      guid() { need(16); const g = ORDER.map((i) => bytes[at + i].toString(16).padStart(2, "0")).join("").toUpperCase(); at += 16; return g; },
    };
    return r;
  }
  const time = (ft) => (ft ? Math.round(ft / 10000 - 11644473600000) : 0);
  function index(bytes) {
    const r = reader(bytes, "containers.index"), version = r.u32(), count = r.u32();
    if (count > 4096) throw new Error("containers.index isn't the kind Run Compass knows");
    r.str();
    const pkg = r.str(), mtime = time(r.u64());
    r.u32(); r.str(); r.u64();
    const containers = [];
    for (let i = 0; i < count; i++) {
      const name = r.str();
      r.str(); r.str();
      const num = r.u8(), state = r.u32(), folder = r.guid(), when = time(r.u64());
      r.u64();
      const size = r.u64();
      containers.push({ name, num, state, folder, mtime: when, size });
    }
    return { version, pkg, mtime, containers };
  }
  function container(bytes) {
    const r = reader(bytes, "container file");
    r.u32();
    const n = r.u32(), blobs = [];
    if (n > 1024) throw new Error("container file isn't the kind Run Compass knows");
    for (let i = 0; i < n; i++) {
      const name = r.text(64).replace(/\0[\s\S]*$/, ""), cloud = r.guid(), file = r.guid();
      blobs.push({ name, cloud, file });
    }
    return blobs;
  }
  const isGame = (pkg) => /^PerfectWorldEntertainment\.GFREMP2_/i.test(pkg || "");
  const fileName = (c) => (c.state !== 3 && SLOT.test(c.name) ? `${c.name.toLowerCase()}.sav` : null);
  const pickBlob = (blobs) => blobs.find((b) => /^data$/i.test(b.name)) || blobs[0] || null;
  return { index, container, isGame, fileName, pickBlob };
})();
if (typeof module !== "undefined") module.exports = WGS;
