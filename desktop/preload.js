const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompass", {
  checkForUpdate: () => ipcRenderer.invoke("check-update"),
  downloadUpdate: () => ipcRenderer.invoke("download-update"),
  buildInfo: () => ipcRenderer.invoke("build-info"),
  importProgress: () => ipcRenderer.invoke("import-progress"),
  openSaveFolder: () => ipcRenderer.invoke("open-save-folder"),
  readSave: () => ipcRenderer.invoke("read-save"),
  capture: (rect, mode, name) => ipcRenderer.invoke("capture", rect, mode, name),
  watchSave: (cb) => { ipcRenderer.on("save-changed", () => cb()); ipcRenderer.send("watch-save"); },
  watchGame: (cb) => { ipcRenderer.on("game-running", (e, on) => cb(on)); },
  onReadSave: (cb) => { ipcRenderer.on("open-game-save", () => cb()); },
  backupProgress: (name, json) => ipcRenderer.invoke("backup-progress", name, json),
  onReport: (cb) => { ipcRenderer.on("report", () => cb()); },
  overlayToggle: () => ipcRenderer.invoke("overlay-toggle"),
  overlayAdjust: (on) => ipcRenderer.invoke("overlay-adjust", on),
  overlayState: () => ipcRenderer.invoke("overlay-state"),
  overlayShow: (data) => ipcRenderer.send("overlay-show", data),
  overlayCorner: (corner) => ipcRenderer.invoke("overlay-corner", corner),
  onOverlayState: (cb) => { ipcRenderer.on("overlay-state", (e, st) => cb(st)); },
  onOverlayKey: (cb) => { ipcRenderer.on("overlay-key", (e, what) => cb(what)); },
});
