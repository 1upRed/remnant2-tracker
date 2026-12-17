// Run Compass desktop app: starts the local server and shows it in its own window.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, session, shell } = require("electron");
const { execFile, execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { REPO, updateFrom, isProgress, tagFromUrl, releaseFromSite } = require("./lib");

const SMOKE = process.argv.includes("--smoke-test"); // used by the GitHub build to check the app starts
const PKG = require("../package.json");
const VERSION = PKG.version;
// Test version: scripts/start-test.bat sets RUN_COMPASS_TEST=1, the test installer has runCompassChannel "test".
// It has its own name, icon, progress folder and port, and never offers updates, so it can't touch the real app.
const TEST = process.env.RUN_COMPASS_TEST === "1" || PKG.runCompassChannel === "test";
const BUILD = PKG.runCompassBuild || (TEST ? "local" : ""); // test installer: the commit it was built from
const NAME = TEST ? "Run Compass (Test)" : "Run Compass";
const FIRST_PORT = TEST ? 47860 : 47820;

app.setName(NAME);
// progress lives in %APPDATA%\Run Compass (test: %APPDATA%\Run Compass Test), so installing a new version never touches it
const DATA_DIR = SMOKE ? fs.mkdtempSync(path.join(os.tmpdir(), "run-compass-")) : path.join(app.getPath("appData"), TEST ? "Run Compass Test" : "Run Compass");
fs.mkdirSync(DATA_DIR, { recursive: true });
app.setPath("userData", DATA_DIR);
app.setAppUserModelId(TEST ? "com.red.runcompass.test" : "com.red.runcompass");

const PROGRESS = path.join(DATA_DIR, "progress.json");
const WINDOW_FILE = path.join(DATA_DIR, "window.json");
process.env.PROGRESS_FILE = PROGRESS; // server.js reads these when it loads
delete process.env.PUBLIC;

let win = null;
let origin = "";
let update = null;

// ---------------------------------------------------------------- server
// 127.0.0.1: only this PC can reach it, so Windows Firewall has nothing to ask about.
// Port taken? Try the next one.
function startServer(port, triesLeft = 20) {
  return new Promise((resolve, reject) => {
    const server = require("../server").listen(port, "127.0.0.1");
    server.once("listening", () => resolve(port));
    server.once("error", (err) => {
      if ((err.code === "EADDRINUSE" || err.code === "EACCES") && triesLeft > 0) resolve(startServer(port + 1, triesLeft - 1));
      else reject(err);
    });
  });
}

// ---------------------------------------------------------------- progress
async function importProgress(askFirst = true) {
  const pick = await dialog.showOpenDialog(win, {
    title: "Choose your progress.json",
    filters: [{ name: "Run Compass progress", extensions: ["json"] }],
    properties: ["openFile"],
  });
  if (pick.canceled || !pick.filePaths.length) return false;
  try {
    const p = JSON.parse(fs.readFileSync(pick.filePaths[0], "utf8"));
    if (!isProgress(p)) throw new Error("This isn't a Run Compass progress file.");
    if (askFirst && fs.existsSync(PROGRESS)) {
      const a = await dialog.showMessageBox(win, {
        type: "warning", buttons: ["Replace", "Cancel"], defaultId: 1, cancelId: 1,
        message: "Replace your current progress?",
        detail: "A copy of your current progress is kept as progress-before-import.json in the Run Compass progress folder.",
      });
      if (a.response !== 0) return false;
      fs.copyFileSync(PROGRESS, path.join(DATA_DIR, "progress-before-import.json"));
    }
    p.savedAt = Date.now(); // the page keeps whichever save is newest
    fs.writeFileSync(PROGRESS, JSON.stringify(p, null, 2));
    if (win) win.webContents.reload();
    return true;
  } catch (err) {
    dialog.showErrorBox("Couldn't import that file", err.message);
    return false;
  }
}

async function firstRun() {
  const a = await dialog.showMessageBox(win, {
    type: "question", buttons: ["Read my Remnant 2 game save", "Import progress.json…", "Start empty"], defaultId: 0, cancelId: 2,
    title: NAME,
    message: "Where should Run Compass start from?",
    detail: "Game save: made by Remnant 2. Fills in your current run and ticks the items you own. Pick this if you're new to Run Compass.\n\nprogress.json: made by Run Compass. Pick this if you used it before (browser version, another PC or a backup).\n\nYou can do either one later too, on the Runs page.",
  });
  if (a.response === 0 && win) win.webContents.send("open-game-save");
  if (a.response === 1) await importProgress(false);
}

// ---------------------------------------------------------------- updates
async function checkUpdate() {
  if (SMOKE || TEST) return null; // the test version never offers updates
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(8000),
    });
    update = updateFrom(r.ok ? await r.json() : await releaseFromWebsite(), VERSION);
  } catch {
    update = null; // offline
  }
  return update && { version: update.version, notes: update.notes };
}
/** The API said no (usually: its 60-an-hour limit for your connection is used up). Ask the normal GitHub website instead. */
async function releaseFromWebsite() {
  const get = (url, method = "GET") => net.fetch(url, { method, signal: AbortSignal.timeout(8000) });
  const page = await get(`https://github.com/${REPO}/releases/latest`); // GitHub sends this on to .../releases/tag/vX.Y.Z
  const tag = page.ok ? tagFromUrl(page.url) : "";
  if (!tag) return null;
  const has = (name) => get(`https://github.com/${REPO}/releases/download/${tag}/${name}`, "HEAD").then((x) => x.ok).catch(() => false);
  const named = `RunCompass-Setup-${tag.replace(/^v/, "")}.exe`; // with the version in its name since 1.6.3
  const [log, versioned, plain] = await Promise.all([
    get(`https://raw.githubusercontent.com/${REPO}/${tag}/CHANGELOG.md`).then((x) => (x.ok ? x.text() : "")).catch(() => ""),
    has(named), has("RunCompass-Setup.exe"),
  ]);
  return releaseFromSite(tag, log, versioned || plain, versioned ? named : "RunCompass-Setup.exe");
}
ipcMain.handle("check-update", checkUpdate);
ipcMain.handle("download-update", () => { if (update) shell.openExternal(update.url); });
ipcMain.handle("build-info", () => ({ test: TEST, version: VERSION, build: BUILD, dataDir: DATA_DIR }));
ipcMain.handle("import-progress", () => importProgress());
ipcMain.handle("open-save-folder", () => shell.openPath(DATA_DIR));
// a copy of the progress before a reset or import, kept in the save folder
ipcMain.handle("backup-progress", (e, name, json) => {
  if (!/^progress-before-[a-z-]+\.json$/.test(String(name))) throw new Error("bad backup name");
  if (!isProgress(JSON.parse(json))) throw new Error("not progress");
  fs.writeFileSync(path.join(DATA_DIR, name), json);
  return true;
});

