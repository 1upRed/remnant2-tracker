window.BOSSRUSH = {
  modes: [
    { id: "triple", name: "Triple Threat", rounds: 3, xpBoss: 3000, xpDone: 3000, text: "Three bosses back to back. Quick, and a good way to try it out.",
      loot: [["trinket", "1"], ["shard", "1"]] },
    { id: "trial", name: "Trial by Fire", rounds: 7, last: true, xpBoss: 4500, xpDone: 15000, text: "Six bosses, then Annihilation. Weapons and mods can drop from here on.",
      loot: [["gear", "1"], ["trinket", "1"], ["shard", "2"], ["sim", "50%"]] },
    { id: "gauntlet", name: "The Gauntlet", rounds: 19, last: true, xpBoss: 5000, xpDone: 55000, text: "Eighteen bosses, then Annihilation. No checkpoints: die and the run is over.",
      loot: [["gear", "2"], ["trinket", "4"], ["shard", "6"], ["sim", "1"]] },
  ],
  diffs: [["survivor", "Survivor", 1], ["veteran", "Veteran", 1.2], ["nightmare", "Nightmare", 1.5], ["apocalypse", "Apocalypse", 2]],
  loot: {
    trinket: ["", "◎", "Ring or amulet"],
    gear: ["", "⚔", "Ring, amulet, weapon or mod"],
    shard: ["Corrupted_Shard_Icon.png", "◆", "Corrupted Shard"],
    sim: ["Simulacrum_Icon.png", "◇", "Simulacrum"],
  },
  codes: {
    BloatKing: "bloat-king", DranGrenadier: "gwendil", Witch: "sunken-witch", RedPrince: "red-prince", FaeArchon: "magister-dullain", Impaler: "bruin",
    NightWeaver: "nightweaver", Faelin: "faelin", Faerlin: "faerin", OneTrueKing: "one-true-king",
    Phantom: "astropath", CustodianEye: "custodians-eye", Abomination: "abomination", Hatchery: "primogenitor", Amalgam: "kelroth", Harvester: "reaper",
    NerudGuardian: "shahala", TalRatha: "tal-ratha", AlepsisTaura: "alepsis-taura",
    RootHorror: "kaeulas-shadow", MotherMind: "mother-mind", RootCultist: "legion", Shrewd: "shrewd", Kiln: "monolith-boss", ShiftingSoldier: "stonewarden",
    Ravager: "ravager", ManyFaces: "corruptor", Lydusa: "lydusa", RootEarth_TowerBoss: "annihilation",
  },
  notIn: ["cancer", "venom", "huntress", "sentinel"],
  never: ["worn-admirals-ring", "fae-warrior-ring", "huntress-spear", "familiar", "cube-gun", "cube-shield"],
};
