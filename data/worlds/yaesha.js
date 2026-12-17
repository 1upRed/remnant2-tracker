// Yaesha — Remnant 2 world data
// Base storylines (The Eternal Empress, The Ravager) + The Forgotten Kingdom DLC.
// The BASE block below holds the base-game content; the main export adds the DLC.
// Format: see the header of losomn.js.
// alsoLocs on a source = those places must ALSO be in your run.

const MCCABE = "Ava McCabe, Ward 13";

// ======================= BASE GAME =======================
const B = ["empress", "ravager"]; // base storylines
const ev = (id, name, blurb, extra = {}) => ({ id, name, kind: "event", storylines: B, blurb, ...extra });
const it = (id, name, type, loc, how, extra = {}) => ({ id, name, type, dlc: "base", ...extra, sources: [{ loc, how, ...(extra.src || {}) }] });
const clean = (o) => { delete o.src; return o; };

const BASE = {
  storylines: [
    { id: "empress", name: "The Eternal Empress", dlc: "base", start: "withering-weald", verify: true,
      blurb: "Pan side. Work your way to the Red Throne and Widow's Court, then face the Corruptor at the Great Bole.",
      zones: ["withering-weald", "far-woods", "red-throne", "widows-court", "great-bole"], worldBoss: "The Corruptor", worldEvents: [] },
    { id: "ravager", name: "The Ravager", dlc: "base", start: "forbidden-grove",
      blurb: "Bedel of the Vaunnt's storyline. The Doe and the Ravager decide which reward you get.",
      zones: ["forbidden-grove", "faithless-thicket", "ravagers-lair"], worldBoss: "The Ravager", worldEvents: [] },
  ],
  locations: [
    { id: "withering-weald", name: "Withering Weald", kind: "zone", storylines: ["empress"], blurb: "Forest field. Can hold a Bird's Nest, The Dappled Glade or a Root Nexus." },
    { id: "far-woods", name: "Far Woods", kind: "zone", storylines: ["empress"], blurb: "Forest field. Can hold a Bird's Nest, The Dappled Glade or a Root Nexus." },
    { id: "red-throne", name: "The Red Throne", kind: "zone", storylines: ["empress"], blurb: "The Empress's throne room. Has a secret basement." },
    { id: "widows-court", name: "Widow's Court", kind: "zone", storylines: ["empress"], blurb: "Keys, the Ornate Lockbox and a Rotten Thaen Fruit." },
    { id: "great-bole", name: "The Great Bole", kind: "world-boss", storylines: ["empress"], blurb: "World boss: the Corruptor, who can revive the Guardian." },
    { id: "forbidden-grove", name: "The Forbidden Grove", kind: "zone", storylines: ["ravager"], blurb: "Bedel of the Vaunnt (merchant) and the Doe statue." },
    { id: "faithless-thicket", name: "Faithless Thicket", kind: "zone", storylines: ["ravager"], blurb: "Forest field before the Ravager's lair." },
    { id: "ravagers-lair", name: "Ravager's Lair", kind: "world-boss", storylines: ["ravager"], blurb: "World boss: the Ravager. What happens to the Doe decides the reward." },
    { id: "root-nexus", name: "Root Nexus", kind: "event", storylines: B, blurb: "Field sub-location. Destroy the Nexus." },
    { id: "birds-nest", name: "Bird's Nest", kind: "event", storylines: B, blurb: "Field sub-location with a nest." },
    { id: "the-chimney", name: "The Chimney", kind: "boss", verify: true, storylines: B, blurb: "Crystal elevator with a horde. Rot." },
    { id: "kaeulas-rest", name: "Kaeula's Rest", kind: "boss", storylines: B, blurb: "Boss: Kaeula's Shadow. Temple Key and the Tear of Kaeula." },
    { id: "nameless-nest", name: "The Nameless Nest", kind: "boss", storylines: B, blurb: "Boss: Mother Mind." },
    { id: "twisted-chantry", name: "The Twisted Chantry", kind: "boss", storylines: B, blurb: "Boss: Legion." },
    { id: "the-lament", name: "The Lament", kind: "boss", verify: true, storylines: B, blurb: "Wither, the Consort's Puzzle and a floating pillar trap." },
    { id: "expanding-glade", name: "The Expanding Glade", kind: "boss", verify: true, storylines: B, blurb: "Shrewd." },
    { id: "endairas-end", name: "Endaira's End", kind: "side", storylines: B, blurb: "Pan ruin with old treasure. Pressure plates, an illusion wall, Atrophy and Fester." },
    { id: "imperial-gardens", name: "Imperial Gardens", kind: "side", storylines: B, blurb: "Puzzle garden. Mantagora." },
    { id: "forgotten-field", name: "Forgotten Field", kind: "side", storylines: B, blurb: "Laemir, Weald Stalker & Gnarled Archer, Defiler." },
    { id: "cathedral-of-omens", name: "Cathedral of Omens", kind: "side", storylines: B, blurb: "Puzzle cathedral. Blood moon matters here." },
    { id: "lost-temple", name: "Lost Temple", kind: "side", verify: true, storylines: B, blurb: "Temple dungeon." },
    { id: "bloodmoon-altar", name: "Bloodmoon Altar", kind: "event", storylines: B, blurb: "Crafting altar in the woods. Shoot purple orbs in the sky during a blood moon for Blood Moon Essence." },
    ev("altar-of-the-sun", "Altar of the Sun", "Floating Forest event."),
    ev("tower-puzzle", "Yaesha Tower Puzzle", "Floating Forest event."),
    ev("root-raiders", "Root Raiders", "Floating Forest event."),
    ev("wind-tower", "Wind Tower", "Event with a co-op puzzle."),
    ev("hidden-library", "The Hidden Library", "Ziggurat event."),
    ev("water-harp", "Water Harp (Musician's Terrace)", "The Flautist's harp. Which song you play matters.", { verify: true }),
    ev("the-coffin", "The Coffin", "Undead tomb event."),
    ev("living-stone", "Living Stone", "Undead tomb event."),
    ev("collapsed-tomb", "Collapsed Tomb", "Undead tomb event."),
    ev("arrest", "Arrest", "Secret event with a cell."),
    ev("meidres-sorrow", "Meidre's Sorrow", "Meidre trades for the Tear of Kaeula."),
  ],
  choices: [
    { id: "c-corruptor", locs: ["great-bole"], title: "The Corruptor and the Guardian",
      blurb: "The Corruptor tries to revive the Guardian during the fight.",
      options: [
        { id: "no-revive", label: "Kill it before it revives the Guardian", gives: ["stonebreaker", "faultline"], text: "Hollow Heart → Stonebreaker." },
        { id: "revive", label: "Kill it after the Guardian is revived", gives: ["twisted-arbalest", "guardians-call"], text: "Twisted Lazurite → Twisted Arbalest." },
      ] },
    { id: "c-ravager", locs: ["ravagers-lair", "forbidden-grove"], title: "The Doe and the Ravager", verify: true,
      blurb: "What happens to the Doe decides the Ravager's drop. One outcome per run.",
      options: [
        { id: "kill-doe-first", label: "Kill the Doe before the fight", gives: ["ravagers-mark", "lifeless-heart"], text: "Ravager's Mark amulet (needed for the Fruit of Death)." },
        { id: "heal-doe", label: "Heal the Doe before the fight", gives: ["red-doe-staff", "lifeline"], text: "Doe's Antler → Red Doe Staff." },
        { id: "save-in-fight", label: "Save the Doe during the fight", gives: ["rebellion-spear"], text: "Rebellion Spear via Bedel." },
        { id: "eaten", label: "Let the Ravager eat the Doe", gives: ["merciless", "bloodline"], text: "Crimson Membrane → Merciless." },
        { id: "doe-killed-in-fight", label: "Kill the Doe before he can eat it", gives: ["feral-judgement", "death-sentence"], text: "Ravager's Maw → Feral Judgement." },
      ] },
    { id: "c-lockbox", locs: ["widows-court", "red-throne"], title: "The Ornate Lockbox", verify: true,
      blurb: "Open it with the Ornate Key, or hand it to the Empress unopened.",
      options: [
        { id: "unopened", label: "Give it to the Empress unopened", gives: ["red-doe-sigil"], text: "Red Doe Sigil amulet." },
        { id: "open", label: "Open it (Thaen Seed)", gives: ["burden-of-the-rebel"], text: "Thaen Seed → Burden of the Rebel after the main quest." },
      ] },
  ],
  items: [
    // weapons
    it("stonebreaker", "Stonebreaker", "weapon", "great-bole", "Kill the Corruptor before it revives the Guardian → Hollow Heart", { sub: "Melee", src: { choice: "c-corruptor:no-revive", mats: ["Hollow Heart"], craft: MCCABE } }),
    it("twisted-arbalest", "Twisted Arbalest", "weapon", "great-bole", "Kill the Corruptor after it revived the Guardian → Twisted Lazurite", { sub: "Long Gun", src: { choice: "c-corruptor:revive", mats: ["Twisted Lazurite"], craft: MCCABE } }),
    it("red-doe-staff", "Red Doe Staff", "weapon", "ravagers-lair", "Heal the Doe before the fight → Doe's Antler", { sub: "Melee", src: { choice: "c-ravager:heal-doe", mats: ["Doe's Antler"], craft: MCCABE } }),
    it("rebellion-spear", "Rebellion Spear", "weapon", "forbidden-grove", "Save the Doe during the fight; Bedel rewards you", { sub: "Melee", verify: true, src: { choice: "c-ravager:save-in-fight" } }),
    it("merciless", "Merciless", "weapon", "ravagers-lair", "Let the Ravager eat the Doe → Crimson Membrane", { sub: "Long Gun", src: { choice: "c-ravager:eaten", mats: ["Crimson Membrane"], craft: MCCABE } }),
    it("feral-judgement", "Feral Judgement", "weapon", "ravagers-lair", "Kill the Doe before the Ravager eats it → Ravager's Maw", { sub: "Melee", src: { choice: "c-ravager:doe-killed-in-fight", mats: ["Ravager's Maw"], craft: MCCABE } }),
    it("bolt-driver", "Bolt Driver", "weapon", "water-harp", "Play the secret song on the Water Harp", { sub: "Hand Gun" }),
    it("crossbow", "Crossbow", "weapon", "imperial-gardens", "Solve the garden puzzle", { sub: "Long Gun" }),
    it("edge-of-the-forest", "Edge of the Forest", "weapon", "imperial-gardens", "On a pedestal", { sub: "Melee" }),
    it("fords-scattergun", "Ford's Scattergun", "weapon", "red-throne", "Wear the Seal of the Empress to open the secret basement", { sub: "Long Gun", src: { needs: ["seal-of-the-empress"] } }),
    it("krell-axe", "Krell Axe", "weapon", "endairas-end", "Pressure plate puzzle", { sub: "Melee" }),
    it("royal-broadsword", "Royal Broadsword", "weapon", "arrest", "Found in the cell", { sub: "Melee" }),
    it("sagittarius", "Sagittarius", "weapon", "cathedral-of-omens", "Solve the cathedral puzzle", { sub: "Long Gun" }),
    it("sorrow", "Sorrow", "weapon", "meidres-sorrow", "Trade the Tear of Kaeula to Meidre", { sub: "Hand Gun", src: { needs: ["tear-of-kaeula"], consumes: ["tear-of-kaeula"] } }),
    it("blade-of-gul", "Blade of Gul", "weapon", "bloodmoon-altar", "Craft at the Bloodmoon Altar with Blood Moon Essence", { sub: "Melee", src: { mats: ["Blood Moon Essence"], craft: "Bloodmoon Altar" } }),
    // armor
    it("knotted-set", "Knotted Set", "armor", "bloodmoon-altar", "Craft at the Bloodmoon Altar", { img: "Knotted_Helm.png", src: { mats: ["Blood Moon Essence"], craft: "Bloodmoon Altar" } }),
    it("red-widow-set", "Red Widow Set", "armor", "the-lament", "Found in The Lament", { img: "Red_Widow_Headdress.png" }),
    it("lodestone-crown", "Lodestone Crown", "armor", "the-lament", "Hidden in The Lament"),
    // rings
    it("band-band", "Band Band", "ring", "wind-tower", "Co-op puzzle at the Wind Tower", { coop: true }),
    it("blood-tinged-ring", "Blood Tinged Ring", "ring", "the-lament", "Consort's Puzzle"),
    it("frivolous-band", "Frivolous Band", "ring", "forbidden-grove", "From Bedel of the Vaunnt", { verify: true }),
    it("lithic-signet", "Lithic Signet", "ring", "living-stone", "Living Stone event"),
    it("lodestone-ring", "Lodestone Ring", "ring", "forbidden-grove", "Talk to Bedel while wearing the Lodestone Crown", { src: { needs: ["lodestone-crown"] } }),
    it("restriction-cord", "Restriction Cord", "ring", "forbidden-grove", "Buy from Bedel"),
    it("ring-of-diversion", "Ring of Diversion", "ring", "the-lament", "Floating pillar trap, using Kolket's Razor", { src: { mats: ["Kolket's Razor"] } }),
    it("ring-of-omens", "Ring of Omens", "ring", "cathedral-of-omens", "During a blood moon"),
    it("rotward", "Rotward", "ring", "forbidden-grove", "Buy from Bedel"),
    it("tempest-conduit", "Tempest Conduit", "ring", "endairas-end", "Found in Endaira's End"),
    it("tomb-dwellers-ring", "Tomb Dweller's Ring", "ring", "collapsed-tomb", "Collapsed Tomb event"),
    it("zohees-ring", "Zohee's Ring", "ring", "great-bole", "Kill the Corruptor after completing the Arrest event", { verify: true }),
    // amulets
    it("archers-crest", "Archer's Crest", "amulet", "endairas-end", "Injectable event in Endaira's End"),
    it("berserkers-crest", "Berserker's Crest", "amulet", "the-coffin", "The Coffin event"),
    it("blood-jewel", "Blood Jewel", "amulet", "lost-temple", "Found in the Lost Temple"),
    it("burden-of-the-follower", "Burden of the Follower", "amulet", "hidden-library", "The Hidden Library event"),
    it("burden-of-the-rebel", "Burden of the Rebel", "amulet", "red-throne", "Finish the main quest and give the Empress the Thaen Seed", { src: { choice: "c-lockbox:open", mats: ["Thaen Seed"] } }),
    it("captains-insignia", "Captain's Insignia", "amulet", "endairas-end", "Co-op only"),
    it("deaths-embrace", "Death's Embrace", "amulet", "forbidden-grove", "Buy from Bedel"),
    it("full-moon-circlet", "Full Moon Circlet", "amulet", "imperial-gardens", "During a blood moon"),
    it("hallowed-egg", "Hallowed Egg", "amulet", "root-nexus", "Destroy the Root Nexus"),
    it("hardened-coil", "Hardened Coil", "amulet", "root-raiders", "Root Raiders event"),
    it("kuri-kuri-charm", "Kuri Kuri Charm", "amulet", "birds-nest", "Found at the Bird's Nest"),
    it("laemir-censer", "Laemir Censer", "amulet", "forgotten-field", "From Laemir"),
    it("matriarchs-insignia", "Matriarch's Insignia", "amulet", "widows-court", "Found in Widow's Court"),
    it("necklace-of-flowing-life", "Necklace of Flowing Life", "amulet", "collapsed-tomb", "Collapsed Tomb event"),
    it("necklace-of-supremacy", "Necklace of Supremacy", "amulet", "forgotten-field", "Destroy a Root Nexus first", { verify: true }),
    it("ravagers-mark", "Ravager's Mark", "amulet", "ravagers-lair", "Kill the Doe before the fight", { src: { choice: "c-ravager:kill-doe-first" } }),
    it("red-doe-sigil", "Red Doe Sigil", "amulet", "red-throne", "Give the Empress the Ornate Lockbox unopened", { src: { choice: "c-lockbox:unopened" } }),
    it("seal-of-the-empress", "Seal of the Empress", "amulet", "red-throne", "Kneel before the Empress after the main quest"),
    it("slayers-crest", "Slayer's Crest", "amulet", "tower-puzzle", "Yaesha Tower Puzzle"),
    it("soul-anchor", "Soul Anchor", "amulet", "bloodmoon-altar", "Craft at the Bloodmoon Altar", { src: { mats: ["Blood Moon Essence"], craft: "Bloodmoon Altar" } }),
    it("soul-guard", "Soul Guard", "amulet", "bloodmoon-altar", "Craft at the Bloodmoon Altar", { src: { mats: ["Blood Moon Essence"], craft: "Bloodmoon Altar" } }),
    it("talisman-of-the-sun", "Talisman of the Sun", "amulet", "altar-of-the-sun", "Altar of the Sun event"),
    it("tear-of-kaeula", "Tear of Kaeula", "amulet", "kaeulas-rest", "Found in Kaeula's Rest"),
    it("wind-hollow-circlet", "Wind Hollow Circlet", "amulet", "wind-tower", "Wind Tower event"),
    // relics
    it("blooming-heart", "Blooming Heart", "relic", "tower-puzzle", "Yaesha Tower Puzzle"),
    it("lifeless-heart", "Lifeless Heart", "relic", "forbidden-grove", "Wear Ravager's Mark at the Doe statue → Fruit of Death, then eat it", { src: { needs: ["ravagers-mark"], choice: "c-ravager:kill-doe-first", mats: ["Fruit of Death"] } }),
    it("pulsing-heart", "Pulsing Heart", "relic", "endairas-end", "Illusion wall after the puzzle"),
    // mutators
    it("bandit", "Bandit", "mutator", "forgotten-field", "Weald Stalker & Gnarled Archer"),
    it("bulletweaver", "Bulletweaver", "mutator", "endairas-end", "Dropped by Atrophy"),
    it("extender", "Extender", "mutator", "the-chimney", "Dropped by Rot"),
    it("ghost-shell", "Ghost Shell", "mutator", "widows-court", "Inspect the Rotten Thaen Fruit"),
    it("momentum", "Momentum", "mutator", "imperial-gardens", "Dropped by Mantagora"),
    it("overdrive", "Overdrive", "mutator", "the-lament", "Dropped by Wither"),
    it("reinvigorate", "Reinvigorate", "mutator", "forgotten-field", "Dropped by Defiler"),
    it("vampire-blade", "Vampire Blade", "mutator", "endairas-end", "Dropped by Fester"),
    // mods
    it("faultline", "Faultline", "mod", "great-bole", "Comes with Stonebreaker", { src: { comesWith: "stonebreaker", choice: "c-corruptor:no-revive" } }),
    it("guardians-call", "Guardian's Call", "mod", "great-bole", "Comes with Twisted Arbalest", { src: { comesWith: "twisted-arbalest", choice: "c-corruptor:revive" } }),
    it("lifeline", "Lifeline", "mod", "ravagers-lair", "Comes with the Red Doe Staff", { src: { comesWith: "red-doe-staff", choice: "c-ravager:heal-doe" } }),
    it("bloodline", "Bloodline", "mod", "ravagers-lair", "Comes with Merciless", { src: { comesWith: "merciless", choice: "c-ravager:eaten" } }),
    it("death-sentence", "Death Sentence", "mod", "ravagers-lair", "Comes with Feral Judgement", { src: { comesWith: "feral-judgement", choice: "c-ravager:doe-killed-in-fight" } }),
    it("eulogy", "Eulogy", "mod", "meidres-sorrow", "Comes with Sorrow", { src: { comesWith: "sorrow" } }),
    it("song-of-eafir", "Song of Eafir", "mod", "water-harp", "Talk to the Flautist after the secret song → Scroll of Binding", { src: { needs: ["bolt-driver"], mats: ["Scroll of Binding"], craft: MCCABE } }),
    it("downward-spiral", "Downward Spiral", "amulet", "the-chimney", "The purple item halfway down the Chimney, reachable after the crystal elevator event", { verify: true }),
    it("astral-burst", "Astral Burst", "mod", "cathedral-of-omens", "Faith Seed", { src: { mats: ["Faith Seed"], craft: MCCABE } }),
    it("fargazer", "Fargazer", "mod", "twisted-chantry", "Legion → Agnosia Driftwood", { src: { mats: ["Agnosia Driftwood"], craft: MCCABE } }),
    it("rotted-arrow", "Rotted Arrow", "mod", "expanding-glade", "Shrewd → Soul Sliver", { src: { mats: ["Soul Sliver"], craft: MCCABE } }),
    it("rootlash", "Rootlash", "mod", "kaeulas-rest", "Kaeula's Shadow → Twilight Dactylus", { src: { mats: ["Twilight Dactylus"], craft: MCCABE } }),
    it("soulbinder", "Soulbinder", "mod", "the-chimney", "Heart Seed", { src: { mats: ["Heart Seed"], craft: MCCABE } }),
    it("tremor", "Tremor", "mod", "nameless-nest", "Mother Mind → Cordyceps Gland", { src: { mats: ["Cordyceps Gland", "5 Lumenite Crystal", "650 Scrap"], craft: MCCABE } }),
    // traits
    it("rugged", "Rugged", "trait", "forgotten-field", "From Laemir"),
    it("bloodstream", "Bloodstream", "trait", "meidres-sorrow", "Meidre's Sorrow", { verify: true }),
    it("barkskin", "Barkskin", "trait", "meidres-sorrow", "Meidre's Sorrow", { verify: true }),
    it("blood-bond", "Blood Bond", "trait", "root-nexus", "Destroy the Root Nexus"),
    // archetype
    it("summoner", "Summoner", "archetype", "bloodmoon-altar", "Craft the Faded Grimoire at a Bloodmoon Altar", { src: { mats: ["15 Blood Moon Essence", "5 Lumenite Crystal", "1500 Scrap"], craft: "Bloodmoon Altar → Wallace (engram)",
      steps: ["Find a Bloodmoon Altar in a Yaesha forest area.", "During a blood moon, shoot the purple orbs (Root Wisps) in the sky for Blood Moon Essence.", "Craft the Faded Grimoire at the altar.", "Hand it to Wallace in Ward 13."] } }),
    // random drops (types for a few may be off, the wiki lists them together)
    ...["Brawler's Pride", "Celerity Stone", "Guardian's Ring", "Heart of the Wolf", "Ring of the Forest Spirit", "Sagestone", "Scavenger's Bauble", "Soul Link", "Spirit Stone", "Stalker's Brand", "Stone of Balance", "Vengeance Idol", "Vestige of Power", "Wax Sealed Ring"].map((name) =>
      it(name.toLowerCase().replace(/'/g, "").replace(/ /g, "-"), name, /Idol|Brand|Bauble|Heart of/.test(name) ? "amulet" : "ring", "yaesha-random", "Random world drop in Yaesha", { verify: /Idol|Brand|Bauble|Heart of|Stone|Sagestone|Soul Link|Vestige/.test(name) })),
  ].map(clean),
};

// ======================= EXPORT (base + DLC) =======================

module.exports = {
  world: {
    id: "yaesha",
    name: "Yaesha",
    blurb: "Jungle realm of the Pan. The Eternal Empress, The Ravager and The Forgotten Kingdom DLC.",
  },

  storylines: [
    ...BASE.storylines,
    {
      id: "tfk",
      name: "The Forgotten Kingdom",
      dlc: "tfk",
      start: "ancient-canopy",
      blurb: "Lydusa, the stone goddess, has been split in two. Follow the lost tribe's history to the Bloodless Throne.",
      zones: ["ancient-canopy", "luminous-vale", "deserted-atelier", "earthen-coliseum", "goddess-rest", "bloodless-throne"],
      worldBoss: "Lydusa",
      worldEvents: [],
    },
  ],

  locations: [
    ...BASE.locations,
    { id: "ancient-canopy", name: "The Ancient Canopy", kind: "zone", storylines: ["tfk"], blurb: "First area. Walt, the Kuri Kuri nest, the rotating statue and a sand-filled arrow-trap room below it." },
    { id: "luminous-vale", name: "Luminous Vale", kind: "zone", storylines: ["tfk"], blurb: "Big open area with the Old Man, a hidden temple and the Stonewing Lurker." },
    { id: "deserted-atelier", name: "Deserted Atelier", kind: "zone", verify: true, storylines: ["tfk"], blurb: "Workshop area. Boss: Cinderclad Monolith." },
    { id: "earthen-coliseum", name: "Earthen Coliseum", kind: "zone", verify: true, storylines: ["tfk"], blurb: "Arena with the Moon Tile puzzle. Boss: The Stonewarden." },
    { id: "goddess-rest", name: "Goddess's Rest", kind: "zone", storylines: ["tfk"], blurb: "The king's castle. Boss: The Bloodless Heir. Lydusa's chalice is here too." },
    { id: "bloodless-throne", name: "The Bloodless Throne", kind: "world-boss", storylines: ["tfk"], blurb: "Final arena. World boss: Lydusa." },
    { id: "infested-abyss", name: "Infested Abyss", kind: "side", storylines: ["tfk"], blurb: "Root dungeon behind a waterfall. The Emissary (Root statue) waits near the last checkpoint." },
    { id: "proving-grounds", name: "Proving Grounds", kind: "side", storylines: ["tfk"], blurb: "Five trial rooms with traps and few enemies." },
    { id: "doe-sanctuary", name: "Doe Sanctuary", kind: "event", storylines: ["tfk"], blurb: "Event with the Protector of the Grove." },
    { id: "treasure-room", name: "The Treasure Room", kind: "event", storylines: ["tfk"], verify: true, blurb: "Event location." },
    { id: "yaesha-random", name: "Random world drop", kind: "random", storylines: ["empress", "ravager", "tfk"], blurb: "Random sparkly pickups anywhere in Yaesha." },
    { id: "yaesha-ward13", name: "Ward 13", kind: "ward13", storylines: ["empress", "ravager", "tfk"], blurb: "Hub. McCabe, Wallace, Dwell, Brabus, Mudtooth." },
    { id: "labyrinth", name: "The Labyrinth", kind: "ward13", storylines: ["tfk"], blurb: "Reachable from any run. The Keeper lives here." },
  ],

  choices: [
    ...BASE.choices,
    {
      id: "c-lydusa", locs: ["bloodless-throne", "goddess-rest"], alsoLocs: ["bloodless-throne"], title: "Which Lydusa ending",
      blurb: "You only get one of her boss items per run.",
      options: [
        { id: "throne", label: "Offer the Fractured Chalice at the Bloodless Throne", gives: ["monolith", "sandstorm"], text: "Normal fight → Eye of Lydusa → Monolith (long gun)." },
        { id: "goddess", label: "Place the Cherished Fracture in the chalice at Goddess's Rest", gives: ["mirage", "cyclone"], text: "Alternate fight → Blossoming Core → Mirage (melee)." },
      ],
    },
    {
      id: "c-emissary", locs: ["infested-abyss"], title: "Submit to the Root or fight",
      blurb: "The Emissary (a Root statue) talks to you first.",
      options: [
        { id: "submit", label: "Submit and serve", gives: ["profane-soul-stone", "soul-stone", "profane-heart"], text: "Profane Soul Stone amulet. The Emissary lives." },
        { id: "fight", label: "Refuse and fight", gives: ["near-sighted"], text: "Near-Sighted mutator." },
      ],
    },
    {
      id: "c-soulstone", locs: ["infested-abyss", "labyrinth"], title: "What to do with the Profane Soul Stone", verify: true,
      after: "profane-soul-stone", // only a choice once you have it
      blurb: "Both conversions transform the amulet.",
      options: [
        { id: "keep", label: "Keep it", gives: ["profane-soul-stone"], text: "Stays a Profane Soul Stone." },
        { id: "cleanse", label: "Let the Keeper cleanse it (Labyrinth)", gives: ["soul-stone"], text: "Becomes the Soul Stone amulet." },
        { id: "root", label: "Refuse the Keeper and bring it back to the Root", gives: ["profane-heart"], text: "Becomes the Profane Heart relic." },
      ],
    },
    {
      id: "c-kuri", locs: ["ancient-canopy"], title: "The Kuri Kuri Egg",
      blurb: "The egg in the nest at the start. Picking it up stops it from hatching.",
      options: [
        { id: "take", label: "Take the egg", gives: [], text: "Duane in Ward 13 cooks it into a consumable." },
        { id: "leave", label: "Leave it to hatch", gives: ["thorn", "deadwood"], text: "Come back after the bird-like cry → Regurgitated Spiny Sac → Thorn." },
      ],
    },
  ],

  puzzles: [
    { id: "p-water-harp", loc: "water-harp", title: "Water Harp (music box)", rewards: ["bolt-driver", "song-of-eafir"], wiki: "Water+Harp",
      steps: ["Go upstairs and pull the lever to start the waterwheel.",
        "Bridge song: copy the notes from the book next to the harp (opens the way to the Ravager).",
        "Secret song, peg per row: 1, 4, –, 2, 5, –, 3, – (row 3, 6 and 8 empty). Pull the lever → Bolt Driver rises from a pedestal.",
        "Talk to the Flautist afterwards → Scroll of Binding (Song of Eafir at McCabe)."],
      tip: "You get both rewards in one run. The secret song is the tune the Flautist plays after the bridge is up." },
    { id: "p-imperial", loc: "imperial-gardens", title: "Imperial Gardens dial", rewards: ["crossbow", "full-moon-circlet"], varies: true, wiki: "Imperial+Gardens",
      steps: ["Read the book near the entrance.",
        "Find four small stone tablets with blue symbols spread around the gardens (some areas hold two).",
        "On the ramparts of the castle in the middle, set each of the four rings of the dial to its symbol.",
        "A secret tunnel opens; take the ladder down → Crossbow.",
        "During a blood moon a trap door with a golden full moon crest opens → Full Moon Circlet."],
      tip: "Most players report the same symbols every time, but check the tablets in your run." },
    { id: "p-omens", loc: "cathedral-of-omens", title: "Cathedral of Omens (three lever puzzles)", rewards: ["sagittarius", "astral-burst", "ring-of-omens"], wiki: "Cathedral+of+Omens",
      steps: ["Read the book in the side room: three chapters = the Calamity, the Blood Moon and the Hope.",
        "Three levers rotate the symbols and the triangle; copy each diagram from the book.",
        "The Calamity → door opens, Faith Seed inside (Astral Burst mod).",
        "The Blood Moon → opens its door (Ring of Omens is only there during a blood moon).",
        "The Hope: symbols left to right Ravager, Life, Sun, Doe, with the triangle (two upper circles attached) pointing bottom-left → Sagittarius rises from the middle."] },
    { id: "p-lament", loc: "the-lament", title: "The Lament: dial, Kolket's Razor and the jump puzzle", rewards: ["blood-tinged-ring", "overdrive", "ring-of-diversion", "lodestone-crown", "red-widow-set"], varies: true, wiki: "The+Lament",
      steps: ["Crouch through the arrow-trap corridors.",
        "Read the book in the lower burial chamber: its coloured symbol matches some of the shrouds. Set the dial to those symbols (different every run).",
        "Behind the dial door: Blood Tinged Ring, and a coffin that spawns Wither → Overdrive + Kolket's Razor.",
        "Inspect Kolket's Razor in your inventory, turn it to the ball end and interact → Kolket's Key.",
        "Floating rock jump puzzle: there's an invisible straight path through the gaps. The door at the end (Kolket's Key) → Ring of Diversion.",
        "The key also opens the coffin with the Red Widow set; the secret path leads to King Kolket's boat with the Lodestone Crown.",
        "Back at the checkpoint, face the entrance: the wall on the right can be walked through."] },
    { id: "p-endaira", loc: "endairas-end", title: "Endaira's End secrets", rewards: ["krell-axe", "captains-insignia", "archers-crest"], coop: true, wiki: "Endaira's+End",
      steps: ["Krell Axe: in the throne room, go down the stairs and turn left of the throne. Step on the pressure plate → hidden room.",
        "Maze (same room, turn right at the altar): go up three tiles, then right.",
        "Captain's Insignia (co-op): one player holds a pressure plate, the other runs to the end and holds the next plate to let the first through.",
        "Archer's Crest: walk through the waterfall wall (illusion) later in the area."] },
    { id: "p-wind", loc: "wind-tower", title: "Wind Tower music puzzle", rewards: ["wind-hollow-circlet", "band-band"], coop: true, wiki: "Wind+Tower",
      steps: ["Standing on the tablets around the tower plays a sound in the updraft.",
        "Find the page/symbols nearby: the order they're shown in is the order to step on the tablets.",
        "Solo order → Wind Hollow Circlet.",
        "The second solution needs two players → Band Band."] },
    { id: "p-tower", loc: "tower-puzzle", title: "Yaesha tower (bell tower) dial", rewards: ["slayers-crest", "blooming-heart"], varies: true, wiki: "Yaesha+Tower+Puzzle",
      steps: ["Ride the elevator up: chest at the top → Slayer's Crest.",
        "Back at the bottom there's an illusory wall at the base between the two staircases; behind it is a dial.",
        "Start the elevator from the ground floor and roll back off it: the symbols you need show up underneath.",
        "Enter those symbols on the dial in any order → Blooming Heart."],
      tip: "This tower can appear in the Nameless Nest, Imperial Gardens, Forgotten Field or Expanding Glade." },
    { id: "p-chimney", loc: "the-chimney", title: "The Chimney crystal elevator", rewards: ["soulbinder", "downward-spiral"], wiki: "The+Chimney",
      steps: ["Pull the lever at the top: the crystal starts going down.",
        "Run down on the right side. Shoot the red pulsing cores in the roots that block the way.",
        "Survive the enemies until the crystal reaches the bottom, then take the Heart Seed (Soulbinder).",
        "Don't leave yet: the purple item you saw halfway down (Downward Spiral) is still reachable after the event."] },
    { id: "p-moon", loc: "earthen-coliseum", title: "Phases of the Moon tiles", rewards: ["mark-of-the-destroyer", "moon-stone"], wiki: "Phases+of+the+Moon",
      steps: ["Find the mural with the moon phases on a wall nearby.",
        "Step on the tiles in the mural's order: start on the new moon (fully dark/blue), go left to the waning crescent, then right towards the half moon, and so on until you end on the new moon again.",
        "Done → Mark of the Destroyer.",
        "Then deliberately walk forward from the start so the floor gives way: you land in a room with the Moon Stone."] },
  ],
  items: [
    ...BASE.items,
    // ---------------- weapons
    { id: "monolith", name: "Monolith", type: "weapon", sub: "Long Gun", dlc: "tfk",
      sources: [{ loc: "bloodless-throne", how: "Offer the Fractured Chalice and defeat Lydusa → Eye of Lydusa", choice: "c-lydusa:throne", mats: ["Eye of Lydusa", "7 Lumenite Crystal", "1000 Scrap"], craft: MCCABE }] },
    { id: "mirage", name: "Mirage", type: "weapon", sub: "Melee", dlc: "tfk",
      sources: [{ loc: "goddess-rest", how: "Put the Cherished Fracture in Lydusa's chalice at Goddess's Rest, win the alternate fight → Blossoming Core", choice: "c-lydusa:goddess", alsoLocs: ["bloodless-throne"], mats: ["Cherished Fracture", "Blossoming Core"], craft: MCCABE,
        steps: ["Get the Cherished Fracture near the end of the DLC.", "Do NOT use the chalice at the Bloodless Throne.", "Place it in the chalice at Goddess's Rest to start the alternate final fight.", "Craft Mirage at McCabe with the Blossoming Core."] }] },
    { id: "thorn", name: "Thorn", type: "weapon", sub: "Long Gun", dlc: "tfk",
      sources: [{ loc: "ancient-canopy", how: "Leave the Kuri Kuri Egg, return after it hatches → Regurgitated Spiny Sac", choice: "c-kuri:leave", mats: ["Regurgitated Spiny Sac"], craft: MCCABE,
        steps: ["Find the nest with the Kuri Kuri Egg near the start. Don't take the egg.", "Continue on to the Lambent Pass.", "When you hear a bird-like cry, go back to the nest. The Kuri Kuri gives you the Regurgitated Spiny Sac.", "Craft Thorn at McCabe."] }] },
    { id: "crystal-staff", name: "Crystal Staff", type: "weapon", sub: "Melee", dlc: "tfk",
      sources: [{ loc: "infested-abyss", how: "Stone coffin just before the Emissary's arena", steps: ["Go past the Root Nexus.", "Before the Root statue boss area, open the stone coffin where a skeleton holds the staff."] }] },
    { id: "trinity-crossbow", name: "Trinity Crossbow", type: "weapon", sub: "Long Gun", dlc: "tfk",
      sources: [{ loc: "ancient-canopy", how: "Wear Echo of the Forest at the waterfall where you met Walt to reveal a hidden room", needs: ["echo-of-the-forest"],
        steps: ["Get the Echo of the Forest amulet (3 Trinity Mementos → Dwell).", "Wear it and go to the waterfall near the first mural / where you first meet Walt.", "Behind the waterfall the Trinity symbol opens a secret tunnel to the crossbow."] }] },
    { id: "polygun", name: "Polygun", type: "weapon", sub: "Long Gun", dlc: "tfk",
      sources: [{ loc: "labyrinth", how: "Shoot all 13 sparkling cubes in the Labyrinth in the right order without dying",
        steps: ["Cubes 1–9 are in the Labyrinth, cube 10 in the backrooms, cubes 11–13 in the Keeper's room (past the guardian cube, under the stairs).", "Don't die, use a World Stone or a checkpoint while doing it."] }] },
    { id: "shovel", name: "Shovel", type: "weapon", sub: "Melee", dlc: "tfk", verify: true,
      sources: [{ loc: "yaesha-ward13", how: "Broken Compass (Annihilation) → Brabus makes the Golden Compass, then sells the Shovel", mats: ["Broken Compass", "Golden Compass"], craft: "Brabus, Ward 13" }] },

    // ---------------- armor
    { id: "disciple-set", name: "Disciple Set", type: "armor", dlc: "tfk", img: "Disciple_Headpiece.png",
      sources: [{ loc: "ancient-canopy", how: "Body at the far end of the sand arrow-trap tunnel, below the rotating statue", steps: ["Beat the area boss and lower the statue staircase.", "Take the elevator to the lowest level.", "Go through the sand-filled arrow-trap tunnel. The set is on a body at the end."] }] },
    { id: "battle-set", name: "Battle Set", type: "armor", dlc: "tfk", img: "Battle_Helmet.png",
      sources: [{ loc: "proving-grounds", how: "Dead soldier between podiums after the water is lowered", steps: ["Finish the first arrow platforming puzzle and lower the water with the switch at the end.", "Return to the platforming section, jump down. The set is on the left between podiums."] }] },
    { id: "bloodless-crown", name: "Bloodless Crown", type: "armor", dlc: "tfk", verify: true,
      sources: [{ loc: "goddess-rest", how: "Defeat the Bloodless Heir. The crown lies in front of the statue at the end of the temple" }] },
    { id: "mudtooths-hat", name: "Mudtooth's Hat", type: "armor", dlc: "tfk", sources: [{ loc: "yaesha-ward13", how: "Exhaust all of Mudtooth's new dialogue in Ward 13" }] },
    
    // ---------------- rings
    { id: "bloodless-kings-vow", name: "Bloodless King's Vow", type: "ring", dlc: "tfk", verify: true, sources: [{ loc: "goddess-rest", how: "Altar surrounded by water behind a hidden wall in the king's castle (some guides say: Bloodless Heir drop)" }] },
    { id: "burden-of-the-mason", name: "Burden of the Mason", type: "ring", dlc: "tfk", sources: [{ loc: "luminous-vale", how: "Hidden room in the mural temple; look for an opening in an elevator shaft" }] },
    { id: "burden-of-the-mesmer", name: "Burden of the Mesmer", type: "ring", dlc: "tfk", sources: [{ loc: "ancient-canopy", how: "Buy from Walt: 100,000 Scrap, or 1,000 after finishing the DLC" }] },
    { id: "feathery-binding", name: "Feathery Binding", type: "ring", dlc: "tfk", sources: [{ loc: "bloodless-throne", how: "Walt gives it after Lydusa is defeated" }] },
    { id: "mark-of-the-destroyer", name: "Mark of the Destroyer", type: "ring", dlc: "tfk", sources: [{ loc: "earthen-coliseum", how: "Solve the Moon Tile puzzle" }] },
    { id: "matriarchs-ring", name: "Matriarch's Ring", type: "ring", dlc: "tfk", sources: [{ loc: "yaesha-random", how: "Random world drop in Yaesha (Forgotten Kingdom DLC); Fextralife lists it in the Ancient Canopy. It can lie on any world-drop corpse, e.g. the skeleton above the waterfall near Walt, but not every run" }] },
    { id: "pan-war-band", name: "Pan War Band", type: "ring", dlc: "tfk", sources: [{ loc: "infested-abyss", how: "Needs 2 players: one on the pressure plate, one riding the moving column" }] },
    { id: "rally-band", name: "Rally Band", type: "ring", dlc: "tfk", sources: [{ loc: "luminous-vale", how: "Soldier hidden in a cave; jump through the middle of the buildings" }] },
    { id: "ravagers-bargain", name: "Ravager's Bargain", type: "ring", dlc: "tfk", sources: [{ loc: "ancient-canopy", how: "Buy from Walt for 500 Scrap" }] },
    { id: "ring-of-spirits", name: "Ring of Spirits", type: "ring", dlc: "tfk", sources: [{ loc: "infested-abyss", how: "Behind an invisible wall in the room with rising columns" }] },
    { id: "soul-feast", name: "Soul Feast", type: "ring", dlc: "tfk", verify: true, sources: [{ loc: "earthen-coliseum", how: "Hidden somewhere in the Earthen Coliseum. Search every corner" }] },
    { id: "tear-of-lydusa", name: "Tear of Lydusa", type: "ring", dlc: "tfk", verify: true, sources: [{ loc: "bloodless-throne", how: "Lydusa's chamber, after defeating her" }] },
    { id: "thalos-eyelet", name: "Thalos Eyelet", type: "ring", dlc: "tfk", sources: [{ loc: "luminous-vale", how: "Random ground loot in the Luminous Vale" }] },
    { id: "token-of-favor", name: "Token of Favor", type: "ring", dlc: "tfk", sources: [{ loc: "deserted-atelier", how: "Hidden path next to a deer statue" }] },
    // Listed for the DLC by the wiki, source not confirmed:
    ...["Black Spinel", "Closed Loop", "Conjurer's Circle", "Dark Sea Armada Crest", "Floodlit Diamond", "Gul Signet", "Kolket Eyelet", "Leaking Gemstone", "Sealed Resin Loop"].map((name) => ({
      id: name.toLowerCase().replace(/'/g, "").replace(/ /g, "-"), name, type: "ring", dlc: "tfk", verify: true,
      sources: [{ loc: "yaesha-random", how: "Probably a random world drop. Source not confirmed yet" }],
    })),

    // ---------------- amulets
    { id: "echo-of-the-forest", name: "Echo of the Forest", type: "amulet", dlc: "tfk", sources: [{ loc: "luminous-vale", how: "Collect all 3 Trinity Mementos and bring them to Dwell", mats: ["3 Trinity Mementos"], craft: "Dwell, Ward 13" }] },
    { id: "cervine-keepsake", name: "Cervine Keepsake", type: "amulet", dlc: "tfk", sources: [{ loc: "doe-sanctuary", how: "Under the Protector of the Grove statue, while wearing the Red Doe Sigil", needs: ["red-doe-sigil"] }] },
    { id: "moon-stone", name: "Moon Stone", type: "amulet", dlc: "tfk", sources: [{ loc: "earthen-coliseum", how: "After the Moon Tile puzzle, drop down to a specific spot" }] },
    { id: "profane-soul-stone", name: "Profane Soul Stone", type: "amulet", dlc: "tfk", sources: [{ loc: "infested-abyss", how: "Agree to serve the Emissary", choice: "c-emissary:submit" }] },
    { id: "soul-stone", name: "Soul Stone", type: "amulet", dlc: "tfk", verify: true, sources: [{ loc: "labyrinth", how: "Let the Keeper cleanse the Profane Soul Stone", needs: ["profane-soul-stone"], consumes: ["profane-soul-stone"], choice: "c-soulstone:cleanse" }] },
    { id: "stoneshapers-chisel", name: "Stoneshaper's Chisel", type: "amulet", dlc: "tfk",
      sources: [{ loc: "ancient-canopy", how: "After Lydusa curses you, talk to the living statue on the bottom floor until it becomes the amulet", steps: ["Get cursed by Lydusa (story).", "Return to the Ancient Canopy and lower the middle arena.", "Find the living statue on the bottom floor and keep talking to it."] }] },
    { id: "worn-dog-tags", name: "Worn Dog Tags", type: "amulet", dlc: "tfk", sources: [{ loc: "luminous-vale", how: "Talk to the Old Man, leave the area, come back: tags are on his body" }] },
    { id: "beads-of-the-valorous", name: "Beads of the Valorous", type: "amulet", dlc: "tfk", sources: [{ loc: "yaesha-random", how: "Random drop, often in the Luminous Vale" }] },
    { id: "fragrant-thorn", name: "Fragrant Thorn", type: "amulet", dlc: "tfk", sources: [{ loc: "yaesha-random", how: "Random drop, often in the Ancient Canopy" }] },
    { id: "magnifying-glass", name: "Magnifying Glass", type: "amulet", dlc: "tfk", sources: [{ loc: "yaesha-random", how: "Random drop (also in Losomn)" }] },
    { id: "reed-of-the-vaunnt", name: "Reed of the Vaunnt", type: "amulet", dlc: "tfk", sources: [{ loc: "yaesha-random", how: "Random drop in Yaesha" }] },
    { id: "empowering-loop", name: "Empowering Loop", type: "ring", dlc: "tdh", sources: [{ loc: "yaesha-random", how: "Random world drop in Yaesha (added with The Dark Horizon)" }] },
    { id: "canine-keepsake", name: "Canine Keepsake", type: "amulet", dlc: "tdh", sources: [{ loc: "yaesha-random", how: "Random world drop in Yaesha (added with The Dark Horizon)" }] },

    // ---------------- relics
    { id: "bloodless-heart", name: "Bloodless Heart", type: "relic", dlc: "tfk", sources: [{ loc: "goddess-rest", how: "On the large golden decoration in the king's room" }] },
    { id: "profane-heart", name: "Profane Heart", type: "relic", dlc: "tfk", sources: [{ loc: "infested-abyss", how: "Refuse the Keeper's cleansing and bring the Profane Soul Stone back to the Root", needs: ["profane-soul-stone"], consumes: ["profane-soul-stone"], choice: "c-soulstone:root" }] },

    // ---------------- mutators
    { id: "near-sighted", name: "Near-Sighted", type: "mutator", dlc: "tfk", sources: [{ loc: "infested-abyss", how: "Refuse the Emissary and defeat it", choice: "c-emissary:fight" }] },
    { id: "far-sighted", name: "Far-Sighted", type: "mutator", dlc: "tfk", sources: [{ loc: "luminous-vale", how: "Defeat the Stonewing Lurker (shoot it once to start the fight)" }] },
    { id: "thousand-cuts", name: "Thousand Cuts", type: "mutator", dlc: "tfk", sources: [{ loc: "doe-sanctuary", how: "Dropped by the Protector of the Grove" }] },
    { id: "pressure-point", name: "Pressure Point", type: "mutator", dlc: "tfk", sources: [{ loc: "ancient-canopy", how: "Defeat one of Root's corrupted holograms" }] },
    { id: "spellweaver", name: "Spellweaver", type: "mutator", dlc: "tfk", sources: [{ loc: "yaesha-ward13", how: "Buy from Dwell (with the DLC)" }] },
    ...["Battle Mage", "Gladiator", "Searing Wounds"].map((name) => ({
      id: name.toLowerCase().replace(/ /g, "-"), name, type: "mutator", dlc: "tfk", verify: true,
      sources: [{ loc: "yaesha-random", how: "Source not confirmed yet (boss/aberration drop or Dwell). Check the wiki" }],
    })),

    // ---------------- mods
    { id: "sandstorm", name: "Sandstorm", type: "mod", dlc: "tfk", sources: [{ loc: "bloodless-throne", how: "Comes with Monolith", comesWith: "monolith", choice: "c-lydusa:throne" }] },
    { id: "cyclone", name: "Cyclone", type: "mod", dlc: "tfk", sources: [{ loc: "goddess-rest", how: "Comes with Mirage", comesWith: "mirage", choice: "c-lydusa:goddess", alsoLocs: ["bloodless-throne"] }] },
    { id: "deadwood", name: "Deadwood", type: "mod", dlc: "tfk", sources: [{ loc: "ancient-canopy", how: "Comes with Thorn", comesWith: "thorn", choice: "c-kuri:leave" }] },
    { id: "power-stone", name: "Power Stone", type: "mod", dlc: "tfk", sources: [{ loc: "infested-abyss", how: "Comes with the Crystal Staff", comesWith: "crystal-staff" }] },
    { id: "abrasive-rounds", name: "Abrasive Rounds", type: "mod", dlc: "tfk", sources: [{ loc: "earthen-coliseum", how: "The Stonewarden → Pallid Lodestone", mats: ["Pallid Lodestone"], craft: MCCABE }] },
    { id: "heatwave", name: "Heatwave", type: "mod", dlc: "tfk", sources: [{ loc: "deserted-atelier", how: "Cinderclad Monolith → Forge Ember", mats: ["Forge Ember", "5 Lumenite Crystal", "650 Scrap"], craft: MCCABE }] },
    { id: "flying-bomb-trap", name: "Flying Bomb Trap", type: "mod", dlc: "tfk", sources: [{ loc: "proving-grounds", how: "Finish the 5th room, take the Ceramic Flask from the altar", mats: ["Ceramic Flask"], craft: MCCABE }] },

    // ---------------- traits & archetype
    { id: "invoker", name: "Invoker", type: "archetype", dlc: "tfk",
      sources: [{ loc: "ancient-canopy", how: "Sink in the quicksand of the arrow-trap room → Old Flute (needs Lydusa's curse)", mats: ["Old Flute", "5 Lumenite Crystal"], craft: "Wallace, Ward 13 (Spirit Flute engram)",
        steps: ["Progress until Lydusa curses you.", "In the Ancient Canopy, lower the statue and take the lift down to the sand arrow-trap room.", "Stand in the quicksand and let it pull you under (takes a few minutes).", "You wake up in a secret room: take the Old Flute from the altar.", "Bring it to Wallace for the Spirit Flute."] }] },
    { id: "gifted", name: "Gifted", type: "trait", dlc: "tfk", sources: [{ loc: "yaesha-ward13", how: "Level the Invoker archetype to 10", needs: ["invoker"] }] },
  ],
};

// ---- Added 2026-12-08: items that were still missing ----
(() => {
  const X = module.exports;
  const add = (id, name, type, loc, how, extra = {}) => {
    const { src = {}, more = [], dlc = "base", ...rest } = extra;
    X.items.push({ id, name, type, dlc, ...rest, sources: [{ loc, how, ...src }, ...more] });
  };
  add("endairas-endless-loop", "Endaira's Endless Loop", "ring", "endairas-end", "Found in Endaira's End");
  add("soul-shard", "Soul Shard", "ring", "yaesha-random", "Random world drop in Yaesha (Awakened King content)", { dlc: "tak" });
  add("sinister-totem", "Sinister Totem", "amulet", "yaesha-random", "Random world drop in Yaesha (Awakened King content)", { dlc: "tak" });
  add("ripened-heart", "Ripened Heart", "relic", "yaesha-ward13", "Plant the Thaen Seed in Ward 13 and harvest the fruit once the tree has grown",
    { src: { choice: "c-lockbox:open", mats: ["Thaen Seed"], steps: ["Open the Ornate Lockbox with the Ornate Key to get the Thaen Seed.", "Plant it in Ward 13.", "Come back after the tree has grown (real time) and pick the Ripened Heart."] }, verify: true });
  const lb = X.choices.find((c) => c.id === "c-lockbox");
  if (lb) lb.options.find((o) => o.id === "open").gives.push("ripened-heart");
  add("resolute", "Resolute", "trait", "bloodless-throne", "At Lydusa's head in the Bloodless Throne: get blasted 15 times", { dlc: "tfk", verify: true });
  add("krell-edge", "Krell Edge", "mod", "endairas-end", "Comes with the Krell Axe", { src: { comesWith: "krell-axe" } });
  add("starfall", "Starfall", "mod", "cathedral-of-omens", "Comes with the Sagittarius", { src: { comesWith: "sagittarius" } });
})();

// ---- Fixes 2026-12-08: picture file names and item types checked against wiki.gg ----
(() => {
  const X = module.exports;
  const IMG = {"burden-of-the-rebel": "Burden_Of_The_Rebel.png", "burden-of-the-follower": "Burden_Of_The_Follower.png", "heart-of-the-wolf": "Heart_Of_The_Wolf.png"};
  const RINGS = new Set(["archers-crest", "berserkers-crest", "blood-jewel", "burden-of-the-follower", "burden-of-the-rebel", "captains-insignia", "hardened-coil", "seal-of-the-empress", "slayers-crest", "soul-guard", "tear-of-kaeula", "wind-hollow-circlet", "heart-of-the-wolf"]);
  for (const it of X.items) {
    if (IMG[it.id]) it.img = IMG[it.id];
    if (RINGS.has(it.id)) it.type = "ring";
  }
  X.items.push({ id: "polygun-mod", name: "Polygun (mod)", type: "mod", dlc: "tfk", img: "Polygun.png", sources: [{ loc: X.items.find((i) => i.id === "polygun").sources[0].loc, how: "Comes with the Polygun", comesWith: "polygun" }] });
})();

// ---- Added 2026-12-08: archetype traits ----
(() => {
  const X = module.exports;
  const arch = (id) => X.items.find((i) => i.id === id);
  X.items.push({ id: "regrowth", name: "Regrowth", type: "trait", dlc: "base", sources: [{ loc: arch("summoner").sources[0].loc, how: "Summoner archetype trait: active while you play Summoner, usable with any build once Summoner reaches level 10", needs: ["summoner"] }] });
})();

// ---- Added 2026-12-08: dungeons and events without items (so you can log them in a run) ----
module.exports.locations.push(
  { id: "dappled-glade", name: "The Dappled Glade", kind: "event", storylines: ["empress", "ravager"], blurb: "Random field spot. Meidre's glowing tree." },
  { id: "hall-of-rain", name: "Hall of Rain", kind: "event", storylines: ["empress", "ravager"], blurb: "Yaesha event." },
  { id: "the-waterfall", name: "The Waterfall", kind: "event", storylines: ["empress", "ravager"], blurb: "Yaesha event." },
  { id: "collapsed-crypt", name: "Collapsed Crypt", kind: "event", storylines: ["empress", "ravager"], blurb: "Yaesha event." },
  { id: "lydusas-temple", name: "Lydusa's Temple", kind: "special", dlc: "tfk", within: "goddess-rest", storylines: ["tfk"], blurb: "Forgotten Kingdom story location." },
);

// ---- Added 2026-12-08: "what you'll see" so you can recognise events (paraphrased from Fextralife) ----
(() => {
  const LOOK = {
    "altar-of-the-sun": "A root bridge with a ledge at each end and a big ruin in the distance. Jumping sections guarded by Root Flyers.",
    "tower-puzzle": "A fake wall at the base of a floating-forest tower hides a dial puzzle. The code is under the tower's elevator.",
    "root-raiders": "Two statues facing each other over a walkway you drop down from. Two Aberrations fight you below.",
    "hidden-library": "A Pan statue on a ledge next to a pillar, a lit brazier and a small banner. Break the pots to its right to find a hole.",
    "the-coffin": "A room with an open coffin and a locked door: jump into the coffin. Rot, a corrupted elite, waits further in.",
    "living-stone": "A room with four horned statues. Shoot the crystals in their faces and an elevator opens to a golden chest.",
    "collapsed-tomb": "A small room with one sarcophagus. The wall to its right is fake: a ladder down to a flooded trench with arrow traps.",
    "arrest": "When you meet the Eternal Empress you get arrested and thrown in a cell. Meet her assistant before you beat the world boss.",
    "the-waterfall": "A big room with water pouring down from the ceiling. A fake wall between two crystal lanterns (dodge into it).",
    "treasure-room": "A dying Pan treasure hunter talks about a treasure hidden in the walls.",
    "wind-tower": "A round hollow tower with a wind tunnel blowing upwards, five floors marked with symbols.",
    "birds-nest": "A hollow tree with a giant Kuri Kuri bird guarding its nest. Lure it away to reach the nest.",
    "dappled-glade": "A glade of glowing trees where Meidre lives.",
    "doe-sanctuary": "A big doe statue with a small waterfall behind it and an offering table to the right. The Protector of the Grove.",
  };
  for (const l of module.exports.locations) if (LOOK[l.id]) l.look = LOOK[l.id];
})();

// ---- Fix 2026-12-08: DLC dungeons and events also roll in the base storylines (once you own the DLC) ----
for (const l of module.exports.locations)
  if (["infested-abyss", "proving-grounds", "doe-sanctuary", "treasure-room"].includes(l.id))
    for (const s of ["empress", "ravager"]) if (!l.storylines.includes(s)) l.storylines.push(s);

// Added 2026-12-08: Blood Moon items aren't guaranteed (checked on Fextralife)
(() => {
  const W = module.exports;
  const text = "Needs a Blood Moon. It only happens some of the time in Yaesha, and even then the door doesn't always open.";
  for (const it of W.items) for (const s of it.sources) {
    if (/blood ?moon/i.test(s.how) && it.type !== "trait") { s.chanceKey = "blood-moon"; s.chance = s.loc === "bloodmoon-altar" ? "Needs Blood Moon Essence, which only drops during a Blood Moon. It only happens some of the time in Yaesha." : text; }
  }
  const tof = W.items.find((i) => i.id === "token-of-favor");
  if (tof && !tof.sources.some((s) => s.loc === "doe-sanctuary")) tof.sources.push({ loc: "doe-sanctuary", how: "Fextralife: found at the Doe Sanctuary random event" });
})();

// ---------------------------------------------------------------------------
// Wiki audit 2026-12-08: checked against remnant2.wiki.gg and remnant2.wiki.fextralife.com.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.story0("empress", { aka: ["The Empress"], start: "red-throne", zones: ["red-throne", "withering-weald", "far-woods", "widows-court", "great-bole"] });

  // names
  h.set("far-woods", { name: "The Far Woods" });
  h.set("widows-court", { name: "The Widow's Court" });
  h.aka("withering-weald", "The Withering Weald");
  h.aka("ancient-canopy", "Ancient Canopy");
  h.aka("bloodmoon-altar", "Blackwood Altar");
  h.aka("birds-nest", "Koara Kuri Nest");
  h.aka("root-raiders", "Broken Tomb");
  h.aka("tower-puzzle", "Tower");
  h.aka("altar-of-the-sun", "Island Jump");
  h.aka("doe-sanctuary", "Shrine of the Doe");
  h.aka("collapsed-tomb", "Hidden Crypt");
  h.aka("the-coffin", "Sarcophagus");
  h.aka("treasure-room", "Pillar Hall");
  h.aka("the-waterfall", "Hidden Chamber");
  h.aka("hidden-library", "Library");
  h.aka("wind-tower", "Wind Hollow", "The Wind Tower");
  h.aka("root-nexus", "Root Nexus (Jungles)");
  h.aka("the-lament", "Consort's Puzzle");

  // Meidra (both wikis spell it with an a) lives in the Dappled Glade: one place, not two
  h.set("meidres-sorrow", { name: "Meidra's Sorrow", aka: ["The Dappled Glade", "Dappled Glade", "Meidre's Sorrow"], blurb: "Jungle overworld event: Meidra's glowing tree. She asks five questions and trades for the Tear of Kaeula." });
  h.merge("dappled-glade", "meidres-sorrow");
  for (const it of W.items) for (const s of it.sources) { s.how = s.how.replace(/Meidre/g, "Meidra"); if (s.steps) s.steps = s.steps.map((x) => x.replace(/Meidre/g, "Meidra")); }
  // Collapsed Crypt was a duplicate of the Collapsed Tomb (wiki.gg: Hidden Crypt); Hall of Rain isn't on either wiki
  h.merge("collapsed-crypt", "collapsed-tomb");
  h.merge("hall-of-rain", "collapsed-tomb");

  // the Lost Temple is the fixed second half of the Forbidden Grove (Ravager), with its own world stone; the Water Harp is in it
  h.set("lost-temple", { name: "The Lost Temple", kind: "special", within: "forbidden-grove", storylines: ["ravager"], blurb: "Main path of the Forbidden Grove: temple with a World Stone and the Water Harp." });
  h.set("water-harp", { name: "Water Harp", aka: ["Musician's Terrace", "Music Box puzzle"], kind: "special", within: "lost-temple", storylines: ["ravager"] });
  h.move("blood-jewel", "lost-temple", { how: "Climb down the ladder next to the World Stone in the Lost Temple" });
  h.stones("lost-temple", "The Lost Temple");
  h.stones("red-throne", "The Red Throne");
  // the Arrest event is in the Red Throne
  h.set("arrest", { kind: "special", within: "red-throne", storylines: ["empress"] });

  // rewards that sit in an injectable, not in the dungeon around it
  h.move("bandit", "forgotten-field", { loc: "root-raiders", how: "Dropped by the Aberrations The Weald Stalker and The Gnarled Archer at the bottom of the ruin" });
  h.move("extender", "the-chimney", { loc: "the-coffin", how: "Dropped by the Aberration Rot, up the stairs after the flooded chamber" });
  h.move("bulletweaver", "endairas-end", { loc: "hidden-library", how: "Dropped by the Aberration Atrophy, through the hole in the left niche" });
  h.move("archers-crest", "endairas-end", { loc: "the-waterfall", how: "Dodge through the fake wall between the two glowing crystals by the indoor waterfall" });
  h.move("ring-of-spirits", "infested-abyss", { loc: "treasure-room", how: "Drop down by the big Pan statue, then solve the pillar puzzle (pressure plates lower the pillars)" });
  h.move("pan-war-band", "infested-abyss", { loc: "treasure-room", how: "Pillar room: needs 2 players (one on the pressure plate, one riding the column)" });
  h.move("token-of-favor", "deserted-atelier", { loc: "doe-sanctuary", how: "Doe Sanctuary / Shrine of the Doe event" });
  W.items.find((i) => i.id === "token-of-favor").sources = W.items.find((i) => i.id === "token-of-favor").sources.filter((s, i, a) => a.findIndex((x) => x.loc === s.loc) === i);
  h.add({ id: "phases-of-the-moon", name: "Phases of the Moon", aka: ["The Moon's Path", "Moon Tile puzzle"], kind: "event", dlc: "tfk", storylines: ["empress", "ravager", "tfk"],
    blurb: "Ziggurat injectable: a floor of moon-symbol tiles where the wrong step drops you down.", look: "A room with a floor of moon tiles; the wrong ones make you fall into flooded water." });
  h.move("mark-of-the-destroyer", "earthen-coliseum", { loc: "phases-of-the-moon", how: "Walk the tiles from the blank one: left, forward, right, forward, right, back, right, back" });
  h.move("moon-stone", "earthen-coliseum", { loc: "phases-of-the-moon", how: "Secret room below the tiles: left, forward, forward, left, then forward again" });

  // fixed vs random dungeons (wiki.gg): The Chimney and The Lament are side dungeons;
  // Deserted Atelier, Earthen Coliseum and Goddess's Rest are random DLC dungeons that also roll in the base storylines
  h.set("the-chimney", { kind: "side" });
  h.set("the-lament", { kind: "side" });
  h.set("deserted-atelier", { kind: "boss", storylines: ["empress", "ravager", "tfk"] });
  h.set("earthen-coliseum", { kind: "boss", storylines: ["empress", "ravager", "tfk"] });
  h.set("goddess-rest", { kind: "side", storylines: ["empress", "ravager", "tfk"] });
  h.story0("tfk", { zones: ["ancient-canopy", "luminous-vale", "bloodless-throne"] });
  // base dungeons that also roll in the Ancient Canopy / Luminous Vale
  h.story(["cathedral-of-omens", "endairas-end", "forgotten-field", "imperial-gardens", "kaeulas-rest", "the-chimney", "expanding-glade", "the-lament", "nameless-nest", "twisted-chantry"], "tfk");
  // their injectables follow them
  h.story(["altar-of-the-sun", "tower-puzzle", "root-raiders", "living-stone", "collapsed-tomb", "the-coffin", "the-waterfall", "hidden-library", "wind-tower"], "tfk");
  // Pillar Hall / Treasure Room needs The Forgotten Kingdom DLC
  h.set("treasure-room", { dlc: "tfk" });
})();

// Wiki audit, part 2: items the site had as "source not confirmed" (wiki.gg location pages)
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.move("floodlit-diamond", "yaesha-random", { loc: "proving-grounds", how: "Found in the Proving Grounds" });
  h.move("dark-sea-armada-crest", "yaesha-random", { loc: "proving-grounds", how: "Trap room: run through the traps, turn right back towards the start, then through the open door on the left; it's on a pedestal" });
  h.move("gladiator", "yaesha-random", { loc: "proving-grounds", how: "Dropped by The Fractured in the Proving Grounds" });
  h.move("conjurers-circle", "yaesha-random", { loc: "infested-abyss", how: "Secret drop-down on the right side, before the third Root Nexus" });
  h.move("searing-wounds", "yaesha-random", { loc: "goddess-rest", how: "Dropped by the Aberration The Bloodless Heir (it also gives the Bloodless King's Vow)" });
})();

