const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompassScreen", {
  onShow: (cb) => { ipcRenderer.on("show", (e, data) => cb(data)); },
});
