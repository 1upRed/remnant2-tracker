// The Labyrinth (and the Ward 13 shop unlocks that aren't tied to a world).
// Format: see the header of losomn.js.
const MCCABE = "Ava McCabe, Ward 13";
const it = (id, name, type, loc, how, extra = {}) => {
  const { src = {}, ...rest } = extra;
  return { id, name, type, dlc: "base", ...rest, sources: [{ loc, how, ...src }] };
};

module.exports = {
  world: {
    id: "labyrinth",
    name: "The Labyrinth & Ward 13",
    blurb: "The hub between worlds, its secret passages, and the archetypes you buy in Ward 13.",
  },

  storylines: [
    { id: "labyrinth-run", name: "The Labyrinth", dlc: "base", start: "fractured-ingress",
      blurb: "Reached from the World Stone after your first world. The same layout every time; the secrets are always in the same spots.",
      zones: ["fractured-ingress", "entangled-gauntlet", "colosseum-of-ruin", "inner-sanctum"], worldBoss: "Labyrinth Sentinel", worldEvents: [] },
  ],

  locations: [
    { id: "fractured-ingress", name: "Fractured Ingress", kind: "zone", storylines: ["labyrinth-run"], blurb: "First checkpoint area. Giant sculptures, a left hallway, the Glitching Portal." },
    { id: "entangled-gauntlet", name: "Entangled Gauntlet", kind: "zone", storylines: ["labyrinth-run"], blurb: "Checkpoint area." },
    { id: "colosseum-of-ruin", name: "Colosseum of Ruin", kind: "zone", storylines: ["labyrinth-run"], blurb: "Checkpoint area with the Energy Event." },
    { id: "inner-sanctum", name: "Inner Sanctum", kind: "world-boss", storylines: ["labyrinth-run"], blurb: "Past the Labyrinth Sentinel. Clementine and the giant eye." },
    { id: "bastion-passage", name: "Bastion secret passage", kind: "special", within: "entangled-gauntlet", verify: true, storylines: ["labyrinth-run"], blurb: "Kill the Golems at the upper side of a checkpoint, jump from the crumbled edge to form a disc bridge and cross before it vanishes. Mini-boss: Bastion." },
    { id: "glitching-portal", name: "Glitching Portal", kind: "special", within: "fractured-ingress", storylines: ["labyrinth-run"], blurb: "Falls you onto a bridge into a second, glitched world." },
    { id: "letos-stash", name: "Leto's Stash", kind: "special", within: "fractured-ingress", storylines: ["labyrinth-run"], blurb: "Secret passage near the World Stone. Needs the master key." },
    { id: "backrooms", name: "Labyrinth Backrooms", kind: "special", within: "fractured-ingress", storylines: ["labyrinth-run"], blurb: "Timed event behind the corrupted portal. Find three items before time runs out (Explorer's Fortune Hunter helps).",
      warning: "The corrupted portal only opens when you meet all the Archon requirements (see the Archon item)." },
    { id: "ward13-shops", name: "Ward 13 shops", kind: "ward13", storylines: ["labyrinth-run"], blurb: "Mudtooth, Brabus, Reggie, Dr. Norah, Wallace." },
  ],

  choices: [],

  puzzles: [
    { id: "p-energy", loc: "colosseum-of-ruin", title: "Energy Event", rewards: ["amplitude"], wiki: "Labyrinth",
      steps: ["Shoot the energy ball above the first altar.", "Survive the Golem waves until an Elite Golem shows up.", "Wait for the ball to absorb the rocks and explode: Amplitude trait, and a door opens with the Master Portal Key."] },
    { id: "p-bastion", loc: "bastion-passage", title: "Bastion's disc bridge", rewards: ["labyrinth-staff", "vengeful-strike"], wiki: "Bastion+Event",
      steps: ["Go to the upper side area of a checkpoint and kill the Golems there.", "Jump from the crumbled edge: discs form a bridge. Cross before it vanishes.", "Beat Bastion → Vengeful Strike. The Labyrinth Staff is on the altar behind where it spawned.", "Get back by dropping to the middle of the area and taking the portal."] },
  ],
  items: [
    // weapons
    it("labyrinth-staff", "Labyrinth Staff", "weapon", "bastion-passage", "On the altar behind where Bastion spawns", { sub: "Melee" }),
    it("enigma", "Enigma", "weapon", "glitching-portal", "Cipher Rod at the base of a giant statue (fall onto the bridge through the Glitching Portal)", { sub: "Hand Gun", src: { mats: ["Cipher Rod"], craft: MCCABE } }),
    it("cube-gun", "Cube Gun", "weapon", "inner-sanctum", "Labyrinth Sentinel → Conflux Prism", { sub: "Long Gun", verify: true, src: { mats: ["Conflux Prism"], craft: MCCABE } }),
    it("chicago-typewriter", "Chicago Typewriter", "weapon", "letos-stash", "Leto's Stash", { sub: "Long Gun" }),
    // armor
    it("letos-mark-ii-set", "Leto's Mark II Set", "armor", "letos-stash", "Leto's Stash, reached through portals after finishing the Labyrinth", { img: "Leto's_Mark_II_Helmet.png" }),
    // rings & amulets
    it("shard-banded-ring", "Shard Banded Ring", "ring", "fractured-ingress", "Beneath a giant sculpture near the Fractured Ingress checkpoint"),
    it("energized-neck-coil", "Energized Neck Coil", "amulet", "fractured-ingress", "Hidden cave past the giant sculptures (wall with a cross indentation between two statues)"),
    it("encrypted-ring", "Encrypted Ring", "ring", "fractured-ingress", "Slab at a dead end, via the left hallway near the checkpoint"),
    it("dense-silicon-ring", "Dense Silicon Ring", "ring", "fractured-ingress", "Location not confirmed yet", { verify: true }),
    it("bisected-ring", "Bisected Ring", "ring", "backrooms", "One of the three Backrooms items"),
    it("gunfire-security-lanyard", "Gunfire Security Lanyard", "amulet", "backrooms", "One of the three Backrooms items"),
    // relics
    it("reprocessed-heart", "Reprocessed Heart", "relic", "glitching-portal", "Pedestal after entering the second world through the Glitching Portal"),
    it("runed-heart", "Runed Heart", "relic", "inner-sanctum", "Location not confirmed yet", { verify: true }),
    // mutators & traits
    it("vengeful-strike", "Vengeful Strike", "mutator", "bastion-passage", "Dropped by Bastion"),
    it("cube-shield", "Cube Shield", "mutator", "inner-sanctum", "Source not confirmed yet", { verify: true }),
    it("chaos-driver", "Chaos Driver", "mutator", "inner-sanctum", "Source not confirmed yet", { verify: true }),
    it("amplitude", "Amplitude", "trait", "colosseum-of-ruin", "Energy Event: shoot the energy ball above the first altar, survive the Golem waves until it explodes"),
    // archetypes
    it("archon", "Archon", "archetype", "backrooms", "Strange Box, far back left in the Backrooms", { src: { mats: ["Strange Box"], craft: "Wallace, Ward 13",
      needs: ["explorer", "invader", "zanias-malice", "fords-scattergun", "cube-gun", "labyrinth-staff", "void-heart"],
      steps: ["Explorer at level 10 with Fortune Hunter, Invader at level 5 with Worm Hole.", "Own Zania's Malice, Ford's Scattergun, the Cube Gun, the Labyrinth Staff and the Void Heart, plus the shop items from Reggie, Cass and Whispers.", "Use the Fractured Ingress World Stone and enter the Backrooms through the corrupted portal.", "Grab the Strange Box at the far back left."] } }),
    it("challenger", "Challenger", "archetype", "ward13-shops", "Buy the Old Metal Tool from Reggie (next to Mudtooth)"),
    it("gunslinger", "Gunslinger", "archetype", "ward13-shops", "Listen to all of Mudtooth's stories, then buy the Iron Cylinder from him"),
    it("handler", "Handler", "archetype", "ward13-shops", "Buy the Silent Whistle from Mudtooth"),
    it("hunter", "Hunter", "archetype", "ward13-shops", "Buy the Rusty Medal from Brabus"),
    it("medic", "Medic", "archetype", "ward13-shops", "Buy the Medic Pin from Dr. Norah"),
  ],
};

