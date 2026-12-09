const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompass", {
  checkForUpdate: () => ipcRenderer.invoke("check-update"),
  downloadUpdate: () => ipcRenderer.invoke("download-update"),
  buildInfo: () => ipcRenderer.invoke("build-info"),
  importProgress: () => ipcRenderer.invoke("import-progress"),
  openSaveFolder: () => ipcRenderer.invoke("open-save-folder"),
  backupProgress: (name, json) => ipcRenderer.invoke("backup-progress", name, json),
});
