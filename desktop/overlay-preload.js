const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("runCompassOverlay", {
  onShow: (cb) => { ipcRenderer.on("show", (e, data) => cb(data)); },
  onAdjust: (cb) => { ipcRenderer.on("adjust", (e, on) => cb(on)); },
  done: () => ipcRenderer.send("overlay-done"),
  sizeStart: () => ipcRenderer.send("overlay-size-start"),
  grow: () => ipcRenderer.send("overlay-grow"),
  sizeEnd: (w, h) => ipcRenderer.send("overlay-size-end", w, h),
  onSized: (cb) => { ipcRenderer.on("sized", () => cb()); },
});
