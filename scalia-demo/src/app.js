(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var conn = navigator.connection || {};
  var saveData = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- language links: remember manual choice, keep #hash, file:// support */
  var isFile = location.protocol === "file:";
  $$("a[data-lang]").forEach(function (a) {
    if (isFile) a.setAttribute("href", a.getAttribute("href") + "index.html");
    a.addEventListener("click", function () {
      try { localStorage.setItem("scalia-lang", a.dataset.lang); } catch (e) {}
      if (location.hash && a.href.indexOf("#") < 0) a.href = a.href + location.hash;
    });
  });
  d.addEventListener("click", function (e) {
    var det = $("details.lang");
    if (det && det.open && !det.contains(e.target)) det.open = false;
  });
  d.addEventListener("keydown", function (e) {
    var det = $("details.lang");
    if (e.key === "Escape" && det && det.open) { det.open = false; $("summary", det).focus(); }
  });

  /* ---------- open-now status (Europe/Rome) */
  var st = $("[data-open-status]");
  function romeNow() {
    var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday);
    return { dow: dow, min: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
  }
  function renderStatus() {
    if (!st) return;
    var tpl = JSON.parse(st.dataset.tpl), n = romeNow(), OPEN = 16 * 60, msg, open = false;
    var fill = function (s) { return s.replace("{open}", st.dataset.open).replace("{close}", st.dataset.close); };
    if (n.dow === 2) msg = tpl.closedToday;
    else if (n.min >= OPEN) { msg = tpl.now; open = true; }
    else msg = tpl.later;
    $("span", st).textContent = fill(msg);
    st.classList.toggle("is-open", open);
    $$(".hours tr").forEach(function (tr) {
      var today = +tr.dataset.dow === n.dow;
      tr.classList.toggle("is-today", today);
    });
  }
  renderStatus(); setInterval(renderStatus, 60000);

  /* ---------- header active section */
  var navLinks = $$(".nav a");
  if ("IntersectionObserver" in window && navLinks.length) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["story", "menu", "gallery", "visit"].forEach(function (id) { var el = d.getElementById(id); if (el) secObs.observe(el); });
  }

  /* ---------- video (hero on desktop, band on phones) */
  function attachVideo(wrap, autoplayToggle) {
    var v = $("video", wrap); if (!v || v.dataset.ready) return v;
    JSON.parse(v.dataset.srcs).forEach(function (s) {
      if (s[1] && v.canPlayType(s[1]) === "") return;
      var src = d.createElement("source"); src.src = s[0]; if (s[1]) src.type = s[1]; v.appendChild(src);
    });
    v.dataset.ready = "1";
    v.addEventListener("playing", function () { v.classList.add("is-playing"); });
    v.load();
    return v;
  }
  var motionOK = !reduceMotion.matches && !saveData;
  var heroWrap = $('[data-video="hero"]'), toggle = $(".vid-toggle");
  if (heroWrap && motionOK && window.matchMedia("(min-width: " + heroWrap.dataset.minWidth + "px)").matches) {
    var hv = attachVideo(heroWrap);
    var p = hv.play(); if (p && p.catch) p.catch(function () {});
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", function () {
        var paused = hv.paused;
        if (paused) hv.play(); else hv.pause();
        toggle.setAttribute("aria-label", paused ? toggle.dataset.pause : toggle.dataset.play);
        $("use", toggle).setAttribute("href", paused ? "#i-pause" : "#i-play");
      });
    }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) hv.pause(); else if (toggle.getAttribute("aria-label") === toggle.dataset.pause) { var pp = hv.play(); if (pp && pp.catch) pp.catch(function () {}); } });
    }).observe(heroWrap);
  }
  var band = $('[data-video="band"]');
  if (band && motionOK && "IntersectionObserver" in window && window.matchMedia("(max-width: " + band.dataset.maxWidth + "px)").matches) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { var bv = attachVideo(band); var pp = bv.play(); if (pp && pp.catch) pp.catch(function () {}); }
        else if (band.querySelector("video").dataset.ready) band.querySelector("video").pause();
      });
    }, { rootMargin: "120px 0px" }).observe(band);
  }

  /* ---------- reveal on scroll */
  var reveals = $$(".reveal");
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { ro.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add("in"); });

  /* ---------- menu: tabs, scrollspy, search, filters */
  var menu = $("#menu");
  if (menu) {
    var tabs = $$('[role="tab"]', menu), panels = { food: $("#panel-food"), bar: $("#panel-bar") };
    var navs = { food: $(".catnav-food", menu), bar: $(".catnav-bar", menu) };
    var current = "food";
    function selectTab(name, focus) {
      current = name;
      tabs.forEach(function (t) {
        var on = t.id === "tab-" + name;
        t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus();
      });
      panels.food.hidden = name !== "food"; panels.bar.hidden = name !== "bar";
      navs.food.hidden = name !== "food"; navs.bar.hidden = name !== "bar";
      if (typeof cats !== "undefined") { activeId = null; spy(); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        selectTab(t.id.replace("tab-", ""));
        var top = menu.getBoundingClientRect().top + scrollY - 40;
        if (scrollY > top) scrollTo({ top: top, behavior: reduceMotion.matches ? "auto" : "smooth" });
      });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); selectTab(tabs[(i + 1) % 2].id.replace("tab-", ""), true); }
      });
    });
    $$(".catlink", menu).forEach(function (a) {
      a.addEventListener("click", function () {
        var target = d.getElementById(a.dataset.target);
        if (target && target.closest(".panel").hidden) selectTab(target.closest(".panel").id.replace("panel-", ""));
      });
    });
    // deep link to a category of the bar
    if (location.hash.indexOf("#m-") === 0) { var t0 = $(location.hash); if (t0) { selectTab(t0.closest(".panel").id.replace("panel-", "")); } }

    // position-based scrollspy: the last visible category whose top passed 38 % of the viewport
    var cats = $$(".cat", menu), activeId = null, ticking = false;
    function spy() {
      ticking = false;
      var line = innerHeight * 0.38, id = null, first = null;
      cats.forEach(function (c) {
        if (c.offsetParent === null) return;
        if (!first) first = c.id;
        if (c.getBoundingClientRect().top < line) id = c.id;
      });
      id = id || first;
      if (id === activeId) return;
      activeId = id;
      $$(".catlink", menu).forEach(function (a) {
        var on = a.dataset.target === id;
        a.classList.toggle("is-active", on);
        if (on && a.offsetParent) {
          var nav = a.parentElement.parentElement;
          nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.clientWidth / 2, behavior: reduceMotion.matches ? "auto" : "smooth" });
        }
      });
    }
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();

    var q = $("#menu-q", menu), clear = $(".search-clear", menu), status = $(".menu-status", menu), empty = $(".menu-empty", menu);
    var filters = $$(".filter", menu), items = $$(".item", menu);
    var norm = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); };
    function apply() {
      var term = norm(q.value), active = filters.filter(function (f) { return f.getAttribute("aria-pressed") === "true"; }).map(function (f) { return f.dataset.filter; });
      var filtering = term.length > 0 || active.length > 0, n = 0;
      menu.classList.toggle("is-filtering", filtering);
      clear.hidden = !term;
      items.forEach(function (it) {
        var tags = it.dataset.tags.split(" ");
        var ok = (!term || it.dataset.search.indexOf(term) > -1) && active.every(function (a) { return tags.indexOf(a) > -1; });
        it.hidden = filtering && !ok; if (ok) n++;
      });
      $$(".cat", menu).forEach(function (c) { c.hidden = filtering && !$$(".item:not([hidden])", c).length; });
      if (!filtering) { selectTab(current); }
      empty.hidden = !(filtering && n === 0);
      status.textContent = filtering ? (menu.dataset.resultsTpl || "{n}").replace("{n}", n) : "";
      activeId = null; spy(); // hidden/revealed categories change the layout: recompute the highlight
    }
    var tmr; q.addEventListener("input", function () { clearTimeout(tmr); tmr = setTimeout(apply, 90); });
    clear.addEventListener("click", function () { q.value = ""; apply(); q.focus(); });
    filters.forEach(function (f) { f.addEventListener("click", function () { f.setAttribute("aria-pressed", f.getAttribute("aria-pressed") !== "true"); apply(); }); });
  }

  /* ---------- action bar: hide inside the menu toolbar area when keyboard is open */
  var bar = $(".actionbar");
  if (bar) {
    d.addEventListener("focusin", function (e) { if (e.target.matches("input")) bar.classList.add("is-hidden"); });
    d.addEventListener("focusout", function (e) { if (e.target.matches("input")) bar.classList.remove("is-hidden"); });
    // while the hero's own call-to-action buttons are on screen the bar would only duplicate them
    var heroCta = $(".hero-actions");
    if (heroCta && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          bar.classList.toggle("is-hero", e.isIntersecting);
          if (e.isIntersecting) bar.setAttribute("inert", ""); else bar.removeAttribute("inert");
        });
      }).observe(heroCta);
    }
  }
  var header = $(".site-header"), scTick = false;
  if (header) addEventListener("scroll", function () {
    if (scTick) return; scTick = true;
    requestAnimationFrame(function () { header.classList.toggle("is-scrolled", scrollY > 8); scTick = false; });
  }, { passive: true });

  /* ---------- gallery lightbox */
  var lb = $(".lightbox"), gItems = $$(".g-item"), idx = 0;
  if (lb && gItems.length && typeof lb.showModal === "function") {
    var img = $("img", lb), srcs = $$("source", lb), cap = $("figcaption", lb), opener = null;
    function show(i) {
      idx = (i + gItems.length) % gItems.length;
      var b = gItems[idx], base = b.dataset.full;
      if (!base) return;
      srcs[0].srcset = base + ".avif"; srcs[1].srcset = base + ".webp";
      img.src = base + ".jpg"; img.alt = b.dataset.alt; img.width = b.dataset.w; img.height = b.dataset.h;
      cap.textContent = b.dataset.caption;
    }
    gItems.forEach(function (b, i) {
      b.addEventListener("click", function () { opener = b; show(i); lb.showModal(); });
    });
    $(".lb-close", lb).addEventListener("click", function () { lb.close(); });
    $(".lb-prev", lb).addEventListener("click", function () { show(idx - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") lb.close(); });
    lb.addEventListener("close", function () { if (opener) opener.focus(); });
    var sx = null;
    lb.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    lb.addEventListener("pointerup", function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(idx + (e.clientX < sx ? 1 : -1)); sx = null; });
  }
})();
