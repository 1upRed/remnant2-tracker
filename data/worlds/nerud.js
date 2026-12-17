// N'Erud — Remnant 2 world data
// Base storylines (Travel to Alepsis-Taura, Tal Ratha) + The Dark Horizon DLC.
// The BASE block below holds the base-game content; the main export adds the DLC.
// Format: see the header of losomn.js.
// alsoLocs on a source = those places must ALSO be in your run.

const MCCABE = "Ava McCabe, Ward 13";
const SPARK = "Spark's shop (after Spark's mission)";

// ======================= BASE GAME =======================
const B = ["alepsis", "talratha"]; // base storylines
const ev = (id, name, blurb, extra = {}) => ({ id, name, kind: "event", storylines: B, blurb, ...extra });
const it = (id, name, type, loc, how, extra = {}) => ({ id, name, type, dlc: "base", ...extra, sources: [{ loc, how, ...(extra.src || {}) }] });
const clean = (o) => { delete o.src; return o; };
const REPLICATOR = "Drzyr Replicator (beneath the Custodian, Ascension Spire)";

const BASE = {
  storylines: [
    { id: "alepsis", name: "Travel to Alepsis-Taura", dlc: "base", start: "seekers-rest",
      blurb: "Collect three Seeker's Keys for the Custodian and face Sha'Hala. Afterwards Alepsis-Taura holds the Void Heart.",
      zones: ["seekers-rest", "ascension-spire", "timeless-horizon", "sentinels-keep", "alepsis-taura"], worldBoss: "Sha'Hala: Spectral Guardian of N'Erud", worldEvents: [] },
    { id: "talratha", name: "Tal Ratha", dlc: "base", start: "forgotten-prison",
      blurb: "Bring the Soul Spark Cylinder from the Eon Vault to the Forgotten Prison and face Tal Ratha.",
      zones: ["forgotten-prison", "ascension-spire", "abyssal-rift", "eon-vault", "talratha-refuge"], worldBoss: "Tal Ratha", worldEvents: [] },
  ],
  locations: [
    { id: "seekers-rest", name: "Seeker's Rest", kind: "zone", storylines: ["alepsis"], blurb: "Start. Holds the first Seeker's Key." },
    { id: "ascension-spire", name: "Ascension Spire", kind: "zone", storylines: B, blurb: "Seat of the Custodian. A door beneath it takes Memory Core II / Decorum Cipher. Secret passage below." },
    { id: "drzyr-replicator", name: "Drzyr Replicator", kind: "special", within: "ascension-spire", storylines: B, blurb: "Crafting vendor beneath the Custodian." },
    { id: "timeless-horizon", name: "Timeless Horizon", kind: "zone", storylines: ["alepsis"], blurb: "Second zone. Ionic Crystal tower, the Override Pin, and the Alien Device off the map edge past Titan's Reach." },
    { id: "sentinels-keep", name: "Sentinel's Keep", kind: "world-boss", storylines: ["alepsis"], blurb: "World boss: Sha'Hala.",
      warning: "Killing Sha'Hala closes the rest of N'Erud for this run (only Alepsis-Taura stays reachable). Grab everything else first." },
    { id: "alepsis-taura", name: "Alepsis-Taura", kind: "special", storylines: ["alepsis"], blurb: "Opens 24 hours (real time) after you beat Sha'Hala and talk to the Custodian." },
    { id: "forgotten-prison", name: "Forgotten Prison", kind: "zone", storylines: ["talratha"], blurb: "Start. Tal Ratha shows himself here once you bring the Soul Spark Cylinder." },
    { id: "abyssal-rift", name: "Abyssal Rift", kind: "zone", storylines: ["talratha"], blurb: "Zone around the Eon Vault." },
    { id: "eon-vault", name: "The Eon Vault", kind: "zone", storylines: ["talratha"], blurb: "Soul Spark Cylinder, a Zombie Cave with the Stasis Core, a secret passage, and the Alien Device off the map edge." },
    { id: "talratha-refuge", name: "Tal Ratha's Refuge", kind: "world-boss", storylines: ["talratha"], blurb: "World boss: Tal Ratha." },
    { id: "titans-reach", name: "Titan's Reach", kind: "field", storylines: B, blurb: "Field location with the Navigation Room." },
    { id: "extraction-hub", name: "Extraction Hub", kind: "field", storylines: B, blurb: "Field location with the Pounding Piston and the Navigator Zombie." },
    { id: "astropaths-respite", name: "Astropath's Respite", kind: "boss", storylines: B, blurb: "Tower. Boss: The Astropath. Can hold a Seeker's Key." },
    { id: "spectrum-nexus", name: "Spectrum Nexus", kind: "boss", storylines: B, blurb: "Tower. Boss: The Custodian's Eye. Can hold a Seeker's Key." },
    { id: "tower-of-unseen", name: "Tower of the Unseen", kind: "side", storylines: B, blurb: "Tower. Needs two Stellar-Powered Cells for the puzzle." },
    { id: "putrid-domain", name: "The Putrid Domain", kind: "boss", verify: true, storylines: B, blurb: "Stasis chamber. Boss: Abomination. Can hold a Seeker's Key." },
    { id: "vault-of-formless", name: "Vault of the Formless", kind: "side", storylines: B, blurb: "Stasis chamber. Zombie Horde event, House Lythla Glyph door." },
    { id: "void-vessel-facility", name: "Void Vessel Facility", kind: "side", storylines: B, blurb: "Stasis chamber. Fetid Corpse and W.D. 109 guard the capsules." },
    { id: "dark-conduit", name: "The Dark Conduit", kind: "side", storylines: B, blurb: "Infested facility with the Loose Fuse event." },
    { id: "the-hatchery", name: "The Hatchery", kind: "boss", storylines: B, blurb: "Infested facility. Boss: Primogenitor. Can hold a Seeker's Key." },
    ev("broken-cable", "Broken Cable", "Injectable event."),
    ev("stargazers-tomb", "Stargazer's Tomb", "Injectable event."),
    ev("gravity-drive", "Gravity Drive", "Injectable event."),
    ev("robot-hangar", "Robot Hangar", "Injectable event."),
    ev("crashed-train", "Crashed Train", "Injectable event."),
    ev("supply-ship", "Supply Ship", "Injectable event."),
    ev("flooded-room", "The Flooded Room", "Injectable event."),
    ev("hidden-elevator", "Hidden Elevator", "Injectable event."),
    ev("stasis-pod-chamber", "Stasis Pod Chamber", "Injectable event."),
    ev("aerary-glyph-door", "Aerary Glyph Door", "Injectable event."),
    ev("quarantine-event", "Quarantine Event", "Injectable event."),
  ],
  choices: [
    { id: "c-shahala", locs: ["sentinels-keep"], title: "Sha'Hala: use the Override Pin?",
      blurb: "Before the fight there's a console with a diamond-shaped hole. Insert the Override Pin there on your first try for the alternate fight.",
      options: [
        { id: "normal", label: "Normal fight", gives: ["spectral-blade", "whirlwind"], text: "Eidolon Shard → Spectral Blade." },
        { id: "override", label: "Insert the Override Pin first", gives: ["aphelion", "supernova"], text: "Void Cinder → Aphelion." },
      ] },
    { id: "c-talratha", locs: ["talratha-refuge", "forgotten-prison"], title: "Tal Ratha's offer",
      blurb: "Tal Ratha offers to eat you.",
      options: [
        { id: "refuse", label: "Refuse and fight him", gives: ["nebula", "nano-swarm"], text: "Spiced Bile → Nebula." },
        { id: "eaten", label: "Let him eat you (Metaphysical fight)", gives: ["gas-giant", "navigators-pendant"], text: "Acidic Jawbone → Gas Giant. Wear the Rusted Navigator's Pendant for the Navigator's Pendant." },
      ] },
    { id: "c-echo", locs: ["talratha-refuge", "drzyr-replicator"], alsoLocs: ["talratha-refuge"], title: "The Shining Essence Echo",
      blurb: "Tal Ratha drops it. You can only use it once.",
      options: [
        { id: "custodian", label: "Give it to the Custodian", gives: ["siphon-heart"], text: "Siphon Heart relic." },
        { id: "replicator", label: "Craft it at the Drzyr Replicator", gives: ["void-idol"], text: "Void Idol amulet." },
      ] },
  ],
  items: [
    // weapons
    it("spectral-blade", "Spectral Blade", "weapon", "sentinels-keep", "Normal Sha'Hala kill → Eidolon Shard", { sub: "Melee", src: { choice: "c-shahala:normal", mats: ["Eidolon Shard", "7 Lumenite Crystal", "1000 Scrap"], craft: "Ava McCabe, Ward 13" } }),
    it("aphelion", "Aphelion", "weapon", "sentinels-keep", "Override Pin at the console, then kill Sha'Hala → Void Cinder", { sub: "Long Gun", src: { choice: "c-shahala:override", mats: ["Override Pin", "Void Cinder", "7 Lumenite Crystal", "1000 Scrap"], craft: "Ava McCabe, Ward 13",
      steps: ["Find the Override Pin in the Timeless Horizon (switch floors until a hallway with the pin on the ground).", "At Sentinel's Keep, choose the hole beneath the console and insert the pin. First try only.", "Kill the alternate Sha'Hala → Void Cinder.", "Craft at McCabe."] } }),
    it("nebula", "Nebula", "weapon", "talratha-refuge", "Refuse Tal Ratha and kill him → Spiced Bile", { sub: "Hand Gun", src: { choice: "c-talratha:refuse", mats: ["Spiced Bile"], craft: "Ava McCabe, Ward 13" } }),
    it("gas-giant", "Gas Giant", "weapon", "talratha-refuge", "Let Tal Ratha eat you and win the Metaphysical fight → Acidic Jawbone", { sub: "Melee", src: { choice: "c-talratha:eaten", mats: ["Acidic Jawbone"], craft: "Ava McCabe, Ward 13" } }),
    it("atom-smasher", "Atom Smasher", "weapon", "terminus-station", "Final train car after The Train Event", { sub: "Melee" }),
    it("atom-splitter", "Atom Splitter", "weapon", "stasis-pod-chamber", "Stasis Pod Chamber event", { sub: "Melee" }),
    it("rupture-canon", "Rupture Cannon", "weapon", "vault-of-formless", "Behind the Glyph Door (House Lythla Glyph)", { sub: "Hand Gun" }),
    it("plasma-cutter", "Plasma Cutter", "weapon", "titans-reach", "Navigation Room: wear the Navigator Helm at the face scanner", { sub: "Long Gun", src: { needs: ["navigator-helm"] } }),
    it("pulse-rifle", "Pulse Rifle", "weapon", "ascension-spire", "Door beneath Ascension Spire, using both Memory Core II and the Decorum Cipher", { sub: "Long Gun", src: { alsoLocs: ["dormant-facility", "terminus-station"], mats: ["Memory Core II", "Decorum Cipher"] } }),
    it("star-shot", "Star Shot", "weapon", "supply-ship", "Supply Ship event", { sub: "Hand Gun" }),
    // armor
    it("space-worker-set", "Space Worker Set", "armor", "void-vessel-facility", "Item Inside Capsule A event", { img: "Space_Worker_Mask.png" }),
    it("navigator-helm", "Navigator's Helm", "armor", "extraction-hub", "Navigator Zombie event"),
    it("technician-set", "Technician Set", "armor", "eon-vault", "Secret passage in The Eon Vault", { img: "Technician_Helmet.png" }),
    // relics
    it("crystal-heart", "Crystal Heart", "relic", "dark-conduit", "Complete the Loose Fuse event"),
    it("shielded-heart", "Shielded Heart", "relic", "tower-of-unseen", "Stellar-Powered Cell puzzle"),
    it("siphon-heart", "Siphon Heart", "relic", "talratha-refuge", "Give the Shining Essence Echo to the Custodian", { src: { choice: "c-echo:custodian", mats: ["Shining Essence Echo"] } }),
    it("void-heart", "Void Heart", "relic", "alepsis-taura", "Reach Alepsis-Taura 24 hours after beating Sha'Hala and talking to the Custodian", { src: { steps: ["Beat Sha'Hala and talk to the Custodian.", "Wait 24 real hours (or move your system clock a day ahead).", "Fast travel to Alepsis-Taura and take the Void Heart."] } }),
    // rings
    ...[
      ["blackout-ring", "Blackout Ring", "broken-cable", "Broken Cable event"],
      ["blasting-cap-ring", "Blasting Cap Ring", "extraction-hub", "Pounding Piston event"],
      ["burden-of-the-stargazer", "Burden of the Stargazer", "stargazers-tomb", "Stargazer's Tomb event"],
      ["constant-variable-ring", "Constant Variable Ring", "gravity-drive", "Gravity Drive event"],
      ["embrace-of-shahala", "Embrace of Sha'Hala", "sentinels-keep", "Given by the Custodian after you defeat Sha'Hala"],
      ["excess-coil", "Excess Coil", "robot-hangar", "Robot Hangar event"],
      ["focusing-shard", "Focusing Shard", "crashed-train", "Crashed Train event"],
      ["ring-of-deflection", "Ring of Deflection", "crashed-train", "Crashed Train event"],
      ["galvanized-resupply-band", "Galvanized Resupply Band", "supply-ship", "Supply Ship event"],
      ["generating-band", "Generating Band", "flooded-room", "The Flooded Room event"],
      ["subterfuge-link", "Subterfuge Link", "flooded-room", "The Flooded Room event"],
      ["hardcore-metal-band", "Hardcore Metal Band", "titans-reach", "Navigation Room in Titan's Reach (sometimes)"],
      ["low-yield-recovery-ring", "Low Yield Recovery Ring", "hidden-elevator", "Hidden Elevator event"],
      ["propulsion-loop", "Propulsion Loop", "hidden-elevator", "Hidden Elevator event"],
      ["metal-driver", "Metal Driver", "vault-of-formless", "Hidden near the House Lythla Glyph"],
      ["momentum-driver", "Momentum Driver", "stasis-pod-chamber", "Stasis Pod Chamber event"],
      ["power-saver", "Power Saver", "sentinels-keep", "Found in Sentinel's Keep"],
      ["rerouting-cable", "Rerouting Cable", "broken-cable", "Broken Cable event"],
      ["ring-of-crisis", "Ring of Crisis", "aerary-glyph-door", "Aerary Glyph Door event"],
      ["stone-of-continuance", "Stone of Continuance", "tower-of-unseen", "Stellar-Powered Cell puzzle"],
      ["tightly-wound-coil", "Tightly Wound Coil", "void-vessel-facility", "Item Inside Capsule A event"],
    ].map(([id, name, loc, how]) => it(id, name, "ring", loc, how)),
    ...["Meteorite Shard Ring", "Microcompressor", "Suppression Ward"].map((name) =>
      it(name.toLowerCase().replace(/ /g, "-"), name, "ring", "drzyr-replicator", "Craft at the Drzyr Replicator", { src: { craft: REPLICATOR } })),
    ...["Defensive Action Loop", "Feedback Loop", "Point Focus Ring", "Reserve Boosting Gem", "Ring of Restocking", "Stone of Expanse", "Targeting Jewel", "Vacuum Seal"].map((name) =>
      it(name.toLowerCase().replace(/ /g, "-"), name, "ring", "nerud-random", "Random world drop in N'Erud")),
    // amulets
    it("core-booster", "Core Booster", "amulet", "ascension-spire", "Use Memory Core II or the Decorum Cipher on the door beneath Ascension Spire", { src: { mats: ["Memory Core II or Decorum Cipher"], anyLocs: ["dormant-facility", "terminus-station"] } }),
    it("detonation-trigger", "Detonation Trigger", "amulet", "extraction-hub", "Pounding Piston event"),
    it("difference-engine", "Difference Engine", "amulet", "supply-ship", "Supply Ship event"),
    it("hyperconductor", "Hyperconductor", "amulet", "terminus-station", "During The Train Event"),
    it("insulation-driver", "Insulation Driver", "amulet", "flooded-room", "The Flooded Room event"),
    it("navigators-pendant", "Navigator's Pendant", "amulet", "talratha-refuge", "Get eaten by Tal Ratha while wearing the Rusted Navigator's Pendant", { src: { needs: ["rusted-navigators-pendant"], consumes: ["rusted-navigators-pendant"], choice: "c-talratha:eaten" } }),
    it("rusted-navigators-pendant", "Rusted Navigator's Pendant", "amulet", "astropaths-respite", "Found in Astropath's Respite"),
    it("samoflange", "Samoflange", "amulet", "tower-of-unseen", "Stellar-Powered Cell puzzle"),
    it("toxic-release-valve", "Toxic Release Valve", "amulet", "dormant-facility", "Room unlocked by the Biome-Control Glyph"),
    it("void-idol", "Void Idol", "amulet", "drzyr-replicator", "Craft from the Shining Essence Echo, which only Tal Ratha drops", { src: { choice: "c-echo:replicator", alsoLocs: ["talratha-refuge"], mats: ["Shining Essence Echo"], craft: REPLICATOR } }),
    ...["Effluvium Enhancer", "Energy Diverter", "Range Finder"].map((name) =>
      it(name.toLowerCase().replace(/ /g, "-"), name, "amulet", "drzyr-replicator", "Craft at the Drzyr Replicator", { src: { craft: REPLICATOR } })),
    ...["Emergency Switch", "Inert Overcharger", "Kinetic Shield Exchanger", "Power Complex"].map((name) =>
      it(name.toLowerCase().replace(/ /g, "-"), name, "amulet", "nerud-random", "Random world drop in N'Erud")),
    // mutators
    it("transference", "Transference", "mutator", "void-vessel-facility", "Dropped by the Fetid Corpse"),
    it("transpose", "Transpose", "mutator", "void-vessel-facility", "Dropped by W.D. 109"),
    it("disengage", "Disengage", "mutator", "aerary-glyph-door", "Dropped by The Progeny aberration in the store room"),
    it("refunder", "Refunder", "mutator", "tower-of-unseen", "Dropped by the E.D. Alpha aberration"),
    it("timewave", "Timewave", "mutator", "gravity-drive", "Dropped by the Restless Spirit aberration in the remains below"),
    // mods
    it("whirlwind", "Whirlwind", "mod", "sentinels-keep", "Comes with the Spectral Blade", { src: { comesWith: "spectral-blade", choice: "c-shahala:normal" } }),
    it("supernova", "Supernova", "mod", "sentinels-keep", "Comes with Aphelion", { src: { comesWith: "aphelion", choice: "c-shahala:override" } }),
    it("nano-swarm", "Nano Swarm", "mod", "talratha-refuge", "Comes with Nebula", { src: { comesWith: "nebula", choice: "c-talratha:refuse" } }),
    it("big-bang", "Big Bang", "mod", "supply-ship", "Comes with Star Shot", { src: { comesWith: "star-shot" } }),
    it("heat-sink", "Heat Sink", "mod", "titans-reach", "Comes with the Plasma Cutter", { src: { comesWith: "plasma-cutter" } }),
    it("accelerator", "Accelerator", "mod", "terminus-station", "Comes with the Atom Smasher", { src: { comesWith: "atom-smasher" } }),
    it("bore", "Bore", "mod", "putrid-domain", "Abomination → Mutated Growth", { src: { mats: ["Mutated Growth"], craft: "Ava McCabe, Ward 13" } }),
    it("energy-wall", "Energy Wall", "mod", "timeless-horizon", "Ionic Crystal from the tower", { src: { mats: ["Ionic Crystal"], craft: "Ava McCabe, Ward 13" } }),
    it("helix", "Helix", "mod", "astropaths-respite", "The Astropath → Seeker Residue", { src: { mats: ["Seeker Residue"], craft: "Ava McCabe, Ward 13" } }),
    it("overflow", "Overflow", "mod", "ascension-spire", "Escalation Circuit in the secret passage beneath Ascension Spire", { src: { mats: ["Escalation Circuit"], craft: "Ava McCabe, Ward 13" } }),
    it("prismatic-driver", "Prismatic Driver", "mod", "spectrum-nexus", "The Custodian's Eye → Sentry's Old Iris", { src: { mats: ["Sentry's Old Iris"], craft: "Ava McCabe, Ward 13" } }),
    it("space-crabs", "Space Crabs", "mod", "the-hatchery", "Primogenitor → Cracked Shell", { src: { mats: ["Cracked Shell"], craft: "Ava McCabe, Ward 13" } }),
    it("stasis-beam", "Stasis Beam", "mod", "eon-vault", "Stasis Core in the Zombie Cave", { src: { mats: ["Stasis Core"], craft: "Ava McCabe, Ward 13" } }),
    // traits
    it("footwork", "Footwork", "trait", "terminus-station", "Complete The Train Event"),
    it("siphoner", "Siphoner", "trait", "quarantine-event", "Complete the Quarantine Event"),
    // archetype
    { id: "engineer", name: "Engineer", type: "archetype", dlc: "base", sources: [
      { loc: "timeless-horizon", how: "Alien Device: drop off the end of a platform that sticks out past the map edge (past the Titan's Reach World Stone), surrounded by sharp rocks", mats: ["Alien Device"], craft: "Wallace, Ward 13" },
      { loc: "eon-vault", how: "Alien Device: same trick, in the Eon Vault version of the zone", mats: ["Alien Device"], craft: "Wallace, Ward 13" },
    ] },
  ].map(clean),
};

