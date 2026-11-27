// Hero stage interactions (study of the heronaiapp.com hero):
// - a crosshair with full-width guide lines and a live X/Y readout follows the pointer
// - click and drag draws a selection box; markers inside it open their note cards
// - on touch screens, a tap opens all notes (dragging would fight page scrolling)
(() => {
  const stage = document.getElementById("stage");
  if (!stage) return;
  const art = document.getElementById("art");
  const sel = document.getElementById("select");
  const cx = document.getElementById("cx"), cy = document.getElementById("cy");
  const markers = [...stage.querySelectorAll(".marker")];
  let drag = null;

  // ---------- Measurement guides ----------
  // Positions as fractions of the drawing box (viewBox 750 × 330), aligned to the ID card:
  // card edges, photo window, text column, centre/clip and chip; card top, photo, name, band, bottom.
  const COLS = [215, 239, 319, 337, 375, 470, 510, 535].map(x => x / 750);
  const ROWS = [104, 148, 190, 248, 272, 306].map(y => y / 330);
  const CARD = { l: 215 / 750, r: 535 / 750, t: 104 / 330, b: 306 / 330 }; // orange edge lines span the card
  const guides = document.getElementById("guides");
  const sets = {};
  function buildGuides() {
    guides.innerHTML = "";
    const s = stage.getBoundingClientRect(), a = art.getBoundingClientRect();
    const ax = a.left - s.left, ay = a.top - s.top, aw = a.width, ah = a.height;
    const inset = 2.4 * parseFloat(getComputedStyle(document.documentElement).fontSize); // stays inside the rulers
    const L = inset, R = s.width - inset, T = inset, B = s.height - inset;
    const make = (cls, x, y, w, h) => { const d = document.createElement("span"); d.className = cls; Object.assign(d.style, { left: x + "px", top: y + "px", width: w ? w + "px" : "", height: h ? h + "px" : "" }); return d; };
    for (const side of ["left", "right", "top", "bot"]) {
      const g = document.createElement("div");
      g.className = "guide-set " + side;
      if (side === "left" || side === "right") {
        ROWS.forEach(f => g.appendChild(make("g-h", L, ay + f * ah, R - L)));
        g.appendChild(make("g-v brand", side === "left" ? L : R, ay + CARD.t * ah, 0, (CARD.b - CARD.t) * ah));
      } else {
        COLS.forEach(f => g.appendChild(make("g-v", ax + f * aw, T, 0, B - T)));
        g.appendChild(make("g-h brand", ax + CARD.l * aw, side === "top" ? T : B, (CARD.r - CARD.l) * aw));
      }
      guides.appendChild(g);
      sets[side] = g;
    }
  }
  function showGuides(p) {
    const s = stage.getBoundingClientRect();
    const left = p.x < s.width / 2, top = p.y < s.height / 2;
    sets.left.classList.toggle("on", left); sets.right.classList.toggle("on", !left);
    sets.top.classList.toggle("on", top); sets.bot.classList.toggle("on", !top);
  }
  function hideGuides() { Object.values(sets).forEach(g => g.classList.remove("on")); }
  buildGuides();
  if ("ResizeObserver" in window) new ResizeObserver(buildGuides).observe(stage);

  const local = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  function moveCross(p) {
    showGuides(p);
    stage.style.setProperty("--x", p.x + "px");
    stage.style.setProperty("--y", p.y + "px");
    cx.textContent = `X:${Math.round(p.x)}PX`;
    cy.textContent = `Y:${Math.round(p.y)}PX`;
  }

  function openNote(m) {
    if (m._note) return;
    const n = document.createElement("div");
    n.className = "note";
    n.style.left = m.style.left;
    n.style.top = m.style.top;
    n.innerHTML = `<small></small><span></span><button class="x" type="button" aria-label="Close note">×</button>`;
    n.querySelector("small").textContent = m.dataset.code;
    n.querySelector("span").textContent = m.dataset.text;
    n.querySelector(".x").addEventListener("click", ev => { ev.stopPropagation(); n.remove(); m._note = null; });
    n.addEventListener("pointerdown", ev => ev.stopPropagation());
    art.appendChild(n);
    m._note = n;
  }

  function rectOf(a, b) {
    return { left: Math.min(a.x, b.x), top: Math.min(a.y, b.y), right: Math.max(a.x, b.x), bottom: Math.max(a.y, b.y) };
  }
  function drawSel(r) {
    sel.style.left = r.left + "px"; sel.style.top = r.top + "px";
    sel.style.width = (r.right - r.left) + "px"; sel.style.height = (r.bottom - r.top) + "px";
  }

  stage.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { stage.classList.add("is-hover"); moveCross(local(e)); } });
  stage.addEventListener("pointerleave", () => { stage.classList.remove("is-hover"); hideGuides(); });
  stage.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const p = local(e);
    stage.classList.add("is-hover");
    moveCross(p);
    if (drag) drawSel(rectOf(drag, p));
  });

  stage.addEventListener("pointerdown", e => {
    if (e.target.closest(".note")) return;
    if (e.pointerType !== "mouse") { markers.forEach(openNote); return; }
    if (e.button !== 0) return;
    drag = local(e);
    drawSel(rectOf(drag, drag));
    stage.classList.add("is-dragging");
    stage.setPointerCapture(e.pointerId);
  });

  const endDrag = e => {
    if (!drag) return;
    const r = rectOf(drag, local(e));
    const s = stage.getBoundingClientRect();
    markers.forEach(m => {
      const b = m.getBoundingClientRect();
      const mx = b.left + b.width / 2 - s.left, my = b.top + b.height / 2 - s.top;
      if (mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom) openNote(m);
    });
    // A plain click on a marker opens it too.
    if (r.right - r.left < 4 && r.bottom - r.top < 4) { const m = e.target.closest(".marker"); if (m) openNote(m); }
    drag = null;
    stage.classList.remove("is-dragging");
    stage.classList.add("has-dragged");
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", () => { drag = null; stage.classList.remove("is-dragging"); });

  // Keyboard: markers are buttons, so Enter/Space opens them.
  markers.forEach(m => m.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openNote(m); } }));
})();
