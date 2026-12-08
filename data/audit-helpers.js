// Small helpers used by the "wiki audit" blocks at the end of each world file.
module.exports = (W) => {
  const L = (id) => W.locations.find((l) => l.id === id);
  const I = (id) => W.items.find((i) => i.id === id);
  const h = {
    L, I,
    set(id, p) { const l = L(id); if (l) Object.assign(l, p); },
    add(l) { if (!L(l.id)) W.locations.push(l); },
    story(ids, ...st) { for (const id of ids) { const l = L(id); if (l) for (const s of st) if (!l.storylines.includes(s)) l.storylines.push(s); } },
    aka(id, ...names) { const l = L(id); if (l) l.aka = [...new Set([...(l.aka || []), ...names])]; },
    stones(id, ...names) { const l = L(id); if (l) l.stones = [...new Set([...(l.stones || []), ...names])]; },
    // replace the source an item has at `from` (or add one) with a new location/how
    move(itemId, from, src) {
      const it = I(itemId); if (!it) return;
      const i = it.sources.findIndex((s) => s.loc === from);
      if (i >= 0) it.sources[i] = { ...it.sources[i], ...src }; else if (!it.sources.some((s) => s.loc === src.loc)) it.sources.push(src);
    },
    addSrc(itemId, src) { const it = I(itemId); if (it && !it.sources.some((s) => s.loc === src.loc)) it.sources.push(src); },
    // fold one location into another (old saves are mapped through W.merged)
    merge(from, to) {
      if (!L(from)) return;
      for (const it of W.items) for (const s of it.sources) { if (s.loc === from) s.loc = to; if (s.alsoLocs) s.alsoLocs = s.alsoLocs.map((x) => (x === from ? to : x)); }
      for (const c of W.choices) c.locs = c.locs.map((x) => (x === from ? to : x));
      for (const p of W.puzzles || []) if (p.loc === from) p.loc = to;
      for (const l of W.locations) if (l.within === from) l.within = to;
      for (const s of W.storylines) { s.zones = s.zones.filter((z) => z !== from); s.worldEvents = (s.worldEvents || []).filter((z) => z !== from); }
      W.locations = W.locations.filter((l) => l.id !== from);
      W.merged = { ...(W.merged || {}), [from]: to };
    },
    // add or replace a puzzle; rewards that aren't items in this world are dropped
    puzzle(p) {
      W.puzzles = W.puzzles || [];
      const ids = new Set(W.items.map((i) => i.id));
      const old = W.puzzles.find((x) => x.id === p.id);
      const next = { ...(old || {}), ...p };
      next.rewards = (next.rewards || []).filter((r) => ids.has(r));
      if (old) Object.assign(old, next); else W.puzzles.push(next);
    },
    story0(storyId, p) { const s = W.storylines.find((x) => x.id === storyId); if (s) Object.assign(s, p); },
  };
  return h;
};
