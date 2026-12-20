const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompassOverlay", {
  onShow: (cb) => { ipcRenderer.on("show", (e, data) => cb(data)); },
  onAdjust: (cb) => { ipcRenderer.on("adjust", (e, on) => cb(on)); },
  done: () => ipcRenderer.send("overlay-done"),
  sizeStart: () => ipcRenderer.send("overlay-size-start"),
  sizeEnd: () => ipcRenderer.send("overlay-size-end"),
});
