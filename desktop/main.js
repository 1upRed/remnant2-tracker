// Run Compass desktop app: starts the local server and shows it in its own window.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, shell } = require("electron");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { REPO, updateFrom, isProgress } = require("./lib");

const SMOKE = process.argv.includes("--smoke-test"); // used by the GitHub build to check the app starts
const FIRST_PORT = 47820;

app.setName("Run Compass");
// progress lives in %APPDATA%\Run Compass, so installing a new version never touches it
const DATA_DIR = SMOKE ? fs.mkdtempSync(path.join(os.tmpdir(), "run-compass-")) : path.join(app.getPath("appData"), "Run Compass");
fs.mkdirSync(DATA_DIR, { recursive: true });
app.setPath("userData", DATA_DIR);
app.setAppUserModelId("com.red.runcompass");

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
        detail: "A copy of your current progress is kept as progress-before-import.json in the save folder.",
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
    type: "question", buttons: ["Start fresh", "Choose progress.json…"], defaultId: 0, cancelId: 0,
    title: "Run Compass",
    message: "Have you used Run Compass before?",
    detail: "If you used the browser version, you can bring your progress along: pick the progress.json from its folder. You can also do this later: press Alt for the menu.",
  });
  if (a.response === 1) await importProgress(false);
}

// ---------------------------------------------------------------- updates
async function checkUpdate() {
  if (SMOKE) return null;
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(8000),
    });
    update = r.ok ? updateFrom(await r.json(), app.getVersion()) : null;
  } catch {
    update = null; // offline
  }
  return update && { version: update.version, notes: update.notes };
}
ipcMain.handle("check-update", checkUpdate);
ipcMain.handle("download-update", () => { if (update) shell.openExternal(update.url); });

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
    show: false, backgroundColor: "#0c0d10", title: "Run Compass", autoHideMenuBar: true,
    icon: path.join(__dirname, "icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true },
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
      { label: "Open save folder", click: () => shell.openPath(DATA_DIR) },
      { type: "separator" },
      { role: "quit", label: "Exit" },
    ] },
    { label: "View", submenu: [
      { role: "reload", label: "Reload" },
      { role: "togglefullscreen", label: "Full screen" },
      { role: "toggleDevTools", label: "Developer tools" },
    ] },
    { label: "Help", submenu: [
      { label: `Version ${app.getVersion()}`, enabled: false },
      { label: "Run Compass on GitHub", click: () => openOutside(`https://github.com/${REPO}`) },
    ] },
  ]));
}

// ---------------------------------------------------------------- build check
async function smokeTest() {
  const fail = setTimeout(() => app.exit(1), 60000);
  for (let i = 0; i < 100; i++) {
    const ok = await win.webContents.executeJavaScript(
      `typeof DB !== "undefined" && DB.worlds.length >= 5 && !!window.runCompass && !!document.querySelector("#view").children.length && !document.querySelector("#view > .empty") && serverSave`
    ).catch(() => false);
    if (ok) { clearTimeout(fail); return app.exit(0); }
    await new Promise((r) => setTimeout(r, 300));
  }
  app.exit(1);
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
    await createWindow();
    if (SMOKE) await smokeTest();
    else if (isNew) await firstRun();
  }).catch((err) => {
    if (!SMOKE) dialog.showErrorBox("Run Compass couldn't start", String((err && err.message) || err));
    app.exit(1);
  });
}
