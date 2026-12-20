const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompassOverlay", {
  onShow: (cb) => { ipcRenderer.on("show", (e, data) => cb(data)); },
  onAdjust: (cb) => { ipcRenderer.on("adjust", (e, on) => cb(on)); },
  done: () => ipcRenderer.send("overlay-done"),
  resize: (w, h) => ipcRenderer.send("overlay-size", w, h),
});
