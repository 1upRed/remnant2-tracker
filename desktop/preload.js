const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompass", {
  checkForUpdate: () => ipcRenderer.invoke("check-update"),
  downloadUpdate: () => ipcRenderer.invoke("download-update"),
  buildInfo: () => ipcRenderer.invoke("build-info"),
  importProgress: () => ipcRenderer.invoke("import-progress"),
  openSaveFolder: () => ipcRenderer.invoke("open-save-folder"),
  readSave: () => ipcRenderer.invoke("read-save"),
  watchSave: (cb) => { ipcRenderer.on("save-changed", () => cb()); ipcRenderer.send("watch-save"); },
  watchGame: (cb) => { ipcRenderer.on("game-running", (e, on) => cb(on)); },
  onReadSave: (cb) => { ipcRenderer.on("open-game-save", () => cb()); },
  backupProgress: (name, json) => ipcRenderer.invoke("backup-progress", name, json),
  onReport: (cb) => { ipcRenderer.on("report", () => cb()); },
  screenToggle: () => ipcRenderer.invoke("screen-toggle"),
  screenOpen: () => ipcRenderer.invoke("screen-open"),
  screenShow: (data) => ipcRenderer.send("screen-show", data),
  onScreenState: (cb) => { ipcRenderer.on("screen-state", (e, on) => cb(on)); },
});
