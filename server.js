// Remnant 2 Run Compass — local server
// Serves the site, the world data and (in local mode) saves your progress to progress.json.
const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
// PUBLIC=1 turns off server-side saving (each visitor keeps progress in their own browser).
const PUBLIC = process.env.PUBLIC === "1";
const WORLDS_DIR = path.join(__dirname, "data", "worlds");
const PROGRESS_FILE = process.env.PROGRESS_FILE || path.join(__dirname, "progress.json");

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Load every world file fresh on each request, so edits to data/worlds/*.js
// show up with a browser refresh (no server restart needed).
function loadWorlds() {
  return fs
    .readdirSync(WORLDS_DIR)
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => {
      const file = path.join(WORLDS_DIR, f);
      delete require.cache[require.resolve(file)];
      return require(file);
    });
}

app.get("/api/data", (req, res) => {
  try {
    res.json({ worlds: loadWorlds() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load world data: " + err.message });
  }
});

app.get("/api/config", (req, res) => res.json({ serverSave: !PUBLIC }));

app.get("/api/progress", (req, res) => {
  if (PUBLIC) return res.status(404).json({ error: "Server saving is off" });
  if (!fs.existsSync(PROGRESS_FILE)) return res.json(null);
  try {
    res.json(JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8")));
  } catch (err) {
    res.status(500).json({ error: "progress.json is unreadable: " + err.message });
  }
});

app.put("/api/progress", (req, res) => {
  if (PUBLIC) return res.status(404).json({ error: "Server saving is off" });
  const body = req.body;
  if (!body || typeof body !== "object" || typeof body.owned !== "object" || !Array.isArray(body.runs)) {
    return res.status(400).json({ error: "Invalid progress data" });
  }
  // write to a temp file first so a crash never leaves a half-written save
  const tmp = PROGRESS_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(body, null, 2));
  fs.renameSync(tmp, PROGRESS_FILE);
  res.json({ ok: true, savedAt: new Date().toISOString() });
});

// Started with "node server.js" (start.bat / start.sh). The desktop app loads this file
// and starts the server itself, so it can pick the port and where progress is saved.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Remnant 2 Run Compass running at http://localhost:${PORT}`);
    console.log(PUBLIC ? "Public mode: progress is stored per browser." : `Progress file: ${PROGRESS_FILE}`);
  });
}

module.exports = app;