// ======================= EXPORT (base + DLC) =======================

module.exports = {
  world: {
    id: "nerud",
    name: "N'Erud",
    blurb: "Dead machine world under the Custodian's watch. Alepsis-Taura, Tal Ratha and The Dark Horizon DLC.",
  },

  storylines: [
    ...BASE.storylines,
    {
      id: "tdh",
      name: "The Dark Horizon",
      dlc: "tdh",
      start: "agronomy-sector",
      blurb: "Robot-tended farmlands preserved in time. Find out what Alepsis-Taura is before it swallows everything.",
      zones: ["agronomy-sector", "withered-necropolis", "the-convergence"],
      worldBoss: "Alepsis-Taura",
      worldEvents: [],
    },
  ],

  locations: [
    ...BASE.locations,
    { id: "agronomy-sector", name: "Agronomy Sector", kind: "zone", storylines: ["tdh"], blurb: "First overworld, big and vertical, with gliders and air vents. The purple-lit panel room is near where you fall from the lift." },
    { id: "withered-necropolis", name: "Withered Necropolis", kind: "zone", storylines: ["tdh"], blurb: "Second overworld. The Gardener, the Waylaid Conservatory World Stone and the broken bridge." },
    { id: "the-convergence", name: "The Convergence", kind: "world-boss", storylines: ["tdh"], blurb: "Final arena. World boss: Alepsis-Taura." },
    { id: "stagnant-manufactory", name: "Stagnant Manufactory", kind: "side", verify: true, storylines: ["tdh"], blurb: "Dungeon with a stealth robot section." },
    { id: "detritus-foundry", name: "Detritus Foundry", kind: "side", verify: true, storylines: ["tdh"], blurb: "Has an arboretum and a lower room with red and blue statues." },
    { id: "logistics-bridge", name: "Logistics Bridge", kind: "side", verify: true, storylines: ["tdh"], blurb: "Long bridge dungeon with train lines and mini checkpoints." },
    { id: "athenaeum-wek", name: "Athenaeum Wek", kind: "side", verify: true, storylines: ["tdh"], blurb: "Glyph puzzle and the Upward Colosseum event." },
    { id: "mucid-terrarium", name: "Mucid Terrarium", kind: "side", verify: true, storylines: ["tdh"], blurb: "Has an exposed cable you can power." },
    { id: "dormant-facility", name: "Dormant N'Erudian Facility", kind: "side", storylines: ["alepsis", "talratha", "tdh"], blurb: "Optional dungeon. Biome-Control Glyph in the control room, Memory Core 2 behind a locked door. Noxious gas chamber event." },
    { id: "terminus-station", name: "Terminus Station", kind: "side", storylines: ["alepsis", "talratha", "tdh"], blurb: "Optional train-car dungeon. The Decorum Cipher is hidden in a train car." },
    { id: "stealth-event", name: "Stealth event", kind: "event", storylines: ["tdh"], blurb: "Sneak past robots in a procedural dungeon. Don't get caught." },
    { id: "reaper-fight", name: "N'Erudian Reaper", kind: "boss", verify: true, storylines: ["tdh"], blurb: "Boss encounter: N'Erudian Reaper." },
    { id: "kelroth-fight", name: "Amalgam Kel'Roth", kind: "boss", verify: true, storylines: ["tdh"], blurb: "Boss encounter: Amalgam Kel'Roth (in the noxious gas chamber)." },
    { id: "nerud-random", name: "Random world drop", kind: "random", storylines: ["alepsis", "talratha", "tdh"], blurb: "Random sparkly pickups anywhere in N'Erud." },
    { id: "nerud-ward13", name: "Ward 13", kind: "ward13", storylines: ["alepsis", "talratha", "tdh"], blurb: "Hub. McCabe, Wallace, Duane, Reggie, Brabus." },
    { id: "spark-shop", name: "Spark's shop", kind: "ward13", storylines: ["tdh"], blurb: "Spark crafts rings and amulets from special items once his mission is done." },
  ],

  choices: [
    ...BASE.choices,
    {
      id: "c-alepsis", locs: ["the-convergence"], title: "Alepsis-Taura's pylons",
      blurb: "Shielding pylons tethered to the entity appear at the end of some dungeons. Whether you destroy them decides the boss item.",
      options: [
        { id: "destroy", label: "Destroy both white pylons before the fight", gives: ["dark-matter-gauntlets", "kilonova"], text: "Boss item → Dark Matter Gauntlets." },
        { id: "ignore", label: "Ignore the pylons (alt kill)", gives: ["monorail", "recoil-dampener"], text: "Eternity Chamber → Monorail." },
      ],
    },
    {
      id: "c-stealth", locs: ["stealth-event"], title: "Stealth event: first try",
      blurb: "The extra ring only drops if you finish it without ever failing.",
      options: [
        { id: "clean", label: "Finish it on the first try", gives: ["bypass-primer", "burden-of-the-protector"], text: "Bypass Primer + Burden of the Protector." },
        { id: "failed", label: "Got caught at least once", gives: ["bypass-primer"], text: "Only Bypass Primer." },
      ],
    },
    {
      id: "c-prototype", locs: ["withered-necropolis"], title: "The Prototype's reward", verify: true,
      blurb: "After you bring all the robot parts, it matters whether you used the Memory Core first.",
      options: [
        { id: "plain", label: "Hand in the parts", gives: ["shield-alternator"], text: "Shield Alternator." },
        { id: "core", label: "Interact with the Memory Core first", gives: ["spirit-alternator"], text: "Spirit Alternator." },
      ],
    },
    {
      id: "c-crop", locs: ["detritus-foundry"], title: "What to do with the Crop Sample", verify: true,
      blurb: "You find one Crop Sample. Three things want it.",
      options: [
        { id: "statue", label: "Plant it at the blue statue (Detritus Foundry)", gives: ["gossamer-heart"], text: "Gossamer Heart relic." },
        { id: "duane", label: "Give it to Duane in Ward 13", gives: ["chef-medal"], text: "Chef Medal amulet." },
        { id: "root", label: "Offer it with Nimue's Blood-Marred Vow to the Root Plant in Ward 13", gives: ["cessation-bulbel"], text: "Cessation Bulbel amulet." },
      ],
    },
  ],

  puzzles: [
    { id: "p-stellar", loc: "tower-of-unseen", title: "Stellar-Powered Cells", rewards: ["samoflange", "shielded-heart", "stone-of-continuance"], wiki: "Stellar-Powered+Cell+Puzzle",
      steps: ["At the checkpoint, take the glowing cell from the right wall (its door closes).",
        "Use it on the slot of the other door to go on; take the elevator up to the third floor for the second cell.",
        "Go back down and take the first cell back as well: you now carry two.",
        "Middle floor: use the cells in the remaining slots (one is behind the statue) → Samoflange room and the Shielded Heart vault.",
        "Take your last cell back on the way out if you need it for another door."],
      tip: "Removing a cell closes its door again, so plan your way back." },
    { id: "p-lythla", loc: "vault-of-formless", title: "House Lythla glyph door", rewards: ["rupture-canon", "metal-driver"], wiki: "House+Lythla+Glyphdoor",
      steps: ["At the second big rotating section, stand inside it while it turns: you can reach a secret room at the back.",
        "Take the House Lythla Glyph (the Metal Driver ring is hidden nearby).",
        "Finish the Zombie Horde at the end, then use the glyph on the red glyph door → Rupture Canon."] },
    { id: "p-navigation", loc: "titans-reach", title: "Navigation Room scanner", rewards: ["plasma-cutter", "hardcore-metal-band"], wiki: "Navigation+Room",
      steps: ["Get the Navigator Helm: Extraction Hub, kill the Navigator Zombie in the underground area.",
        "Find the crashed ship at Titan's Reach and enter through the big hole in its side.",
        "Wear the Navigator Helm and stand in front of the face scanner → the door opens: Plasma Cutter."],
      tip: "Titan's Reach and the Extraction Hub often don't spawn in the same run. A helm from an earlier run still works." },
  ],
  items: [
    ...BASE.items,
    // ---------------- weapons
    { id: "monorail", name: "Monorail", type: "weapon", sub: "Long Gun", dlc: "tdh",
      sources: [{ loc: "the-convergence", how: "Kill Alepsis-Taura without destroying the pylons → Eternity Chamber", choice: "c-alepsis:ignore", mats: ["Eternity Chamber", "7 Lumenite Crystal", "1000 Scrap"], craft: MCCABE }] },
    { id: "dark-matter-gauntlets", name: "Dark Matter Gauntlets", type: "weapon", sub: "Melee", dlc: "tdh",
      sources: [{ loc: "the-convergence", how: "Destroy both pylons, then kill Alepsis-Taura → boss item", choice: "c-alepsis:destroy", craft: MCCABE }] },
    { id: "harvester-scythe", name: "Harvester Scythe", type: "weapon", sub: "Melee", dlc: "tdh",
      sources: [{ loc: "agronomy-sector", how: "Corpse in a cave under a cliff, north of the Propagation Field checkpoint", steps: ["From the Propagation Field checkpoint, take the glider pad north.", "Avoid the air vents, glide over the river.", "Enter the opening in the cliffside. The scythe is on a corpse inside."] }] },
    { id: "genesis", name: "Genesis", type: "weapon", sub: "Long Gun", dlc: "tdh",
      sources: [{ loc: "withered-necropolis", how: "Glyph Door time puzzle (opposite the air vent towards the Warden item)", steps: ["Find the Glyph Door opposite the air vent that leads to the Warden item.", "Enter the code the door shows you right now. No need to write it down.", "Exit to the main menu and set your PC's clock back one hour (Windows: Settings → Time & language → turn off Set time automatically).", "Load back in: the door opens. Set your clock back to automatic afterwards."],
        link: ["The code right now, on remnant2.wiki.gg", "https://remnant2.wiki.gg/wiki/Genesis#Console_solution"] }] }, // the live code is made by mpeg and Nils; it lives on the wiki and Remnant 2 Toolkit, so we link to it
    { id: "redeemer", name: "Redeemer", type: "weapon", sub: "Hand Gun", dlc: "tdh",
      sources: [{ loc: "nerud-ward13", how: "Finish Spark's questline, then bring him the alien materials he asks for in Ward 13", steps: ["Find Spark in three random spots across the Agronomy Sector and Withered Necropolis.", "After Alepsis-Taura, visit Spark in the tunnel past the Custodian in the Withered Necropolis.", "Meet him in Ward 13 and collect the materials he asks for."] }] },
    { id: "black-greatsword", name: "Black Greatsword", type: "weapon", sub: "Melee", dlc: "tdh",
      sources: [{ loc: "nerud-ward13", how: "Buy every weapon from Brabus, exhaust his dialogue → Black Metal Bars → McCabe", mats: ["Black Metal Bars"], craft: MCCABE, steps: ["Buy every weapon Brabus sells.", "Talk to him until you get the Black Metal Bars.", "Give them to McCabe, leave and come back."] }] },
    { id: "repair-tool", name: "Repair Tool", type: "weapon", sub: "Hand Gun", dlc: "tdh",
      sources: [{ loc: "agronomy-sector", how: "Behind the purple shields in the panel room, together with the Latent Heart", alsoLocs: ["dormant-facility", "terminus-station"], mats: ["Memory Core 2", "Decorum Cipher"],
        steps: ["Not available in One Shot mode.", "In the purple-lit room near where you fall from the lift, check that exactly two devices are missing from the panels.", "Get Memory Core 2 (Dormant N'Erudian Facility) and the Decorum Cipher (Terminus Station).", "Put both back to drop the shields."] },
        { loc: "nerud-ward13", how: "Starting gear when you begin a new character as a Warden", needs: ["warden"] }] },

    // ---------------- armor
    { id: "nanoplated-set", name: "Nanoplated Set", type: "armor", dlc: "tdh", img: "Nanoplated_Helmet.png",
      sources: [{ loc: "withered-necropolis", how: "Room high above the glider spawn over the broken bridge, near the Dilapidated Auditorium World Stone", steps: ["Glide west from the second glider.", "Take the right platform, clear the room and enter the circular room."] }] },

    // ---------------- relics
    { id: "gossamer-heart", name: "Gossamer Heart", type: "relic", dlc: "tdh",
      sources: [{ loc: "detritus-foundry", how: "Plant the Crop Sample at the blue statue, then come back later", choice: "c-crop:statue", mats: ["Crop Sample"],
        steps: ["Pick up the Crop Sample in the circular arboretum room.", "Take the elevator down to the room with red and blue statues and plant it at the blue one.", "Reload, progress the story or kill a boss, then return for the relic."] }] },
    { id: "latent-heart", name: "Latent Heart", type: "relic", dlc: "tdh",
      sources: [{ loc: "agronomy-sector", how: "Behind the purple shields in the panel room", alsoLocs: ["dormant-facility", "terminus-station"], mats: ["Memory Core 2", "Decorum Cipher"],
        steps: ["Don't use One Shot mode.", "Check the purple-lit room near the start: exactly two devices must be missing. Otherwise reroll.", "Dormant N'Erudian Facility: drop down far left, take the elevator to the control room for the Biome-Control Glyph, open the locked door near the World Stone → Memory Core 2.", "Terminus Station: at the World Shard crouch through the gap by the cables, climb the ladder, enter the hole in the train car on the left → Decorum Cipher.", "Put both in the panels."] }] },

    // ---------------- rings
    { id: "breach-accelerator", name: "Breach Accelerator", type: "ring", dlc: "tdh", verify: true, sources: [{ loc: "agronomy-sector", how: "At the first air vent on your first glider, drop to the ledge and take the door on the right (some say random drop)" }] },
    { id: "bypass-primer", name: "Bypass Primer", type: "ring", dlc: "tdh", sources: [{ loc: "stealth-event", how: "Complete the Stealth event" }] },
    { id: "burden-of-the-protector", name: "Burden of the Protector", type: "ring", dlc: "tdh", sources: [{ loc: "stealth-event", how: "Complete the Stealth event on your first try", choice: "c-stealth:clean" }] },
    { id: "security-half-measure", name: "Security Half-Measure", type: "ring", dlc: "tdh", sources: [{ loc: "the-convergence", how: "Leave the final boss arena, take the glider path right to a cliffside room" }] },
    { id: "disaster-converter", name: "Disaster Converter", type: "ring", dlc: "tdh", sources: [{ loc: "the-convergence", how: "Next to the first elevator you take after the final boss" }] },
    { id: "custodians-bastion", name: "Custodian's Bastion", type: "ring", dlc: "tdh", sources: [{ loc: "withered-necropolis", how: "Talk to the Gardener after defeating Alepsis-Taura" }] },
    { id: "ring-of-ordnance", name: "Ring of Ordnance", type: "ring", dlc: "tdh", sources: [{ loc: "dormant-facility", how: "Random drop in the gas chamber event" }] },
    { id: "combat-shield-generator", name: "Combat Shield Generator", type: "ring", dlc: "tdh", sources: [{ loc: "logistics-bridge", how: "Back of the final room" }] },
    { id: "siphon-filter", name: "Siphon Filter", type: "ring", dlc: "tdh", sources: [{ loc: "logistics-bridge", how: "Break the far-left pot after the third mini checkpoint and cross the new path" }] },
    { id: "burden-of-the-excavator", name: "Burden of the Excavator", type: "ring", dlc: "tdh", verify: true, sources: [{ loc: "logistics-bridge", how: "End of the bridge" }] },
    { id: "clear-halo", name: "Clear Halo", type: "ring", dlc: "tdh", sources: [{ loc: "athenaeum-wek", how: "Find the Glyph under the four-platform floor, solve the puzzle up top" }] },
    { id: "shield-alternator", name: "Shield Alternator", type: "ring", dlc: "tdh", sources: [{ loc: "withered-necropolis", how: "From the Prototype after you bring all robot parts", choice: "c-prototype:plain", mats: ["Prototype Head", "Prototype Arm", "Prototype Claw", "Memory Core"] }] },
    { id: "spirit-alternator", name: "Spirit Alternator", type: "ring", dlc: "tdh", sources: [{ loc: "withered-necropolis", how: "From the Prototype, if you used the Memory Core first", choice: "c-prototype:core", mats: ["Prototype Head", "Prototype Arm", "Prototype Claw", "Memory Core"],
      steps: ["Prototype Head: shortly after starting the DLC.", "Prototype Arm: lower Agronomy Sector, past a laser wall in a red-lit cave.", "Prototype Claw: end of the broken bridge in the Withered Necropolis.", "Memory Core: Withered Necropolis, through the gate near the Convergence dungeon.", "Interact with the Memory Core before handing everything in."] }] },
    { id: "ring-of-phantom-pain", name: "Ring of Phantom Pain", type: "ring", dlc: "tdh", sources: [{ loc: "nerud-ward13", how: "Buy from Reggie after completing Boss Rush" }] },
    { id: "wired-inhibitor", name: "Wired Inhibitor", type: "ring", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["House Lythla Glyph", "25 Alien Alloy"], craft: SPARK }] },
    { id: "force-multiplier", name: "Force Multiplier", type: "ring", dlc: "tdh", verify: true, sources: [{ loc: "spark-shop", how: "Craft at Spark (the Decorum Cipher is also used for the Latent Heart panel)", alsoLocs: ["terminus-station"], mats: ["Decorum Cipher", "25 Alien Alloy"], craft: SPARK }] },
    { id: "mortal-coil", name: "Mortal Coil", type: "ring", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["Fruit of Death", "25 Ancient Alloy"], craft: SPARK }] },
    { id: "ring-of-ashes", name: "Ring of Ashes", type: "ring", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["Crimson King Coin (Losomn)", "25 Mythril Alloy"], craft: SPARK }] },
    { id: "strand-of-sinew", name: "Strand of Sinew", type: "ring", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["Nightweaver Stone Doll (Losomn)", "25 Mythril Alloy"], craft: SPARK }] },
    { id: "symbol-of-royalty", name: "Symbol of Royalty", type: "ring", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Trade Kolket's Key at Spark's shop", mats: ["Kolket's Key"], craft: SPARK }] },
    ...[
      ["Transient Cord", "Random drop on a corpse in the Agronomy Sector or Detritus Foundry"],
      ["Demolition Coil", "Random world drop in N'Erud"],
      ["Detonating Cord", "World drop north or east of the Agronomy Sector"],
      ["Feeding Tube", "Random world drop in N'Erud"],
      ["Impact Augment", "Random world drop in N'Erud"],
      ["Infinity Pocket", "Random world drop in N'Erud"],
      ["Nanofiber Strand", "Random world drop in N'Erud (often a corpse after the first elevator on the Logistics Bridge)"],
      ["Ring of Bones", "Random world drop"],
      ["Tolerance Band", "Random world drop in N'Erud"],
    ].map(([name, how]) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, type: "ring", dlc: "tdh", sources: [{ loc: "nerud-random", how }] })),

    // ---------------- amulets
    { id: "relay-device", name: "Relay Device", type: "amulet", dlc: "tdh", sources: [{ loc: "withered-necropolis", how: "Take the first glider near the Gardener, land on the broken path to the right" }] },
    { id: "quantum-memory", name: "Quantum Memory", type: "amulet", dlc: "tdh", sources: [{ loc: "detritus-foundry", how: "Under the arboretum where the Crop Sample is" }] },
    { id: "chef-medal", name: "Chef Medal", type: "amulet", dlc: "tdh", sources: [{ loc: "nerud-ward13", how: "Give the Crop Sample to Duane, talk to him again after a minute", choice: "c-crop:duane", mats: ["Crop Sample"] }] },
    { id: "cessation-bulbel", name: "Cessation Bulbel", type: "amulet", dlc: "tdh", verify: true, sources: [{ loc: "nerud-ward13", how: "Offer the Crop Sample and Nimue's Blood-Marred Vow to the Root Plant in Ward 13's garden", choice: "c-crop:root", mats: ["Crop Sample", "Nimue's Blood-Marred Vow (Losomn, Awakened King)"] }] },
    { id: "short-circuit", name: "Short Circuit", type: "amulet", dlc: "tdh", sources: [{ loc: "mucid-terrarium", how: "Power the exposed cable and open the doors beyond it" }] },
    { id: "brazen-amalgam", name: "Brazen Amalgam", type: "amulet", dlc: "tdh", sources: [{ loc: "logistics-bridge", how: "Jump off right before the third train line onto the platform below" }] },
    { id: "exhaust-valve", name: "Exhaust Valve", type: "amulet", dlc: "tdh", sources: [{ loc: "dormant-facility", how: "Small floor gap where you fight the Amalgam in the Noxious Gas Chamber; come back after finishing the dungeon" }] },
    { id: "echo-chamber", name: "Echo Chamber", type: "amulet", dlc: "tdh", sources: [{ loc: "athenaeum-wek", how: "Complete the Upward Colosseum event, then take the elevator up" }] },
    { id: "crisis-core", name: "Crisis Core", type: "amulet", dlc: "tdh", sources: [{ loc: "stagnant-manufactory", how: "Random drop, often on a corpse here" }] },
    { id: "zero-hour", name: "Zero Hour", type: "amulet", dlc: "tdh", sources: [{ loc: "nerud-random", how: "Random drop, e.g. on the plate leading to the first Tower near the third World Stone in the Agronomy Sector" }] },
    { id: "zero-divide", name: "Zero Divide", type: "amulet", dlc: "tfk", sources: [{ loc: "nerud-random", how: "Random world drop in N'Erud" }] },
    { id: "reaction-chain", name: "Reaction Chain", type: "amulet", dlc: "tdh", sources: [{ loc: "nerud-random", how: "Random drop in N'Erud" }] },
    { id: "ornate-amulet", name: "Ornate Amulet", type: "amulet", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["Ornate Lockbox", "50 Ancient Alloy"], craft: SPARK }] },
    { id: "timekeepers-forfeit", name: "Timekeeper's Forfeit", type: "amulet", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["Clockwork Pinion (Losomn, Lemark District)", "50 Mythril Alloy"], craft: SPARK }] },
    { id: "volatile-cartridge", name: "Volatile Cartridge", type: "amulet", dlc: "tdh", sources: [{ loc: "spark-shop", how: "Craft at Spark", mats: ["Override Pin", "50 Alien Alloy"], craft: SPARK }] },

    // ---------------- mods
    { id: "kilonova", name: "Kilonova", type: "mod", dlc: "tdh", sources: [{ loc: "the-convergence", how: "Comes with the Dark Matter Gauntlets", comesWith: "dark-matter-gauntlets", choice: "c-alepsis:destroy" }] },
    { id: "recoil-dampener", name: "Recoil Dampener", type: "mod", dlc: "tdh", sources: [{ loc: "the-convergence", how: "Comes with Monorail", comesWith: "monorail", choice: "c-alepsis:ignore" }] },
    { id: "phantom-blade", name: "Phantom Blade", type: "mod", dlc: "tdh", sources: [{ loc: "agronomy-sector", how: "Comes with the Harvester Scythe", comesWith: "harvester-scythe" }] },
    { id: "mega-drive", name: "Mega Drive", type: "mod", dlc: "tdh", sources: [{ loc: "withered-necropolis", how: "Comes with Genesis", comesWith: "genesis" }] },
    { id: "aftermath", name: "Aftermath", type: "mod", dlc: "tdh", sources: [{ loc: "nerud-ward13", how: "Comes with the Redeemer", comesWith: "redeemer" }] },
    { id: "indomitable-strike", name: "Indomitable Strike", type: "mod", dlc: "tdh", sources: [{ loc: "nerud-ward13", how: "Comes with the Black Greatsword", comesWith: "black-greatsword" }] },
    { id: "harvester-bots", name: "Harvester Bots", type: "mod", dlc: "tdh", sources: [{ loc: "reaper-fight", how: "N'Erudian Reaper → Replication Pod", mats: ["Replication Pod"], craft: MCCABE }] },
    { id: "voidlight", name: "Voidlight", type: "mod", dlc: "tdh", sources: [{ loc: "kelroth-fight", how: "Amalgam Kel'Roth → Voidlight Core", mats: ["Voidlight Core"], craft: MCCABE }] },

    // ---------------- archetype & trait
    { id: "warden", name: "Warden", type: "archetype", dlc: "tdh",
      sources: [{ loc: "withered-necropolis", how: "Weathered Mechanism, past the Gardener from the Waylaid Conservatory World Stone", mats: ["Weathered Mechanism"], craft: "Wallace, Ward 13 (Command Module engram)",
        steps: ["Reach the Waylaid Conservatory World Stone.", "Go straight ahead past the Gardener and take the glider/air vent route to the item.", "Bring the Weathered Mechanism to Wallace."] }] },
    { id: "barrier", name: "Barrier", type: "trait", dlc: "tdh", sources: [{ loc: "nerud-ward13", how: "Level the Warden archetype to 10", needs: ["warden"] }] },
  ],
};