// ---- Added 2026-12-08: everything from the Ward 13 shops and unlocks that was still missing ----
(() => {
  const X = module.exports;
  const MC = "Ava McCabe, Ward 13";
  const add = (id, name, type, loc, how, extra = {}) => {
    const { src = {}, more = [], dlc = "base", ...rest } = extra;
    X.items.push({ id, name, type, dlc, ...rest, sources: [{ loc, how, ...src }, ...more] });
  };
  const W = "ward13-shops", CASS = "cass", ABER = "aberration-event";
  const shop = X.locations.find((l) => l.id === W);
  shop.name = "Ward 13";
  shop.blurb = "The hub. Brabus (weapons), Whispers (armor), Reggie (rings & amulets), Dwell (mutators), McCabe (crafting & mods), Mudtooth, Dr. Norah, Wallace.";
  X.locations.push(
    { id: CASS, name: "Cass (wandering merchant)", kind: "ward13", storylines: ["labyrinth-run"], blurb: "Cass shows up in random spots in the worlds. His stock is random, so check him every time you see him." },
    { id: ABER, name: "Aberration Domination event", kind: "ward13", storylines: ["labyrinth-run"], blurb: "Limited-time event: Aberrations drop Corrupted Shards and event-only mutators. Only available while Gunfire runs the event." },
  );

  // fixes from the first pass
  const fix = (id, f) => { const it = X.items.find((i) => i.id === id); if (it) f(it); };
  fix("cube-gun", (it) => { it.sub = "Hand Gun"; });
  fix("cube-shield", (it) => { it.type = "mod"; it.verify = false; it.sources = [{ loc: "inner-sanctum", how: "Comes with the Cube Gun", comesWith: "cube-gun" }]; });
  fix("chaos-driver", (it) => { it.type = "mod"; it.verify = false; it.sources = [{ loc: "glitching-portal", how: "Comes with the Enigma", comesWith: "enigma" }]; });

  // --- weapons: Brabus
  const brabus = "Buy from Brabus in Ward 13";
  [["repeater-pistol", "Repeater Pistol", "Hand Gun"], ["service-pistol", "Service Pistol", "Hand Gun"], ["silverback-model-500", "Silverback Model 500", "Hand Gun"],
   ["sureshot", "Sureshot", "Hand Gun"], ["tech-22", "Tech 22", "Hand Gun"], ["western-classic", "Western Classic", "Hand Gun"],
   ["as-10-bulldog", "AS-10 Bulldog", "Long Gun"], ["blackmaw-ar-47", "Blackmaw AR-47", "Long Gun"], ["coach-gun", "Coach Gun", "Long Gun"],
   ["huntmaster-m1", "Huntmaster M1", "Long Gun"], ["widowmaker", "Widowmaker", "Long Gun"], ["wrangler-1860", "Wrangler 1860", "Long Gun"],
   ["xmg57-bonesaw", "XMG57 Bonesaw", "Long Gun"], ["iron-greatsword", "Iron Greatsword", "Melee"], ["knuckle-dusters", "Knuckle Dusters", "Melee"],
   ["rusted-claws", "Rusted Claws", "Melee"], ["scrap-hammer", "Scrap Hammer", "Melee"], ["scrap-hatchet", "Scrap Hatchet", "Melee"],
   ["scrap-staff", "Scrap Staff", "Melee"], ["steel-flail", "Steel Flail", "Melee"], ["steel-spear", "Steel Spear", "Melee"], ["steel-sword", "Steel Sword", "Melee"],
  ].forEach(([id, name, sub]) => add(id, name, "weapon", W, brabus, { sub }));
  add("mp60-r", "MP60-R", "weapon", W, "Found in a chest in Ward 13", { sub: "Hand Gun", verify: true });
  // difficulty rewards
  const diff = (d) => `Beat the campaign on ${d}, then buy it from Brabus in Ward 13`;
  add("sporebloom", "Sporebloom", "weapon", W, diff("Veteran"), { sub: "Long Gun" });
  add("smolder", "Smolder", "weapon", W, diff("Veteran"), { sub: "Melee" });
  add("repulsor", "Repulsor", "weapon", W, diff("Nightmare"), { sub: "Long Gun" });
  add("heros-sword", "Hero's Sword", "weapon", W, diff("Nightmare"), { sub: "Melee" });
  add("starkiller", "Starkiller", "weapon", W, diff("Apocalypse"), { sub: "Long Gun" });
  add("worlds-edge", "World's Edge", "weapon", W, diff("Apocalypse"), { sub: "Melee" });
  add("savior", "Savior", "weapon", W, "Beat the campaign in Hardcore mode on Veteran (or higher), then buy it from Brabus", { sub: "Long Gun" });
  add("rusty-lever-action", "Rusty Lever Action", "weapon", W, "Tutorial weapon at the very start of the game (can't be kept afterwards)", { sub: "Long Gun" });
  add("rusty-repeater", "Rusty Repeater", "weapon", W, "Tutorial weapon at the very start of the game (can't be kept afterwards)", { sub: "Hand Gun" });
  // corrupted variants
  [["corrupted-meridian", "Corrupted Meridian", "Hand Gun", "meridian", "Meridian"], ["corrupted-rune-pistol", "Corrupted Rune Pistol", "Hand Gun", "rune-pistol", "Rune Pistol"],
   ["corrupted-cube-gun", "Corrupted Cube Gun", "Hand Gun", "cube-gun", "Cube Gun"], ["corrupted-nebula", "Corrupted Nebula", "Hand Gun", "nebula", "Nebula"],
   ["corrupted-sorrow", "Corrupted Sorrow", "Hand Gun", "sorrow", "Sorrow"], ["corrupted-aphelion", "Corrupted Aphelion", "Long Gun", "aphelion", "Aphelion"],
   ["corrupted-deceit", "Corrupted Deceit", "Long Gun", "deceit", "Deceit"], ["corrupted-merciless", "Corrupted Merciless", "Long Gun", "merciless", "Merciless"],
   ["corrupted-arbalest", "Corrupted Arbalest", "Long Gun", "twisted-arbalest", "Twisted Arbalest"], ["corrupted-savior", "Corrupted Savior", "Long Gun", "savior", "Savior"],
  ].forEach(([id, name, sub, base, bname]) => add(id, name, "weapon", W, `Bring Dwell the ${bname} and 10 Corrupted Shards`, { sub,
    src: { needs: [base], consumes: [base], consumesNote: "Dwell keeps the normal version, but you can buy it back from him.", mats: ["10 Corrupted Shards"], craft: "Dwell, Ward 13",
      steps: ["Own the normal " + bname + ".", "Collect 10 Corrupted Shards: they drop from Aberrations during the Aberration Domination event.", "Trade both to Dwell. You can buy the normal version back from him."] } }));
  // built-in mods of those
  [["bloodshot", "Bloodshot", "corrupted-merciless"], ["deadpoint", "Deadpoint", "corrupted-meridian"], ["death-brand", "Death Brand", "corrupted-rune-pistol"],
   ["micronova", "Micronova", "corrupted-aphelion"], ["windfall", "Windfall", "corrupted-deceit"], ["energy-wave", "Energy Wave", "heros-sword"],
  ].forEach(([id, name, w]) => add(id, name, "mod", W, "Comes with the " + X.items.find((i) => i.id === w).name, { src: { comesWith: w } }));
  // mods sold by McCabe
  [["concussive-shot", "Concussive Shot", 1500], ["healing-shot", "Healing Shot", 1250], ["hot-shot", "Hot Shot", 1250], ["scrap-shot", "Scrap Shot", 1250]]
    .forEach(([id, name, c]) => add(id, name, "mod", W, `Buy from Ava McCabe for ${c} Scrap`, { src: { craft: MC } }));

  // --- armor: Whispers
  const wh = (why) => `Buy from Whispers in Ward 13 ${why}`;
  add("survivor-set", "Survivor Set", "armor", W, "Starting armor for every new character", { img: "Survivor_Overcoat.png" });
  add("bruiser-set", "Bruiser Set", "armor", W, wh("(Challenger starting armor)"), { img: "Bruiser_Bodyplate.png", src: { needs: ["challenger"] } });
  add("field-medic-set", "Field Medic Set", "armor", W, wh("(Medic starting armor)"), { img: "Field_Medic_Overcoat.png", src: { needs: ["medic"] } });
  add("nightstalker-set", "Nightstalker Set", "armor", W, wh("(Hunter starting armor)"), { img: "Nightstalker_Garb.png", src: { needs: ["hunter"] } });
  add("trainer-set", "Trainer Set", "armor", W, wh("(Handler starting armor)"), { img: "Trainer_Outfit.png", src: { needs: ["handler"] } });
  add("high-noon-set", "High Noon Set", "armor", W, wh("after unlocking the Gunslinger (its starting armor)"), { img: "High_Noon_Duster.png", src: { needs: ["gunslinger"] } });
  add("labyrinth-set", "Labyrinth Set", "armor", W, wh("after unlocking the Archon (its starting armor)"), { img: "Labyrinth_Mantle.png", src: { needs: ["archon"] } });
  add("realmwalker-set", "Realmwalker Set", "armor", W, wh("after finishing the campaign (also the Explorer's starting armor)"), { img: "Realmwalker_Tunic.png" });
  add("bandit-set", "Bandit Set", "armor", W, wh("after finishing the campaign"), { img: "Bandit_Jacket.png" });
  add("leto-mark-i-set", "Leto's Mark I Set", "armor", W, wh("after finishing the campaign"), { img: "Leto's_Mark_I_Helmet.png", verify: true });
  add("elder-set", "Elder Set", "armor", W, wh("after finishing the campaign (free with the Deluxe/Ultimate edition)"), { img: "Elder_Raiment.png" });
  add("radiant-set", "Radiant Set", "armor", W, wh("after finishing the campaign (free with the Deluxe/Ultimate edition)"), { img: "Radiant_Protector.png" });
  add("void-set", "Void Set", "armor", W, wh("after finishing the campaign (free with the Deluxe/Ultimate edition)"), { img: "Void_Carapace.png" });
  add("cultist-set", "Cultist Set", "armor", W, wh("after finishing the campaign"), { img: "Cultist_Duster.png", verify: true });
  add("welding-goggles", "Welding Goggles", "armor", W, "Buy from Whispers in Ward 13", { verify: true });

  // --- rings & amulets
  const reg = (extra) => "Buy from Reggie in Ward 13" + (extra ? " " + extra : "");
  add("acid-stone", "Acid Stone", "ring", W, reg());
  add("worn-admirals-ring", "Worn Admiral's Ring", "ring", W, reg("(500 Scrap)"));
  add("ahanae-crystal", "Ahanae Crystal", "ring", W, reg("after beating a Yaesha world boss in Hardcore mode"));
  add("dran-scavenger-ring", "Dran Scavenger Ring", "ring", W, reg("after beating a Losomn world boss in Hardcore mode"));
  add("drzyr-sniper-sigil", "Drzyr Sniper Sigil", "ring", W, reg("after beating an N'Erud world boss in Hardcore mode"));
  add("provisioner-ring", "Provisioner Ring", "ring", W, reg("after beating the Labyrinth Sentinel in Hardcore mode"));
  add("band-of-accord", "Band of Accord", "ring", W, reg("after doing the High Five emote with someone in co-op"), { coop: true });
  add("black-cat-band", "Black Cat Band", "ring", W, reg("after dying 15 times"));
  add("devoured-loop", "Devoured Loop", "ring", W, reg("after finishing the campaign on Apocalypse"));
  add("dull-steel-ring", "Dull Steel Ring", "ring", W, reg("after beating 15 world bosses"), { verify: true });
  add("gunslingers-ring", "Gunslinger's Ring", "ring", W, "Keep listening to Mudtooth's stories until he gives it to you");
  add("tarnished-ring", "Tarnished Ring", "ring", W, "Climb the ladder near Whispers and keep talking to the man on the bed");
  add("anastasijas-inspiration", "Anastasija's Inspiration", "ring", W, "Buy from Whispers in Ward 13", { verify: true });
  ["akari-war-band|Akari War Band", "amber-moonstone|Amber Moonstone", "blessed-ring|Blessed Ring", "braided-thorns|Braided Thorns",
   "burden-of-the-audacious|Burden of the Audacious", "burden-of-the-destroyer|Burden of the Destroyer", "burden-of-the-gambler|Burden of the Gambler",
   "compulsion-loop|Compulsion Loop", "dead-kings-memento|Dead King's Memento", "deceivers-band|Deceiver's Band", "mechanics-cog|Mechanic's Cog",
   "ring-of-flawed-beauty|Ring of Flawed Beauty", "rock-of-anguish|Rock of Anguish"]
    .forEach((s) => { const [id, name] = s.split("|"); add(id, name, "ring", CASS, "Random stock from Cass"); });
  ["abrasive-whetstone|Abrasive Whetstone", "broken-pocket-watch|Broken Pocket Watch", "decayed-margin|Decayed Margin", "twisted-idol|Twisted Idol"]
    .forEach((s) => { const [id, name] = s.split("|"); add(id, name, "amulet", CASS, "Random stock from Cass"); });
  add("butchers-fetish", "Butcher's Fetish", "amulet", W, reg("after finishing the campaign on Veteran (1,000 Scrap)"));
  add("daredevils-charm", "Daredevil's Charm", "amulet", W, reg("after finishing the campaign in Hardcore mode"));
  add("nightmare-spiral", "Nightmare Spiral", "amulet", W, reg("after killing every boss of the base game once, also the Labyrinth Sentinel (other kills and aberrations don't matter)"));
  add("onyx-pendulum", "Onyx Pendulum", "amulet", W, reg("after finishing the campaign on Nightmare"));
  add("letos-amulet", "Leto's Amulet", "amulet", W, reg("after doing 100 flop-dodges (equip load above 75)"),
    { src: { steps: ["Wear enough heavy gear that your weight is above 75 (your dodge becomes a flop).", "Flop 100 times (anywhere, Ward 13 is fine).", "Buy Leto's Amulet from Reggie for 1,000 Scrap."] } });
  add("gunslingers-charm", "Gunslinger's Charm", "amulet", W, "Listen to 10 of Mudtooth's stories");
  add("participation-medal", "Participation Medal", "amulet", W, "Die 10 times on Apocalypse difficulty", { dlc: "tak", verify: true });

  // --- relics
  add("dragon-heart", "Dragon Heart", "relic", W, "Story unlock at the start of the game (you can't miss it)");
  add("enlarged-heart", "Enlarged Heart", "relic", CASS, "Random stock from Cass");
  add("constrained-heart", "Constrained Heart", "relic", CASS, "Random stock from Cass after you've beaten 12 world bosses");
  add("diverting-heart", "Diverting Heart", "relic", CASS, "Random stock from Cass after you've beaten 30 world bosses");

  // --- traits
  add("revivalist", "Revivalist", "trait", W, "Get revived 15 times in co-op (or by the Handler's dog)");

  // --- mutators
  const dwell = "Buy from Dwell in Ward 13";
  [["battery", "Battery", "Ranged"], ["deadly-calm", "Deadly Calm", "Ranged"], ["feedback", "Feedback", "Ranged"], ["harmonizer", "Harmonizer", "Ranged"],
   ["slayer", "Slayer", "Ranged"], ["dervish", "Dervish", "Melee"], ["resentment", "Resentment", "Melee"], ["shielded-strike", "Shielded Strike", "Melee"],
   ["weaponlord", "Weaponlord", "Melee"]].forEach(([id, name, sub]) => add(id, name, "mutator", W, dwell, { sub }));
  add("hidden-power", "Hidden Power", "mutator", W, dwell, { sub: "Ranged", dlc: "tdh" });
  add("volatile-strike", "Volatile Strike", "mutator", W, dwell, { sub: "Melee", dlc: "tdh" });
  [["spirit-feeder", "Spirit Feeder", "Ranged"], ["ingenuity", "Ingenuity", "Ranged"], ["bottom-heavy", "Bottom Heavy", "Ranged"], ["kill-switch", "Kill Switch", "Ranged"],
   ["sequenced-shot", "Sequenced Shot", "Ranged"], ["spirit-healer", "Spirit Healer", "Ranged"], ["top-heavy", "Top Heavy", "Ranged"],
   ["latency", "Latency", "Melee"], ["opportunist", "Opportunist", "Melee"], ["edgelord", "Edgelord", "Melee"], ["shocker", "Shocker", "Melee"], ["stormbringer", "Stormbringer", "Melee"]]
    .forEach(([id, name, sub]) => add(id, name, "mutator", ABER, "Random Aberration drop, only during the Aberration Domination event", { sub }));
})();

