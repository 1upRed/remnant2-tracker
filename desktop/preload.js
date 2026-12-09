const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompass", {
  checkForUpdate: () => ipcRenderer.invoke("check-update"),
  downloadUpdate: () => ipcRenderer.invoke("download-update"),
  buildInfo: () => ipcRenderer.invoke("build-info"),
});