// Wiki audit: spots confirmed on remnant2.wiki.gg location pages, so these no longer need the "verify" flag
(() => {
  const W = module.exports;
  const items = ["full-moon-circlet","crossbow","edge-of-the-forest","momentum","ravagers-mark","feral-judgement","red-doe-staff","merciless","barkskin","bloodstream","sorrow","tear-of-kaeula","worn-dog-tags","rally-band","burden-of-the-mason","far-sighted","reinvigorate","necklace-of-supremacy","laemir-censer","rugged","overdrive","red-widow-set","lodestone-crown","ring-of-diversion","blood-tinged-ring","bolt-driver","rebellion-spear","lodestone-ring","frivolous-band","blood-jewel","twisted-arbalest","stonebreaker","downward-spiral","hallowed-egg","blood-bond","stoneshapers-chisel","trinity-crossbow","disciple-set","pressure-point","matriarchs-insignia","ghost-shell","burden-of-the-rebel","red-doe-sigil","seal-of-the-empress","fords-scattergun","royal-broadsword","kuri-kuri-charm","profane-soul-stone","crystal-staff","conjurers-circle","profane-heart","near-sighted","flying-bomb-trap","floodlit-diamond","gladiator","dark-sea-armada-crest","battle-set","captains-insignia","endairas-endless-loop","tempest-conduit","pulsing-heart","krell-axe","vampire-blade","sagittarius","ring-of-omens","bloodless-crown","bloodless-kings-vow","bloodless-heart","searing-wounds","monolith","tear-of-lydusa","berserkers-crest","extender","tomb-dwellers-ring","necklace-of-flowing-life","lithic-signet","token-of-favor","cervine-keepsake","thousand-cuts","mark-of-the-destroyer","moon-stone","hardened-coil","bandit","talisman-of-the-sun","ring-of-spirits","pan-war-band","burden-of-the-follower","bulletweaver","slayers-crest","blooming-heart","band-band","wind-hollow-circlet","archers-crest"];
  const locs = ["imperial-gardens","ravagers-lair","meidres-sorrow","kaeulas-rest","luminous-vale","forgotten-field","the-lament","forbidden-grove","great-bole","the-chimney","root-nexus","ancient-canopy","widows-court","red-throne","birds-nest","infested-abyss","proving-grounds","endairas-end","cathedral-of-omens","goddess-rest","bloodless-throne","the-coffin","collapsed-tomb","living-stone","doe-sanctuary","phases-of-the-moon","root-raiders","altar-of-the-sun","treasure-room","hidden-library","tower-puzzle","wind-tower","the-waterfall"];
  for (const it of W.items) if (items.includes(it.id)) delete it.verify;
  for (const l of W.locations) if (locs.includes(l.id)) delete l.verify;
})();
(() => { const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(module.exports);
  h.set("lost-temple", { kind: "area", verify: undefined });
  for (const id of ["water-harp", "arrest"]) h.set(id, { kind: "fixed-event" }); })();

