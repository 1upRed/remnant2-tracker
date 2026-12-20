const { app, BrowserWindow, Menu, dialog, ipcMain, net, screen, session, shell } = require("electron");
const { execFile, execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { REPO, updateFrom, isProgress, tagFromUrl, releaseFromSite } = require("./lib");
const { findSave, xboxStores, xboxSaveStores } = require("./saves");

const SMOKE = process.argv.includes("--smoke-test");
const PKG = require("../package.json");
const VERSION = PKG.version;
const TEST = process.env.RUN_COMPASS_TEST === "1" || PKG.runCompassChannel === "test";
const BUILD = PKG.runCompassBuild || (TEST ? "local" : "");
const NAME = TEST ? "Run Compass (Test)" : "Run Compass";
const FIRST_PORT = TEST ? 47860 : 47820;

app.setName(NAME);
const DATA_DIR = SMOKE ? fs.mkdtempSync(path.join(os.tmpdir(), "run-compass-")) : path.join(app.getPath("appData"), TEST ? "Run Compass Test" : "Run Compass");
fs.mkdirSync(DATA_DIR, { recursive: true });
app.setPath("userData", DATA_DIR);
app.setAppUserModelId(TEST ? "com.red.runcompass.test" : "com.red.runcompass");

const PROGRESS = path.join(DATA_DIR, "progress.json");
const WINDOW_FILE = path.join(DATA_DIR, "window.json");
const SCREEN_FILE = path.join(DATA_DIR, "second-screen.json");
process.env.PROGRESS_FILE = PROGRESS;
delete process.env.PUBLIC;

let win = null;
let screenWin = null;
let screenLast = null;
let origin = "";
let update = null;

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
    p.savedAt = Date.now();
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

async function checkUpdate() {
  if (SMOKE || TEST) return null;
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(8000),
    });
    update = updateFrom(r.ok ? await r.json() : await releaseFromWebsite(), VERSION);
  } catch {
    update = null;
  }
  return update && { version: update.version, notes: update.notes };
}
async function releaseFromWebsite() {
  const get = (url, method = "GET") => net.fetch(url, { method, signal: AbortSignal.timeout(8000) });
  const page = await get(`https://github.com/${REPO}/releases/latest`);
  const tag = page.ok ? tagFromUrl(page.url) : "";
  if (!tag) return null;
  const has = (name) => get(`https://github.com/${REPO}/releases/download/${tag}/${name}`, "HEAD").then((x) => x.ok).catch(() => false);
  const named = `RunCompass-Setup-${tag.replace(/^v/, "")}.exe`;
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
ipcMain.handle("backup-progress", (e, name, json) => {
  if (!/^progress-before-[a-z-]+\.json$/.test(String(name))) throw new Error("bad backup name");
  if (!isProgress(JSON.parse(json))) throw new Error("not progress");
  fs.writeFileSync(path.join(DATA_DIR, name), json);
  return true;
});

let saveBases = null;
function savedGames() {
  if (saveBases) return saveBases;
  saveBases = [path.join(app.getPath("home"), "Saved Games")];
  if (process.platform === "win32") try {
    const out = execFileSync("reg", ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders", "/v", "{4C5C32FF-BB9D-43B0-B5B4-2D72E54EAAA4}"], { encoding: "utf8", windowsHide: true, timeout: 3000, stdio: ["ignore", "pipe", "ignore"] });
    const m = /REG_(?:EXPAND_)?SZ\s+(.+)/.exec(out);
    if (m) saveBases.push(m[1].trim().replace(/%([^%]+)%/g, (all, v) => process.env[v] || all));
  } catch { }
  return saveBases;
}
let stores = null;
function gamePassStores(fresh) {
  if (stores && !fresh) return stores;
  const local = process.env.LOCALAPPDATA || path.join(app.getPath("home"), "AppData", "Local");
  const drives = process.platform === "win32" ? "CDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => `${l}:\\`).filter((d) => fs.existsSync(path.join(d, "XboxGames"))) : [];
  stores = [...new Set([...xboxStores([path.join(local, "Packages")]), ...xboxSaveStores(drives)])];
  return stores;
}
const currentSave = (fresh) => findSave(savedGames().map((d) => path.join(d, "Remnant2")), gamePassStores(fresh));
ipcMain.handle("read-save", () => {
  const s = currentSave(false) || currentSave(true);
  if (!s) return null;
  const files = s.files.map((f) => ({ name: f.name, mtime: fs.statSync(f.path).mtimeMs, data: new Uint8Array(fs.readFileSync(f.path)) }));
  return { dir: s.dir, kind: s.kind, files };
});

function saveState() {
  try {
    const s = currentSave(false);
    if (!s) return "";
    return s.files.map((f) => { const st = fs.statSync(f.path); return `${f.name}:${st.mtimeMs}:${st.size}`; }).join("|");
  } catch { return null; }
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

function openOutside(url) {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
}

function readBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(WINDOW_FILE, "utf8"));
    if (b.width >= 600 && b.height >= 400) return { width: b.width, height: b.height, maximized: !!b.maximized };
  } catch { }
  return { width: 1440, height: 900, maximized: true };
}