// ---------------------------------------------------------------- Remnant 2 save
// Finds the newest save folder and hands its files to the page. Only reads, and only these files.
// Steam: Saved Games\Remnant2\Steam\<number>. Other stores: one folder less or more, so it looks two deep.
let saveBases = null;
function savedGames() {
  if (saveBases) return saveBases;
  saveBases = [path.join(app.getPath("home"), "Saved Games")];
  if (process.platform === "win32") try { // moved to another drive? Windows knows where to
    const out = execFileSync("reg", ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders", "/v", "{4C5C32FF-BB9D-43B0-B5B4-2D72E54EAAA4}"], { encoding: "utf8", windowsHide: true, timeout: 3000, stdio: ["ignore", "pipe", "ignore"] });
    const m = /REG_(?:EXPAND_)?SZ\s+(.+)/.exec(out);
    if (m) saveBases.push(m[1].trim().replace(/%([^%]+)%/g, (all, v) => process.env[v] || all));
  } catch { /* not moved */ }
  return saveBases;
}
function findSaveDir() {
  const subs = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => path.join(d, x.name)); } catch { return []; } };
  const bases = savedGames().map((d) => path.join(d, "Remnant2"));
  const first = bases.flatMap(subs);
  const when = (d) => { try { return fs.statSync(path.join(d, "profile.sav")).mtimeMs; } catch { return 0; } };
  return [...bases, ...first, ...first.flatMap(subs)].map((d) => [when(d), d]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1])[0] || null;
}
ipcMain.handle("read-save", () => {
  const dir = findSaveDir();
  if (!dir) return null;
  const files = fs.readdirSync(dir).filter((f) => /^(profile|save_\d+)\.sav$/i.test(f)).map((name) => {
    const p = path.join(dir, name);
    return { name, mtime: fs.statSync(p).mtimeMs, data: new Uint8Array(fs.readFileSync(p)) };
  });
  return { dir, files };
});

