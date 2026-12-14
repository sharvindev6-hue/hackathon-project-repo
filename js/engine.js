/* TeachLoop engine — 100% on-device text analysis.
   No API key, no server: judges (and students offline) always get a working demo.
   Honestly disclosed in the UI as the "TeachBack engine". */
(function () {
  "use strict";

  function stem(w) {
    w = w.toLowerCase();
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 6 && /ing$/.test(w)) w = w.slice(0, -3);
    else if (w.length > 5 && /ed$/.test(w)) w = w.slice(0, -2);
    if (w.length > 4 && /(ses|xes|zes|ches|shes)$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) w = w.slice(0, -1);
    if (w.length > 5 && /ly$/.test(w)) w = w.slice(0, -2);
    if (w.length > 4 && w[w.length - 1] === w[w.length - 2] && /[bcdfgjklmnpqrstvwxz]$/.test(w)) w = w.slice(0, -1);
    return w;
  }

  function normalise(text) {
    return " " + text.toLowerCase().replace(/[’']/g, "'") + " ";
  }

  function stemsOf(text) {
    return (text.toLowerCase().match(/[a-z0-9][a-z0-9\/'-]*/g) || []).map(stem);
  }

  function editDistance(a, b) {
    var m = a.length, n = b.length, prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur; cur = [];
    }
    return prev[n];
  }

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  /* Does the typed/spoken text teach this idea?
     Match = exact keyword phrase at word boundaries, OR most stems of a
     multi-word keyword, OR one distinctive (len>=4) stem, OR a close
     misspelling ("clorofil") of a long keyword. Short trivial keywords
     ("sun", "cool") only match as whole phrases, never substrings. */
  function ideaMatched(idea, rawText, stemSet) {
    var norm = normalise(rawText);
    var tokens = (rawText.toLowerCase().match(/[a-z][a-z'-]*/g) || []).map(stem);
    for (var i = 0; i < idea.keywords.length; i++) {
      var kw = idea.keywords[i].toLowerCase();
      var phrase = new RegExp("(^|[^a-z0-9])" + escapeRe(kw) + "([^a-z0-9]|$)");
      if (phrase.test(norm)) return true;
      var parts = stemsOf(kw).filter(function (s) { return s.length > 2; });
      if (!parts.length) continue;
      var hits = 0;
      parts.forEach(function (p) { if (stemSet[p]) hits++; });
      if (parts.length === 1 && hits === 1 && parts[0].length >= 4) return true;
      if (parts.length > 1 && hits / parts.length >= 0.6) return true;
      /* fuzzy: misspelled long keyword, e.g. clorofil/chlorophyll */
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        if (p.length < 8) continue;
        var tol = p.length >= 11 ? 2 : 1;
        for (var t = 0; t < tokens.length; t++) {
          if (Math.abs(tokens[t].length - p.length) <= tol && editDistance(tokens[t], p) <= tol) return true;
        }
      }
    }
    return false;
  }

  /* Misconception sentences earn no idea credit. (Whole-source pasting is
     handled in analyseTeach by capping coverage — short answers must reuse
     topic vocabulary, which is teaching, not copying.) */
  function creditedText(studentText, topic) {
    if (!topic || !topic.misconceptions) return studentText;
    return splitSentences(studentText).filter(function (sent) {
      return !misconceptionHit(topic, sent);
    }).join(" ");
  }

  var CONNECTORS = [
    "because", "so ", "therefore", "means", "that's why", "thats why",
    "for example", "like ", "such as", "first", "then", "next", "finally",
    "as a result", "in other words", "imagine", "think of it like"
  ];
  var FILLER = ["um", "uh", "stuff", "thing", "things", "whatever", "like,", "you know", "basically", "just"];

  function analyseTeach(studentText, ideas, topic) {
    var credited = creditedText(studentText, topic);
    var stemSet = {};
    stemsOf(credited).forEach(function (s) { stemSet[s] = 1; });
    var matched = [], missing = [];
    ideas.forEach(function (idea) {
      if (ideaMatched(idea, credited, stemSet)) matched.push(idea);
      else missing.push(idea);
    });

    var words = (studentText.match(/\S+/g) || []).length;
    var sentences = (studentText.match(/[.!?]+/g) || []).length || (words ? 1 : 0);
    var lower = " " + studentText.toLowerCase() + " ";
    var conn = 0;
    CONNECTORS.forEach(function (c) { if (lower.indexOf(c) > -1) { var idx = 0; while ((idx = lower.indexOf(c, idx)) > -1) { conn++; idx += c.length; } } });
    var filler = 0;
    FILLER.forEach(function (f) { if (lower.indexOf(" " + f + (f === "like," ? "" : " ")) > -1) filler++; });
    var avgLen = sentences ? words / sentences : 0;

    /* Clarity: transparent composite, shown to the student in the report. */
    var clarity = 0;
    if (words >= 25) clarity += 30; else if (words >= 10) clarity += 18; else if (words > 0) clarity += 8;
    if (sentences >= 4) clarity += 25; else if (sentences >= 2) clarity += 16; else if (sentences === 1) clarity += 8;
    var connScore = Math.min(30, conn * 10);
    clarity += connScore;
    if (avgLen >= 6 && avgLen <= 26) clarity += 15;
    else if (avgLen > 26) clarity += 6; /* run-on sentences hide ideas */
    clarity -= Math.min(20, filler * 5);
    clarity = Math.max(0, Math.min(100, Math.round(clarity)));
    /* Word soup with no taught ideas cannot score on form alone. */
    if (!matched.length) clarity = Math.min(clarity, 15);

    /* Anti-copy-paste: a long answer made mostly of source words is
       reading back, not teaching — cap coverage at 50%. */
    var coverage = ideas.length ? Math.round((matched.length / ideas.length) * 100) : 0;
    if (topic && topic.source && words >= 50) {
      var srcSet = {}; stemsOf(topic.source).forEach(function (s) { if (s.length > 2) srcSet[s] = 1; });
      var content = stemsOf(studentText).filter(function (s) { return s.length > 2; });
      var inSrc = 0; content.forEach(function (s) { if (srcSet[s]) inSrc++; });
      if (content.length && inSrc / content.length > 0.7) {
        coverage = Math.min(coverage, 50);
        matched = matched.slice(0, Math.ceil(ideas.length / 2));
        missing = ideas.filter(function (i) { return matched.indexOf(i) === -1; });
      }
    }
    return {
      matched: matched,
      missing: missing,
      coverage: coverage,
      words: words,
      sentences: sentences,
      connectors: conn,
      filler: filler,
      avgSentenceLength: Math.round(avgLen),
      clarity: clarity,
      ideasTotal: ideas.length
    };
  }

  function misconceptionHit(topic, studentText) {
    if (!topic || !topic.misconceptions) return null;
    for (var i = 0; i < topic.misconceptions.length; i++) {
      if (topic.misconceptions[i].pattern.test(studentText)) {
        return topic.misconceptions[i].nova;
      }
    }
    return null;
  }

  /* Plain-language version: split long sentences, swap formal words. */
  var PLAIN = [
    [/\butilis\w+\b/gi, "uses"], [/\butiliz\w+\b/gi, "uses"],
    [/\bapproximately\b/gi, "about"], [/\bconsequently\b/gi, "so"],
    [/\btherefore\b/gi, "so"], [/\bpurchased?\b/gi, "bought"],
    [/\bassist(s|ed)?\b/gi, "help"], [/\bcommence(s|d)?\b/gi, "start"],
    [/\bterminate(s|d)?\b/gi, "end"], [/\bsufficient\b/gi, "enough"],
    [/\binsufficient\b/gi, "not enough"], [/\bvarious\b/gi, "different"],
    [/\bnumerous\b/gi, "many"], [/\bobtain(s|ed)?\b/gi, "get"],
    [/\bprior to\b/gi, "before"], [/\binitially\b/gi, "at first"],
    [/\bconverts?\b/gi, "turns"], [/\babsorbs?\b/gi, "soaks up"],
    [/\bcontains?\b/gi, "has"], [/\brequires?\b/gi, "needs"],
    [/\bproduces?\b/gi, "makes"], [/\breleases?\b/gi, "lets out"],
    [/\boccurs?\b/gi, "happens"], [/\bthroughout\b/gi, "all over"],
    [/\bparticularly\b/gi, "especially"]
  ];

  function splitSentences(text) {
    return (text.match(/[^.!?]+[.!?]+["')]?|[^.!?]+$/g) || []).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function simplifySentence(sentence) {
    var s = sentence;
    PLAIN.forEach(function (pair) { s = s.replace(pair[0], pair[1]); });
    /* Break very long sentences at natural joints for easier reading. */
    if (s.split(/\s+/).length > 24) {
      s = s.replace(/;\s+/g, ". ").replace(/,\s+(and|but|which|while|because)\s+/gi, ". $1 ");
      s = s.charAt(0).toUpperCase() + s.slice(1);
    }
    return s;
  }

  function simplifyText(text) {
    return splitSentences(text).map(simplifySentence).join(" ");
  }

  var engine = {
    stem: stem,
    analyseTeach: analyseTeach,
    misconceptionHit: misconceptionHit,
    splitSentences: splitSentences,
    simplifyText: simplifyText,
    simplifySentence: simplifySentence
  };
  if (typeof window !== "undefined") window.TLEngine = engine;
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
})();
