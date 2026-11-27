// Hero ID card, built by code.
// The code on the left types out and each finished line drops its piece onto the card.
// At rest the card sways; hover or tap a line to lift its piece, hover a piece to light its line.
(() => {
  const idc = document.getElementById("idc"), lines = document.getElementById("blines"), panel = document.getElementById("bcode");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function guilloche(w = 320, h = 202) {
    const cx = w * .72, cy = h * .52; let out = "";
    for (let k = 0; k < 14; k++) {
      let d = ""; const r0 = 34 + k * 7;
      for (let i = 0; i <= 360; i += 3) {
        const a = i * Math.PI / 180, r = r0 + 6 * Math.sin(a * 9 + k * .6) + 3 * Math.cos(a * 4);
        d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(1) + " " + (cy + r * .72 * Math.sin(a)).toFixed(1);
      }
      out += `<path d="${d}Z"/>`;
    }
    return `<svg class="idc-guilloche" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${out}</svg>`;
  }
  const portrait = `<svg viewBox="0 0 80 100">
    <defs>
      <pattern id="idc-h1" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#282828" stroke-width=".9"/></pattern>
      <pattern id="idc-h2" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#282828" stroke-width=".7"/></pattern>
    </defs>
    <circle cx="40" cy="40" r="18" fill="url(#idc-h1)"/><path d="M28 46 A18 18 0 0 0 52 46" fill="url(#idc-h2)"/>
    <path d="M6 102 C9 72 24 62 40 62 C56 62 71 72 74 102 Z" fill="url(#idc-h1)"/><path d="M40 62 C56 62 71 72 74 102 L52 102 Z" fill="url(#idc-h2)"/>
    <circle cx="40" cy="40" r="18" fill="none" stroke="#282828" stroke-width="1"/><path d="M6 102 C9 72 24 62 40 62 C56 62 71 72 74 102" fill="none" stroke="#282828" stroke-width="1"/>
  </svg>`;

  idc.innerHTML = `
    <svg class="idc-lanyard bp" data-k="lanyard" viewBox="0 0 200 182">
      <path class="strap" d="M88 132 L98 132 L58 0 L40 0 Z"/><path class="strap" d="M102 132 L112 132 L160 0 L142 0 Z"/>
      <path class="stitch" d="M93 132 L49 0 M107 132 L151 0"/>
      <rect class="clip-body" x="85" y="128" width="30" height="24" rx="5"/><rect class="clip-in" x="90" y="133" width="20" height="8" rx="2"/>
      <path class="clip-in" d="M92 152 V172 M108 152 V172"/><ellipse class="clip-in" cx="100" cy="176" rx="11" ry="5"/>
    </svg>
    <div class="idc-layer idc-body" data-k="body"><span class="idc-slot"></span></div>
    <div class="idc-layer idc-print">${guilloche()}
      <dl class="idc-fields">
        <div class="f bp" data-k="clearance"><dt>Clearance</dt><dd>Design + Code</dd></div>
        <div class="f bp" data-k="origin"><dt>Origin</dt><dd>Self-taught</dd></div>
        <div class="f wide bp" data-k="track"><dt>Track record</dt><dd>Brass (acq. Paystack) · Halo Invest<br>Voyage Control (UK)</dd></div>
        <div class="f wide bp" data-k="speaker"><dt>Speaker</dt><dd>DevFest · TekiFest · Design Matters Lagos</dd></div>
      </dl>
      <div class="idc-band bp" data-k="band"><span>HA-01</span><span class="sig"></span><span>CR80</span></div>
    </div>
    <div class="idc-layer idc-photo bp" data-k="photo"><div class="photo">${portrait}</div></div>`;

  // [key the line builds, tokens]. Tokens: [class, text].
  const CODE = [
    [null, [["c", "// draws the ID card"]]],
    ["body", [["t", "<IdCard"]]],
    ["band", [["", "  "], ["a", "id"], ["", "="], ["s", '"HA-01"']]],
    ["clearance", [["", "  "], ["a", "clearance"], ["", "={["], ["s", '"design"'], ["", ", "], ["s", '"code"'], ["", "]}"]]],
    ["origin", [["", "  "], ["a", "origin"], ["", "="], ["s", '"self-taught"']]],
    ["track", [["", "  "], ["a", "trackRecord"], ["", "={["], ["s", '"Brass"'], ["", ", "], ["s", '"Halo Invest"'], ["", ","]]],
    ["track", [["", "    "], ["s", '"Voyage Control"'], ["", "]}"]]],
    ["speaker", [["", "  "], ["a", "speaker"], ["", "={["], ["s", '"DevFest"'], ["", ", "], ["s", '"TekiFest"'], ["", ","]]],
    ["speaker", [["", "    "], ["s", '"Design Matters Lagos"'], ["", "]}"]]],
    ["photo", [["", "  "], ["a", "photo"], ["", "={"], ["", "portrait"], ["", "}"]]],
    ["lanyard", [["", "  "], ["a", "lanyard"]]],
    ["close", [["t", "/>"]]],
  ];
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  lines.innerHTML = CODE.map(([k, toks], i) => {
    const key = k === "close" ? "body" : k;
    const attrs = key ? ` data-k="${key}" tabindex="0"` : "";
    return `<span class="cl" data-n="${i + 1}"${attrs}><span class="txt">${toks.map(([c, t]) => c ? `<span class="${c}">${esc(t)}</span>` : esc(t)).join("")}</span></span>`;
  }).join("");
  const rows = [...lines.children];
  const lens = CODE.map(([, toks]) => toks.reduce((n, [, t]) => n + t.length, 0));
  const caret = document.createElement("span"); caret.className = "caret";

  const pieces = k => k ? [...idc.querySelectorAll(`[data-k="${k}"]`)] : [];
  function reveal(k) {
    if (k === "close") { idc.classList.add("done"); setTimeout(() => idc.classList.add("settled"), 650); return; }
    pieces(k).forEach(p => p.classList.add("on"));
  }

  // Typing: ~7ms a character plus a beat between lines; about 2.6s in all.
  const CHAR = 7, GAP = 90;
  let raf = 0, t0 = 0, built = false;
  function finish() {
    cancelAnimationFrame(raf);
    rows.forEach((r, i) => r.querySelector(".txt").style.setProperty("--c", lens[i] + "ch"));
    CODE.forEach(([k]) => k && reveal(k));
    const last = rows[rows.length - 1]; last.appendChild(caret);
    caret.style.setProperty("--c", lens[lens.length - 1] + "ch"); caret.classList.add("blink");
    panel.classList.add("compiled"); idc.classList.add("idle");
    built = true;
  }
  function tick(now) {
    let t = now - t0;
    for (let i = 0; i < rows.length; i++) {
      const dur = lens[i] * CHAR;
      const txt = rows[i].querySelector(".txt");
      if (t >= dur + GAP) { if (!rows[i].dataset.done) { rows[i].dataset.done = 1; txt.style.setProperty("--c", lens[i] + "ch"); if (CODE[i][0]) reveal(CODE[i][0]); } t -= dur + GAP; continue; }
      const c = Math.min(lens[i], Math.floor(t / CHAR));
      txt.style.setProperty("--c", c + "ch");
      if (caret.parentNode !== rows[i]) { rows[i].appendChild(caret); if (lines.scrollHeight > lines.clientHeight) lines.scrollTop = rows[i].offsetTop - lines.clientHeight / 2; }
      caret.style.setProperty("--c", c + "ch");
      raf = requestAnimationFrame(tick); return;
    }
    finish(); if (lines.scrollHeight > lines.clientHeight) lines.scrollTop = 0;
  }
  // The build plays on the first visit only; after that the finished card shows straight away. Replay always plays it.
  const PLAYED = "ha-card-built";
  function start(replay) {
    cancelAnimationFrame(raf); built = false;
    idc.className = "idc building"; idc.querySelectorAll(".on").forEach(p => p.classList.remove("on"));
    rows.forEach(r => { delete r.dataset.done; r.querySelector(".txt").style.setProperty("--c", "0ch"); });
    caret.classList.remove("blink"); panel.classList.remove("compiled"); lines.scrollTop = 0;
    let played = false;
    try { played = !!localStorage.getItem(PLAYED); localStorage.setItem(PLAYED, "1"); } catch (e) {}
    if (reduce || (played && !replay)) { finish(); return; }
    setTimeout(() => { t0 = performance.now(); raf = requestAnimationFrame(tick); }, 350);
  }

  // Line <-> piece highlighting (only once built).
  let pinned = null;
  function light(k, on) {
    rows.forEach(r => r.classList.toggle("hot", on && r.dataset.k === k));
    idc.querySelectorAll(".lift").forEach(p => p.classList.remove("lift"));
    if (on) pieces(k).forEach(p => p.classList.add("lift"));
  }
  rows.forEach(r => {
    const k = r.dataset.k; if (!k) return;
    r.addEventListener("pointerenter", e => { if (built && e.pointerType === "mouse") light(k, true); });
    r.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") light(pinned, !!pinned); });
    r.addEventListener("click", e => { if (!built) return finish(); if (e.pointerType !== "mouse") { pinned = pinned === k ? null : k; light(pinned, !!pinned); } });
    r.addEventListener("focus", () => { if (built) light(k, true); });
    r.addEventListener("blur", () => light(null, false));
  });
  idc.addEventListener("pointerover", e => { const p = e.target.closest("[data-k]"); if (built && p && e.pointerType === "mouse") light(p.dataset.k, true); });
  idc.addEventListener("pointerleave", () => light(null, false));
  // Keep the stage's drag-select from starting inside the code panel; a click there during the build skips it.
  panel.addEventListener("pointerdown", e => { e.stopPropagation(); if (!built && !e.target.closest(".replay")) finish(); });
  // The Replay hint shows until someone has used Replay once, remembered across reloads and visits.
  const stage = panel.closest(".stage"), SEEN = "ha-replayed";
  try { if (localStorage.getItem(SEEN)) stage.classList.add("has-replayed"); } catch (e) {}
  document.getElementById("replay").addEventListener("click", () => {
    stage.classList.add("has-replayed");
    try { localStorage.setItem(SEEN, "1"); } catch (e) {}
    start(true);
  });
  start();
})();
