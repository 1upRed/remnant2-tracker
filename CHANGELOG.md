# What's new

## 1.7.0

Happy holidays and a happy new year, everyone!

### Added

- **Overlay:** a small window on top of the game, for people without a second screen. Your mouse goes straight through it, so it never gets in the way. Open it from **Overlay ▾** in the top bar, or with a hotkey from inside the game.
- **Overlay shapes:** **Square**, a box with everything for the place you're in, or **Round**, a minimap-style circle with a ring that fills as you collect what's there.
- **What the overlay shows:** how many items you've got in this place, bosses you haven't beaten with their weak spot and weaknesses, aberrations and what they drop, choices you can't undo with the best pick for you, items to get and how (keys you carry come first), puzzle answers, and where to go next once a place is done.
- **Overlay settings:** everything is in the Overlay menu. Pick how much it shows (Compact, Normal, Everything, or switch each part on or off), how many items to list, a corner to snap it to, the background see-through, and the text size. Use **Move or resize** to drag it, and its corner grip to resize it. **Reset to default** puts the settings back.
- **Overlay hotkeys:** show or hide the overlay, switch how much it shows, switch the shape and change the text size, all from inside the game. Click a hotkey in the Overlay menu to change it. The menu tells you when another program already uses one.
- **Share my build:** share what you're wearing, or a saved loadout, as a code or a picture from the Loadouts page, and open builds others shared with you.

### Changed

- **Faster:** the game save is read in the background, so the app keeps responding, also while the game is in front.

### Fixed

- **Full screen:** with the game closed, items at the last place you were at now count as "here" instead of "left behind".

### Known issues

- **Overlay:** Remnant 2 has to run in Borderless or Windowed mode for the overlay to show.

## 1.6.3

### Added

- **Game Pass and Epic Games:** Run Compass now reads saves from the Xbox app (Game Pass) and Epic Games, not just Steam. The Windows app finds them by itself, and the browser version has a **Choose Game Pass folder…** button.
- **Hunt check:** run cards show how many hunted items each run can still give. Pick a focus item and it tells you to keep the roll or reroll. After a reroll it checks the new roll as soon as you load in, with a reroll counter.
- **Hunt page:** it checks your current campaign in game and marks the storylines it has.
- **Blood Moon:** shows when one is up, with a pill on Blood Moon items, or the chance of one.
- **Anguish:** a step-by-step Dranception page. Each stop says what to roll, where to go, where the Dran is, and whether your campaign has it.
- **Prism:** fragments in your relic get a clear "feed it" or "keep it for now", plus a suggestion for what to put in their place. The suggestions are marked ⇄ in the wheel.

### Changed

- **Characters per store:** characters from different stores (Steam, Epic Games, Game Pass) stay separate. Each card shows its store when you have more than one.
- **Installers:** the version is in the file name.
- **Wiki:** when wiki.gg can't be reached, it shows the copy saved earlier.
- **Save read:** used-up items, and items ticked here but not in your game, are unticked when the save is read.
- **Prism Look ahead:** it shows what comes next as the prism is now, and what changes if you feed first.

### Fixed

- The "Fix these…" button did nothing.
- The Profane Soul Stone showed as a difference after you'd used it for the Profane Heart.

### Known issues

