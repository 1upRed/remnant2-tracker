"use strict";
/* Reads Remnant 2 save files (profile.sav and save_N.sav). It only ever reads: nothing here can write a save.
   Works in the browser, in the desktop app and in Node (scripts/read-save.js).

   The file format was worked out by Andrew Savinykh (lib.remnant2.saves and lib.remnant2.analyzer, MIT),
   t1nky and crackedmind. This is a small JavaScript version of the reading half. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SaveReader = api;
})(typeof self !== "undefined" ? self : this, function () {
  const CHUNK_TAG = 0x222222229e2a83c1n;
  const MAX_SIZE = 200 * 1024 * 1024; // a real save is a few MB; this only stops broken files

  // ---------------------------------------------------------------- unpacking
  async function inflate(bytes) {
    const out = new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate")));
    return new Uint8Array(await out.arrayBuffer());
  }

  // file = 12 byte header, then zlib chunks of up to 128 KB
  async function unpack(input) {
    const file = ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : new Uint8Array(input);
    const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
    if (file.length < 61 || view.getBigUint64(12, true) !== CHUNK_TAG) throw new Error("This isn't a Remnant 2 save file.");
    const version = view.getInt32(8, true);
    if (version !== 9) throw new Error(`This save has format version ${version}; Run Compass knows version 9.`);
    const parts = [];
    let size = 8, pos = 12;
    while (pos < file.length) {
      if (pos + 49 > file.length || view.getBigUint64(pos, true) !== CHUNK_TAG) throw new Error("The save file is damaged.");
      const packed = Number(view.getBigUint64(pos + 17, true));
      pos += 49;
      if (pos + packed > file.length) throw new Error("The save file is incomplete. Was the game still saving?");
      const part = await inflate(file.subarray(pos, pos + packed)).catch(() => { throw new Error("The save file is damaged."); });
      parts.push(part);
      size += part.length;
      if (size > MAX_SIZE) throw new Error("The save file is too big.");
      pos += packed;
    }
    const out = new Uint8Array(size);
    let at = 8;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }

  // ---------------------------------------------------------------- reading
  const ascii = new TextDecoder("latin1");
  const utf16 = new TextDecoder("utf-16le");

  class Reader {
    constructor(bytes) {
      this.b = bytes;
      this.v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      this.p = 0;
    }
    u8() { return this.v.getUint8(this.p++); }
    i16() { this.p += 2; return this.v.getInt16(this.p - 2, true); }
    u16() { this.p += 2; return this.v.getUint16(this.p - 2, true); }
    i32() { this.p += 4; return this.v.getInt32(this.p - 4, true); }
    u32() { this.p += 4; return this.v.getUint32(this.p - 4, true); }
    f32() { this.p += 4; return this.v.getFloat32(this.p - 4, true); }
    f64() { this.p += 8; return this.v.getFloat64(this.p - 8, true); }
    i64() { this.p += 8; return this.v.getBigInt64(this.p - 8, true); }
    u64() { this.p += 8; return this.v.getBigUint64(this.p - 8, true); }
    bytes(n) {
      if (n < 0 || this.p + n > this.b.length) throw new Error("The save file is damaged.");
      this.p += n;
      return this.b.subarray(this.p - n, this.p);
    }
    str() {
      const n = this.i32();
      if (n === 0) return null;
      if (n < 0) return utf16.decode(this.bytes(-n * 2).subarray(0, (-n - 1) * 2));
      return ascii.decode(this.bytes(n).subarray(0, n - 1));
    }
    guid() { return [this.u32(), this.u32(), this.u32(), this.u32()].map((x) => x.toString(16).toUpperCase().padStart(8, "0")).join("-"); }
    skipGuid() { if (this.u8()) this.p += 16; }
  }

  function readName(r, ctx) {
    let i = r.u16();
    if (i & 0x8000) { i &= 0x7fff; r.i32(); }
    if (i >= ctx.names.length) throw new Error("The save file uses an unknown name.");
    return ctx.names[i];
  }

  // a value inside an array or map (no property header in front of it)
  function readRaw(r, ctx, type) {
    switch (type) {
      case "IntProperty": return r.i32();
      case "Int16Property": return r.i16();
      case "UInt16Property": return r.u16();
      case "UInt32Property": return r.u32();
      case "Int64Property": return r.i64();
      case "UInt64Property": return r.u64();
      case "FloatProperty": return r.f32();
      case "DoubleProperty": return r.f64();
      case "BoolProperty": case "ByteProperty": return r.u8();
      case "StrProperty": case "SoftClassPath": case "SoftObjectProperty": return r.str();
      case "NameProperty": return readName(r, ctx);
      case "StructProperty": return r.guid();
      case "ObjectProperty": { const i = r.i32(); return i === -1 ? null : ctx.objects[i]; }
      case "TextProperty": {
        r.u32();
        const kind = r.u8();
        if (kind === 0) { r.str(); r.str(); return r.str(); }
        if (kind === 255) return r.u32() ? r.str() : null;
        throw new Error("Unknown text in the save file.");
      }
      case "EnumProperty": { readName(r, ctx); r.skipGuid(); return readName(r, ctx); }
      case "MapProperty": return readMap(r, ctx);
      case "ArrayProperty": return readArray(r, ctx);
      default: throw new Error(`Unknown value type ${type} in the save file.`);
    }
  }

  function readMap(r, ctx) {
    const kt = readName(r, ctx), vt = readName(r, ctx);
    r.skipGuid();
    for (let n = r.i32(); n > 0; n--) readRaw(r, ctx, kt);
    const out = [];
    for (let n = r.i32(); n > 0; n--) { const k = readRaw(r, ctx, kt); out.push([k, readRaw(r, ctx, vt)]); }
    return out;
  }

  function readArray(r, ctx) {
    const type = readName(r, ctx);
    r.skipGuid();
    const n = r.u32();
    const out = [];
    if (type === "StructProperty") {
      r.p += 12; // name, type, size, index
      const st = readName(r, ctx);
      r.p += 16;
      r.skipGuid();
      for (let i = 0; i < n; i++) out.push(readStruct(r, ctx, st));
    } else for (let i = 0; i < n; i++) out.push(readRaw(r, ctx, type));
    return out;
  }

  function readStruct(r, ctx, type) {
    switch (type) {
      case "SoftClassPath": case "SoftObjectPath": return r.str();
      case "Timespan": case "DateTime": return Number(r.i64()) / 1e7; // seconds
      case "Guid": return r.guid();
      case "Vector": case "Rotator": return [r.f64(), r.f64(), r.f64()];
      case "PersistenceBlob": {
        const inner = new Reader(r.bytes(r.i32()));
        if (ctx.classPath === "/Game/_Core/Blueprints/Base/BP_RemnantSaveGameProfile") return readArchive(inner, true, false);
        return readContainer(inner);
      }
      default: return readProps(r, ctx);
    }
  }

  function readProps(r, ctx) {
    const out = {};
    for (;;) {
      const name = readName(r, ctx);
      if (name === "None") return out;
      const type = readName(r, ctx);
      const size = r.u32();
      r.u32();
      let v;
      if (name === "FowVisitedCoordinates") { r.bytes(size + 19); v = null; } // fog of war, big and not needed
      else if (type === "ByteProperty") { const e = readName(r, ctx); r.skipGuid(); v = e === "None" ? r.u8() : readName(r, ctx); }
      else if (type === "BoolProperty") { v = r.u8(); r.skipGuid(); }
      else if (type === "StructProperty") { const st = readName(r, ctx); r.p += 16; r.skipGuid(); v = readStruct(r, ctx, st); }
      else if (type === "EnumProperty" || type === "MapProperty" || type === "ArrayProperty") v = readRaw(r, ctx, type);
      else { r.skipGuid(); v = readRaw(r, ctx, type); }
      if (!(name in out)) out[name] = v;
    }
  }

  const VARIABLE_KEYS = new Set(["GlobalVariables", "Variables", "Variable", "PersistenceKeys", "PersistanceKeys1", "PersistenceKeys1"]);

  function readVariables(r, ctx) {
    readName(r, ctx);
    r.u64();
    const out = {};
    for (let n = r.i32(); n > 0; n--) {
      const name = readName(r, ctx), type = r.u8();
      out[name] = type === 0 ? null : type === 3 ? r.f32() : type === 4 ? readName(r, ctx) : r.u32();
    }
    return out;
  }

  // a set of game objects: { name, path, props, components }
  function readArchive(r, hasVersion, hasPath) {
    const ctx = { names: [], objects: [], classPath: null };
    if (hasVersion) r.p += 8;
    if (hasPath) { ctx.classPath = r.str(); r.str(); }
    const namesAt = Number(r.u64());
    r.u32();
    const objectsAt = Number(r.u64());
    const dataAt = r.p;

    r.p = namesAt;
    for (let n = r.i32(); n > 0; n--) ctx.names.push(r.str() || "");

    r.p = objectsAt;
    for (let n = r.i32(), i = 0; i < n; i++) {
      const loaded = r.u8() !== 0;
      const o = { name: null, path: null, props: {}, components: {} };
      o.path = loaded && i === 0 && ctx.classPath ? ctx.classPath : r.str();
      if (!loaded) { o.name = readName(r, ctx); o.outer = r.u32(); }
      ctx.objects.push(o);
    }

    r.p = dataAt;
    for (const o of ctx.objects) {
      r.i32();
      const len = r.u32(), start = r.p;
      if (len > 0) { o.props = readProps(r, ctx); r.p = start + len; }
      if (r.u8()) {
        for (let n = r.u32(); n > 0; n--) {
          const key = r.str();
          const clen = r.i32(), cstart = r.p;
          const c = VARIABLE_KEYS.has(key) ? readVariables(r, ctx) : readProps(r, ctx);
          if (!(key in o.components)) o.components[key] = c;
          r.p = cstart + clen;
        }
      }
    }
    return { classPath: ctx.classPath, objects: ctx.objects };
  }

  // a level: a list of actors, each with its own little archive
  function readContainer(r) {
    r.u32();
    const indexAt = r.i32(), dynamicAt = r.i32();
    r.p = indexAt;
    const info = [];
    for (let n = r.u32(); n > 0; n--) info.push({ id: r.u64(), at: r.i32(), size: r.i32() });
    const actors = [], byId = new Map();
    for (const x of info) {
      r.p = x.at;
      const a = new Reader(r.bytes(x.size));
      if (a.u32()) a.p += 80; // position in the level
      const actor = { cls: null, objects: readArchive(a, false, false).objects };
      actors.push(actor);
      byId.set(x.id, actor);
    }
    r.p = dynamicAt;
    for (let n = r.u32(); n > 0; n--) {
      const id = r.u64();
      r.p += 80;
      r.str();
      const cls = r.str(), a = byId.get(id);
      if (a) a.cls = cls;
    }
    return { actors };
  }

  async function parse(bytes) {
    const r = new Reader(await unpack(bytes));
    r.p = 12;
    const build = r.i32();
    return { build, ...readArchive(r, true, true) };
  }

  // ---------------------------------------------------------------- what Run Compass needs from it
  const shortName = (x) => String((x && x.path) || x || "").split(".").pop().replace(/_C$/, "");

  // profile.sav -> the characters, with everything each one owns
  function characters(save) {
    const root = save.objects[0].props;
    const list = [];
    (root.Characters || []).forEach((c, slot) => {
      const data = c && c.props.CharacterData;
      const inv = data && data.objects[0].components.Inventory;
      if (!inv) return; // just created, not played yet
      const traits = (data.objects[0].components.Traits || {}).Traits || [];
      const arch = (x) => (/Archetype_([A-Za-z]+?)(_UI|\.|$)/.exec(x || "") || [])[1] || "";
      const owned = new Set();
      const prisms = [], materials = {}, goals = {}, fragments = {};
      for (const i of inv.Items || []) {
        const had = (i.InstanceData && i.InstanceData.props) || {}, n = had.Quantity;
        if (n === 0) continue;
        if (/\/PrismStone\//.test((i.ItemBP && i.ItemBP.path) || "")) prisms.push({ id: shortName(i.ItemBP), level: had.Level || 0, seed: had.CurrentSeed || 0, xp: had.PendingExperience || 0, fed: (had.CurrentFeedData || []).map((x) => [x.RowName, x.FedLevel || 0]), parts: (had.CurrentSegments || []).map((x) => [x.RowName, x.Level || 1]) });
        const frag = /^RelicFragment_(.+)$/.exec(shortName(i.ItemBP));
        if (frag) fragments[frag[1]] = Math.max(fragments[frag[1]] || 0, had.Level || 1);
        const mat = /^Material_(TomeOfKnowledge|Simulacrum|LumeniteCrystal|LumeniteCorrupted|RelicDust)$/.exec(shortName(i.ItemBP));
        if (mat) materials[mat[1]] = n === undefined ? 1 : n;
        owned.add(shortName(i.ItemBP));
      }
      // what's being worn, and which prism sits in the relic
      const on = (inv.Items || []).filter((i) => i.EquipmentSlotIndex >= 0 && i.ItemBP);
      const relic = on.find((i) => i.EquipmentSlotIndex === 10);
      const inRelic = relic && (inv.Items || []).find((i) => /\/PrismStone\//.test((i.ItemBP && i.ItemBP.path) || "") && i.InstanceData && i.InstanceData.props.EquippedModItemID === relic.ID);
      const worn = { items: on.map((i) => ({ slot: i.EquipmentSlotIndex, id: shortName(i.ItemBP) })), prism: inRelic ? shortName(inRelic.ItemBP) : "", traits: {},
        frags: (inv.Items || []).filter((i) => relic && /^RelicFragment_/.test(shortName(i.ItemBP)) && i.InstanceData && i.InstanceData.props && i.InstanceData.props.EquippedModItemID === relic.ID).map((i) => [shortName(i.ItemBP).slice(14), i.InstanceData.props.Level || 1]) };
      for (const t of traits) if (t.Level) worn.traits[shortName(t.TraitBP).replace(/^Trait_/, "").toLowerCase()] = t.Level; // also "archetype_hunter": how far that archetype is
      for (const g of (data.objects[0].components.Challenge || {}).ObjectiveProgressList || []) goals[String(g.ObjectiveID)] = g.Progress || 0;
      for (const t of traits) owned.add(shortName(t.TraitBP));
      worn.points = (data.objects[0].components.Traits || {}).TraitPoints || c.props.TraitRank || 0; // trait points earned
      worn.orb = owned.has("Consumable_OrbOfUndoing"); // needed to move trait points around
      list.push({
        slot,
        archetypes: [arch(c.props.Archetype), arch(c.props.SecondaryArchetype)].filter(Boolean),
        hardcore: c.props.CharacterType === "ERemnantCharacterType::Hardcore",
        powerLevel: c.props.ItemLevel || 0,
        traitRank: c.props.TraitRank || 0,
        owned: [...owned],
        prisms, materials, goals, fragments, worn,
      });
    });
    return { active: root.ActiveCharacterIndex || 0, characters: list, awards: (root.AccountAwards || []).map((a) => shortName(a)) };
  }

  const MODES = {
    campaign: { quest: "Quest_Campaign", parts: ["World1", "Labyrinth", "World2", "World3", "RootEarth"] },
    adventure: { quest: "Quest_AdventureMode", parts: ["Quest"] },
  };
  const cleanEvent = (cls) => String(cls || "").replace(/_C$/, "").replace(/_V2$/, "").replace(/_OneShot$/, "");

  function rolled(containers, mode) {
    const main = containers.get("/Game/Maps/Main.Main:PersistentLevel");
    const isMeta = (a) => a.cls && a.cls.startsWith(MODES[mode].quest) && !!a.objects[0].components;
    const metaActor = main && main.actors.filter(isMeta).pop();
    if (!metaActor) return null;
    const meta = metaActor.objects[0];
    const level = containers.get(`/Game/Quest_${meta.props.ID}_Container.Quest_Container:PersistentLevel`);
    if (!level) return null;
    const ids = MODES[mode].parts.map((x) => (meta.components[x] || {}).QuestID);
    if (ids.some((x) => x === undefined)) return null;

    const zones = [], events = [];
    for (const a of level.actors) {
      const o = a.objects[0];
      if (a.cls === "ZoneActor") zones.push(o.props);
      else if ("ID" in o.props) events.push({ cls: a.cls || "", o });
    }
    const been = new Set(); // zones the character has set foot in get their own level in the save
    for (const key of containers.keys()) { const m = /^\/Game\/Zone_(\d+)_/.exec(key); if (m) been.add(+m[1]); }
    const zoneQuests = new Set(zones.map((z) => z.QuestID));
    const isDone = (e) => e.o.props.QuestState === "EQuestState::Complete";
    // the little notes the game keeps on an event, like Flawless on the stealth event: only plain numbers, they can tell a choice
    const notes = (e) => {
      const out = {};
      for (const src of [e.o.props, (e.o.components || {}).Variables]) for (const [k, v] of Object.entries(src || {})) if (typeof v === "number" || typeof v === "bigint") out[k] = Number(v);
      // and what of it is used up, like the two grabs of a Bone Harvester's lair: "gone_<part>": how many
      for (const [k, c] of Object.entries(e.o.components || {})) if (c && Array.isArray(c.Spawns)) out["gone_" + k] = c.Spawns.filter((s) => s && (s.props || s).Destroyed).length;
      return out;
    };
    const isTaken = (e) => ((e.o.components.Loot || {}).Spawns || []).some((s) => s && (s.props || s).Destroyed);
    // the Blood Moon (Yaesha): up right now (IsBloodMoon on the campaign or adventure), and the chance it comes
    // in the next area you load into (the Blood Moon event keeps CurrentChance; it grows while there's none)
    const bmEvent = events.find((e) => /^Quest_Event_Bloodmoon/.test(e.cls) && e.o.components && e.o.components.BloodMoon && "CurrentChance" in e.o.components.BloodMoon);
    const bloodMoon = { on: !!Number((meta.components.Variables || {}).IsBloodMoon || 0), chance: bmEvent ? Number(bmEvent.o.components.BloodMoon.CurrentChance) : null };

    const worlds = ids.map((qid, i) => {
      const starts = zones.filter((z) => z.QuestID === qid && z.ParentZoneID === undefined);
      const start = starts.find((z) => /one1/.test(z.NameID || "")) || starts[0];
      const w = { part: MODES[mode].parts[i], category: "", story: "", storyDone: false, visited: false, places: [], took: [] };
      const queue = start ? [start] : [], seen = new Set();
      const lab = ids[1];
      while (queue.length) {
        const z = queue.shift();
        if (seen.has(z.Label)) continue;
        seen.add(z.Label);
        for (const l of z.ZoneLinks || []) {
          if (!w.category && l.Category && l.Category !== "None") w.category = l.Category;
          if (l.Type !== "EZoneLinkType::Link" || !l.DestinationZone || l.DestinationZone === "None" || /CardDoor/.test(l.NameID || "")) continue;
          const to = zones.find((x) => x.NameID === l.DestinationZone);
          if (!to || seen.has(to.Label)) continue;
          if (mode === "campaign" && (to.QuestID === lab) !== (qid === lab)) continue;
          queue.push(to);
        }
        const place = { name: z.Label, visited: been.has(z.ID), events: [], drops: [] };
        if (place.visited) w.visited = true;
        for (const e of events) {
          if (e.used) continue;
          const byQuest = e.o.props.ID === z.QuestID;
          if (!byQuest && !(e.o.props.ZoneID === z.ID && !zoneQuests.has(e.o.props.ID))) continue;
          e.used = true;
          for (const c of Object.values(e.o.components || {})) for (const sp of (c && c.Spawns) || []) { // things that lay there and are gone now: you picked them up
            const x = sp && (sp.props || sp), what = x && x.Destroyed && x.SpawnEntry && (x.SpawnEntry.props || x.SpawnEntry);
            if (what && what.Type === "ESpawnType::Item") w.took.push(shortName(what.ActorBP));
          }
          const name = cleanEvent(e.cls);
          if (byQuest && /^Quest_Story/.test(name)) { w.story = name; w.storyDone = isDone(e); continue; }
          if (byQuest) place.events.push({ name, done: isDone(e), notes: notes(e) });
          else if (/^Quest_Event_Trait/.test(name)) place.trait = { taken: isTaken(e) };
          else if (/Simulacrum/.test(name)) place.simulacrum = { taken: isTaken(e) };
          else if (/^Quest_Event_(Ring|Amulet)_/.test(name)) place.drops.push({ name: name.slice(12), taken: isTaken(e) });
          else place.events.push({ name, done: isDone(e), notes: notes(e) });
        }
        w.places.push(place);
      }
      return w;
    });
    // the World Stone or checkpoint you'd respawn at
    let at = null;
    const link = meta.props.RespawnLinkNameID;
    if (/Waypoint_Town/.test(link || "")) at = { place: "Ward 13" };
    else for (const z of zones) {
      const l = (z.ZoneLinks || []).find((x) => x.NameID === link);
      if (!l) continue;
      const i = ids.indexOf(z.QuestID), w = worlds.findIndex((x) => x.places.some((p) => p.name === z.Label));
      at = { place: z.Label, stone: l.Type === "EZoneLinkType::Waypoint" ? l.Label || "" : "", world: i >= 0 ? i : w };
      break;
    }
    if (!at) { // some checkpoints aren't listed as a link: then at least the area
      const z = zones.find((x) => x.ID !== undefined && x.ID === meta.props.RespawnZoneID);
      if (z) at = { place: z.Label, stone: "", world: worlds.findIndex((x) => x.places.some((p) => p.name === z.Label)) };
    }
    // you've certainly been where you respawn, and where you finished something
    if (at && at.world >= 0) { const w = worlds[at.world], p = w.places.find((x) => x.name === at.place); w.visited = true; if (p) p.visited = true; }
    for (const w of worlds) for (const p of w.places) if (p.events.some((e) => e.done)) p.visited = w.visited = true;
    return {
      at,
      difficulty: ["", "Survivor", "Veteran", "Nightmare", "Apocalypse"][meta.props.Difficulty || 1] || "",
      rollId: meta.props.ID,
      bloodMoon,
      carry: ((meta.components.RemnantPlayerInventory || {}).Items || []).filter((i) => !i.Hidden).map((i) => shortName(i.ItemBP).replace(/^Quest_Item_/, "")), // quest items
      // how many of each: the game only writes Quantity when there's more than one
      carryN: Object.fromEntries(((meta.components.RemnantPlayerInventory || {}).Items || []).filter((i) => !i.Hidden).map((i) => [shortName(i.ItemBP).replace(/^Quest_Item_/, ""), ((i.InstanceData && i.InstanceData.props) || {}).Quantity || 1])),
      worlds,
    };
  }

  // save_N.sav -> the Boss Rush this character is in: every round in order, which boss, and which are beaten.
  // A run is a few "Run" quests of three rounds each (boss, boss, world boss), plus Annihilation at the end of the long ones.
  // Each round is a horde dungeon quest, with the boss fight as its child, and the next round's dungeon as the fight's child.
  function bossRush(save) {
    const all = save.objects.flatMap((o) => (o.props.Blob && o.props.Blob.actors) || []);
    const top = all.find((a) => /^Quest_BossRush_(?!Run)/.test(a.cls) && a.objects[0] && a.objects[0].props.SlotID === 2);
    if (!top) return null;
    const id = top.objects[0].props.ID, quests = [];
    for (const a of all) { const p = a.objects[0] && a.objects[0].props; if (p && p.ID && p.ParentQuestID && a.cls !== "ZoneActor") quests.push({ cls: shortName(a.cls), p }); }
    const kids = (q) => quests.filter((x) => x.p.ParentQuestID === q);
    const done = (q) => String(q.p.QuestState || "").endsWith("Complete");
    const code = (cls) => cls.replace(/^Quest_(Miniboss_|Boss_)?/, "").replace(/(_Dungeon)?_BR$/, "");
    const rounds = [];
    for (const run of kids(id).filter((x) => x.cls === "Quest_BossRush_Run").sort((a, b) => a.p.ID - b.p.ID)) {
      let stage = kids(run.p.ID).find((x) => x.cls.endsWith("_Dungeon_BR"));
      while (stage) {
        const fight = kids(stage.p.ID).find((x) => x.cls.endsWith("_BR") && !x.cls.endsWith("_Dungeon_BR"));
        rounds.push({ code: code((fight || stage).cls), done: fight ? done(fight) : false });
        stage = fight && kids(fight.p.ID).find((x) => x.cls.endsWith("_Dungeon_BR"));
      }
    }
    const last = kids(id).find((x) => x.cls === "Quest_RootEarth_TowerBoss_BR");
    if (last) rounds.push({ code: "RootEarth_TowerBoss", done: done(last) });
    return rounds.length ? { kind: shortName(top.cls), rounds } : null;
  }

  // save_N.sav -> what rolled in this character's campaign and adventure
  function world(save) {
    const containers = new Map();
    for (const o of save.objects) if (o.props.Key && o.props.Blob && o.props.Blob.actors) containers.set(String(o.props.Key).replace(/^pc:/, ""), o.props.Blob);
    return {
      timePlayed: save.objects[0].props.TimePlayed || 0, // seconds
      active: ["campaign", "adventure", "bossrush"][save.objects[0].props.LastActiveRootSlot] || "campaign", // slot 2 is Boss Rush
      campaign: rolled(containers, "campaign"),
      adventure: rolled(containers, "adventure"),
      rush: bossRush(save), // not called "bossrush": that is the name of the mode, and world[mode] must stay campaign/adventure only
      // the banner of where you are: in Boss Rush mode, this is how we can tell you're back in Ward 13
      where: String(save.objects[0].props.LocationImage || "").split("/").pop().split(".")[0],
    };
  }

  return { unpack, parse, characters, world };
});