// Live updating: look every 2 seconds whether the game saved, and tell the page once the files stop changing
function saveState() {
  const dir = findSaveDir();
  if (!dir) return "";
  try { return fs.readdirSync(dir).filter((f) => /^(profile|save_\d+)\.sav$/i.test(f)).map((f) => { const s = fs.statSync(path.join(dir, f)); return `${f}:${s.mtimeMs}:${s.size}`; }).join("|"); } catch { return null; } // null: being replaced right now
}
let watching = false;
ipcMain.on("watch-save", () => {
  if (watching || SMOKE) return;
  watching = true;
  let told = saveState(), last = told;
  setInterval(() => {
    const now = saveState();
    if (now && now === last && now !== told) { told = now; if (win) win.webContents.send("save-changed"); }
    last = now;
  }, 2000);
  watchGame();
});

// Is Remnant 2 running? Looks at the list of running programs every 10 seconds.
function watchGame() {
  if (process.platform !== "win32") return;
  let busy = false;
  const look = () => {
    if (busy || !win) return;
    busy = true;
    execFile("tasklist", ["/FI", "IMAGENAME eq Remnant2*", "/FO", "CSV", "/NH"], { windowsHide: true, timeout: 8000 }, (err, out) => {
      busy = false;
      if (!err && win) win.webContents.send("game-running", /^"Remnant2[^"]*\.exe"/im.test(out));
    });
  };
  look();
  setInterval(look, 10000);
}

// ---------------------------------------------------------------- window
function openOutside(url) {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
}

function readBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(WINDOW_FILE, "utf8"));
    if (b.width >= 600 && b.height >= 400) return { width: b.width, height: b.height, maximized: !!b.maximized };
  } catch { /* first start */ }
  return { width: 1440, height: 900, maximized: true };
}

function createWindow() {
  const b = readBounds();
  win = new BrowserWindow({
    width: b.width, height: b.height, minWidth: 600, minHeight: 400,
    show: false, backgroundColor: "#0c0d10", title: NAME, autoHideMenuBar: true,
    icon: path.join(__dirname, TEST ? "icon-test.png" : "icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: !SMOKE }, // the hidden check window runs at full speed
  });
  if (!SMOKE) win.once("ready-to-show", () => { if (b.maximized) win.maximize(); win.show(); });
  // wiki links open in the normal browser; the window itself never leaves Run Compass
  win.webContents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => {
    let same = false;
    try { same = new URL(url).origin === origin; } catch { /* not a url */ }
    if (!same) { e.preventDefault(); openOutside(url); }
  });
  win.on("close", () => {
    if (SMOKE) return;
    try { fs.writeFileSync(WINDOW_FILE, JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })); } catch { /* not important */ }
  });
  win.on("closed", () => { win = null; });
  return win.loadURL(origin + "/");
}

function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "Progress", submenu: [
      { label: "Import progress.json…", click: () => importProgress() },
      { label: "Open progress.json folder", click: () => shell.openPath(DATA_DIR) },
      { type: "separator" },
      { role: "quit", label: "Exit" },
    ] },
    { label: "View", submenu: [
      { role: "reload", label: "Reload" },
      { role: "togglefullscreen", label: "Full screen" },
      { role: "toggleDevTools", label: "Developer tools" },
    ] },
    { label: "Help", submenu: [
      { label: TEST ? `Test version ${VERSION} (${BUILD})` : `Version ${VERSION}`, enabled: false },
      { label: "Run Compass on GitHub", click: () => openOutside(`https://github.com/${REPO}`) },
      { label: "Report a problem…", click: () => { if (win) win.webContents.send("report"); } },
    ] },
  ]));
}

