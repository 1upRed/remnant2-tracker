// Losomn — Remnant 2 world data
// ------------------------------------------------------------------
// Structure (same for every world file in data/worlds):
//   world       – id, name, description
//   storylines  – the campaign/adventure variants of this world
//   locations   – zones, dungeons, events, special places
//   choices     – decisions that lock out rewards for the rest of a run
//                 alsoLocs: places that must also be in the run for the choice to exist (like a world boss that drops the item it's about).
//                 after: an item id. The choice only shows once you have it (or a choice in this run gives it).
//                 Places that are always reachable (Ward 13, random drops) don't make a choice show up on their own.
//   items       – collectibles shown in the checklist
//
// Item sources:  { loc, how, steps[], needs[itemIds], comesWith, mats[], craft, choice, alsoLocs[], anyLocs[] }
//   atKill – only during the boss fight at loc (no hit, wearing something): gone once the save says that boss is beaten
//   alsoLocs – other places that must all be in the same run (where the quest items for it are)
//   anyLocs  – at least one of these places must be in the same run
//   inside   – for an event: only when it rolled inside one of these dungeons (insideName says it in words)
//   loc     – location id where it is obtained
//   needs   – other checklist items you must own first
//   comesWith – built-in mod: you get it together with this weapon
//   mats    – crafting materials / quest items involved (text only)
//   choice  – "choiceId:optionId" when this source depends on a run choice
// verify: true marks entries the wikis were unclear about. Check in-game and
// edit freely, then remove the flag.
// dlc: "base" | "tak" (The Awakened King)
// ------------------------------------------------------------------

const MCCABE = "Ava McCabe, Ward 13";

