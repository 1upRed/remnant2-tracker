/* Boss Rush: the three kinds, the difficulties, the bosses and what a run can give you.
   Numbers from the Boss Rush page on remnant2.wiki.gg, written in our own words. */
window.BOSSRUSH = {
  // rounds go Boss, Boss, World Boss, over and over. The last round of Trial by Fire and The Gauntlet is Annihilation.
  modes: [
    { id: "triple", name: "Triple Threat", rounds: 3, xpBoss: 3000, xpDone: 3000, text: "Three bosses back to back. Quick, and a good way to try it out.",
      loot: [["trinket", "1"], ["shard", "1"]] },
    { id: "trial", name: "Trial by Fire", rounds: 7, last: true, xpBoss: 4500, xpDone: 15000, text: "Six bosses, then Annihilation. Weapons and mods can drop from here on.",
      loot: [["gear", "1"], ["trinket", "1"], ["shard", "2"], ["sim", "50%"]] },
    { id: "gauntlet", name: "The Gauntlet", rounds: 19, last: true, xpBoss: 5000, xpDone: 55000, text: "Eighteen bosses, then Annihilation. No checkpoints: die and the run is over.",
      loot: [["gear", "2"], ["trinket", "4"], ["shard", "6"], ["sim", "1"]] },
  ],
  // name, XP multiplier, skulls on the button
  diffs: [["survivor", "Survivor", 1], ["veteran", "Veteran", 1.2], ["nightmare", "Nightmare", 1.5], ["apocalypse", "Apocalypse", 2]],
  // icon file on the wiki (or a mark when there is none), name
  loot: {
    trinket: ["", "◎", "Ring or amulet"],
    gear: ["", "⚔", "Ring, amulet, weapon or mod"],
    shard: ["Corrupted_Shard_Icon.png", "◆", "Corrupted Shard"],
    sim: ["Simulacrum_Icon.png", "◇", "Simulacrum"],
  },
  // what the game calls each boss in the save -> the boss in boss-data.js
  codes: {
    BloatKing: "bloat-king", DranGrenadier: "gwendil", Witch: "sunken-witch", RedPrince: "red-prince", FaeArchon: "magister-dullain", Impaler: "bruin",
    NightWeaver: "nightweaver", Faelin: "faelin", Faerlin: "faerin", OneTrueKing: "one-true-king",
    Phantom: "astropath", CustodianEye: "custodians-eye", Abomination: "abomination", Hatchery: "primogenitor", Amalgam: "kelroth", Harvester: "reaper",
    NerudGuardian: "shahala", TalRatha: "tal-ratha", AlepsisTaura: "alepsis-taura",
    RootHorror: "kaeulas-shadow", MotherMind: "mother-mind", RootCultist: "legion", Shrewd: "shrewd", Kiln: "monolith-boss", ShiftingSoldier: "stonewarden",
    Ravager: "ravager", ManyFaces: "corruptor", Lydusa: "lydusa", RootEarth_TowerBoss: "annihilation",
  },
  // bosses that never show up in Boss Rush
  notIn: ["cancer", "venom", "huntress", "sentinel"],
  // items the end of a run never gives, although they look like they could
  never: ["worn-admirals-ring", "fae-warrior-ring", "huntress-spear", "familiar", "cube-gun", "cube-shield"],
};
