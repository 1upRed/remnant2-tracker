# Remnant 2 · Run Compass

<img width="3743" height="2029" alt="image" src="https://github.com/user-attachments/assets/3bc32edd-5bc1-430b-8f5c-ea77391749e5" />

A small website you run on your own PC to plan and track **Remnant 2** runs.

Pick the storyline you rolled, add the dungeons and events you find, and Run Compass shows you:

- **What you can still get** in every place of your run, with item pictures and a step-by-step guide for each item
- **Choices that lock rewards** (alt kills, Faelin/Faerin, the Lighthouse Key, …), with a warning before you confirm
- **Puzzle answers** (Water Harp songs, safe codes, dials, the Lemark clock, …), opened with a click, with solution pictures
- **Next steps**: what to grab now, what needs another item first, and which dungeons and injectables to hope for
- **A whole campaign as one run**: your first world → the Labyrinth → two more worlds → Root Earth
- **A checklist** of every weapon, armor set, ring, amulet, relic, mod, mutator and trait, with filters and search
- **Hunt**: mark items you want and get a route for the storyline that gives you the most of them

All worlds are included: Losomn, Yaesha, N'Erud, the Labyrinth and Root Earth, plus all three DLCs (The Awakened King, The Forgotten Kingdom, The Dark Horizon). You can switch DLCs you don't own off.

> Fan project. Not affiliated with Gunfire Games or Gearbox. The info was put together from the community wikis
> ([remnant2.wiki.gg](https://remnant2.wiki.gg) and [remnant2.wiki.fextralife.com](https://remnant2.wiki.fextralife.com)).
> Pictures are loaded straight from those wikis, so you need an internet connection to see them.

---

## Install (Windows)

1. **Install Node.js** (free): go to <https://nodejs.org>, download the **LTS** version and install it with the default options.
2. **Download Run Compass**: on this GitHub page click the green **Code** button → **Download ZIP**. Unzip it somewhere, for example on your Desktop.
3. Open the unzipped folder and **double-click `start.bat`**.
   - The first time it downloads what it needs (takes a minute), then your browser opens <http://localhost:3000>.
   - Keep the black window open while you use the site. Close it to stop.

Next time, just double-click `start.bat` again.

> Windows may warn about running a downloaded file. Click **More info → Run anyway**, or use the manual steps below.

## Install (Mac / Linux)

1. Install Node.js LTS from <https://nodejs.org> (or with your package manager).
2. Download the ZIP (green **Code** button → **Download ZIP**) and unzip it, or clone it:
   ```bash
   git clone https://github.com/1upRed/remnant2-tracker.git
   ```
3. In a terminal, go into the folder and run:
   ```bash
   ./start.sh
   ```
   (If it says "permission denied", run `chmod +x start.sh` once, or use `bash start.sh`.) Then open <http://localhost:3000>.

## Manual start (any system)

```bash
npm install
npm start
```

Open <http://localhost:3000>. Stop it with `Ctrl + C`.

---

## Your progress

- Your progress is saved in **`progress.json`** in this folder, and also in your browser.
- **Back it up** by copying `progress.json` somewhere safe.
- **Updating** to a new version: download the new ZIP and copy your `progress.json` into the new folder (or `git pull` if you cloned it; your `progress.json` isn't touched).

## How to use it

1. **Runs → New run**: pick the world you landed in and the storyline you got. Not sure which storyline? Type a place, boss or character you saw into the search box on that page.
2. Follow the **Story route** on the left. The number next to each place is how many items you still need there.
3. When a dungeon or event shows up in-game, click **+ Add what you found**. Injectables (random events inside dungeons) have a picture so you can recognise them.
4. Before a big decision, the **⚠ choice card** shows what each option gives.
5. Tick items as you get them. Use **🔔 Remind me later** for things you'll come back for, and **✕ Not in this run** for random events that didn't show up.
6. When you're done with a world, click **Next: where did you go?** and pick the next world. Picked the wrong one? Click the **×** next to it.

**Zoom**: use the − / + buttons in the bottom-right corner.

## Troubleshooting

- **"npm is not recognized"**: Node.js isn't installed, or you need to restart your PC (or open a new terminal) after installing it.
- **"Port 3000 is already in use"**: start it on another port. Windows (PowerShell): `$env:PORT=8080; npm start`. Mac/Linux: `PORT=8080 npm start`. Then open <http://localhost:8080>.
- **No pictures**: they load from the wikis, so check your internet connection.
- **Something's wrong in the data**: entries with a yellow **verify** tag had unclear info on the wikis. Corrections are welcome (see below).

## For contributors

The game data lives in `data/worlds/*.js` (one file per world): storylines, locations, choices, puzzles and items. Edits show up with a browser refresh, no restart needed. Run `npm run check` to catch broken ids.

## License

MIT, see [LICENSE](LICENSE). Remnant 2 and its content belong to Gunfire Games.