// ---- Added 2026-12-08: items that were still missing ----
(() => {
  const X = module.exports;
  const MC = "Ava McCabe, Ward 13";
  const add = (id, name, type, loc, how, extra = {}) => {
    const { src = {}, more = [], dlc = "base", ...rest } = extra;
    X.items.push({ id, name, type, dlc, ...rest, sources: [{ loc, how, ...src }, ...more] });
  };
  const RND = "nerud-random";
  add("deep-pocket-ring", "Deep Pocket Ring", "ring", RND, "Random world drop in N'Erud");
  add("a-taerii-booster", "A'taerii Booster", "ring", RND, "Random world drop in N'Erud (Awakened King content)", { dlc: "tak" });
  add("legacy-protocol", "Legacy Protocol", "amulet", RND, "Random world drop in N'Erud (Awakened King content)", { dlc: "tak" });
  add("burden-of-the-mariner", "Burden of the Mariner", "ring", "ascension-spire", "Found in the Ascension Spire", { more: [{ loc: "drzyr-replicator", how: "Or craft it at the Drzyr Replicator" }] });
  add("conservation-seal", "Conservation Seal", "ring", "vault-of-formless", "Found in the Vault of the Formless");
  add("fitness", "Fitness", "trait", "vault-of-formless", "Clear the horde event in the Vault of the Formless");
  add("vice-grips", "Vice Grips", "weapon", "drzyr-replicator", "Craft at the Drzyr Replicator (7 Lumenite, 15 Galvanized Iron, 1,500 Scrap)", { sub: "Melee", src: { craft: "Drzyr Replicator", mats: ["7 Lumenite Crystal", "15 Galvanized Iron"] } });
  add("salvaged-heart", "Salvaged Heart", "relic", "drzyr-replicator", "Buy from the Drzyr Replicator (10 Lumenite, 15 Relic Dust, 1,500 Scrap)", { src: { craft: "Drzyr Replicator", mats: ["10 Lumenite Crystal", "15 Relic Dust"] } });
  add("failsafe", "Failsafe", "mutator", "dormant-facility", "Kill the mini-boss in the secret area of the Dormant N'Erudian Facility", { sub: "Ranged" });
  add("leech", "Leech", "trait", "dormant-facility", "Co-op: let a friend lock you out of the control room and gas you with the Purge Protocol", { dlc: "tfk", coop: true });
  // Dark Horizon
  const d = { dlc: "tdh" };
  add("insight", "Insight", "trait", "the-convergence", "Beat Alepsis-Taura without breaking either large crystal in the overworld", { ...d, verify: true });
  add("perception", "Perception", "trait", "stagnant-manufactory", "Finish the Gas Chamber Challenge at the end of the Stagnant Manufactory", d);
  add("superheated", "Superheated", "mutator", "stagnant-manufactory", "Reward after the Gas Chamber Challenge", { ...d, sub: "Ranged" });
  add("preservation", "Preservation", "trait", "agronomy-sector", "Finish all three Harvester events across the Agronomy Sector and Withered Necropolis", { ...d, src: { alsoLocs: ["withered-necropolis"] } });
  add("detonator", "Detonator", "mutator", "agronomy-sector", "Dropped by the Astral Harvester Aberration (glide down past the stalactites)", { ...d, sub: "Ranged" });
  add("insulator", "Insulator", "mutator", "athenaeum-wek", "Beat the Upwards Colosseum boss using the House Wek Command Orb", { ...d, sub: "Ranged" });
  add("shielding-shot", "Shielding Shot", "mod", "athenaeum-wek", "Ion Rod from completing the Upwards Colosseum → McCabe", { ...d, src: { mats: ["Ion Rod"], craft: MC } });
  add("repercussion", "Repercussion", "mutator", "detritus-foundry", "Reward from the Crop Sample event in the Detritus Foundry", { ...d, sub: "Ranged", verify: true });
  add("hyper-charger", "Hyper Charger", "mutator", "logistics-bridge", "Dropped by the Void Amalgamate Aberration", { ...d, sub: "Melee" });
  add("phetyr-set", "Phetyr Set", "armor", "logistics-bridge", "Hanging in a metal carrier at the end of the Logistics Bridge", { ...d, img: "Phetyr_Chestplate.png", verify: true });
  add("charged-wounds", "Charged Wounds", "mutator", "withered-necropolis", "Dropped by The Prototype after you repair it with the Memory Core", { ...d, sub: "Ranged", src: { choice: "c-prototype:core" }, verify: true });
  const pc = X.choices.find((c) => c.id === "c-prototype");
  if (pc) pc.options.find((o) => o.id === "core").gives.push("charged-wounds");
  add("dying-breath", "Dying Breath", "mod", "talratha-refuge", "Comes with the Gas Giant", { src: { comesWith: "gas-giant" } });
  add("fission-strike", "Fission Strike", "mod", "stasis-pod-chamber", "Comes with the Atom Splitter", { src: { comesWith: "atom-splitter" } });
})();