// ---- Fixes 2026-12-08: picture file names and item types checked against wiki.gg ----
(() => {
  const X = module.exports;
  const IMG = {"xmg57-bonesaw": "XMG57_\"Bonesaw\".png", "letos-mark-ii-set": "Leto_Mark_II_Helmet.png", "leto-mark-i-set": "Leto_Mark_1_Helmet.png", "high-noon-set": "High_Noon_Hat.png", "trainer-set": "Trainer_Cap.png", };
  const RINGS = new Set([]);
  for (const it of X.items) {
    if (IMG[it.id]) it.img = IMG[it.id];
    if (RINGS.has(it.id)) it.type = "ring";
  }
})();

// ---- Added 2026-12-08: archetype traits ----
(() => {
  const X = module.exports;
  const arch = (id) => X.items.find((i) => i.id === id);
  X.items.push({ id: "ammo-reserves", name: "Ammo Reserves", type: "trait", dlc: "base", sources: [{ loc: arch("gunslinger").sources[0].loc, how: "Gunslinger archetype trait: active while you play Gunslinger, usable with any build once Gunslinger reaches level 10", needs: ["gunslinger"] }] });
  X.items.push({ id: "kinship", name: "Kinship", type: "trait", dlc: "base", sources: [{ loc: arch("handler").sources[0].loc, how: "Handler archetype trait: active while you play Handler, usable with any build once Handler reaches level 10", needs: ["handler"] }] });
  X.items.push({ id: "triage", name: "Triage", type: "trait", dlc: "base", sources: [{ loc: arch("medic").sources[0].loc, how: "Medic archetype trait: active while you play Medic, usable with any build once Medic reaches level 10", needs: ["medic"] }] });
  X.items.push({ id: "longshot", name: "Longshot", type: "trait", dlc: "base", sources: [{ loc: arch("hunter").sources[0].loc, how: "Hunter archetype trait: active while you play Hunter, usable with any build once Hunter reaches level 10", needs: ["hunter"] }] });
  X.items.push({ id: "strong-back", name: "Strong Back", type: "trait", dlc: "base", sources: [{ loc: arch("challenger").sources[0].loc, how: "Challenger archetype trait: active while you play Challenger, usable with any build once Challenger reaches level 10", needs: ["challenger"] }] });
  X.items.push({ id: "flash-caster", name: "Flash Caster", type: "trait", dlc: "base", sources: [{ loc: arch("archon").sources[0].loc, how: "Archon archetype trait: active while you play Archon, usable with any build once Archon reaches level 10", needs: ["archon"] }] });
  X.items.push({ id: "vigor", name: "Vigor", type: "trait", dlc: "base", sources: [{ loc: "ward13-shops", how: "Core trait: unlocked from the start" }] });
  X.items.push({ id: "endurance", name: "Endurance", type: "trait", dlc: "base", sources: [{ loc: "ward13-shops", how: "Core trait: unlocked from the start" }] });
  X.items.push({ id: "spirit", name: "Spirit", type: "trait", dlc: "base", sources: [{ loc: "ward13-shops", how: "Core trait: unlocked from the start" }] });
  X.items.push({ id: "expertise", name: "Expertise", type: "trait", dlc: "base", sources: [{ loc: "ward13-shops", how: "Core trait: unlocked from the start" }] });
})();

