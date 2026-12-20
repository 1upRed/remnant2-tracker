"use strict";
const box = document.getElementById("ov");
let size = 1;
function fit() {
  document.documentElement.style.zoom = size;
  box.style.height = "";
  const cut = box.scrollHeight * size > window.innerHeight + 2;
  document.body.classList.toggle("cut", cut);
  if (cut) box.style.height = `${window.innerHeight / size}px`;
}
const api = window.runCompassOverlay;
if (api) {
  api.onShow((d) => {
    document.documentElement.style.cssText = d.root || "";
    size = d.size || 1;
    document.documentElement.style.setProperty("--ov-alpha", d.alpha == null ? 0.85 : d.alpha);
    document.body.classList.toggle("round", d.round !== false);
    box.innerHTML = d.html;
    fit();
  });
  api.onAdjust((on) => document.body.classList.toggle("adjust", !!on));
  document.getElementById("ovDone").addEventListener("click", () => api.done());
  const grip = document.getElementById("ovGrip");
  let from = null;
  grip.addEventListener("pointerdown", (e) => { from = { x: e.screenX, y: e.screenY, w: window.outerWidth, h: window.outerHeight }; grip.setPointerCapture(e.pointerId); });
  grip.addEventListener("pointermove", (e) => { if (from) api.resize(from.w + e.screenX - from.x, from.h + e.screenY - from.y); });
  grip.addEventListener("pointerup", () => { from = null; });
}
window.addEventListener("resize", fit);
box.addEventListener("load", fit, true);
