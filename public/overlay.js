"use strict";
const box = document.getElementById("ov");
let size = 1;
function fit() {
  const root = document.documentElement.style;
  root.zoom = size;
  for (let i = 0; i < 2; i++) {
    const z = parseFloat(root.zoom) || 1, h = box.scrollHeight * z, room = window.innerHeight;
    root.zoom = h > room ? Math.max(0.4, (z * room) / h) : z;
  }
}
const api = window.runCompassOverlay;
if (api) {
  api.onShow((d) => {
    document.documentElement.style.cssText = d.root || "";
    size = d.size || 1;
    box.innerHTML = d.html;
    fit();
  });
  api.onAdjust((on) => document.body.classList.toggle("adjust", !!on));
  document.getElementById("ovDone").addEventListener("click", () => api.done());
}
window.addEventListener("resize", fit);
box.addEventListener("load", fit, true);