- **Game Pass and Epic Games:** neither has been tested with a real save yet, as I only have the Steam version to test on. If anything is off, please [make a bug report](https://github.com/1upRed/remnant2-tracker/issues/new/choose).
- **Dranception:** not tested yet whether the N'Erud stop works from an Adventure. Guides also disagree on where the Dran stands in the Tormented Asylum.

## 1.6.2

### Added

- Live in the top bar is now a button. It takes you to the run you're playing.
- "Co-op only" items get an orange pill wherever they show.
- Man in the Sewers: keeping the Spirit Wisp Amulet or giving it for the Outcast Ring is now a choice card.

### Changed

- What an item needs is now coloured instead of struck through: green with a ✓ when you have it, blue when this run can give it, red with a ✗ and "not in this run" when it can't.
- Places an item also needs in the same run are coloured the same way. The pill says it plainly.
- Crimson Guard Set only counts when the Gilded Chambers rolled.

### Fixed

- Stealth event: Run Compass said you got caught after a clean first try. Although it's cosmetic, it now decides from whether you picked up Burden of the Protector. A choice filled in this way corrects itself on the next save read.
- Archetype traits count as yours when you have the archetype, so they no longer show as a difference with your game.
- Once you carry the Bookbound Medallion, the "First get Misplaced Memoir" line is gone.

## 1.6.1

### Added

- Anguish: the full Dranception route (Ethereal Manor, Ward 13, Red Throne, Fractured Ingress, Tal Ratha's Refuge, Ashen Wasteland, Tormented Asylum) with a checklist of which stops your campaign has. When it has all of them, Anguish lights up, in Next steps and in the checklist: this is the run for the Occult Vessel.
- Left behind in other worlds: Next steps and the run Summary show what's still to get in the other worlds of your campaign, folded per world with the count in sight.
- Rare chance this run: items that need quest items from two or more random dungeons stand out, with those quest items starred. This includes Nimue's Ribbon when you have one ribbon and this run's statues give the other. Next steps also names where the Tomes of Knowledge and Simulacrum are.
- Items you get with a quest item (like the Ring of Retribution with Dria's Anklet) say whether you carry it, and if not, where to get it and whether that place is in this run.
- Needs something first: says where your campaign gives you what's missing. If it can't (like the Red Doe Sigil for the Cervine Keepsake, which only comes from The Eternal Empress), the item's box on its place's page says so: items stay with your character when you reroll, so you can get it in an Adventure or your next campaign.
- The Ward 13 page also lists what Wallace and the others make there from something you bring, like the Alchemist from the Mysterious Stone, the Ritualist and the Engineer.
- Dreams for the Dreamcatcher (Nimue's, Huntress's and Walker's Dream) are at their places, read from your inventory.
- Root Earth: Invader and Untouchable (Bane in the Twilight Vale), with the Dreamcatcher as what you need first, and exact spots for the Root Earth items. Item boxes say what an item is needed for.
- Puzzle pictures with captions for Leto's Stash, Bastion, Portal Inertia, Neck Coil, the Energy Event and Island Jump.
- Wide screens: a zoom box in the top bar, Your fights in two columns, and tidier run, character and build cards.

### Changed

- Events inside a dungeon or area are now on that place's page, with their choices, puzzles and items. Which events those are comes from your game save, so it changes with every run: in one run The Great Sewers holds the Locked Safe and the Bone Harvester's Lair, in another something else. Secrets and areas that always belong to a place are there too, like Retreat's Horizon and the Nightweaver's Web in Nimue's Retreat. In the sidebar they're still listed under their place, and clicking one anywhere takes you to that spot on the page. The Full screen page counts them as "right here" too.
- Left behind, Next steps, Full screen and the counts in the sidebar only list what this campaign can still give you. Something that needs an item or quest item you can't get this run (like the Ring of Retribution when Harvester's Reach didn't roll, or the Cervine Keepsake without the Red Throne) is left out, and on its place's page it says "Not this run". A choice about such a quest item isn't suggested either.
- Choices and quest items only count what this run can give. A choice only shows when its place rolled (the Profane Soul Stone one only once you have the stone). Shining Essence Echo needs Tal Ratha, the Lydusa endings need the Lydusa fight, and Memory Core II and the Decorum Cipher depend on the storyline. Core Booster and Force Multiplier only count when their dungeons rolled, and say which one is missing. Seeker's Key counts 1 / 3, like the Trinity Mementos.
- Bone Harvester's Lair: now two places, the streets one (Mysterious Stone for the Alchemist) and the sewers one (Drakestone Pearl, Academic set), with the wiki's tips on getting grabbed. When your save shows both grates were already tried, the items there say the lair is closed this run.
- Statues event: the Golden Ribbon only in a Golden Halls dungeon, the Silver Ribbon only in a Shaed one, based on where your save says the event is.
- Prism, Level it up: says which prism it follows, and warns you when that's not the prism in your relic, with a button to switch. The instruction says more clearly which number to look at.

### Fixed

- Prism look ahead could give the wrong advice when it followed a practice prism, which has no real dice to read. It now only runs on a prism from your save.
- Archetype traits (like Potency) were listed as something left behind at a place. You get them by levelling the archetype to 10, so they're not listed there anymore.
- The Ethereal Manor can now show up in the Nightweaver and Imposter King storylines too, like in the game.
- The Abyssal Hook is under the well at the Forlorn Coast, not in a Bone Harvester's Lair.
- Puzzles: every picture checked against both wikis, put in step order with captions, wrong ones swapped. Fixed steps for the Tower of the Unseen cells, Power Hub, The Lament (Red Widow set, Lodestone Crown), Proving Grounds (Floodlit Diamond, Dark Sea Armada Crest), Postulant's Parlor, the Council, the bells and the Navigation Room.
- Update check: when GitHub's limit is used up, it asks the normal releases page instead.

### Known issues

- The game save doesn't record the Dranception, so the Anguish checklist shows which stops your campaign has, not which Drans you already talked to.

## 1.6.0

One bigger update, as I decided not to release 1.5.2 and 1.5.3 until I got the rest finished.

- Boss Rush: a new tab under Checklist, laid out like the game's Boss Rush screen. Start a Boss Rush and it opens by itself, with every boss of your run in order, straight from your game save: where to hit each one and how to fight it. It moves along as you beat them.
- Boss Rush also shows what it can still give you: the rings, amulets, weapons and mods you don't have yet that can drop at the end of a run. Item boxes say so too.
- Run Compass no longer mixes up Boss Rush with your campaign when it reads your save.
- Wide screens: every page now uses the whole width. Traits, Settings and Hunt split into two columns, and the items of a place in your run sit side by side, so there's less to scroll.
- Boss cards: wherever you meet a boss (the place box, your run and the Full screen page) you now see its weak spot, how much more or less damage it takes from bleed, fire, shock and acid, what you can still get there, and "How to fight": the wiki's strategy for that boss, shortened, with credit. The Bosses tab has the same for every boss.
- Stats: a new tab under Checklist. How far you are per world and per kind of item (click a row to see what's missing), bosses beaten, achievements, what's new this week, and a line of how your collection grows with your latest finds. The game save doesn't say when you got something, so Run Compass starts counting from this version: what you have now is the starting point.
- Before you reroll: at the end of Next steps and in the run Summary, Run Compass lists what the quest items you still carry can get you, in all worlds of your campaign, and where. Items they can't get you anymore are listed with the reason: a choice you made, or the place didn't roll.
- Events inside a dungeon or area are now listed under it in your run, with a line that shows they belong together, and the event's page says "This run it's inside …". It comes from your game save, so it's always the place where the event actually rolled.
- The Security Drone Maze (Stealth event) solution now has the map with the detailed route too.
- More choices fill themselves in, straight from what the game notes in your save: the stealth event (getting caught once means no Burden of the Protector this run) and the Fae Council (whether you presented the dagger). The stealth one shows the moment you get caught, not only after you finish.
- Genesis: simpler steps. Enter the code the door shows, exit, set your clock back one hour and load in again. No need to write the code down. A button opens the live code on remnant2.wiki.gg.
- Quest items you need several of show how many you carry, like "Trinity Mementos 1 / 3", instead of always "(3)".
- An item box shows each wiki picture once. Mirage showed the same three pictures twice, because its material has them too.
- Slimmer scrollbars: a thin rounded handle without the bulky track, everywhere in the app.
- Follow me is now called Full screen, and it fills the screen right away. The "Exit full screen" button takes you out again, no need to press Esc.

## 1.5.1

- Report a problem: in Settings, or Help → Report a problem in the app's menu. It opens a GitHub issue that's already filled in with your version, the last pages you opened and any errors since you opened the app. Nothing from your game save goes with it, and nothing is sent until you send the issue yourself.
- If something goes wrong inside Run Compass, a small note in the corner offers to report it.
- Item, place and quest item boxes have a small "Wrong info?" link that opens a correction for exactly that one, already filled in.
- When the wiki doesn't answer, Run Compass tries once more by itself. If it still can't, the box has a "Try again" link.

## 1.5.0

### Traits
- A new Traits tab under Loadouts. See how many trait points you have and how many are left to spend, which traits your archetypes give you for free, and how many Tomes of Knowledge are still in your current run.
- Get a suggested spread for the way you fight, the moments under Your fights and the gear you wear, shown as what to change. Or plan your own with + and −. Each loadout keeps its own traits.
- Traits now count in My loadout's numbers (health, damage taken, mod power and skill cooldowns), and My loadout tells you when you have trait points left.

### Prism
- Feed it: the fragments now sit in a wheel laid out like the game's Fragments screen (red on top, blue right, yellow left), with the ones to feed numbered. Point at one in the list and it lights up in the wheel.

### Other
- Place pictures now all come from remnant2.wiki.gg, instead of partly from Fextralife. A few small events have no picture on wiki.gg, so they show none for now.
- Item and place boxes now say that the wiki text is shortened, and link to its license (CC BY-NC-SA 4.0).
- A loadout's name now looks like a heading, and you click it to rename it.

## 1.4.0

Run Compass now plays along with you. Load your character, play, and it keeps up by itself.

### While you play

- Follow me: one big page for a second screen. It shows where you are, what to get there, choices that matter and puzzle answers, and goes along with you.
- Next steps now shows what's right here, what you left behind and what's further on.
- When you walk out of a place and leave something behind, Run Compass tells you. It also tells you when you can finally get something you were missing a key item for.
- Places get marked done by themselves, and choices fill in by themselves when you get a reward that only one option gives.
- Ward 13 has its own page, just like the worlds in your run: the people on the left, what each one has for you in the middle, and what you can make right now from the materials in your bag on the right. Walk into Ward 13 in game and it opens by itself, or click Ward 13 in the campaign bar.
- Random world drops: in a run from your game save, a ring or amulet the save knows about says where it lies.
- Aberrations that always stand in the same place (like the Dire Fiend or E.D. Alpha) are now listed in that place, so your game save tells whether they're in your run.
- Runs from your game save are cleaner: everything you'd only need for a run you fill in by hand is gone there.
- The title card when you go into a new area is lighter: a band across the middle of the screen instead of a full-screen fade, so it doesn't stutter while the game keeps your graphics card busy.

### Know more

- Item boxes explain much more: what the item does, the full explanation from remnant2.wiki.gg, and where to get the materials. Names of items, places and materials are clickable, with a Back button.
- Places in your run show what else is there in one small line: Tomes of Knowledge, Simulacrum and quest items. Click a quest item to see what it's for.
- The checklist has new tabs: Archetypes (how to unlock each one), Bosses (every boss's weak spot, what you can still get there and which aberrations drop a mutator) and Achievements, ticked from your game save.
- Campaign and Hardcore rewards are marked, and Run Compass shows which ones your account has unlocked already.

### Gear up

- Loadouts: what your character wears, how strong that is for the way you fight, what you own that's better, which fragments and prism to use and what's worth getting. Pick a boss to see what's best there, and save a loadout for it. Archetypes, rings, amulets, fragments and prisms count. Your guns don't yet.
- Builds: which two archetypes work well together for the way you fight, which of your gear to wear with them, and what it does for your damage. One click makes it a loadout.
- Prism: pick what you want to be good at, and it tells you step by step what to feed, what to take at every level up and which legendary to choose. Wrong upgrade? It changes the plan. Go back to any step, or reset it. It can also look ahead at your next upgrades (a test, off by default).
- Tabs on top of a page stand out now.

### Fixed

- Blade of Adventure was in the checklist, but it isn't in the game.
- After Reset everything, your characters stayed on the Characters tab.
- A ring or amulet lying in your run never showed as already picked up.

## 1.3.1

- Last run: when you're not in game, the Runs page shows the run you played last, with a button to open it.
- Read your game save once. From then on, loading a character in game opens that character's run by itself.
- Fixed: the Now in game banner didn't show right after reading your game save.
- Added a tip: rest at a World Stone, so the game saves and your new items show up.

## 1.3.0

- Characters: a new tab with all your Remnant 2 characters. Each one has its own items, runs and hunt list, with its own name and colour. Compare who has what.
- Read game save: fills in your run (storyline, dungeons, events, and which ring or amulet lies where) and ticks the items you own, straight from your Remnant 2 save.
- Every run stays a surprise: worlds and dungeons are blurred until you've been there in that run. Click one to reveal it early, use Reveal all for the whole world, or switch this off in Settings.
- Live updates: after the first time, the Windows app follows your game by itself. Pick something up or reach a new world, and Run Compass updates when the game saves. You can switch it off in Settings.
- Reach another dungeon or world in game, and Run Compass fades over to it with a title card. You can switch it off in Settings.
- Now in game: shows whether Remnant 2 is running, where you are, what just changed, and where Run Compass and your game don't agree.
- Settings now explains the difference between your game save and progress.json.
- A bigger, easier to read box for these notes, and the app also checks for updates while it's open.

## 1.2.0

- New Settings tab: your progress, which DLC you own, how it looks, and starting over.
- Themes: pick one of six (Run Compass, Root, Yaesha, N'Erud, Losomn, Labyrinth), change the colours yourself, or set your own background picture.
- Import your progress.json from the browser version, another PC or a backup, and save a copy any time. The Runs page explains where to find the file.
- Start over: delete all runs, untick all items, or reset everything. It always asks first and keeps a copy of your progress.

## 1.1.0

- Run Compass is now a Windows app with its own window. No Node.js needed.
- The app tells you when a new version is out.

## 1.0.0

- First version.
