// Loader: at least ~2.2s; holds at 90% until the page and fonts have loaded.
// The bar draws ruler ticks in the middle of the screen; at 100% it slides up onto the stage's top ruler and hands over to it.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("loading")) return;
  const ld = document.getElementById("ld"), row = document.getElementById("ldRow"), fill = document.getElementById("ldFill"), pct = document.getElementById("ldPct");
  // Sits in the middle of the screen while loading, as wide as the ruler; at 100% it slides up onto the ruler.
  let rise = 0;
  function place() {
    const r = document.querySelector(".ruler-top").getBoundingClientRect();
    const mid = Math.round(innerHeight / 2 - row.offsetHeight / 2);
    rise = r.top - mid;
    Object.assign(row.style, { left: r.left + "px", top: mid + "px", width: r.width + "px" });
  }
  place(); addEventListener("resize", place);
  let ready = false;
  Promise.all([new Promise(r => document.readyState === "complete" ? r() : addEventListener("load", r, { once: true })), document.fonts ? document.fonts.ready : 0])
    .then(() => { ready = true; place(); });
  const MIN = 2200, t0 = performance.now(); let p = 0, ended = false;
  const ease = x => 1 - Math.pow(1 - x, 2.2);
  function set(v) { p = v; fill.style.setProperty("--p", v); pct.textContent = Math.round(v * 100) + "%"; }
  function tick(now) {
    if (ended) return;
    const target = ease(Math.min(1, (now - t0) / MIN));
    set(ready ? target : Math.min(target, .9));
    if (p >= 1) return end();
    requestAnimationFrame(tick);
  }
  function end() {
    if (ended) return; ended = true; set(1);
    setTimeout(() => {
      ld.classList.add("done");
      row.style.transform = `translateY(${rise}px)`;
    }, 250);
    setTimeout(() => {
      root.classList.remove("loading");
      ld.classList.add("out");
      dispatchEvent(new Event("loader:done"));
      setTimeout(() => ld.remove(), 500);
    }, 250 + 600);
  }
  requestAnimationFrame(tick);
  // Click or any key skips it.
  ld.addEventListener("pointerdown", end);
  addEventListener("keydown", () => root.classList.contains("loading") && end(), { once: true });
})();
