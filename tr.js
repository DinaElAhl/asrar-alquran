// English and French text of the episode pages (summaries, titles, lessons, quizzes, self-check, surah facts).
// tr-en.js and tr-fr.js call TR_MERGE({pages: {N: {...}}, surahs: {name: {...}}}); a page with no translation stays in Arabic.
// The Quran text and surah names always stay in Arabic.
(function(){
  "use strict";
  const LANG = window.LANG || "ar";
  window.TRP = {};   // pages shown in the chosen language
  window.TRS = {};   // surahs whose facts are shown in the chosen language
  // lang and dir for a block of page content
  window.trAttr = p => window.TRP[p] ? `lang="${LANG}" dir="ltr"` : `lang="ar" dir="rtl"`;
  window.trSurah = s => window.TRS[s] ? `lang="${LANG}" dir="ltr"` : `lang="ar" dir="rtl"`;
  // keep Quran quotes ﴿…﴾ right to left inside translated text (input is already escaped)
  window.trQ = h => LANG === "ar" ? h : String(h).replace(/﴿[^﴾]*﴾/g, m => `<span class="qv" lang="ar" dir="rtl">${m}</span>`);
  window.TR_MERGE = function(D){
    const P = (D && D.pages) || {}, S = (D && D.surahs) || {};
    const SUM = window.SUMMARIES = window.SUMMARIES || {}, TIT = window.TITLES = window.TITLES || {};
    const LRN = window.LEARN || {}, REF = window.REFLECT || {}, SUR = window.SURAHS || {};
    Object.keys(P).forEach(k => {
      const x = P[k], p = Number(k); if (!x) return;
      if (x.s) SUM[p] = x.s;
      if (Array.isArray(x.t) && x.t.length === 2) TIT[p] = x.t;
      const L = LRN[p];
      if (L) {
        if (Array.isArray(x.w) && L.w && x.w.length === L.w.length) L.w = L.w.map((w, i) => [w[0], w[1], x.w[i] || w[2]]);
        ["r", "a", "l"].forEach(f => { if (x[f]) L[f] = x[f]; });
        if (Array.isArray(x.q) && L.q && x.q.length === L.q.length)
          L.q = L.q.map((q, i) => x.q[i] && Array.isArray(x.q[i][1]) && x.q[i][1].length === q[1].length ? [x.q[i][0], x.q[i][1], q[2]] : q);
      }
      if (Array.isArray(x.f) && REF[p] && x.f.length === REF[p].length) REF[p] = x.f;
      window.TRP[p] = 1;
    });
    Object.keys(S).forEach(n => {
      const s = SUR[n], x = S[n]; if (!s || !x) return;
      ["why", "other", "theme"].forEach(f => { if (x[f]) s[f] = x[f]; });
      if (Array.isArray(x.facts) && x.facts.length) s.facts = x.facts;
      window.TRS[n] = 1;
    });
  };
  if (LANG === "en" || LANG === "fr") document.write(`<script src="tr-${LANG}.js"><\/script>`);
})();
