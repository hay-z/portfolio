// Layered ID card in the hero.
// At rest: the card (clearance, origin, track record, talks) hangs from a lanyard drawn in the card's own plane.
// Hover the card (or tap / press it): it separates into body, design layer, photo and code; labels line up beside each layer.
// All facts come from the positioning brief.
(() => {
  const art = document.getElementById("art"), idc = document.getElementById("idc"), hit = document.getElementById("idcHit");
  if (!art || !idc) return;

  // Engraved rosette lines, like banknote security printing.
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
  // Hatched silhouette until a real portrait is drawn.
  const portrait = `<svg viewBox="0 0 80 100">
    <defs>
      <pattern id="idc-h1" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#282828" stroke-width=".9"/></pattern>
      <pattern id="idc-h2" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#282828" stroke-width=".7"/></pattern>
    </defs>
    <circle cx="40" cy="40" r="18" fill="url(#idc-h1)"/><path d="M28 46 A18 18 0 0 0 52 46" fill="url(#idc-h2)"/>
    <path d="M6 102 C9 72 24 62 40 62 C56 62 71 72 74 102 Z" fill="url(#idc-h1)"/><path d="M40 62 C56 62 71 72 74 102 L52 102 Z" fill="url(#idc-h2)"/>
    <circle cx="40" cy="40" r="18" fill="none" stroke="#282828" stroke-width="1"/><path d="M6 102 C9 72 24 62 40 62 C56 62 71 72 74 102" fill="none" stroke="#282828" stroke-width="1"/>
  </svg>`;
  const code = `<span class="c">// IdCard.tsx</span>
<span class="t">&lt;IdCard</span>
  <span class="a">id</span>=<span class="s">"HA-01"</span>
  <span class="a">clearance</span>={[<span class="s">"design"</span>, <span class="s">"code"</span>]}
  <span class="a">origin</span>=<span class="s">"self-taught"</span>
  <span class="a">trackRecord</span>={[<span class="s">"Brass"</span>, <span class="s">"Halo Invest"</span>,
    <span class="s">"Voyage Control"</span>]}
  <span class="a">speaker</span>={[<span class="s">"DevFest"</span>, <span class="s">"TekiFest"</span>,
    <span class="s">"Design Matters Lagos"</span>]}
<span class="t">/&gt;</span>`;

  idc.innerHTML = `
    <svg class="idc-lanyard" viewBox="0 0 200 182">
      <path class="strap" d="M88 132 L98 132 L58 0 L40 0 Z"/><path class="strap" d="M102 132 L112 132 L160 0 L142 0 Z"/>
      <path class="stitch" d="M93 132 L49 0 M107 132 L151 0"/>
      <rect class="clip-body" x="85" y="128" width="30" height="24" rx="5"/><rect class="clip-in" x="90" y="133" width="20" height="8" rx="2"/>
      <path class="clip-in" d="M92 152 V172 M108 152 V172"/><ellipse class="clip-in" cx="100" cy="176" rx="11" ry="5"/>
    </svg>
    <div class="idc-layer idc-body"><span class="idc-slot"></span></div>
    <div class="idc-layer idc-print">${guilloche()}
      <dl class="idc-fields">
        <div class="f"><dt>Clearance</dt><dd>Design + Code</dd></div>
        <div class="f"><dt>Origin</dt><dd>Self-taught</dd></div>
        <div class="f wide"><dt>Track record</dt><dd>Brass (acq. Paystack) · Halo Invest<br>Voyage Control (UK)</dd></div>
        <div class="f wide"><dt>Speaker</dt><dd>DevFest · TekiFest · Design Matters Lagos</dd></div>
      </dl>
      <div class="idc-band"><span>HA-01</span><span class="sig"></span><span>CR80</span></div>
    </div>
    <div class="idc-layer idc-photo"><div class="photo">${portrait}</div></div>
    <div class="idc-layer idc-code"><pre>${code}</pre></div>`;

  // Labels: placed beside each layer once the layers have settled.
  let timer = 0;
  function place() {
    const s = art.getBoundingClientRect();
    const stage = art.closest(".stage").getBoundingClientRect(); // labels may use the empty stage beside the card
    const rects = [...idc.querySelectorAll(".idc-layer")].map(l => l.getBoundingClientRect());
    const right = Math.max(...rects.map(r => r.right)) - s.left + 24;
    art.querySelectorAll(".idc-callout").forEach(c => {
      const r = idc.querySelector("." + c.dataset.for).getBoundingClientRect();
      c.style.left = Math.min(right, stage.right - s.left - c.offsetWidth - 28) + "px";
      c.style.top = (r.top - s.top + r.height * .42) + "px";
    });
  }
  function set(open) {
    art.classList.toggle("open", open);
    hit.setAttribute("aria-pressed", String(open));
    clearTimeout(timer);
    if (open) timer = setTimeout(() => { place(); art.classList.add("placed"); }, 720);
    else art.classList.remove("placed");
  }
  hit.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") set(true); });
  hit.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") set(false); });
  hit.addEventListener("click", e => { if (e.pointerType !== "mouse") set(!art.classList.contains("open")); });
  hit.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set(!art.classList.contains("open")); } });
  addEventListener("resize", () => art.classList.contains("open") && place());
})();
