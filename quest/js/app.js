/* PathQuest app — Duolingo-style path, lessons, hearts/XP/streak, sounds,
   custom SVG art + particle FX. No emojis in the UI. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var UNITS = window.PQData.units;
  var STORE_KEY = "pathquest.v1";
  var REFILL_MS = 30000; /* demo-friendly heart refill: 30s */

  /* ================= SVG icon system ================= */
  var FILL = {
    heart: '<path fill="currentColor" stroke="none" d="M12 21s-7.6-4.9-10.1-9.4C.3 8.5 2.4 4.9 6.1 4.9c2 0 3.5 1.1 5.9 3.2 2.4-2.1 3.9-3.2 5.9-3.2 3.7 0 5.8 3.6 4.2 6.7C19.6 16.1 12 21 12 21z"/>',
    flame: '<path fill="currentColor" stroke="none" d="M12.6 1.8c.9 3.9-2.9 5.9-2.9 9.4a2.9 2.9 0 0 0 5.8 0c0-1.5-.5-2.6-1.1-3.6 2.6 1.8 4.2 4.4 4.2 7.2a6.6 6.6 0 1 1-13.2 0c0-5.2 4.3-8.3 7.2-13z"/>',
    gem: '<path fill="currentColor" stroke="none" d="M7 3h10l4.2 5.8L12 21 2.8 8.8z"/><path d="M2.8 8.8h18.4M12 21L8.6 8.8l2-5.8h2.8l2 5.8z" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.3"/>',
    bolt: '<path fill="currentColor" stroke="none" d="M13.2 1.6 4 13.9h5.9l-1.1 8.5 9.2-12.3h-5.9z"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.1 1.2-6.5L2.5 9.3l6.6-.9z"/>',
    play: '<path fill="currentColor" stroke="none" d="M7 4.2v15.6c0 .9 1 1.5 1.8 1L21 13a1.2 1.2 0 0 0 0-2L8.8 3.2A1.2 1.2 0 0 0 7 4.2z"/>',
    sparkle: '<path fill="currentColor" stroke="none" d="M10.5 2.6c.7 4.6 2 6.2 4.1 7.4-2.1 1.2-3.4 2.8-4.1 7.6-.7-4.8-2-6.4-4.1-7.6 2.1-1.2 3.4-2.8 4.1-7.4z"/><path fill="currentColor" stroke="none" d="M18.6 12.8c.4 2.4 1 3.2 2.1 3.9-1.1.6-1.7 1.5-2.1 3.9-.4-2.4-1-3.3-2.1-3.9 1.1-.7 1.7-1.5 2.1-3.9z"/><path fill="currentColor" stroke="none" d="M5.2 15.4c.3 1.8.8 2.5 1.6 3-.8.5-1.3 1.2-1.6 3-.3-1.8-.8-2.5-1.6-3 .8-.5 1.3-1.2 1.6-3z"/>'
  };
  var STROKE = {
    speaker: '<path d="M11 5 6.2 9H3v6h3.2L11 19z"/><path d="M15.2 8.8a4.6 4.6 0 0 1 0 6.4M18 6a8.6 8.6 0 0 1 0 12"/>',
    speakerOff: '<path d="M11 5 6.2 9H3v6h3.2L11 19z"/><path d="M16 9.5l5 5m0-5-5 5"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2.2"/><path d="M8 11V7.2a4 4 0 0 1 8 0V11"/><circle cx="12" cy="15.6" r="1.5" fill="currentColor" stroke="none"/>',
    check: '<path d="M4.5 12.8l4.8 4.8L19.5 6.8"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    trophy: '<path d="M7 3.5h10V9a5 5 0 0 1-10 0z"/><path d="M7 5H4.2a2.8 2.8 0 0 0 2.9 4.6M17 5h2.8a2.8 2.8 0 0 1-2.9 4.6"/><path d="M12 14v3.2M8.8 20.5h6.4M10 20.5v-2.8h4v2.8"/>',
    target: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    chat: '<path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 16.5H9.5L4 20.8V6A1.5 1.5 0 0 1 5.5 4.5z"/><circle cx="8.2" cy="10.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="10.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.8" cy="10.2" r="1.3" fill="currentColor" stroke="none"/>',
    wave: '<path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 16.5H9.5L4 20.8V6A1.5 1.5 0 0 1 5.5 4.5z"/><circle cx="8.2" cy="10.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="10.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.8" cy="10.2" r="1.3" fill="currentColor" stroke="none"/>',
    pray: '<path fill="currentColor" stroke="none" d="M12 20.6s-6.9-4.5-9.2-8.5C1.3 9.4 3.2 6.1 6.6 6.1c1.9 0 3.2 1 5.4 2.9 2.2-1.9 3.5-2.9 5.4-2.9 3.4 0 5.3 3.3 3.8 6C18.9 16.1 12 20.6 12 20.6z"/><path d="M12 2.5v2M4.8 4.5l1.4 1.4M19.2 4.5 17.8 5.9"/>',
    ear: '<path d="M7.2 13.2a4.9 4.9 0 1 1 8.5 3.2c-1.5 1.7-3 2.7-5 2.7a3.4 3.4 0 0 1-3.5-3.4z"/><path d="M9.6 13.6a2.6 2.6 0 1 1 4.5 1.8c-.8.9-1.7 1.5-2.9 1.5"/>',
    coffee: '<path d="M4 9.5h12V15a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.8h1.8a2.9 2.9 0 0 1 0 5.8H16"/><path d="M8.2 3c0 1.8-1.4 2.2-1.4 4M12.2 3c0 1.8-1.4 2.2-1.4 4M3.5 21h13"/>',
    bread: '<path d="M4.2 10.2A4.1 4.1 0 0 1 6.1 2.6C7.6 2.2 9.3 2 12 2s4.4.2 5.9.6a4.1 4.1 0 0 1 1.9 7.6c-.6.4-.9.9-.9 1.6v6.7a1.5 1.5 0 0 1-1.5 1.5H6.6a1.5 1.5 0 0 1-1.5-1.5v-6.7c0-.7-.3-1.2-.9-1.6z"/><path d="M9 6.2 7.6 8.4M13 6.2l-1.4 2.2M17 6.2l-1.4 2.2"/>',
    receipt: '<path d="M6 2.5h12V21l-2-1.4-2 1.4-2-1.4L10 21l-2-1.4L6 21z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    pin: '<path d="M12 21.5s6.8-6 6.8-10.8a6.8 6.8 0 1 0-13.6 0C5.2 15.5 12 21.5 12 21.5z"/><circle cx="12" cy="10.4" r="2.7"/>',
    coins: '<rect x="2.5" y="6" width="19" height="12.5" rx="2.2"/><circle cx="12" cy="12.2" r="3.1"/><path d="M6 9.4h.01M18 15h.01" stroke-width="2.8"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M15.8 8.2 14 14l-5.8 1.8L10 10z"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    heartCrack: '<path fill="currentColor" stroke="none" d="M12 21s-7.6-4.9-10.1-9.4C.3 8.5 2.4 4.9 6.1 4.9c2 0 3.5 1.1 5.9 3.2 2.4-2.1 3.9-3.2 5.9-3.2 3.7 0 5.8 3.6 4.2 6.7C19.6 16.1 12 21 12 21z"/><path d="M12 4.5 10.4 10l3 2.4L11.6 19" fill="none" stroke="#fff" stroke-width="1.8"/>',
    medal: '<circle cx="12" cy="14.5" r="5.2"/><path d="M9 10 6 2.8h4L12 8l2-5.2h4L15 10"/>',
    book: '<path d="M6 3h12v18l-6-4.2L6 21z"/>'
  };
  function iconSVG(name, size) {
    // hasOwnProperty guards: FILL["__proto__"]/["constructor"] would
    // otherwise stringify inherited objects/functions into the SVG.
    var inner = (Object.prototype.hasOwnProperty.call(FILL, name) && FILL[name]) || (Object.prototype.hasOwnProperty.call(STROKE, name) && STROKE[name]) || FILL.star;
    var sz = size || 24;
    return '<svg class="ic" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }
  function fillStaticIcons(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll("[data-icon]"), function (el) {
      var name = el.getAttribute("data-icon");
      if (name === "trophy") el.innerHTML = iconSVG("trophy", 120);
      else if (name === "heartCrack") el.innerHTML = iconSVG("heartCrack", 88);
      else el.innerHTML = iconSVG(name, 22);
      el.removeAttribute("data-icon");
    });
  }

  /* ================= Store ================= */
  function todayStr() {
    /* Local calendar day (not UTC): a streak must roll over at the
       learner's midnight, not UTC midnight. */
    var d = new Date();
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function defaultStore() {
    return {
      xp: 0, gems: 0, hearts: 5, lastRefill: Date.now(),
      streak: 0, lastDay: null, completed: {}, muted: false, questsClaimed: {},
      stats: { date: todayStr(), xpToday: 0, lessonsToday: 0, perfectToday: false }
    };
  }
  var store = defaultStore();
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved) {
      Object.keys(store).forEach(function (k) { if (k in saved) store[k] = saved[k]; });
      /* Coerce persisted numbers: a hand-edited/corrupt save must not
         wedge the UI with NaN/object values (game is local-only, so
         this is robustness, not anti-cheat — see SECURITY-AUDIT.md). */
      ["xp", "gems", "hearts", "streak"].forEach(function (k) {
        var v = store[k];
        store[k] = (typeof v === "number" && isFinite(v) && v >= 0) ? Math.floor(v) : 0;
      });
      if (store.stats && typeof store.stats === "object") {
        ["xpToday"].forEach(function (k) {
          var v = store.stats[k];
          store.stats[k] = (typeof v === "number" && isFinite(v) && v >= 0) ? Math.floor(v) : 0;
        });
        store.stats.perfectToday = !!store.stats.perfectToday;
      }
      if (!store.stats || store.stats.date !== todayStr()) {
        store.stats = { date: todayStr(), xpToday: 0, lessonsToday: 0, perfectToday: false };
      }
    }
  } catch (e) { /* private mode */ }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }

  function catchUpHearts() {
    var now = Date.now();
    if (store.hearts >= 5) { store.lastRefill = now; return; }
    var changed = false;
    while (store.hearts < 5 && now - store.lastRefill >= REFILL_MS) {
      store.hearts++; store.lastRefill += REFILL_MS; changed = true;
    }
    if (store.hearts >= 5) store.lastRefill = now;
    if (changed) save();
  }
  function heartsTimerText() {
    if (store.hearts >= 5) return "";
    var ms = Math.max(0, REFILL_MS - (Date.now() - store.lastRefill));
    var s = Math.ceil(ms / 1000);
    return "in " + Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  /* ================= Helpers ================= */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var ACC = { "á": "a", "é": "e", "í": "i", "ó": "o", "ú": "u", "ý": "y", "ñ": "n", "ü": "u" };
  function fold(s) {
    s = String(s || "").toLowerCase();
    var out = "", i, ch;
    for (i = 0; i < s.length; i++) {
      ch = s[i];
      if ("¿¡?!.,;:()\"'".indexOf(ch) > -1) continue;
      out += ACC[ch] || ch;
    }
    return out.split(" ").filter(function (w) { return w.length > 0; }).join(" ");
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function countUp(elm, target, suffix) {
    var start = null, dur = 900;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      elm.textContent = Math.round(target * eased) + (suffix || "");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* ================= Particle FX (canvas) ================= */
  var fxCanvas = $("fxCanvas"), fxCtx = fxCanvas.getContext("2d");
  var particles = [], fxRaf = null;
  var FX_COLORS = ["#58cc02", "#ffc800", "#1da1e8", "#ff6b9d", "#9d6bff", "#ff9f1c"];
  function fxResize() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  fxResize();
  window.addEventListener("resize", function () { fxResize(); drawTrailsDebounced(); });
  function fxLoop() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.rot += p.vr; p.life -= p.decay;
      fxCtx.save();
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      fxCtx.fillStyle = p.color;
      if (p.shape === "star") {
        fxCtx.beginPath();
        for (var i = 0; i < 10; i++) {
          var r = i % 2 === 0 ? p.size : p.size * 0.45;
          var a = (Math.PI / 5) * i - Math.PI / 2;
          var x = Math.cos(a) * r, y = Math.sin(a) * r;
          if (i === 0) fxCtx.moveTo(x, y); else fxCtx.lineTo(x, y);
        }
        fxCtx.closePath(); fxCtx.fill();
      } else if (p.shape === "circle") {
        fxCtx.beginPath(); fxCtx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); fxCtx.fill();
      } else {
        fxCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      }
      fxCtx.restore();
    });
    if (particles.length) fxRaf = requestAnimationFrame(fxLoop);
    else { fxRaf = null; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); }
  }
  function fxKick() { if (!fxRaf) fxRaf = requestAnimationFrame(fxLoop); }
  function burst(x, y, n) {
    for (var i = 0; i < (n || 22); i++) {
      var a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 5.5;
      particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5,
        grav: 0.14, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.3,
        size: 5 + Math.random() * 8, life: 1, decay: 0.011 + Math.random() * 0.01,
        color: FX_COLORS[i % FX_COLORS.length],
        shape: ["star", "rect", "circle"][i % 3]
      });
    }
    fxKick();
  }
  function rainConfetti() {
    for (var i = 0; i < 130; i++) {
      particles.push({
        x: Math.random() * fxCanvas.width, y: -30 - Math.random() * fxCanvas.height * 0.5,
        vx: (Math.random() - 0.5) * 2.4, vy: 2 + Math.random() * 3.2,
        grav: 0.02, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.22,
        size: 6 + Math.random() * 8, life: 1, decay: 0.0035 + Math.random() * 0.003,
        color: FX_COLORS[i % FX_COLORS.length],
        shape: ["star", "rect", "circle"][i % 3]
      });
    }
    fxKick();
  }

  /* ================= Sounds (WebAudio) ================= */
  var AC = null, gestured = false;
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, function () {
      gestured = true;
      if (AC && AC.state === "suspended") AC.resume();
    }, { passive: true });
  });
  function audioCtx() {
    if (!AC && !gestured) return null;
    if (!AC) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      AC = new Ctx();
    }
    if (AC.state === "suspended") AC.resume();
    return AC;
  }
  function tone(freq, delay, dur, type, vol) {
    if (store.muted) return;
    try {
      var ac = audioCtx(); if (!ac) return;
      var t0 = ac.currentTime + (delay || 0);
      var osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(vol || 0.11, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g); g.connect(ac.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    } catch (e) { /* audio unavailable */ }
  }
  function sfxClick() { tone(520, 0, 0.06, "triangle", 0.05); }
  function sfxGood() { tone(659, 0, 0.12, "triangle"); tone(880, 0.09, 0.2, "triangle"); tone(1318, 0.18, 0.22, "triangle", 0.08); }
  function sfxBad() { tone(185, 0, 0.22, "sawtooth", 0.05); tone(147, 0.08, 0.26, "sawtooth", 0.05); }
  function sfxComplete() { [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, i * 0.1, 0.26, "triangle"); }); }
  function sfxPop() { tone(880, 0, 0.07, "sine", 0.09); }

  /* ================= Speech (Spanish listening) ================= */
  function speakSpanish(text, onDone) {
    if (!("speechSynthesis" in window)) { if (onDone) onDone(false); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "es-ES"; u.rate = 0.85; u.pitch = 1.05;
      /* Prefer a Spain (es-ES) voice when the device offers one;
         any Spanish voice beats the default English voice. */
      try {
        var voices = window.speechSynthesis.getVoices() || [];
        var pick = null;
        for (var vi = 0; vi < voices.length; vi++) {
          var lg = String(voices[vi].lang || "").toLowerCase();
          if (lg === "es-es" || lg.indexOf("es_es") > -1) { pick = voices[vi]; break; }
          if (!pick && lg.indexOf("es") === 0) pick = voices[vi];
        }
        if (pick) u.voice = pick;
      } catch (e2) { /* fall back to lang-based selection */ }
      var done = false;
      function fin(ok) { if (!done) { done = true; if (onDone) onDone(ok); } }
      u.onend = function () { fin(true); };
      u.onerror = function () { fin(false); };
      window.speechSynthesis.speak(u);
      setTimeout(function () { fin(false); }, Math.max(2500, text.length * 140));
    } catch (e) { if (onDone) onDone(false); }
  }
  function stopSpeaking() {
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  /* ================= Pip the fox (custom SVG character) ================= */
  var pipUID = 0;
  function pipSVG(mood) {
    pipUID++;
    var g = "pipGrad" + pipUID;
    var eyes, mouth, brows = "";
    if (mood === "happy") {
      eyes = '<path d="M66 84 q7 -8 14 0" fill="none" stroke="#243b53" stroke-width="4.5" stroke-linecap="round"/>' +
             '<path d="M120 84 q7 -8 14 0" fill="none" stroke="#243b53" stroke-width="4.5" stroke-linecap="round"/>';
      mouth = '<path d="M88 112 q12 13 24 0 q-12 6 -24 0" fill="#8a4b2a"/>';
    } else if (mood === "sad") {
      eyes = '<g class="pip-eye"><ellipse cx="73" cy="86" rx="5.5" ry="8" fill="#243b53"/><circle cx="71" cy="82" r="1.8" fill="#fff"/></g>' +
             '<g class="pip-eye"><ellipse cx="127" cy="86" rx="5.5" ry="8" fill="#243b53"/><circle cx="125" cy="82" r="1.8" fill="#fff"/></g>';
      brows = '<path d="M62 70 l18 6 M138 70 l-18 6" stroke="#243b53" stroke-width="4.5" stroke-linecap="round"/>';
      mouth = '<path d="M90 118 q10 -7 20 0" fill="none" stroke="#243b53" stroke-width="4.5" stroke-linecap="round"/>';
    } else {
      eyes = '<g class="pip-eye"><ellipse cx="73" cy="86" rx="5.5" ry="8" fill="#243b53"/><circle cx="71" cy="82" r="1.8" fill="#fff"/></g>' +
             '<g class="pip-eye"><ellipse cx="127" cy="86" rx="5.5" ry="8" fill="#243b53"/><circle cx="125" cy="82" r="1.8" fill="#fff"/></g>';
      mouth = '<path d="M90 112 q10 9 20 0" fill="none" stroke="#243b53" stroke-width="4.5" stroke-linecap="round"/>';
    }
    return '<svg viewBox="0 0 200 186" aria-hidden="true">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0.7" y2="1">' +
      '<stop offset="0" stop-color="#ffb03a"/><stop offset="1" stop-color="#f2700c"/></linearGradient></defs>' +
      '<g class="pip-tail">' +
      '<path d="M138 158 C176 150 198 116 184 84 C172 57 142 62 142 92 C142 114 130 134 114 146 C124 158 130 160 138 158z" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M184 84 C172 57 142 62 142 92 C142 100 140 108 137 115 C152 116 168 104 173 88z" fill="#fff3e2"/>' +
      "</g>" +
      '<ellipse cx="102" cy="144" rx="54" ry="40" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3.5"/>' +
      '<ellipse cx="102" cy="152" rx="29" ry="25" fill="#fff3e2"/>' +
      '<ellipse cx="62" cy="174" rx="17" ry="8.5" fill="#243b53"/>' +
      '<ellipse cx="142" cy="174" rx="17" ry="8.5" fill="#243b53"/>' +
      '<ellipse cx="86" cy="150" rx="9" ry="14" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3" transform="rotate(14 86 150)"/>' +
      '<ellipse cx="118" cy="150" rx="9" ry="14" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3" transform="rotate(-14 118 150)"/>' +
      '<path d="M52 66 L38 12 L88 36 Z" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<g class="pip-ear-r"><path d="M148 66 L162 12 L112 36 Z" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M144 56 L152 28 L128 42 Z" fill="#ffd9b0"/></g>' +
      '<path d="M60 58 L50 26 L76 42 Z" fill="#ffd9b0"/>' +
      '<ellipse cx="100" cy="82" rx="58" ry="50" fill="url(#' + g + ')" stroke="#243b53" stroke-width="3.5"/>' +
      '<ellipse cx="100" cy="104" rx="31" ry="23" fill="#fff3e2"/>' +
      brows + eyes +
      '<path d="M92 96 h16 l-8 9 z" fill="#243b53"/>' +
      mouth +
      '<circle cx="58" cy="102" r="7" fill="#ffb59e" opacity=".85"/><circle cx="142" cy="102" r="7" fill="#ffb59e" opacity=".85"/>' +
      '<path d="M52 122 Q100 142 148 122 L152 138 Q100 160 48 138 Z" fill="#14b8a6" stroke="#243b53" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M140 132 l14 20 -10 5 -10 -16z" fill="#0d9488" stroke="#243b53" stroke-width="3" stroke-linejoin="round"/>' +
      "</svg>";
  }
  function setPip(mood, bubbleText, animClass) {
    var w = $("pipWrap");
    w.innerHTML = pipSVG(mood);
    w.className = "pip-wrap" + (animClass ? " " + animClass : "");
    if (bubbleText != null) $("mascotText").textContent = bubbleText;
  }

  /* ================= Top stats / sidebar ================= */
  function renderTop() {
    catchUpHearts();
    $("statStreak").textContent = String(store.streak);
    $("statStreakWrap").classList.toggle("inactive", store.lastDay !== todayStr());
    $("statGems").textContent = String(store.gems);
    $("statXP").textContent = String(store.xp);
    $("statHearts").textContent = String(store.hearts);
    $("statHeartsTimer").textContent = heartsTimerText();
    var sb = $("soundBtn");
    sb.innerHTML = iconSVG(store.muted ? "speakerOff" : "speaker", 22);
    sb.setAttribute("aria-pressed", store.muted ? "false" : "true");
    sb.setAttribute("aria-label", store.muted ? "Sound off" : "Sound on");
    if (L) $("lessonHearts").textContent = String(store.hearts);
  }
  function bumpStat(wrapId) {
    var w = $(wrapId);
    if (!w) return;
    w.classList.remove("bump"); void w.offsetWidth; w.classList.add("bump");
  }

  function renderSidebar() {
    var level = Math.floor(store.xp / 120) + 1;
    $("profileLevel").textContent = "Level " + level + " · Spanish";
    $("profileStreak").textContent = String(store.streak);
    var ava = $("profileAva");
    if (!ava.innerHTML) ava.innerHTML = pipSVG("happy");
    var intoLevel = store.xp % 120;
    $("levelFill").style.width = Math.round((intoLevel / 120) * 100) + "%";
    $("levelNote").textContent = (120 - intoLevel) + " XP to Level " + (level + 1);

    /* Gems are real currency here: daily quests pay out once per day
       (30 XP quest +5, lesson quest +10, perfect quest +15), and
       25 gems refill a heart from the out-of-hearts dialog. */
    var GEM_REWARDS = [5, 10, 15];
    var quests = [
      { icon: "bolt", cls: "qi-bolt", label: "Earn 30 XP today (+5 gems)", cur: Math.min(store.stats.xpToday, 30), max: 30 },
      { icon: "target", cls: "qi-target", label: "Complete 1 lesson (+10 gems)", cur: Math.min(store.stats.lessonsToday, 1), max: 1 },
      { icon: "trophy", cls: "qi-trophy", label: "Get a perfect lesson (+15 gems)", cur: store.stats.perfectToday ? 1 : 0, max: 1 }
    ];
    var ql = $("questsList");
    ql.innerHTML = "";
    quests.forEach(function (q, qi) {
      var done = q.cur >= q.max;
      if (done) {
        var qkey = todayStr() + ":" + qi;
        if (!store.questsClaimed[qkey]) {
          store.questsClaimed[qkey] = true;
          store.gems += GEM_REWARDS[qi];
          save();
          toast("Daily quest complete: \"" + q.label.replace(/ \+\d+ gems\)$/, "") + "\" — +" + GEM_REWARDS[qi] + " gems!");
          bumpStat("statGems");
          $("statGems").textContent = String(store.gems);
        }
      }
      var row = el("div", "quest" + (done ? " done" : ""));
      var head = el("div", "quest-head");
      var left = el("span");
      var ic = el("span", "q-ico " + q.cls);
      ic.innerHTML = iconSVG(q.icon, 16);
      left.appendChild(ic);
      left.appendChild(document.createTextNode(q.label));
      head.appendChild(left);
      head.appendChild(el("span", "qv", done ? "Done ✓" : q.cur + "/" + q.max));
      var bar = el("div", "qbar");
      var fill = el("i");
      fill.style.width = Math.round((q.cur / q.max) * 100) + "%";
      bar.appendChild(fill);
      row.appendChild(head); row.appendChild(bar);
      ql.appendChild(row);
    });

    var board = [
      { name: "Sofia", xp: 2840 }, { name: "Kenji", xp: 2310 },
      { name: "Amara", xp: 1980 }, { name: "Leo", xp: 1540 },
      { name: "You", xp: store.xp, you: true }
    ].sort(function (a, b) { return b.xp - a.xp; }).slice(0, 5);
    var bl = $("boardList");
    bl.innerHTML = "";
    board.forEach(function (r, i) {
      var row = el("div", "board-row" + (r.you ? " you" : ""));
      row.appendChild(el("span", "rank" + (i < 3 ? " r" + (i + 1) : ""), String(i + 1)));
      row.appendChild(el("span", "bname", r.name + (r.you ? " (you)" : "")));
      row.appendChild(el("span", "bxp", String(r.xp) + " XP"));
      bl.appendChild(row);
    });
  }

  /* ================= Path ================= */
  var OFFSETS = [0, 46, 68, 46, 0, -46, -68, -46];
  function flatLessons() {
    var out = [];
    UNITS.forEach(function (u, ui) {
      u.lessons.forEach(function (l, li) { out.push({ unit: u, ui: ui, lesson: l, li: li }); });
    });
    return out;
  }
  function firstIncompleteKey() {
    var flat = flatLessons();
    for (var i = 0; i < flat.length; i++) {
      if (!(flat[i].lesson.id in store.completed)) return flat[i].lesson.id;
    }
    return null;
  }

  function renderPath() {
    catchUpHearts();
    var wrap = $("unitsWrap");
    wrap.innerHTML = "";
    var currentKey = firstIncompleteKey();
    var popDelay = 0;

    UNITS.forEach(function (unit, ui) {
      var sec = el("section", "unit");
      sec.setAttribute("aria-label", unit.title);

      var banner = el("div", "unit-banner");
      banner.style.setProperty("--c", unit.color);
      banner.style.setProperty("--d", unit.dark);
      var bt = el("div");
      bt.appendChild(el("h2", null, unit.title));
      bt.appendChild(el("p", null, unit.desc));
      banner.appendChild(bt);
      var guide = el("button", "guide-btn");
      guide.type = "button";
      guide.innerHTML = iconSVG("book", 18) + "<span>Guidebook</span>";
      guide.addEventListener("click", function () {
        sfxClick();
        toast("Tap a lesson on the path. Wrong answers cost a heart.");
      });
      banner.appendChild(guide);
      sec.appendChild(banner);

      var nodes = el("div", "path-nodes");
      unit.lessons.forEach(function (lesson, li) {
        var done = lesson.id in store.completed;
        var isCurrent = lesson.id === currentKey;
        var locked = !done && !isCurrent;

        var nw = el("div", "node-wrap" + (isCurrent ? " has-start" : ""));
        nw.style.transform = "translateX(" + (OFFSETS[li % OFFSETS.length]) + "px)";
        nw.style.animationDelay = (popDelay * 70) + "ms";
        popDelay++;

        if (isCurrent) {
          var bub = el("div", "start-bubble", "Start");
          bub.style.setProperty("--c", unit.color);
          bub.style.setProperty("--d", unit.dark);
          nw.appendChild(bub);
        }
        var btn = el("button", "node-btn" + (done ? " done" : locked ? " locked" : ""));
        btn.type = "button";
        btn.style.setProperty("--c", unit.color);
        btn.style.setProperty("--d", unit.dark);
        btn.setAttribute("aria-label",
          done ? lesson.title + " (completed — tap to practice)" :
          isCurrent ? "Start: " + lesson.title :
          lesson.title + " (locked)");
        btn.innerHTML = iconSVG(locked ? "lock" : lesson.icon, 38);
        if (done && store.completed[lesson.id] === 0) {
          var star = el("span", "node-star");
          star.innerHTML = iconSVG("star", 28);
          star.setAttribute("aria-hidden", "true");
          btn.appendChild(star);
        }
        if (isCurrent) {
          var ring = el("span", "node-current-ring");
          ring.style.setProperty("--c", unit.color);
          btn.appendChild(ring);
          var halo = el("span", "node-halo");
          halo.style.setProperty("--c", unit.color);
          btn.appendChild(halo);
        }
        btn.addEventListener("click", function () {
          if (locked) {
            sfxBad();
            nw.classList.remove("shake"); void nw.offsetWidth; nw.classList.add("shake");
            toast("Finish the lesson before this one to unlock it.");
            return;
          }
          sfxPop();
          startLesson(unit, lesson);
        });
        nw.appendChild(btn);

        var label = el("div", "node-label");
        label.appendChild(document.createTextNode(lesson.title));
        label.appendChild(el("span", "node-state", done ? "Completed" : isCurrent ? "Up next" : "Locked"));
        nw.appendChild(label);
        nodes.appendChild(nw);
      });
      sec.appendChild(nodes);
      wrap.appendChild(sec);
    });
    requestAnimationFrame(drawTrails);
  }

  function drawTrails() {
    document.querySelectorAll(".path-nodes").forEach(function (container, ci) {
      var btns = container.querySelectorAll(".node-btn");
      if (btns.length < 2) return;
      var old = container.querySelector(".path-trail");
      if (old) old.remove();
      var cRect = container.getBoundingClientRect();
      var pts = [];
      Array.prototype.forEach.call(btns, function (b) {
        var r = b.getBoundingClientRect();
        pts.push({ x: r.left + r.width / 2 - cRect.left, y: r.top + r.height / 2 - cRect.top });
      });
      var d = "M" + pts[0].x + " " + pts[0].y;
      for (var i = 1; i < pts.length - 1; i++) {
        var mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
        d += " Q" + pts[i].x + " " + pts[i].y + " " + mx + " " + my;
      }
      var last = pts[pts.length - 1];
      d += " L" + last.x + " " + last.y;
      var unit = UNITS[ci];
      var gid = "trailGrad" + ci;
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "path-trail");
      svg.setAttribute("width", String(container.scrollWidth));
      svg.setAttribute("height", String(container.scrollHeight));
      svg.setAttribute("viewBox", "0 0 " + container.scrollWidth + " " + container.scrollHeight);
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML =
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + unit.color + '"/><stop offset="1" stop-color="' + unit.dark + '"/></linearGradient></defs>' +
        '<path d="' + d + '" fill="none" stroke="' + unit.color + '" stroke-opacity="0.16" stroke-width="15" stroke-linecap="round"/>' +
        '<path class="trail-flow" d="' + d + '" fill="none" stroke="url(#' + gid + ')" stroke-opacity="0.75" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="1 13"/>';
      container.insertBefore(svg, container.firstChild);
    });
  }
  var trailTimer = null;
  function drawTrailsDebounced() {
    clearTimeout(trailTimer);
    trailTimer = setTimeout(drawTrails, 180);
  }

  function scrollToCurrent() {
    setTimeout(function () {
      var ring = document.querySelector(".node-current-ring");
      if (ring) ring.closest(".node-wrap").scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  /* ================= Lesson engine ================= */
  var L = null;

  function showView(which) {
    $("pathView").hidden = which !== "path";
    $("lessonView").hidden = which !== "lesson";
    $("resultView").hidden = which !== "result";
    if (which === "path") document.title = "PathQuest — Learn Spanish, 5 minutes a day";
  }

  function startLesson(unit, lesson) {
    stopSpeaking();
    L = {
      unit: unit, lesson: lesson, idx: 0,
      correct: 0, mistakes: 0,
      startedAt: Date.now(), answered: false,
      selected: null, tilesSel: [], tilesUsed: {},
      matchSelL: null, matchSelR: null, matchDone: 0,
      matchLock: false
    };
    showView("lesson");
    document.title = lesson.title + " · PathQuest";
    $("lessonTitle").textContent = unit.title + " · " + lesson.title;
    $("lessonHearts").textContent = String(store.hearts);
    window.scrollTo({ top: 0 });
    setPip("neutral", "¡Hola! I'm Pip. Let's learn: " + lesson.title + "!");
    renderQuestion();
  }

  function currentQ() { return L.lesson.questions[L.idx]; }

  function setProgress(frac) {
    $("progressFill").style.width = Math.round(frac * 100) + "%";
    $("progressWrap").setAttribute("aria-valuenow", String(Math.round(frac * 100)));
  }
  function setCheckEnabled(on) { $("checkBtn").disabled = !on; }

  function renderQuestion() {
    var q = currentQ();
    L.answered = false;
    L.selected = null;
    L.tilesSel = [];
    L.tilesUsed = {};
    L.matchSelL = null; L.matchSelR = null; L.matchDone = 0; L.matchLock = false;

    $("feedbackSheet").hidden = true;
    $("actionBar").hidden = q.type === "match";
    $("checkBtn").style.display = q.type === "match" ? "none" : "";
    $("skipBtn").style.display = q.type === "match" ? "none" : "";
    setCheckEnabled(false);
    setProgress(L.idx / L.lesson.questions.length);
    setPip("neutral", null);

    var ex = $("exercise");
    ex.innerHTML = "";
    ex.style.animation = "none"; void ex.offsetWidth; ex.style.animation = "";

    if (q.type === "mc" || q.type === "listen") {
      $("qPrompt").textContent = q.type === "listen" ? "Listen, then choose the translation" : q.q;
      if (q.type === "listen") {
        $("mascotText").textContent = "Tap the big speaker and listen carefully!";
        var stage = el("div", "listen-stage");
        var play = el("button", "play-btn");
        play.type = "button";
        play.innerHTML = iconSVG("speaker", 52);
        play.setAttribute("aria-label", "Play the Spanish audio");
        var eq = el("div", "eq");
        for (var e = 0; e < 4; e++) eq.appendChild(el("i"));
        var caption = el("p", "listen-caption", "Tap to listen");
        play.addEventListener("click", function () {
          sfxClick();
          play.classList.add("playing");
          caption.textContent = "Listening…";
          speakSpanish(q.audio, function (ok) {
            play.classList.remove("playing");
            caption.textContent = ok ? "Tap again to replay" : "Audio didn't play — tap the speaker to try again. (The answer stays hidden until you check!)";
          });
        });
        stage.appendChild(play); stage.appendChild(eq); stage.appendChild(caption);
        ex.appendChild(stage);
      } else {
        $("mascotText").textContent = "Choose the correct answer!";
      }
      var opts = el("div", "opts");
      q.options.forEach(function (opt, i) {
        var b = el("button", "opt-btn");
        b.type = "button";
        b.dataset.idx = String(i);
        b.dataset.correct = i === q.answer ? "1" : "0";
        b.appendChild(el("span", "opt-key", String(i + 1)));
        b.appendChild(el("span", null, opt));
        b.addEventListener("click", function () {
          if (L.answered) return;
          sfxClick();
          L.selected = i;
          Array.prototype.forEach.call(opts.children, function (c, ci) {
            c.classList.toggle("selected", ci === i);
          });
          setCheckEnabled(true);
        });
        opts.appendChild(b);
      });
      ex.appendChild(opts);
    }

    else if (q.type === "tiles") {
      $("qPrompt").textContent = q.q;
      $("mascotText").textContent = "Tap the tiles to say it in Spanish!";
      var zone = el("div", "tile-zone");
      zone.id = "tileZone";
      var bank = el("div", "tile-bank");
      var pool = shuffle(q.tiles.map(function (w, i) { return { uid: i, word: w }; }));
      pool.forEach(function (t) {
        var b = el("button", "tile", t.word);
        b.type = "button";
        b.dataset.uid = String(t.uid);
        b.dataset.word = t.word;
        b.addEventListener("click", function () {
          if (L.answered || L.tilesUsed[t.uid]) return;
          sfxPop();
          L.tilesUsed[t.uid] = true;
          b.classList.add("used");
          L.tilesSel.push(t);
          renderTileZone();
          setCheckEnabled(true);
        });
        bank.appendChild(b);
      });
      function renderTileZone() {
        zone.innerHTML = "";
        if (!L.tilesSel.length) zone.appendChild(el("span", "zone-empty", "Tap tiles below…"));
        L.tilesSel.forEach(function (t) {
          var b = el("button", "tile in-zone", t.word);
          b.type = "button";
          b.dataset.uid = String(t.uid);
          b.addEventListener("click", function () {
            if (L.answered) return;
            sfxClick();
            L.tilesSel = L.tilesSel.filter(function (x) { return x.uid !== t.uid; });
            L.tilesUsed[t.uid] = false;
            var bankBtn = bank.querySelector('[data-uid="' + t.uid + '"]');
            if (bankBtn) bankBtn.classList.remove("used");
            renderTileZone();
            setCheckEnabled(L.tilesSel.length > 0);
          });
          zone.appendChild(b);
        });
      }
      ex.appendChild(zone);
      ex.appendChild(bank);
      renderTileZone();
    }

    else if (q.type === "type") {
      $("qPrompt").textContent = q.q;
      $("mascotText").textContent = "Type it in Spanish — accents are optional!";
      var input = el("input", "type-input");
      input.type = "text";
      input.id = "typeInput";
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocapitalize", "off");
      input.setAttribute("aria-label", "Type your answer in Spanish");
      input.placeholder = "Type in Spanish…";
      input.addEventListener("input", function () { setCheckEnabled(fold(input.value).length > 0); });
      input.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !input.disabled) { ev.preventDefault(); checkAnswer(false); }
      });
      ex.appendChild(input);
      var row = el("div", "accent-row");
      ["á", "é", "í", "ó", "ú", "ñ", "¿", "¡"].forEach(function (ch) {
        var b = el("button", "accent-btn", ch);
        b.type = "button";
        b.setAttribute("aria-label", "Insert " + ch);
        b.addEventListener("click", function () {
          if (L.answered) return;
          /* Insert at the caret, not just at the end of the string. */
          var s = (typeof input.selectionStart === "number") ? input.selectionStart : input.value.length;
          var e2 = (typeof input.selectionEnd === "number") ? input.selectionEnd : s;
          input.setRangeText(ch, s, e2, "end");
          input.focus();
          input.dispatchEvent(new Event("input", { bubbles: true }));
          sfxPop();
        });
        row.appendChild(b);
      });
      ex.appendChild(row);
      ex.appendChild(el("p", "hint-line", "No accent marks? No problem — we accept “adios” for “adiós”."));
      setTimeout(function () { input.focus(); }, 80);
    }

    else if (q.type === "match") {
      $("qPrompt").textContent = "Match each Spanish word to its meaning";
      $("mascotText").textContent = "Tap a Spanish word, then its English match!";
      var grid = el("div", "match-grid");
      var lefts = shuffle(q.pairs.map(function (p, i) { return { pair: i, text: p[0] }; }));
      var rights = shuffle(q.pairs.map(function (p, i) { return { pair: i, text: p[1] }; }));
      function mkCard(item, side) {
        var b = el("button", "match-card", item.text);
        b.type = "button";
        b.dataset.pair = String(item.pair);
        b.dataset.side = side;
        b.addEventListener("click", function () { matchTap(b, side); });
        return b;
      }
      var colL = el("div", "match-col");
      var colR = el("div", "match-col");
      lefts.forEach(function (it) { colL.appendChild(mkCard(it, "L")); });
      rights.forEach(function (it) { colR.appendChild(mkCard(it, "R")); });
      grid.appendChild(colL); grid.appendChild(colR);
      ex.appendChild(grid);
    }

    else if (q.type === "teach") {
      var need = teachNeed(q);
      $("qPrompt").textContent = q.q;
      $("mascotText").textContent = "Boss round! Teach Pip in your own Spanish — hit at least " + need + " ideas below.";
      var wrapT = el("div", "teach-area");
      var ta = el("textarea");
      ta.id = "teachInput";
      ta.maxLength = 2000;
      ta.setAttribute("aria-label", "Teach Pip in your own words");
      ta.placeholder = "e.g. ¡Hola! ¿Cómo estás? Muchas gracias…";
      var conceptsEl = el("div", "concepts");
      var conceptEls = q.concepts.map(function (c) {
        var row2 = el("div", "concept");
        var cbox = el("span", "cbox");
        cbox.innerHTML = iconSVG("check", 16);
        row2.appendChild(cbox);
        row2.appendChild(el("span", null, c.label));
        conceptsEl.appendChild(row2);
        return row2;
      });
      /* Whole-word matching on folded text: "sed" must not match inside
         a longer word, and a multi-word term needs its words in order. */
      function teachHits() {
        var f = fold(ta.value);
        return q.concepts.map(function (c) {
          return c.terms.some(function (t) {
            var ft = fold(t);
            if (!ft) return false;
            var esc = ft.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            return new RegExp("(^|[^a-z0-9])" + esc + "($|[^a-z0-9])").test(f);
          });
        });
      }
      function teachWordCount() { return fold(ta.value).split(" ").filter(Boolean).length; }
      function refreshTeach() {
        var hits = teachHits();
        hits.forEach(function (h, i) { conceptEls[i].classList.toggle("hit", h); });
        /* Require a real attempt (6+ words), not a pasted keyword. */
        setCheckEnabled(teachWordCount() >= 6);
        return hits;
      }
      ta.addEventListener("input", function () { refreshTeach(); });
      if (L._teachDraft) { ta.value = L._teachDraft; refreshTeach(); }
      wrapT.appendChild(ta);
      wrapT.appendChild(conceptsEl);
      wrapT.appendChild(el("p", "hint-line", "Say it like you'd text a friend in Spanish. Every idea you tick off counts."));
      ex.appendChild(wrapT);
      L._teachHits = teachHits;
      setTimeout(function () { ta.focus(); }, 80);
    }
  }

  /* Boss round bar: at least 80% of the ideas (min 2). */
  function teachNeed(q) { return Math.max(2, Math.ceil(q.concepts.length * 0.8)); }

  function renderTileZoneMarks(ok) {
    var zone = $("tileZone");
    if (!zone) return;
    Array.prototype.forEach.call(zone.querySelectorAll(".tile"), function (b) {
      b.classList.add(ok ? "right" : "wrong");
    });
  }

  function burstFromElement(elm) {
    if (!elm) return;
    var r = elm.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 24);
  }

  function matchTap(btn, side) {
    if (!L || L.answered || L.matchLock) return;
    if (btn.classList.contains("done")) return;
    sfxClick();
    var key = side === "L" ? "matchSelL" : "matchSelR";
    var prev = L[key];
    if (prev) prev.classList.remove("sel");
    L[key] = btn;
    btn.classList.add("sel");

    if (L.matchSelL && L.matchSelR) {
      L.matchLock = true;
      var a = L.matchSelL, b = L.matchSelR;
      if (a.dataset.pair === b.dataset.pair) {
        a.classList.remove("sel"); b.classList.remove("sel");
        a.classList.add("done"); b.classList.add("done");
        L.matchDone++;
        sfxGood();
        burstFromElement(a);
        L.matchSelL = null; L.matchSelR = null; L.matchLock = false;
        if (L.matchDone >= currentQ().pairs.length) {
          L.correct++;
          showFeedback(true, "¡Perfect match!", correctAnswerText(currentQ()), true);
        }
      } else {
        a.classList.add("nope"); b.classList.add("nope");
        L.mistakes++;
        sfxBad();
        setTimeout(function () {
          a.classList.remove("nope", "sel"); b.classList.remove("nope", "sel");
          if (L.matchSelL === a) L.matchSelL = null;
          if (L.matchSelR === b) L.matchSelR = null;
          L.matchLock = false;
          setPip("neutral", "Almost! Try another pair — you've got this.");
        }, 420);
      }
    }
  }

  function correctAnswerText(q) {
    if (q.type === "mc") return q.options[q.answer];
    if (q.type === "listen") return "“" + q.audio + "” = " + q.options[q.answer];
    if (q.type === "tiles") return q.answerText;
    if (q.type === "type") return cap(q.answers[0]);
    if (q.type === "match") return q.pairs.map(function (p) { return p[0] + " = " + p[1]; }).join(" · ");
    if (q.type === "teach") return q.example;
    return "";
  }

  function loseHeart() {
    var before = store.hearts;
    store.hearts = Math.max(0, store.hearts - 1);
    if (before === 5) store.lastRefill = Date.now();
    save();
    renderTop();
    var lh = document.querySelector(".stat-heart");
    if (lh) { lh.classList.remove("bump"); void lh.offsetWidth; lh.classList.add("bump"); }
    var heartsEl = $("lessonHearts");
    if (heartsEl) {
      var pill = heartsEl.closest(".lesson-hearts");
      if (pill) { pill.classList.remove("pop"); void pill.offsetWidth; pill.classList.add("pop"); }
    }
  }

  var PRAISE = ["Excellent!", "¡Muy bien!", "Perfect!", "¡Eso es!", "Brilliant!"];

  function showFeedback(ok, title, text, noXpFloat) {
    L.answered = true;
    setProgress((L.idx + 1) / L.lesson.questions.length);
    $("actionBar").hidden = true;
    var sheet = $("feedbackSheet");
    sheet.hidden = false;
    sheet.className = "feedback-sheet " + (ok ? "good" : "bad");
    $("feedbackIcon").innerHTML = ok
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw-check" d="M4.5 12.8l4.8 4.8L19.5 6.8"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path class="draw-x" d="M6 6l12 12M18 6L6 18"/></svg>';
    $("feedbackTitle").textContent = title;
    var ft = $("feedbackText");
    ft.textContent = text;
    if (ok && !noXpFloat) {
      var xp = el("span", "xp-float", "+2 XP");
      ft.appendChild(xp);
      setTimeout(function () { if (xp.parentNode) xp.remove(); }, 1700);
    }
    var cb = $("continueBtn");
    cb.textContent = ok ? "Continue" : "Got it";
    setTimeout(function () { cb.focus(); }, 60);
  }

  function checkAnswer(forceWrong) {
    if (!L || L.answered) return;
    var q = currentQ();
    var ok = false;
    var burstTarget = null;

    if (q.type === "mc" || q.type === "listen") {
      ok = !forceWrong && L.selected === q.answer;
      var opts = $("exercise").querySelectorAll(".opt-btn");
      Array.prototype.forEach.call(opts, function (b, i) {
        b.disabled = true;
        if (i === q.answer) { b.classList.add("right"); burstTarget = b; }
        else if (i === L.selected) b.classList.add("wrong");
        else b.classList.add("dim");
      });
    }
    else if (q.type === "tiles") {
      var built = L.tilesSel.map(function (t) { return t.word; }).join(" ");
      ok = !forceWrong && fold(built) === fold(q.answerText);
      renderTileZoneMarks(ok);
      burstTarget = $("tileZone");
      Array.prototype.forEach.call($("exercise").querySelectorAll("button"), function (b) { b.disabled = true; });
    }
    else if (q.type === "type") {
      var inp = $("typeInput");
      var val = fold(inp.value);
      ok = !forceWrong && q.answers.some(function (a) { return fold(a) === val; });
      inp.disabled = true;
      inp.classList.add(ok ? "right" : "wrong");
      burstTarget = inp;
      Array.prototype.forEach.call($("exercise").querySelectorAll(".accent-btn"), function (b) { b.disabled = true; });
    }
    else if (q.type === "teach") {
      var hits = L._teachHits ? L._teachHits() : [];
      var n = hits.filter(Boolean).length;
      ok = !forceWrong && n >= teachNeed(q);
      var ta = $("teachInput");
      if (!ok && !forceWrong) {
        /* Keep the draft and retry this same question (see continueLesson). */
        if (ta) L._teachDraft = ta.value;
        showFeedbackTeachFail(q, n);
        return;
      }
      if (ta) { ta.disabled = true; burstTarget = ta; }
      L._teachDraft = "";
    }
    else { return; }

    if (ok) {
      L.correct++;
      sfxGood();
      burstFromElement(burstTarget);
      setPip("happy", PRAISE[L.idx % PRAISE.length] + " " + (q.exp || ""), "bounce");
      var extra = q.type === "teach" ? "" : (q.exp ? " " + q.exp : "");
      showFeedback(true, PRAISE[(L.idx + 1) % PRAISE.length], (q.type === "teach" ? "Pip learned it from you! " : "") + correctAnswerText(q) + extra);
    } else {
      L.mistakes++;
      loseHeart();
      sfxBad();
      setPip("sad", "Ooh, close — check the correct answer below.", "shake");
      var txt = "Correct answer: " + correctAnswerText(q) + (q.exp ? " " + q.exp : "");
      showFeedback(false, "Not quite!", txt);
    }
  }

  function showFeedbackTeachFail(q, n) {
    L.mistakes++;
    loseHeart();
    sfxBad();
    setPip("sad", "You taught " + n + " of the ideas — Pip needs " + teachNeed(q) + ". One more try after this!", "shake");
    showFeedback(false, "Keep teaching!", "Pip still needs more ideas. A great way to say it: " + q.example);
    /* Continue re-renders THIS question with the draft kept (continueLesson). */
    L._teachRetry = true;
  }

  function openHeartsModal() {
    var gb = $("gemRefillBtn");
    if (gb) {
      gb.hidden = store.gems < 25;
      gb.textContent = "Refill hearts · 25 gems (you have " + store.gems + ")";
    }
    $("heartsModal").hidden = false;
    $("practiceBtn").focus();
  }

  function continueLesson() {
    if (!L) return;
    sfxClick();
    /* Teach-back retry: same question again, draft preserved. */
    if (L._teachRetry) {
      if (store.hearts <= 0 && !L.isReview) { openHeartsModal(); return; }
      L._teachRetry = false;
      renderQuestion();
      return;
    }
    L.idx++;
    /* Finishing the lesson completes it even if the last answer
       cost the final heart — the heart bonus lands first. */
    if (L.idx >= L.lesson.questions.length) { completeLesson(); return; }
    if (store.hearts <= 0 && !L.isReview) { openHeartsModal(); return; }
    renderQuestion();
  }

  /* Out-of-hearts practice: a real 3-question review round built from
     the current lesson. Finishing it grants the heart back and
     resumes the interrupted lesson at the same question. */
  function startHeartReview() {
    if (!L) return;
    var resume = L.isReview && L.resumeL ? L.resumeL : L;
    var pool = resume.lesson.questions.filter(function (q) { return q.type !== "teach"; });
    if (pool.length < 3) pool = resume.lesson.questions.slice();
    var qs = shuffle(pool).slice(0, 3);
    startLesson(resume.unit, {
      id: resume.lesson.id + "-review", title: "Heart refill practice",
      icon: "heart", questions: qs
    });
    L.isReview = true;
    L.resumeL = resume;
    setPip("neutral", "Quick practice round! Finish these 3 to earn a heart back, then we'll jump right back into your lesson.");
  }

  function completeLesson() {
    stopSpeaking();
    var total = L.lesson.questions.length;
    var perfect = L.mistakes === 0 && L.correct === total;
    var xpGain = 5 + L.correct * 2 + (perfect ? 5 : 0);
    var wasDone = L.lesson.id in store.completed;
    var prevMistakes = wasDone ? store.completed[L.lesson.id] : null;

    store.xp += xpGain;
    store.stats.xpToday += xpGain;
    store.stats.lessonsToday += 1;
    if (perfect) { store.stats.perfectToday = true; store.gems += 5; }
    store.completed[L.lesson.id] = prevMistakes == null ? L.mistakes : Math.min(prevMistakes, L.mistakes);

    var today = todayStr();
    if (store.lastDay !== today) {
      if (store.lastDay) {
        var diff = Math.round((Date.parse(today) - Date.parse(store.lastDay)) / 86400000);
        store.streak = diff === 1 ? store.streak + 1 : 1;
      } else {
        store.streak = 1;
      }
      store.lastDay = today;
    }

    var bonusParts = [];
    if (perfect) bonusParts.push("Perfect lesson — +5 gems");
    if (store.hearts < 5) {
      store.hearts = Math.min(5, store.hearts + 1);
      bonusParts.push("+1 heart practice bonus");
    }
    bonusParts.push(store.streak + "-day streak");
    save();

    /* Review round: restore the interrupted lesson instead of the
       result screen. Completion already granted a heart above. */
    if (L.isReview && L.resumeL) {
      var resumeL = L.resumeL;
      L = resumeL;
      showView("lesson");
      document.title = resumeL.lesson.title + " · PathQuest";
      $("lessonTitle").textContent = resumeL.unit.title + " · " + resumeL.lesson.title;
      $("lessonHearts").textContent = String(store.hearts);
      renderTop(); renderSidebar();
      toast("Heart earned — back to your lesson!");
      renderQuestion();
      return;
    }

    sfxComplete();
    var secs = Math.max(1, Math.round((Date.now() - L.startedAt) / 1000));
    showView("result");
    document.title = "Lesson complete! · PathQuest";
    $("resultTitle").textContent = perfect ? "Perfect lesson!" : "Lesson complete!";
    $("resultSub").textContent = perfect ? "¡Increíble! Not a single mistake." : "¡Muy bien! Pip is proud of you.";
    countUp($("resultXP"), xpGain, " XP");
    countUp($("resultAcc"), Math.round((L.correct / total) * 100), "%");
    $("resultTime").textContent = fmtTime(secs);
    var bonusEl = $("resultBonus");
    bonusEl.hidden = bonusParts.length === 0;
    bonusEl.textContent = bonusParts.join("  ·  ");

    rainConfetti();
    setTimeout(function () { burst(window.innerWidth * 0.5, window.innerHeight * 0.35, 40); }, 450);

    renderTop(); bumpStat("statXP");
    renderSidebar(); renderPath();
    $("againBtn").focus();
  }

  function exitToPath(scrollCurrent) {
    stopSpeaking();
    L = null;
    showView("path");
    renderTop(); renderSidebar(); renderPath();
    if (scrollCurrent) scrollToCurrent();
    else window.scrollTo({ top: 0 });
  }

  /* ================= Wiring ================= */
  $("checkBtn").addEventListener("click", function () { checkAnswer(false); });
  $("skipBtn").addEventListener("click", function () { checkAnswer(true); });
  $("continueBtn").addEventListener("click", continueLesson);
  $("closeLessonBtn").addEventListener("click", function () {
    sfxClick();
    toast("Lesson left — no XP saved. Pip saved you a seat!");
    exitToPath(false);
  });
  $("exitLessonBtn").addEventListener("click", function () {
    $("heartsModal").hidden = true;
    exitToPath(false);
  });
  $("practiceBtn").addEventListener("click", function () {
    $("heartsModal").hidden = true;
    startHeartReview();
  });
  var gemRefillBtn = $("gemRefillBtn");
  if (gemRefillBtn) gemRefillBtn.addEventListener("click", function () {
    if (store.gems < 25 || store.hearts >= 5) return;
    store.gems -= 25;
    store.hearts = 5;
    store.lastRefill = Date.now();
    save(); renderTop();
    $("heartsModal").hidden = true;
    toast("Hearts refilled — 25 gems well spent!");
    if (L) {
      if (L._teachRetry) L._teachRetry = false;
      renderQuestion();
    }
  });
  $("againBtn").addEventListener("click", function () {
    if (L) startLesson(L.unit, L.lesson);
  });
  $("toPathBtn").addEventListener("click", function () { exitToPath(true); });
  $("brandHome").addEventListener("click", function (ev) {
    ev.preventDefault();
    exitToPath(false);
  });
  $("soundBtn").addEventListener("click", function () {
    store.muted = !store.muted;
    save(); renderTop();
    if (!store.muted) sfxGood();
    toast(store.muted ? "Sound off" : "Sound on");
  });

  document.addEventListener("keydown", function (ev) {
    if (!L || $("lessonView").hidden) return;
    var tag = ev.target && ev.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    var feedbackOpen = !$("feedbackSheet").hidden;
    if (ev.key === "Enter" && feedbackOpen) {
      if (tag === "BUTTON") return;
      ev.preventDefault(); continueLesson(); return;
    }
    if (ev.key >= "1" && ev.key <= "4") {
      var q = currentQ();
      if ((q.type === "mc" || q.type === "listen") && !L.answered) {
        var btn = $("exercise").querySelectorAll(".opt-btn")[Number(ev.key) - 1];
        if (btn) btn.click();
      }
    }
  });

  /* ================= Init ================= */
  fillStaticIcons(document);
  catchUpHearts();
  save();
  renderTop();
  renderSidebar();
  renderPath();
  setInterval(function () { catchUpHearts(); renderTop(); }, 1000);
  window.addEventListener("load", function () { setTimeout(drawTrails, 350); });
})();
