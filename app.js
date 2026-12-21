(function(){
  // interface language (i18n.js); plain Arabic if that file is missing
  const T = window.T || ((s, v) => v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s);
  const LANG = window.LANG || "ar", LOCALE = window.LOCALE || "ar-EG";
  // translated page content (tr.js): lang/dir of a block, and Quran quotes kept right to left
  const TA = p => window.trAttr ? window.trAttr(p) : `lang="ar" dir="rtl"`, TS = s => window.trSurah ? window.trSurah(s) : `lang="ar" dir="rtl"`;
  const TQ = h => window.trQ ? window.trQ(h) : h;
  const EP = window.EPISODES || [];
  // PREVIEW_MODE is set only in the preview copy shown inside Claude, where outside videos, pictures and install can't run
  const PREVIEW = window.PREVIEW_MODE === true;
  const DONE_KEY = "asrar-progress-v1";      // { page: percent watched 0–100 }
  const TOTAL = 604;                          // pages in the mushaf
  const byPage = {};
  EP.forEach(([p,id,s,f,t]) => byPage[p] = {p, id, s, f, t});
  const surahs = [...new Set(EP.map(x => x[2]))];
  let done = {}, cur = null, onlyTodo = false, mode = "smart";
  try { done = JSON.parse(localStorage.getItem(DONE_KEY) || "{}") || {}; } catch(e){ done = {}; }
  // tells the optional online sync (sync.js) that something worth saving changed
  const changed = () => { try { document.dispatchEvent(new CustomEvent("asrar:changed")); } catch(e){} };
  const save = () => { try { localStorage.setItem(DONE_KEY, JSON.stringify(done)); } catch(e){} changed(); };
  const LS = {
    get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } },
    set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} if (k === NOTES_KEY || k === LAST_KEY || k === QUIZ_KEY) changed(); }
  };
  const CC_KEY = "asrar-cc", RATE_KEY = "asrar-rate", LAST_KEY = "asrar-last", NOTES_KEY = "asrar-notes", THEME_KEY = "asrar-theme", QUIZ_KEY = "asrar-quiz";
  const CC_LANGS = ["", "ar", "en", "fr", "ur", "id", "tr"], RATES = [0.75, 1, 1.25, 1.5, 2];
  let ccLang = LS.get(CC_KEY, ""); if (!CC_LANGS.includes(ccLang)) ccLang = "";
  let rate = Number(LS.get(RATE_KEY, 1)); if (!RATES.includes(rate)) rate = 1;
  let notes = LS.get(NOTES_KEY, {}); if (!notes || typeof notes !== "object" || Array.isArray(notes)) notes = {};
  // quick-check results: { page: best number of right answers out of 3 }
  let quiz = LS.get(QUIZ_KEY, {}); if (!quiz || typeof quiz !== "object" || Array.isArray(quiz)) quiz = {};
  const LEARN = () => window.LEARN || {};
  let onlySaved = false;
  const noteOf = p => notes[p] || null;
  const isSaved = p => !!(notes[p] && (notes[p].b || notes[p].n));
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const verses = e => !e.f && !e.t ? "" : (e.f === e.t ? T("آية {f}", {f: e.f}) : T("آيات {f} – {t}", {f: e.f, t: e.t}));
  const pctOf = p => Math.max(0, Math.min(100, Math.round(Number(done[p]) || 0)));

  // colour bands for watched percentage
  const BANDS = [
    {min: 100, c: "var(--b4)", ink: "#fff"},
    {min: 67,  c: "var(--b3)", ink: "#fff"},
    {min: 34,  c: "var(--b2)", ink: "#071b3a"},
    {min: 1,   c: "var(--b1)", ink: "#071b3a"}
  ];
  const band = pc => BANDS.find(b => pc >= b.min) || null;
  function tileStyle(pc){
    const b = band(pc);
    if (!b) return "";
    const ink = pc >= 50 ? b.ink : "var(--ink)";
    return `background:linear-gradient(to top,${b.c} ${pc}%,var(--sky) ${pc}%);color:${ink}`;
  }

  // surah dropdown
  $("sur").innerHTML = `<option value="">${T("كل السور")}</option>` + surahs.map(s => `<option value="${esc(s)}">${T("سورة {s}", {s: esc(s)})}</option>`).join("");

  function stats(){
    const n = EP.length;
    const sum = EP.reduce((a, x) => a + pctOf(x[0]), 0);
    const quran = Math.round(sum / TOTAL * 10) / 10;           // share of the whole mushaf
    const avg = n ? Math.round(sum / n) : 0;                     // share of the episodes out so far
    const full = EP.filter(x => pctOf(x[0]) >= 100).length;
    const started = EP.filter(x => pctOf(x[0]) > 0).length;
    $("fill").style.width = quran + "%";
    $("qpct").textContent = quran + "%";
    const qd = Object.keys(quiz).filter(k => byPage[k] && Number(quiz[k]) >= 0).length;
    $("count").textContent = T("{full} من {n} حلقة مكتملة", {full, n}) + (qd ? " · " + T("{q} اختبار مُنجز", {q: qd}) : "");
  }

  // ---------- text helpers: ignore harakat and Quranic marks, unify hamza / alef / ta marbuta / ya, accept Arabic digits ----------
  const MAPC = {"أ":"ا","إ":"ا","آ":"ا","ٱ":"ا","ى":"ي","ة":"ه","ؤ":"و","ئ":"ي"};
  const DROP = /[ؐ-ًؚ-ٰٟۖ-ۭـء]/;
  function nc(ch){
    if (DROP.test(ch)) return "";
    if (MAPC[ch]) return MAPC[ch];
    const c = ch.charCodeAt(0);
    if (c >= 0x0660 && c <= 0x0669) return String(c - 0x0660);
    if (c >= 0x06F0 && c <= 0x06F9) return String(c - 0x06F0);
    return ch.toLowerCase();
  }
  const norm = s => Array.from(String(s), nc).join("").replace(/[،؛؟.,;!?«»"()\[\]{}]/g, " ").replace(/\s+/g, " ").trim();
  const skel = s => s.replace(/ا/g, "").replace(/وو/g, "و").replace(/يي/g, "ي");
  const nameKey = s => norm(s).replace(/^ال/, "").replace(/\s+/g, "").replace(/^ال/, "");
  // surah names typed in Latin letters (English / French): "baqara", "Al-Maidah", "an nisa"
  const latKey = s => String(s).toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
  const latKeys = lat => { const full = latKey(lat), m = String(lat).match(/^[A-Za-z]{1,3}-(.+)$/); return m ? [full, latKey(m[1])] : [full]; };
  const latMatch = (lat, k) => !!lat && k.length >= 3 && latKeys(lat).some(x => x === k || x.startsWith(k));

  // what a typed query holds: numbers, words, and a hint word (page / verse)
  function parse(q){
    let t = norm(q);
    let kind = "";
    if (/(^|\s)(صفحه|page|pages|pg|p)(\s|$)/.test(t)) kind = "page";
    if (/(^|\s)(ايه|ايات|الايه|verse|verses|ayah|aya|ayat|verset|versets)(\s|$)/.test(t)) kind = kind || "ayah";
    t = t.replace(/(^|\s)(سوره|صفحه|ايه|ايات|الايه|رقم|surah|sura|surat|sourate|page|pages|pg|p|verse|verses|ayah|aya|ayat|verset|versets|number|no|numero|numéro|n°)(?=\s|$)/g, " ");
    const ref = t.match(/(\d+)\s*[:\/\-]\s*(\d+)/);
    t = t.replace(/[:\/\-]/g, " ").replace(/\s+/g, " ").trim();
    const parts = t.split(" ").filter(Boolean);
    const nums = parts.filter(x => /^\d+$/.test(x)).map(Number);
    const words = parts.filter(x => !/^\d+$/.test(x)).join(" ");
    return {nums, words, kind, ref: ref ? [Number(ref[1]), Number(ref[2])] : null};
  }
  const surahHas = (e, words) => {
    if (!words) return true;
    if (/[a-z]/i.test(words) && window.surahLatin) return latMatch(window.surahLatin(e.s), latKey(words));
    return nameKey(e.s).includes(nameKey(words));
  };

  // ---------- full Quran text (Tanzil), loaded the first time a smart search needs it ----------
  let Q = null, qLoading = null, qFailed = false;
  // well-known names of single verses (keys already normalised: no hamza, ة written ه)
  const FAMOUS = {"الكرسي":[2,255],"الدين":[2,282],"النور":[24,35],"السيف":[9,5],"الحجاب":[33,53],"المباهله":[3,61],"التطهير":[33,33]};
  const ALIAS = {"تبارك":67,"عم":78,"الم نشرح":94,"نشرح":94,"تبت":111,"الدهر":76,"بني اسرائيل":17,"المومن":40,"حم السجده":41,"الصمد":112};
  function prepQ(d){
    const v = []; let o = 0, pg = 1;
    d.counts.forEach((n, si) => {
      for (let a = 1; a <= n; a++) {
        o++;
        while (pg < TOTAL && d.pages[pg + 1] <= o) pg++;
        const t = d.text[o - 1], n1 = norm(t);
        v.push({s: si + 1, a, p: pg, t, n: n1, k: skel(n1)});
      }
    });
    const names = d.names.map((x, i) => ({i: i + 1, name: x, key: nameKey(x)}));
    Object.entries(ALIAS).forEach(([k, i]) => names.push({i, name: d.names[i - 1], key: nameKey(k)}));
    const first = {}; v.forEach((x, idx) => { if (x.a === 1) first[x.s] = idx; });
    return {v, names, first, counts: d.counts, pages: d.pages, bism: d.text[0], nameOf: i => d.names[i - 1]};
  }
  function loadQuran(){
    if (Q) return Promise.resolve(Q);
    if (window.QURAN_DATA) { Q = prepQ(window.QURAN_DATA); return Promise.resolve(Q); }
    if (!qLoading) qLoading = fetch("quran.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { Q = prepQ(d); qFailed = false; return Q; })
      .catch(err => { qLoading = null; qFailed = true; throw err; });
    return qLoading;
  }
  // which surah a group of words names (exact name first, then a name that starts with it)
  function findSurah(words){
    if (!Q || !words) return null;
    if (/[a-z]/i.test(words) && window.SURAH_LATIN) {
      const k = latKey(words), L2 = window.SURAH_LATIN;
      let i = L2.findIndex(x => latKeys(x).includes(k));
      if (i < 0) i = L2.findIndex(x => latMatch(x, k));
      return i < 0 ? null : (Q.names.find(x => x.i === i + 1) || null);
    }
    const k = nameKey(words);
    if (!k) return null;
    return Q.names.find(x => x.key === k) || (k.length >= 3 ? Q.names.find(x => x.key.startsWith(k)) : null) || null;
  }
  const verseAt = (s, a) => (Q && Q.first[s] != null && a >= 1 && a <= Q.counts[s - 1]) ? Q.v[Q.first[s] + a - 1] : null;

  // the smart search: verse reference, page number, surah name, or words from the verses
  const MAXV = 300;
  function smart(q){
    const out = {pages: [], surahs: [], verses: [], total: 0, msg: "", textHits: false};
    const {nums, words, kind, ref} = parse(q);
    if (!nums.length && !words) return out;
    const sel = $("sur").value;
    if (ref && !words) {                                   // 2:255
      const v = verseAt(ref[0], ref[1]);
      if (v) out.verses.push(v); else out.msg = T("لا توجد آية {a} في السورة رقم {s}", {a: ref[1], s: ref[0]});
      out.total = out.verses.length; return out;
    }
    let S = findSurah(words);
    if (!S && words && sel && mode === "ayah") S = findSurah(sel);
    if (!words && sel && nums.length && (mode === "ayah" || kind === "ayah")) S = findSurah(sel);
    if (S && nums.length) {                                // البقرة 255  /  255 البقرة
      const a = nums[0], b = nums[1] && nums[1] > a ? Math.min(nums[1], a + 40) : a;
      for (let i = a; i <= b; i++) { const v = verseAt(S.i, i); if (v) out.verses.push(v); }
      if (!out.verses.length) out.msg = T("سورة {s} {n} آية", {s: S.name, n: Q.counts[S.i - 1]});
      out.total = out.verses.length; return out;
    }
    if (!words) {                                          // a number alone
      const n = nums[0];
      if (mode === "ayah" || kind === "ayah") { out.msg = "ask-surah"; return out; }
      if (n >= 1 && n <= TOTAL) out.pages.push(n);
      else out.msg = T("المصحف {n} صفحة", {n: TOTAL});
      return out;
    }
    if (S && nameKey(words) === S.key) out.surahs.push(S);
    // words from the verses
    const toks = words.split(" ").filter(x => x.length >= 2 || /\d/.test(x));
    if (!toks.length) { out.total = 0; return out; }
    const phrase = toks.join(" ");
    let hits = [];
    const scan = (field, ts, ph) => {
      const exact = [], rest = [];
      for (const v of Q.v) {
        const h = v[field];
        if (!ts.every(t => h.includes(t))) continue;
        (h.includes(ph) ? exact : rest).push(v);
      }
      return exact.concat(rest);
    };
    hits = scan("n", toks, phrase);
    out.hl = toks;
    if (!hits.length) {                                    // famous verse names, e.g. آية الكرسي
      const fam = FAMOUS[words.replace(/^ايه /, "")];
      if (fam) { const v = verseAt(fam[0], fam[1]); if (v) { out.verses.push(v); out.total = 1; return out; } }
    }
    if (!hits.length) {                                    // drop a leading ال / و / ف / ب
      const st = toks.map(t => t.replace(/^(?:وال|فال|بال|ال|و(?=..))/, "")).filter(t => t.length >= 2);
      if (st.length && st.join(" ") !== phrase) { hits = scan("n", st, st.join(" ")); if (hits.length) out.hl = st; }
    }
    if (!hits.length) { const ks = toks.map(skel).filter(Boolean); if (ks.length) hits = scan("k", ks, ks.join(" ")); }
    out.textHits = true;
    out.total = hits.length;
    out.verses = hits.slice(0, MAXV);
    return out;
  }

  // mark the typed words inside a verse (the verse keeps all its marks)
  function highlight(text, q, hl){
    const toks = hl || parse(q).words.split(" ").filter(x => x.length >= 2);
    if (!toks.length) return esc(text);
    const chars = Array.from(text), nchars = [], map = [];
    chars.forEach((ch, i) => { const n = nc(ch); for (const c of n) { nchars.push(c); map.push(i); } });
    const ns = nchars.join(""), mark = new Array(chars.length).fill(false);
    toks.forEach(t => {
      let from = 0, at;
      while ((at = ns.indexOf(t, from)) !== -1) {
        const s0 = map[at], e0 = map[at + t.length - 1];
        let e1 = e0 + 1; while (e1 < chars.length && nc(chars[e1]) === "") e1++;
        for (let i = s0; i < e1; i++) mark[i] = true;
        from = at + t.length;
      }
    });
    let html = "", on = false;
    chars.forEach((ch, i) => { if (mark[i] && !on) { html += "<mark>"; on = true; } if (!mark[i] && on) { html += "</mark>"; on = false; } html += esc(ch); });
    return html + (on ? "</mark>" : "");
  }

  // ---------- episode search for the page and surah buttons ----------
  function matches(e, q){
    const {nums, words} = parse(q);
    if (!nums.length && !words) return true;
    if (mode === "page") return nums.length ? e.p === nums[0] : surahHas(e, words);
    return surahHas(e, words);
  }
  function results(q){
    return Object.values(byPage).filter(e => matches(e, q)).sort((a, b) => a.p - b.p).slice(0, 40);
  }
  function hint(q){
    const {nums} = parse(q);
    if (mode === "page" && nums.length) {
      const n = nums[0];
      if (n < 1 || n > TOTAL) return `<div class="empty"><b>${T("صفحة {n}", {n})}</b>${T("المصحف {n} صفحة", {n: TOTAL})}</div>`;
      if (!byPage[n]) return `<div class="empty"><b>${T("صفحة {n}", {n})}</b>${T("لا توجد لها حلقة بعد")}</div>`;
    }
    return "";
  }
  const usesText = () => mode === "smart" || mode === "ayah";
  let shown = 50, lastQ = "", hitPages = null;

  function epBadge(p){
    if (!byPage[p]) return `<span class="vno">${T("لا حلقة بعد")}</span>`;
    const pc = pctOf(p), b = band(pc);
    return pc ? `<span class="rpc" style="background:${b.c};color:${b.ink}">${pc}%</span>` : `<span class="vep">${T("▶ حلقة")}</span>`;
  }
  function epItem(e){
    return `
      <button class="ritem" data-p="${e.p}">
        <span class="rp">${e.p}</span>
        <span class="rt"><b>${T("سورة {s}", {s: esc(e.s)})}</b><small>${verses(e) || T("الآيات غير واضحة في العنوان")} · ${T("صفحة {n}", {n: e.p})}</small></span>
        ${epBadge(e.p).replace(`<span class="vep">${T("▶ حلقة")}</span>`, "")}
        <span class="rgo">›</span>
      </button>`;
  }
  function renderSmart(q){
    const box = $("res");
    if (!Q) {
      box.innerHTML = qFailed
        ? `<div class="empty"><b>${T("تعذّر تحميل نص المصحف")}</b>${T("تأكد من الاتصال بالإنترنت ثم اكتب مرة أخرى")}</div>`
        : `<div class="empty"><b>${T("جارٍ تحميل نص المصحف…")}</b></div>`;
      hitPages = null;
      loadQuran().then(() => { if ($("q").value.trim() === q) render(); }).catch(() => { if ($("q").value.trim() === q) renderResults(); });
      return;
    }
    const r = smart(q);
    hitPages = new Set([...r.pages, ...r.verses.map(v => v.p), ...r.surahs.flatMap(S => Object.values(byPage).filter(e => nameKey(e.s) === S.key || norm(e.s) === norm(S.name)).map(e => e.p))]);
    if (r.msg === "ask-surah") {
      const n = parse(q).nums[0];
      box.innerHTML = `<div class="empty"><b>${T("أي سورة؟")}</b>${T("اكتب اسم السورة مع رقم الآية، مثل: البقرة {n} أو 2:{n}، أو اختر السورة من القائمة", {n})}</div>`;
      return;
    }
    let h = "";
    r.pages.forEach(p => {
      const e = byPage[p];
      h += e ? epItem(e) : `<button class="ritem" data-p="${p}"><span class="rp">${p}</span><span class="rt"><b>${T("صفحة {n}", {n: p})}</b><small>${T("لا توجد لها حلقة بعد")}</small></span><span class="rgo">›</span></button>`;
    });
    r.surahs.forEach(S => {
      const v1 = Q.v[Q.first[S.i]], eps = Object.values(byPage).filter(e => norm(e.s) === norm(S.name));
      h += `<button class="ritem" data-p="${v1.p}"><span class="rp">${S.i}</span><span class="rt"><b>${T("سورة {s}", {s: esc(S.name)})}</b><small>${T("تبدأ من صفحة {p} · {n} آية · {e}", {p: v1.p, n: Q.counts[S.i - 1], e: eps.length ? T("{n} حلقة", {n: eps.length}) : T("لا حلقات بعد")})}</small></span><span class="rgo">›</span></button>`;
    });
    if (r.verses.length) {
      if (r.textHits) h += `<div class="rhead">${r.total > 1 ? T("{n} آية فيها “{w}”", {n: r.total, w: esc(parse(q).words)}) : T("آية واحدة فيها “{w}”", {w: esc(parse(q).words)})}</div>`;
      h += r.verses.slice(0, shown).map(v => `
      <button class="vitem" data-p="${v.p}">
        <span class="vref"><b>${esc(LANG !== "ar" && window.surahLatin && window.surahLatin(Q.nameOf(v.s)) ? window.surahLatin(Q.nameOf(v.s)) + " · " + Q.nameOf(v.s) : Q.nameOf(v.s))} ${v.a}</b><small>${T("صفحة {n}", {n: v.p})}</small>${epBadge(v.p)}</span>
        <span class="vtext">${r.textHits ? highlight(v.t, q, r.hl) : esc(v.t)}</span>
      </button>`).join("");
      if (r.verses.length > shown) h += `<button class="pill more" id="more">${T("عرض المزيد ({n})", {n: Math.min(r.verses.length, MAXV) - shown})}</button>`;
      if (r.total > MAXV && shown >= MAXV) h += `<div class="empty">${T("النتائج كثيرة: أضف كلمة أخرى لتضييق البحث")}</div>`;
    }
    if (!h) {
      box.innerHTML = `<div class="empty"><b>${T("لا توجد نتائج لـ “{q}”", {q: esc(q)})}</b>${r.msg ? esc(r.msg) : T("جرّب كلمة أخرى، أو رقم الآية مع اسم السورة مثل: الكهف 10")}</div>`;
      return;
    }
    box.innerHTML = `<div class="rlist">${h}</div>`;
  }
  function renderResults(){
    const q = $("q").value.trim();
    const box = $("res");
    if (q !== lastQ) { shown = 50; lastQ = q; }
    hitPages = null;
    if (!q) { box.innerHTML = ""; return; }
    if (usesText()) return renderSmart(q);
    const h = hint(q);
    if (h) { box.innerHTML = h; return; }
    const rs = results(q);
    if (!rs.length) {
      box.innerHTML = `<div class="empty"><b>${T("لا توجد نتائج لـ “{q}”", {q: esc(q)})}</b>${T("جرّب البحث الذكي، أو طريقة أخرى من الأزرار فوق")}</div>`;
      return;
    }
    box.innerHTML = `<div class="rlist">` + rs.map(epItem).join("") + `</div>`;
  }

  // episodes grouped by surah: each surah opens to its pages, with title, main idea and related pages in other surahs
  const TITLES = window.TITLES || {};
  const RELATED = window.RELATED || {};
  const OPEN_KEY = "asrar-open";
  let openS = LS.get(OPEN_KEY, null);
  if (!Array.isArray(openS)) openS = null;
  const SURS = [];
  for (let p = 1; p <= TOTAL; p++) {
    const e = byPage[p]; if (!e) continue;
    const last = SURS[SURS.length - 1];
    if (last && last[0] === e.s) last[1].push(p); else SURS.push([e.s, [p]]);
  }
  function ring(p, pc){
    const b = band(pc);
    return `<span class="ring" style="--p:${pc};--c:${b ? b.c : "var(--line)"}"><b>${p}</b></span>`;
  }
  function pagesWord(n){
    if (n === 1) return T("صفحة واحدة");
    if (n === 2) return T("صفحتان");
    if (n >= 3 && n <= 10) return T("{n} صفحات", {n});
    return T("{n} صفحة", {n});
  }
  function hiddenP(p){
    const e = byPage[p];
    const q = $("q").value.trim();
    const s = $("sur").value;
    if (s && e.s !== s && mode !== "ayah") return true;
    if (onlyTodo && pctOf(p) >= 100) return true;
    if (onlySaved && !isSaved(p)) return true;
    if (q) return usesText() ? !!(hitPages && !hitPages.has(p)) : !matches(e, q);
    return false;
  }
  function tileHTML(p){
    const e = byPage[p];
    const sv = isSaved(p), mark = sv ? `<span class="bm" aria-hidden="true">★</span>` : "", svL = sv ? T("، محفوظة") : "";
    const pc = pctOf(p), tt = TITLES[p], rel = RELATED[p] || [];
    const label = T("صفحة {p}، سورة {s}، شاهدت {pc}%{sv}", {p, s: esc(e.s), pc, sv: svL});
    const gs = gameStars(p);
    const where = `<span class="vtag">▶ ${T("فيديو")}</span>` + T("صفحة {p}", {p}) + (verses(e) ? " · " + verses(e) : "") + (gs ? ` · <span class="gst" aria-label="${T("{n} من 3 نجوم", {n: gs})}">${"★".repeat(gs)}<i>${"★".repeat(3 - gs)}</i></span>` : "");
    const main = tt
      ? `<strong>${esc(tt[0])}</strong><small class="idea">${esc(tt[1])}</small><small>${where}</small>`
      : `<strong>${T("صفحة {p}", {p})}</strong><small>${verses(e) || ""}</small>`;
    const relH = rel.length ? `<div class="rel"><span>🔗 ${T("مرتبطة بـ")}</span>` + rel.map(r =>
      `<button type="button" class="rl" data-p="${r[0]}" aria-label="${T("سورة {s}، صفحة {p}", {s: esc(r[1]), p: r[0]})}: ${esc(r[3])}"><b>${esc(r[1])}</b><span>${esc(r[3])}</span></button>`).join("") + `</div>` : "";
    const cls = ["t", "ep", "card", pc >= 100 ? "done" : ""].join(" ").trim();
    return `<div class="pg${hiddenP(p) ? " hide" : ""}" data-pg="${p}"><button class="${cls}" data-p="${p}" aria-label="${label}">${ring(p, pc)}<span class="ct">${main}</span>${pc ? `<em>${pc}%</em>` : ""}${mark}</button>${relH}</div>`;
  }
  // the self-test game (game.js) keeps its stars here; a surah challenge closes each surah's list
  const GAME_KEY = "asrar-game";
  const gameData = () => { const g = LS.get(GAME_KEY, {}); return g && typeof g === "object" ? g : {}; };
  const gameStars = p => { const x = (gameData().pages || {})[p]; return x ? Math.min(3, Number(x.s) || 0) : 0; };
  // a challenge after every 5 pages of a surah (a short last group joins the one before), and a bigger one at its end
  function groupsOf(pages){
    const g = [];
    for (let i = 0; i < pages.length; i += 5) g.push(pages.slice(i, i + 5));
    if (g.length > 1 && g[g.length - 1].length < 3) { const last = g.pop(); g[g.length - 1] = g[g.length - 1].concat(last); }
    return g.length > 1 ? g : [];
  }
  const starsHTML = x => { const s = x ? Math.min(3, Number(x.s) || 0) : 0; return s ? `<span class="gst">${"★".repeat(s)}<i>${"★".repeat(3 - s)}</i></span>` : ""; };
  function partHTML(name, ps){
    if (!ps.some(p => LEARN()[p])) return "";
    const a = ps[0], b = ps[ps.length - 1], x = (gameData().surah || {})[name + ":" + a + "-" + b];
    return `<button type="button" class="chal part" data-s="${esc(name)}" data-a="${a}" data-b="${b}"><strong>🎯 ${T("تحدي الصفحات {a} إلى {b}", {a, b})}</strong>`
      + `<small>${T("{n} سؤالًا من هذه الحلقات", {n: 20})}</small>${starsHTML(x)}</button>`;
  }
  function chalHTML(name, pages){
    const n = pages.filter(p => LEARN()[p]).length;
    if (!n) return "";
    return `<button type="button" class="chal" data-s="${esc(name)}"><strong>🏆 ${T("تحدي سورة {s}", {s: esc(name)})}</strong>`
      + `<small>${T("{n} سؤالًا من كل حلقات السورة", {n: Math.max(12, Math.min(30, n * 5))})}</small>${starsHTML((gameData().surah || {})[name])}</button>`;
  }
  function listHTML(name, pages){
    if (filtering()) return pages.map(tileHTML).join("") + chalHTML(name, pages);
    const ends = new Map(groupsOf(pages).map(g => [g[g.length - 1], g]));
    return pages.map(p => tileHTML(p) + (ends.has(p) ? partHTML(name, ends.get(p)) : "")).join("") + chalHTML(name, pages);
  }
  const filtering = () => !!($("q").value.trim() || onlyTodo || onlySaved || $("sur").value);
  function defaultOpen(){
    const p = Object.keys(byPage).map(Number).sort((a, b) => a - b).find(p => pctOf(p) < 100);
    return byPage[p || 1] ? byPage[p || 1].s : (SURS[0] && SURS[0][0]);
  }
  function render(){
    renderResults();          // works out which pages match first
    const f = filtering();
    const open = new Set(openS || [defaultOpen()]);
    let h = "";
    for (const [name, pages] of SURS) {
      const shown = pages.filter(p => !hiddenP(p)).length;
      const avg = Math.round(pages.reduce((a, p) => a + pctOf(p), 0) / pages.length);
      const isOpen = f ? shown > 0 : open.has(name);
      const b = band(avg);
      h += `<details class="sura${f && !shown ? " hide" : ""}" data-s="${esc(name)}"${isOpen ? " open" : ""}>` +
        `<summary><span class="ring sr" style="--p:${avg};--c:${b ? b.c : "var(--line)"}"><b>${avg}%</b></span>` +
        `<span class="st"><strong>${T("سورة {s}", {s: esc(name)})}</strong><small>${pagesWord(pages.length)}${f ? " · " + T("ظاهر {n}", {n: shown}) : ""}</small></span>` +
        `<span class="sx">${isOpen ? T("إخفاء") : T("عرض")}</span></summary>` +
        `<div class="pgs">${isOpen ? listHTML(name, pages) : ""}</div></details>`;
    }
    $("grid").innerHTML = h;
  }
  $("grid").addEventListener("toggle", ev => {
    const d = ev.target; if (!d.classList || !d.classList.contains("sura")) return;
    const name = d.dataset.s, pages = (SURS.find(x => esc(x[0]) === name) || [0, []])[1];
    const box = d.querySelector(".pgs");
    if (d.open && !box.innerHTML) box.innerHTML = listHTML(SURS.find(x => esc(x[0]) === name)[0], pages);
    d.querySelector(".sx").textContent = d.open ? T("إخفاء") : T("عرض");
    if (filtering()) return;
    const now = [...$("grid").querySelectorAll("details.sura[open]")].map(x => x.dataset.s);
    openS = SURS.map(x => x[0]).filter(n => now.includes(esc(n)));
    LS.set(OPEN_KEY, openS);
  }, true);
  function updateTile(p){
    const old = $("grid").querySelector(`[data-pg="${p}"]`);
    if (!old) return;
    const tmp = document.createElement("div"); tmp.innerHTML = tileHTML(p);
    old.replaceWith(tmp.firstElementChild);
  }

  // search mode buttons
  const PH = {
    smart: T("اكتب كلمة، أو جزءًا من آية، أو البقرة 255، أو 2:255"),
    page: T("رقم الصفحة (1 – 604)"),
    surah: T("اسم السورة (مثل: يوسف)"),
    ayah: T("السورة ورقم الآية، أو كلمات من الآية")
  };
  function setMode(m){
    mode = m;
    document.querySelectorAll("#modes button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m)));
    $("q").placeholder = PH[m];
    $("q").inputMode = m === "page" ? "numeric" : "text";
    if (usesText()) loadQuran().catch(() => {});
    render();
  }
  $("modes").addEventListener("click", ev => {
    const b = ev.target.closest("[data-m]"); if (!b) return;
    setMode(b.dataset.m); $("q").focus();
  });

  let lastFocus = null;
  function showSheet(id){
    if (!$(id).classList.contains("on")) lastFocus = document.activeElement;
    $("scrim").classList.add("on"); $(id).classList.add("on");
    if (id === "sheet") $(id).scrollTop = 0;
    const c = $(id).querySelector(".close"); if (c) c.focus({preventScroll:true});
    place();
  }
  const sheetOpen = () => $("sheet").classList.contains("on");

  // ---------- the episode plays inside the app ----------
  // YouTube's privacy-enhanced player, through its IFrame API so the app can read how far you've watched.
  // The player lives in its own floating box (#vp), never moved in the page, so it keeps playing:
  // it sits over the video space of its episode while that episode is open, and floats small in the corner otherwise.
  let yt = null, ytLoad = null, tick = null, playP = null;
  function loadYT(){
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytLoad) return ytLoad;
    ytLoad = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => { ytLoad = null; reject(new Error("api")); };
      document.head.appendChild(s);
      setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytLoad = null; reject(new Error("timeout")); } }, 10000);
    });
    return ytLoad;
  }
  function record(p, pc){
    // watching only ever raises the saved percentage; the buttons below can set any value
    pc = Math.round(pc);
    if (pc >= 95) pc = 100;                  // the last seconds are usually the end screen
    if (pc <= pctOf(p)) return;
    done[p] = pc; save(); stats(); updateTile(p);
    if (cur === p) renderPct(p);
  }
  function measure(){
    if (!yt || playP == null || typeof yt.getDuration !== "function") return;
    let d = 0, t = 0;
    try { d = yt.getDuration(); t = yt.getCurrentTime(); } catch(x){ return; }
    if (d > 0 && t >= 0) { record(playP, t / d * 100); saveLast(playP, t, d); }
  }

  // ---------- continue where you stopped ----------
  const fmt = t => { t = Math.max(0, Math.floor(t)); const m = Math.floor(t / 60), s = t % 60; return m + ":" + String(s).padStart(2, "0"); };
  const nextEp = p => { const i = EP.findIndex(x => x[0] === p); return i >= 0 && i + 1 < EP.length ? EP[i + 1][0] : null; };
  function saveLast(p, t, d){
    let last;
    if (d > 0 && t / d >= 0.95) { const n = nextEp(p); last = n ? {p: n, t: 0} : null; }   // finished: next time, the next episode
    else if (t >= 5) last = {p, t: Math.floor(t)};
    else return;
    const old = LS.get(LAST_KEY, null) || {};
    if ((old.p || null) === (last ? last.p : null) && (old.t || 0) === (last ? last.t : 0)) return;
    LS.set(LAST_KEY, Object.assign(last || {}, {at: Date.now()}));   // "at" lets two devices agree which is newer
    renderResume();
  }
  function getLast(){
    const l = LS.get(LAST_KEY, null);
    if (!l || typeof l !== "object" || !byPage[l.p]) return null;
    return {p: Number(l.p), t: Math.max(0, Number(l.t) || 0)};
  }
  function renderResume(){
    const l = getLast(), b = $("resume");
    if (!l || PREVIEW) { b.hidden = true; return; }
    const e = byPage[l.p];
    $("rT").textContent = l.t > 0 ? T("تابع من حيث توقفت") : T("الحلقة التالية");
    $("rS").textContent = T("سورة {s} · صفحة {p}", {s: e.s, p: l.p}) + (l.t > 0 ? T(" · من الدقيقة {t}", {t: fmt(l.t)}) : "");
    b.hidden = false;
  }
  $("resume").addEventListener("click", () => {
    const l = getLast(); if (!l) return;
    open(l.p);
    if (playP !== l.p) playVideo(l.t, l.p);
  });

  // ---------- open a page ----------
  function open(p){
    const e = byPage[p];
    if (!e && typeof window.openReader === "function") { window.openReader(p); return; }
    cur = p;
    $("sY").hidden = true;
    if (!e) {
      $("sT").textContent = T("صفحة {n}", {n: p}); $("sP").textContent = T("لا توجد حلقة لهذه الصفحة بعد.");
      $("player").style.display = "none"; $("pcts").parentElement.style.display = "none"; $("watched").hidden = true;
      $("ctls").hidden = true; $("vidL").hidden = true;
    } else {
      $("vidL").hidden = false; $("vidL").textContent = T("فيديو حلقة الصفحة {n}", {n: p});
      $("sT").textContent = T("سورة {s} · صفحة {p}", {s: e.s, p});
      $("sP").textContent = verses(e) || "";
      showPoster(e.id); $("player").style.display = "";
      $("pcts").parentElement.style.display = ""; $("watched").hidden = false;
      $("ctls").hidden = false;
      if (playP === p) $("sY").hidden = false;
      renderPct(p);
    }
    renderMine(p);
    $("play").hidden = !LEARN()[p];
    $("self").hidden = !(window.REFLECT || {})[p];
    if (briefOn) renderBrief(p);
    if (learnOn) renderLearn(p);
    setReading(reading);
    showSheet("sheet");
    syncButtons();
  }
  function showPoster(id){
    if (!PREVIEW) $("thumb").src = "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg";
    $("sW").hidden = false;
    $("sY").href = "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
  }
  function makeIframe(e, start){
    // our own iframe, so it always carries the permissions for picture-in-picture and full screen
    const f = document.createElement("iframe");
    let q = "?autoplay=1&playsinline=1&rel=0&modestbranding=1&hl=ar&enablejsapi=1";
    if (ccLang) q += "&cc_load_policy=1&cc_lang_pref=" + ccLang;
    if (start > 0) q += "&start=" + Math.floor(start);
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(e.id) + q + "&origin=" + encodeURIComponent(location.origin);
    f.title = T("سورة {s} · صفحة {p}", {s: e.s, p: e.p});
    f.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen; web-share");
    f.allowFullscreen = true;
    f.setAttribute("allowfullscreen", "");
    f.referrerPolicy = "strict-origin-when-cross-origin";
    $("vph").appendChild(f);
    return f;
  }
  function applyCaptions(pl){
    try {
      if (ccLang) { pl.loadModule("captions"); pl.setOption("captions", "track", {languageCode: ccLang}); }
      else pl.unloadModule("captions");
    } catch(x){}
  }
  function playVideo(start, page){
    if (page == null) page = cur;
    const e = byPage[page]; if (!e) return;
    if (playP != null) stopVideo();
    playP = page;
    $("mT").textContent = T("سورة {s} · صفحة {p}", {s: e.s, p: page});
    if (cur === page) $("sY").hidden = false;
    $("vp").hidden = false;
    if (PREVIEW) {
      const n = document.createElement("div");
      n.className = "pnote"; n.setAttribute("role", "status");
      n.textContent = "في النسخة النهائية تعمل الحلقة هنا داخل التطبيق وتُحسب نسبة المشاهدة تلقائيًا. المعاينة داخل Claude لا تسمح بتشغيل فيديو من موقع آخر.";
      $("vph").appendChild(n);
      place(); syncButtons();
      return;
    }
    const frame = makeIframe(e, start || 0);
    place(); syncButtons();
    loadYT().then(YT => {
      if (playP !== page || !frame.isConnected) return;
      yt = new YT.Player(frame, {
        events: {
          onReady: ev => {
            try { ev.target.playVideo(); } catch(x){}
            try { if (rate !== 1) ev.target.setPlaybackRate(rate); } catch(x){}
            applyCaptions(ev.target);
          },
          onStateChange: ev => {
            if (ev.data === YT.PlayerState.ENDED) { record(page, 100); saveLast(page, 1, 1); }
            else measure();
          }
        }
      });
      clearInterval(tick); tick = setInterval(measure, 3000);
    }).catch(() => {
      // the progress reader didn't load: the episode still plays, and the buttons below still record progress
    });
  }
  function stopVideo(){
    if (yt) { try { measure(); yt.destroy(); } catch(x){} yt = null; }
    clearInterval(tick); tick = null;
    $("vph").querySelectorAll("iframe,.pnote").forEach(f => f.remove());
    playP = null;
    $("vp").hidden = true; $("vp").classList.remove("mini", "docked");
    $("sY").hidden = true;
    syncButtons();
  }
  // start again at the same moment (used when the captions choice changes)
  function restartAt(){
    if (playP == null || PREVIEW) return;
    let t = 0; try { t = yt ? yt.getCurrentTime() : 0; } catch(x){}
    const p = playP; stopVideo(); playVideo(t, p);
  }
  $("sW").addEventListener("click", () => playVideo(0, cur));

  // captions and speed, remembered on this device
  $("cc").value = ccLang; $("spd").value = String(rate);
  $("cc").addEventListener("change", () => {
    ccLang = CC_LANGS.includes($("cc").value) ? $("cc").value : ""; LS.set(CC_KEY, ccLang);
    restartAt();
  });
  $("spd").addEventListener("change", () => {
    const r = Number($("spd").value); rate = RATES.includes(r) ? r : 1; LS.set(RATE_KEY, rate);
    try { if (yt) yt.setPlaybackRate(rate); } catch(x){}
  });

  // ---------- where the player sits: over its episode's video space, or small in the corner ----------
  const playing = () => playP != null;
  const MINI_KEY = "asrar-mini-pos";
  let miniPos = LS.get(MINI_KEY, null);
  function place(){
    const vp = $("vp");
    if (!playing()) { vp.hidden = true; return; }
    vp.hidden = false;
    let dock = false, r = null, clipT = 0, clipB = 0;
    if (sheetOpen() && cur === playP) {
      r = $("player").getBoundingClientRect();
      const sr = $("sheet").getBoundingClientRect();
      const top = Math.max(r.top, sr.top), bot = Math.min(r.bottom, sr.bottom);
      const seen = r.height > 0 ? Math.max(0, bot - top) / r.height : 0;
      if (seen >= 0.6) { dock = true; clipT = Math.max(0, sr.top - r.top); clipB = Math.max(0, r.bottom - sr.bottom); }
    }
    vp.classList.toggle("docked", dock); vp.classList.toggle("mini", !dock);
    $("player").classList.toggle("under", dock);
    if (dock) {
      Object.assign(vp.style, {left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px",
        clipPath: (clipT || clipB) ? `inset(${clipT}px 0 ${clipB}px 0 round 14px)` : ""});
    } else {
      vp.style.width = ""; vp.style.height = ""; vp.style.clipPath = "";
      const w = vp.offsetWidth || 300, h = vp.offsetHeight || 190;
      const vw = window.innerWidth, vh = window.innerHeight;
      let x = miniPos ? miniPos.x : vw - w - 12, y = miniPos ? miniPos.y : vh - h - 12;
      x = Math.min(Math.max(6, x), Math.max(6, vw - w - 6)); y = Math.min(Math.max(6, y), Math.max(6, vh - h - 6));
      vp.style.left = x + "px"; vp.style.top = y + "px";
    }
  }
  let placing = 0;
  const placeSoon = () => { if (placing) return; placing = requestAnimationFrame(() => { placing = 0; place(); }); };
  $("sheet").addEventListener("scroll", placeSoon, {passive: true});
  window.addEventListener("resize", placeSoon);
  window.addEventListener("orientationchange", placeSoon);
  if (window.visualViewport) { visualViewport.addEventListener("resize", placeSoon); visualViewport.addEventListener("scroll", placeSoon); }
  if (window.ResizeObserver) new ResizeObserver(placeSoon).observe($("player"));

  // drag the small player by its bar; a tap on the bar opens the episode again
  (() => {
    const bar = $("mB");
    let st = null;
    bar.addEventListener("pointerdown", ev => {
      if (ev.target.closest("button") || !$("vp").classList.contains("mini")) return;
      const r = $("vp").getBoundingClientRect();
      st = {id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, x: r.left, y: r.top, moved: false};
      try { bar.setPointerCapture(ev.pointerId); } catch(x){}
      $("vp").classList.add("dragging");
    });
    bar.addEventListener("pointermove", ev => {
      if (!st || ev.pointerId !== st.id) return;
      const dx = ev.clientX - st.sx, dy = ev.clientY - st.sy;
      if (!st.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      st.moved = true;
      miniPos = {x: st.x + dx, y: st.y + dy};
      place();
    });
    const end = ev => {
      if (!st || ev.pointerId !== st.id) return;
      const tap = !st.moved; st = null;
      $("vp").classList.remove("dragging");
      if (tap) expand(); else LS.set(MINI_KEY, miniPos);
    };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", ev => { if (st && ev.pointerId === st.id) { st = null; $("vp").classList.remove("dragging"); } });
  })();

  function expand(){ if (playP != null) open(playP); }
  $("mE").addEventListener("click", expand);
  $("mX").addEventListener("click", () => { stopVideo(); });

  // the sheet's own buttons: put the episode aside (it keeps playing), or close
  function syncButtons(){
    const here = playing() && cur === playP;
    $("sM").hidden = !here;
    $("sC").textContent = T("إغلاق");
  }
  function closeSheet(){
    $("sheet").classList.remove("on");
    if (!$("iosSheet").classList.contains("on")) $("scrim").classList.remove("on");
    cur = null;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({preventScroll:true});
    place();
  }
  function hardClose(){
    stopVideo();
    $("scrim").classList.remove("on");
    document.querySelectorAll(".sheet.on").forEach(x => x.classList.remove("on"));
    cur = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
  }
  function close(){
    if ($("iosSheet").classList.contains("on")) {
      $("iosSheet").classList.remove("on");
      if (!sheetOpen()) $("scrim").classList.remove("on");
      return;
    }
    if (sheetOpen()) closeSheet();    // a playing episode carries on in the small player
  }
  $("sM").addEventListener("click", closeSheet);

  // ---------- the Mushaf page: hidden until someone taps «اقرأ الصفحة» ----------
  let reading = !!(window.matchMedia && matchMedia("(min-width:1100px)").matches); // wide screens show the page beside the video
  function setReading(on){
    reading = !!on;
    $("mus").hidden = !reading;
    $("sheet").classList.toggle("reading", reading);
    $("read").setAttribute("aria-pressed", String(reading));
    $("read").textContent = reading ? T("أخفِ الصفحة") : T("اقرأ الصفحة");
    if (reading && cur != null) renderMushaf(cur);
    if (typeof placeSoon === "function") placeSoon();
  }
  $("read").addEventListener("click", () => setReading(!reading));
  const AR = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  // the text of one Mushaf page; with mark, the verses its episode explains are highlighted
  function pageFrag(p, mark){
    const from = Q.pages[p] - 1, to = Q.pages[p + 1] - 1;
    const e = mark ? byPage[p] : null;
    const frag = document.createDocumentFragment();
    for (let i = from; i < to && i < Q.v.length; i++) {
      const v = Q.v[i];
      let t = v.t;
      if (v.a === 1) {
        const h = document.createElement("span"); h.className = "sh"; h.textContent = "سورة " + Q.nameOf(v.s); frag.appendChild(h);
        if (v.s !== 1 && v.s !== 9 && t.startsWith(Q.bism)) {
          const b = document.createElement("span"); b.className = "bs"; b.textContent = Q.bism; frag.appendChild(b);
          t = t.slice(Q.bism.length).trim();
        }
      }
      const s = document.createElement("span");
      s.dataset.k = v.s + ":" + v.a;
      if (e && e.f && e.t && Q.nameOf(v.s) === e.s && v.a >= e.f && v.a <= e.t) s.className = "ep";
      s.textContent = t + " ";
      const n = document.createElement("span"); n.className = "an"; n.textContent = "﴿" + AR(v.a) + "﴾";
      s.appendChild(n);
      frag.appendChild(s); frag.appendChild(document.createTextNode(" "));
    }
    return frag;
  }
  const JUZ = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
  const juzOf = p => { let j = 1; JUZ.forEach((s, i) => { if (p >= s) j = i + 1; }); return j; };
  function versesOn(p){ return Q ? Q.v.slice(Q.pages[p] - 1, Q.pages[p + 1] - 1) : []; }
  let mushafFor = 0;
  function renderMushaf(p){
    const box = $("musT");
    $("musN").textContent = T("صفحة {n}", {n: LANG === "ar" ? AR(p) : p});
    mushafFor = p;
    if (!Q) {
      box.innerHTML = `<span class="wait">${T("جارٍ تحميل نص الصفحة…")}</span>`;
      loadQuran().then(() => { if (mushafFor === p) renderMushaf(p); })
        .catch(() => { if (mushafFor === p) box.innerHTML = `<span class="wait">${T("تعذّر تحميل نص الصفحة الآن. تأكد من الاتصال وحاول مرة أخرى.")}</span>`; });
      return;
    }
    const frag = pageFrag(p, true);
    box.textContent = ""; box.appendChild(frag);
    const J = (LEARN()[p] || {}).j || {};
    box.querySelectorAll("[data-k]").forEach(x => { if (J[x.dataset.k] != null) { x.classList.add("jmp"); x.setAttribute("role", "button"); x.tabIndex = 0; } });
    $("mus").scrollTop = 0;
  }


  // ---------- «نبذة عن الحلقة»: what the episode covers, from its title and the Mushaf text ----------
  // A written summary shows only where summaries.js has one for that page (written from the episode itself).
  let briefOn = false;
  function setBrief(on){
    briefOn = !!on;
    $("brf").hidden = !briefOn;
    $("brief").setAttribute("aria-pressed", String(briefOn));
    if (briefOn && cur != null) renderBrief(cur);
  }
  $("brief").addEventListener("click", () => setBrief(!briefOn));
  function renderBrief(p){
    const e = byPage[p], box = $("brfB");
    if (!e) { box.textContent = ""; return; }
    const sum = (window.SUMMARIES || {})[p];
    const S = (window.SURAHS || {})[e.s];
    let h = `<p class="ptl">${T("نبذة عن الحلقة")} · ${T("صفحة {n}", {n: p})}</p><div class="bchips"><span>${T("سورة {s}", {s: esc(e.s)})}</span><span>${T("صفحة {n}", {n: p})}</span>`
      + (verses(e) ? `<span>${verses(e)}</span>` : "") + `<span>${T("الجزء {n}", {n: juzOf(p)})}</span></div>`;
    h += `<h3 class="bhd"><span class="ic" aria-hidden="true">📝</span>${T(LANG === "ar" || (window.TRP || {})[p] ? "ملخص الحلقة" : "ملخص الحلقة (بالعربية)")}</h3>`;
    h += sum ? `<div class="bsum" ${TA(p)}>${String(sum).split(/\n+/).map(x => `<p>${TQ(esc(x))}</p>`).join("")}</div>`
             : `<p class="bsoon">${T("ملخص هذه الحلقة يُضاف قريبًا.")}</p>`;
    if (S) {
      h += `<h3 class="bhd"><span class="ic" aria-hidden="true">📖</span>${T(LANG === "ar" || (window.TRS || {})[e.s] ? "عن سورة {s}" : "عن سورة {s} (بالعربية)", {s: esc(e.s)})}</h3>`
        + `<div class="sfacts"><div><b>${AR(S.n)}</b><small>${T("ترتيبها في المصحف")}</small></div>`
        + `<div><b>${AR(S.ayas)}</b><small>${T("عدد آياتها")}</small></div>`
        + `<div><b>${T(S.type)}</b><small>${T("نزولها")}</small></div>`
        + `<div><b>${AR(S.rev)}</b><small>${T("ترتيب النزول")}</small></div></div>`
        + `<dl class="sinfo" ${TS(e.s)}>`
        + (S.why ? `<dt>${T("سبب التسمية")}</dt><dd>${TQ(esc(S.why))}</dd>` : "")
        + (S.other ? `<dt>${T("أسماء أخرى")}</dt><dd>${esc(S.other)}</dd>` : "")
        + (S.theme ? `<dt>${T("موضوعها")}</dt><dd>${TQ(esc(S.theme))}</dd>` : "")
        + `</dl>`
        + (S.facts && S.facts.length ? `<p class="bhd2">${T("لطائف عن السورة")}</p><ul class="sfl" ${TS(e.s)}>${S.facts.map(f => `<li>${TQ(esc(f))}</li>`).join("")}</ul>` : "");
    }
    h += `<p class="bwho">${T("تقديم محمد خاطر والشيخ السيد شلبي")}</p>`;
    box.innerHTML = h;
  }


  // ---------- «تعلّم من الحلقة»: words of the page, reflection, today's action, life application, quick check ----------
  // Content per page comes from learn.js, written from each episode and the page.
  const sec = n => { const m = Math.floor(n / 60), x = n % 60; return m + ":" + String(x).padStart(2, "0"); };
  function jumpTo(p, k){
    const t = ((LEARN()[p] || {}).j || {})[k];
    if (t == null || !byPage[p]) return;
    if (playP === p && yt && typeof yt.seekTo === "function") {
      try { yt.seekTo(t, true); yt.playVideo(); } catch(x){}
    } else playVideo(t, p);
    const sh = $("sheet"); if (sh) sh.scrollTo({top: 0, behavior: "smooth"});
  }
  $("musT").addEventListener("click", ev => {
    const s = ev.target.closest(".jmp"); if (s && cur != null) jumpTo(cur, s.dataset.k);
  });
  $("musT").addEventListener("keydown", ev => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const s = ev.target.closest(".jmp"); if (s && cur != null) { ev.preventDefault(); jumpTo(cur, s.dataset.k); }
  });
  let learnOn = false;
  function setLearn(on){
    learnOn = !!on;
    $("lrn").hidden = !learnOn;
    $("learn").setAttribute("aria-pressed", String(learnOn));
    if (learnOn && cur != null) renderLearn(cur);
  }
  $("learn").addEventListener("click", () => setLearn(!learnOn));
  function renderLearn(p){
    const box = $("lrnB"), L = LEARN()[p];
    const ptl = `<p class="ptl">${T("تعلّم من الحلقة")} · ${T("صفحة {n}", {n: p})}</p>`;
    if (!byPage[p] || !L) { box.innerHTML = ptl + `<p class="bsoon">${T("هذا الجزء يُضاف قريبًا لهذه الحلقة.")}</p>`; return; }
    let h = ptl;
    const J = L.j || {}, keys = Object.keys(J).sort((a, b) => { const [x1, y1] = a.split(":").map(Number), [x2, y2] = b.split(":").map(Number); return x1 - x2 || y1 - y2; });
    if (keys.length) {
      h += `<h3 class="bhd"><span class="ic" aria-hidden="true">▶️</span>${T("اذهب إلى شرح الآية")}</h3><div class="jchips">`
        + keys.map(k => `<button class="jchip" data-k="${esc(k)}"><b>${T("آية {n}", {n: LANG === "ar" ? AR(k.split(":")[1]) : k.split(":")[1]})}</b><small>${sec(J[k])}</small></button>`).join("") + `</div>`;
    }
    if (L.w && L.w.length) {
      h += `<h3 class="bhd"><span class="ic" aria-hidden="true">🔤</span>${T("كلمات الصفحة")}</h3><ul class="words" ${TA(p)}>`
        + L.w.map(([w, r, m]) => `<li><span class="ww" lang="ar" dir="rtl">${esc(w)}</span><span class="wr">${T("الجذر")}: <bdi lang="ar">${esc(r)}</bdi></span><span class="wm">${TQ(esc(m))}</span></li>`).join("") + `</ul>`;
    }
    const LIC = {lr: "💭", la: "✅", ll: "🌱"};
    const card = (t, x, c) => x ? `<div class="lcard ${c}"><h3 class="bhd"><span class="ic" aria-hidden="true">${LIC[c]}</span>${T(t)}</h3><p ${TA(p)}>${TQ(esc(x))}</p></div>` : "";
    h += card("تدبّر", L.r, "lr") + card("عمل اليوم", L.a, "la") + card("تطبيق في الحياة", L.l, "ll");
    if (L.q && L.q.length) {
      h += `<h3 class="bhd"><span class="ic" aria-hidden="true">❓</span>${T("اختبار سريع")}</h3><ol class="quiz" ${TA(p)}>`
        + L.q.map(([q, opts], i) => `<li data-i="${i}"><p>${TQ(esc(q))}</p><div class="qopts">${opts.map((o, j) => `<button class="qo" data-j="${j}" dir="auto">${TQ(esc(o))}</button>`).join("")}</div></li>`).join("")
        + `</ol><p class="qres" id="qres" aria-live="polite"></p>`;
    }
    box.innerHTML = h;
    qAns = {};
    showQuizBest(p);
  }
  let qAns = {};
  function showQuizBest(p){
    const r = $("qres"); if (!r) return;
    const n = (LEARN()[p] || {}).q ? LEARN()[p].q.length : 0;
    const best = quiz[p];
    r.textContent = best != null ? T("أفضل نتيجة لك: {s} من {n}", {s: best, n}) : "";
  }
  $("lrnB").addEventListener("click", ev => {
    const jc = ev.target.closest(".jchip"); if (jc && cur != null) { jumpTo(cur, jc.dataset.k); return; }
    const b = ev.target.closest(".qo"); if (!b || cur == null) return;
    const li = b.closest("li"), i = Number(li.dataset.i), L = LEARN()[cur];
    if (!L || !L.q || !L.q[i] || qAns[i] != null) return;
    const right = L.q[i][2], j = Number(b.dataset.j);
    qAns[i] = j === right;
    li.querySelectorAll(".qo").forEach(x => { x.disabled = true; const k = Number(x.dataset.j); if (k === right) x.classList.add("ok"); else if (k === j) x.classList.add("no"); });
    if (Object.keys(qAns).length === L.q.length) {
      const score = Object.values(qAns).filter(Boolean).length;
      if (quiz[cur] == null || score > Number(quiz[cur])) { quiz[cur] = score; LS.set(QUIZ_KEY, quiz); stats(); }
      $("qres").textContent = T("أجبت {s} من {n} إجابة صحيحة", {s: score, n: L.q.length});
    }
  });

  // shared with the whole-Quran reader (reader.js)
  window.ASRAR = {T, LANG, AR, TOTAL, byPage, pctOf, verses, juzOf, versesOn, pageFrag, loadQuran,
    open: p => open(p), getQ: () => Q, band, cur: () => cur};

  // ---------- my bookmarks and notes, kept on this device ----------
  function renderMine(p){
    const n = noteOf(p);
    const on = !!(n && n.b);
    $("bm").setAttribute("aria-pressed", String(on));
    $("bm").textContent = on ? T("محفوظة") : T("احفظ الصفحة");
    $("note").value = n && n.n ? n.n : "";
    $("noteS").textContent = "";
  }
  function setNote(p, patch){
    const n = Object.assign({}, notes[p] || {}, patch);
    if (!n.b) delete n.b;
    if (!n.n) delete n.n;
    n.t = Date.now();          // when it changed, so devices keep the newest; an empty entry remembers a removal
    notes[p] = n;
    LS.set(NOTES_KEY, notes);
    updateTile(p);
  }
  $("bm").addEventListener("click", () => {
    if (cur == null) return;
    setNote(cur, {b: !(notes[cur] && notes[cur].b) ? 1 : 0});
    renderMine(cur);
    if (onlySaved) render();
  });
  let noteT = null;
  $("note").addEventListener("input", () => {
    const p = cur; if (p == null) return;
    clearTimeout(noteT);
    $("noteS").textContent = "";
    noteT = setTimeout(() => { setNote(p, {n: $("note").value.trim() ? $("note").value.slice(0, 5000) : ""}); if (cur === p) $("noteS").textContent = T("✓ حُفظت"); }, 500);
  });
  $("note").addEventListener("blur", () => {
    if (!noteT || cur == null) return;
    clearTimeout(noteT); noteT = null;
    setNote(cur, {n: $("note").value.trim() ? $("note").value.slice(0, 5000) : ""});
  });
  $("saved").addEventListener("click", () => {
    onlySaved = !onlySaved; $("saved").setAttribute("aria-pressed", String(onlySaved)); render();
  });

  // ---------- share a link that opens straight to a page ----------
  const pageLink = p => location.origin + location.pathname + "#p=" + p;
  $("share").addEventListener("click", async () => {
    if (cur == null) return;
    const p = cur, e = byPage[p];
    const url = pageLink(p), title = "أسرار القرآن · " + (e ? T("سورة {s} · صفحة {p}", {s: e.s, p}) : T("صفحة {n}", {n: p}));
    if (navigator.share) {
      try { await navigator.share({title, url}); return; } catch(x){ if (x && x.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); $("noteS").textContent = T("✓ نُسخ الرابط"); }
    catch(x){ $("noteS").textContent = url; }
  });
  function fromLink(){
    const m = /^#p=(\d{1,3})$/.exec(location.hash);
    if (!m) return;
    const n = Number(m[1]);
    if (n >= 1 && n <= TOTAL) open(n);
  }
  window.addEventListener("hashchange", fromLink);

  // ---------- night mode ----------
  function applyTheme(){
    const t = LS.get(THEME_KEY, "");
    let dark = false;
    if (t === "dark") dark = true;
    else if (t !== "light") { try { dark = window.matchMedia("(prefers-color-scheme: dark)").matches; } catch(x){} }
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $("theme").setAttribute("aria-pressed", String(dark));
    $("theme").textContent = dark ? T("نهاري") : T("ليلي");
    const cs = document.querySelector('meta[name="color-scheme"]'); if (cs) cs.content = dark ? "dark" : "light";
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = dark ? "#13223a" : "#eef5fc";
  }
  $("theme").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme === "dark";
    LS.set(THEME_KEY, dark ? "light" : "dark"); applyTheme();
  });
  try { window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme); } catch(x){}
  applyTheme();

  $("grid").addEventListener("click", ev => {
    const b = ev.target.closest("[data-p]"); if (!b) return;
    open(Number(b.dataset.p));
  });
  let typing = null;
  $("q").addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(render, 120); });
  $("sur").addEventListener("change", render);
  $("res").addEventListener("click", ev => {
    if (ev.target.closest("#more")) { shown = Math.min(shown + 50, MAXV); renderResults(); return; }
    const b = ev.target.closest("[data-p]"); if (b) open(Number(b.dataset.p));
  });
  $("q").addEventListener("keydown", ev => {
    if (ev.key !== "Enter") return;
    const first = $("res").querySelector("[data-p]");
    if (first) { $("q").blur(); open(Number(first.dataset.p)); }
  });
  $("todo").addEventListener("click", () => {
    onlyTodo = !onlyTodo; $("todo").classList.toggle("on", onlyTodo); render();
  });
  function setPct(v){
    if (cur == null) return;
    if (v > 0) done[cur] = v; else delete done[cur];
    save(); stats(); render(); renderPct(cur);
  }
  function renderPct(p){
    const val = pctOf(p), b = band(val);
    $("wpct").textContent = val + "%";
    $("wbar").style.width = val + "%";
    $("wbar").style.background = b ? b.c : "transparent";
    $("pcts").innerHTML = [0,25,50,75,100].map(v => `<button class="${v === val ? "on" : ""}" data-v="${v}">${v}%</button>`).join("");
  }
  $("pcts").addEventListener("click", ev => {
    const b = ev.target.closest("[data-v]"); if (!b) return;
    setPct(Number(b.dataset.v));
  });
  $("sC").addEventListener("click", close);
  $("iosC").addEventListener("click", close);
  $("scrim").addEventListener("click", close);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") close(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) measure(); });
  window.addEventListener("pagehide", measure);

  document.addEventListener("asrar-game", () => render());
  // keep progress in step if the app is open in two tabs
  window.addEventListener("storage", ev => {
    if (ev.key === NOTES_KEY) { notes = LS.get(NOTES_KEY, {}) || {}; render(); if (cur != null) renderMine(cur); return; }
    if (ev.key === LAST_KEY) { renderResume(); return; }
    if (ev.key === GAME_KEY) { render(); return; }
    if (ev.key === QUIZ_KEY) { quiz = LS.get(QUIZ_KEY, {}) || {}; stats(); if (cur != null && learnOn) showQuizBest(cur); return; }
    if (ev.key !== DONE_KEY) return;
    try { done = JSON.parse(ev.newValue || "{}") || {}; } catch(e){ done = {}; }
    stats(); render(); if (cur != null) renderPct(cur);
  });

  // online / offline note in the episode sheet
  const net = () => document.body.classList.toggle("is-offline", !navigator.onLine);
  window.addEventListener("online", net); window.addEventListener("offline", net); net();

  // install: Android / desktop Chrome & Edge give a prompt; iPhone gets instructions
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let deferred = null;
  const showInstall = on => { $("install").hidden = !on; $("top").classList.toggle("has-install", on); };
  window.addEventListener("beforeinstallprompt", ev => { ev.preventDefault(); deferred = ev; if (!standalone && !PREVIEW) showInstall(true); });
  window.addEventListener("appinstalled", () => { deferred = null; showInstall(false); });
  if (isIOS && !standalone && !PREVIEW) showInstall(true);
  $("install").addEventListener("click", async () => {
    if (deferred) {
      deferred.prompt();
      try { await deferred.userChoice; } catch(e){}
      deferred = null; showInstall(false);
    } else if (isIOS) {
      showSheet("iosSheet");
    }
  });

  // offline support
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !PREVIEW) {
    // When a new version takes over, reload once so the new screens show straight away.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
        reg.update().catch(() => {});
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
      }).catch(() => {});
    });
  }

  setMode("smart");
  stats();
  renderResume();
  fromLink();
})();
