// Root Earth — the final campaign world (not available in Adventure Mode).
// Format: see the header of losomn.js.
const MCCABE = "Ava McCabe, Ward 13";
const it = (id, name, type, loc, how, extra = {}) => {
  const { src = {}, ...rest } = extra;
  return { id, name, type, dlc: "base", ...rest, sources: [{ loc, how, ...src }] };
};

module.exports = {
  world: {
    id: "root-earth",
    name: "Root Earth",
    blurb: "The end of the campaign. Three fixed zones, campaign only. You can't come back in Adventure Mode.",
  },

  storylines: [
    { id: "root-campaign", name: "The Final Campaign", dlc: "base", start: "ashen-wasteland",
      blurb: "Reached through the Labyrinth after the other worlds. Ashen Wasteland → Corrupted Harbor → Blackened Citadel. Campaign only.",
      zones: ["ashen-wasteland", "corrupted-harbor", "blackened-citadel"], worldBoss: "Annihilation", worldEvents: [] },
  ],

  locations: [
    { id: "ashen-wasteland", name: "Ashen Wasteland", kind: "zone", storylines: ["root-campaign"], blurb: "First zone. Boss: Cancer. Lots of secret areas between the ruined buildings.",
      warning: "Root Earth is campaign only. Anything you miss here needs a new campaign run." },
    { id: "corrupted-harbor", name: "Corrupted Harbor", kind: "zone", storylines: ["root-campaign"], blurb: "Second zone. Boss: Venom. The Walker's Dream pod for Twilight Vale is here." },
    { id: "twilight-vale", name: "Twilight Vale", kind: "special", within: "corrupted-harbor", storylines: ["root-campaign"], blurb: "Dream world reached with the Walker's Dream (Dreamcatcher on the pod). Boss: Bane." },
    { id: "blackened-citadel", name: "Blackened Citadel", kind: "world-boss", storylines: ["root-campaign"], blurb: "Final zone. Boss: Annihilation." },
    { id: "root-earth-random", name: "Anywhere on Root Earth", kind: "random", storylines: ["root-campaign"], blurb: "Items without a fixed spot." },
  ],

  choices: [],

  items: [
    // weapons
    it("alpha-omega", "Alpha-Omega", "weapon", "blackened-citadel", "Annihilation → Forgotten Memory", { sub: "Long Gun", src: { mats: ["Forgotten Memory"], craft: MCCABE } }),
    it("hellfire", "Hellfire", "weapon", "ashen-wasteland", "Just before the building with the first checkpoint in the Ashen Wasteland", { sub: "Hand Gun" }),
    it("steel-katana", "Steel Katana", "weapon", "ashen-wasteland", "Secret area (same as the Dendroid Set)", { sub: "Melee" }),
    it("decayed-claws", "Decayed Claws", "weapon", "corrupted-harbor", "Found in the Corrupted Harbor", { sub: "Melee", verify: true }),
    // armor
    it("dendroid-set", "Dendroid Set", "armor", "ashen-wasteland", "Secret area with the Steel Katana", { img: "Dendroid_Mask.png" }),
    // rings & amulets (the wiki doesn't say which is which for most; types are best guesses)
    it("reaping-stone", "Reaping Stone", "ring", "ashen-wasteland", "Jump through the secret gap, then go to the end of that area"),
    it("haymakers-ring", "Haymaker's Ring", "ring", "ashen-wasteland", "Found in the Ashen Wasteland"),
    it("zanias-malice", "Zania's Malice", "ring", "ashen-wasteland", "Secret area in the Ashen Wasteland", { verify: true }),
    it("ankh-of-power", "Ankh of Power", "amulet", "ashen-wasteland", "Secret area in the Ashen Wasteland", { verify: true }),
    it("dying-ember", "Dying Ember", "amulet", "ashen-wasteland", "Secret area in the Ashen Wasteland", { verify: true }),
    it("escalation-protocol", "Escalation Protocol", "amulet", "corrupted-harbor", "Secret area in the Corrupted Harbor", { verify: true }),
    it("flyweights-sting", "Flyweight's Sting", "ring", "corrupted-harbor", "Secret area in the Corrupted Harbor", { verify: true }),
    it("kinetic-cycle-stone", "Kinetic Cycle Stone", "ring", "corrupted-harbor", "Secret area in the Corrupted Harbor", { verify: true }),
    it("probability-cord", "Probability Cord", "ring", "corrupted-harbor", "Secret area in the Corrupted Harbor", { verify: true }),
    // relics
    it("resonating-heart", "Resonating Heart", "relic", "ashen-wasteland", "Secret passage: from the small checkpoint, turn back and enter the left room"),
    it("decayed-heart", "Decayed Heart", "relic", "corrupted-harbor", "Found in the Corrupted Harbor", { verify: true }),
    // mods
    it("beta-ray", "Beta Ray", "mod", "blackened-citadel", "Comes with Alpha-Omega", { src: { comesWith: "alpha-omega" } }),
    it("defrag", "Defrag", "mod", "ashen-wasteland", "Cancer → Necrocyte Strand", { src: { mats: ["Necrocyte Strand", "5 Lumenite Crystal", "500 Scrap"], craft: MCCABE } }),
    it("skewer", "Skewer 2.0", "mod", "corrupted-harbor", "Venom → Dread Core", { img: "Skewer.png", src: { mats: ["Dread Core", "5 Lumenite Crystal", "650 Scrap"], craft: MCCABE } }),
    // mutator & trait
    it("supercharger", "Supercharger", "mutator", "root-earth-random", "Location not confirmed yet", { verify: true }),
    it("handling", "Handling", "trait", "ashen-wasteland", "Found in the Ashen Wasteland", { verify: true }),
    // archetype
    it("explorer", "Explorer", "archetype", "blackened-citadel", "Defeat Annihilation → Broken Compass", { src: { mats: ["Broken Compass"], craft: "Wallace, Ward 13 (Golden Compass engram)" } }),
  ],
};

