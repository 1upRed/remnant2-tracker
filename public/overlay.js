"use strict";
const box = document.getElementById("ov");
let size = 1;
function fit() {
  document.documentElement.style.zoom = size;
  box.style.height = "";
  const round = document.body.classList.contains("round");
  const cut = !round && box.scrollHeight * size > window.innerHeight + 2;
  document.body.classList.toggle("cut", cut);
  if (cut || round) box.style.height = `${window.innerHeight / size}px`;
}
const api = window.runCompassOverlay;
if (api) {
  api.onShow((d) => {
    document.documentElement.style.cssText = d.root || "";
    size = d.size || 1;
    document.documentElement.style.setProperty("--ov-alpha", d.alpha == null ? 0.85 : d.alpha);
    document.body.classList.toggle("round", !!d.round);
    box.innerHTML = d.html;
    fit();
  });
  api.onAdjust((on) => document.body.classList.toggle("adjust", !!on));
  document.getElementById("ovDone").addEventListener("click", () => api.done());
  const grip = document.getElementById("ovGrip");
  grip.addEventListener("pointerdown", (e) => { grip.setPointerCapture(e.pointerId); api.sizeStart(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) grip.addEventListener(ev, () => api.sizeEnd());
  window.addEventListener("blur", () => api.sizeEnd());
}
window.addEventListener("resize", fit);
box.addEventListener("load", fit, true);
