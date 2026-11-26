// Hero demo: a send-money button driven by a small state machine, drawn live beside it.
(() => {
  const demo = document.getElementById("demo");
  if (!demo) return;

  const svg = document.getElementById("diagram");
  const pay = document.getElementById("pay");
  const log = document.getElementById("log");
  const announce = document.getElementById("announce");
  const chips = [...demo.querySelectorAll("[data-outcome]")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Lagos" });

  // The machine. Transitions are the only way the button can change.
  const MACHINE = {
    idle:       { PAY: "validating" },
    validating: { VALID: "processing" },
    processing: { APPROVED: "success", DECLINED: "failed", TIMEOUT: "timeout" },
    timeout:    { RETRY: "processing" },
    success:    { RESET: "idle" },
    failed:     { RESET: "idle" }
  };
  const LABELS = { idle: "idle", validating: "validating", processing: "processing", success: "success", failed: "declined", timeout: "timeout" };
  const BUTTON = {
    idle: "Pay ₦50,000",
    validating: "Checking details…",
    processing: '<span class="spin" aria-hidden="true"></span>Processing…',
    success: "✓ Sent to Adaeze",
    failed: "Insufficient funds · Try again",
    timeout: '<span class="spin" aria-hidden="true"></span>Network slow · retrying'
  };
  const SPOKEN = {
    validating: "Checking details.", processing: "Processing payment.", success: "Payment sent to Adaeze.",
    failed: "Payment declined: insufficient funds. Press the button to try again.", timeout: "Network slow. Retrying."
  };

  // Two diagram layouts: wide (side by side) and tall (phones). Same nodes and edges.
  const LAYOUTS = {
    wide: {
      box: [560, 310], w: 104,
      nodes: { idle: [70, 150], validating: [200, 150], processing: [330, 150], success: [480, 55], failed: [480, 150], timeout: [480, 245] },
      edges: {
        "idle>validating": "M122 150 H144",
        "validating>processing": "M252 150 H274",
        "processing>success": "M382 140 C404 140 402 55 424 55",
        "processing>failed": "M382 150 H424",
        "processing>timeout": "M382 160 C404 160 402 245 424 245",
        "timeout>processing": "M480 267 C480 302 330 302 330 176"
      },
      retry: [405, 297]
    },
    tall: {
      box: [320, 300], w: 96,
      nodes: { idle: [160, 30], validating: [160, 100], processing: [160, 170], success: [56, 270], failed: [160, 270], timeout: [264, 270] },
      edges: {
        "idle>validating": "M160 50 V74",
        "validating>processing": "M160 120 V144",
        "processing>success": "M136 190 C136 222 56 216 56 244",
        "processing>failed": "M160 190 V244",
        "processing>timeout": "M184 190 C184 222 264 216 264 244",
        "timeout>processing": "M300 250 C300 196 262 170 216 170"
      },
      retry: [298, 204]
    }
  };

  let layout = null;
  let state = "idle";
  let trail = [];            // edges taken in the current run
  let outcome = "success";
  let busy = false;
  let auto = !reduce;
  let visible = false;
  let userDriven = false;

  function draw() {
    const L = LAYOUTS[layout];
    const half = L.w / 2;
    svg.setAttribute("viewBox", `0 0 ${L.box[0]} ${L.box[1]}`);
    svg.innerHTML =
      `<defs>
        <marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="arrow" d="M0 0L8 4L0 8z"/></marker>
        <marker id="ar-on" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path class="arrow-on" d="M0 0L8 4L0 8z"/></marker>
      </defs>` +
      Object.entries(L.edges).map(([id, d]) => `<path class="edge" data-edge="${id}" d="${d}" marker-end="url(#ar)"/>`).join("") +
      `<text class="elabel" x="${L.retry[0]}" y="${L.retry[1]}" text-anchor="middle">retry</text>` +
      Object.entries(L.nodes).map(([k, [x, y]]) =>
        `<g class="node ${k}" data-node="${k}"><rect x="${x - half}" y="${y - 20}" width="${L.w}" height="40" rx="10"/><text x="${x}" y="${y + 4}" text-anchor="middle">${LABELS[k]}</text></g>`
      ).join("");
    paint();
  }

  function paint() {
    const seen = new Set(["idle", ...trail.map(e => e.split(">")[1])]);
    svg.querySelectorAll(".node").forEach(n => {
      n.classList.toggle("seen", seen.has(n.dataset.node));
      n.classList.toggle("cur", n.dataset.node === state);
    });
    svg.querySelectorAll(".edge").forEach(e => {
      const on = trail.includes(e.dataset.edge);
      e.classList.toggle("on", on);
      e.setAttribute("marker-end", on ? "url(#ar-on)" : "url(#ar)");
    });
    pay.dataset.state = state;
    pay.innerHTML = BUTTON[state];
    pay.setAttribute("aria-disabled", String(busy));
    chips.forEach(c => { c.disabled = busy; });
  }

  function send(event) {
    const next = MACHINE[state][event];
    if (!next) return;
    const from = state;
    state = next;
    if (event === "RESET") {
      trail = [];
    } else {
      trail.push(`${from}>${next}`);
      log.querySelector(".idle")?.remove();
      log.insertAdjacentHTML("beforeend",
        `<div><span class="t">${timeFmt.format(new Date())}</span>  <span class="e">${event.padEnd(8)}</span> ${LABELS[from]} → ${LABELS[next]}</div>`);
      log.scrollTop = log.scrollHeight;
      if (userDriven && SPOKEN[next]) announce.textContent = SPOKEN[next];
    }
    paint();
  }

  async function run() {
    busy = true;
    send("PAY");                 await sleep(800);
    send("VALID");               await sleep(1300);
    if (outcome === "success") send("APPROVED");
    else if (outcome === "declined") send("DECLINED");
    else {
      send("TIMEOUT");           await sleep(1400);
      send("RETRY");             await sleep(1200);
      send("APPROVED");
    }
    busy = false;
    paint();
  }

  function choose(o) {
    outcome = o;
    chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.outcome === o)));
  }

  function takeOver() { auto = false; userDriven = true; }

  chips.forEach(c => c.addEventListener("click", () => {
    takeOver();
    if (busy) return;
    choose(c.dataset.outcome);
    send("RESET");
  }));

  pay.addEventListener("click", () => {
    takeOver();
    if (busy) return;
    if (state === "success" || state === "failed") { send("RESET"); return; }
    run();
  });

  // Pick the diagram layout from the space it actually has.
  const pickLayout = () => {
    const next = svg.clientWidth < 440 ? "tall" : "wide";
    if (next !== layout) { layout = next; draw(); }
  };
  if ("ResizeObserver" in window) new ResizeObserver(pickLayout).observe(svg.parentElement);
  pickLayout();

  log.innerHTML = '<div class="idle">// events appear here</div>';

  // Plays by itself while on screen, until the visitor touches it.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { threshold: 0.35 }).observe(demo);
  } else visible = true;

  (async () => {
    const order = ["success", "timeout", "declined"];
    let i = 0;
    await sleep(1200);
    while (auto) {
      if (!visible || document.hidden) { await sleep(300); continue; }
      choose(order[i++ % order.length]);
      await run();
      await sleep(2600);
      if (!auto) break;
      send("RESET");
      await sleep(700);
    }
  })();
})();