// ---- Fixes 2026-12-08: picture file names and item types checked against wiki.gg ----
(() => {
  const X = module.exports;
  const IMG = {"nanoplated-set": "Nanoplated_Transmitter.png", "phetyr-set": "Phetyr_Sensor.png", "navigator-helm": "Navigator's_Helm.png", "ring-of-bones": "Ring_Of_Bones.png", "ring-of-ordnance": "Ring_Of_Ordnance.png", "ring-of-phantom-pain": "Ring_Of_Phantom_Pain.png", "a-taerii-booster": "A'Taerii_Booster.png"};
  const RINGS = new Set(["power-complex"]);
  for (const it of X.items) {
    if (IMG[it.id]) it.img = IMG[it.id];
    if (RINGS.has(it.id)) it.type = "ring";
  }
})();

// ---- Added 2026-12-08: archetype traits ----
(() => {
  const X = module.exports;
  const arch = (id) => X.items.find((i) => i.id === id);
  X.items.push({ id: "fortify", name: "Fortify", type: "trait", dlc: "base", sources: [{ loc: arch("engineer").sources[0].loc, how: "Engineer archetype trait: active while you play Engineer, usable with any build once Engineer reaches level 10", needs: ["engineer"] }] });
})();

// ---- Added 2026-12-08: dungeons and events without items (so you can log them in a run) ----
(() => {
  const B = ["alepsis", "talratha"];
  const ev = (id, name, blurb, extra = {}) => ({ id, name, kind: "event", storylines: B, blurb, ...extra });
  module.exports.locations.push(
    { id: "phantom-wasteland", name: "Phantom Wasteland", kind: "field", storylines: B, blurb: "N'Erud overworld field." },
    ev("fetid-corpse-event", "Fetid Corpse Event", "N'Erud event."),
    ev("green-capsule-room", "Green Capsule Room", "N'Erud event."),
    ev("industrial-chest", "Industrial Chest", "N'Erud event."),
    ev("capsule-a", "Item Inside Capsule A", "N'Erud event."),
    ev("capsule-b", "Item Inside Capsule B", "N'Erud event."),
    ev("loose-fuse", "Loose Fuse", "N'Erud event."),
    ev("navigation-room", "Navigation Room", "Wear the Navigator's Helm at the face scanner.", { within: "titans-reach" }),
    ev("navigator-zombie", "Navigator Zombie", "N'Erud event.", { within: "extraction-hub" }),
    ev("pounding-piston", "Pounding Piston", "N'Erud event."),
    ev("stellar-cell-puzzle", "Stellar-Powered Cell Puzzle", "N'Erud puzzle event."),
    ev("zombie-cave", "Zombie Cave", "N'Erud event."),
    ev("zombie-horde", "Zombie Horde", "N'Erud event."),
    { id: "gas-chamber-event", name: "Noxious Gas Chamber Event", kind: "event", dlc: "tdh", within: "stagnant-manufactory", storylines: ["tdh"], blurb: "Challenge at the end of the Stagnant Manufactory." },
    { id: "upward-colosseum", name: "Upward Colosseum Event", kind: "event", dlc: "tdh", within: "athenaeum-wek", storylines: ["tdh"], blurb: "Needs the House Wek Command Orb." },
    { id: "central-tower", name: "Central Tower", kind: "special", dlc: "tdh", storylines: ["tdh"], blurb: "Dark Horizon story location." },
  );
})();