module.exports = {
  world: {
    id: "losomn",
    name: "Losomn",
    blurb: "The Dran city fused with the Fae realm. Two base storylines and The Awakened King DLC storyline.",
  },

  storylines: [
    {
      id: "asylum",
      name: "The Nightweaver",
      dlc: "base",
      start: "morrow-parish",
      blurb: "Dran side. Collect the Stone-Carved Dolls in Morrow Parish, enter the dream asylum and face the Nightweaver.",
      zones: ["morrow-parish", "forsaken-quarter", "nimues-retreat", "tormented-asylum"],
      worldBoss: "The Nightweaver",
      worldEvents: ["oracles-refuge", "hewdas-clock", "briellas-garden"],
    },
    {
      id: "imposter",
      name: "The Imposter King",
      dlc: "base",
      start: "beatific-palace",
      blurb: "Fae side. Get the Magic Quill, collect both mural pieces and choose: kill Faelin or Faerin.",
      zones: ["beatific-palace", "ironborough", "malefic-palace", "brocwithe-quarter", "nimues-retreat", "beatific-gallery", "malefic-gallery"],
      worldBoss: "Faelin or Faerin (your choice)",
      worldEvents: ["oracles-refuge", "hewdas-clock", "briellas-garden"],
    },
    {
      id: "otk",
      name: "The One True King",
      dlc: "tak",
      start: "forlorn-coast",
      blurb: "The Awakened King DLC. The King is awake and Nimue is chained. Side with him, betray him, or fight him outright.",
      zones: ["forlorn-coast", "palace-otk", "chamber-faithless", "ethereal-manor"],
      worldBoss: "The One True King",
      worldEvents: [],
    },
  ],

  // kind: zone | world-boss | boss | side | world-event | event | special | random | ward13
  // storylines: which storylines it can appear in ("any" = all Losomn runs)
  locations: [
    // ---- fixed story zones ----
    { id: "morrow-parish", name: "Morrow Parish", kind: "zone", storylines: ["asylum"], blurb: "Starting zone of the Nightweaver storyline. The Asylum (Morrow Sanatorium) is here." },
    { id: "forsaken-quarter", name: "Forsaken Quarter", kind: "zone", storylines: ["asylum"], blurb: "Second zone. Holds the Fae Palace boss dungeon of this storyline." },
    { id: "tormented-asylum", name: "Tormented Asylum", kind: "world-boss", storylines: ["asylum"], blurb: "Dream version of the asylum, entered with the Soulkey Tribute. World boss: The Nightweaver." },
    { id: "nimues-retreat", name: "Nimue's Retreat", kind: "zone", storylines: ["asylum", "imposter"], blurb: "Nimue's home. She converts quest items into gear here and can be found sleeping." },
    { id: "retreats-horizon", name: "Retreat's Horizon", kind: "special", within: "nimues-retreat", storylines: ["asylum", "imposter"], blurb: "Dream world reached by using Nimue's Dream. Anamy's Echo glows at the far end." },
    { id: "nightweavers-web", name: "Nightweaver's Web", kind: "special", within: "nimues-retreat", storylines: ["asylum", "imposter"], verify: true, blurb: "A strange web that accepts offerings and gives something back. Where it appears depends on the storyline." },
    { id: "beatific-palace", name: "Beatific Palace", kind: "zone", storylines: ["imposter"], blurb: "Starting zone of the Imposter King storyline (Palace Courtyard). The Jester gives the Magic Quill." },
    { id: "ironborough", name: "Ironborough", kind: "zone", storylines: ["imposter"], blurb: "Dran district reached through the magic door in the library. Holds the Dran boss dungeon." },
    { id: "malefic-palace", name: "Malefic Palace", kind: "zone", storylines: ["imposter"], blurb: "The Shaed mirror of the palace. Card Player, Faerin Mural Piece." },
    { id: "brocwithe-quarter", name: "Brocwithe Quarter", kind: "zone", storylines: ["imposter"], blurb: "Optional zone through the hidden hallway towards Nimue's Retreat." },
    { id: "beatific-gallery", name: "Beatific Gallery", kind: "world-boss", storylines: ["imposter"], blurb: "Faelin waits here." },
    { id: "malefic-gallery", name: "Malefic Gallery", kind: "world-boss", storylines: ["imposter"], blurb: "Faerin waits here." },
    { id: "forlorn-coast", name: "Forlorn Coast", kind: "zone", storylines: ["otk"], blurb: "Start of The Awakened King. Bells, the Ragged Poppet, Leywise the scribe." },
    { id: "palace-otk", name: "Palace of the One True King", kind: "zone", storylines: ["otk"], blurb: "The King's palace. Nimue is chained in a tower nearby." },
    { id: "chamber-faithless", name: "Chamber of the Faithless", kind: "world-boss", storylines: ["otk"], blurb: "Throne room of The One True King." },
    { id: "ethereal-manor", name: "Ethereal Manor", kind: "event", dlc: "tak", injectable: true, storylines: ["asylum", "imposter", "otk"], blurb: "Injectable in Cotton's Kiln, Butcher's Quarter, Sunken Haunt or the Derelict Lighthouse. Escaping with a Liquid Escape also starts the Dranception: the way to the Occult Vessel for Anguish." },
    { id: "forgotten-null", name: "Forgotten Null", kind: "special", within: "lurking-dran", storylines: ["otk"], blurb: "Reached with Dran's Dream, the last step of the Dranception. The Occult Vessel lies on the shore next to a sitting Dran." },

    // ---- world events (one per base run) ----
    { id: "oracles-refuge", name: "Oracle's Refuge", kind: "world-event", storylines: ["asylum", "imposter"], blurb: "The Dran Oracle asks you to find the lost Dran children." },
    { id: "hewdas-clock", name: "Hewdas Clock", kind: "world-event", storylines: ["asylum", "imposter"], blurb: "Clock tower event. Adds Lemark District as an extra side dungeon." },
    { id: "briellas-garden", name: "Briella's Garden", kind: "world-event", storylines: ["asylum", "imposter"], blurb: "The Huntress hunts here. She can be found sleeping." },
    { id: "briellas-reverie", name: "Briella's Reverie", kind: "special", within: "briellas-garden", storylines: ["asylum", "imposter"], blurb: "The Huntress's dream, reached with the Huntress's Dream." },

    // ---- boss dungeons (random pool) ----
    { id: "great-sewers", name: "The Great Sewers", kind: "boss", storylines: ["asylum", "imposter"], biome: "Losomn Sewers", blurb: "Boss: Bloat King." },
    { id: "cottons-kiln", name: "Cotton's Kiln", kind: "boss", storylines: ["asylum", "imposter"], biome: "Burning City", blurb: "Boss: Gwendil, The Unburnt." },
    { id: "sunken-haunt", name: "Sunken Haunt", kind: "boss", dlc: "tak", storylines: ["asylum", "imposter", "otk"], biome: "Burning City", blurb: "Boss: Sunken Witch." },
    { id: "gilded-chambers", name: "Gilded Chambers", kind: "boss", storylines: ["asylum", "imposter"], biome: "Fae Palace", blurb: "Boss: The Red Prince, who demands a tribute of 3 Crimson King Coins (dropped by teleporting Fae in this dungeon)." },
    { id: "shattered-gallery", name: "Shattered Gallery", kind: "boss", storylines: ["asylum", "imposter"], biome: "Fae Palace", blurb: "Boss: Magister Dullain." },
    { id: "glistering-cloister", name: "Glistering Cloister", kind: "boss", dlc: "tak", storylines: ["asylum", "imposter", "otk"], biome: "Fae Palace", blurb: "Boss: Bruin, Blade of the King. Mirror puzzle inside." },

    // ---- side dungeons (random pool) ----
    { id: "council-chamber", name: "Council Chamber", kind: "side", storylines: ["asylum", "imposter"], biome: "Fae Palace", blurb: "The Fae Council Event: find out who conspired against the King." },
    { id: "great-hall", name: "The Great Hall", kind: "side", storylines: ["asylum", "imposter"], biome: "Fae Palace", blurb: "The Feast Event with the Feast Master." },
    { id: "postulants-parlor", name: "Postulant's Parlor", kind: "side", storylines: ["asylum", "imposter"], biome: "Fae Palace", blurb: "The Postulant Event." },
    { id: "harvesters-reach", name: "Harvester's Reach", kind: "side", storylines: ["asylum", "imposter"], biome: "Losomn Sewers", blurb: "Riewen asks you to recover his late wife's anklet. Aberration: Barghest the Vile." },
    { id: "butchers-quarter", name: "Butcher's Quarter", kind: "side", storylines: ["asylum", "imposter"], biome: "Burning City", blurb: "Side dungeon. Check for injectable events." },
    { id: "tillers-rest", name: "Tiller's Rest", kind: "side", storylines: ["asylum", "imposter"], biome: "Losomn Sewers", blurb: "Side dungeon. Check for injectable events." },
    { id: "lemark-district", name: "Lemark District", kind: "side", within: "hewdas-clock", storylines: ["asylum", "imposter"], biome: "Burning City", blurb: "Only appears when Hewdas Clock is the world event. Holds the clock that tells you the code." },
    { id: "derelict-lighthouse", name: "Derelict Lighthouse", kind: "side", dlc: "tak", storylines: ["asylum", "imposter", "otk"], biome: "Burning City", blurb: "Locked lighthouse that opens with the Lighthouse Key." },
    { id: "forgotten-commune", name: "The Forgotten Commune", kind: "side", dlc: "tak", storylines: ["asylum", "imposter", "otk"], biome: "Losomn Sewers", blurb: "Two Befouled Altars. Aberration: Cursed Wretch." },
    { id: "walk-remembrance", name: "Walk of Remembrance / Pathway of the Fallen", kind: "side", dlc: "tak", storylines: ["asylum", "imposter", "otk"], biome: "Fae Palace", blurb: "Has a Medallion room." },

    // ---- injectable events (can show up in many zones) ----
    { id: "burning-event", name: "The Burning Event", kind: "event", storylines: ["asylum", "imposter"], blurb: "A Dran man is trapped in a fire." },
    { id: "flames-event", name: "The Flames Event", kind: "event", storylines: ["asylum", "imposter"], blurb: "Blue and white flames. Pick one." },
    { id: "statues-event", name: "The Statues Event", kind: "event", storylines: ["asylum", "imposter"], blurb: "Inside a Fae Palace dungeon. In the bright Golden Halls (Gilded Chambers, Council Chamber, Glistering Cloister) the Plain Ribbon becomes the Golden Ribbon, in the dark Shaed (Shattered Gallery, The Great Hall, Pathway of the Fallen) the Silver Ribbon." },
    { id: "executioner-event", name: "The Executioner Event", kind: "event", storylines: ["asylum", "imposter"], blurb: "Aberration: The Executioner. Has a secret path." },
    { id: "grime-crawler-event", name: "Grime Crawler Event", kind: "event", storylines: ["asylum", "imposter"], blurb: "A giant Grime Crawler." },
    { id: "man-in-sewers", name: "The Man in the Sewers", kind: "event", storylines: ["asylum", "imposter"], blurb: "Sewer event with a ghostly man." },
    { id: "monster-drain", name: "Bone Harvester's Lair (streets)", kind: "event", storylines: ["asylum", "imposter"], blurb: "In the streets of Morrow Parish or Ironborough. Walk up to the large sewer grates: at two of them an albino Bone Harvester grabs you and drags you into its lair. Let it: don't dodge or walk away, and don't wear the Bloodless Heart. Touching a World Stone or entering another area first makes it miss. Miss both grates and the lair stays closed this run. In co-op, everyone has to die when one of you is grabbed." },
    { id: "harvester-lair-sewer", name: "Bone Harvester's Lair (sewers)", kind: "event", storylines: ["asylum", "imposter"], blurb: "In The Great Sewers or Tiller's Rest. Walk up to the large sewer grates: at two of them an albino Bone Harvester grabs you and drags you into its lair. Let it: don't dodge or walk away, and don't wear the Bloodless Heart. Touching a World Stone or entering another area first makes it miss. Miss both grates and the lair stays closed this run. In co-op, everyone has to die when one of you is grabbed." },
    { id: "flooding-sewers", name: "Flooding Sewers", kind: "event", storylines: ["asylum", "imposter"], blurb: "Sewer event with rising water." },
    { id: "fae-hunting-party", name: "Fae Hunting Party", kind: "event", storylines: ["asylum", "imposter"], blurb: "A Fae hunting party left something behind." },
    { id: "locked-safe", name: "Locked Safe", kind: "event", storylines: ["asylum", "imposter"], blurb: "Find the code, open the safe." },
    { id: "rookery", name: "The Rookery", kind: "event", storylines: ["asylum", "imposter"], blurb: "Bird-filled event room." },
    { id: "burnt-tree", name: "The Burnt Tree", kind: "event", storylines: ["asylum", "imposter"], blurb: "Injectable event." },
    { id: "frame-event", name: "The Frame Event", kind: "event", storylines: ["asylum", "imposter"], blurb: "Painting/frame puzzle." },
    { id: "feast-event", name: "The Feast Event", kind: "event", within: "great-hall", storylines: ["asylum", "imposter"], blurb: "Part of The Great Hall." },
    { id: "lurking-dran", name: "Lurking Dran Event", kind: "event", dlc: "tak", storylines: ["otk"], blurb: "DLC event that opens Forgotten Null." },

    // ---- always available ----
    { id: "random-drop", name: "Random world drop", kind: "random", storylines: ["asylum", "imposter", "otk"], blurb: "Random sparkly pickups anywhere in Losomn. Keep exploring every corner." },
    { id: "ward13", name: "Ward 13", kind: "ward13", storylines: ["asylum", "imposter", "otk"], blurb: "Hub. McCabe crafts, Wallace makes engrams, Brabus and Rigs sell gear." },
  ],

  // Decisions that can't be undone in a run. Items in the other options
  // become locked until you reroll / start a new adventure.
  choices: [
    {
      id: "c-nightweaver", locs: ["tormented-asylum"], title: "How you kill the Nightweaver",
      blurb: "Her drop depends on her heart. Destroy it during phase 1 and kill her while it is still destroyed for the alternate drop. If her grab lands, she takes her heart back.",
      options: [
        { id: "normal", label: "Normal kill", gives: ["nightfall", "dreadwalker"], text: "Drops Cursed Dream Silks → Nightfall (long gun)." },
        { id: "alt", label: "Alternate kill (destroy her heart)", gives: ["nightshade", "beyond-the-veil"], text: "Drops Nightweaver's Finger → Nightshade (melee)." },
      ],
    },
    {
      id: "c-imposter", locs: ["beatific-gallery", "malefic-gallery"], title: "Faelin or Faerin",
      blurb: "You can only kill one twin per run. Talk to the survivor afterwards for their sigil.",
      options: [
        { id: "faelin", label: "Kill Faelin (Beatific Gallery)", gives: ["deceit", "ouroboros", "faerins-sigil"], text: "Imposter's Heart → Deceit. Faerin gives Faerin's Sigil." },
        { id: "faerin", label: "Kill Faerin (Malefic Gallery)", gives: ["godsplitter", "fracture", "faelins-sigil"], text: "Melded Hilt → Godsplitter. Faelin gives Faelin's Sigil." },
      ],
    },
    {
      id: "c-redprince", locs: ["gilded-chambers"], title: "Red Prince: tribute or fight",
      blurb: "He demands 3 Crimson King Coins. Paying skips the fight. Refusing starts the fight.",
      options: [
        { id: "tribute", label: "Pay the tribute", gives: ["blood-draw", "crimson-guard-set"], text: "Bloody Steel Splinter → Blood Draw mod. (You get killed in a cutscene. Not in Hardcore!) Also step 1 of the Crimson Guard set." },
        { id: "fight", label: "Fight him", gives: ["firestorm", "crown-red-prince"], text: "Forlorn Fragment → Firestorm mod + a trait point. Kill him with the Assassin's Dagger for his Crown." },
      ],
    },
    {
      id: "c-burning", locs: ["burning-event"], title: "The man in the fire",
      options: [
        { id: "save", label: "Save him", gives: ["dran-memento"], text: "Dran Memento ring." },
        { id: "leave", label: "Let him burn", gives: ["shadeskin"], text: "Shadeskin trait." },
      ],
    },
    {
      id: "c-wisp", locs: ["man-in-sewers"], title: "Keep the Spirit Wisp Amulet or give it away",
      blurb: "The wisp isn't something you carry: it possesses you, and back at the grate it drops as the Spirit Wisp Amulet. The man wants that amulet and gives you the Outcast Ring for it (he destroys the amulet). Already own a Spirit Wisp Amulet? Leave the new one on the ground, give him yours, then pick up the new one: you keep both (tested in game).",
      options: [
        { id: "keep", label: "Keep the amulet", gives: ["spirit-wisp-amulet"], text: "Spirit Wisp Amulet." },
        { id: "give", label: "Give it to the man", gives: ["outcast-ring"], text: "Outcast Ring. The amulet is gone." },
      ],
    },
    {
      id: "c-flames", locs: ["flames-event"], title: "Blue or white flames",
      options: [
        { id: "blue", label: "Blue flames", gives: ["black-pawn-stamp"], text: "Black Pawn Stamp." },
        { id: "white", label: "White flames", gives: ["white-pawn-stamp"], text: "White Pawn Stamp." },
      ],
    },
    {
      id: "c-anklet", locs: ["harvesters-reach", "nightweavers-web"], title: "What to do with Dria's Anklet",
      blurb: "Barghest drops Dria's Anklet. You only get one.",
      options: [
        { id: "riewen", label: "Give it to Riewen", gives: ["ring-of-grace"], text: "Ring of Grace." },
        { id: "web", label: "Feed it to the Nightweaver's Web", gives: ["ring-of-retribution"], text: "Ring of Retribution." },
      ],
    },
    {
      id: "c-huntress", locs: ["briellas-garden"], title: "Huntress: order matters",
      blurb: "Kill her in the waking world before you take her dream and the dream reward is gone for this run.",
      options: [
        { id: "dream-first", label: "Dream first (Dreamcatcher), then real fight", gives: ["huntress-spear", "athibar", "familiar"], text: "Sacred Hunt Feather in Briella's Reverie, then Venerated Spearhead when you kill her for real." },
        { id: "kill-first", label: "Just kill her", gives: ["huntress-spear", "athibar"], text: "Only the Venerated Spearhead." },
      ],
    },
    {
      id: "c-council", locs: ["council-chamber"], title: "Fae Council: the Assassin Dagger as evidence", verify: true,
      blurb: "Presenting the Assassin Dagger as evidence takes it from your inventory. That dagger is what Nimue turns into the Assassin's Dagger.",
      options: [
        { id: "present", label: "Present the dagger as evidence", gives: ["ornate-blade"], text: "Correct accusation → Ornate Blade. Dagger is gone." },
        { id: "keep", label: "Keep the dagger", gives: ["assassins-dagger", "bloodthirst", "crown-red-prince"], text: "Take it to Nimue for the Assassin's Dagger (needed for the Crown of the Red Prince)." },
      ],
    },
    {
      id: "c-otk-ending", locs: ["chamber-faithless", "palace-otk"], title: "The King's offer",
      blurb: "The One True King asks you to kill Nimue. Three ways it can go.",
      options: [
        { id: "fight-now", label: "Refuse and fight him right away", gives: ["jewel-of-the-beholden"], text: "Jewel of the Beholden ring.", verify: true },
        { id: "kill-nimue", label: "Accept and kill Nimue (Rod of Retribution)", gives: ["broken-heart"], text: "Broken Heart relic. Nimue stays dead this run." },
        { id: "spare-nimue", label: "Accept, then spare Nimue and kill the King", gives: ["gift-of-the-unbound"], text: "Nimue's Vow → kill King → Nimue's Blood-Marred Vow → give to Nimue → Gift of the Unbound." },
      ],
    },
    {
      id: "c-otk-mallet", locs: ["chamber-faithless"], title: "The King's mallet",
      options: [
        { id: "intact", label: "Keep his mallet intact", gives: ["monarch", "chain-of-command"], text: "Agony Spike → Monarch (long gun)." },
        { id: "destroy", label: "Destroy his mallet before the kill", gives: ["wrathbringer", "awakening"], text: "Tormentor's Pommel → Wrathbringer (melee)." },
      ],
    },
  ],

  // Puzzles: solutions shown on the location they belong to.
  // { id, loc, title, rewards[itemIds], steps[], tip, varies (solution differs per run), coop, wiki }
  puzzles: [
    { id: "p-clock", loc: "hewdas-clock", title: "Hewdas Clock & the Lemark District clock", rewards: ["time-lapse"], wiki: "Lemark+District",
      steps: ["Climb the Hewdas Clock tower, start the lift and note the time on the clock face.",
        "Go to Lemark District and find the clockmaker's house (a room full of clocks, below one of the homes).",
        "Set the hands of the big wall clock to that time. Most players report 7:13. If that doesn't work, copy what the Hewdas Clock shows.",
        "The wall clock opens: take the Clockwork Pinion from the table.",
        "Back at the top of the tower, put the Pinion in the gears and pull the lever next to the chest → Broken Timepiece (Time Lapse mod at McCabe)."],
      tip: "The Clockwork Pinion is also wanted by Spark (Dark Horizon) for Timekeeper's Forfeit. Using it in the tower spends it." },
    { id: "p-mirror", loc: "glistering-cloister", title: "The Mirror Hall", rewards: ["shaed-stone"], wiki: "The+Mirror+Hall",
      steps: ["Find the square room with a mirror floor (also appears in Gilded Chambers, Shattered Gallery and Pathway of the Fallen).",
        "Look into the floor mirror: one pillar shows a golden vase in the reflection that isn't there in real life.",
        "Aim at the real pillar where the vase should be and shoot it. An invisible vase breaks and the ring drops."] },
    { id: "p-council", loc: "council-chamber", title: "The Fae Council: find the traitor", rewards: ["ornate-blade", "assassins-seal"], varies: true, wiki: "The+Fae+Council+Event",
      steps: ["You need the Magic Quill (Jester, Beatific Palace) to open the marked doors.",
        "Talk to the three councilors; they ask you for evidence.",
        "Go to the Council Tribunal (the mirrored version) and set it up the same way as the real chamber; the big door behind the seats opens to the throne room.",
        "Jump to the ledge behind the King's throne: Assassin's Seal ring and the Assassin Dagger.",
        "Inspect the dagger: the colour of its jewel matches the guilty councilor. Accuse them.",
        "Wrong accusation = fight with the Council (Fae Protector Signet)."],
      tip: "The guilty councilor is different every run, always check the jewel. Presenting the dagger as evidence uses it up (see the choice card)." },
    { id: "p-flames", loc: "flames-event", title: "The Flames (torch) puzzle", rewards: ["black-pawn-stamp", "white-pawn-stamp"], varies: true, wiki: "The+Flames+Event",
      steps: ["The hall has five torches on each wall, some blue/purple, some white.",
        "Shooting a torch flips its colour AND the colour of its neighbours.",
        "Make all ten torches the same colour. The door at the end opens.",
        "All blue → Black Pawn Stamp. All white → White Pawn Stamp. You can't switch once the door is open."] },
    { id: "p-statues", loc: "statues-event", title: "The Fae statues and the Plain Ribbon", rewards: ["golden-ribbon", "silver-ribbon"], wiki: "The+Statues+Event",
      steps: ["Find the Plain Ribbon (a corpse in the Gilded Chambers, or a mine in the Great Hall).",
        "Tie it to the hands of the two Fae statues holding hands.",
        "Leave the area and come back later: Golden Ribbon in a light (Golden Halls) palace, Silver Ribbon in a dark (Shaed) one."],
      tip: "If nothing happens, finish more of the story (some players needed the Imposter quest done) and check again." },
    { id: "p-card-jester", loc: "malefic-palace", title: "The Card Jester", rewards: ["one-eyed-joker-idol", "misfortune", "catalogers-jewel"], wiki: "Card+Jester",
      steps: ["The Jester shows a card, shuffles five cards and throws them at the walls as doors. Follow the right card.",
        "Joker card (only sometimes in the deck) → One-Eyed Joker Idol.",
        "Devil card → aberration Firth: The Oathkeeper → Misfortune mutator.",
        "Sad faces → just enemies.",
        "Mask card → Faerin Mural Piece. This ENDS the game, so take the Joker and Devil first.",
        "Cataloger's Jewel: put both mural pieces in the mask mural, use the lever to switch to the Beatific Palace and open the room that matches the Card Player's room."] },
    { id: "p-postulant", loc: "postulants-parlor", title: "The Postulant's board game", rewards: ["royal-hunting-bow", "fae-royal-set", "game-masters-pride"], coop: true, wiki: "Postulant+Event",
      steps: ["It's tic-tac-toe with moving pieces: get three white pieces in a row.",
        "Each loss gives a stack of Cursed (the Hex Ward ring prevents it).",
        "A winning line opens the door behind the Postulant → Royal Hunting Bow.",
        "Where your pieces stand also opens doors around the parlor: Fae Royal Set in the top-right room.",
        "Game Master's Pride (bottom-left room) needs a second player: you hold the board position while they pass the first door, then move the bottom-left piece away for the second door."] },
    { id: "p-safe", loc: "morrow-parish", title: "Asylum safe", rewards: ["double-barrel"], steps: ["Find the safe inside the asylum.", "Code: 2971."] },
  ],
  items: [
    // =============================== WEAPONS ===============================
    { id: "nightfall", name: "Nightfall", type: "weapon", sub: "Long Gun", dlc: "base",
      sources: [{ loc: "tormented-asylum", how: "Craft from Cursed Dream Silks (Nightweaver, normal kill)", choice: "c-nightweaver:normal", mats: ["Cursed Dream Silks"], craft: MCCABE,
        steps: ["Give the 3 Stone-Carved Dolls to the Head Doctor in the asylum basement → Nightweaver Stone Doll.", "Finish the Fae Palace boss dungeon of this storyline and pick up the Soulkey Tribute.", "Offer the Soulkey Tribute at the web downstairs in Morrow Parish to enter the Tormented Asylum.", "Kill the Nightweaver normally.", "Craft Nightfall at McCabe."] }] },
    { id: "nightshade", name: "Nightshade", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "tormented-asylum", how: "Craft from Nightweaver's Finger (alternate kill)", choice: "c-nightweaver:alt", mats: ["Nightweaver's Finger", "7 Lumenite Crystal", "1000 Scrap"], craft: MCCABE,
        steps: ["Reach the Nightweaver (same route as Nightfall).", "Phase 1: shoot her heart when she pulls it out and destroy it.", "Phase 2: dodge her grab. If it lands, she takes her heart back.", "Kill her while her heart is still destroyed → Nightweaver's Finger.", "Craft Nightshade at McCabe."] }] },
    { id: "dreamcatcher", name: "Dreamcatcher", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "nightweavers-web", how: "Offer the Nightweaver Stone Doll to the web", mats: ["Nightweaver Stone Doll"],
        steps: ["Find the 3 Stone-Carved Dolls around the Morrow Parish asylum.", "Give them to the Head Doctor (locked cell in the basement) → Nightweaver Stone Doll.", "In the dream version of the asylum, offer the Stone Doll to the web in the Head Doctor's cell → Dreamcatcher."] }] },
    { id: "double-barrel", name: "Double Barrel", type: "weapon", sub: "Hand Gun", dlc: "base",
      sources: [{ loc: "morrow-parish", how: "Safe inside the asylum (code 2971)", steps: ["Inside the Morrow Parish asylum, find the safe.", "Enter code 2971."] }] },
    { id: "bone-chopper", name: "Bone Chopper", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "great-hall", how: "After the Feast Event, take the small lift to a room", steps: ["Complete the Feast Event in The Great Hall.", "Use the small lift and loot the room."] }] },
    { id: "ornate-blade", name: "Ornate Blade", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "council-chamber", how: "Accuse the correct conspirator at the Fae Council", choice: "c-council:present", steps: ["Gather evidence in the Council Chamber.", "Accuse the right conspirator."] }] },
    { id: "ornate-flail", name: "Ornate Flail", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "frame-event", how: "Reward from the Frame Event" }] },
    { id: "royal-hunting-bow", name: "Royal Hunting Bow", type: "weapon", sub: "Long Gun", dlc: "base",
      sources: [{ loc: "postulants-parlor", how: "Complete the Postulant Event" }] },
    { id: "meridian", name: "Meridian", type: "weapon", sub: "Hand Gun", dlc: "base",
      sources: [{ loc: "flooding-sewers", how: "Found during the Flooding Sewers event" }] },
    { id: "rune-pistol", name: "Rune Pistol", type: "weapon", sub: "Hand Gun", dlc: "base", verify: true,
      sources: [{ loc: "nightweavers-web", how: "Offer a Ravenous Medallion to the web, then craft at Nimue", mats: ["Ravenous Medallion", "Decrepit Rune"], craft: "Nimue",
        steps: ["Find a Ravenous Medallion (Fae Palace locations, Golden Halls variant).", "Offer it to the Nightweaver's Web → Decrepit Rune.", "Craft the Rune Pistol at Nimue."] }] },
    { id: "crescent-moon", name: "Crescent Moon", type: "weapon", sub: "Long Gun", dlc: "base",
      sources: [{ loc: "retreats-horizon", how: "Anamy's Echo, from Nimue's dream", needs: ["dreamcatcher"], mats: ["Nimue's Dream", "Anamy's Echo", "7 Lumenite Crystal", "1000 Scrap"], craft: MCCABE,
        steps: ["Equip the Dreamcatcher.", "Go to Nimue's Retreat. If Nimue isn't asleep, travel away and back until she is.", "Hit sleeping Nimue with the Dreamcatcher → Nimue's Dream.", "Use the dream (at the worldstone) → Retreat's Horizon.", "Walk to the glowing blue crystal → Anamy's Echo.", "Craft Crescent Moon at McCabe."] }] },
    { id: "deceit", name: "Deceit", type: "weapon", sub: "Long Gun", dlc: "base",
      sources: [{ loc: "beatific-gallery", how: "Kill Faelin → Imposter's Heart", choice: "c-imposter:faelin", mats: ["Imposter's Heart"], craft: MCCABE,
        steps: ["Get the Magic Quill from the Jester.", "Collect the Faelin and Faerin Mural Pieces.", "Use them on the ornate door.", "Fight Faelin in the Beatific Gallery.", "Craft Deceit at McCabe."] }] },
    { id: "godsplitter", name: "Godsplitter", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "malefic-gallery", how: "Kill Faerin → Melded Hilt", choice: "c-imposter:faerin", mats: ["Melded Hilt", "7 Lumenite Crystal", "650 Scrap"], craft: MCCABE,
        steps: ["Same route as Deceit, but fight Faerin in the Malefic Gallery.", "Craft Godsplitter at McCabe."] }] },
    { id: "assassins-dagger", name: "Assassin's Dagger", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "council-chamber", how: "Assassin Dagger (quest item) from the Council Chamber, Nimue converts it", choice: "c-council:keep", mats: ["Assassin Dagger (Teal, Red or Purple Jewel)"], craft: "Nimue",
        steps: ["In the Council Chamber, open the newly unlocked chamber.", "Jump to the ledge behind the King's throne (Assassin's Seal ring is here too) and grab the Assassin Dagger.", "Do NOT present it as evidence at the Council.", "Bring it to Nimue to turn it into the melee weapon."] }] },
    { id: "huntress-spear", name: "Huntress Spear", type: "weapon", sub: "Melee", dlc: "base",
      sources: [{ loc: "briellas-garden", how: "Kill the Huntress in the waking world → Venerated Spearhead", mats: ["Venerated Spearhead", "7 Lumenite Crystal", "650 Scrap"], craft: MCCABE,
        steps: ["If you also want the Familiar mod, do the dream fight first (see Familiar).", "Kill the Huntress in Briella's Garden → Venerated Spearhead.", "Craft at McCabe."] }] },
    { id: "abyssal-hook", name: "Abyssal Hook", type: "weapon", sub: "Melee", dlc: "tak",
      sources: [{ loc: "forlorn-coast", how: "In the sewer beneath the well near the Drowned Wen checkpoint, guarded by a Bone Harvester and an albino one" }] },
    { id: "anguish", name: "Anguish", type: "weapon", sub: "Hand Gun", dlc: "tak",
      sources: [{ loc: "forgotten-null", how: "Craft with the Occult Vessel from the Dranception: talk to the Dran in six places without dying", mats: ["Occult Vessel"], craft: MCCABE, steps: [
        "Losomn: escape the Ethereal Manor with a Liquid Escape (to the Consecrated Throne). From now on, don't die, or you start over.",
        "Ward 13: talk to the Dran near the gate to the Old Ward.",
        "Yaesha, The Red Throne: enter the building on the right and follow the hallway to the Dran at the end.",
        "The Labyrinth, Fractured Ingress: the Dran on the bridge above the large portal.",
        "N'Erud: Tal Ratha's Refuge, entered from the Eon Vault. The Dran is in the room before the fight.",
        "Root Earth, Ashen Wasteland: the Dran by the checkpoint past the trainyard.",
        "Losomn, Tormented Asylum: the Dran in the corner gives you Dran's Dream.",
        "Use Dran's Dream (in your Campaign) to reach the Forgotten Null and take the Occult Vessel. McCabe makes Anguish from it.",
      ] }] },
    { id: "monarch", name: "Monarch", type: "weapon", sub: "Long Gun", dlc: "tak",
      sources: [{ loc: "chamber-faithless", how: "Kill the One True King with his mallet intact → Agony Spike", choice: "c-otk-mallet:intact", mats: ["Agony Spike"], craft: MCCABE }] },
    { id: "wrathbringer", name: "Wrathbringer", type: "weapon", sub: "Melee", dlc: "tak",
      sources: [{ loc: "chamber-faithless", how: "Destroy the King's mallet, then kill him → Tormentor's Pommel", choice: "c-otk-mallet:destroy", mats: ["Tormentor's Pommel"], craft: MCCABE }] },
    { id: "ritualist-scythe", name: "Ritualist Scythe", type: "weapon", sub: "Melee", dlc: "tak",
      sources: [{ loc: "forgotten-commune", how: "Kill both Befouled Altars, combine Scythe Blade + Scythe Hilt", mats: ["Scythe Blade", "Scythe Hilt"],
        steps: ["First Befouled Altar: path left of the checkpoint, level below the big platform.", "Second Befouled Altar: further up, at the back of the area.", "Combine the Blade and Hilt."] }] },
    { id: "sparkfire-shotgun", name: "Sparkfire Shotgun", type: "weapon", sub: "Long Gun", dlc: "tak", verify: true,
      sources: [{ loc: "ward13", how: "Crafted by Rigs (DLC)", craft: "Rigs, Ward 13" }] },
    { id: "steel-scythe", name: "Steel Scythe", type: "weapon", sub: "Melee", dlc: "tak",
      sources: [{ loc: "ward13", how: "Buy from Brabus (after owning the DLC)", craft: "Brabus, Ward 13" }] },

    // =============================== ARMOR ===============================
    { id: "academics-set", name: "Academic's Set", type: "armor", dlc: "base", img: "Academic's_Hat.png",
      sources: [{ loc: "harvester-lair-sewer", how: "On a body in the Bone Harvester's lair (the sewer one)" }] },
    { id: "fae-royal-set", name: "Fae Royal Set", type: "armor", dlc: "base", img: "Fae_Royal_Headpiece.png",
      sources: [{ loc: "postulants-parlor", how: "Armor stand in the northeast room" }] },
    { id: "crown-red-prince", name: "Crown of the Red Prince", type: "armor", dlc: "base",
      sources: [{ loc: "gilded-chambers", how: "Land the killing blow on the Red Prince with the Assassin's Dagger", needs: ["assassins-dagger"], choice: "c-redprince:fight",
        steps: ["Get the Assassin's Dagger first (Council Chamber → Nimue).", "Refuse the Red Prince's tribute.", "Get him low, swap to the Assassin's Dagger, finish him with it. In co-op everyone should use it."] }] },
    { id: "zealots-set", name: "Zealot's Set", type: "armor", dlc: "tak", img: "Zealot's_Hood.png", verify: true,
      sources: [{ loc: "forlorn-coast", how: "Shoot down the hanging witch's body" }] },
    { id: "crimson-guard-set", name: "Crimson Guard Set", type: "armor", dlc: "tak", img: "Crimson_Guard_Helmet.png",
      sources: [{ loc: "chamber-faithless", how: "Pay the Red Prince's tribute in the Gilded Chambers, beat the One True King, reload and talk to the Red Prince in the throne room", choice: "c-redprince:tribute", alsoLocs: ["gilded-chambers"],
        steps: ["Only in The One True King storyline with the Gilded Chambers: past the Mournful Promenade on the Forlorn Coast, the boss dungeon in the cave has to be the Gilded Chambers. That's the only spot it can be.",
          "In the Gilded Chambers, get 3 Crimson King Coins. The Fae Golden Knights drop them.",
          "When the Red Prince confronts you, pay the tribute. Don't fight him.",
          "Go to the Chamber of the Faithless and defeat The One True King.",
          "Reload the area. The Red Prince is now in the throne room: talk to him for the set."] }] },

    // =============================== RINGS ===============================
    { id: "alumni-ring", name: "Alumni Ring", type: "ring", dlc: "base", sources: [{ loc: "morrow-parish", how: "On a tomb outside the asylum, after the Nightweaver dies" }] },
    { id: "assassins-seal", name: "Assassin's Seal", type: "ring", dlc: "base", sources: [{ loc: "council-chamber", how: "Ledge behind the King's throne in the unlocked chamber" }] },
    { id: "black-pawn-stamp", name: "Black Pawn Stamp", type: "ring", dlc: "base", sources: [{ loc: "flames-event", how: "Complete the Flames event with the blue flames", choice: "c-flames:blue" }] },
    { id: "white-pawn-stamp", name: "White Pawn Stamp", type: "ring", dlc: "base", sources: [{ loc: "flames-event", how: "Complete the Flames event with the white flames", choice: "c-flames:white" }] },
    { id: "booster-ring", name: "Booster Ring", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "burden-of-the-divine", name: "Burden of the Divine", type: "ring", dlc: "base", sources: [{ loc: "flooding-sewers", how: "Found in the Flooding Sewers event" }] },
    { id: "burden-of-the-warlock", name: "Burden of the Warlock", type: "ring", dlc: "base", sources: [{ loc: "burnt-tree", how: "Found in the Burnt Tree event" }] },
    { id: "catalogers-jewel", name: "Cataloger's Jewel", type: "ring", dlc: "base",
      sources: [{ loc: "beatific-palace", how: "Golden reflection of the Card Player's room, after the Card Jester event in the Malefic Palace", steps: ["Complete the Card Player/Jester event in the Malefic Palace.", "Go to the matching room in the Beatific Palace and loot it."] }] },
    { id: "drakestone-pearl", name: "Drakestone Pearl", type: "ring", dlc: "base", sources: [{ loc: "harvester-lair-sewer", how: "Kill the albino Bone Harvester in its lair (the sewer one)" }] },
    { id: "dran-memento", name: "Dran Memento", type: "ring", dlc: "base", sources: [{ loc: "burning-event", how: "Save the Dran in the Burning Event", choice: "c-burning:save" }] },
    { id: "dread-font", name: "Dread Font", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "fae-bruiser-ring", name: "Fae Bruiser Ring", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "fae-hunter-ring", name: "Fae Hunter Ring", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "fae-shaman-ring", name: "Fae Shaman Ring", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "fae-warrior-ring", name: "Fae Warrior Ring", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "stream-coupler", name: "Stream Coupler", type: "ring", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "fae-protector-signet", name: "Fae Protector Signet", type: "ring", dlc: "base", verify: true, sources: [{ loc: "council-chamber", how: "Defeat The Council" }] },
    { id: "faelins-sigil", name: "Faelin's Sigil", type: "ring", dlc: "base", sources: [{ loc: "malefic-gallery", how: "Kill Faerin, then talk to Faelin", choice: "c-imposter:faerin" }] },
    { id: "faerins-sigil", name: "Faerin's Sigil", type: "ring", dlc: "base", sources: [{ loc: "beatific-gallery", how: "Kill Faelin, then talk to Faerin", choice: "c-imposter:faelin" }] },
    { id: "game-masters-pride", name: "Game Master's Pride", type: "ring", dlc: "base", sources: [{ loc: "postulants-parlor", how: "Bottom-left room, needs a second player's help" }] },
    { id: "feastmasters-signet", name: "Feastmaster's Signet", type: "ring", dlc: "base", sources: [{ loc: "great-hall", how: "Past the bonfire in The Great Hall" }] },
    { id: "outcast-ring", name: "Outcast Ring", type: "ring", dlc: "base", sources: [{ loc: "man-in-sewers", how: "Give the Spirit Wisp Amulet to the Man in the Sewers at the end of the event", choice: "c-wisp:give" }] },
    { id: "ring-of-the-damned", name: "Ring of the Damned", type: "ring", dlc: "base", sources: [{ loc: "fae-hunting-party", how: "Inspect the Severed Hand" }] },
    { id: "stockpile-charger", name: "Stockpile Charger", type: "ring", dlc: "base", sources: [{ loc: "fae-hunting-party", how: "Found in the Fae Hunting Party event" }] },
    { id: "ring-of-grace", name: "Ring of Grace", type: "ring", dlc: "base",
      sources: [{ loc: "harvesters-reach", how: "Give Dria's Anklet to Riewen", choice: "c-anklet:riewen", mats: ["Dria's Anklet"], steps: ["Talk to Riewen in Harvester's Reach.", "Kill Barghest the Vile → Dria's Anklet.", "Give it back to Riewen."] }] },
    { id: "ring-of-retribution", name: "Ring of Retribution", type: "ring", dlc: "base",
      sources: [{ loc: "nightweavers-web", how: "Feed Dria's Anklet to the Nightweaver's Web", choice: "c-anklet:web", mats: ["Dria's Anklet"], steps: ["Kill Barghest in Harvester's Reach → Dria's Anklet.", "Offer it to the Nightweaver's Web instead of giving it to Riewen."] }] },
    { id: "rusted-heirloom", name: "Rusted Heirloom", type: "ring", dlc: "base", sources: [{ loc: "locked-safe", how: "Open the Locked Safe" }] },
    { id: "sapphire-dreamstone", name: "Sapphire Dreamstone", type: "ring", dlc: "base", sources: [{ loc: "executioner-event", how: "Secret path in The Executioner event" }] },
    { id: "shiny-hog-lure", name: "Shiny Hog Lure", type: "ring", dlc: "base", sources: [{ loc: "grime-crawler-event", how: "Found in the Grime Crawler event" }] },
    { id: "timekeepers-jewel", name: "Timekeeper's Jewel", type: "ring", dlc: "base", sources: [{ loc: "hewdas-clock", how: "Chest at the top of the clock tower" }] },
    { id: "atonement-fold", name: "Atonement Fold", type: "ring", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Buy from Leywise the scribe" }] },
    { id: "bitter-memento", name: "Bitter Memento", type: "ring", dlc: "tak", sources: [{ loc: "nightweavers-web", how: "Feed the Memoriam Medallion Key to the Nightweaver's Web", mats: ["Memoriam Medallion Key"] }] },
    { id: "bridge-wardens-crest", name: "Bridge Warden's Crest", type: "ring", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Talk to the Bridge Warden wearing the full Zealot's Set", needs: ["zealots-set"] }] },
    { id: "burden-of-the-departed", name: "Burden of the Departed", type: "ring", dlc: "tak", sources: [{ loc: "chamber-faithless", how: "Kill The One True King while wearing Burden of the Divine", needs: ["burden-of-the-divine"], atKill: true }] },
    { id: "crimson-dreamstone", name: "Crimson Dreamstone", type: "ring", dlc: "tak", sources: [{ loc: "ethereal-manor", how: "Use Liquid Escape during the Ethereal Manor event", mats: ["Liquid Escape"] }] },
    { id: "digested-hog-lure", name: "Digested Hog Lure", type: "ring", dlc: "tak", verify: true, sources: [{ loc: "forlorn-coast", how: "Dropped by a hog near the anchor statue" }] },
    { id: "dried-clay-ring", name: "Dried Clay Ring", type: "ring", dlc: "tak", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "elevated-ring", name: "Elevated Ring", type: "ring", dlc: "tak", verify: true, sources: [{ loc: "forlorn-coast", how: "On a body in front of you when you reach the lift" }] },
    { id: "lighthouse-keepers-ring", name: "Lighthouse Keeper's Ring", type: "ring", dlc: "tak", sources: [{ loc: "derelict-lighthouse", how: "Open the lighthouse with the Lighthouse Key; ring is in the next room", mats: ["Lighthouse Key"] }] },
    { id: "offering-stone", name: "Offering Stone", type: "ring", dlc: "tak", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "shaed-stone", name: "Shaed Stone", type: "ring", dlc: "tak", sources: [{ loc: "glistering-cloister", how: "Solve the mirror puzzle" }] },
    { id: "white-glass-bead", name: "White Glass Bead", type: "ring", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Convince Leywise to accept the Feast Master's Leftovers", mats: ["Feast Master's Leftovers"] }] },
    { id: "jewel-of-the-beholden", name: "Jewel of the Beholden", type: "ring", dlc: "tak", verify: true, sources: [{ loc: "chamber-faithless", how: "Kill the King without accepting his task", choice: "c-otk-ending:fight-now" }] },

    // ---- added by later DLC updates
    { id: "dandy-topper", name: "Dandy Topper", type: "armor", dlc: "tfk", sources: [{ loc: "forlorn-coast", how: "Shoot it off the Dran Preacher at the start of the Forlorn Coast" }] },
    { id: "true-crimson-crown", name: "True Crimson Crown", type: "armor", dlc: "tfk", sources: [{ loc: "nimues-retreat", how: "Nimue combines the Crown of the Red Prince with the Crimson Guard Shroud", needs: ["crown-red-prince", "crimson-guard-set"], consumes: ["crown-red-prince", "crimson-guard-set"], consumesNote: "Only the Shroud (helmet) of the Crimson Guard Set is taken; the rest of the set stays.", craft: "Nimue" }] },
    { id: "insipid-talon", name: "Insipid Talon", type: "amulet", dlc: "tdh", sources: [{ loc: "chamber-faithless", how: "Defeat The One True King without taking a hit", atKill: true }] },
    { id: "nightmare-sigil", name: "Nightmare Sigil", type: "ring", dlc: "tdh", sources: [{ loc: "random-drop", how: "Random world drop in Losomn (added with The Dark Horizon)" }] },
    { id: "stone-of-revelation", name: "Stone of Revelation", type: "ring", dlc: "tdh", sources: [{ loc: "random-drop", how: "Random world drop in Losomn (added with The Dark Horizon)" }] },
    { id: "hangmans-noose", name: "Hangman's Noose", type: "amulet", dlc: "tdh", sources: [{ loc: "random-drop", how: "Random world drop in Losomn (added with The Dark Horizon)" }] },

    // =============================== AMULETS ===============================
    { id: "cleansing-stone", name: "Cleansing Stone", type: "amulet", dlc: "base", sources: [{ loc: "rookery", how: "Found in The Rookery" }] },
    { id: "effigy-pendant", name: "Effigy Pendant", type: "amulet", dlc: "base", sources: [{ loc: "rookery", how: "Inside a wooden box in The Rookery" }] },
    { id: "golden-ribbon", name: "Golden Ribbon", type: "amulet", dlc: "base", sources: [{ loc: "statues-event", how: "Complete The Statues event in a Golden Halls dungeon (Gilded Chambers, Council Chamber or Glistering Cloister)", mats: ["Plain Ribbon"], inside: ["gilded-chambers", "council-chamber", "glistering-cloister"], insideName: "a Golden Halls dungeon" }] },
    { id: "silver-ribbon", name: "Silver Ribbon", type: "amulet", dlc: "base", sources: [{ loc: "statues-event", how: "Complete The Statues event in a Shaed dungeon (Shattered Gallery, The Great Hall or Pathway of the Fallen)", mats: ["Plain Ribbon"], inside: ["shattered-gallery", "great-hall", "walk-remembrance"], insideName: "a Shaed dungeon" }] },
    { id: "indignant-fetish", name: "Indignant Fetish", type: "amulet", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "weightless-weight", name: "Weightless Weight", type: "amulet", dlc: "base", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "neckbone-necklace", name: "Neckbone Necklace", type: "amulet", dlc: "base", sources: [{ loc: "great-hall", how: "Complete The Feast Event" }] },
    { id: "shock-device", name: "Shock Device", type: "amulet", dlc: "base", sources: [{ loc: "morrow-parish", how: "Secret passage in the asylum" }] },
    { id: "spirit-wisp-amulet", name: "Spirit Wisp Amulet", type: "amulet", dlc: "base", sources: [{ loc: "man-in-sewers", how: "Bring the light wisp back to the Man in the Sewers: it drops as this amulet. Keep it", choice: "c-wisp:keep" }] },
    { id: "one-eyed-joker-idol", name: "One-Eyed Joker Idol", type: "amulet", dlc: "base", verify: true, sources: [{ loc: "malefic-palace", how: "Card Player event in the Malefic Palace" }] },
    { id: "shaed-bloom-crystal", name: "Shaed Bloom Crystal", type: "amulet", dlc: "base", verify: true, sources: [{ loc: "malefic-palace", how: "Found in the Malefic Palace" }] },
    { id: "jesters-bell", name: "Jester's Bell", type: "amulet", dlc: "base", sources: [{ loc: "beatific-palace", how: "Use the Clap emote during the Juggler's performance" }] },
    { id: "brewmasters-cork", name: "Brewmaster's Cork", type: "amulet", dlc: "tak", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "whispering-marble", name: "Whispering Marble", type: "amulet", dlc: "tak", sources: [{ loc: "random-drop", how: "Random world drop" }] },
    { id: "death-soaked-idol", name: "Death-Soaked Idol", type: "amulet", dlc: "tak", sources: [{ loc: "ethereal-manor", how: "Complete the Ethereal Manor event" }] },
    { id: "gift-of-the-unbound", name: "Gift of the Unbound", type: "amulet", dlc: "tak",
      sources: [{ loc: "palace-otk", how: "Spare Nimue, kill the King, return the Blood-Marred Vow", choice: "c-otk-ending:spare-nimue", mats: ["Rod of Retribution", "Nimue's Vow", "Nimue's Blood-Marred Vow"],
        steps: ["Talk to the One True King and accept his task (Rod of Retribution).", "Go to Nimue's tower and choose to spare her → Nimue's Vow.", "Go back and kill the King with the Vow in your inventory → Nimue's Blood-Marred Vow.", "Give it to Nimue → Gift of the Unbound."] }] },
    { id: "one-true-king-sigil", name: "One True King Sigil", type: "amulet", dlc: "base", sources: [{ loc: "nimues-retreat", how: "Nimue fuses Faelin's Sigil and Faerin's Sigil into it", needs: ["faelins-sigil", "faerins-sigil"], consumes: ["faelins-sigil", "faerins-sigil"], craft: "Nimue",
      steps: ["You need both sigils, so two runs of the Imposter story: one where you kill Faelin, one where you kill Faerin.", "Bring both to Nimue: she sacrifices them for the One True King Sigil.", "Wear it in front of the statue at the Palace Gardens World Stone for the Unsullied Heart."] }] },

    // =============================== RELICS ===============================
    { id: "quilted-heart", name: "Quilted Heart", type: "relic", dlc: "base", verify: true, sources: [{ loc: "oracles-refuge", how: "Reward from the Dran Oracle at Oracle's Refuge" }] },
    { id: "unsullied-heart", name: "Unsullied Heart", type: "relic", dlc: "base", verify: true,
      sources: [{ loc: "beatific-palace", how: "Wear the One True King Sigil in front of his statue in the courtyard", needs: ["one-true-king-sigil"] }] },
    { id: "broken-heart", name: "Broken Heart", type: "relic", dlc: "tak", sources: [{ loc: "palace-otk", how: "Kill Nimue on The One True King's command", choice: "c-otk-ending:kill-nimue" }] },
    { id: "paper-heart", name: "Paper Heart", type: "relic", dlc: "tak", sources: [{ loc: "chamber-faithless", how: "Locked room, opened with the Bookbound Medallion", mats: ["Bookbound Medallion"] }] },

    // =============================== MUTATORS ===============================
    { id: "lithely", name: "Lithely", type: "mutator", dlc: "base", sources: [{ loc: "harvesters-reach", how: "Dropped by Barghest the Vile" }] },
    { id: "steadfast", name: "Steadfast", type: "mutator", dlc: "base", sources: [{ loc: "executioner-event", how: "Dropped by The Executioner" }] },
    { id: "striker", name: "Striker", type: "mutator", dlc: "base", sources: [{ loc: "morrow-parish", how: "Dropped by Ripsaw (guards the shack with the Asylum Third Floor Key)" }] },
    { id: "twisting-wounds", name: "Twisting Wounds", type: "mutator", dlc: "base", sources: [{ loc: "grime-crawler-event", how: "Dropped by the Grime Crawler" }] },
    { id: "misfortune", name: "Misfortune", type: "mutator", dlc: "base", verify: true, sources: [{ loc: "malefic-palace", how: "Dropped by Firth: The Oathkeeper (aberration)" }] },
    { id: "dreadful", name: "Dreadful", type: "mutator", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Dropped by the Dire Fiend aberration. It shows up after you provoke the Dran preacher" }] },
    { id: "executor", name: "Executor", type: "mutator", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Dropped by the Little Gorge aberration in the Drowned Wen. Let the witch finish her ritual" }] },
    { id: "guts", name: "Guts", type: "mutator", dlc: "tak", sources: [{ loc: "forgotten-commune", how: "Dropped by Cursed Wretch" }] },
    { id: "maelstrom", name: "Maelstrom", type: "mutator", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Dropped by the Mangled Atoner aberration in the tower, reached from the lower exit of the Palace of the One True King" }] },
    { id: "prophecy", name: "Prophecy", type: "mutator", dlc: "tak", sources: [{ loc: "walk-remembrance", how: "Dropped by the Wraithliege aberration at the end of the maze" }] },
    { id: "sleeper", name: "Sleeper", type: "mutator", dlc: "tak", sources: [{ loc: "derelict-lighthouse", how: "Defeat both aberrations, Thunderpiercer and Gorecarver" }] },
    { id: "fetid-wounds", name: "Fetid Wounds", type: "mutator", dlc: "tak", verify: true, sources: [{ loc: "ward13", how: "Crafted by Dwell" }] },
    { id: "tainted-blade", name: "Tainted Blade", type: "mutator", dlc: "tak", verify: true, sources: [{ loc: "ward13", how: "Crafted by Dwell" }] },

    // =============================== MODS ===============================
    // built-in (come with their weapon)
    { id: "dreadwalker", name: "Dreadwalker", type: "mod", dlc: "base", sources: [{ loc: "tormented-asylum", how: "Comes with Nightfall", comesWith: "nightfall", choice: "c-nightweaver:normal" }] },
    { id: "beyond-the-veil", name: "Beyond the Veil", type: "mod", dlc: "base", sources: [{ loc: "tormented-asylum", how: "Comes with Nightshade", comesWith: "nightshade", choice: "c-nightweaver:alt" }] },
    { id: "dreamwave", name: "Dreamwave", type: "mod", dlc: "base", sources: [{ loc: "nightweavers-web", how: "Comes with the Dreamcatcher", comesWith: "dreamcatcher" }] },
    { id: "screamer", name: "Screamer", type: "mod", dlc: "base", sources: [{ loc: "flooding-sewers", how: "Comes with Meridian", comesWith: "meridian" }] },
    { id: "soul-brand", name: "Soul Brand", type: "mod", dlc: "base", sources: [{ loc: "nightweavers-web", how: "Comes with the Rune Pistol", comesWith: "rune-pistol" }] },
    { id: "moonlight-barrage", name: "Moonlight Barrage", type: "mod", dlc: "base", sources: [{ loc: "retreats-horizon", how: "Comes with Crescent Moon", comesWith: "crescent-moon" }] },
    { id: "ouroboros", name: "Ouroboros", type: "mod", dlc: "base", sources: [{ loc: "beatific-gallery", how: "Comes with Deceit", comesWith: "deceit", choice: "c-imposter:faelin" }] },
    { id: "fracture", name: "Fracture", type: "mod", dlc: "base", sources: [{ loc: "malefic-gallery", how: "Comes with Godsplitter", comesWith: "godsplitter", choice: "c-imposter:faerin" }] },
    { id: "bloodthirst", name: "Bloodthirst", type: "mod", dlc: "base", sources: [{ loc: "council-chamber", how: "Comes with the Assassin's Dagger", comesWith: "assassins-dagger", choice: "c-council:keep" }] },
    { id: "athibar", name: "Athibar", type: "mod", dlc: "base", sources: [{ loc: "briellas-garden", how: "Comes with the Huntress Spear", comesWith: "huntress-spear" }] },
    { id: "chain-of-command", name: "Chain of Command", type: "mod", dlc: "tak", sources: [{ loc: "chamber-faithless", how: "Comes with Monarch", comesWith: "monarch", choice: "c-otk-mallet:intact" }] },
    { id: "awakening", name: "Awakening", type: "mod", dlc: "tak", sources: [{ loc: "chamber-faithless", how: "Comes with Wrathbringer", comesWith: "wrathbringer", choice: "c-otk-mallet:destroy" }] },
    { id: "fathomless-deep", name: "Fathomless Deep", type: "mod", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Comes with the Abyssal Hook", comesWith: "abyssal-hook" }] },
    { id: "reaver", name: "Reaver", type: "mod", dlc: "tak", sources: [{ loc: "forgotten-commune", how: "Comes with the Ritualist Scythe", comesWith: "ritualist-scythe" }] },
    // crafted from boss materials
    { id: "voltaic-rondure", name: "Voltaic Rondure", type: "mod", dlc: "base", sources: [{ loc: "great-sewers", how: "Bloat King → Bone Sap", mats: ["Bone Sap"], craft: MCCABE }] },
    { id: "witchfire", name: "Witchfire", type: "mod", dlc: "base", sources: [{ loc: "cottons-kiln", how: "Gwendil, The Unburnt → Alkahest Powder", mats: ["Alkahest Powder", "5 Lumenite Crystal", "500 Scrap"], craft: MCCABE }] },
    { id: "corrosive-rounds", name: "Corrosive Rounds", type: "mod", dlc: "base", sources: [{ loc: "shattered-gallery", how: "Magister Dullain → Tainted Ichor", mats: ["Tainted Ichor"], craft: MCCABE }] },
    { id: "blood-draw", name: "Blood Draw", type: "mod", dlc: "base",
      sources: [{ loc: "gilded-chambers", how: "Pay the Red Prince tribute → Bloody Steel Splinter", choice: "c-redprince:tribute", mats: ["3 Crimson King Coins", "Bloody Steel Splinter"], craft: MCCABE,
        steps: ["Kill teleporting Fae in the Gilded Chambers until you have 3 Crimson King Coins.", "Give them to the Red Prince (his knights kill you in a cutscene; you keep the item).", "Craft Blood Draw at McCabe."] }] },
    { id: "firestorm", name: "Firestorm", type: "mod", dlc: "base", sources: [{ loc: "gilded-chambers", how: "Kill the Red Prince → Forlorn Fragment", choice: "c-redprince:fight", mats: ["Forlorn Fragment"], craft: MCCABE }] },
    { id: "familiar", name: "Familiar", type: "mod", dlc: "base",
      sources: [{ loc: "briellas-reverie", how: "Kill the Huntress in her dream → Sacred Hunt Feather", needs: ["dreamcatcher"], choice: "c-huntress:dream-first", mats: ["Huntress's Dream", "Sacred Hunt Feather"], craft: MCCABE,
        steps: ["Don't kill the Huntress on first meeting. Just drive her off.", "Find her sleeping in Briella's Garden (listen for heavy breathing under a gazebo).", "Hit her with the Dreamcatcher → Huntress's Dream.", "Use the dream → Briella's Reverie, and kill her there → Sacred Hunt Feather.", "Craft Familiar at McCabe. You can still kill her for real afterwards for the Spearhead."] }] },
    { id: "time-lapse", name: "Time Lapse", type: "mod", dlc: "base", verify: true,
      sources: [{ loc: "hewdas-clock", how: "Enter the time shown in Lemark District on the clock → Broken Timepiece", mats: ["Broken Timepiece"], craft: MCCABE }] },
    { id: "creeping-mist", name: "Creeping Mist", type: "mod", dlc: "tak", sources: [{ loc: "sunken-haunt", how: "Sunken Witch → Hex Wreath", mats: ["Hex Wreath"], craft: MCCABE }] },
    { id: "ring-of-spears", name: "Ring of Spears", type: "mod", dlc: "tak", sources: [{ loc: "glistering-cloister", how: "Bruin, Blade of the King → Wretched Skull", mats: ["Wretched Skull"], craft: MCCABE }] },
    { id: "knight-guard", name: "Knight Guard", type: "mod", dlc: "tak", verify: true, sources: [{ loc: "walk-remembrance", how: "Wear the Crown of the Red Prince in the Medallion room", needs: ["crown-red-prince"] }] },
    { id: "loath-the-weak", name: "Loath the Weak", type: "mod", dlc: "tak", sources: [{ loc: "forgotten-null", how: "Comes with the Anguish", comesWith: "anguish" }] },

    // =============================== TRAITS ===============================
    { id: "arcane-strike", name: "Arcane Strike", type: "trait", dlc: "base", sources: [{ loc: "harvesters-reach", how: "Found in Harvester's Reach" }] },
    { id: "recovery", name: "Recovery", type: "trait", dlc: "base", sources: [{ loc: "oracles-refuge", how: "Complete the Lost Dran Children quest for the Oracle" }] },
    { id: "shadeskin", name: "Shadeskin", type: "trait", dlc: "base", sources: [{ loc: "burning-event", how: "Don't save the man in the Burning Event", choice: "c-burning:leave" }] },
    { id: "glutton", name: "Glutton", type: "trait", dlc: "base", coop: true, sources: [{ loc: "feast-event", how: "Try to revive a teammate during The Feast Event (co-op)" }] },
    { id: "dark-pact", name: "Dark Pact", type: "trait", dlc: "tak", sources: [{ loc: "forlorn-coast", how: "Shoot all three bells scattered around the Forlorn Coast" }] },

    // =============================== ARCHETYPES ===============================
    { id: "alchemist", name: "Alchemist", type: "archetype", dlc: "base", img: "Alchemist.png",
      sources: [{ loc: "monster-drain", how: "Let the albino Bone Harvester drag you into its lair in the streets and kill it → Mysterious Stone", mats: ["Mysterious Stone", "10 Lumenite Crystal", "1000 Scrap"], craft: "Wallace, Ward 13 (Philosopher's Stone engram)",
        steps: ["In Morrow Parish or Ironborough, walk up to the large sewer grates until the albino Bone Harvester grabs you. Don't dodge it.", "Kill it in its lair → Mysterious Stone.", "Take it to Wallace for the Philosopher's Stone engram."] }] },
    { id: "ritualist", name: "Ritualist", type: "archetype", dlc: "tak", img: "Ritualist.png",
      sources: [{ loc: "forlorn-coast", how: "Find the Ragged Poppet on the Forlorn Coast", mats: ["Ragged Poppet"], craft: "Wallace, Ward 13 (Cursed Effigy engram)" }] },
  ],
};

// ---- Added 2026-12-08: items that were still missing ----
(() => {
  const X = module.exports;
  const add = (id, name, type, loc, how, extra = {}) => {
    const { src = {}, more = [], dlc = "base", ...rest } = extra;
    X.items.push({ id, name, type, dlc, ...rest, sources: [{ loc, how, ...src }, ...more] });
  };
  const R = "random-drop";
  // random world drops
  add("alchemy-stone", "Alchemy Stone", "ring", R, "Random world drop in Losomn");
  add("ring-of-the-robust", "Ring of the Robust", "ring", R, "Random world drop in Losomn");
  add("stone-of-malevolence", "Stone of Malevolence", "ring", R, "Random world drop in Losomn");
  add("fire-stone", "Fire Stone", "ring", R, "Random world drop in Losomn", { more: [{ loc: "ward13", how: "Or buy it from Reggie in Ward 13 (500 Scrap)" }] });
  add("grounding-stone", "Grounding Stone", "ring", R, "Random world drop in Losomn", { more: [{ loc: "ward13", how: "Or buy it from Reggie in Ward 13 (500 Scrap)" }] });
  ["painless-obsidian|Painless Obsidian", "red-ring-of-death|Red Ring of Death", "ring-of-the-vain|Ring of the Vain", "shadow-of-misery|Shadow of Misery", "wood-ring|Wood Ring"]
    .forEach((s) => { const [id, name] = s.split("|"); add(id, name, "ring", R, "Random world drop in Losomn (Awakened King content)", { dlc: "tak" }); });
  add("birthright-of-the-lost", "Birthright of the Lost", "amulet", R, "Random world drop in Losomn (Awakened King content)", { dlc: "tak", verify: true });
  add("chains-of-amplification", "Chains of Amplification", "amulet", R, "Found in Losomn (exact spot not confirmed)", { verify: true });

  // fixed spots
  add("singed-ring", "Singed Ring", "ring", "butchers-quarter", "Obtained during the burning event in Butcher's Quarter", { verify: true });
  add("ring-of-the-castaway", "Ring of the Castaway", "ring", "forgotten-commune", "In the scaffolding area: climb up and jump to the side, it's on a body", { dlc: "tak" });
  add("band-of-the-fanatic", "Band of the Fanatic", "ring", "forlorn-coast", "Talk to the Dran Preacher while wearing the full Zealot's Set", { dlc: "tak", src: { needs: ["zealots-set"] } });
  add("cost-of-betrayal", "Cost of Betrayal", "amulet", "chamber-faithless", "Shoot the corpse of the council member who betrayed the King (on a pillar before the throne room)", { dlc: "tak" });
  add("nightweavers-grudge", "Nightweaver's Grudge", "amulet", "nightweavers-web", "Feed Kolket's Razor to the Nightweaver's Web", { src: { mats: ["Kolket's Razor"] }, verify: true });
  add("nimues-ribbon", "Nimue's Ribbon", "amulet", "nimues-retreat", "Nimue weaves it from the Golden and Silver Ribbon", { src: { needs: ["golden-ribbon", "silver-ribbon"], consumes: ["golden-ribbon", "silver-ribbon"], craft: "Nimue" } });
  add("hex-ward", "Hex Ward", "ring", "nimues-retreat", "Nimue crafts it for 5 Lumenite Crystals", { src: { craft: "Nimue", mats: ["5 Lumenite Crystal"] } });
  add("tormented-heart", "Tormented Heart", "relic", "tormented-asylum", "Sacrifice the Override Pin (from N'Erud) at the Nightweaver's Web. Campaign only.",
    { src: { mats: ["Override Pin (N'Erud, tower in Timeless Horizon)"], steps: ["Get the Override Pin from a tower in N'Erud's Timeless Horizon.", "In a Losomn campaign with the Tormented Asylum, offer it to the Nightweaver's Web."] }, verify: true });
  add("tranquil-heart", "Tranquil Heart", "relic", "nimues-retreat", "Give Nimue the Tormented Heart", { src: { needs: ["tormented-heart"], consumes: ["tormented-heart"], craft: "Nimue" } });

  // Awakened King lockouts
  X.choices.push(
    { id: "c-leywise-book", locs: ["forlorn-coast"], title: "Leywise's book", verify: true,
      blurb: "Leywise wants his book (the Misplaced Memoir, a random Losomn drop) back. What you do with it decides which of three rewards you get.",
      options: [
        { id: "index", label: "Keep it once, then return it unopened", gives: ["index-of-the-scribe"], text: "Index of the Scribe. Returning it the very first time he asks gives nothing." },
        { id: "sciolist", label: "Open it and give him the Bookbound Medallion", gives: ["burden-of-the-sciolist"], text: "Burden of the Sciolist." },
        { id: "infinite", label: "Open it, refuse once, then give the medallion", gives: ["ring-of-infinite-damage"], text: "Ring of Infinite Damage." },
      ] },
    { id: "c-memoriam", locs: ["walk-remembrance", "nightweavers-web"], title: "The Memoriam Medallion Key", verify: true,
      blurb: "Wraithliege drops one Memoriam Medallion Key. It opens one door in the maze, or you can feed it to the Nightweaver's Web.",
      options: [
        { id: "melancholy", label: "Open the door in the centre of the maze", gives: ["gift-of-melancholy"], text: "Gift of Melancholy." },
        { id: "euphoria", label: "Open the door after the mirror", gives: ["gift-of-euphoria"], text: "Gift of Euphoria." },
        { id: "memento", label: "Feed it to the Nightweaver's Web", gives: ["bitter-memento"], text: "Bitter Memento ring." },
      ] },
  );
  const tak = { dlc: "tak" };
  add("index-of-the-scribe", "Index of the Scribe", "amulet", "forlorn-coast", "Keep Leywise's book the first time he asks, return it unopened later", { ...tak, src: { choice: "c-leywise-book:index", mats: ["Misplaced Memoir"] } });
  add("burden-of-the-sciolist", "Burden of the Sciolist", "ring", "forlorn-coast", "Open the book and give Leywise the Bookbound Medallion", { ...tak, src: { choice: "c-leywise-book:sciolist", mats: ["Misplaced Memoir", "Bookbound Medallion"] } });
  add("ring-of-infinite-damage", "Ring of Infinite Damage", "ring", "forlorn-coast", "Refuse to give Leywise the Bookbound Medallion once, then give it the second time", { ...tak, src: { choice: "c-leywise-book:infinite", mats: ["Misplaced Memoir", "Bookbound Medallion"] } });
  add("gift-of-melancholy", "Gift of Melancholy", "amulet", "walk-remembrance", "Memoriam Medallion Key (from Wraithliege) opens the door in the centre of the maze", { ...tak, src: { choice: "c-memoriam:melancholy", mats: ["Memoriam Medallion Key"] } });
  add("gift-of-euphoria", "Gift of Euphoria", "amulet", "walk-remembrance", "Memoriam Medallion Key (from Wraithliege) opens the door after the mirror", { ...tak, src: { choice: "c-memoriam:euphoria", mats: ["Memoriam Medallion Key"] } });
  const bm = X.items.find((i) => i.id === "bitter-memento");
  if (bm) bm.sources[0].choice = "c-memoriam:memento";
})();

// ---- Fixes 2026-12-08: picture file names and item types checked against wiki.gg ----
(() => {
  const X = module.exports;
  const IMG = {"crimson-guard-set": "Crimson_Guard_Shroud.png", "zealots-set": "Zealot's_Hat.png", "fae-royal-set": "Fae_Royal_Headcover.png", "beyond-the-veil": "Beyond_The_Veil.png", "loath-the-weak": "Loathe_The_Weak.png", "ring-of-the-robust": "Ring_Of_The_Robust.png", "stone-of-malevolence": "Stone_Of_Malevolence.png", "athibar": "https://static0.fextralifeimages.com/file/remnant2/f/f3/Athibar_weapon_mod_remnant2_wiki_guide_250px.png"};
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
  X.items.push({ id: "potency", name: "Potency", type: "trait", dlc: "base", sources: [{ loc: arch("alchemist").sources[0].loc, how: "Alchemist archetype trait: active while you play Alchemist, usable with any build once Alchemist reaches level 10", needs: ["alchemist"] }] });
  // Invader and its trait Untouchable: in root-earth.js (Bane in the Twilight Vale). The Dreamcatcher from here is what you need first.
  X.items.push({ id: "affliction", name: "Affliction", type: "trait", dlc: "tak", sources: [{ loc: arch("ritualist").sources[0].loc, how: "Ritualist archetype trait: active while you play Ritualist, usable with any build once Ritualist reaches level 10", needs: ["ritualist"] }] });
})();

// ---- Added 2026-12-08: dungeons and events without items (so you can log them in a run) ----
module.exports.locations.push(
  { id: "council-tribunal", name: "Council Tribunal", kind: "side", storylines: ["asylum", "imposter"], blurb: "Fae Palace dungeon." },
  { id: "drowned-wen", name: "Drowned Wen", kind: "side", dlc: "tak", storylines: ["otk"], blurb: "Awakened King area off the Forlorn Coast." },
  { id: "mournful-promenade", name: "Mournful Promenade", kind: "side", dlc: "tak", storylines: ["otk"], blurb: "Awakened King area." },
  { id: "consecrated-throne", name: "Consecrated Throne", kind: "special", dlc: "tak", storylines: ["otk"], blurb: "Special Awakened King location." },
  { id: "head-doctor-safe", name: "Head Doctor and the Iron Safe", kind: "event", within: "tormented-asylum", storylines: ["asylum"], blurb: "Event in the Tormented Asylum." },
  { id: "lost-dran-children", name: "Lost Dran Children", kind: "event", storylines: ["asylum", "imposter"], blurb: "Bring the two Dran children back to the Dran Oracle." },
  { id: "bells-event", name: "Bells Event", kind: "event", dlc: "tak", within: "forlorn-coast", storylines: ["otk"], blurb: "Ring the bells around the Forlorn Coast." },
  { id: "traitors-pit", name: "Traitor's Pit", kind: "event", dlc: "tak", storylines: ["otk"], blurb: "Awakened King event." },
);

// ---- Added 2026-12-08: "what you'll see" so you can recognise events (paraphrased from Fextralife) ----
(() => {
  const LOOK = {
    "burning-event": "A crowd about to burn a hanged Dran man in the burning streets. Stop them, or let it happen.",
    "flames-event": "A tall Fae Palace room off an L-shaped hallway with Fae guards. Make all the wall flames the same colour.",
    "executioner-event": "A Fae Palace room with ashen Dran bodies in front of an altar. A portrait to the right of the altar hides a passage.",
    "grime-crawler-event": "A street collapsed into the sewers, leaving a big pit. Platform your way down to the Aberration's gorge.",
    "man-in-sewers": "A man in the sewers tells a scary story. Find a light wisp nearby, let it enter you and bring it back to him: at his grate it drops as the Spirit Wisp Amulet.",
    "fae-hunting-party": "A small sewer dock with a big grate and iron cages with Dran inside. Fae Soldiers further in.",
    "locked-safe": "An iron safe in a dark room. Lit numbers on the walls (some behind debris) give the 4-digit code.",
    "head-doctor-safe": "The Head Doctor sits in a cell on the lowest floor of the asylum. Bring her 3 Stone-Carved Dolls: her lullaby is the code for the office safe.",
    "lost-dran-children": "A lost Dran child sitting behind a house in the Dran city. Bring both children back to the Oracle.",
    "bells-event": "Three bells around the Forlorn Coast. Shoot each one; enemies spawn every time.",
    "traitors-pit": "A big sewer grate next to a round tunnel. Climb up into a large room with wooden scaffolding and Dran commonfolk.",
    "council-tribunal": "A sub-area inside the Council Chamber.",
    "drowned-wen": "A part of the Forlorn Coast (Awakened King).",
    "ethereal-manor": "The Mysterious Dran's dream: a special location.",
    "consecrated-throne": "The Mysterious Dran's nightmare: a special location.",
    "butchers-quarter": "Dran streets that are mostly on fire.",
    "tillers-rest": "A flooded underground Dran settlement in the sewers, overrun by commonfolk and a corrupted Fae wisp.",
  };
  for (const l of module.exports.locations) if (LOOK[l.id]) l.look = LOOK[l.id];
})();

// ---- Fix 2026-12-08: DLC sewer event also rolls in the base storylines ----
for (const l of module.exports.locations) if (l.id === "traitors-pit") for (const s of ["asylum", "imposter"]) if (!l.storylines.includes(s)) l.storylines.push(s);

// ---------------------------------------------------------------------------
// Wiki audit 2026-12-08: checked against remnant2.wiki.gg and remnant2.wiki.fextralife.com.
// Names follow the wikis; "aka" holds the other wiki's name so both are searchable.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  // storyline names wiki.gg uses
  h.story0("asylum", { aka: ["The Asylum"] });
  h.story0("otk", { aka: ["The Awakened King"] });

  // names
  h.set("tormented-asylum", { name: "The Tormented Asylum" });
  h.set("walk-remembrance", { name: "Pathway of the Fallen", aka: ["Walk of Remembrance"] });
  h.set("burnt-tree", { name: "Fiery Graveyard", aka: ["The Burnt Tree", "Burning House event"], blurb: "Burning City injectable: a burning house with a graveyard behind it." });
  h.set("monster-drain", { aka: ["Monster in the Drain", "Manticora from the Drain", "Bone Harvester's Lair"] });
  h.set("harvester-lair-sewer", { aka: ["Monster in the Drain", "Manticora from the Drain", "Bone Harvester's Lair"] });
  h.set("flooding-sewers", { name: "Flooding Sewer" }); h.aka("flooding-sewers", "Rising Tides", "Flooding Sewers");
  h.aka("flames-event", "Black and White");
  h.aka("statues-event", "Silver and Gold");
  h.aka("executioner-event", "As Above, So Below");
  h.aka("grime-crawler-event", "Oink");
  h.aka("fae-hunting-party", "Fae Nest");
  h.aka("locked-safe", "Dran Safe", "Locked Safe Losomn");
  h.aka("traitors-pit", "Corpse Drop");
  h.aka("rookery", "Rookery");
  h.aka("ethereal-manor", "Ethereal Manor Event");
  h.aka("hewdas-clock", "The Clock Tower Event");
  h.aka("council-chamber", "The Fae Council Event");
  h.aka("council-tribunal", "Council Tribunal Puzzle");
  h.aka("postulants-parlor", "Postulant Event");
  h.aka("glistering-cloister", "Golden Halls");

  // The Executioner event and the "frame" are one injectable (As Above, So Below): the flail is behind the painting
  h.move("ornate-flail", "frame-event", { loc: "executioner-event", how: "Break the painting on the right of the flooded hall, drop down, and grab the flail from the altar" });
  h.merge("frame-event", "executioner-event");

  // The mirror puzzle is its own injectable (Fextralife: The Mirror Hall, wiki.gg: Reflection)
  h.add({ id: "mirror-hall", name: "The Mirror Hall", aka: ["Reflection", "Mirror puzzle"], kind: "event", dlc: "tak", storylines: ["asylum", "imposter", "otk"],
    blurb: "Fae Palace injectable: a hall full of vases. Look in the mirror to find the golden vase.",
    look: "A palace hall with lots of vases and a big mirror." });
  h.move("shaed-stone", "glistering-cloister", { loc: "mirror-hall", how: "Look in the mirror to spot the golden vase, then break that vase in the real room" });

  // Ring of the Castaway drops in the Traitor's Pit / Corpse Drop injectable, not in a fixed dungeon
  h.move("ring-of-the-castaway", "forgotten-commune", { loc: "traitors-pit", how: "Climb to the very top while traitors' bodies fall through the hole; the ring is on one of the bodies (it often fails to spawn)" });
  h.set("traitors-pit", { blurb: "Sewer injectable: Fae bodies of 'traitors' drop through a big hole in the ceiling." });
  h.move("twisting-wounds", "grime-crawler-event", { how: "Dropped by the Aberration Gorge, after the jump down the sinkhole" });

  // The Burning Event is the hanging Dran at the start of Butcher's Quarter
  h.set("burning-event", { kind: "special", within: "butchers-quarter", storylines: ["asylum", "imposter", "otk"] });

  // Drowned Wen and Mournful Promenade are parts of the Forlorn Coast, not random dungeons
  h.set("drowned-wen", { kind: "special", within: "forlorn-coast", storylines: ["otk"], blurb: "Part of the Forlorn Coast, after the first boss dungeon (hog square, boat docks)." });
  h.set("mournful-promenade", { kind: "special", within: "forlorn-coast", storylines: ["otk"], blurb: "Part of the Forlorn Coast: the bridge with the Bridge Warden." });

  // Ethereal Manor is a Burning City injectable, not a fixed part of the One True King storyline
  h.story0("otk", { zones: W.storylines.find((s) => s.id === "otk").zones.filter((z) => z !== "ethereal-manor") });
  h.set("ethereal-manor", { kind: "event", storylines: ["asylum", "imposter", "otk"] });
  h.set("consecrated-throne", { within: "ethereal-manor", storylines: ["asylum", "imposter", "otk"] });
  h.story(["lurking-dran", "forgotten-null"], "asylum", "imposter");

  // Dungeons that can also roll on the Forlorn Coast / Palace of the One True King (wiki.gg "Connected To")
  h.story(["great-sewers", "cottons-kiln", "gilded-chambers", "shattered-gallery", "harvesters-reach", "butchers-quarter", "tillers-rest", "great-hall", "postulants-parlor"], "otk");
  // injectables of Burning City / Fae Palace / Sewer dungeons go wherever those dungeons go
  h.story(["flames-event", "statues-event", "executioner-event", "grime-crawler-event", "man-in-sewers", "flooding-sewers", "fae-hunting-party", "locked-safe", "rookery", "burnt-tree", "feast-event"], "otk");

  // world stones named on the wikis
  h.stones("morrow-parish", "Morrow Sanatorium");
  h.stones("hewdas-clock", "Hewdas Clock");
  h.stones("beatific-palace", "Palace Courtyard");
  h.stones("drowned-wen", "Drowned Wen (boat docks)");
  h.stones("nimues-retreat", "Nimue's Retreat");
})();

// Wiki audit, part 2: item spots checked against each wiki.gg location page
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  // fixed parts of dungeons
  h.set("man-in-sewers", { kind: "special", within: "tillers-rest", storylines: ["asylum", "imposter", "otk"] });
  h.set("council-tribunal", { kind: "special", within: "council-chamber" });
  // (the Abyssal Hook lies under a well at the Forlorn Coast: that's not a lair, and the street lair can't roll in The Awakened King)
  // aberration drops that belong to a dungeon
  h.addSrc("sleeper", { loc: "derelict-lighthouse", how: "Defeat both Aberrations, Gorecarver and Thunderpiercer, in the warehouse (they drop the Lighthouse Key)" });
  h.addSrc("prophecy", { loc: "walk-remembrance", how: "Dropped by the Aberration Wraithliege" });
  // Derelict Lighthouse: the key opens either the basement (Sparkfire Shotgun) or the top floor (ring), not both
  if (!W.choices.some((c) => c.id === "c-lighthouse")) {
    W.choices.push({ id: "c-lighthouse", locs: ["derelict-lighthouse"], title: "Which door gets the Lighthouse Key?",
      blurb: "The Lighthouse Key works once: it opens either the basement or the top floor.",
      options: [
        { id: "basement", label: "Basement", text: "Sparkfire Shotgun", gives: ["sparkfire-shotgun"] },
        { id: "top", label: "Top floor", text: "Lighthouse Keeper's Ring", gives: ["lighthouse-keepers-ring"] },
      ] });
  }
  h.move("sparkfire-shotgun", "ward13", { loc: "derelict-lighthouse", how: "Use the Lighthouse Key on the basement door", choice: "c-lighthouse:basement", mats: ["Lighthouse Key"], craft: undefined });
  const ring = W.items.find((i) => i.id === "lighthouse-keepers-ring");
  if (ring) ring.sources[0] = { ...ring.sources[0], how: "Use the Lighthouse Key on the top floor door", choice: "c-lighthouse:top" };
})();

// Wiki audit: spots confirmed on remnant2.wiki.gg location pages, so these no longer need the "verify" flag
(() => {
  const W = module.exports;
  const items = ["quilted-heart","recovery","nightfall","nightshade","timekeepers-jewel","time-lapse","crimson-dreamstone","spirit-wisp-amulet","outcast-ring","alumni-ring","shock-device","striker","double-barrel","paper-heart","burden-of-the-departed","cost-of-betrayal","insipid-talon","sparkfire-shotgun","lighthouse-keepers-ring","sleeper","royal-hunting-bow","game-masters-pride","ring-of-grace","lithely","arcane-strike","ritualist-scythe","guts","one-eyed-joker-idol","shaed-bloom-crystal","misfortune","feastmasters-signet","neckbone-necklace","bone-chopper","glutton","crescent-moon","gift-of-melancholy","gift-of-euphoria","prophecy","huntress-spear","familiar","deceit","dreamcatcher","hex-ward","assassins-seal","dandy-topper","zealots-set","band-of-the-fanatic","digested-hog-lure","bridge-wardens-crest","elevated-ring","dark-pact","unsullied-heart","jesters-bell","catalogers-jewel","singed-ring","dran-memento","shadeskin","steadfast","ornate-flail","sapphire-dreamstone","black-pawn-stamp","white-pawn-stamp","knight-guard","godsplitter","ornate-blade","assassins-dagger","fae-protector-signet","silver-ribbon","golden-ribbon","ring-of-the-castaway","burden-of-the-divine","meridian","rusted-heirloom","shiny-hog-lure","twisting-wounds","death-soaked-idol","burden-of-the-warlock","cleansing-stone","effigy-pendant","ring-of-the-damned","stockpile-charger","shaed-stone","anguish"];
  const locs = ["oracles-refuge","tormented-asylum","hewdas-clock","consecrated-throne","tillers-rest","morrow-parish","chamber-faithless","derelict-lighthouse","postulants-parlor","harvesters-reach","forgotten-commune","malefic-palace","great-hall","retreats-horizon","walk-remembrance","briellas-garden","beatific-gallery","nimues-retreat","council-tribunal","forlorn-coast","beatific-palace","butchers-quarter","executioner-event","flames-event","malefic-gallery","council-chamber","statues-event","traitors-pit","flooding-sewers","locked-safe","grime-crawler-event","ethereal-manor","burnt-tree","rookery","fae-hunting-party","mirror-hall","forgotten-null"];
  for (const it of W.items) if (items.includes(it.id)) delete it.verify;
  for (const l of W.locations) if (locs.includes(l.id)) delete l.verify;
})();
(() => { const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(module.exports);
  for (const id of ["drowned-wen", "mournful-promenade", "council-tribunal"]) h.set(id, { kind: "area" });
  for (const id of ["burning-event", "man-in-sewers"]) h.set(id, { kind: "fixed-event" }); })();

// ---------------------------------------------------------------------------
// Puzzle answers, checked on both wikis (2026-12-08). images: "gg:<file>" = remnant2.wiki.gg picture.
(() => {
  const W = module.exports;
  const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(W);
  h.set("head-doctor-safe", { kind: "fixed-event", within: "morrow-parish", storylines: ["asylum"] });
  h.move("dark-pact", "forlorn-coast", { loc: "bells-event", how: "Shoot all three bells around the Forlorn Coast and kill everything each bell summons" });

  h.puzzle({ id: "p-clock", loc: "hewdas-clock", title: "Hewdas Clock & the Lemark District clock", varies: false, wiki: "The+Clock+Tower+Event",
    steps: [
      "Climb the outside of Hewdas Clock to the top room: chest with the Timekeeper's Jewel, a lever that powers the elevator, and the clockwork with a missing piece.",
      "Go to Lemark District (it only appears together with Hewdas Clock) and down into the cellar full of clocks.",
      "Set the big clock to 7:12. Losomn clocks have 8 hours, so start from 0:00, move the short hand 7 clicks right, then the long hand 12 clicks right (see the solution picture).",
      "The clock opens: take the Clockwork Pinion.",
      "Back up in the tower, put the Pinion in the clockwork and pull the handle: the Broken Timepiece drops (Ava McCabe makes the Time Lapse mod from it).",
    ],
    tip: "The time is the same in every run. The Clockwork Pinion is also wanted by Spark (Dark Horizon) for Timekeeper's Forfeit; using it in the tower spends it.",
    images: ["gg:Lemark_District_solution.jpg", "gg:Lemark District 03.jpg", "gg:Lemark District 04.jpg", "gg:Hewdas Clock 04.jpg", "gg:Hewdas Clock 05.jpg"] });

  h.puzzle({ id: "p-mirror", loc: "mirror-hall", title: "The Mirror Hall (Reflection)", wiki: "The+Mirror+Hall",
    steps: [
      "A palace hall full of vases with a mirror-like floor: through it you see the other realm.",
      "Find the golden vase in the reflection.",
      "Break the invisible vase at the exact same spot in your own realm → Shaed Stone.",
      "You can get the ring a second time by breaking the golden vase itself, but only with attacks that go through the floor (Cyclone, Horizon Strike, Fission Strike, Sandstorm, Big Bang, Gravity Core, Concussive Shot or Firestorm, sometimes with extra area size).",
    ],
    images: ["gg:Reflection_01.jpg", "gg:Reflection_02.jpg", "gg:Reflection_03.jpg"] });

  h.puzzle({ id: "p-flames", loc: "flames-event", title: "The Flames (torch) puzzle", varies: false, wiki: "The+Flames+Event",
    steps: [
      "Shooting a torch flips its colour and the colour of its neighbours. All white → White Pawn Stamp, all blue → Black Pawn Stamp (you only get one).",
      "The two walls start opposite to each other. For the Black Pawn Stamp start on the right wall, for the White Pawn Stamp start on the left wall.",
      "1. Shoot the middle torch so it becomes the colour of the ring you want.",
      "2. Shoot the torches at both ends: that whole wall is now your colour.",
      "3. On the other wall, shoot the middle torch so it becomes the OPPOSITE colour.",
      "4. Shoot the torches at both ends: that wall is now all the opposite colour.",
      "5. Shoot one end torch: it and its neighbour turn your colour.",
      "6. From the other end of that wall, shoot the 2nd torch: the last 3 turn your colour and the door opens.",
    ],
    tip: "Sometimes only one torch on a wall has a different colour, which makes it unsolvable. Leave the dungeon to reset it.",
    images: ["gg:Black_and_White_02.jpg", "gg:Black_and_White_03.jpg"] });

  h.puzzle({ id: "p-statues", loc: "statues-event", title: "The Fae statues and the Plain Ribbon (Silver and Gold)", wiki: "The+Statues+Event",
    steps: [
      "Find the Plain Ribbon somewhere else in the same dungeon.",
      "Tie it around the joined hands of the two Fae on the statue.",
      "Leave the dungeon and come back: Silver Ribbon in a dark (Shaed) palace, Golden Ribbon in a light (Golden Halls) palace.",
    ],
    images: ["gg:Silver and Gold_02.jpg", "gg:Silver and Gold_03.jpg", "gg:Silver and Gold_04.jpg"] });

  h.puzzle({ id: "p-council", loc: "council-chamber",
    images: ["gg:Council_Chamber_01.jpg", "gg:Council_Chamber_02.jpg", "gg:Council_Chamber_03.jpg", "gg:Council_Chamber_04.jpg", "gg:Council_Chamber_05.jpg", "gg:Council_Chamber_06.jpg"] });
  const council = W.puzzles.find((p) => p.id === "p-council");
  if (council) council.steps = council.steps.map((s) => s.replace("set it up the same way as the real chamber", "put each High Councilor's Key at the base of a seat so it matches its reflection"));

  h.puzzle({ id: "p-postulant", loc: "postulants-parlor",
    images: ["gg:Postulant's_Parlor_02.jpg", "gg:Postulant's_Parlor_03.jpg", "gg:Postulant Fae Royal.png", "gg:Postulant GMP.png", "gg:Postulant's_Parlor_05.jpg"] });

  h.puzzle({ id: "p-safe", loc: "head-doctor-safe", title: "The Head Doctor's lullaby and the asylum safe", wiki: "Head+Doctor+and+the+Iron+Safe",
    steps: [
      "In the asylum basement a locked cell holds the Head Doctor. She asks for her three Stone-Carved Dolls.",
      "Find the three Stone-Carved Dolls around the Morrow Sanatorium and give them to her.",
      "She sings a lullaby with the code. The code is 2971.",
      "Open the safe in the office on the ground floor with 2971 → Double Barrel.",
    ],
    tip: "The code is the same every run, so you can open the safe straight away." });

  h.puzzle({ id: "p-dran-safe", loc: "locked-safe", title: "Dran Safe code", varies: true, wiki: "Locked+Safe+Losomn", rewards: ["rusted-heirloom"],
    steps: [
      "Dark room with a safe and hundreds of four-digit numbers chalked on the walls (some behind breakable debris).",
      "Turn on your flashlight: in some numbers one digit glows yellow.",
      "The code always uses the digits 1, 3, 5 and 8. Where the glowing digit sits in its 4-digit block is its place in the code (e.g. a glowing 3 in the third spot = 3rd digit).",
      "Known codes: 3581, 5813 and 8531. Try those first.",
    ],
    images: ["gg:Dran Safe hint 1.jpg", "gg:Dran Safe 01.jpg", "gg:Dran Safe entrance.jpg"] });

  h.puzzle({ id: "p-ethereal", loc: "ethereal-manor", title: "Ethereal Manor: the Strange Talisman", wiki: "Ethereal+Manor+Event", rewards: ["death-soaked-idol", "crimson-dreamstone"],
    steps: [
      "Go upstairs and let the Dreaming Dran grab you: you wake up in the dream version of the manor.",
      "Five locked rooms (two downstairs, three upstairs). Look through the small door windows: one has a red glowing pickup, the Strange Talisman; the others have a Dran in a chair.",
      "Open the room with the talisman and take it; you're sent back to the entrance. Repeat: it gets bloodier each time (4–5 pickups, the wikis differ) and then gives the Death-Soaked Idol.",
      "Wrong room = the Dran grabs you and you lose the talisman. The talisman's rooms come in the same order after a reset.",
      "Other ending: die inside the dream (Liquid Escape, Fruit of Death or your own explosives) → you wake up in the Consecrated Throne → Crimson Dreamstone on the throne.",
    ],
    tip: "Idol and Dreamstone exclude each other in one run. Dying this way doesn't kill a Hardcore character.",
    images: ["gg:Ethereal Manor inside.jpg", "gg:Ethereal Manor tormented dran.jpg", "gg:Ethereal Manor Consecrated Throne.jpg"] });

  h.puzzle({ id: "p-bells", loc: "bells-event", title: "The three bells of the Forlorn Coast", wiki: "Bells+Event", rewards: ["dark-pact"],
    steps: [
      "Shoot each bell once: it summons a wave of enemies. Kill them all to count that bell.",
      "Bell 1: Drowned Wen, next to the first small checkpoint after you're back on the coast, just before the bridge of boats.",
      "Bell 2: Mournful Promenade, in the courtyard right before the Palace of the One True King (big guy with an axe and lots of hogs).",
      "Bell 3: near the checkpoint between the Islet Tower's higher bridge and the Palace; follow the path up into the ruins at the end.",
      "All three done → Dark Pact trait.",
    ],
    images: ["gg:Forlorn Coast 07.jpg", "gg:Forlorn Coast 08.jpg"] });
})();
// The Imposter King starts in the Palace Courtyard of the Beatific Palace (wiki.gg)
(() => { const h = ((p) => (delete require.cache[p], require(p)))(require.resolve("../audit-helpers"))(module.exports);
  h.aka("beatific-palace", "Palace Courtyard");
  h.set("beatific-palace", { blurb: "Starting zone of the Imposter King storyline: you arrive in the Palace Courtyard, in front of a locked gate with a big mural missing its faces. Magic Quill for the Fae doorways." }); })();

// Puzzle pictures in the order of the steps, each with what it shows. Checked against remnant2.wiki.gg and Fextralife (Dec 2026).
(() => {
  const X = module.exports;
  const set = (id, steps, pics) => { const p = X.puzzles.find((z) => z.id === id); if (steps) p.steps = steps; p.images = pics.map(([f, c]) => `gg:${f}|${c}`); };
  set("p-clock", null, [
    ["Hewdas Clock 04.jpg", "Top of the tower: the clockwork with a piece missing"],
    ["Lemark District 03.jpg", "The big clock in the Lemark District cellar"],
    ["Lemark_District_solution.jpg", "Where the hands go (7:12)"],
    ["Lemark District 04.jpg", "The Clockwork Pinion"],
    ["Hewdas Clock 05.jpg", "Back in the tower: the Broken Timepiece"],
  ]);
  set("p-mirror", null, [
    ["Reflection_01.jpg", "The hall full of vases"],
    ["Reflection_02.jpg", "The golden vase, only visible in the reflection"],
    ["Reflection_03.jpg", "Shaed Stone from the invisible vase on your side"],
  ]);
  set("p-council", [
    "You need the Magic Quill (Jester, Beatific Palace) to open the marked doors.",
    "Talk to the three councilors; they ask you for evidence.",
    "Go through the mirror at the end of the hall into the Council Tribunal (the dark mirrored version).",
    "Put each High Councilor's Key at the foot of a seat so it matches its reflection: the big door behind the seats opens to the throne room.",
    "Climb up the left side of the King's throne to the ledge behind it: Assassin's Seal. The Assassin Dagger is stuck in the King's neck. Guards attack when you turn to leave.",
    "Inspect the dagger: the colour of its jewel matches the guilty councilor. Accuse them.",
    "Wrong accusation = fight with the Council (Fae Protector Signet).",
  ], [
    ["Council_Chamber_01.jpg", "The three councilors"],
    ["Council_Chamber_02.jpg", "The mirror at the end of the hall"],
    ["Council_Chamber_03.jpg", "A key at the foot of a seat"],
    ["Council_Chamber_04.jpg", "The way into the throne room"],
    ["Council_Chamber_05.jpg", "Climb the throne: the seal is on the ledge behind it"],
    ["Council_Chamber_06.jpg", "The dagger in the King's neck"],
  ]);
  set("p-flames", null, [
    ["Black_and_White_02.jpg", "The hall with the torches on both walls"],
    ["Black_and_White_03.jpg", "The door that opens when all torches match"],
    ["Black_and_White_04.jpg", "All blue: Black Pawn Stamp"],
    ["Black_and_White_05.jpg", "All white: White Pawn Stamp"],
  ]);
  set("p-statues", null, [
    ["Silver and Gold_02.jpg", "The Plain Ribbon, elsewhere in the dungeon"],
    ["Silver and Gold_03.jpg", "The statue of the two Fae"],
    ["Silver and Gold_04.jpg", "The ribbon tied around their hands"],
    ["Silver and Gold_06.jpg", "After leaving and coming back in a Shaed palace: Silver Ribbon"],
    ["Silver and Gold_07.jpg", "In a Golden Halls palace: Golden Ribbon"],
  ]);
  set("p-postulant", [
    "It's three-in-a-row with moving pieces: get your three white pieces in a line (straight or diagonal). Black pieces close off the room they stand on.",
    "Each loss gives a stack of Cursed (the Hex Ward ring prevents it).",
    "A winning line opens the door behind the Postulant → Royal Hunting Bow.",
    "Side rooms only open while a white piece stands on the spot with the same number (see the map). Fae Royal set: a white piece on spot 9 (top right), and no black piece on 8 so you can still get out.",
    "Game Master's Pride needs a second player who waits in room 1. Put a white piece on spot 1: the first gate opens and they go through. Then move that piece off spot 1: the second gate opens.",
  ], [
    ["Postulant's_Parlor_02.jpg", "The board with numbered spots"],
    ["Postulant's_Parlor_03.jpg", "Map: each room has the number of a spot"],
    ["Postulant's_Parlor_07.jpg", "Royal Hunting Bow behind the Postulant"],
    ["Postulant Fae Royal.png", "A board that opens the Fae Royal room"],
    ["Postulant's_Parlor_04.jpg", "The Fae Royal set"],
    ["Postulant GMP.png", "The board for Game Master's Pride (co-op)"],
    ["Postulant's_Parlor_05.jpg", "The two gates in room 1"],
  ]);
  set("p-dran-safe", null, [
    ["Dran Safe entrance.jpg", "The way in: a hole in a brick wall"],
    ["Dran Safe hint 1.jpg", "Numbers on the walls: look for the glowing digit"],
    ["Dran Safe 01.jpg", "The safe"],
    ["Dran Safe 02.jpg", "Rusted Heirloom"],
  ]);
  set("p-ethereal", null, [
    ["Ethereal Manor inside.jpg", "Inside the manor"],
    ["Ethereal Manor dran real world.jpg", "The Dreaming Dran upstairs"],
    ["Ethereal Manor tormented dran.jpg", "In the dream: a Dran in a chair means the wrong room"],
    ["Ethereal Manor Consecrated Throne.jpg", "Die in the dream: the Consecrated Throne"],
  ]);
  set("p-bells", [
    "Shoot each bell once: it summons a wave of enemies. Kill them all to count that bell.",
    "Bell 1: Drowned Wen, next to the first small checkpoint after you're back on the coast, just before the bridge of boats.",
    "Bell 2: Mournful Promenade, in the courtyard right before the Palace of the One True King (big guy with an axe and lots of hogs).",
    "Bell 3: by the checkpoint between the Islet Tower's higher bridge and the Palace, near the Palace's lower exit. Follow the path up into the ruins at the end.",
    "All three done → Dark Pact trait.",
  ], [
    ["Forlorn Coast 07.jpg", "Bell 1, downhill from Drowned Wen"],
    ["Dark_Pact_Bell_1.png", "Map: bell 1"],
    ["Forlorn Coast 13.jpg", "Bell 2, just before the Palace"],
    ["Dark_Pact_Bell_2.png", "Map: bell 2"],
    ["Forlorn Coast 14.jpg", "The Palace's lower exit"],
    ["Forlorn Coast 15.jpg", "Bell 3, round the corner from that exit"],
    ["Dark_Pact_Bell_3.png", "Map: bell 3"],
  ]);
})();