// ---- Added 2026-12-08: items that were still missing ----
(() => {
  const X = module.exports;
  const add = (id, name, type, loc, how, extra = {}) => {
    const { src = {}, dlc = "base", ...rest } = extra;
    X.items.push({ id, name, type, dlc, ...rest, sources: [{ loc, how, ...src }] });
  };
  add("explosive-shot", "Explosive Shot", "mod", "ashen-wasteland", "Comes with the Hellfire", { src: { comesWith: "hellfire" } });
  add("chakra", "Chakra", "trait", "corrupted-harbor", "Beat the twin Root Mantis fight behind the fog wall shortly after the Corrupted Harbor checkpoint", { dlc: "tfk" });
  add("scholar", "Scholar", "trait", "blackened-citadel", "Beat Annihilation (any difficulty, campaign)");
})();

// ---- Fixes 2026-12-08: picture file names and item types checked against wiki.gg ----
(() => {
  const X = module.exports;
  const IMG = {"alpha-omega": "Alpha_Omega.png", "skewer": "Skewer_2.0.png"};
  const RINGS = new Set(["dying-ember"]);
  for (const it of X.items) {
    if (IMG[it.id]) it.img = IMG[it.id];
    if (RINGS.has(it.id)) it.type = "ring";
  }
})();

// ---- Added 2026-12-08: archetype traits ----
(() => {
  const X = module.exports;
  const arch = (id) => X.items.find((i) => i.id === id);
  X.items.push({ id: "swiftness", name: "Swiftness", type: "trait", dlc: "base", sources: [{ loc: arch("explorer").sources[0].loc, how: "Explorer archetype trait: active while you play Explorer, usable with any build once Explorer reaches level 10", needs: ["explorer"] }] });
})();

// Wiki audit 2026-12-08 (wiki.gg): Supercharger is in the Twilight Vale dream
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.move("supercharger", "root-earth-random", { loc: "twilight-vale", how: "Found in the Twilight Vale (Clementine's dream)" });
})();

