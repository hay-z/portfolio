// Terminal loader: types each line with a percentage tied to the typing, then wipes up to reveal the page.
// Click, tap or any key skips it. Whether it plays at all is decided by the inline script in <head>.
(() => {
  const root = document.documentElement;
  const loader = document.getElementById("loader");
  if (!loader) return;
  if (!root.classList.contains("is-loading")) { loader.remove(); return; }
  window.loaderStarted = true; // tells the safety timeout in <head> not to cut in
  try { sessionStorage.setItem("loaderSeen", "1"); } catch (e) {}

  // [text, show percentage]
  const LINES = [
    ["Initializing portfolio website", true],
    ["Loading assets and dependencies", true],
    ["Connecting you to the good life", true],
    ["Almost there, hang on", true],
    ["Welcome to my space", false]
  ];
  const CHAR_MS = 18;       // time per typed character
  const LINE_PAUSE_MS = 140; // gap between lines
  const HOLD_MS = 600;      // pause on the last line before the exit
  const EXIT_MS = 550;      // must match the CSS transition on .loader.is-leaving

  const list = loader.querySelector(".loader-lines");
  // Frame-based wait: setTimeout gets throttled in some browsers, frames don't (and pause off-screen, which is fine).
  const sleep = ms => new Promise(resolve => {
    const end = performance.now() + ms;
    const tick = now => (now >= end ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });
  let done = false;

  function finish() {
    if (done) return;
    done = true;
    loader.classList.add("is-leaving");
    root.classList.remove("is-loading");
    loader.addEventListener("transitionend", () => loader.remove(), { once: true });
    setTimeout(() => loader.remove(), EXIT_MS + 200); // fallback if transitionend never fires
  }
  loader.addEventListener("pointerdown", finish);
  addEventListener("keydown", finish, { once: true });

  async function type(text, showPct, isLast) {
    const row = document.createElement("div");
    row.className = "loader-row";
    row.innerHTML =
      '<span class="loader-text"><span class="loader-prompt">&gt;</span> <span class="loader-typed"></span><span class="loader-caret"></span></span>' +
      (showPct ? '<span class="loader-pct">[0%]</span>' : "");
    list.appendChild(row);
    const typed = row.querySelector(".loader-typed");
    const pct = row.querySelector(".loader-pct");

    // Time-based so a slow frame skips ahead instead of stretching the whole intro.
    const start = performance.now();
    const total = text.length * CHAR_MS;
    for (;;) {
      if (done) return;
      const k = Math.min(1, (performance.now() - start) / total);
      const n = Math.max(1, Math.round(k * text.length));
      typed.textContent = text.slice(0, n);
      if (pct) pct.textContent = `[${Math.round((n / text.length) * 100)}%]`;
      if (k >= 1) break;
      await new Promise(requestAnimationFrame);
    }
    if (!isLast) row.querySelector(".loader-caret").remove();
  }

  (async () => {
    for (let i = 0; i < LINES.length; i++) {
      const [text, showPct] = LINES[i];
      await type(text, showPct, i === LINES.length - 1);
      if (done) return;
      await sleep(LINE_PAUSE_MS);
    }
    await sleep(HOLD_MS);
    finish();
  })();
})();