// ---------------------------------------------------------------------------
// Wiki audit 2026-12-08: checked against remnant2.wiki.gg and remnant2.wiki.fextralife.com.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  // Fextralife event names for things that are fixed parts of the Labyrinth
  h.aka("colosseum-of-ruin", "Energy Event");
  h.aka("glitching-portal", "Portal Inertia");
  h.aka("fractured-ingress", "Secret Passage - Energized Neck Coil", "Secret Passage - Cipher Rod");
  h.aka("bastion-passage", "Bastion Event");
  h.aka("backrooms", "The Backrooms");
  for (const z of ["fractured-ingress", "entangled-gauntlet", "colosseum-of-ruin", "inner-sanctum"]) h.stones(z, W.locations.find((l) => l.id === z).name);
  // weapon mods that come built into a weapon and were missing (Fextralife lists them)
  const builtIn = [
    ["banish", "Banish", "repulsor"], ["blaze", "Blaze", "smolder"], ["gravity-core", "Gravity Core", "starkiller"],
    ["horizon-strike", "Horizon Strike", "worlds-edge"], ["shatterstar", "Shatterstar", "savior"], ["spore-shot", "Spore Shot", "sporebloom"],
    ["cube-room", "Cube Room", "corrupted-cube-gun"], ["fusion-cannon", "Fusion Cannon", "corrupted-savior"], ["guardians-fury", "Guardian's Fury", "corrupted-arbalest"],
    ["nano-phase", "Nano Phase", "corrupted-nebula"], ["will-of-the-wisp", "Will of the Wisp", "corrupted-sorrow"],
  ];
  for (const [id, name, w] of builtIn) {
    const weapon = W.items.find((i) => i.id === w);
    if (!weapon || W.items.some((i) => i.id === id)) continue;
    W.items.push({ id, name, type: "mod", dlc: weapon.dlc || "base", sources: [{ loc: weapon.sources[0].loc, how: `Comes with the ${weapon.name}`, comesWith: w }] });
  }
})();

