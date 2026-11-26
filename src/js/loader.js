// Terminal loader.
// 1. Gate: one waiting line. The visitor's first click, tap or key press unlocks audio (browsers block
//    sound until the visitor interacts) and starts the sequence.
// 2. Typing: each line types with a percentage tied to the typing, with key clicks; a chime on the last line.
//    Another click, tap or key press during this phase skips straight to the site.
// 3. Exit: the screen wipes up to reveal the page.
// Whether the loader shows at all is decided by the inline script in <head>.
(() => {
  const root = document.documentElement;
  const loader = document.getElementById("loader");
  if (!loader) return;
  if (!root.classList.contains("is-loading")) { loader.remove(); return; }
  window.loaderStarted = true; // tells the safety timeout in <head> not to cut in

  // [text, show percentage]
  const LINES = [
    ["Initializing portfolio website...", true],
    ["Loading assets and dependencies...", true],
    ["Connecting you to the good life...", true],
    ["Almost there, hang on.", true],
    ["Welcome to my space.", false]
  ];
  const GATE_TEXT = matchMedia("(pointer: coarse)").matches ? "Tap to enter" : "Press any key or click to enter";
  const CHAR_MS = 18;        // time per typed character
  const LINE_PAUSE_MS = 140; // gap between lines
  const HOLD_MS = 600;       // pause on the last line before the exit
  const EXIT_MS = 550;       // must match the CSS transition on .loader.is-leaving
  const CLICK_EVERY = 3;     // one key click per 3 typed characters, so fast typing doesn't turn into a buzz
  const VOLUME = 0.16;

  const list = loader.querySelector(".loader-lines");
  // Frame-based wait: setTimeout gets throttled in some browsers, frames don't (and pause off-screen, which is fine).
  const sleep = ms => new Promise(resolve => {
    const end = performance.now() + ms;
    const tick = now => (now >= end ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });

  // ---------- Sound (Web Audio, no files). Must be created inside the visitor's click or key press. ----------
  const SILENT = { click() {}, chime() {}, close() {} };
  function makeSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return SILENT;
    let ctx;
    try { ctx = new AC(); } catch (e) { return SILENT; }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    const master = ctx.createGain();
    master.gain.value = VOLUME;
    master.connect(ctx.destination);

    // A 30 ms burst of decaying noise: through a band-pass filter it reads as a key click.
    const len = Math.floor(ctx.sampleRate * 0.03);
    const noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);

    const live = () => ctx.state === "running";
    return {
      click() {
        if (!live()) return;
        const src = ctx.createBufferSource();
        src.buffer = noise;
        src.playbackRate.value = 0.85 + Math.random() * 0.3;
        const band = ctx.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.value = 1800 + Math.random() * 1400;
        band.Q.value = 1.2;
        const gain = ctx.createGain();
        gain.gain.value = 0.5 + Math.random() * 0.5;
        src.connect(band).connect(gain).connect(master);
        src.start();
      },
      chime() {
        if (!live()) return;
        const t = ctx.currentTime;
        [[659.25, 0], [987.77, 0.09]].forEach(([freq, delay]) => { // E5 then B5, soft sine
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = freq;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, t + delay);
          gain.gain.exponentialRampToValueAtTime(0.35, t + delay + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.9);
          osc.connect(gain).connect(master);
          osc.start(t + delay);
          osc.stop(t + delay + 1);
        });
      },
      close() { setTimeout(() => ctx.close().catch(() => {}), 1200); } // let the chime ring out
    };
  }
  let sound = SILENT;

  // ---------- Rows ----------
  function addRow(showPct) {
    const row = document.createElement("div");
    row.className = "loader-row";
    row.innerHTML =
      '<span class="loader-text"><span class="loader-prompt">&gt;</span> <span class="loader-typed"></span><span class="loader-caret"></span></span>' +
      (showPct ? '<span class="loader-pct">[0%]</span>' : "");
    list.appendChild(row);
    return row;
  }

  async function type(text, showPct, isLast) {
    const row = addRow(showPct);
    const typed = row.querySelector(".loader-typed");
    const pct = row.querySelector(".loader-pct");

    // Time-based so a slow frame skips ahead instead of stretching the whole intro.
    const start = performance.now();
    const total = text.length * CHAR_MS;
    let shown = 0;
    for (;;) {
      if (phase !== "typing") return;
      const k = Math.min(1, (performance.now() - start) / total);
      const n = Math.max(1, Math.round(k * text.length));
      if (shown === 0 || Math.floor(n / CLICK_EVERY) > Math.floor(shown / CLICK_EVERY)) sound.click();
      shown = n;
      typed.textContent = text.slice(0, n);
      if (pct) pct.textContent = `[${Math.round((n / text.length) * 100)}%]`;
      if (k >= 1) break;
      await new Promise(requestAnimationFrame);
    }
    if (!isLast) row.querySelector(".loader-caret").remove();
  }

  // ---------- Phases ----------
  let phase = "gate"; // gate → typing → leaving
  const gate = addRow(false);
  gate.classList.add("loader-gate");
  gate.querySelector(".loader-typed").textContent = GATE_TEXT;

  async function play() {
    for (let i = 0; i < LINES.length; i++) {
      const [text, showPct] = LINES[i];
      const isLast = i === LINES.length - 1;
      await type(text, showPct, isLast);
      if (phase !== "typing") return;
      if (isLast) sound.chime();
      await sleep(LINE_PAUSE_MS);
    }
    await sleep(HOLD_MS);
    finish();
  }

  function enter() {
    phase = "typing";
    sound = makeSound(); // inside the visitor's gesture, so the browser lets it play
    gate.remove();
    play();
  }

  function finish() {
    if (phase === "leaving") return;
    phase = "leaving";
    removeEventListener("keydown", onInput);
    sound.close();
    loader.classList.add("is-leaving");
    root.classList.remove("is-loading");
    loader.addEventListener("transitionend", () => loader.remove(), { once: true });
    setTimeout(() => loader.remove(), EXIT_MS + 200); // fallback if transitionend never fires
  }

  const MODIFIERS = ["Meta", "Control", "Alt", "Shift", "CapsLock", "Fn"];
  function onInput(e) {
    // Ignore shortcuts like Cmd+R and lone modifier keys.
    if (e.type === "keydown" && (e.metaKey || e.ctrlKey || e.altKey || MODIFIERS.includes(e.key))) return;
    if (phase === "gate") enter();
    else if (phase === "typing") finish();
  }
  // "click", not "pointerdown": on phones only a completed tap counts as permission to play sound.
  loader.addEventListener("click", onInput);
  addEventListener("keydown", onInput);
})();
