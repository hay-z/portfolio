// Liquid fill for the filled action buttons.
// Three ink blobs, slightly offset, grow from the point where the pointer enters until they cover the
// button; a goo filter (in index.html) melts their edges together. On leave they shrink toward the exit point.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // CSS swaps to a plain colour change
  const GROW = [420, 520, 620];   // ms per blob, staggered so the edge looks liquid
  const SHRINK = [380, 460, 540];
  const OFFSETS = [[0, 0], [-.1, .08], [.09, -.07]]; // blob centres, as a share of the button size
  const EASE = "cubic-bezier(.6, 0, .2, 1)";

  document.querySelectorAll(".nav-cell, .band-cta").forEach(btn => {
    const blobs = [...btn.querySelectorAll(".blob")];
    if (!blobs.length) return;

    // Size every blob so that, at full scale, it covers the whole button from wherever it starts.
    const PAD = 24; // the goo layer extends this far past each edge (see .goo in style.css)
    function layout() {
      const w = btn.clientWidth, h = btn.clientHeight;
      const d = (Math.hypot(w, h) + PAD * 2) * 1.25; // big enough to cover the button (and the spill) from its offset centre
      blobs.forEach((b, i) => {
        const [ox, oy] = OFFSETS[i];
        const cx = w / 2 + ox * w + PAD, cy = h / 2 + oy * h + PAD; // in goo-layer coordinates
        Object.assign(b.style, { width: d + "px", height: d + "px", left: cx - d / 2 + "px", top: cy - d / 2 + "px" });
        b._cx = cx - d / 2; b._cy = cy - d / 2; // blob's top-left inside the button
      });
    }

    function animate(x, y, on) {
      x += PAD; y += PAD; // pointer position in goo-layer coordinates
      btn.classList.toggle("is-filled", on);
      blobs.forEach((b, i) => {
        // Grow from / shrink toward the pointer: put the transform origin at (x, y) in the blob's own space.
        b.style.transformOrigin = `${x - b._cx}px ${y - b._cy}px`;
        b.style.transition = `transform ${(on ? GROW : SHRINK)[i]}ms ${EASE}`;
        b.style.transform = on ? "scale(1)" : "scale(0)";
      });
    }

    const point = e => { const r = btn.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

    btn.addEventListener("pointerenter", e => {
      layout();
      const [x, y] = point(e);
      // Start from zero at the entry point without animating there first.
      blobs.forEach(b => { b.style.transition = "none"; b.style.transformOrigin = `${x + PAD - b._cx}px ${y + PAD - b._cy}px`; b.style.transform = "scale(0)"; });
      void btn.offsetWidth;
      animate(x, y, true);
    });
    btn.addEventListener("pointerleave", e => { const [x, y] = point(e); animate(x, y, false); });

    // Keyboard: fill from the centre on focus, drain on blur.
    btn.addEventListener("focus", () => { if (!btn.matches(":focus-visible")) return; layout(); animate(btn.clientWidth / 2, btn.clientHeight / 2, true); });
    btn.addEventListener("blur", () => animate(btn.clientWidth / 2, btn.clientHeight / 2, false));

    layout();
    if ("ResizeObserver" in window) new ResizeObserver(layout).observe(btn);
  });
})();