// ---------------------------------------------------------------------------
// Puzzle answers, checked on both wikis (2026-12-08). images: "gg:<file>" = remnant2.wiki.gg picture.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);

  h.puzzle({ id: "p-water-harp", loc: "water-harp", title: "Water Harp (Lost Temple)", wiki: "Water+Harp",
    steps: [
      "The harp only works once you've progressed the story far enough. Pull the tuning lever on the second floor above the Lost Temple checkpoint to start it.",
      "Each of the 8 rows gets one peg in column 1–5, or none (0). Set the pegs, then pull the lever to play.",
      "Bridge song (raises the bridge to the Ravager's Lair): 5, 0, 4, 0, 3, 4, 1, 0. It's also the song in the book on the table, and the one the Flautist plays.",
      "Secret song: 1, 4, 0, 2, 5, 0, 3, 0 → the Bolt Driver rises from a pedestal.",
      "Talk to the Flautist afterwards → Scroll of Binding (Ava McCabe makes Song of Eafir from it).",
    ],
    tip: "After the bridge is up, the Flautist plays the secret song. Both songs work in the same run.",
    grids: [
      { label: "Bridge song", cols: 5, rows: [5, 0, 4, 0, 3, 4, 1, 0] },
      { label: "Secret song → Bolt Driver", cols: 5, rows: [1, 4, 0, 2, 5, 0, 3, 0] },
    ] });

  h.puzzle({ id: "p-imperial", loc: "imperial-gardens", title: "Imperial Gardens rune plinth", varies: false, wiki: "Imperial+Gardens",
    steps: [
      "Four rune stones with a blue symbol are spread around the gardens (roots block some doorways: shoot the core).",
      "Stone 1: take the path on the right after the entrance. Stones 2 and 3: from the checkpoint at the back, follow the winding side corridor. Stone 4: the side path next to the plinth on top of the building.",
      "Enter the four symbols on the plinth in any order → a door in the ground opens: Crossbow.",
      "Blood Moon: the door on the left near the entrance only opens during a Blood Moon → Full Moon Circlet below.",
    ],
    tip: "The four symbols are the same every run (see the pictures). There's no Blood Moon if this dungeon is in the Forgotten Kingdom storyline.",
    images: ["gg:Imperial Gardens Plinth Symbols.png", "gg:Imperial_Gardens_06.jpg", "gg:Imperial_Gardens_01.jpg", "gg:Imperial_Gardens_rune_stone_01.jpg", "gg:Imperial_Gardens_rune_stone_02.jpg", "gg:Imperial_Gardens_rune_stone_03.jpg", "gg:Imperial_Gardens_rune_stone_04.jpg", "gg:Imperial_Gardens_Blood_Moon_door.jpg"] });

  h.puzzle({ id: "p-omens", loc: "cathedral-of-omens",
    images: ["gg:Cathedral_of_Omens_01.jpg", "gg:Cathedral_of_Omens_02.jpg", "gg:Cathedral_of_Omens_03.jpg", "gg:T_COS_Book_Illustration_Sun.png", "gg:T_COS_Book_Illustration_Moon.png", "gg:T_COS_Book_Illustration_Life.png", "gg:T_COS_Book_Illustration_Death.png", "gg:T_COS_Book_Illustration_Ravager.png", "gg:T_COS_Book_Illustration_Doe.png", "gg:Cathedral of Omens Blood Moon door.jpg"] });

  h.puzzle({ id: "p-lament", loc: "the-lament",
    images: ["gg:The Lament map.jpg", "gg:Lament Consort's Puzzle 01.jpg", "gg:Lament Consort's Puzzle 02.jpg", "gg:T Lament BookSymbol A.png", "gg:Lament Consort's Puzzle 07.jpg", "gg:T Lament BookSymbol B.png", "gg:Lament Consort's Puzzle 05.jpg", "gg:T Lament BookSymbol C.png", "gg:Lament Consort's Puzzle 06.jpg", "gg:Lament Red Widow Set 02.jpg", "gg:Lament Red Widow Set 08.jpg", "gg:Lament Lodestone Crown 02.jpg", "gg:Lament Lodestone Crown 04.jpg"] });
  const lam = W.puzzles.find((p) => p.id === "p-lament");
  if (lam) lam.steps = lam.steps.map((s) => s.replace("(different every run)", "(the book shows symbol A, B or C: the pictures show the solution for each)"));

  h.puzzle({ id: "p-endaira", loc: "endairas-end", title: "Endaira's End: the Pan maze", rewards: ["krell-axe", "tempest-conduit", "pulsing-heart", "captains-insignia"],
    steps: [
      "In the room with Endaira's Endless Loop, step on the hidden pressure plate (on the wall to your right): the maze opens.",
      "The maze has 16 rooms in a square, each with a pressure plate that raises walls. Some rooms fire arrows from the walls: roll as you go in.",
      "Follow the route in the 'most efficient path' picture to get the Krell Axe, Tempest Conduit and the Pulsing Heart (behind an illusion wall).",
      "Captain's Insignia (co-op): one player stands on the first pressure plate so the other can slip through the moving wall next to the door and open it from inside.",
    ],
    images: ["gg:Endaira's_End_ 03.jpg", "gg:Endaira's_End_ 04.jpg", "gg:Endaira's_End_ 05.jpg", "gg:Endaira's_End_ 07.jpg", "gg:Endaira's_End_ 09.jpg", "gg:Endaira's_End_ 10.jpg"] });

  h.puzzle({ id: "p-wind", loc: "wind-tower", title: "Wind Tower (Wind Hollow) song", varies: false, wiki: "The+Wind+Tower",
    steps: [
      "The tower has a spiral stair; each floor has a window with a symbol on the floor. Standing on it plays a note.",
      "The answer is in a book in a hidden room: drop off the ledge on the right of the area, facing the waterfall.",
      "Solo: floor 3, 2, 1, then 3 again → Wind Hollow Circlet rises from the floor in front of the tower.",
      "Co-op, both players at exactly the same time (player 1 / player 2): 5 & 2, then 4 & 3, then 4 & 2, then 1 & 3 → Band Band.",
      "Green particles in the wind mean a note was right.",
    ],
    images: ["gg:T_SongBook_Notes_Empress.png", "gg:T SongBook Notes Boat.png", "gg:Wind Hollow hidden room location.jpg", "gg:Wind Hollow hints.jpg", "gg:Wind Hollow hidden room.jpg"] });

  h.puzzle({ id: "p-tower", loc: "tower-puzzle", title: "Yaesha tower dial", varies: true, wiki: "Yaesha+Tower+Puzzle",
    steps: [
      "Ride the elevator to the top: chest with the Slayer's Crest.",
      "At the base, walk through the illusion wall between the two staircases: a dial and a locked door.",
      "Step on the elevator and immediately step off and stand outside: as it goes up you can read the symbols underneath it.",
      "Enter those symbols on the dial in any order → Blooming Heart.",
    ],
    tip: "The 'known solutions' picture shows the combinations players have found.",
    images: ["gg:Tower Secret Door.jpg", "gg:Tower Dial.jpg", "gg:Tower Solution.jpg", "gg:Tower solutions.jpg", "gg:Tower Rewards.jpg"] });

  h.puzzle({ id: "p-chimney", loc: "the-chimney",
    images: ["gg:The_Chimney_01.jpg", "gg:The_Chimney_04.jpg", "gg:The_Chimney_08.jpg", "gg:The_Chimney_10.jpg"] });

  h.puzzle({ id: "p-moon", loc: "phases-of-the-moon", title: "Phases of the Moon (The Moon's Path)", wiki: "Phases+of+the+Moon",
    steps: [
      "The floor is an illusion: only the tiles that follow the moon cycle hold you. A wrong step drops you into flooded water with enemies (a ladder leads back up).",
      "Start on the blank tile at the entrance. For the Mark of the Destroyer: left, forward, right, forward, right, back, right, back.",
      "Moon Stone: start again from the blank tile: left, forward, forward, left, then step forward on purpose to drop into the secret room below.",
    ],
    images: ["gg:The Moon's Path solution.jpg", "gg:Moon room hint.png", "gg:The Moon's Path 02.jpg", "gg:The Moon's Path 05.jpg", "gg:The Moon's Path 04.jpg"] });

  h.puzzle({ id: "p-pillar", loc: "treasure-room", title: "Pillar Hall (Treasure Room)", coop: true, wiki: "The+Treasure+Room", rewards: ["ring-of-spirits", "pan-war-band"],
    steps: [
      "By the big Pan statue with glowing crystals, drop down to the platform below: a hidden room with ten pillars.",
      "Three niches have pressure plates. Each one lowers a pillar for a short time.",
      "Yellow plate (see the map): run to the nearby pillar and ride it up; jump off before it hits the ceiling, through the illusion wall → Ring of Spirits.",
      "Red plate: its pillar is too far to reach alone. One player holds the plate, the other rides the pillar → Pan War Band.",
      "Blue plate: lowers the pillar that takes you to the exit.",
    ],
    images: ["gg:Pillar_Hall_13.jpg", "gg:Pillar_Hall_04.jpg", "gg:Pillar_Hall_05.jpg", "gg:Pillar_Hall_08.jpg", "gg:Pillar_Hall_09.jpg"] });

  h.puzzle({ id: "p-library", loc: "hidden-library", title: "The Library and Atrophy's room", wiki: "The+Hidden+Library", rewards: ["burden-of-the-follower", "bulletweaver"],
    steps: [
      "A hallway with three niches. Drop down the hole in the left niche, next to the statue.",
      "Up the stairs on the right: Burden of the Follower on a bookshelf.",
      "Step on the pressure plate next to the chest: a hidden door opens with the Aberration Atrophy → Bulletweaver.",
      "Another pressure plate opens the way out.",
    ],
    images: ["gg:Library_01.jpg", "gg:Library_04.jpg", "gg:Library_05.jpg", "gg:Library_08.jpg"] });

  h.puzzle({ id: "p-hidden-chamber", loc: "the-waterfall", title: "Hidden Chamber behind the waterfall", wiki: "The+Waterfall", rewards: ["archers-crest"],
    steps: [
      "Indoor waterfall: on one side is a fake wall between two glowing crystals (you can hear it).",
      "Climb up and go through it, down to a flooded room with an Armored Root Behemoth and a Root Grenadier (pull them one at a time, stay out of the water).",
      "Chest → Archer's Crest.",
    ],
    images: ["gg:Hidden Chamber 01.jpg", "gg:Hidden Chamber 02.jpg", "gg:Hidden Chamber 04.jpg"] });

  h.puzzle({ id: "p-island", loc: "altar-of-the-sun", title: "Island Jump: the locked door", rewards: ["talisman-of-the-sun"],
    steps: [
      "The door at the start is locked from the other side.",
      "Go uphill; right around the bend (Root Flyers) there's a drop on the right that lands behind the door (a normal chest).",
      "Follow the path to the end: crate in front of a statue → Talisman of the Sun.",
    ] });

  h.puzzle({ id: "p-goddess", loc: "goddess-rest", title: "Goddess's Rest: light the five fire bowls",
    steps: [
      "Five fire bowls on the temple roof are lit by lightning from obelisks. Find the five obelisk buttons to open the door to the sacrificial altar.",
      "Button 1: at the start, before you enter the temple (lights the middle bowl).",
      "Past the temple checkpoint, take the path on the left: a side area with two more buttons; the second one is reached by a path behind the waterfall.",
      "Go back and take the elevator on the right down. Follow the corridor to a river. The small cave on the left looks like a dead end, but the illusion wall in its corner leads to Lydusa's and King Thalos' bedroom → Bloodless Heart.",
      "Go back down and follow the river to the 4th obelisk. Take the elevator in the corridor back up: the exit leads straight to the 5th obelisk.",
      "All five lit → the door to the sacrificial altar opens → Bloodless Crown.",
      "At the bowl: with the Cherished Fracture (Luminous Vale, Forgotten Kingdom storyline only) you cure Lydusa → Blossoming Core. Without it, The Bloodless Heir jumps out of the cave by the left waterfall → Searing Wounds + Bloodless King's Vow (you can still get the Blossoming Core afterwards).",
    ],
    rewards: ["bloodless-heart", "bloodless-crown", "searing-wounds", "bloodless-kings-vow"],
    images: ["gg:Goddess's_Rest_01.jpg", "gg:Goddess's_Rest_04.jpg", "gg:Goddess's_Rest_07.jpg", "gg:Goddess's_Rest_08.jpg", "gg:Goddess's_Rest_09.jpg", "gg:Goddess's_Rest_10.jpg", "gg:Goddess's_Rest_03.jpg"] });

  h.puzzle({ id: "p-proving", loc: "proving-grounds", title: "Proving Grounds traps", rewards: ["battle-set", "gladiator", "dark-sea-armada-crest"],
    steps: [
      "Arrow trap rooms: each pressure plate turns off the arrows of the section before it; the last plate turns them all off (see the trap map).",
      "Pull the lever at the end to drain the water, then go back to the previous room and climb down → Battle Set.",
      "Third trial room (first saws): stand on the plate in the middle; two doors open. Take the one behind you on the right → The Fractured (Gladiator).",
      "Dark Sea Armada Crest: run through the traps, turn right back to the start of the trap room and take the open door on the left: it's on a pedestal.",
    ],
    images: ["gg:Proving Grounds 22.jpg", "gg:Proving Grounds 23.jpg", "gg:Proving_Grounds_21.jpg", "gg:Proving_Grounds_08.jpg", "gg:Proving_Grounds_04.jpg"] });

  h.puzzle({ id: "p-red-throne", loc: "red-throne", title: "Ford's Scattergun in the Red Throne library", rewards: ["fords-scattergun"],
    steps: [
      "Get the Seal of the Empress (story choice in the Red Throne).",
      "Wear it and go into the library: the first room on the left from the starting checkpoint.",
      "A secret door opens → Ford's Scattergun.",
    ],
    images: ["gg:Red Throne 04.jpg", "gg:Red Throne 05.jpg", "gg:Red Throne 06.jpg"] });

  h.puzzle({ id: "p-doe", loc: "doe-sanctuary", title: "Shrine of the Doe secret", rewards: ["cervine-keepsake", "token-of-favor"],
    steps: [
      "Token of Favor: on a pedestal in front of the Red Doe statue in the middle of the shrine.",
      "Wear the Red Doe Sigil: a secret entrance opens under the statue → Cervine Keepsake.",
    ],
    images: ["gg:Shrine of the Doe 02.jpg", "gg:Shrine of the Doe 04.jpg", "gg:Shrine of the Doe 05.jpg"] });
})();