// Wiki audit: spots confirmed on remnant2.wiki.gg location pages, so these no longer need the "verify" flag
(() => {
  const W = module.exports;
  const items = ["hellfire","steel-katana","dendroid-set","resonating-heart","haymakers-ring","zanias-malice","dying-ember","reaping-stone","ankh-of-power","escalation-protocol","flyweights-sting","kinetic-cycle-stone","probability-cord","decayed-claws","decayed-heart","supercharger","chakra","skewer"];
  const locs = ["ashen-wasteland","corrupted-harbor","twilight-vale"];
  for (const it of W.items) if (items.includes(it.id)) delete it.verify;
  for (const l of W.locations) if (locs.includes(l.id)) delete l.verify;
})();

// Exact spots, written from the step-by-step pictures on remnant2.wiki.gg (2026-12-15). Most of these only said "found in ..." or "secret area".
(() => {
  const W = module.exports;
  const HOW = {
    "haymakers-ring": "Train yard after the first small checkpoint (the siege event): behind a train car on the far left. Climb through the car into the hidden part.",
    "zanias-malice": "After the first small checkpoint, take the ramp down and crouch through a gap in the wall.",
    "ankh-of-power": "Second small checkpoint, right after the train yard: the ULTHANE building on the right, top floor, corner room.",
    "dying-ember": "ULTHANE building at the second small checkpoint: drop through the hole in the floor, go through the half-hidden opening in the flooded part and climb the ladder.",
    "escalation-protocol": "Cargo ship: after the horde event, take the exit on the right on the bottom floor. It lies on the head of the petrified Root Walker in the open area.",
    "flyweights-sting": "In a shipping container under the stairs, right after the horde event in the cargo ship.",
    "kinetic-cycle-stone": "Under the stairs that lead up to the last checkpoint before Venom.",
    "probability-cord": "After the horde event in the cargo ship, at the last stairs: follow the root branch to the right and drop down.",
    "decayed-claws": "Same way as the Probability Cord (root branch to the right at the last stairs after the horde event, drop down), then through the gap in the brambles.",
    "decayed-heart": "Right at the start, between the two Root Walkers and the Root Spriggan: a hole in the bramble wall on the right leads to a hidden path.",
    "handling": "Train yard after the first small checkpoint: go through the fog wall and win the siege by killing the Root Knight.",
    "steel-katana": "From the first checkpoint go down and keep left to the concrete wall, slide into the ruined shoe store, climb it and jump onto the wall. In the secret area behind it, with the Dendroid Set.",
    "dendroid-set": "From the first checkpoint go down and keep left to the concrete wall, slide into the ruined shoe store, climb it and jump onto the wall. On the corpse in the secret area behind it, with the Steel Katana.",
  };
  for (const it of W.items) if (HOW[it.id]) { it.sources[0].how = HOW[it.id]; delete it.verify; }
})();

// The Invader comes from Bane in the Twilight Vale here; the Dreamcatcher you need for the dream is from Losomn.
// (It used to be listed in Losomn at the Nightweaver's Web, so it never showed up in a Root Earth run.)
(() => {
  const W = module.exports;
  W.items.push({ id: "invader", name: "Invader", type: "archetype", dlc: "base", img: "Invader.png",
    sources: [{ loc: "twilight-vale", how: "Beat Bane in the Twilight Vale → Wooden Shiv, then Wallace makes the Serrated Root Blade engram", needs: ["dreamcatcher"],
      mats: ["Walker's Dream", "Wooden Shiv"], craft: "Wallace, Ward 13 (Serrated Root Blade engram)",
      steps: ["Get the Dreamcatcher in Losomn first (Nightweaver Stone Doll → the Nightweaver's Web). It stays with you.",
        "Corrupted Harbor: after the horde event in the cargo ship, find the dead Root Walker with blue mist over its head and hit it with the Dreamcatcher → Walker's Dream.",
        "Use the Walker's Dream to enter the Twilight Vale. Campaign only, Root Earth can't be rerolled.",
        "Beat Bane → Wooden Shiv. Bring it to Wallace in Ward 13."] }] });
  W.items.push({ id: "untouchable", name: "Untouchable", type: "trait", dlc: "base", sources: [{ loc: "twilight-vale", how: "Invader archetype trait: active while you play Invader, usable with any build once Invader reaches level 10", needs: ["invader"] }] });
})();
