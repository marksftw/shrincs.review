// Fig. 1 animation (external file, CSP script-src 'self'). The server renders a complete frame (site/src/lib/merkle.ts,
// tick data-tick); this script continues from that same tick, so the first thing it paints is what is already there.
// It only switches classes and text: positions never change. Same model as merkle.ts, kept in step by
// site/test/merkle.test.ts.
// prefers-reduced-motion: no autoplay; the button becomes "Step" and advances one stage per press.
// Otherwise a Pause/Play button (WCAG 2.2.2); the timer also stops while the tab is hidden or the figure is off screen.
// The setting is followed while the page is open: turning reduced motion on stops the timer at once, turning it off
// brings Pause/Play back.
(function (root) {
  var LEAVES = 8, DEPTH = LEAVES - 1, BUILD = 9, TICK_MS = 500;
  var STATES = ["hidden", "spent", "auth", "path", "key", "ok"];
  function nodes() {
    var out = [], j, k;
    for (j = 0; j < DEPTH; j++) out.push({ id: "s" + j, level: j, parent: j ? "s" + (j - 1) : null, leaf: false });
    for (k = 0; k < LEAVES; k++) out.push({ id: "l" + k, level: Math.min(k + 1, DEPTH), parent: "s" + Math.min(k, DEPTH - 1), leaf: true, k: k });
    return out;
  }
  function path(k) { var a = ["l" + k]; for (var j = Math.min(k, DEPTH - 1); j >= 0; j--) a.push("s" + j); return a; }
  function auth(k) {
    var a = [k < DEPTH - 1 ? "s" + (k + 1) : (k === DEPTH - 1 ? "l" + DEPTH : "l" + (DEPTH - 1))];
    for (var j = Math.min(k, DEPTH - 1) - 1; j >= 0; j--) a.push("l" + j);
    return a;
  }
  function signTicks(k) { return 4 + path(k).length; }
  function cycleLength() { var c = BUILD; for (var k = 0; k < LEAVES; k++) c += signTicks(k); return c + 3; }
  function frame(tick) {
    var all = nodes(), k, i, len = cycleLength();
    var t = ((tick % len) + len) % len, reveal = 99, cur = -1, sub = 0, phase = "done", spent = {};
    if (t < BUILD) { phase = "build"; reveal = t; }
    else {
      var t2 = t - BUILD;
      for (k = 0; k < LEAVES; k++) { if (t2 < signTicks(k)) { cur = k; sub = t2; phase = "sign"; break; } t2 -= signTicks(k); spent["l" + k] = true; }
    }
    var lit = {}, au = {}, P = cur >= 0 ? path(cur) : [], rootOk = false;
    if (cur >= 0) {
      if (sub >= 1) auth(cur).forEach(function (id) { au[id] = true; });
      var n = Math.max(0, Math.min(P.length, sub - 1));
      for (i = 0; i < n; i++) lit[P[i]] = true;
      rootOk = sub >= 2 + P.length;
    }
    var cls = {}, leafText = {}, edgeOn = [];
    all.forEach(function (nd) {
      var c = [];
      if (nd.level > reveal) c.push("hidden");
      if (spent[nd.id]) c.push("spent");
      if (au[nd.id]) c.push("auth");
      if (lit[nd.id]) c.push("path");
      if (cur >= 0 && nd.id === "l" + cur) c.push("key");
      if (nd.id === "s0" && rootOk) c.push("ok");
      cls[nd.id] = c;
      if (nd.parent && lit[nd.id] && lit[nd.parent]) edgeOn.push(nd.id);
      if (nd.leaf) leafText[nd.id] = spent[nd.id] ? "#" + nd.k + " spent" : "#" + nd.k;
    });
    var r1, r2;
    if (phase === "build") { r1 = "BUILD · level " + Math.min(reveal, DEPTH) + " of " + DEPTH; r2 = "Each level adds one leaf, so later counters sit deeper."; }
    else if (phase === "sign") {
      var d = P.length - 1;
      if (rootOk) { r1 = "VERIFY · counter " + cur + " · VALID"; r2 = "Recomputed root matches the committed root. Counter " + cur + " is spent."; }
      else if (sub === 0) { r1 = "SIGN · counter " + cur + " · one-time key #" + cur; r2 = "The next counter is stored before the signature is released."; }
      else { r1 = "AUTH PATH · depth " + d + " · " + d + " sibling hash" + (d === 1 ? "" : "es"); r2 = "Hashing up from leaf #" + cur + " to the root."; }
    } else { r1 = "ALL " + LEAVES + " LEAVES SPENT"; r2 = "Only the stateless path is left: 5,777 bytes per signature."; }
    return { cls: cls, edgeOn: edgeOn, leafText: leafText, r1: r1, r2: r2, phase: phase };
  }

  function apply(fig, f) {
    Object.keys(f.cls).forEach(function (id) {
      var states = f.cls[id], hidden = states.indexOf("hidden") >= 0;
      var node = fig.querySelector('[data-node="' + id + '"]');
      if (!node) return;
      STATES.forEach(function (s) { node.classList.toggle(s === "hidden" ? "fg-hidden" : "fg-node--" + s, states.indexOf(s) >= 0); });
      var edge = fig.querySelector('[data-edge="' + id + '"]');
      if (edge) { edge.classList.toggle("fg-edge--on", f.edgeOn.indexOf(id) >= 0); edge.classList.toggle("fg-hidden", hidden); }
      var text = fig.querySelector('[data-leaf-text="' + id + '"]');
      if (text && f.leafText[id]) {
        if (text.textContent !== f.leafText[id]) text.textContent = f.leafText[id];
        text.classList.toggle("fg-text--muted", states.indexOf("spent") >= 0);
        text.classList.toggle("fg-hidden", hidden);
      }
    });
    var r1 = fig.querySelector("[data-readout-1]"), r2 = fig.querySelector("[data-readout-2]");
    if (r1) r1.textContent = f.r1;
    if (r2) r2.textContent = f.r2;
    fig.setAttribute("data-phase", f.phase);
  }

  function init(fig) {
    if (fig.getAttribute("data-animated") !== "true") return;
    var btn = fig.querySelector("[data-merkle-toggle]"), readout = fig.querySelector("[data-readout]");
    var tick = parseInt(fig.getAttribute("data-tick") || "0", 10) || 0, timer = null;
    function step() { tick += 1; apply(fig, frame(tick)); fig.setAttribute("data-tick", String(tick)); }
    function label(text, aria) { if (btn) { btn.textContent = text; btn.setAttribute("aria-label", aria); } }

    // The timer runs only while it has a reader: motion allowed, not paused, the tab visible, and the figure on
    // screen. Pause/Play is the reader's choice (data-playing, the button's label); a hidden tab or a figure scrolled
    // out of view only suspends the timer (data-running) and it picks up where it stopped. Where the browser can tell
    // whether the figure is on screen, the timer waits for that answer, so a figure below the fold starts when it is
    // scrolled to.
    var mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reduce = !!(mq && mq.matches), wanted = true, onScreen = !root.IntersectionObserver;
    function sync() {
      var run = !reduce && wanted && onScreen && !document.hidden;
      if (run && !timer) timer = root.setInterval(step, TICK_MS);
      if (!run && timer) { root.clearInterval(timer); timer = null; }
      if (reduce) fig.removeAttribute("data-running"); else fig.setAttribute("data-running", run ? "true" : "false");
    }
    function want(on) {
      wanted = on;
      fig.setAttribute("data-playing", on ? "true" : "false");
      if (on) label("Pause", "Pause the animation"); else label("Play", "Play the animation");
      sync();
    }
    // Reduced motion: no autoplay. The reader steps through the sequence; each new readout is announced. With
    // motion allowed the readout is not announced (it changes twice a second) and the reader's last choice of
    // Pause or Play holds.
    function mode() {
      if (reduce) {
        fig.setAttribute("data-motion", "reduced");
        fig.setAttribute("data-playing", "false");
        if (readout) readout.setAttribute("aria-live", "polite");
        label("Step", "Show the next step");
        sync();
      } else {
        fig.removeAttribute("data-motion");
        if (readout) readout.removeAttribute("aria-live");
        want(wanted);
      }
    }
    if (btn) { btn.hidden = false; btn.addEventListener("click", function () { if (reduce) step(); else want(!wanted); }); }
    document.addEventListener("visibilitychange", sync);
    if (root.IntersectionObserver) {
      new root.IntersectionObserver(function (entries) { onScreen = entries[entries.length - 1].isIntersecting; sync(); }).observe(fig);
    }
    if (mq && mq.addEventListener) mq.addEventListener("change", function () { reduce = mq.matches; mode(); });
    mode();
  }

  root.MerkleHeroFrame = frame;
  if (typeof document === "undefined") return;
  function boot() { Array.prototype.forEach.call(document.querySelectorAll("[data-merkle-hero]"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : globalThis);