// ---------------------------------------------------------------- build check
// Used by the GitHub build: does the app start, load all worlds and show the Runs page?
// Writes what it saw to smoke-test.log, so a failed build says why.
const SMOKE_LOG = path.join(process.cwd(), "smoke-test.log");
const smokeLog = (msg) => { try { fs.appendFileSync(SMOKE_LOG, `${new Date().toISOString()} ${msg}\n`); } catch { /* ignore */ } };
async function smokeTest() {
  const fail = setTimeout(() => { smokeLog("FAIL: timed out after 3 minutes"); app.exit(1); }, 180000);
  let last = "";
  for (let i = 0; i < 100; i++) {
    const r = await win.webContents.executeJavaScript(`(() => {
      const view = document.querySelector("#view");
      const text = view ? view.innerText : "";
      return {
        worlds: typeof DB !== "undefined" ? DB.worlds.length : -1,
        desktopBridge: !!window.runCompass,
        serverSave: typeof serverSave !== "undefined" && serverSave,
        runsPage: !!document.querySelector("#view .page-head"),
        loadError: /Couldn't load the data/.test(text) ? text.slice(0, 300) : "",
      };
    })()`).catch((err) => ({ jsError: String(err && err.message || err) }));
    last = JSON.stringify(r);
    if (r.loadError) { smokeLog("FAIL: " + r.loadError); clearTimeout(fail); return app.exit(1); }
    if (r.worlds >= 5 && r.desktopBridge && r.serverSave && r.runsPage) {
      smokeLog("OK " + last);
      const bad = await smokePages();
      clearTimeout(fail);
      return app.exit(bad ? 1 : 0);
    }
    await new Promise((res) => setTimeout(res, 300));
  }
  smokeLog("FAIL: never got ready. Last check: " + last);
  clearTimeout(fail);
  app.exit(1);
}

/** Opens every page (without a save, and with tests/fixture-save.json) and fails on any error. Only when tests/ is there. */
async function smokePages() {
  const dir = path.join(process.cwd(), "tests"), code = path.join(dir, "smoke-pages.js"), fix = path.join(dir, "fixture-save.json");
  if (!fs.existsSync(code)) { smokeLog("(no tests/smoke-pages.js here: pages not checked)"); return false; }
  const js = `(${fs.readFileSync(code, "utf8")})(${fs.existsSync(fix) ? fs.readFileSync(fix, "utf8") : "null"})`;
  const r = await win.webContents.executeJavaScript(js).catch((err) => ({ fails: ["the page check itself broke: " + String((err && err.message) || err)], pages: 0 }));
  if (r.fails.length) { smokeLog(`FAIL: ${r.fails.length} problem(s) while opening ${r.pages} pages:\n  ` + r.fails.join("\n  ")); return true; }
  smokeLog(`OK: opened ${r.pages} pages without errors`);
  return false;
}

// ---------------------------------------------------------------- start
if (!app.requestSingleInstanceLock()) {
  app.quit(); // already running: the other copy comes to the front instead
} else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on("window-all-closed", () => app.quit());
  app.whenReady().then(async () => {
    buildMenu();
    const isNew = !fs.existsSync(PROGRESS);
    origin = `http://127.0.0.1:${await startServer(FIRST_PORT)}`;
    // say who's asking when Run Compass reads remnant2.wiki.gg, as MediaWiki asks tools to, so its admins can see it and reach us.
    // Added here and not in the page: there it would need the wiki's permission for an extra header.
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ["https://remnant2.wiki.gg/api.php*"] }, (d, done) =>
      done({ requestHeaders: { ...d.requestHeaders, "Api-User-Agent": `RunCompass/${VERSION} (https://github.com/${REPO})` } }));
    await createWindow();
    if (SMOKE) await smokeTest();
    else if (isNew) await firstRun();
  }).catch((err) => {
    if (SMOKE) smokeLog("FAIL: couldn't start: " + String((err && err.stack) || err));
    else dialog.showErrorBox("Run Compass couldn't start", String((err && err.message) || err));
    app.exit(1);
  });
}