// ---------------------------------------------------------------------------
// Labyrinth secrets, checked on both wikis (2026-12-08)
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.puzzle({ id: "p-backrooms", loc: "backrooms", title: "The Backrooms (dress as Ford)", rewards: ["bisected-ring", "gunfire-security-lanyard"],
    steps: [
      "Wear everything at once: Explorer with Fortune Hunter and Invader with Worm Hole; the full Realmwalker set; Leto's Amulet; rings Amber Moonstone, Anastasija's Inspiration, Black Cat Band and Zania's Malice; Ford's Scattergun, Labyrinth Staff and Cube Gun; relic Void Heart.",
      "You now have a 'corrupted' glow like an Aberration.",
      "In Fractured Ingress go to the shifting portal. When it shows the fall into the void, wait about two seconds until a rock bridge appears, then go through.",
      "Fight a few enemies; the corrupted portal leads into the Backrooms. You get 90 seconds per visit (you can re-enter).",
    ],
    tip: "Fextralife also mentions the Broken Compass (you get it after beating the campaign).",
    images: ["gg:Ford Cosplay Boy.jpg", "gg:2560x1440 Location Fractured Ingress 23.jpg", "gg:The Backrooms Door Open.jpg", "gg:Backrooms Map.png"] });
  h.puzzle({ id: "p-portal-inertia", loc: "glitching-portal", title: "Portal Inertia", rewards: ["reprocessed-heart"], wiki: "Portal+Inertia",
    steps: [
      "From Fractured Ingress, take the path at the bottom left of the big portal in the centre.",
      "Find the portal that keeps switching destination. Wait until it points down at another portal below you.",
      "Jump in aiming for the edge of the lower portal (the fall takes a moment). You keep your speed and fly out onto a floating rock → Reprocessed Heart.",
    ] });
  h.puzzle({ id: "p-leto", loc: "letos-stash", title: "Leto's Stash", rewards: ["chicago-typewriter", "letos-mark-ii-set"], wiki: "Leto's+Stash",
    steps: [
      "You need the Biome Portal Key in your inventory.",
      "From the Fractured Ingress checkpoint take the stairs on the right, then right again at the top and follow the bridges to a portal.",
      "Don't enter it: go round the left side and behind it. Drop into the portal below, beat the golems and take the portal on the left.",
      "Continue to the door you open with the Biome Portal Key: you come out in a hidden part of Ward 13 with Leto's journal and his armour.",
    ] });
  h.puzzle({ id: "p-neck-coil", loc: "fractured-ingress", title: "Secret passage: Energized Neck Coil", rewards: ["energized-neck-coil"], wiki: "Secret+Passage+-+Energized+Neck+Coil",
    steps: [
      "From the Fractured Ingress checkpoint, take the stairs on the side towards the two giant statues (enemies spawn).",
      "Crouch through the small gap between the two portal areas and drop down.",
      "Turn back into the cave-like passage and follow it → Energized Neck Coil.",
    ] });
  h.puzzle({ id: "p-energy", loc: "colosseum-of-ruin", wiki: "Energy+Event" });
})();

