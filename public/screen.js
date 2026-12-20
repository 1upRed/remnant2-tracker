"use strict";
const view = document.getElementById("view");
function fit() {
  const root = document.documentElement.style;
  root.zoom = 1;
  for (let i = 0; i < 2; i++) {
    const z = parseFloat(root.zoom) || 1, h = view.scrollHeight * z, room = window.innerHeight;
    root.zoom = h > room ? Math.max(0.5, (z * room) / h) : z;
  }
}
function show(d) {
  document.documentElement.style.cssText = d.root || "";
  document.body.style.cssText = d.body || "";
  document.body.className = `follow screen ${d.cls || ""}`;
  view.innerHTML = d.html;
  view.querySelectorAll("details").forEach((x) => { x.open = true; });
  fit();
}
if (window.runCompassScreen) window.runCompassScreen.onShow(show);
window.addEventListener("resize", fit);
view.addEventListener("load", fit, true);
