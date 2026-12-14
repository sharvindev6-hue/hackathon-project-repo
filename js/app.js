/* TeachLoop app — view switching, Nova persona, speech, sessions. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var Data = window.TLData;
  var Engine = window.TLEngine;

  /* ---------------- Settings ---------------- */
  var SETTINGS_KEY = "teachloop.settings.v1";
  var SESSIONS_KEY = "teachloop.sessions.v1";
  var settings = { dyslexia: false, contrast: false, large: false, calm: false, voice: true };
  try {
    var saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (saved) Object.keys(settings).forEach(function (k) { if (k in saved) settings[k] = !!saved[k]; });
  } catch (e) { /* private mode — defaults are fine */ }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }
  function applySettings() {
    var b = document.body.classList;
    b.toggle("mode-dyslexia", settings.dyslexia);
    b.toggle("mode-contrast", settings.contrast);
    b.toggle("mode-large", settings.large);
    b.toggle("mode-calm", settings.calm);
    document.querySelectorAll("[data-setting]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", settings[btn.getAttribute("data-setting")] ? "true" : "false");
    });
    if (!settings.voice && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }
  document.querySelectorAll("[data-setting]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-setting");
      settings[key] = !settings[key];
      saveSettings(); applySettings();
      var labels = {
        dyslexia: "Dyslexia-friendly spacing", contrast: "High contrast",
        large: "Larger text", calm: "Calm motion", voice: "Nova reads aloud"
      };
      toast(labels[key] + (settings[key] ? " on" : " off"));
    });
  });

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3400);
  }

  /* ---------------- Nova avatar ---------------- */
  function novaSVG() {
    return (
      '<svg class="nova-svg" viewBox="0 0 180 172" aria-hidden="true">' +
      '<circle class="nova-ring" cx="90" cy="92" r="68" fill="none" stroke="#0E7C6B" stroke-width="3"/>' +
      '<g class="nova-body">' +
      '<line x1="90" y1="34" x2="90" y2="16" stroke="#221A15" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="90" cy="12" r="7" fill="#F2B705" stroke="#221A15" stroke-width="3"/>' +
      '<ellipse cx="28" cy="102" rx="13" ry="20" fill="#E4572E" stroke="#221A15" stroke-width="3" transform="rotate(24 28 102)"/>' +
      '<ellipse cx="152" cy="102" rx="13" ry="20" fill="#E4572E" stroke="#221A15" stroke-width="3" transform="rotate(-24 152 102)"/>' +
      '<ellipse cx="90" cy="94" rx="60" ry="56" fill="#E4572E" stroke="#221A15" stroke-width="3.5"/>' +
      '<ellipse cx="90" cy="112" rx="36" ry="30" fill="#FFF3E2"/>' +
      '<path class="nova-eyebrow nova-eyebrow-l" d="M62 74 q8 -5 16 -1" fill="none" stroke="#221A15" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path class="nova-eyebrow nova-eyebrow-r" d="M102 73 q8 -4 16 1" fill="none" stroke="#221A15" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g class="nova-eye" style="transform-origin:center;transform-box:fill-box"><circle cx="70" cy="86" r="10" fill="#fff"/><circle cx="71" cy="87" r="5" fill="#221A15"/></g>' +
      '<g class="nova-eye" style="transform-origin:center;transform-box:fill-box"><circle cx="110" cy="86" r="10" fill="#fff"/><circle cx="111" cy="87" r="5" fill="#221A15"/></g>' +
      '<circle cx="54" cy="102" r="7" fill="#F49B7C" opacity=".8"/>' +
      '<circle cx="126" cy="102" r="7" fill="#F49B7C" opacity=".8"/>' +
      '<path class="nova-mouth" style="transform-origin:center;transform-box:fill-box" d="M76 106 q14 10 28 0" fill="none" stroke="#221A15" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="68" cy="152" rx="13" ry="6" fill="#221A15"/>' +
      '<ellipse cx="112" cy="152" rx="13" ry="6" fill="#221A15"/>' +
      "</g>" +
      '<g class="think-dots"><circle cx="142" cy="30" r="5" fill="#0E7C6B"/><circle cx="156" cy="22" r="5" fill="#0E7C6B"/><circle cx="168" cy="34" r="5" fill="#0E7C6B"/></g>' +
      "</svg>"
    );
  }
  $("heroNovaMount").innerHTML = novaSVG();
  $("teachNovaMount").innerHTML = novaSVG();

  var NOVA_STATES = ["state-idle", "state-listening", "state-thinking", "state-happy", "state-confused"];
  function setNovaState(state) {
    ["heroNovaStage", "teachNovaMount"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      NOVA_STATES.forEach(function (s) { el.classList.remove(s); });
      el.classList.add(state);
    });
  }

  /* ---------------- Speech out ---------------- */
  function cleanForSpeech(text) {
    return text
      .replace(/[\u{1F300}-\u{1FAFF}\u2600}-\u27BF\uFE0F]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function speak(text, onEnd, force) {
    if ((!settings.voice && !force) || !("speechSynthesis" in window)) { if (onEnd) onEnd(); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(cleanForSpeech(text));
      u.rate = 0.98; u.pitch = 1.05;
      if (onEnd) u.onend = onEnd;
      u.onerror = function () { if (onEnd) onEnd(); };
      window.speechSynthesis.speak(u);
    } catch (e) { if (onEnd) onEnd(); }
  }
  function stopSpeaking() {
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    stopReading();
  }

  /* ---------------- Speech in ---------------- */
  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null, recognising = false, baseInputText = "";
  if (!SpeechRecognition) {
    $("micBtn").hidden = true;
    var n = $("voiceFallbackNote");
    if (n) n.textContent = " Voice teaching works in Chrome or Edge — typing works everywhere.";
    $("micBtn").hidden = true;
  } else {
    $("micBtn").hidden = false; /* hidden attr was never cleared anywhere — voice was unreachable */
    $("micBtn").addEventListener("click", toggleMic);
  }
  function toggleMic() {
    if (recognising && recognition) { recognition.stop(); return; }
    try {
      recognition = new SpeechRecognition();
      recognition.lang = document.documentElement.lang || "en-GB";
      recognition.interimResults = true;
      recognition.continuous = true;
      baseInputText = $("teachInput").value ? $("teachInput").value + " " : "";
      recognition.onresult = function (ev) {
        var interim = "", final = "";
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) final += ev.results[i][0].transcript;
          else interim += ev.results[i][0].transcript;
        }
        $("teachInput").value = baseInputText + final + interim;
      };
      recognition.onend = function () {
        recognising = false;
        $("micBtn").classList.remove("recording");
        $("micBtn").textContent = "🎙";
        $("micBtn").setAttribute("aria-label", "Teach by voice");
      };
      recognition.onerror = function (ev) {
        if (ev.error === "not-allowed") toast("Microphone blocked — typing works just as well.");
        recognising = false;
        $("micBtn").classList.remove("recording");
      };
      recognition.start();
      recognising = true;
      $("micBtn").classList.add("recording");
      $("micBtn").textContent = "⏹";
      $("micBtn").setAttribute("aria-label", "Stop voice input");
      setNovaState("state-listening");
    } catch (e) { toast("Voice input isn't available here — typing works everywhere."); }
  }

  /* ---------------- Sessions / memory ---------------- */
  function loadSessions() {
    try {
      var raw = JSON.parse(localStorage.getItem(SESSIONS_KEY) || "[]");
      // Coerce hostile shapes ("null", "\"abc\"", [null, 42]): callers use
      // .length/.map/.filter/.slice directly, so a non-array or non-object
      // entries would throw and brick the page on every load.
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (s) { return s && typeof s === "object" && !Array.isArray(s); });
    } catch (e) { return []; }
  }
  function saveSessions(list) {
    try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(list.slice(-24))); } catch (e) {}
  }
  function upsertSession(sess) {
    var list = loadSessions();
    var found = false;
    list = list.map(function (s) { if (s.id === sess.id) { found = true; sess.ts = s.ts; return sess; } return s; });
    if (!found) list.push(sess);
    saveSessions(list);
    return list;
  }

  function relDue(ts) {
    var ms = ts + 24 * 3600 * 1000 - Date.now();
    if (ms <= 0) return "Ready to re-teach";
    var h = Math.round(ms / 3600000);
    if (h < 1) return "Ready to re-teach soon";
    if (h < 24) return "Re-teach in ~" + h + "h";
    return "Re-teach tomorrow";
  }

  function renderReturns() {
    var list = loadSessions();
    var wrap = $("returnsList");
    var badge = $("returnsBadge");
    badge.hidden = list.length === 0;
    badge.textContent = String(list.length);
    if (!list.length) {
      wrap.innerHTML =
        '<div class="empty-note"><strong>Nothing here yet — and that\'s fine.</strong> ' +
        "Finish a teach-back above and Nova will remember the gaps here, ready for a 2-minute re-teach.</div>";
      return;
    }
    wrap.innerHTML = "";
    list.slice().reverse().forEach(function (s) {
      var row = document.createElement("div");
      row.className = "return-item";
      var dueText = s.coverage >= 100 ? "Fully taught — test yourself again anytime 🌟" : relDue(s.ts) + " · no rush";
      row.innerHTML =
        "<span aria-hidden=\"true\" style=\"font-size:1.4rem\">🧠</span>" +
        "<span style=\"flex:1;min-width:220px\"><b></b><br><small style=\"color:var(--muted)\"></small></span>" +
        "<span class=\"due\"></span>";
      row.querySelector("b").textContent = s.title;
      var taughtBit = (typeof s.taught === "number" && typeof s.ideasTotal === "number" && s.ideasTotal)
        ? "You taught " + s.taught + " of " + s.ideasTotal + " ideas"
        : "Coverage " + s.coverage + "%";
      var gapText = s.coverage >= 100
        ? taughtBit + " · Clarity " + s.clarity + "/100 · Nova remembers it all 🌟"
        : taughtBit + " · Clarity " + s.clarity + "/100 · Next steps: " + (s.gaps || []).join(", ");
      row.querySelector("small").textContent = gapText + (s.reflection ? " · “" + s.reflection + "”" : "");
      row.querySelector(".due").textContent = dueText;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-teal btn-sm";
      btn.textContent = s.coverage >= 100 ? "Teach it again 🌟" : "Re-teach my next steps (2 min)";
      btn.addEventListener("click", function () { reteachSession(s); });
      row.appendChild(btn);
      wrap.appendChild(row);
    });
  }

  function reteachSession(s) {
    var topic = null;
    if (s.topicId) {
      Data.topics.forEach(function (t) { if (t.id === s.topicId) topic = t; });
    }
    if (!topic && s.customSource) {
      topic = {
        id: "custom-" + s.id, title: s.title, subject: "Your notes",
        source: s.customSource, glossary: [],
        ideas: Data.genericIdeasFromText(s.customSource), misconceptions: []
      };
    }
    if (!topic) { toast("That topic is no longer available — pick one above."); return; }
    startTeach(topic, { isReteach: true, gaps: s.gaps || [] });
  }

  /* ---------------- Views ---------------- */
  function showHome() {
    stopSpeaking();
    if (recognising && recognition) { try { recognition.stop(); } catch (e) {} }
    stopTimer();
    $("view-teach").hidden = true;
    $("view-home").hidden = false;
    document.title = "TeachLoop — Learn it by teaching it | Ryze Hacks 2026";
    window.scrollTo({ top: 0, behavior: settings.calm ? "auto" : "smooth" });
  }
  function showTeach() {
    $("view-home").hidden = true;
    $("view-teach").hidden = false;
    window.scrollTo({ top: 0, behavior: settings.calm ? "auto" : "smooth" });
  }

  /* ---------------- Topics grid ---------------- */
  function renderTopics() {
    var grid = $("topicsGrid");
    grid.innerHTML = "";
    Data.topics.forEach(function (t) {
      var card = document.createElement("article");
      card.className = "topic-card";
      card.innerHTML =
        '<span class="topic-subject"></span>' +
        "<h3></h3><p></p>" +
        '<div class="topic-meta"><span></span><span></span><span>Voice or type</span></div>';
      card.querySelector(".topic-subject").textContent = t.subject;
      card.querySelector("h3").textContent = t.title;
      card.querySelector("p").textContent = t.blurb;
      var metas = card.querySelectorAll(".topic-meta span");
      metas[0].textContent = t.ideas.length + " key ideas";
      metas[1].textContent = t.minutes;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary btn-sm";
      btn.textContent = "Teach Nova this 🌱";
      btn.addEventListener("click", function () { startTeach(t, {}); });
      card.appendChild(btn);
      grid.appendChild(card);
    });
    $("statGaps").textContent = String(Data.topics[0].ideas.length);
  }

  /* ---------------- Teach session state ---------------- */
  var state = null;
  var timerInt = null;
  var thinkingTimer = null;

  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function startTimer() {
    stopTimer();
    timerInt = setInterval(function () {
      if (!state) return;
      var sec = Math.floor((Date.now() - state.startedAt) / 1000);
      $("timerChip").textContent = "⏱ " + fmtTime(sec);
      if (!state.breakShown && sec >= state.goalMin * 60 && $("reportPanel").hidden) {
        state.breakShown = true;
        openBreathing();
        $("goalChip").textContent = "🌿 Break earned";
        $("goalChip").classList.add("warn");
      }
    }, 1000);
  }
  function stopTimer() { if (timerInt) { clearInterval(timerInt); timerInt = null; } }

  function renderBrain(justLearnedIds) {
    var list = $("brainList");
    list.innerHTML = "";
    var knownCount = 0;
    state.topic.ideas.forEach(function (idea) {
      var learned = state.knownIds[idea.id];
      if (learned) knownCount++;
      var li = document.createElement("li");
      var justLearned = learned && justLearnedIds && justLearnedIds.indexOf(idea.id) > -1;
      li.className = "brain-item" + (learned ? " learned" : "") +
        (justLearned ? " just-learned" : "") +
        (state.targetId === idea.id && !learned ? " target" : "");
      li.innerHTML =
        '<span class="brain-dot" aria-hidden="true">' + (learned ? "✓" : "?") + "</span>" +
        '<span class="brain-label"></span>';
      li.querySelector(".brain-label").textContent = idea.label;
      if (learned) li.setAttribute("aria-label", "Taught: " + idea.label);
      list.appendChild(li);
    });
    var pct = state.topic.ideas.length ? Math.round((knownCount / state.topic.ideas.length) * 100) : 0;
    $("brainFill").style.width = pct + "%";
    $("brainCount").textContent = knownCount + " of " + state.topic.ideas.length + " ideas · " + pct + "%";
    $("brainBarWrap").setAttribute("aria-valuenow", String(pct));
    $("statCoverage").textContent = pct + "%";
    var remaining = state.topic.ideas.length - knownCount;
    var brainNote;
    if (pct >= 100) brainNote = "🌟 Nova can explain the whole topic — because of you.";
    else if (knownCount === 0) brainNote = "Every teacher starts at zero 🌱 One idea is a brilliant start — try a starter below.";
    else if (knownCount === 1) brainNote = "🎉 First idea landed! That is the hardest step — done.";
    else if (pct >= 50) brainNote = "More than halfway — look at that brain map fill up!";
    else brainNote = "Lovely progress — " + remaining + (remaining === 1 ? " tiny step" : " tiny steps") + " to go. One at a time, no rush.";
    var bn = $("brainNote"); if (bn) bn.textContent = brainNote;
    return pct;
  }

  /* Source reader */
  var sourcePlain = false;
  var reading = { active: false, timer: null, idx: 0, sentences: [] };
  function currentSourceText() {
    return sourcePlain ? Engine.simplifyText(state.topic.source) : state.topic.source;
  }
  function renderSource() {
    var box = $("sourceText");
    box.innerHTML = "";
    var plain = sourcePlain ? Engine.simplifyText(state.topic.source) : state.topic.source;
    Engine.splitSentences(plain).forEach(function (sent) {
      var span = document.createElement("span");
      span.className = "sent";
      span.textContent = sent + " ";
      box.appendChild(span);
    });
    var gl = $("glossaryList");
    gl.innerHTML = "";
    if (state.topic.glossary && state.topic.glossary.length && !box.hidden) {
      state.topic.glossary.forEach(function (pair) {
        var dt = document.createElement("dt"); dt.textContent = pair[0];
        var dd = document.createElement("dd"); dd.textContent = pair[1];
        gl.appendChild(dt); gl.appendChild(dd);
      });
    }
  }
  function stopReading() {
    reading.active = false;
    if (reading.timer) { clearTimeout(reading.timer); reading.timer = null; }
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    document.querySelectorAll("#sourceText .sent.active").forEach(function (el) { el.classList.remove("active"); });
    $("listenBtn").hidden = false;
    $("stopListenBtn").hidden = true;
  }
  function listenToSource() {
    if (!state) return;
    stopReading();
    var spans = Array.prototype.slice.call(document.querySelectorAll("#sourceText .sent"));
    if (!spans.length) return;
    reading.active = true;
    $("listenBtn").hidden = true;
    $("stopListenBtn").hidden = false;
    var i = 0;
    function next() {
      if (!reading.active) return;
      spans.forEach(function (el) { el.classList.remove("active"); });
      if (i >= spans.length) { stopReading(); return; }
      var span = spans[i++];
      span.classList.add("active");
      span.scrollIntoView({ block: "nearest", behavior: settings.calm ? "auto" : "smooth" });
      var text = span.textContent.trim();
      if ("speechSynthesis" in window) {
        speak(text, function () { reading.timer = setTimeout(next, 180); }, true);
      } else {
        reading.timer = setTimeout(next, Math.max(1600, text.length * 65));
      }
    }
    if (!("speechSynthesis" in window)) {
      toast("Read-aloud needs Chrome, Edge or Safari — the highlighting still works here.");
    }
    next();
  }

  /* Chat */
  function scrollChat() {
    var sc = $("chatScroll");
    sc.scrollTop = sc.scrollHeight;
  }
  function addMessage(who, text, opts) {
    opts = opts || {};
    var wrap = document.createElement("div");
    wrap.className = "msg " + (who === "nova" ? "msg-nova" : "msg-student");
    var av = document.createElement("div");
    av.className = "avatar";
    av.setAttribute("aria-hidden", "true");
    av.innerHTML = who === "nova"
      ? '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="32" rx="24" ry="22" fill="#E4572E" stroke="#221A15" stroke-width="2.5"/><circle cx="22" cy="29" r="4.5" fill="#fff"/><circle cx="23" cy="30" r="2.2" fill="#221A15"/><circle cx="38" cy="29" r="4.5" fill="#fff"/><circle cx="39" cy="30" r="2.2" fill="#221A15"/><path d="M24 40 q6 5 12 0" fill="none" stroke="#221A15" stroke-width="2.5" stroke-linecap="round"/></svg>'
      : '<span style="font-size:1.6rem" aria-hidden="true">🧑‍🎓</span>';
    var body = document.createElement("div");
    var whoEl = document.createElement("div");
    whoEl.className = "msg-who";
    whoEl.textContent = who === "nova" ? "Nova" : "You";
    var bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.textContent = text;
    body.appendChild(whoEl);
    body.appendChild(bubble);
    if (who === "nova" && settings.voice && "speechSynthesis" in window) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "msg-speak";
      btn.textContent = "🔊 Hear Nova again";
      btn.setAttribute("aria-label", "Read this message aloud");
      btn.addEventListener("click", function () { speak(text, null, true); });
      body.appendChild(btn);
    }
    wrap.appendChild(av);
    wrap.appendChild(body);
    $("chatScroll").appendChild(wrap);
    scrollChat();
    return wrap;
  }

  function novaSay(text, stateName, speakIt) {
    clearTimeout(thinkingTimer);
    setNovaState("state-thinking");
    thinkingTimer = setTimeout(function () {
      setNovaState(stateName || "state-idle");
      addMessage("nova", text);
      if (speakIt !== false) speak(text);
    }, settings.calm ? 250 : 750);
  }

  function firstMissing() {
    for (var i = 0; i < state.topic.ideas.length; i++) {
      if (!state.knownIds[state.topic.ideas[i].id]) return state.topic.ideas[i];
    }
    return null;
  }

  function startTeach(topic, opts) {
    opts = opts || {};
    stopSpeaking();
    stopTimer();
    sourcePlain = false;
    $("plainToggleBtn").setAttribute("aria-pressed", "false");
    state = {
      topic: topic,
      studentText: "",
      knownIds: {},
      targetId: topic.ideas[0] ? topic.ideas[0].id : null,
      startedAt: Date.now(),
      goalMin: 6,
      energy: null,
      breakShown: false,
      confusedSeen: [],
      sessionId: null,
      isCustom: topic.id.indexOf("custom") === 0 || !topic.glossary,
      finishedOnce: false,
      firstSendDone: false,
      helpUsed: 0,
      milestones: {}
    };
    document.title = "Teaching Nova: " + topic.title + " · TeachLoop";

    $("teachTopicTitle").textContent = "Teach Nova: " + topic.title;
    $("teachTopicLine").textContent = topic.subject + " · " + topic.ideas.length + " key ideas · scored on your device · voice uses your browser's speech service";
    $("chatScroll").innerHTML = "";
    $("teachInput").value = "";
    $("reflectInput").value = "";
    $("reportPanel").hidden = true;
    $("liveCoverage").hidden = true;
    $("timerChip").textContent = "⏱ 0:00";
    $("goalChip").textContent = "Goal: 6 min";
    $("goalChip").classList.remove("warn");
    $("sourceText").hidden = true;
    $("glossaryList").hidden = true;
    $("energyPanel").hidden = false;
    document.querySelectorAll("[data-energy]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    $("energyNote").textContent = "Nova adapts the session to you. There's no wrong answer — this is never tested, and you can pause anytime.";

    if (topic.glossary && topic.glossary.length) $("glossaryList").hidden = true;
    renderSource();
    renderBrain();
    showTeach();
    startTimer();

    var intro;
    if (opts.isReteach && opts.gaps && opts.gaps.length) {
      intro = "You're back — so good to see you! I forgot a few bits overnight (that's normal — re-teaching is how it sticks). " +
        "Let's do just these next steps first: " + opts.gaps.join(", ") +
        ". Tiny steps, your own words — and starter sentences are waiting below if the blank page feels hard.";
    } else {
      intro = "Hi, I'm Nova — I know nothing about " + topic.title +
        " yet, and that's exciting, not scary! You don't need perfect words: one sentence is a perfect start. " +
        "Pick your energy above whenever you're ready, then teach me in your own words. Stuck? Tap a starter, an example, or words that might help — asking is part of learning, not cheating. I'll celebrate every idea you land.";
    }
    setTimeout(function () { novaSay(intro, "state-idle", false); }, 350);
    if (window.innerWidth > 760) setTimeout(function () { $("teachInput").focus(); }, 500);
  }

  var ACK_FALLBACK = [
    "Okay… I'm writing that down in my brain. What else?",
    "Hmm, tell me more — I want to picture it properly.",
    "Got some of that! Keep going, you're doing great.",
    "Interesting… and then what?"
  ];
  var ackIdx = 0;

  /* Friendly scaffolds: starters, examples, word banks, and hearing the learner. */
  var HELP_STOP = { the:1, a:1, an:1, and:1, or:1, of:1, to:1, in:1, is:1, are:1, it:1, this:1, that:1, with:1, from:1, for:1, on:1, as:1, at:1, by:1, you:1, your:1, we:1, they:1, have:1, has:1, had:1, was:1, were:1, will:1, would:1, can:1, could:1, do:1, does:1, then:1, than:1, so:1, because:1, when:1, where:1, who:1, what:1, how:1, why:1, not:1, no:1, but:1, if:1, into:1, which:1, about:1, there:1, here:1, their:1, them:1, they:1 };
  function distinctiveWords(text) {
    var seen = {}, out = [];
    (text.toLowerCase().match(/[a-z][a-z'-]+/g) || []).forEach(function (w) {
      if (w.length >= 4 && !HELP_STOP[w] && !seen[w]) { seen[w] = 1; out.push(w); }
    });
    return out.slice(0, 3);
  }
  function nearMissIdea(text, missing) {
    if (!missing || !missing.length) return null;
    var stemSet = {};
    (text.toLowerCase().match(/[a-z0-9][a-z0-9\/'-]*/g) || []).forEach(function (w) { stemSet[Engine.stem(w)] = 1; });
    var best = null, bestScore = 0;
    missing.forEach(function (idea) {
      (idea.keywords || []).forEach(function (kw) {
        var parts = (kw.toLowerCase().match(/[a-z0-9][a-z0-9\/'-]*/g) || []).map(Engine.stem).filter(function (s) { return s.length > 2; });
        if (!parts.length) return;
        var hits = 0;
        parts.forEach(function (p) { if (stemSet[p]) hits++; });
        var score = hits / parts.length;
        if (score > bestScore) { bestScore = score; best = idea; }
      });
    });
    return bestScore >= 0.5 ? best : null;
  }
  function starterForIdea(idea) {
    return idea.starter || ("One important idea is \"" + idea.label + "\" — that means ___ because ___.");
  }
  function exampleForIdea(idea) {
    return idea.example || sourceSentenceFor(idea) || ("Try teaching \"" + idea.label + "\" with a real-life example — your own example counts double.");
  }
  function wordBankForIdea(idea) {
    var seen = {}, out = [];
    (idea.keywords || []).forEach(function (kw) {
      kw.toLowerCase().split(/[^a-z0-9\/-]+/).forEach(function (w) {
        if (w.length > 2 && !HELP_STOP[w] && !seen[w]) { seen[w] = 1; out.push(w); }
      });
    });
    return out.slice(0, 8);
  }
  function insertIntoTeach(text) {
    var box = $("teachInput");
    box.value = box.value.trim() ? box.value.trim() + " " + text : text;
    box.focus();
    try { box.setSelectionRange(box.value.length, box.value.length); } catch (e) {}
  }

  function sendTeach() {
    if (!state) return;
    var text = $("teachInput").value.trim();
    if (!text) { toast("Type or speak your teaching first — even one sentence counts."); $("teachInput").focus(); return; }
    if (recognising && recognition) { try { recognition.stop(); } catch (e) {} }
    stopSpeaking();

    addMessage("student", text);
    $("teachInput").value = "";
    state.studentText = (state.studentText + " " + text).trim();
    $("reportPanel").hidden = true;

    var beforeKnown = Object.keys(state.knownIds).length;
    var analysis = Engine.analyseTeach(state.studentText, state.topic.ideas, state.topic);
    var newly = [];
    analysis.matched.forEach(function (idea) {
      if (!state.knownIds[idea.id]) { state.knownIds[idea.id] = true; newly.push(idea); }
    });

    /* Misconception check on just this message — a misconception sentence
       earns no brain-map credit (engine also excludes it from analysis). */
    var misc = Engine.misconceptionHit(state.topic, text);
    if (misc && newly.length) {
      newly.forEach(function (idea) { delete state.knownIds[idea.id]; });
      newly = [];
    }
    if (misc && state.confusedSeen.indexOf(misc) === -1) state.confusedSeen.push(misc);

    state.targetId = null;
    var missing = firstMissing();
    if (missing) state.targetId = missing.id;
    var pct = renderBrain(newly.map(function (i) { return i.id; }));

    var learnedNote = newly.length
      ? "Nova learned: " + newly.map(function (i) { return i.label; }).join(" · ")
      : null;
    var live = $("liveCoverage");
    live.hidden = false;
    if (pct >= 100) live.textContent = "🌟 Nova knows it all — you taught every idea!";
    else if (learnedNote) live.textContent = "🧠 " + learnedNote + " ✓ · Next tiny step: " + (missing ? missing.label : "a great example");
    else live.textContent = "💬 Heard you, keep going — " + pct + "% mapped · Next tiny step: " + (missing ? missing.label : "a great example") + " (starter buttons can help)";

    /* Compose Nova's reply */
    var reply, novaState = "state-listening";
    var isFirstSend = !state.firstSendDone;
    state.firstSendDone = true;
    var msgWords = text.split(/\s+/).filter(Boolean).length;
    if (misc) {
      novaState = "state-confused";
      reply = "Ooh, brave guess — I love that you tried it! " + misc;
      if (missing) reply += " " + missing.followUp;
    } else if (newly.length) {
      novaState = "state-happy";
      var idea = newly[newly.length - 1];
      reply = (isFirstSend ? "What a great first teach! 🎉 " : "") + (idea.ack || ("Oh! So " + idea.label.toLowerCase() + " — got it!"));
      if (missing) reply += " " + missing.followUp;
      else reply += " I think you've taught me the whole thing! Hit “Show me what I taught” whenever you're ready — or add a great example if you want to stretch it.";
    } else if (analysis.coverage >= 100) {
      novaState = "state-happy";
      reply = "That's the whole topic in my brain now — because of you! Hit “Show me what I taught” for your Teach Score!";
    } else {
      reply = (isFirstSend ? "Brave first teaching! 🎉 " : "") + ACK_FALLBACK[ackIdx++ % ACK_FALLBACK.length];
      var heard = distinctiveWords(text);
      var near = nearMissIdea(text, analysis.missing);
      if (heard.length && msgWords >= 8) reply += " I heard you mention “" + heard.join("”, “") + "” — you're thinking out loud, and that counts.";
      if (near) reply += " You're circling “" + near.label + "” — tell me a bit more about that bit, in any words at all, and watch it click.";
      else if (missing && state.studentText.split(/\s+/).length > 60) {
        reply += " I'm still fuzzy on " + missing.label.toLowerCase() + " — " + missing.followUp;
      }
    }
    if (Object.keys(state.knownIds).length > beforeKnown && !misc) novaState = "state-happy";
    novaSay(reply, novaState, true);

    var knownNow = Object.keys(state.knownIds).length;
    if (newly.length && knownNow === 1) {
      setTimeout(function () { toast("🎉 First idea in Nova's brain — because you explained it!"); }, 900);
    } else if (newly.length && pct >= 50 && pct < 100 && !state.milestones.halfway) {
      state.milestones.halfway = true;
      setTimeout(function () { toast("🌟 Halfway there — look at that brain map fill up because of you!"); }, 900);
    }
    if (pct >= 100) {
      setTimeout(function () { toast("🎉 Nova can explain the whole topic — try “Show me what I taught”."); }, 1400);
    }
  }

  function sourceSentenceFor(idea) {
    if (!state || !idea) return null;
    var sents = Engine.splitSentences(state.topic.source);
    var stems = {};
    (idea.keywords.join(" ")).toLowerCase().split(/[^a-z0-9]+/).forEach(function (w) { if (w.length > 2) stems[w] = 1; });
    for (var i = 0; i < sents.length; i++) {
      var words = sents[i].toLowerCase().split(/[^a-z0-9]+/);
      var hits = 0;
      words.forEach(function (w) { if (stems[w]) hits++; });
      if (hits >= 1) return Engine.simplifySentence(sents[i]);
    }
    return null;
  }

  function giveHint() {
    if (!state) return;
    var missing = firstMissing();
    if (!missing) {
      novaSay("You've taught me everything already — no hint needed! 🌟 Hit “Show me what I taught” for your Teach Score, or teach me a real-life example to stretch your Clarity score.", "state-happy");
      return;
    }
    var sent = sourceSentenceFor(missing);
    var msg = "No worries — stuck is where learning happens 🌱 I'm missing this idea: “" + missing.label + "”. " + missing.hint;
    if (sent) msg += " Your notes say: “" + sent + "”";
    msg += " Now try it in your own words — roughly is fine, roughly still counts. The starter button below can help you begin.";
    novaSay(msg, "state-thinking");
  }

  function connectionsScore(analysis) {
    /* Connectors seen while teaching: favour several distinct links. */
    return Math.min(100, analysis.connectors * 16);
  }

  function finishTeach(autoSavePartial) {
    if (!state) return;
    if (!state.studentText.trim()) {
      toast("Teach Nova one sentence first — even a half-finished starter counts 🌱");
      $("teachInput").focus();
      return;
    }
    stopSpeaking();
    var analysis = Engine.analyseTeach(state.studentText, state.topic.ideas, state.topic);
    analysis.matched.forEach(function (idea) { state.knownIds[idea.id] = true; });
    state.targetId = null;
    renderBrain();

    var conn = connectionsScore(analysis);
    var summary;
    if (analysis.coverage >= 100) summary = "Nova can explain the whole topic back — and you taught every bit of it. That's real understanding. 🌟 Re-teach for 2 minutes tomorrow and watch it lock in for good.";
    else if (analysis.coverage >= 60) summary = "Look at that brain map fill up! Most ideas landed because you explained them yourself. The next steps below are small — one at a time, whenever you're ready.";
    else if (analysis.coverage >= 30) summary = "A real foundation is built 🌱 Nova has the outline because of your teaching. Add the next steps below whenever you're ready — a few minutes tomorrow works wonders.";
    else summary = "You started — and starting is genuinely the hardest part. Done! 🌿 Nova caught the beginnings. Try “Teach my next steps” — one tiny idea at a time, with starters Nova will happily give you.";

    $("reportSummary").textContent = summary + " Scores are worked out on your device by the TeachLoop engine — it listens for ideas and links, not exact wording.";
    $("scoreCoverage").textContent = analysis.coverage + "%";
    $("scoreCoverageNote").textContent = analysis.matched.length + " of " + analysis.ideasTotal + " ideas taught";
    $("scoreClarity").textContent = analysis.clarity;
    $("scoreClarityNote").textContent = analysis.sentences + " sentences · " + analysis.words + " words" + (analysis.filler ? " · filler trimmed" : "");
    $("scoreConnection").textContent = conn;
    $("scoreConnectionNote").textContent = analysis.connectors > 0
      ? analysis.connectors + (analysis.connectors === 1 ? " linking phrase" : " linking phrases") + " (because, so, for example…)"
      : "none yet — one little “because…” gets you started";
    requestAnimationFrame(function () {
      $("barCoverage").style.width = analysis.coverage + "%";
      $("barClarity").style.width = analysis.clarity + "%";
      $("barConnection").style.width = conn + "%";
    });

    var gapsEl = $("reportGaps");
    gapsEl.innerHTML = "";
    if (!analysis.missing.length) {
      $("reportGapsWrap").style.display = "none";
      $("retryGapsBtn").hidden = true;
    } else {
      $("reportGapsWrap").style.display = "";
      $("retryGapsBtn").hidden = false;
      analysis.missing.forEach(function (idea) {
        var li = document.createElement("li");
        li.innerHTML = "<span aria-hidden=\"true\">🌱</span><span><strong></strong><br><small></small></span>";
        li.querySelector("strong").textContent = idea.label;
        li.querySelector("small").textContent = idea.hint || "";
        gapsEl.appendChild(li);
      });
    }

    var conf = $("reportConfused");
    if (state.confusedSeen.length) {
      conf.hidden = false;
      conf.innerHTML = "";
      var strong = document.createElement("strong");
      strong.textContent = "You bravely explored a tricky spot — let's untangle it together:";
      conf.appendChild(strong);
      state.confusedSeen.forEach(function (m) {
        var p = document.createElement("p");
        p.style.margin = ".4rem 0 0";
        p.textContent = "“" + m + "”";
        conf.appendChild(p);
      });
    } else {
      conf.hidden = true;
    }

    /* Effort first — name what the learner actually did, before any numbers. */
    var effort = [], elapsedSec = Math.max(1, Math.floor((Date.now() - state.startedAt) / 1000));
    if (analysis.matched.length) {
      effort.push("You taught Nova " + analysis.matched.length + " idea" + (analysis.matched.length === 1 ? "" : "s") + ": " + analysis.matched.map(function (i) { return i.label; }).join(", ") + ".");
    } else {
      effort.push("You wrote " + analysis.words + " words and took the bravest step of all: starting. 🌱");
    }
    effort.push("You explained in " + analysis.sentences + " sentence" + (analysis.sentences === 1 ? "" : "s") + " over " + fmtTime(elapsedSec) + " — that practice is what makes it stick tomorrow.");
    if (analysis.connectors > 0) effort.push("You linked ideas together " + analysis.connectors + " time" + (analysis.connectors === 1 ? "" : "s") + " with words like “because” or “for example” — that's real explaining.");
    else effort.push("Next level-up, whenever you fancy: add one little “because…” — an instant clarity boost.");
    if (state.confusedSeen.length) effort.push("You explored a tricky spot Nova was tangled on — finding tangles is learning, bravely done.");
    if (state.helpUsed) effort.push("You asked Nova for help " + state.helpUsed + " time" + (state.helpUsed === 1 ? "" : "s") + " — knowing when to ask is a brilliant learning skill.");
    var effortList = $("effortList");
    effortList.innerHTML = "";
    effort.forEach(function (item) { var li = document.createElement("li"); li.textContent = item; effortList.appendChild(li); });

    /* Persist session */
    var sess = {
      id: state.sessionId || ("s" + Date.now()),
      topicId: state.topic.id,
      title: state.topic.title,
      coverage: analysis.coverage,
      clarity: analysis.clarity,
      gaps: analysis.missing.map(function (i) { return i.label; }),
      taught: analysis.matched.length,
      ideasTotal: analysis.ideasTotal,
      reflection: $("reflectInput").value.trim(),
      ts: state.sessionId ? (loadSessions().filter(function (s) { return s.id === state.sessionId; })[0] || {}).ts || Date.now() : Date.now(),
      customSource: state.isCustom ? state.topic.source : null
    };
    state.sessionId = sess.id;
    state.finishedOnce = true;
    upsertSession(sess);
    renderReturns();

    var panel = $("reportPanel");
    panel.hidden = false;
    panel.scrollIntoView({ behavior: settings.calm ? "auto" : "smooth", block: "start" });
    setTimeout(function () { panel.focus({ preventScroll: true }); }, 400);

    if (analysis.coverage >= 100) setNovaState("state-happy");
    if (!autoSavePartial) toast("Teach Score saved to Nova's memory ✓");
  }

  function savePartialIfWorthIt() {
    if (!state || state.finishedOnce) return;
    var words = state.studentText.split(/\s+/).filter(Boolean).length;
    if (words < 5) return; /* was 25 — the 'progress saves itself' promise is now true */
    var analysis = Engine.analyseTeach(state.studentText, state.topic.ideas, state.topic);
    var pid = state.sessionId || ("s" + Date.now());
    state.sessionId = pid; /* reuse one id so partial + finish don't duplicate */
    upsertSession({
      id: pid, topicId: state.topic.id, title: state.topic.title,
      coverage: analysis.coverage, clarity: analysis.clarity,
      gaps: analysis.missing.map(function (i) { return i.label; }),
      taught: analysis.matched.length,
      ideasTotal: analysis.ideasTotal,
      reflection: "", ts: (loadSessions().filter(function (s) { return s.id === pid; })[0] || {}).ts || Date.now(),
      customSource: state.isCustom ? state.topic.source : null
    });
    renderReturns();
  }

  /* ---------------- Breathing ---------------- */
  var breathTimer = null;
  function openBreathing() {
    breathReturnFocus = document.activeElement;
    $("breathModal").hidden = false;
    $("breathDoneBtn").focus();
    var circle = $("breathCircle");
    var countEl = $("breathCount");
    var breath = 0;
    function cycle() {
      if ($("breathModal").hidden) return;
      breath++;
      countEl.textContent = "Breath " + Math.min(breath, 3) + " of 3";
      circle.textContent = "Breathe in…";
      circle.classList.add("grow");
      breathTimer = setTimeout(function () {
        circle.textContent = "Let it out…";
        circle.classList.remove("grow");
        breathTimer = setTimeout(function () {
          if (breath >= 3) { closeBreathing(); toast("Reset done 🌿 Nova waited right here."); }
          else cycle();
        }, 4000);
      }, 4000);
    }
    clearTimeout(breathTimer);
    cycle();
  }
  var breathReturnFocus = null;
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !$("breathModal").hidden) { ev.preventDefault(); closeBreathing(); }
  });
  function closeBreathing() {
    clearTimeout(breathTimer);
    $("breathModal").hidden = true;
    $("breathCircle").classList.remove("grow");
    (breathReturnFocus || $("teachInput")).focus();
    breathReturnFocus = null;
  }
  $("breathDoneBtn").addEventListener("click", closeBreathing);
  $("reflectSuggestBtn").addEventListener("click", function () {
    if (!state) return;
    var missing = firstMissing();
    $("reflectInput").value = missing
      ? "Re-teach: " + missing.label + " — in my own words."
      : "Teach Nova a real-life example of " + state.topic.title + ".";
    toast("Filled in for you — tweak it any way you like 🌱");
    $("reflectInput").dispatchEvent(new Event("change"));
  });

  /* ---------------- Wiring ---------------- */
  $("sendBtn").addEventListener("click", sendTeach);
  $("sendBtn2").addEventListener("click", sendTeach);
  $("teachInput").addEventListener("keydown", function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); sendTeach(); }
  });
  $("hintBtn").addEventListener("click", giveHint);
  $("starterBtn").addEventListener("click", function () {
    if (!state) return;
    var missing = firstMissing();
    if (!missing) { novaSay("No starter needed — you have taught me everything! 🌟 Add a real-life example if you want to stretch.", "state-happy"); return; }
    state.helpUsed++;
    insertIntoTeach(starterForIdea(missing));
    novaSay("I popped a starter in the box for “" + missing.label + "” ✏️ Swap in your own words as you finish it — finishing a half-finished sentence is still teaching.", "state-listening", false);
  });
  $("exampleBtn").addEventListener("click", function () {
    if (!state) return;
    var missing = firstMissing();
    var idea = missing || state.topic.ideas[0];
    if (!idea) return;
    state.helpUsed++;
    novaSay("Here is a way someone might say “" + idea.label + "” — borrow the idea, then say it your way for double learning: “" + exampleForIdea(idea) + "”", "state-happy");
  });
  $("wordBankBtn").addEventListener("click", function () {
    if (!state) return;
    var missing = firstMissing();
    if (!missing) { novaSay("No word bank needed — you have taught me everything! 🌟", "state-happy"); return; }
    state.helpUsed++;
    var words = wordBankForIdea(missing);
    novaSay("Words that might help for “" + missing.label + "”: " + (words.length ? words.join(" · ") : "your own words") + ". Use any that fit — or none at all, your words are fine too. 🧩", "state-thinking");
  });
  $("breatherBtn").addEventListener("click", function () { if (state) openBreathing(); });
  $("finishBtn").addEventListener("click", function () { finishTeach(false); });
  $("reflectInput").addEventListener("change", function () {
    if (state && state.sessionId) {
      var list = loadSessions().map(function (s) {
        if (s.id === state.sessionId) s.reflection = $("reflectInput").value.trim();
        return s;
      });
      saveSessions(list); renderReturns();
    }
  });
  $("retryGapsBtn").addEventListener("click", function () {
    if (!state) return;
    var missing = firstMissing();
    $("reportPanel").hidden = true;
    state.targetId = missing ? missing.id : null;
    renderBrain();
    var msg = missing
      ? "Round two, tiny steps 🌱 Just the bits I'm still missing. First up: " + missing.label + ". " + missing.followUp + " Starter buttons are right below if you want one — asking counts."
      : "Nothing missing — teach me a real-life example to push your Clarity and Connection scores!";
    novaSay(msg, "state-listening");
    $("teachInput").focus();
    $("chatScroll").scrollTop = $("chatScroll").scrollHeight;
  });
  $("reportHomeBtn").addEventListener("click", function () { savePartialIfWorthIt(); showHome(); });
  $("leaveBtn").addEventListener("click", function (ev) {
    ev.preventDefault();
    savePartialIfWorthIt();
    showHome();
    toast("Saved — Nova will remember where you left off 🧠");
  });

  document.querySelectorAll("[data-energy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!state) return;
      var e = btn.getAttribute("data-energy");
      state.energy = e;
      document.querySelectorAll("[data-energy]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      var conf = {
        drained: { goal: 3, note: "Gentle round it is — 3 minutes, small steps, breaks whenever (the Breather button is always there). Nova's goal: just 2–3 ideas.", msg: "Thank you for telling me. We'll keep this one gentle and short — teach me just the first couple of ideas, then rest. Take a breather anytime, and stopping early still counts — progress saves itself. No pressure at all." },
        okay: { goal: 6, note: "A comfy 6-minute round. Aim to fill the brain map, then peek at your next steps.", msg: "Perfect, a comfy 6-minute round then. Teach me what you know — I'll keep track of every idea you cover. And if the blank page feels hard, tap a starter below — that's still teaching." },
        energised: { goal: 10, note: "Stretch round: full coverage, then teach examples and links ('because', 'for example') to max your scores.", msg: "Love the energy! Full round — and if you finish the ideas, throw in examples and 'because…' links to really stretch your scores." }
      }[e];
      state.goalMin = conf.goal;
      state.breakShown = false;
      $("goalChip").textContent = "Goal: " + conf.goal + " min";
      $("goalChip").classList.remove("warn");
      $("energyNote").textContent = conf.note;
      novaSay(conf.msg, "state-happy");
    });
  });

  $("sourceToggleBtn").addEventListener("click", function () {
    var box = $("sourceText");
    box.hidden = !box.hidden;
    $("glossaryList").hidden = box.hidden || !(state && state.topic.glossary && state.topic.glossary.length);
    if (!box.hidden) renderSource();
    else stopReading();
  });
  $("plainToggleBtn").addEventListener("click", function () {
    sourcePlain = !sourcePlain;
    this.setAttribute("aria-pressed", sourcePlain ? "true" : "false");
    if ($("sourceText").hidden) { $("sourceText").hidden = false; $("glossaryList").hidden = !(state.topic.glossary || []).length; }
    stopReading();
    renderSource();
    toast(sourcePlain ? "Plain-language version — shorter sentences, everyday words." : "Original text.");
  });
  $("listenBtn").addEventListener("click", function () {
    if ($("sourceText").hidden) { $("sourceText").hidden = false; renderSource(); }
    listenToSource();
  });
  $("stopListenBtn").addEventListener("click", stopReading);

  $("navHome").addEventListener("click", function () { savePartialIfWorthIt(); showHome(); });
  $("logoHome").addEventListener("click", function (ev) { ev.preventDefault(); savePartialIfWorthIt(); showHome(); });
  $("navReturns").addEventListener("click", function () {
    savePartialIfWorthIt(); showHome();
    setTimeout(function () { $("returnsSection").scrollIntoView({ behavior: settings.calm ? "auto" : "smooth" }); }, 80);
  });
  function goPickTopic() {
    if (!$("view-home").hidden) {
      $("topicsSection").scrollIntoView({ behavior: settings.calm ? "auto" : "smooth" });
    } else {
      savePartialIfWorthIt(); showHome();
      setTimeout(function () { $("topicsSection").scrollIntoView({ behavior: settings.calm ? "auto" : "smooth" }); }, 80);
    }
  }
  $("navStart").addEventListener("click", goPickTopic);
  $("heroStartBtn").addEventListener("click", goPickTopic);

  var SAMPLE =
    "The French Revolution began in 1789 because ordinary people in France were angry and suffering. Society was divided into three estates: the clergy and nobility paid almost no tax, while the Third Estate — everyone else, including farmers, workers and the middle class — paid heavy taxes and had few rights. Years of bad harvests made bread prices rise, so people went hungry. King Louis XVI called the Estates-General in 1789 to solve the crisis, but the Third Estate demanded a fairer voting system and declared itself the National Assembly. When the king tried to resist, Parisians stormed the Bastille prison on 14 July 1789. The revolutionaries soon abolished the privileges of the nobility and proclaimed the rights of citizens. Eventually the monarchy was overthrown and France became a republic, though the revolution turned violent during the Reign of Terror.";
  $("customSampleBtn").addEventListener("click", function () {
    $("customText").value = SAMPLE;
    $("customError").hidden = true;
    toast("Sample loaded — hit “Extract ideas & teach Nova”.");
  });
  $("customStartBtn").addEventListener("click", function () {
    var text = $("customText").value.trim();
    var err = $("customError");
    if (text.length < 120) {
      err.hidden = false;
      err.textContent = "Give Nova a bit more to work with — around two sentences is enough, a paragraph is ideal.";
      $("customText").focus();
      return;
    }
    /* Bound the work/storage a pasted blob can cause (the maxlength
       attribute alone does not constrain programmatically set values). */
    if (text.length > 20000) {
      err.hidden = false;
      err.textContent = "That's a lot of notes! Trim it to about 20,000 characters (a few pages) and Nova will happily teach from it.";
      $("customText").focus();
      return;
    }
    err.hidden = true;
    var ideas = Data.genericIdeasFromText(text);
    if (ideas.length < 2) {
      err.hidden = false;
      err.textContent = "Nova couldn't find clear key ideas in that text yet. Try a slightly longer paragraph.";
      return;
    }
    var firstWords = text.split(/\s+/).slice(0, 4).join(" ");
    startTeach({
      id: "custom-" + Date.now(),
      title: "Your notes: " + firstWords + "…",
      subject: "Your material · " + ideas.length + " ideas found",
      source: text,
      glossary: [],
      ideas: ideas,
      misconceptions: []
    }, {});
  });

  /* Hero Nova tip rotation */
  var heroTips = [
    '<strong>Nova:</strong> "Hi! I know absolutely nothing about photosynthesis yet. Teach me — and don\'t worry, I\'ll tell you exactly which bits I\'m still missing."',
    '<strong>Nova:</strong> "Is 1/4 bigger than 1/2? I heard 4 is bigger than 2… prove me wrong by teaching me!"',
    '<strong>Nova:</strong> "Don\'t worry about perfect sentences. Talk like you\'re helping a friend — I listen for the <em>ideas</em>."',
    '<strong>Nova:</strong> "Rereading feels like studying. Teaching me <em>is</em> studying — the gaps show up right away."',
    '<strong>Nova:</strong> "Blank page feeling hard? Tap a starter sentence — finishing a half-finished sentence is still teaching. Really."'
  ];
  var tipIdx = 0;
  setInterval(function () {
    if ($("view-home").hidden) return;
    tipIdx = (tipIdx + 1) % heroTips.length;
    $("heroNovaText").innerHTML = heroTips[tipIdx];
    setNovaState(tipIdx % 2 ? "state-listening" : "state-idle");
  }, 6500);

  /* Track hero statCoverage follows teach progress (reset on home if no session this visit) */
  var origRenderBrain = renderBrain;

  /* ---------------- Init ---------------- */
  applySettings();
  renderTopics();
  renderReturns();
  $("statCoverage").textContent = "0%";
})();
