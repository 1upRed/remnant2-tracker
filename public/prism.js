"use strict";
/* Prism builder: pick the prism you want, see how to get it. The rules of the rolls (what can be offered, the weights
   and the random numbers) come from lib.remnant2.analyzer by Andrew Savinykh (MIT licence). */
const PR = (() => {
  const X = (typeof window !== "undefined" ? window : globalThis).EXTRAS;
  const rows = [...X.slots, ...X.fusion].sort((a, b) => a.o - b.o);
  const legend = [...X.legendary].sort((a, b) => a.o - b.o).map((x) => ({ id: x.id, r: 4 }));
  const row = new Map(rows.map((x) => [x.id, x]));
  const isLeg = (id) => legend.some((x) => x.id === id);
  const F = Math.fround;
  const step = (seed) => (Math.imul(seed, 196314165) + 907633515) >>> 0;
  const view = new DataView(new ArrayBuffer(4));
  const frac = (seed) => { view.setUint32(0, (seed >>> 9) | 0x3f800000); return F(view.getFloat32(0) - 1); };
  const weight = (r, fed) => F(F(1 / (r + 1)) + (fed === undefined ? 0 : F(fed <= 0 ? 0.1 : fed >= 32 ? 10 : fed <= 31 ? 0.1 + (fed * 7.9) / 31 : 10)));
  const maxed = (S) => { const l = Object.values(S); return l.length === 5 && l.every((x) => x >= 10); };

  /** What can be offered. S: { bonus: level } */
  function pool(S) {
    if (maxed(S)) return legend;
    const gone = new Set(), full = Object.keys(S).length >= 5;
    for (const id in S) { const x = row.get(id); if (x && x.parts) x.parts.forEach((p) => gone.add(p)); }
    return rows.filter((x) => (x.id in S ? S[x.id] < 10 : !gone.has(x.id) && (x.parts ? x.parts.every((p) => (S[p] || 0) >= 5) : !full)));
  }
  /** The three upgrades the game offers. fed: { bonus: how far it was fed } */
  function roll(S, fed, seed) {
    const left = pool(S).map((x) => [x.id, weight(x.r, fed[x.id])]), offers = [];
    let total = F(0);
    for (const x of left) total = F(total + x[1]);
    while (offers.length < 3 && left.length && total > 0) {
      seed = step(seed);
      let at = F(frac(seed) * total), i = 0;
      for (; i < left.length; i++) { at = F(at - left[i][1]); if (at <= 0) break; }
      if (i >= left.length) continue;
      total = F(total - left[i][1]);
      offers.push(left.splice(i, 1)[0][0]);
    }
    return { offers, seed };
  }
  function take(S, id) {
    const n = { ...S }, x = row.get(id);
    if (x && x.parts && !(id in n)) for (const p of x.parts) delete n[p];
    n[id] = (n[id] || 0) + 1;
    return n;
  }
  const levelOf = (S) => Object.values(S).reduce((a, b) => a + b, 0);
  const xpFor = (S) => (levelOf(S) >= 50 ? 50000 : 5000 + 300 * levelOf(S));

  /** Why a bonus can't be added to a goal, or "". */
  function clash(goal, id) {
    const x = row.get(id), name = (y) => row.get(y).name;
    if (goal.includes(id)) return "Already picked";
    if (goal.length >= 5) return "All 5 slots are used";
    if (x.parts && goal.filter((g) => row.get(g).parts).length >= 4) return "4 fusions is the most that fits";
    for (const g of goal) {
      const y = row.get(g);
      if (x.parts && y.parts) { const p = x.parts.find((q) => y.parts.includes(q)); if (p) return `${y.name} already uses ${name(p)}`; }
      else if (y.parts && y.parts.includes(id)) return `Already part of ${y.name}`;
      else if (x.parts && x.parts.includes(g)) return `You picked ${y.name} on its own`;
    }
    return "";
  }
  /** Can this prism still become the goal? Looks at slots only. */
  function possible(S, goal) {
    for (const id in S) { const x = row.get(id); if (x && x.parts && !goal.includes(id) && goal.some((g) => (x.parts.includes(g) || (!(g in S) && (row.get(g).parts || []).some((p) => x.parts.includes(p)))))) return false; }
    let free = 5 - Object.keys(S).length;
    const missing = goal.filter((g) => row.get(g).parts && !(g in S)).map((g) => row.get(g).parts.filter((p) => !(p in S)).length).sort((a, b) => a - b);
    for (const m of missing) { if (m > free) return false; free += 1 - m; } // fusing turns two slots into one
    if (goal.filter((g) => !row.get(g).parts && !(g in S)).length > free) return false;
    return !(maxed(S) && goal.some((g) => !(g in S))); // everything at +10: nothing but the legendary comes after that
  }
  const complete = (S, goal) => goal.every((g) => g in S);
  /** How good an upgrade is for the goal. Below 0: never take it. */
  function worth(S, id, goal) {
    const n = take(S, id), x = row.get(id), fresh = !(id in S);
    if (!possible(n, goal)) return -1;
    if (fresh && x.parts) return goal.includes(id) ? 100 : 4;
    const mate = goal.map((g) => row.get(g)).find((g) => g.parts && !(g.id in S) && g.parts.includes(id));
    if (fresh) return mate ? (mate.parts.some((p) => p in S) ? 82 : 78) : goal.includes(id) ? 76 : 5;
    if (mate) return n[id] <= 5 ? 60 + (n[id] === 5 ? 2 : 0) : 20;
    return goal.includes(id) ? 40 : 10;
  }
  /** What to feed at this point. */
  function feedNow(S, fed, goal, order = goal) {
    const open = order.filter((g) => row.get(g).parts && !(g in S)), list = open.flatMap((g) => row.get(g).parts);
    for (const g of goal) if (!row.get(g).parts && (g in S || possible({ ...S, [g]: 1 }, goal))) list.push(g); // a single too early leaves no room to fuse
    return list.filter((id) => (fed[id] || 0) < 31 && (S[id] || 0) < (goal.includes(id) ? 10 : 5));
  }
  const best = (S, offers, goal) => offers.map((id) => [worth(S, id, goal), id]).filter((x) => x[0] >= 0).sort((a, b) => b[0] - a[0])[0];

  /** Plays the plan on a made-up prism with random rolls. */
  function play(S, fed, goal, seed) {
    fed = { ...fed };
    for (let n = 0; n < 250; n++) {
      if (maxed(S)) return complete(S, goal);
      for (const id of feedNow(S, fed, goal)) fed[id] = 32;
      const r = roll(S, fed, seed), pick = best(S, r.offers, goal);
      if (!pick) return false;
      S = take(S, pick[1]); seed = r.seed;
    }
    return false;
  }
  function odds(S, fed, goal, n = 120) {
    let ok = 0;
    for (let i = 0; i < n; i++) if (play(S, fed, goal, Math.floor(Math.random() * 4294967296))) ok++;
    return ok / n;
  }

  // how many rolls there are still to go, at least
  function toGo(S, goal) {
    let n = 0, used = 0;
    for (const g of goal) {
      used++;
      if (g in S) n += 10 - S[g];
      else if (row.get(g).parts) n += 10 + row.get(g).parts.reduce((a, p) => a + Math.max(0, 5 - (S[p] || 0)), 0);
      else n += 10;
    }
    for (const id in S) if (!goal.includes(id) && !goal.some((g) => !(g in S) && (row.get(g).parts || []).includes(id))) { n += 10 - S[id]; used++; }
    return n + Math.max(0, 5 - used) * 10;
  }
  function rerolls(seed, leg) {
    for (let k = 0; k < 400; k++) { const r = roll({ a: 10, b: 10, c: 10, d: 10, e: 10 }, {}, seed); if (r.offers.includes(leg)) return k; seed = r.seed; }
    return 400;
  }
  const orders = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map((y) => [x, ...y])));
  /** The exact route for this prism: every roll looked up in advance. null: none found. */
  function route(S0, fed0, seed0, goal, leg, ms = 2500) {
    const until = Date.now() + ms, width = 30;
    let found = null;
    for (const order of orders(goal.filter((g) => row.get(g).parts))) {
      let beam = [{ S: S0, fed: fed0, seed: seed0 >>> 0, path: null }];
      for (let n = 0; n < 160 && beam.length; n++) {
        const next = new Map();
        for (const b of beam) {
          if (maxed(b.S)) {
            if (complete(b.S, goal)) { const k = leg ? rerolls(b.seed, leg) : 0; if (!found || k < found.k) found = { k, path: b.path, seed: b.seed }; }
            continue;
          }
          const tryWith = (extra) => {
            const feed = [...new Set([...feedNow(b.S, b.fed, goal, order), ...extra])], fed = { ...b.fed };
            for (const id of feed) fed[id] = 32;
            const r = roll(b.S, fed, b.seed);
            let any = false;
            for (const id of r.offers) {
              const w = worth(b.S, id, goal);
              if (w < 0) continue;
              any = true;
              const S = take(b.S, id), key = JSON.stringify([Object.entries(S).sort(), Object.entries(fed).sort(), r.seed]);
              if (!next.has(key)) next.set(key, { S, fed, seed: r.seed, score: toGo(S, goal), path: { prev: b.path, feed, offers: r.offers, pick: id, level: S[id], xp: xpFor(b.S) } });
            }
            return any;
          };
          if (!tryWith([])) for (const id of goal.flatMap((g) => row.get(g).parts || [g])) if ((b.fed[id] || 0) < 31) tryWith([id]);
        }
        beam = [...next.values()].sort((a, b) => a.score - b.score).slice(0, width);
        if (Date.now() > until) break;
      }
      if ((found && found.k === 0) || Date.now() > until) break;
    }
    if (!found) return null;
    const steps = [];
    for (let p = found.path; p; p = p.prev) steps.unshift(p);
    return { steps, rerolls: found.k, offer: roll({ a: 10, b: 10, c: 10, d: 10, e: 10 }, {}, found.seed).offers, xp: steps.reduce((a, x) => a + x.xp, 0) + 50000 * (1 + (leg ? found.k : 0)) };
  }
  return { row, isLeg, pool, roll, take, levelOf, xpFor, clash, possible, complete, worth, feedNow, odds, route, maxed };
})();
if (typeof module !== "undefined") module.exports = PR;