function createWindow() {
  const b = readBounds();
  win = new BrowserWindow({
    width: b.width, height: b.height, minWidth: 600, minHeight: 400,
    show: false, backgroundColor: "#0c0d10", title: NAME, autoHideMenuBar: true,
    icon: path.join(__dirname, TEST ? "icon-test.png" : "icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: !SMOKE },
  });
  if (!SMOKE) win.once("ready-to-show", () => { if (b.maximized) win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => {
    let same = false;
    try { same = new URL(url).origin === origin; } catch { }
    if (!same) { e.preventDefault(); openOutside(url); }
  });
  win.on("close", () => {
    if (SMOKE) return;
    try { fs.writeFileSync(WINDOW_FILE, JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })); } catch { }
  });
  win.on("closed", () => { win = null; if (screenWin) screenWin.close(); });
  return win.loadURL(origin + "/");
}

function screenBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(SCREEN_FILE, "utf8"));
    if (b.width >= 300 && b.height >= 200 && screen.getAllDisplays().some((d) => { const a = d.workArea; return b.x < a.x + a.width - 50 && b.x + b.width > a.x + 50 && b.y >= a.y - 20 && b.y < a.y + a.height - 50; })) return b;
  } catch { }
  const here = win ? screen.getDisplayMatching(win.getBounds()) : screen.getPrimaryDisplay();
  const other = screen.getAllDisplays().find((d) => d.id !== here.id) || here, a = other.workArea;
  if (other === here) return { width: Math.round(a.width / 2), height: Math.round(a.height * 0.8), x: a.x + Math.round(a.width / 2), y: a.y + Math.round(a.height * 0.1) };
  return { ...a, maximized: true };
}
function openScreen() {
  if (screenWin) return;
  const b = screenBounds();
  screenWin = new BrowserWindow({
    x: b.x, y: b.y, width: b.width, height: b.height, minWidth: 300, minHeight: 200,
    show: false, backgroundColor: "#0c0d10", title: `${NAME} · Second screen`, autoHideMenuBar: true,
    icon: path.join(__dirname, TEST ? "icon-test.png" : "icon.png"),
    webPreferences: { preload: path.join(__dirname, "screen-preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  screenWin.setMenu(null);
  screenWin.once("ready-to-show", () => { if (b.maximized) screenWin.maximize(); screenWin.showInactive(); });
  screenWin.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  screenWin.webContents.on("will-navigate", (e) => e.preventDefault());
  screenWin.webContents.on("did-finish-load", () => { if (screenLast) screenWin.webContents.send("show", screenLast); });
  screenWin.on("close", () => { try { fs.writeFileSync(SCREEN_FILE, JSON.stringify({ ...screenWin.getNormalBounds(), maximized: screenWin.isMaximized() })); } catch { } });
  screenWin.on("closed", () => { screenWin = null; if (win) win.webContents.send("screen-state", false); buildMenu(); });
  screenWin.loadURL(origin + "/screen.html");
  if (win) win.webContents.send("screen-state", true);
  buildMenu();
}
const closeScreen = () => { if (screenWin) screenWin.close(); };
ipcMain.handle("screen-toggle", () => { if (screenWin) closeScreen(); else openScreen(); return !!screenWin; });
ipcMain.handle("screen-open", () => !!screenWin);
ipcMain.on("screen-show", (e, data) => { screenLast = data; if (screenWin && !screenWin.webContents.isLoading()) screenWin.webContents.send("show", data); });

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
      { label: "Second screen", type: "checkbox", checked: !!screenWin, click: () => (screenWin ? closeScreen() : openScreen()) },
      { role: "toggleDevTools", label: "Developer tools" },
    ] },
    { label: "Help", submenu: [
      { label: TEST ? `Test version ${VERSION} (${BUILD})` : `Version ${VERSION}`, enabled: false },
      { label: "Run Compass on GitHub", click: () => openOutside(`https://github.com/${REPO}`) },
      { label: "Report a problem…", click: () => { if (win) win.webContents.send("report"); } },
    ] },
  ]));
}

const SMOKE_LOG = path.join(process.cwd(), "smoke-test.log");
const smokeLog = (msg) => { try { fs.appendFileSync(SMOKE_LOG, `${new Date().toISOString()} ${msg}\n`); } catch { } };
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

async function smokePages() {
  const dir = path.join(process.cwd(), "tests"), code = path.join(dir, "smoke-pages.js"), fix = path.join(dir, "fixture-save.json");
  if (!fs.existsSync(code)) { smokeLog("(no tests/smoke-pages.js here: pages not checked)"); return false; }
  const js = `(${fs.readFileSync(code, "utf8")})(${fs.existsSync(fix) ? fs.readFileSync(fix, "utf8") : "null"})`;
  const r = await win.webContents.executeJavaScript(js).catch((err) => ({ fails: ["the page check itself broke: " + String((err && err.message) || err)], pages: 0 }));
  if (r.fails.length) { smokeLog(`FAIL: ${r.fails.length} problem(s) while opening ${r.pages} pages:\n  ` + r.fails.join("\n  ")); return true; }
  smokeLog(`OK: opened ${r.pages} pages without errors`);
  return false;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on("window-all-closed", () => app.quit());
  app.whenReady().then(async () => {
    buildMenu();
    const isNew = !fs.existsSync(PROGRESS);
    origin = `http://127.0.0.1:${await startServer(FIRST_PORT)}`;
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