// ---- Added 2026-12-08: "what you'll see" so you can recognise events (paraphrased from Fextralife) ----
(() => {
  const LOOK = {
    "broken-cable": "A locked door with glass panels showing a snapped cable. A secret tunnel behind breakable crates nearby leads around; shoot the explosive canister you can see through a gap in the wall.",
    "stargazers-tomb": "In a tower: a room full of sculptures with stairs going down on both sides, and a lower walkway that isn't connected to the main path.",
    "gravity-drive": "Tower room patrolled by robots with a pit lit by red lights. Drop in and a Sentinel rises from below. The middle hole is deadly; use the hole on the side.",
    "robot-hangar": "A big storage hall full of switched-off Robot Grunts, with a long hallway above lined with locked doors.",
    "crashed-train": "A large gate to a crashed train, guarded by Robot Shieldbearers, opening into a big cave with one more train car.",
    "supply-ship": "Always comes with The Dark Conduit: find five supply pods on that same overworld map, some up on ledges.",
    "flooded-room": "A control panel next to a room with a big pump in the middle. Use it and the room floods: climb fast or you drown.",
    "hidden-elevator": "A long elevator shaft in a tower that doesn't rotate, with unreachable ledges top and bottom. Halfway up there's a hole in the side to jump through.",
    "stasis-pod-chamber": "A large room with towers of stasis pods and a body on the catwalk. A giant mechanical hand moves tower sections you can ride.",
    "aerary-glyph-door": "A locked door your character just knocks on. The Aerary Glyph is further in the same dungeon; robots and The Progeny wait inside.",
    "quarantine-event": "Opening the big facility door right after the World Stone starts a 6-minute timer: kill everything inside.",
    "fetid-corpse-event": "Three zombie capsules, each with a console. Let the zombies out and kill them, then step into a capsule: the Fetid Corpse mini-boss.",
    "green-capsule-room": "A door with a console leading underground. Every door you open shuts the one behind you.",
    "industrial-chest": "An industrial pit with platforms to drop down. A platform to the right of a central bridge leads to a big hidden chest.",
    "capsule-a": "A single closed capsule with a console. A zombie jumps out; the Tightly Wound Coil is inside.",
    "capsule-b": "A single closed capsule with a console. A zombie jumps out; the Stasis Pod Glyph is inside.",
    "loose-fuse": "A column with two fuses, one sticking out, next to a powerless red door. Push the fuse back in.",
    "navigator-zombie": "A rare zombie that is still wearing the Navigator's helmet.",
    "pounding-piston": "Loud pounding pistons and an alarm in an industrial area, and a big door that only opens from the inside. There's space below the pistons.",
    "stellar-cell-puzzle": "Several doors with cell slots next to them. Moving the Stellar-Powered Cells between slots opens and closes doors.",
    "zombie-cave": "An underground vault in the open areas: a door with a console and an elevator down to a nest of zombies.",
    "zombie-horde": "A horde of zombies you have to clear.",
    "phantom-wasteland": "A bone-grey desert full of drones: the first overworld after Seeker's Rest.",
  };
  for (const l of module.exports.locations) if (LOOK[l.id]) l.look = LOOK[l.id];
})();

