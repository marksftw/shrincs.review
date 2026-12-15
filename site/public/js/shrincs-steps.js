// Step-through figures for /shrincs/. External file (CSP: script-src 'self'), no dependencies.
// THE CONTRACT. components/shrincs/Stepper.astro renders the frame, the step strip and the controls for you.
//  1 Root: data-steps and data-steps-count="N" (steps 1..N). Any number of roots on a page; each runs on its own.
//  2 Parts: any descendant with data-on="3" (step 3 only), "2-5", "3-" (3 to the end), "-2" or a list "1,4-5".
//  3 At each step a part has exactly one class: is-wait (before its first step), is-on (during), is-past (after).
//  4 styles/steps.css dims is-wait and this script makes it inert; is-on and is-past are drawn in full.
//  5 data-on-hide: hidden while waiting (keeps its place). data-on-keep: untouched while waiting (it only lights up).
//  6 Emphasis: your own rule on .is-on, or the helper classes steps-draw (connector: SVG stroke or HTML border)
//    and steps-box (a box), which turn accent while on.
//  7 JavaScript off: no state classes exist and every part shows as written, so base styles are the FINAL picture.
//  8 Texts: data-steps-text="k" holds the title and sentence of step k; all but the current get aria-hidden.
//    data-steps-ms on a text is how long that step is shown during playback (default 6000 ms).
//  9 Controls (optional, inside the root): buttons data-steps-restart (first step), data-steps-prev,
//    data-steps-play (Play, Pause, Replay), data-steps-next, data-steps-last (the complete picture);
//    data-steps-counter shows "3 / 7"; data-steps-live announces a manual step. Until the figure has played or the
//    reader has touched it, Play is the one filled button (class fig-btn--primary) and reads "Play the 7 steps".
// 10 Keyboard: the buttons are ordinary buttons; left and right arrows step while focus is inside the root.
// 11 Where a figure rests. What has to be seen is the stage: the drawing from its top edge down to the lowest part
//    that changes. The strip with the step text stays pinned above it; the legend, the caption and anything folded
//    away under the drawing do not count. The stage fits between the strip and the bottom of the window: the figure
//    rests at step 1 and plays once, from step 1, when the whole stage is on screen, so every part that lights up is
//    in view. The stage is taller than that, or the reader prefers reduced motion: the figure rests at the last
//    step, the complete picture, and waits for the reader. Measured again when the fonts have loaded and when the
//    window is resized, until the reader or playback moves the figure.
// 12 Playback stops on the last step; pauses while the tab is hidden or less than half the figure is in view; any
//    control ends it. A step the reader takes (and playback the reader starts) brings every part that lights up
//    into view when one is outside the window; parts too far apart to show together are shown from the top.
// 13 prefers-reduced-motion: no autoplay, no Play button, no transitions, no smooth scrolling; manual stepping only.
// 14 The root gets data-steps-ready, data-step, data-playing and a "steps:change" event (detail { step, count }).
// 15 Page: <Base scripts={["/js/shrincs-steps.js"]}>, once. A missing control or text is skipped, never an error.
(function (root) {
  "use strict";
  var DEFAULT_MS = 6000;
  // Room the stage must leave in the window, so that there is a stretch of scroll positions where all of it shows.
  var SLACK = 16;
  // Space kept between a part scrolled into view and the edge it is measured against, and the least of it where
  // the parts of a step would not fit with more.
  var EDGE = 12, TIGHT = 2;

  // "3" -> [[3,3]]; "2-5" -> [[2,5]]; "3-" -> [[3,Infinity]]; "-2" -> [[1,2]]; "1,4-5" -> [[1,1],[4,5]]. Bad parts are dropped.
  function parse(spec) {
    var out = [];
    String(spec === null || spec === undefined ? "" : spec).split(",").forEach(function (part) {
      var m = /^\s*(?:(\d+)|(\d*)\s*-\s*(\d*))\s*$/.exec(part);
      if (!m) return;
      if (m[1] !== undefined) { out.push([parseInt(m[1], 10), parseInt(m[1], 10)]); return; }
      if (m[2] === "" && m[3] === "") return;
      out.push([m[2] === "" ? 1 : parseInt(m[2], 10), m[3] === "" ? Infinity : parseInt(m[3], 10)]);
    });
    return out;
  }
  // "on" inside any range; "past" once its first range has started and it is not on; otherwise "wait".
  function stateOf(ranges, step) {
    var first = Infinity, on = false;
    ranges.forEach(function (r) { if (r[0] < first) first = r[0]; if (step >= r[0] && step <= r[1]) on = true; });
    return on ? "on" : (step > first ? "past" : "wait");
  }
  function int(v) { var n = parseInt(v || "", 10); return n > 0 ? n : 0; }
  function all(el, sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
  // Height of the pinned site header (0 where it scrolls away with the page).
  function pinned() {
    var h = document.querySelector(".site-header");
    return h && root.getComputedStyle(h).position === "sticky" ? h.getBoundingClientRect().height : 0;
  }

  function init(fig) {
    if (fig.hasAttribute("data-steps-ready")) return;
    var parts = all(fig, "[data-on]").map(function (el) { return { el: el, ranges: parse(el.getAttribute("data-on")), keep: el.hasAttribute("data-on-keep") }; });
    var texts = all(fig, "[data-steps-text]");
    var count = int(fig.getAttribute("data-steps-count")) || texts.length || 1;
    var times = [];
    texts.forEach(function (t) { times[int(t.getAttribute("data-steps-text"))] = int(t.getAttribute("data-steps-ms")); });
    var prevBtn = fig.querySelector("[data-steps-prev]"), nextBtn = fig.querySelector("[data-steps-next]");
    var playBtn = fig.querySelector("[data-steps-play]"), restartBtn = fig.querySelector("[data-steps-restart]"), lastBtn = fig.querySelector("[data-steps-last]");
    var counter = fig.querySelector("[data-steps-counter]"), live = fig.querySelector("[data-steps-live]");
    var strip = fig.querySelector("[data-steps-controls]");
    strip = strip && strip.parentElement ? strip.parentElement : null;
    var body = fig.querySelector(".fig-body") || fig;
    var mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var step = 1, timer = null, inView = false, resume = false, autoDone = false, played = false, byReader = false;
    var stage = 0, near = !("IntersectionObserver" in root);
    function reduced() { return !!(mq && mq.matches); }
    function ms(k) { return times[k] || DEFAULT_MS; }
    function vh() { return root.innerHeight || document.documentElement.clientHeight || 0; }
    // Where the stage can be seen from: the bottom of the strip when it is pinned under the site header.
    function under() { return pinned() + (strip ? strip.getBoundingClientRect().height : 0); }
    // Height of the stage (rule 11): from the top of the drawing to the bottom of the lowest part that changes.
    function measure() {
      var box = body.getBoundingClientRect(), low = -Infinity;
      parts.forEach(function (p) {
        var r = p.el.getBoundingClientRect();
        if ((r.width > 0 || r.height > 0) && r.bottom > low) low = r.bottom;
      });
      stage = low > box.top ? low - box.top : box.height;
    }
    // How the figure and its stage sit in the window below the pinned header.
    function place() {
      var h = vh(), top = pinned(), r = fig.getBoundingClientRect(), from = body.getBoundingClientRect().top, lid = under();
      var seen = Math.max(0, Math.min(r.bottom, h) - Math.max(r.top, top));
      var shown = Math.min(from + stage, h) - Math.max(from, lid);
      return { fits: stage > 0 && stage + SLACK <= h - lid, whole: stage > 0 && shown >= stage - 1, share: r.height > 0 ? seen / r.height : 0, seen: seen, room: h - top };
    }

    function label() {
      if (!playBtn) return;
      var again = step >= count && played;
      // Not played and not touched: the figure is waiting, and Play says what there is to see.
      var fresh = !timer && !played && !autoDone;
      var text = timer ? "Pause" : (again ? "Replay" : "Play");
      var more = fresh ? " the " + count + " steps" : "";
      var aria = timer ? "Pause the steps" : (again ? "Replay the steps from the first" : "Play the" + (fresh ? " " + count : "") + " steps");
      if (playBtn.textContent !== text + more) {
        playBtn.textContent = text;
        if (more) {
          // The words after "Play" are dropped where the buttons share one narrow row (steps.css, .steps-w).
          var words = document.createElement("span");
          words.className = "steps-w";
          words.textContent = more;
          playBtn.appendChild(words);
        }
      }
      playBtn.classList.toggle("fig-btn--primary", fresh);
      playBtn.setAttribute("aria-label", aria);
      playBtn.hidden = reduced();
    }
    // The parts that light up at this step, taken together: brought into view when the reader cannot see all of them.
    function reveal() {
      var top = Infinity, bottom = -Infinity;
      parts.forEach(function (p) {
        if (!p.ranges.some(function (r) { return r[0] === step; })) return;
        var r = p.el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.top < top) top = r.top;
        if (r.bottom > bottom) bottom = r.bottom;
      });
      if (top === Infinity) return;
      var tall = bottom - top, pad = Math.max(TIGHT, Math.min(EDGE, (vh() - under() - tall) / 2));
      var lo = under() + pad, hi = vh() - pad;
      if (top >= lo && bottom <= hi) return;
      // They fit between the strip and the bottom of the window: the shortest move that shows them all. They do
      // not: their top goes just under the strip, and the reader scrolls on from there.
      var by = tall <= hi - lo ? (top < lo ? top - lo : bottom - hi) : top - lo;
      if (typeof root.scrollBy === "function") root.scrollBy({ top: by, left: 0, behavior: reduced() ? "auto" : "smooth" });
    }
    function render(announce) {
      fig.setAttribute("data-step", String(step));
      parts.forEach(function (p) {
        var s = stateOf(p.ranges, step);
        p.el.classList.toggle("is-wait", s === "wait");
        p.el.classList.toggle("is-on", s === "on");
        p.el.classList.toggle("is-past", s === "past");
        if (s === "wait" && !p.keep) p.el.setAttribute("inert", ""); else p.el.removeAttribute("inert");
      });
      var current = null;
      texts.forEach(function (t) {
        var is = int(t.getAttribute("data-steps-text")) === step;
        t.classList.toggle("is-current", is);
        if (is) { t.removeAttribute("aria-hidden"); current = t; } else t.setAttribute("aria-hidden", "true");
      });
      if (counter) counter.textContent = step + " / " + count;
      if (prevBtn) prevBtn.setAttribute("aria-disabled", step <= 1 ? "true" : "false");
      if (restartBtn) restartBtn.setAttribute("aria-disabled", step <= 1 ? "true" : "false");
      if (nextBtn) nextBtn.setAttribute("aria-disabled", step >= count ? "true" : "false");
      if (lastBtn) lastBtn.setAttribute("aria-disabled", step >= count ? "true" : "false");
      label();
      if (announce && live) {
        var lines = current ? Array.prototype.filter.call(current.children, function (c) { return c.getAttribute("aria-hidden") !== "true"; })
          .map(function (c) { return (c.textContent || "").replace(/\s+/g, " ").trim(); }).filter(Boolean) : [];
        if (current && !lines.length) lines = [(current.textContent || "").replace(/\s+/g, " ").trim()];
        live.textContent = "Step " + step + " of " + count + (lines.length ? ". " + lines.join(": ") : "");
      }
      if (typeof root.CustomEvent === "function") fig.dispatchEvent(new root.CustomEvent("steps:change", { detail: { step: step, count: count } }));
    }
    function go(n, announce, show) {
      var to = Math.max(1, Math.min(count, n));
      if (to === step) return;
      step = to;
      render(announce);
      if (show) reveal();
    }
    function stop() {
      if (timer) root.clearTimeout(timer);
      timer = null;
      fig.setAttribute("data-playing", "false");
      label();
    }
    function tick() {
      // Schedule first, so the Play button reads "Pause" for as long as there is a next step.
      timer = step + 1 < count ? root.setTimeout(tick, ms(step + 1)) : null;
      go(step + 1, false, byReader);
      if (!timer) stop();
    }
    function play() {
      if (timer || reduced() || count < 2) return;
      played = true;
      if (step >= count) go(1, false, byReader);
      timer = root.setTimeout(tick, ms(step));
      fig.setAttribute("data-playing", "true");
      label();
    }
    // A reader's own action: autoplay is over for this figure.
    function manual() { autoDone = true; resume = false; stop(); }
    // Start, pause or resume to match what the reader can see.
    function sync() {
      var at = place();
      inView = at.share >= 0.5 || (at.room > 0 && at.seen >= at.room * 0.5);
      if (!inView || document.hidden) { if (timer) { stop(); resume = true; } return; }
      if (reduced()) return;
      if (resume) { resume = false; play(); return; }
      // The first play is the script's own: only when the whole stage can be seen, so nothing lights up off screen.
      if (!autoDone && at.fits && at.whole) { autoDone = true; byReader = false; play(); }
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { manual(); go(step - 1, true, true); });
    if (nextBtn) nextBtn.addEventListener("click", function () { manual(); go(step + 1, true, true); });
    if (restartBtn) restartBtn.addEventListener("click", function () { manual(); go(1, true, true); });
    if (lastBtn) lastBtn.addEventListener("click", function () { manual(); go(count, true, false); });
    if (playBtn) playBtn.addEventListener("click", function () { if (timer) manual(); else { autoDone = true; resume = false; byReader = true; play(); } });
    fig.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      var t = e.target, tag = t && t.tagName ? String(t.tagName).toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
      e.preventDefault();
      manual();
      go(step + (e.key === "ArrowLeft" ? -1 : 1), true, true);
    });

    all(fig, "[data-steps-controls]").forEach(function (c) { c.hidden = false; });
    fig.setAttribute("data-steps-ready", "");
    fig.setAttribute("data-playing", "false");
    if (reduced()) fig.setAttribute("data-motion", "reduced");
    // Rest on the complete picture where the figure will not play by itself (rule 11); measured with the strip in place.
    measure();
    if (reduced() || !place().fits) step = count;
    render(false);
    // Transitions start one frame later, so the jump from the server's final picture to step 1 is not animated.
    if (root.requestAnimationFrame) root.requestAnimationFrame(function () { root.requestAnimationFrame(function () { fig.setAttribute("data-steps-anim", ""); }); });
    else fig.setAttribute("data-steps-anim", "");

    if (mq && mq.addEventListener) mq.addEventListener("change", function () {
      if (reduced()) { manual(); fig.setAttribute("data-motion", "reduced"); } else fig.removeAttribute("data-motion");
      label();
    });
    // Rule 11 again, once the page has its final metrics: fonts change the height of a figure, and so does a resize.
    function rest() {
      if (autoDone || timer) return;
      measure();
      var want = reduced() || !place().fits ? count : 1;
      if (want !== step) { step = want; render(false); }
      sync();
    }
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") document.fonts.ready.then(rest);
    root.addEventListener("load", rest);
    root.addEventListener("resize", rest);
    document.addEventListener("visibilitychange", sync);
    if ("IntersectionObserver" in root) {
      var thresholds = [];
      for (var i = 0; i <= 40; i++) thresholds.push(i / 40);
      new root.IntersectionObserver(function (entries) {
        near = entries.length > 0 && entries[entries.length - 1].isIntersecting;
        sync();
      }, { threshold: thresholds, rootMargin: "-" + Math.round(pinned()) + "px 0px 0px 0px" }).observe(fig);
    }
    // The observer reports in steps of a fortieth of the figure. Between two of them, while the figure is waiting
    // for its first play and is on screen, every scroll is checked, so the play starts the moment the stage is whole.
    root.addEventListener("scroll", function () { if (near && !autoDone && !timer) sync(); }, { passive: true });
  }

  root.ShrincsSteps = { parse: parse, stateOf: stateOf };
  if (typeof document === "undefined") return;
  function boot() { all(document, "[data-steps]").forEach(init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : globalThis);
