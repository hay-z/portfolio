// Selected work. Reveals each sheet as it scrolls in (outline draws, then cover and title),
// and runs the hero's crosshair inside each drawing with a "View case study" tip.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = [...document.querySelectorAll(".sheet, .wk-head")];

  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    // Dash length = the outline's real perimeter, so the stroke draws exactly once around.
    const measure = () => document.querySelectorAll(".sheet .outline rect").forEach(r => {
      try { r.style.setProperty("--len", Math.ceil(r.getTotalLength()) + 1); } catch (e) {}
    });
    measure();
    addEventListener("resize", measure);
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.25 });
    items.forEach(el => io.observe(el));
  }

  // Break lines (one between every two sections): each fills as its gap scrolls from the bottom of the screen
  // up to about a third of the way down. Reduced motion: shown full, no movement.
  const brks = [...document.querySelectorAll(".brk")];
  if (brks.length) {
    const set = (brk, p) => { brk.style.setProperty("--p", p.toFixed(4)); brk.style.setProperty("--head", p > 0 && p < 1 ? 1 : 0); };
    if (reduce) brks.forEach(b => set(b, 1));
    else {
      let queued = false;
      const update = () => {
        queued = false;
        const vh = innerHeight;
        brks.forEach(b => { const r = b.getBoundingClientRect(), mid = r.top + r.height / 2; set(b, Math.min(1, Math.max(0, (vh - mid) / (vh * 0.62)))); });
      };
      const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      update();
    }
  }

  // Crosshair: pointer devices only. Coordinates are measured from the drawing's top-left.
  if (!matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll(".sh-art").forEach(art => {
    const x = art.querySelector(".cx"), y = art.querySelector(".cy");
    art.addEventListener("pointermove", e => {
      const r = art.getBoundingClientRect();
      const px = Math.round(e.clientX - r.left), py = Math.round(e.clientY - r.top);
      art.style.setProperty("--x", px + "px");
      art.style.setProperty("--y", py + "px");
      x.textContent = "X:" + px + "PX"; y.textContent = "Y:" + py + "PX";
      art.classList.add("is-hover");
    });
    art.addEventListener("pointerleave", () => art.classList.remove("is-hover"));
  });
})();