// ---- Fix 2026-12-08: DLC dungeons and events also roll in the base storylines (once you own the DLC) ----
for (const l of module.exports.locations)
  if (["stagnant-manufactory", "detritus-foundry", "logistics-bridge", "athenaeum-wek", "mucid-terrarium", "stealth-event", "reaper-fight", "kelroth-fight", "gas-chamber-event", "upward-colosseum"].includes(l.id))
    for (const s of ["alepsis", "talratha"]) if (!l.storylines.includes(s)) l.storylines.push(s);

// Added 2026-12-08: items that aren't guaranteed in a run (checked on Fextralife)
(() => {
  const W = module.exports;
  const mark = (ids, key, text) => { for (const it of W.items) if (ids.includes(it.id)) for (const s of it.sources) { s.chanceKey = key; s.chance = text; } };
  mark(["quantum-memory", "gossamer-heart", "repercussion", "chef-medal", "cessation-bulbel"], "crop-lab",
    "Needs the Crop Sample. The Crop Lab is a random event: the Crop Sample only has a chance to be in the Detritus Foundry. It can also turn up in the Athenaeum Wek, Astropath's Respite, Terminus Station or Spectrum Nexus.");
  const crop = W.choices.find((c) => c.id === "c-crop");
  if (crop) { crop.chanceKey = "crop-lab"; crop.blurb = "If the Crop Lab rolled, you find one Crop Sample. Three things want it."; }
  mark(["plasma-cutter", "hardcore-metal-band"], "navigation-room", "The Navigation Room is a random event in Titan's Reach. It isn't there every run.");
  mark(["latent-heart"], "latent-heart", "Only when exactly two devices are missing in the purple-lit room. Otherwise it's not there this run.");
  mark(["stone-of-continuance"], "stone-of-continuance", "Fextralife lists it as a random drop, so it may not show up every run.");
})();

