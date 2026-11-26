// Hero mesh grid: a faint grid of dots and lines on white. Around the cursor (or a finger on phones)
// the nearby lines darken slightly and the closest dots glow marigold; the grid itself stays still.
// The highlight fades out when the pointer leaves. Colours come from the brand tokens in style.css.
(() => {
  const hero = document.getElementById("hero");
  const canvas = hero && hero.querySelector(".hero-grid");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tuning
  const SPACING_DESKTOP = 40;   // px between grid points
  const SPACING_PHONE = 32;
  const RADIUS_DESKTOP = 190;   // reach of the bulge
  const RADIUS_PHONE = 140;
  const PUSH = 0;               // how far points move outward, as a share of the radius (0 = no warping, the grid stays still)
  const FOLLOW = 1;             // how quickly the highlight catches up with the pointer (1 = instantly, no trailing)
  const FADE_IN = 0.08, FADE_OUT = 0.05; // how quickly the effect appears / disappears
  const REST = 0.22;            // opacity of the grid at rest (0–1); keep it faint so text on top reads first
  const HIGHLIGHT = 0.3;        // how far lines near the pointer darken toward ink (0–1); keep it subtle
  const GLOW = 0.55;            // strength of the marigold dots near the pointer (0–1)

  const css = getComputedStyle(document.documentElement);
  const token = (name, fallback) => (css.getPropertyValue(name).trim() || fallback);
  const rgb = hex => { const h = hex.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const LINE = rgb(token("--line", "#E6E6E3"));
  const INK = rgb(token("--ink", "#141414"));
  const ACCENT = rgb(token("--accent", "#F2A900"));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  let w = 0, h = 0, dpr = 1, spacing = SPACING_DESKTOP, radius = RADIUS_DESKTOP;
  let cols = 0, rows = 0, ox = 0, oy = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  let strength = 0;   // 0 = flat grid, 1 = full bulge
  let raf = 0;

  function resize() {
    const r = hero.getBoundingClientRect();
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const phone = w < 600;
    spacing = phone ? SPACING_PHONE : SPACING_DESKTOP;
    radius = phone ? RADIUS_PHONE : RADIUS_DESKTOP;
    // Centre the grid so the margins on both sides match.
    cols = Math.floor(w / spacing) + 2;
    rows = Math.floor(h / spacing) + 2;
    ox = (w - (cols - 1) * spacing) / 2;
    oy = (h - (rows - 1) * spacing) / 2;
    draw();
  }

  // Where a grid point sits after the bulge, and how strongly it is affected (0–1).
  function place(i, j, out) {
    const bx = ox + i * spacing, by = oy + j * spacing;
    if (strength < 0.001) { out.x = bx; out.y = by; out.f = 0; return out; }
    const dx = bx - pointer.x, dy = by - pointer.y;
    const d = Math.hypot(dx, dy);
    if (d >= radius) { out.x = bx; out.y = by; out.f = 0; return out; }
    const t = 1 - (d / radius) * (d / radius);
    const f = t * t * strength;               // smooth falloff, strongest under the pointer
    const push = d > 0.001 ? (f * radius * PUSH) / d : 0;
    out.x = bx + dx * push;
    out.y = by + dy * push;
    out.f = f;
    return out;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const P = new Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) P[j * cols + i] = place(i, j, {});

    // 1. Base grid in one pass.
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(LINE, REST);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const p = P[j * cols + i];
      if (i + 1 < cols) { const q = P[j * cols + i + 1]; ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }
      if (j + 1 < rows) { const q = P[(j + 1) * cols + i]; ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }
    }
    ctx.stroke();

    // 2. Darkened lines near the pointer.
    if (strength > 0.001) {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const p = P[j * cols + i];
        const links = [];
        if (i + 1 < cols) links.push(P[j * cols + i + 1]);
        if (j + 1 < rows) links.push(P[(j + 1) * cols + i]);
        for (const q of links) {
          const f = (p.f + q.f) / 2;
          if (f < 0.02) continue;
          ctx.strokeStyle = rgba(mix(LINE, INK, HIGHLIGHT * Math.min(1, f * 1.4)), REST + (0.8 - REST) * Math.min(1, f * 2));
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }

    // 3. Dots: faint everywhere, ink near the pointer, marigold glow on the closest.
    for (const p of P) {
      if (p.f < 0.02) {
        ctx.fillStyle = rgba(LINE, REST);
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      if (p.f > 0.45) { // soft glow halo
        const g = (p.f - 0.45) / 0.55;
        ctx.fillStyle = rgba(ACCENT, 0.14 * g * GLOW / 0.55);
        ctx.beginPath(); ctx.arc(p.x, p.y, 3 + 3 * g, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = p.f > 0.5
        ? rgba(ACCENT, GLOW * Math.min(1, (p.f - 0.3) * 1.6))
        : rgba(mix(LINE, INK, HIGHLIGHT * p.f * 1.4), REST + (0.8 - REST) * p.f);
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.3 + 0.7 * p.f, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Animation runs only while something is moving, then stops to save battery.
  function tick() {
    raf = 0;
    pointer.x += (pointer.tx - pointer.x) * FOLLOW;
    pointer.y += (pointer.ty - pointer.y) * FOLLOW;
    const target = pointer.active ? 1 : 0;
    strength += (target - strength) * (pointer.active ? FADE_IN : FADE_OUT);
    if (!pointer.active && strength < 0.002) strength = 0;
    draw();
    const moving = Math.abs(pointer.tx - pointer.x) > 0.3 || Math.abs(pointer.ty - pointer.y) > 0.3;
    if (moving || (pointer.active && strength < 0.999) || (!pointer.active && strength > 0)) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  function aim(clientX, clientY) {
    const r = hero.getBoundingClientRect();
    const x = clientX - r.left, y = clientY - r.top;
    const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    if (inside && !pointer.active && strength === 0) { pointer.x = x; pointer.y = y; } // start under the pointer, not sliding in
    pointer.tx = x; pointer.ty = y; pointer.active = inside;
    wake();
  }
  const release = () => { pointer.active = false; wake(); };

  if (!reduce) {
    // Mouse and pen
    hero.addEventListener("pointermove", e => { if (e.pointerType !== "touch") aim(e.clientX, e.clientY); });
    hero.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") release(); });
    // Touch: follow the finger without blocking scrolling.
    hero.addEventListener("touchstart", e => { const t = e.touches[0]; if (t) aim(t.clientX, t.clientY); }, { passive: true });
    hero.addEventListener("touchmove", e => { const t = e.touches[0]; if (t) aim(t.clientX, t.clientY); }, { passive: true });
    hero.addEventListener("touchend", release, { passive: true });
    hero.addEventListener("touchcancel", release, { passive: true });
  }

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero);
  else addEventListener("resize", resize);
  resize();
})();
