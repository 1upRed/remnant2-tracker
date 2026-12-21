"use strict";
const box = document.getElementById("ov"), frame = document.getElementById("frame"), body = document.body;
let size = 1;
function fit() {
  if (body.classList.contains("sizing")) return;
  box.style.zoom = size;
  box.style.height = "";
  const H = frame.clientHeight, round = body.classList.contains("round");
  const cut = !round && box.getBoundingClientRect().height > H + 2;
  body.classList.toggle("cut", cut);
  if (cut || round) box.style.height = `${H / size}px`;
}
const api = window.runCompassOverlay;
if (api) {
  api.onShow((d) => {
    document.documentElement.style.cssText = d.root || "";
    document.documentElement.style.zoom = "";
    size = d.size || 1;
    document.documentElement.style.setProperty("--ov-alpha", d.alpha == null ? 0.85 : d.alpha);
    body.classList.toggle("round", !!d.round);
    const was = box.firstElementChild && box.firstElementChild.dataset.place;
    box.innerHTML = d.html;
    const now = box.firstElementChild && box.firstElementChild.dataset.place;
    if (was && now && was !== now) { box.classList.remove("enter"); void box.offsetWidth; box.classList.add("enter"); }
    fit();
    if (d.flash) { const f = document.getElementById("ovFlash"); f.textContent = d.flash; f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); }
  });
  api.onAdjust((on) => body.classList.toggle("adjust", !!on));
  document.getElementById("ovDone").addEventListener("click", () => api.done());
  const grip = document.getElementById("ovGrip");
  let from = null, want = null, grew = 0;
  const apply = () => {
    if (!want) return;
    frame.style.width = `${want.w}px`;
    frame.style.height = `${want.h}px`;
  };
  grip.addEventListener("pointerdown", (e) => {
    grip.setPointerCapture(e.pointerId);
    from = { x: e.clientX, y: e.clientY, w: frame.offsetWidth, h: frame.offsetHeight };
    want = { w: from.w, h: from.h };
    const r = box.getBoundingClientRect();
    box.style.width = `${r.width / size}px`;
    box.style.height = `${r.height / size}px`;
    body.classList.add("sizing");
    apply();
    api.sizeStart();
  });
  const move = (e) => {
    if (!from) return;
    const p = (e.getPredictedEvents && e.getPredictedEvents().slice(-1)[0]) || e;
    const round = body.classList.contains("round");
    let w = Math.max(round ? 160 : 200, from.w + p.clientX - from.x), h = Math.max(round ? 160 : 120, from.h + p.clientY - from.y);
    if (round) w = h = Math.max(w, h);
    want = { w: Math.min(w, window.innerWidth), h: Math.min(h, window.innerHeight) };
    if (round) want.w = want.h = Math.min(want.w, want.h);
    if ((w > window.innerWidth - 60 || h > window.innerHeight - 60) && performance.now() - grew > 150) { grew = performance.now(); api.grow(); }
    apply();
  };
  grip.addEventListener("onpointerrawupdate" in window ? "pointerrawupdate" : "pointermove", move);
  const end = () => {
    if (!from) return;
    from = null;
    api.sizeEnd(want.w, want.h);
  };
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) grip.addEventListener(ev, end);
  window.addEventListener("blur", end);
  api.onSized(() => {
    body.classList.remove("sizing");
    frame.style.width = frame.style.height = "";
    box.style.width = "";
    want = null;
    fit();
  });
}
window.addEventListener("resize", fit);
box.addEventListener("load", fit, true);