// ---------------------------------------------------------------------------
// Wiki audit 2026-12-08: checked against remnant2.wiki.gg and remnant2.wiki.fextralife.com.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.story0("alepsis", { aka: ["The Core Tower"] });
  h.story0("talratha", { aka: ["Tal'Ratha"] });

  // the Phantom Wasteland is the first overworld of this storyline (Seeker's Rest -> Phantom Wasteland -> boss -> Timeless Horizon)
  h.set("phantom-wasteland", { kind: "zone", storylines: ["alepsis"] });
  h.story0("alepsis", { zones: ["seekers-rest", "phantom-wasteland", "ascension-spire", "timeless-horizon", "sentinels-keep", "alepsis-taura"] });
  // Titan's Reach and Extraction Hub are overworld injectables (wiki.gg), so they show up only some runs
  h.set("titans-reach", { kind: "event", blurb: "Wasteland injectable with the Navigation Room." });
  h.set("extraction-hub", { kind: "event", blurb: "Wasteland injectable with the Pounding Piston and the Navigator Zombie." });
  for (const id of ["plasma-cutter", "hardcore-metal-band"]) for (const s of W.items.find((i) => i.id === id).sources) { delete s.chance; delete s.chanceKey; }
  h.move("hardcore-metal-band", "titans-reach", { how: "Navigation Room in Titan's Reach" });

  // boss vs side dungeons (wiki.gg)
  h.set("detritus-foundry", { kind: "boss" });
  h.set("mucid-terrarium", { kind: "boss" });
  // dungeons that also roll in the Dark Horizon overworlds (Agronomy Sector / Withered Necropolis)
  h.story(["astropaths-respite", "spectrum-nexus", "the-hatchery", "putrid-domain", "tower-of-unseen", "vault-of-formless", "void-vessel-facility"], "tdh");
  // Underworld and Towers injectables follow their dungeons
  h.story(["broken-cable", "crashed-train", "robot-hangar", "flooded-room", "aerary-glyph-door", "stasis-pod-chamber", "hidden-elevator", "gravity-drive", "stargazers-tomb", "quarantine-event"], "tdh");

  // names (wiki.gg injectable names as "also called")
  h.aka("crashed-train", "Black Hole");
  h.aka("hidden-elevator", "Elevator Shaft");
  h.aka("gravity-drive", "Remains Below");
  h.aka("flooded-room", "Sewage Facility", "The Flooded Room Event");
  h.aka("broken-cable", "Shockwire");
  h.aka("aerary-glyph-door", "Store Room");
  h.aka("stasis-pod-chamber", "The Claw");
  h.aka("stealth-event", "Security Drone Maze");
  h.aka("robot-hangar", "Robot Hanger");
  h.aka("vault-of-formless", "House Lythla Glyphdoor");
  h.aka("terminus-station", "The Train Event");
  h.aka("dormant-facility", "Quarantine Event");
  h.aka("alepsis-taura", "Alepsis-Taura (location)");

  // Crop Lab: the Crop Sample event is a Towers of N'Erud injectable (Detritus Foundry, Athenaeum Wek, Astropath's Respite, Terminus Station, Spectrum Nexus)
  h.add({ id: "crop-lab", name: "Crop Lab", aka: ["Crop Sample event", "Crop Sample"], kind: "event", dlc: "tdh", storylines: ["alepsis", "talratha", "tdh"],
    blurb: "Towers injectable: a circular arboretum with the Crop Sample, and red and blue statues below.",
    look: "A round arboretum room with a strange screeching plant (the Crop Sample); an elevator down to red and blue statues." });
  for (const id of ["quantum-memory", "gossamer-heart", "repercussion"]) h.move(id, "detritus-foundry", { loc: "crop-lab" });
  for (const id of ["quantum-memory", "gossamer-heart", "repercussion", "chef-medal", "cessation-bulbel"]) for (const s of W.items.find((i) => i.id === id).sources) { delete s.chance; delete s.chanceKey; }
  for (const id of ["chef-medal", "cessation-bulbel"]) for (const s of W.items.find((i) => i.id === id).sources) s.alsoLocs = [...new Set([...(s.alsoLocs || []), "crop-lab"])];
  const crop = W.choices.find((c) => c.id === "c-crop"); if (crop) { crop.locs = ["crop-lab"]; delete crop.chanceKey; crop.blurb = "You find one Crop Sample. Three things want it."; }

  // Power Hub: the room with the broken cable you shock open is an Underworld injectable (wiki.gg); Fextralife lists the same two items
  h.add({ id: "power-hub", name: "Power Hub", aka: ["Broken circuit door", "Exposed cable"], kind: "event", dlc: "tdh", storylines: ["alepsis", "talratha", "tdh"],
    blurb: "Underworld injectable: a sealed door with a broken cable next to it. Shock the cable to open the rooms.",
    look: "A sealed door with a sparking broken cable to its right; behind it, rooms with plants and corals on display." });
  h.move("combat-shield-generator", "logistics-bridge", { loc: "power-hub", how: "Second room: shock the broken cable (Enigma, Overflow, Krell Axe...) to open the door" });
  h.move("short-circuit", "mucid-terrarium", { loc: "power-hub", how: "Last room: keep powering the cables until the final door opens" });
  h.set("mucid-terrarium", { blurb: "Boss dungeon in the Stasis Chambers.", look: undefined });

  // aberration drops that belong to an injectable
  h.addSrc("disengage", { loc: "aerary-glyph-door", how: "Dropped by the Aberration The Progeny inside the Store Room (open it with the Aerary Glyph)" });
  h.addSrc("timewave", { loc: "gravity-drive", how: "Remains Below: dropped by the Restless Spirit, or use the machine past the Constant Variable Ring" });

  // world stones named on the wikis
  h.stones("phantom-wasteland", "Threshold of the Unknown", "Core Tower");
  h.stones("ascension-spire", "Ascension Spire");
  h.stones("timeless-horizon", "Timeless Horizon");
  h.stones("titans-reach", "Titan's Reach");
  h.stones("agronomy-sector", "Repair Lab");
  h.stones("withered-necropolis", "Waylaid Conservatory", "Dilapidated Auditorium");
})();

// Wiki audit, part 2: item spots checked against each wiki.gg location page
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.set("quarantine-event", { kind: "special", within: "dormant-facility" });
  // the Noxious Gas Chamber (with the Exhaust Valve) is in the Stagnant Manufactory
  h.move("exhaust-valve", "dormant-facility", { loc: "stagnant-manufactory", how: "Hidden vent: small floor gap where you fight the Amalgam in the Noxious Gas Chamber; come back after finishing the dungeon" });
  h.addSrc("transpose", { loc: "robot-hangar", how: "Dropped by W.D. 109 in the Robot Hangar" });
  h.addSrc("refunder", { loc: "tower-of-unseen", how: "Dropped by the Aberration E.D. Alpha in the Tower of the Unseen" });
})();

// Wiki audit: spots confirmed on remnant2.wiki.gg location pages, so these no longer need the "verify" flag
(() => {
  const W = module.exports;
  const items = ["hardcore-metal-band","plasma-cutter","hyperconductor","footwork","atom-smasher","void-heart","exhaust-valve","superheated","perception","harvester-scythe","repair-tool","breach-accelerator","latent-heart","detonator","dark-matter-gauntlets","monorail","insight","clear-halo","echo-chamber","insulator","rusted-navigators-pendant","navigator-helm","blasting-cap-ring","detonation-trigger","failsafe","toxic-release-valve","siphoner","leech","core-booster","overflow","pulse-rifle","brazen-amalgam","burden-of-the-excavator","siphon-filter","phetyr-set","hyper-charger","energy-wall","crystal-heart","power-saver","spectral-blade","aphelion","samoflange","stone-of-continuance","shielded-heart","refunder","constant-variable-ring","timewave","blackout-ring","rerouting-cable","nanoplated-set","relay-device","custodians-bastion","genesis","preservation","low-yield-recovery-ring","propulsion-loop","combat-shield-generator","short-circuit","burden-of-the-stargazer","tightly-wound-coil","transference","quantum-memory","gossamer-heart","repercussion","ring-of-deflection","focusing-shard","subterfuge-link","insulation-driver","generating-band","atom-splitter","momentum-driver","excess-coil","transpose","rupture-canon","metal-driver","fitness","ring-of-crisis","disengage"];
  const locs = ["titans-reach","terminus-station","alepsis-taura","stagnant-manufactory","agronomy-sector","the-convergence","athenaeum-wek","phantom-wasteland","forgotten-prison","astropaths-respite","extraction-hub","dormant-facility","ascension-spire","logistics-bridge","timeless-horizon","dark-conduit","sentinels-keep","tower-of-unseen","gravity-drive","broken-cable","withered-necropolis","hidden-elevator","power-hub","stargazers-tomb","void-vessel-facility","crop-lab","crashed-train","flooded-room","stasis-pod-chamber","robot-hangar","vault-of-formless","aerary-glyph-door"];
  for (const it of W.items) if (items.includes(it.id)) delete it.verify;
  for (const l of W.locations) if (locs.includes(l.id)) delete l.verify;
})();
(() => { const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(module.exports);
  h.set("quarantine-event", { kind: "fixed-event" }); })();

