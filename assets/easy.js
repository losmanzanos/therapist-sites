/* Services menu and the before-and-after viewer. */
(function () {
  var drop = document.querySelector(".snav-drop"), more = drop && drop.querySelector(".snav-more"), t;
  if (more) {
    var set = function (v) { clearTimeout(t); drop.classList.toggle("is-open", v); more.setAttribute("aria-expanded", v ? "true" : "false"); };
    drop.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") set(true); });
    drop.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") t = setTimeout(function () { set(false); }, 260); });
    /* a mouse has already opened it by hovering, so a mouse click never closes it again */
    more.addEventListener("click", function (e) { set(e.pointerType === "mouse" ? true : !drop.classList.contains("is-open")); });
    drop.addEventListener("focusout", function (e) { if (e.relatedTarget && !drop.contains(e.relatedTarget)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drop.classList.contains("is-open")) { set(false); if (drop.contains(document.activeElement)) more.focus(); } });
    document.addEventListener("pointerdown", function (e) { if (!drop.contains(e.target)) set(false); });
  }

  [].forEach.call(document.querySelectorAll("[data-sbs]"), function (box) {
    var wins = [].slice.call(box.querySelectorAll(".sbs-win")), play = box.querySelector(".sbs-play");
    var pos = 0, lead = null, raf = 0, last = 0;
    function room(w) { return w.scrollHeight - w.clientHeight; }
    function put(w) { if (w.clientHeight) w.scrollTop = pos * room(w); }
    /* the two pages are different lengths, so they line up by how far through each one you are */
    wins.forEach(function (w) {
      ["pointerdown", "wheel", "touchstart", "focus", "pointerenter"].forEach(function (n) {
        w.addEventListener(n, function () { lead = w; if (n !== "pointerenter" && n !== "focus") stop(); }, { passive: true });
      });
      w.addEventListener("keydown", stop);
      w.addEventListener("scroll", function () {
        if (raf || (lead && lead !== w) || !w.clientHeight) return;
        pos = room(w) > 0 ? w.scrollTop / room(w) : 0;
        wins.forEach(function (o) { if (o !== w) put(o); });
      }, { passive: true });
    });
    function label(on) { play.textContent = on ? "Stop" : pos > .985 ? "Watch it again" : "Scroll it for me"; }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; label(false); } }
    function step(now) {
      var dt = Math.min(60, now - last); last = now;
      pos = Math.min(1, pos + dt / 22000);
      wins.forEach(put);
      if (pos >= 1) { raf = 0; label(false); return; }
      raf = requestAnimationFrame(step);
    }
    play.addEventListener("click", function () {
      if (raf) { stop(); return; }
      if (pos > .985) pos = 0;
      last = performance.now(); raf = requestAnimationFrame(step); label(true);
    });
    [].forEach.call(box.querySelectorAll("[data-show]"), function (b) {
      b.addEventListener("click", function () {
        box.classList.toggle("show-before", b.dataset.show === "before");
        [].forEach.call(box.querySelectorAll("[data-show]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        lead = null; wins.forEach(put);
      });
    });
  });
})();

/* footer year keeps itself current */
(function () {
  var y = new Date().getFullYear();
  if (y < 2027) return;
  [].forEach.call(document.querySelectorAll("[data-yr]"), function (el) { el.textContent = y; });
})();