// Pictures for the Island Jump door, with what each one shows.
(() => {
  const p = module.exports.puzzles.find((x) => x.id === "p-island");
  p.images = [
    "gg:Island_Jump_01.jpg|The locked door",
    "gg:Island_Jump_02.jpg|The drop just past the bend",
    "gg:Island_Jump_03.jpg|The chest with the Talisman of the Sun",
  ];
})();

// Puzzle pictures in the order of the steps, each with what it shows. Checked against remnant2.wiki.gg and Fextralife (Dec 2026).
(() => {
  const X = module.exports;
  const set = (id, steps, pics) => { const p = X.puzzles.find((z) => z.id === id); if (steps) p.steps = steps; p.images = pics.map(([f, c]) => `gg:${f}|${c}`); };
  set("p-imperial", null, [
    ["Imperial_Gardens_01.jpg", "Map with the side paths"],
    ["Imperial_Gardens_rune_stone_01.jpg", "Rune stone 1"],
    ["Imperial_Gardens_rune_stone_02.jpg", "Rune stone 2"],
    ["Imperial_Gardens_rune_stone_03.jpg", "Rune stone 3"],
    ["Imperial_Gardens_rune_stone_04.jpg", "Rune stone 4, next to the plinth"],
    ["Imperial Gardens Plinth Symbols.png", "The four symbols"],
    ["Imperial_Gardens_06.jpg", "Entered on the plinth (any order)"],
    ["Imperial_Gardens_07.jpg", "Crossbow"],
    ["Imperial_Gardens_Blood_Moon_door.jpg", "The Blood Moon door near the entrance"],
    ["Imperial_Gardens_02.jpg", "Full Moon Circlet below it"],
  ]);
  set("p-omens", [
    "Read the book in the side room: three stories, the Calamity, the Blood Moon and the Hope. Each god has its own symbol on the machine.",
    "The three levers turn parts of the machine: the middle one the big triangle and two circles, the left one two more rings, the right one the god symbols (see the picture).",
    "For each story: turn the shadow triangle the same way as the triangle above that story's door (as you see it facing the door), and let the circles mark the gods named in the story. A bell rings when it's right.",
    "The Calamity → the middle door opens: Faith Seed (Astral Burst mod).",
    "The Blood Moon → its room opens. The hatch in its floor only opens during a Blood Moon → Ring of Omens and Blood Moon Essence.",
    "The Hope (the triangle is above the middle lever) → Sagittarius rises from the middle. The solution pictures show each one seen from the middle lever.",
  ], [
    ["Cathedral_of_Omens_02.jpg", "Where the book is"],
    ["Cathedral_of_Omens_01.jpg", "The machine"],
    ["Cathedral_of_Omens_03.jpg", "Which parts each lever turns"],
    ["T_COS_Book_Illustration_Sun.png", "Symbol: the Sun"],
    ["T_COS_Book_Illustration_Moon.png", "Symbol: the Moon"],
    ["T_COS_Book_Illustration_Life.png", "Symbol: Life"],
    ["T_COS_Book_Illustration_Death.png", "Symbol: Death"],
    ["T_COS_Book_Illustration_Ravager.png", "Symbol: the Ravager"],
    ["T_COS_Book_Illustration_Doe.png", "Symbol: the Doe"],
    ["Cathedral_of_Omens_04.jpg", "Calamity: the triangle above its door"],
    ["Cathedral_of_Omens_05.jpg", "Calamity: solution"],
    ["Cathedral_of_Omens_06.jpg", "Faith Seed"],
    ["Cathedral_of_Omens_07.jpg", "Blood Moon: the triangle above its door"],
    ["Cathedral_of_Omens_08.jpg", "Blood Moon: solution"],
    ["Cathedral_of_Omens_09.jpg", "The Blood Moon room with the hatch"],
    ["Cathedral_of_Omens_10.jpg", "Ring of Omens below the hatch"],
    ["Cathedral_of_Omens_12.jpg", "Hope: the triangle above the middle lever"],
    ["Cathedral_of_Omens_13.jpg", "Hope: solution"],
    ["Cathedral_of_Omens_14.jpg", "Sagittarius"],
  ]);
  set("p-lament", [
    "Arrow-trap corridor: stay crouched and don't step on rubble. The lever at the end turns the traps off and opens the next door.",
    "Read the book next to the Pan skeleton in the lower burial room: it shows symbol A, B or C. The mummies whose shroud has that symbol have the runes for the plinth upstairs (the pictures show the answer for each symbol).",
    "Behind the plinth door: Blood Tinged Ring, and Wither can jump out of a coffin → Overdrive + Kolket's Razor.",
    "Red Widow set: break the urns by the checkpoint and drop through the hole. Follow the water channel to the Supply Room Key, open the Supply Room, crawl through the hole in its wall and get through the saw-blade hallway (crouch) → Tethys' coffin.",
    "Only if you want it: inspect Kolket's Razor and turn it into Kolket's Key. You then can't feed the razor to the Nightweaver's Web (Nightweaver's Grudge) in this run.",
    "Floating pillars: an invisible floor follows one symbol all the way down. Shoot the ground: where the bullets hit, there's floor.",
    "The door at the end (Kolket's Key) → Ring of Diversion. Inside that room, an illusory wall next to the entrance leads onto the hanging boat → Lodestone Crown.",
  ], [
    ["The Lament map.jpg", "Map"],
    ["Lament Arrow Trap 02.jpg", "The lever at the end of the arrow traps"],
    ["Lament Consort's Puzzle 03.jpg", "A mummy with its rune and shroud"],
    ["Lament Consort's Puzzle 01.jpg", "The skeleton and the book"],
    ["Lament Consort's Puzzle 02.jpg", "The book: its first page has the symbol"],
    ["Lament Consort's Puzzle 04.jpg", "The plinth upstairs"],
    ["T Lament BookSymbol A.png", "Symbol A"],
    ["Lament Consort's Puzzle 07.jpg", "Answer for symbol A"],
    ["T Lament BookSymbol B.png", "Symbol B"],
    ["Lament Consort's Puzzle 05.jpg", "Answer for symbol B"],
    ["T Lament BookSymbol C.png", "Symbol C"],
    ["Lament Consort's Puzzle 06.jpg", "Answer for symbol C"],
    ["Lament Blood Tinged Ring location.jpg", "Blood Tinged Ring"],
    ["Lament Wither spawn.jpg", "A coffin Wither can come out of"],
    ["Lament Red Widow Set 02.jpg", "The hole under the urns"],
    ["Lament Red Widow Set 03.jpg", "The water channel"],
    ["Lament Red Widow Set 04.jpg", "Where the Supply Room Key is"],
    ["Lament Red Widow Set 05.jpg", "The Supply Room door"],
    ["Lament Red Widow Set 06.jpg", "The hole in the Supply Room wall"],
    ["Lament Red Widow Set 07.jpg", "The saw-blade hallway"],
    ["Lament Red Widow Set 08.jpg", "Red Widow set in Tethys' coffin"],
    ["Lament Lodestone Crown 01.jpg", "The floating pillars"],
    ["Lament Lodestone Crown 02.jpg", "Shots show the invisible floor"],
    ["Lament Lodestone Crown 03.jpg", "Keep following the same symbol"],
    ["Lament Lodestone Crown 04.jpg", "The illusory wall to the boat"],
    ["Lament Lodestone Crown 05.jpg", "Lodestone Crown"],
  ]);
  set("p-endaira", [
    "In the room with Endaira's Endless Loop, step on the hidden pressure plate next to it: the maze opens.",
    "The maze has 16 rooms in a square, each with a pressure plate that opens some doors for a moment. Arrows fire when you enter a room: run through the middle or roll through the door.",
    "Follow the route in the 'best route' picture: Fester and a chest, the Krell Axe, then along the outside rooms to the Tempest Conduit. After the ladder, an illusory wall on the left hides the Pulsing Heart.",
    "Captain's Insignia (co-op): one player holds the first pressure plate in the Endless Loop room so the other can open the door across from the checkpoint from inside. Then one holds the plate in the saw-blade hallway while the other runs through along the wall.",
  ], [
    ["Endaira's_End_ 02.jpg", "The room with Endaira's Endless Loop"],
    ["Endaira's_End_ 03.jpg", "The hidden pressure plate"],
    ["Endaira's_End_ 04.jpg", "Which way each room can go"],
    ["Endaira's_End_ 05.jpg", "The best route for all the loot"],
    ["Endaira's_End_ 07.jpg", "Krell Axe"],
    ["Endaira's_End_ 08.jpg", "Tempest Conduit"],
    ["Endaira's_End_ 09.jpg", "The illusory wall"],
    ["Endaira's_End_ 10.jpg", "Pulsing Heart"],
    ["Endaira's_End_ 12.jpg", "Co-op: the door held open from inside"],
    ["Endaira's_End_ 14.jpg", "Captain's Insignia"],
  ]);
  set("p-wind", null, [
    ["Wind Hollow hidden room location.jpg", "Where the hidden room is"],
    ["Wind Hollow hints.jpg", "The way into the hidden room"],
    ["Wind Hollow hidden room.jpg", "The little library with the book"],
    ["T_SongBook_Notes_Empress.png", "The notes for the Wind Hollow Circlet (solo)"],
    ["T SongBook Notes Boat.png", "The notes for the Band Band (co-op)"],
  ]);
  set("p-tower", null, [
    ["Tower outside view.jpg", "The tower"],
    ["Tower Secret Door.jpg", "The illusory wall between the stairs"],
    ["Tower Dial.jpg", "The dial"],
    ["Tower Solution.jpg", "From outside, with the elevator up: the symbols"],
    ["Tower solutions.jpg", "The known answers"],
    ["Tower Rewards.jpg", "Blooming Heart behind the dial door"],
  ]);
  set("p-chimney", [
    "Pull the lever (or shoot one of the root knots): the crystal starts going down. There are lightning fields above and below it: stay between them, touching one kills you.",
    "Root knots block the way halfway and at the bottom: shoot the cores. Break the shock crystals on the railing first, and don't roll towards the railing.",
    "Survive the enemies until the crystal reaches the bottom, then take the Heart Seed (Soulbinder).",
    "Downward Spiral: a root knot halfway down holds it. Shoot it and it falls into a hallway, on a wall you only see from some angles. Easier after the event.",
  ], [
    ["The_Chimney_01.jpg", "The machine with the crystal"],
    ["The_Chimney_04.jpg", "A root knot blocking the way"],
    ["The_Chimney_08.jpg", "The root knot holding the Downward Spiral"],
    ["The_Chimney_11.jpg", "The hallway where it falls"],
    ["The_Chimney_10.jpg", "The Heart Seed at the bottom"],
  ]);
  set("p-moon", null, [
    ["The Moon's Path 02.jpg", "The floor of moon tiles"],
    ["Moon room hint.png", "Follow the moon cycle"],
    ["The Moon's Path solution.jpg", "The routes"],
    ["The Moon's Path 03.jpg", "Fell in? The ladder back up"],
    ["The Moon's Path 05.jpg", "Moon Stone in the room below"],
    ["The Moon's Path 04.jpg", "Mark of the Destroyer at the exit"],
  ]);
  set("p-pillar", null, [
    ["Pillar_Hall_01.jpg", "The Pan statue with the crystals"],
    ["Pillar_Hall_03.jpg", "Drop down to the platform below"],
    ["Pillar_Hall_04.jpg", "The pillars"],
    ["Pillar_Hall_13.jpg", "Map: which plate lowers which pillar"],
    ["Pillar_Hall_08.jpg", "Yellow: ride the pillar up and jump through the wall"],
    ["Pillar_Hall_09.jpg", "Ring of Spirits"],
    ["Pillar_Hall_05.jpg", "Red plate (co-op)"],
    ["Pillar_Hall_06.jpg", "The pillar the second player rides"],
    ["Pillar_Hall_07.jpg", "Pan War Band"],
    ["Pillar_Hall_10.jpg", "The way out"],
  ]);
  set("p-library", null, [
    ["Library_01.jpg", "The hallway with the niches"],
    ["Library_02.jpg", "The hole next to the statue"],
    ["Library_04.jpg", "Burden of the Follower on the bookshelf"],
    ["Library_05.jpg", "The hidden door by the chest"],
    ["Library_07.jpg", "Atrophy"],
    ["Library_08.jpg", "The plate that opens the way out"],
  ]);
  set("p-hidden-chamber", null, [
    ["Hidden Chamber 01.jpg", "The indoor waterfall"],
    ["Hidden Chamber 02.jpg", "Climb up through the fake wall"],
    ["Hidden Chamber 03.jpg", "The flooded room with the two elites"],
    ["Hidden Chamber 04.jpg", "The chest with the Archer's Crest"],
  ]);
  set("p-goddess", null, [
    ["Goddess's_Rest_01.jpg", "The temple with the five fire bowls"],
    ["Goddess's_Rest_04.jpg", "Button 1, before the temple"],
    ["Goddess's_Rest_07.jpg", "The side area with buttons 2 and 3"],
    ["Goddess's_Rest_08.jpg", "Back, and the elevator down"],
    ["Goddess's_Rest_09.jpg", "The lower level"],
    ["Goddess's_Rest_10.jpg", "The corridor to the river"],
    ["Goddess's_Rest_12.jpg", "The small cave"],
    ["Goddess's_Rest_13.jpg", "The illusory wall in the cave"],
    ["Goddess's_Rest_14.jpg", "The bedroom: Bloodless Heart"],
    ["Goddess's_Rest_16.jpg", "Button 4, along the river"],
    ["Goddess's_Rest_17.jpg", "The elevator in the corridor"],
    ["Goddess's_Rest_18.jpg", "Button 5, at the exit"],
    ["Goddess's_Rest_03.jpg", "All bowls lit: the altar door opens"],
    ["Goddess's_Rest_19.jpg", "The bowl"],
  ]);
  const prov = X.puzzles.find((z) => z.id === "p-proving");
  if (!prov.rewards.includes("floodlit-diamond")) prov.rewards.push("floodlit-diamond");
  set("p-proving", [
    "First trial: arrow traps on jumping platforms. Each pressure plate turns off the arrows of the section before it; the last one turns them all off.",
    "Pull the lever at the end to drain the water. Before you go on, climb down into the drained room → Battle Set (guarded by Living Stone enemies).",
    "Second trial (arrows and moving pillars): hold the pressure plate at the back to lower a pillar, then jump on as it rises and through the illusory wall before it hits the ceiling → Floodlit Diamond. The trap map shows which plates fire which arrows.",
    "Third trial, first saw blades: stand on the plate in the middle (crouch between the blades): a secret door opens on the right → The Fractured (Gladiator).",
    "Last saw-blade trial: start it from the plate on the left, but don't take the obvious exit. Run into the corridor on the right instead: a hidden door is open for the same time → Dark Sea Armada Crest.",
  ], [
    ["Proving_Grounds_01.jpg", "First trial: the arrow-trap jumps"],
    ["Proving_Grounds_03.jpg", "The room after draining it"],
    ["Proving_Grounds_04.jpg", "Battle Set"],
    ["Proving Grounds 22.jpg", "Second trial: which plate fires which arrows"],
    ["Proving Grounds 23.jpg", "A route that sets off fewer traps"],
    ["Proving_Grounds_06.jpg", "The way to the plate"],
    ["Proving_Grounds_21.jpg", "Plate, pillar and illusory wall"],
    ["Proving_Grounds_08.jpg", "The illusory wall"],
    ["Proving_Grounds_09.jpg", "Floodlit Diamond"],
    ["Proving_Grounds_11.jpg", "Third trial: the safe spot on the middle plate"],
    ["Proving_Grounds_12.jpg", "The secret door to The Fractured"],
    ["Proving_Grounds_17.jpg", "Last trial: the corridor with the hidden door"],
    ["Proving_Grounds_18.jpg", "From the plate to the hidden door"],
    ["Proving_Grounds_19.jpg", "Dark Sea Armada Crest"],
  ]);
  set("p-red-throne", [
    "Get the Seal of the Empress: accept the Empress's task, beat the Corruptor, and answer her respectfully when you come back.",
    "Wear it and go into the library on the left side of the courtyard.",
    "A secret door opens → Ford's Scattergun in the room below.",
  ], [
    ["Red Throne 04.jpg", "The library"],
    ["Red Throne 05.jpg", "The secret door, open with the seal worn"],
    ["Red Throne 06.jpg", "Ford's Scattergun"],
  ]);
  set("p-doe", null, [
    ["Shrine of the Doe 02.jpg", "The Red Doe statue"],
    ["Shrine of the Doe 03.jpg", "Token of Favor on its pedestal"],
    ["Shrine of the Doe 04.jpg", "With the Red Doe Sigil worn: the hidden way down"],
    ["Shrine of the Doe 05.jpg", "Cervine Keepsake"],
  ]);
})();