// ---------------------------------------------------------------------------
// Puzzle answers, checked on both wikis (2026-12-08). images: "gg:<file>" = remnant2.wiki.gg picture.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.puzzle({ id: "p-stellar", loc: "tower-of-unseen",
    images: ["gg:Tower_of_the_Unseen_01.jpg", "gg:Tower_of_the_Unseen_03.jpg", "gg:Tower_of_the_Unseen_04.jpg", "gg:Tower_of_the_Unseen_05.jpg", "gg:Tower_of_the_Unseen_07.jpg", "gg:Tower_of_the_Unseen_09.jpg", "gg:Tower_of_the_Unseen_10.jpg"] });
  h.puzzle({ id: "p-lythla", loc: "vault-of-formless",
    images: ["gg:Vault_of_the_Formless_05.jpg", "gg:Vault_of_the_Formless_06.jpg", "gg:Vault_of_the_Formless_07.jpg", "gg:Vault_of_the_Formless_08.jpg", "gg:Vault_of_the_Formless_03.jpg"] });
  h.puzzle({ id: "p-navigation", loc: "titans-reach",
    images: ["gg:Titan's_Reach_01.jpg", "gg:Titan's_Reach_02.jpg", "gg:Titan's_Reach_03.jpg", "gg:Titan's_Reach_05.jpg"] });

  h.puzzle({ id: "p-store-room", loc: "aerary-glyph-door", title: "Store Room: the Aerary Glyph door", wiki: "Aerary+Glyph+Door", rewards: ["ring-of-crisis", "disengage"],
    steps: [
      "A locked door with red lights around it. Find the Aerary Glyph first: it lies next to a corpse somewhere in the same dungeon.",
      "Use the glyph on the door. Repair Service Drones attack; one floor up the Aberration The Progeny joins (drops Disengage).",
      "Ring of Crisis is at the very top of the room.",
    ],
    images: ["gg:Aerary Glyph.png", "gg:Store Room Aerary Glyph door.jpg", "gg:Store Room inside.jpg", "gg:Store Room top view.jpg"] });

  h.puzzle({ id: "p-power-hub", loc: "power-hub", title: "Power Hub: the broken cables", rewards: ["combat-shield-generator", "short-circuit"],
    steps: [
      "Doors open when you hit their broken cable with SHOCK damage (Enigma, Overflow, Krell Axe, …).",
      "Cable at the entrance opens the main room. A lurking Amalgam guards a chest and the next cable on the left: that one opens the door on the left of the main room → Combat Shield Generator.",
      "Shock the cable hanging from the ceiling on the right: it opens the last door → Short Circuit on a corpse.",
    ],
    images: ["gg:Power_Hub_02.jpg", "gg:Power_Hub_04.jpg", "gg:Power_Hub_06.jpg", "gg:Power_Hub_08.jpg", "gg:Power_Hub_09.jpg"] });

  h.puzzle({ id: "p-drone-maze", loc: "stealth-event", title: "Security Drone Maze (stealth)", rewards: ["bypass-primer", "burden-of-the-protector"],
    steps: [
      "Use the control panel and take the elevator down.",
      "Reach the safe spot in the middle without the drone on the left seeing you.",
      "Wait until the drone at the very back walks into the hallway on the right, then run past it to the exit and grab both rings. The left and near-right drones must not be there at that moment; if they are, wait for the next round.",
    ],
    tip: "Each drone has its own timing, so every attempt is a little different (see the patrol map).",
    images: ["gg:Security Drone Maze patrol paths.jpg", "gg:Security Drone Maze map.jpg", "gg:Security Drone Maze 03.jpg", "gg:Security Drone Maze 04.jpg", "gg:Security Drone Maze 05.jpg"] });

  h.puzzle({ id: "p-rigol", loc: "logistics-bridge", title: "House Rigol glyph door", rewards: ["hyper-charger", "brazen-amalgam"],
    steps: [
      "Brazen Amalgam: at the drop into the next section, don't jump in. Turn around, drop onto the catwalk down to the right and jump to the next platform.",
      "At the second checkpoint the Aberration Void Amalgamate patrols outside: it drops the Hyper Charger and the House Rigol Glyph.",
      "Use the glyph on the door with the same symbol on the left: it opens the last part of the map.",
    ],
    images: ["gg:Logistics_Bridge_03.jpg", "gg:Logistics_Bridge_04.jpg", "gg:Logistics_Bridge_06.jpg", "gg:Logistics_Bridge_08.jpg"] });

  h.puzzle({ id: "p-dormant", loc: "dormant-facility", title: "Dormant N'Erudian Facility: Biome-Control Glyph", rewards: ["toxic-release-valve"],
    steps: [
      "Take the drop-down to the secret path (see the picture) to the hidden control room: control panel and the Biome-Control Glyph.",
      "Go back to the entrance and use the glyph on the locked door next to the checkpoint → Toxic Release Valve and Memory Core II.",
      "Memory Core II goes into the AI core at the Ascension Spire.",
    ],
    images: ["gg:Dormant_N'Erudian_Facility_01.jpg", "gg:Dormant_N'Erudian_Facility_03.jpg", "gg:Dormant_N'Erudian_Facility_04.jpg", "gg:Dormant_N'Erudian_Facility_05.jpg", "gg:Dormant_N'Erudian_Facility_06.jpg"] });
})();

// Puzzle pictures in the order of the steps, each with what it shows. Checked against remnant2.wiki.gg and Fextralife (Dec 2026).
(() => {
  const X = module.exports;
  const set = (id, steps, pics) => { const p = X.puzzles.find((z) => z.id === id); if (steps) p.steps = steps; p.images = pics.map(([f, c]) => `gg:${f}|${c}`); };
  set("p-stellar", [
    "Take the Stellar-Powered Cell out of the door at the checkpoint and follow the path on the right to the first locked door. Put the cell in there.",
    "In the next hallway, ride the short elevator up: the second cell is there. Take it.",
    "Back down, use it on the other door in the hallway: an elevator up to the Samoflange.",
    "Take that cell out again. Step on the small elevator's plate and step off so it goes up without you: jump into the hole under it.",
    "The secret passage takes you down to the hall with the big statue (E.D. Alpha → Refunder; Stone of Continuance). Put the cell in the slot at the back of the statue: a door opens → Shielded Heart.",
  ], [
    ["Tower_of_the_Unseen_01.jpg", "The cell in the door at the checkpoint"],
    ["Tower_of_the_Unseen_03.jpg", "The first door to open"],
    ["Tower_of_the_Unseen_04.jpg", "The short elevator up"],
    ["Tower_of_the_Unseen_05.jpg", "The second cell, one floor up"],
    ["Tower_of_the_Unseen_07.jpg", "The door and elevator to the Samoflange"],
    ["Tower_of_the_Unseen_08.jpg", "Samoflange"],
    ["Tower_of_the_Unseen_09.jpg", "Take the cell out again"],
    ["Tower_of_the_Unseen_10.jpg", "Send the small elevator up and drop into the hole"],
    ["Tower_of_the_Unseen_11.jpg", "The secret passage down"],
    ["Tower_of_the_Unseen_12.jpg", "The last slot for the cell"],
    ["Tower_of_the_Unseen_14.jpg", "Shielded Heart"],
  ]);
  set("p-lythla", [
    "At the second big rotating tower, stay inside it while it turns: a hidden passage opens at the back.",
    "Take the House Lythla Glyph. Break the vessels next to it: a vent behind them leads to the Metal Driver ring.",
    "Beat the last horde at the end, then use the glyph on the locked door behind the big gate → Rupture Cannon.",
  ], [
    ["Vault_of_the_Formless_05.jpg", "Map with the hidden passage"],
    ["Vault_of_the_Formless_06.jpg", "The passage inside the rotating tower"],
    ["Vault_of_the_Formless_07.jpg", "The glyph, with the vessels to break"],
    ["Vault_of_the_Formless_08.jpg", "The vent behind the vessels (Metal Driver)"],
    ["Vault_of_the_Formless_03.jpg", "The locked door"],
    ["Vault_of_the_Formless_04.jpg", "Rupture Cannon"],
  ]);
  set("p-navigation", [
    "Get the Navigator Helm: Extraction Hub, kill the Navigator Zombie in the underground area.",
    "Find the crashed ship at Titan's Reach and enter through the big hole in its side.",
    "Wear the Navigator Helm and walk under the scanner → the door opens: Plasma Cutter.",
    "Hardcore Metal Band (and an audio log): at the front of the cockpit, by the pilot seat.",
  ], [
    ["Titan's_Reach_01.jpg", "The hole in the ship's side"],
    ["Titan's_Reach_02.jpg", "The door with the scanner"],
    ["Titan's_Reach_03.jpg", "Plasma Cutter"],
    ["Titan's_Reach_04.jpg", "The pilot seat"],
    ["Titan's_Reach_05.jpg", "Hardcore Metal Band"],
  ]);
  set("p-store-room", null, [
    ["Aerary Glyph.png", "The Aerary Glyph (next to a corpse)"],
    ["Store Room Aerary Glyph door.jpg", "The door with the red lights"],
    ["Store Room inside.jpg", "Inside the Store Room"],
    ["The Progeny.jpg", "The Progeny"],
    ["Store Room top view.jpg", "The top of the room, where the Ring of Crisis is"],
  ]);
  set("p-power-hub", [
    "Doors open when you hit their broken cable with SHOCK damage (Enigma, Overflow, Krell Axe, …). Without it: shoot the barrels to get Overloaded yourself and walk up to a cable (not for the last one, it's too high).",
    "Shock the cable at the entrance: the main room opens.",
    "Shock the cable on the right side of the main room: the room at the back opens. An Amalgam guards a chest and the next cable on the left there.",
    "That cable opens the door on the left of the main room → second room with the Combat Shield Generator.",
    "Shock the cable hanging from the ceiling on the right in that room: the last door opens → Short Circuit on a corpse.",
  ], [
    ["Power_Hub_02.jpg", "The cable at the entrance"],
    ["Power_Hub_04.jpg", "The cable on the right of the main room"],
    ["Power_Hub_06.jpg", "The cable in the room at the back"],
    ["Power_Hub_08.jpg", "Combat Shield Generator, and the ceiling cable"],
    ["Power_Hub_09.jpg", "The last room: Short Circuit"],
  ]);
  set("p-drone-maze", [
    "Use the control panel and take the elevator down.",
    "Reach the safe spot in the middle without the drone on the left seeing you.",
    "Wait until the drone at the very back walks into the hallway on the right, then run past it to the exit and grab both rings (Bypass Primer and Burden of the Protector). The left and near-right drones must not be there at that moment; if they are, wait for the next round.",
  ], [
    ["Security Drone Maze 03.jpg", "The control panel"],
    ["Security Drone Maze patrol paths.jpg", "Where each drone walks, and how long it takes"],
    ["Security Drone Maze map.jpg", "The way through"],
    ["Security Drone Maze 04.jpg", "Bypass Primer"],
    ["Security Drone Maze 05.jpg", "Burden of the Protector"],
  ]);
  set("p-rigol", null, [
    ["Logistics_Bridge_03.jpg", "Don't take this drop"],
    ["Logistics_Bridge_04.jpg", "Drop onto the catwalk instead"],
    ["Logistics_Bridge_05.jpg", "Jump across to the next platform"],
    ["Logistics_Bridge_06.jpg", "Brazen Amalgam"],
    ["Void Amalgamate.jpg", "Void Amalgamate"],
    ["Logistics_Bridge_08.jpg", "The House Rigol glyph door"],
  ]);
  set("p-dormant", [
    "In the back is a bridge with a gap in its railing: drop onto the catwalk below, follow the secret corridor and take the elevator up to the control room. The control panel and the Biome-Control Glyph are there.",
    "Go back to the entrance and use the glyph on the locked door next to the checkpoint → Toxic Release Valve and Memory Core II.",
    "Memory Core II goes into the AI core at the Ascension Spire.",
  ], [
    ["Dormant_N'Erudian_Facility_01.jpg", "Map"],
    ["Dormant_N'Erudian_Facility_02.jpg", "Map from the side"],
    ["Dormant_N'Erudian_Facility_03.jpg", "The gap in the railing to drop through"],
    ["Dormant_N'Erudian_Facility_04.jpg", "Control room: panel and glyph"],
    ["Dormant_N'Erudian_Facility_05.jpg", "The locked door at the entrance"],
    ["Dormant_N'Erudian_Facility_06.jpg", "Memory Core II and Toxic Release Valve"],
  ]);
})();
