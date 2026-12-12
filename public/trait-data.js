/* Traits: what each one does per level, who gets it for free, and what it goes well with. Used by traits.js and loadout.js.
   Values from remnant2.wiki.gg (Trait page and each archetype's "core trait allocation").
   per: the effect of one level (level 10 = 10x). t: how to say it, {v} is the value. b: what it adds to the loadout numbers per level
   (same keys as loadout-data.js). w: how much it helps each way of fighting, 0-10. need: moments under "Your fights" that make it better. */
window.TRAITS = {
  max: 85, // the most trait points you can earn (since The Awakened King)
  // the five free points your primary archetype puts into the core traits
  core: {
    alchemist: { vigor: 1, expertise: 2, spirit: 2 }, archon: { vigor: 1, endurance: 1, spirit: 3 }, challenger: { vigor: 3, endurance: 2 },
    engineer: { vigor: 2, endurance: 3 }, explorer: { endurance: 2, expertise: 1, spirit: 2 }, gunslinger: { vigor: 2, endurance: 1, expertise: 2 },
    handler: { vigor: 1, endurance: 1, expertise: 3 }, hunter: { vigor: 1, endurance: 2, expertise: 2 }, invader: { endurance: 4, spirit: 1 },
    invoker: { vigor: 2, expertise: 3 }, medic: { vigor: 2, expertise: 2, spirit: 1 }, ritualist: { expertise: 2, spirit: 3 },
    summoner: { vigor: 1, expertise: 1, spirit: 3 }, warden: { endurance: 1, expertise: 2, spirit: 2 },
  },
  // each archetype's own trait: free at the archetype's level while it's equipped, buyable by anyone once it's level 10
  arch: {
    alchemist: "potency", archon: "flash-caster", challenger: "strong-back", engineer: "fortify", explorer: "swiftness", gunslinger: "ammo-reserves",
    handler: "kinship", hunter: "longshot", invader: "untouchable", invoker: "gifted", medic: "triage", ritualist: "affliction", summoner: "regrowth", warden: "barrier",
  },
  info: {
    // core: everyone has these
    vigor: { per: 3, t: "+{v} max health", b: { hp: 3 }, w: { rng: 7, mel: 8, mod: 7, skl: 7, sts: 7, tank: 9 }, need: { hurt: 2, low: 2 } },
    endurance: { per: 3, t: "+{v} max stamina", w: { rng: 4, mel: 8, mod: 3, skl: 3, sts: 3, tank: 5 }, need: { dodge: 2, still: 2 } },
    spirit: { per: 2, t: "+{v}% mod power", b: { gen: 2 }, w: { rng: 3, mel: 2, mod: 9, skl: 2, sts: 5, tank: 2 }, need: { cast: 1 } },
    expertise: { per: 2, t: "{v}% shorter skill cooldowns", b: { cdn: 2 }, w: { rng: 3, mel: 3, mod: 3, skl: 9, sts: 6, tank: 4 }, need: { cast: 2 } },
    // archetype traits
    affliction: { per: 10, t: "+{v}% status effect duration", w: { rng: 2, mel: 2, mod: 4, skl: 3, sts: 9, tank: 1 }, need: { status: 3 } },
    "ammo-reserves": { per: 5, t: "+{v}% ammo reserves", w: { rng: 6, mel: 0, mod: 2, skl: 1, sts: 2, tank: 1 } },
    barrier: { per: 1.5, t: "+{v}% shield amount", w: { tank: 5 }, need: { shield: 4 } },
    "flash-caster": { per: 5, t: "{v}% faster casting of mods and skills", w: { rng: 2, mel: 1, mod: 7, skl: 7, sts: 5, tank: 2 }, need: { cast: 2 } },
    fortify: { per: 5, t: "+{v}% armor effectiveness", w: { rng: 3, mel: 4, mod: 3, skl: 3, sts: 3, tank: 7 }, need: { heavy: 2, hurt: 1 } },
    gifted: { per: 3, t: "+{v}% skill duration", w: { skl: 7, sts: 3, tank: 2 }, need: { cast: 1 } },
    kinship: { per: 8, t: "{v}% less friendly fire, both ways", w: {}, need: { ally: 1 } },
    longshot: { per: 0.6, t: "+{v} m ideal range for your guns", w: { rng: 5 } },
    potency: { per: 10, t: "+{v}% consumable duration", w: { rng: 2, mel: 2, mod: 2, skl: 2, sts: 2, tank: 3 } },
    regrowth: { per: 0.15, t: "+{v} health per second", w: { rng: 3, mel: 4, mod: 3, skl: 3, sts: 3, tank: 6 }, need: { hurt: 1 } },
    "strong-back": { per: 1.5, t: "+{v} weight before your armor counts as heavier", w: { rng: 4, mel: 5, mod: 3, skl: 3, sts: 3, tank: 4 }, need: { heavy: 3, light: 2, dodge: 1 } },
    swiftness: { per: 1.5, t: "+{v}% movement speed, and faster vaulting, ladders and wading", w: { rng: 4, mel: 4, mod: 3, skl: 3, sts: 3, tank: 2 } },
    triage: { per: 5, t: "+{v}% healing", w: { tank: 6, rng: 2, mel: 2, mod: 2, skl: 2, sts: 2 }, need: { relic: 2, ally: 1 } },
    untouchable: { per: 3, t: "+{v}% longer dodge window", w: { rng: 3, mel: 4, mod: 2, skl: 2, sts: 2, tank: 4 }, need: { dodge: 3, still: 3 } },
    // unlocked by playing
    amplitude: { per: 5, t: "+{v}% bigger areas and auras", w: { rng: 2, mel: 2, mod: 6, skl: 6, sts: 6, tank: 2 }, need: { cast: 1 } },
    "arcane-strike": { per: 5, t: "+{v}% mod power from melee hits", w: { mel: 4, mod: 2 }, need: { melee: 3 } },
    barkskin: { per: 1, t: "{v}% less damage taken", b: { dr: 1 }, w: { rng: 8, mel: 8, mod: 7, skl: 7, sts: 7, tank: 10 }, need: { hurt: 2, close: 1 } },
    "blood-bond": { per: 1, t: "your summons take {v}% of the damage you'd take", w: { tank: 2 }, need: { summon: 5 } },
    bloodstream: { per: 0.3, t: "+{v} grey health back per second", w: { rng: 3, mel: 5, mod: 3, skl: 3, sts: 3, tank: 6 }, need: { grey: 4, hurt: 1 } },
    chakra: { per: 3, t: "+{v}% mod duration", w: { mod: 6, sts: 3 }, need: { cast: 1 } },
    "dark-pact": { per: 3, t: "+{v}% of damage taken turns into grey health", w: { mel: 3, tank: 5 }, need: { grey: 4 } },
    insight: { per: 1, t: "+{v} mod power every second, all by itself", w: { rng: 2, mod: 8, sts: 4 }, need: { cast: 1 } },
    fitness: { per: 3, t: "+{v}% longer dodges", w: { rng: 3, mel: 5, mod: 2, skl: 2, sts: 2, tank: 3 }, need: { dodge: 3, still: 2 } },
    footwork: { per: 5, t: "+{v}% movement speed while aiming", w: { rng: 6, mod: 2, sts: 2 } },
    glutton: { per: 3.5, t: "{v}% faster use of consumables and your relic", w: { rng: 2, mel: 2, mod: 2, skl: 2, sts: 2, tank: 4 }, need: { relic: 3 } },
    handling: { per: 3, t: "{v}% less spread and recoil", w: { rng: 8 } },
    leech: { per: 5, t: "+{v}% lifesteal", w: { rng: 3, mel: 5, tank: 4 }, need: { hurt: 1 } },
    perception: { per: 0.3, t: "+{v}% Haste (and more Slow)", w: { rng: 2, mel: 2, mod: 2, skl: 2, sts: 2 }, need: { haste: 3 } },
    preservation: { per: 3, t: "+{v}% longer shields", w: { tank: 3 }, need: { shield: 4 } },
    recovery: { per: 3, t: "+{v} stamina back per second", w: { rng: 3, mel: 7, mod: 2, skl: 2, sts: 2, tank: 3 }, need: { dodge: 2 } },
    resolute: { per: 2.5, t: "{v}% shorter stagger when hit", w: { mel: 5, tank: 5, rng: 2 }, need: { close: 2, hurt: 1 } },
    revivalist: { per: 5, t: "{v}% faster reviving, both ways", w: {}, need: { ally: 2 } },
    rugged: { per: 10, t: "+{v}% health for your archetype summons", w: {}, need: { summon: 5 } },
    scholar: { per: 1.5, t: "+{v}% experience", w: {} },
    shadeskin: { per: 2, t: "+{v}% resistance to elemental status effects", w: { tank: 4, mel: 2 }, need: { selfstat: 3 } },
    siphoner: { per: 0.3, t: "+{v}% lifesteal", w: { rng: 7, mel: 9, mod: 5, skl: 4, sts: 5, tank: 6 }, need: { hurt: 1 } },
  },
  // gear that makes a trait better: item or archetype id -> trait -> how much
  pairs: {
    "haymakers-ring": { "strong-back": 4 }, "weightless-weight": { "strong-back": 4 },
    "bisected-ring": { fitness: 3, untouchable: 2 }, "deceivers-band": { fitness: 2, untouchable: 3 }, "frivolous-band": { fitness: 2, swiftness: 2 },
    summoner: { rugged: 5, "blood-bond": 5 }, handler: { rugged: 4, "blood-bond": 3, kinship: 1 }, engineer: { rugged: 2 },
    warden: { preservation: 3 }, medic: { glutton: 2 }, alchemist: { glutton: 2 }, ritualist: { amplitude: 2 }, invoker: { amplitude: 3 },
    archon: { insight: 2, chakra: 2 }, challenger: { resolute: 2 }, invader: { fitness: 2 },
  },
};