// Pictures for the puzzles that had none, each with what it shows (in our own words).
// "gg:<file>|<caption>": the caption shows under the picture.
(() => {
  const X = module.exports;
  const pz = (id) => X.puzzles.find((p) => p.id === id);
  pz("p-leto").steps = [
    "You need the Biome Portal Key in your inventory.",
    "From the Fractured Ingress checkpoint take the stairs on the right and follow the bridges to a portal.",
    "Don't enter that portal: go round it and drop into the portal behind it.",
    "Take the portal on the left. Climb up and crouch through the hole, then jump across and crouch through the only way on.",
    "At the end is a golden door you open with the Biome Portal Key. It brings you to the closed-off room in Ward 13 with the Chicago Typewriter and Leto's armour.",
  ];
  pz("p-leto").images = [
    "gg:Fractured Ingress 09.jpg|The stairs on the right at Fractured Ingress",
    "gg:Fractured Ingress 10.jpg|Skip the portal at the end of the bridges",
    "gg:Fractured Ingress 19.jpg|Drop into the portal behind it",
    "gg:Labyrinth_Secret_Area_01.jpg|The portal on the left",
    "gg:Labyrinth_Secret_Area_02.jpg|Climb up, crouch through the hole",
    "gg:Labyrinth_Secret_Area_03.jpg|Jump across, crouch through again",
    "gg:Labyrinth_Secret_Area_04.jpg|The Biome Portal Key door to Ward 13",
    "gg:Labyrinth_Secret_Area_05.jpg|The hidden room in Ward 13 (Typewriter and armour)",
  ];
  pz("p-bastion").steps = [
    "From the Fractured Ingress checkpoint take the stairs on the right and go through the portal at the end into the Entangled Gauntlet.",
    "Take the portal at the end of the gauntlet to a checkpoint.",
    "Go along the left side of the glitching portal and jump down from the broken edge: discs form a path. Wait for the last platform, then jump over.",
    "Beat Bastion → Vengeful Strike. The Labyrinth Staff is on the altar behind where it spawned.",
    "Get back by dropping to the middle of the area and taking the portal.",
  ];
  pz("p-bastion").images = [
    "gg:Fractured Ingress 09.jpg|The stairs on the right at Fractured Ingress",
    "gg:Fractured Ingress 10.jpg|The portal into the Entangled Gauntlet",
    "gg:Entangled Gauntlet 03.jpg|The portal at the end of the gauntlet",
    "gg:Fractured Ingress 11.jpg|The way past the glitching portal",
    "gg:Fractured Ingress 12.jpg|Jump down, the discs appear",
    "gg:Fractured Ingress 13.jpg|Wait for the platform, then jump",
    "gg:Fractured Ingress 14.jpg|Bastion's arena with the staff",
    "gg:Bastion.jpg|Bastion",
  ];
  pz("p-portal-inertia").images = [
    "gg:Fractured Ingress 15.jpg|Jump in and fall into the portal below",
    "gg:Entangled Gauntlet 04.jpg|Where you land",
    "gg:Entangled Gauntlet 05.jpg|The Reprocessed Heart",
  ];
  pz("p-neck-coil").images = [
    "gg:Fractured Ingress 04.jpg|The stairs next to the World Stone",
    "gg:Fractured Ingress 05.jpg|Look left between the statues",
    "gg:Fractured Ingress 07.jpg|Crouch through the gap",
    "gg:Fractured Ingress 08.jpg|The Energized Neck Coil",
  ];
  pz("p-energy").images = [
    "gg:Fractured Ingress 16.jpg|The changing portal to the Colosseum of Ruin",
    "gg:Colosseum_of_Ruin_01.jpg|Colosseum of Ruin",
    "gg:Colosseum_of_Ruin_02.jpg|The glowing ball above the altar: shoot it to start",
  ];
})();
(() => {
  const p = module.exports.puzzles.find((z) => z.id === "p-backrooms");
  p.images = [
    "gg:Ford Cosplay Boy.jpg|Wearing everything on the list: you glow like an Aberration",
    "gg:2560x1440 Location Fractured Ingress 23.jpg|The right view in the shifting portal",
    "gg:The Backrooms Door Open.jpg|The corrupted portal to the Backrooms",
    "gg:Backrooms Map.png|Map of the Backrooms",
  ];
})();
