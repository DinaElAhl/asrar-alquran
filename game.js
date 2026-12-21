// «اختبر نفسك»: a short game after each episode, and a bigger challenge for each surah.
// Every question comes only from the page itself (Tanzil text) and from what was written from the
// episode in learn.js and titles.js. Scores, stars and the days-in-a-row count stay on this device
// (and sync with the personal code, see sync.js).
(function(){
  "use strict";
  const A = window.ASRAR; if (!A) return;
  const T = A.T, LANG = A.LANG, AR = A.AR;
  const LEARN = () => window.LEARN || {}, TITLES = () => window.TITLES || {};
  const TA = p => window.trAttr ? window.trAttr(p) : `lang="ar" dir="rtl"`, TQ = h => window.trQ ? window.trQ(h) : h;
  const GAME_KEY = "asrar-game";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const num = n => LANG === "ar" ? AR(n) : String(n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const bare = s => String(s).replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "").replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

  // ---------- saved results ----------
  const obj = v => (v && typeof v === "object" && !Array.isArray(v)) ? v : {};
  function load(){ try { const g = obj(JSON.parse(localStorage.getItem(GAME_KEY) || "null")); return {pages: obj(g.pages), surah: obj(g.surah), streak: obj(g.streak)}; } catch(e){ return {pages: {}, surah: {}, streak: {}}; } }
  function save(g){ try { localStorage.setItem(GAME_KEY, JSON.stringify(g)); } catch(e){} }
  const day = d => { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  function bumpStreak(g){
    const today = day(), y = new Date(); y.setDate(y.getDate() - 1);
    const s = g.streak;
    if (s.last === today) return;
    s.n = s.last === day(y) ? (Number(s.n) || 0) + 1 : 1;
    s.last = today; s.best = Math.max(Number(s.best) || 0, s.n);
  }
  function liveStreak(g){
    const s = g.streak, y = new Date(); y.setDate(y.getDate() - 1);
    return (s.last === day() || s.last === day(y)) ? (Number(s.n) || 0) : 0;
  }

  // ---------- the page's verses ----------
  const pageVerses = p => {
    const Q = A.getQ(); if (!Q) return [];
    return Q.v.filter(x => x.p === p).map(x => {
      let t = x.t;
      if (x.a === 1 && x.s !== 1 && x.s !== 9 && Q.bism && t.startsWith(Q.bism)) t = t.slice(Q.bism.length).trim();
      return t === x.t ? x : Object.assign({}, x, {t});
    });
  };
  const toks = t => String(t).split(/\s+/).filter(w => bare(w).replace(/[^ء-ي]/g, "").length);
  const okWord = w => { const b = bare(w).replace(/[^ء-ي]/g, ""); return b.length >= 4 && !/^(والله|بالله|لله|الله|فالله)$/.test(b); };
  const excerpt = (t, n) => { const w = toks(t); return w.slice(0, n).join(" ") + (w.length > n ? " …" : ""); };
  const ref = v => T("آية {n}", {n: num(v.a)});

  // ---------- making questions ----------
  function qMatch(p){
    const L = LEARN()[p]; if (!L || !L.w || L.w.length < 4) return null;
    const seen = new Set(), ws = shuffle(L.w).filter(x => !seen.has(x[2]) && seen.add(x[2])).slice(0, 4);
    if (ws.length < 4) return null;
    return {k: "match", p, pairs: ws.map(x => [x[0], x[2]])};
  }
  function qMean(p, pool){                       // one word, three meanings (surah challenge)
    const L = LEARN()[p]; if (!L || !L.w || !L.w.length) return null;
    const w = L.w[Math.floor(Math.random() * L.w.length)];
    const others = shuffle(pool.filter(x => x[2] !== w[2])).map(x => x[2]).filter((m, i, a) => a.indexOf(m) === i).slice(0, 2);
    if (others.length < 2) return null;
    const opts = shuffle([w[2], ...others]);
    return {k: "mc", p, head: T("ما معنى هذه الكلمة؟"), big: w[0], opts, right: opts.indexOf(w[2])};
  }
  function qFill(p, used){
    const vs = pageVerses(p); if (!vs.length) return null;
    const all = []; vs.forEach(v => toks(v.t).forEach(w => okWord(w) && all.push(w)));
    for (const v of shuffle(vs)) {
      const ws = toks(v.t), idx = ws.map((w, i) => okWord(w) ? i : -1).filter(i => i >= 0);
      for (const i of shuffle(idx)) {
        const w = ws[i], key = v.s + ":" + v.a + ":" + i;
        if (used.has(key)) continue;
        const from = Math.max(0, i - 8), to = Math.min(ws.length, i + 9), seen = new Set(ws.slice(from, to).map(bare));
        const others = shuffle(all.filter(x => !seen.has(bare(x)))).filter((x, j, a) => a.findIndex(y => bare(y) === bare(x)) === j).slice(0, 2);
        if (others.length < 2) continue;
        used.add(key);
        const before = (from > 0 ? "… " : "") + ws.slice(from, i).join(" "), after = ws.slice(i + 1, to).join(" ") + (to < ws.length ? " …" : "");
        const opts = shuffle([w, ...others]);
        return {k: "mc", p, head: T("أكمل الكلمة الناقصة في الآية"), verse: {before, after, ref: ref(v)}, opts, right: opts.indexOf(w)};
      }
    }
    return null;
  }
  function qOrder(p){
    const vs = pageVerses(p); if (vs.length < 3) return null;
    const st = Math.floor(Math.random() * (vs.length - 2)), three = vs.slice(st, st + 3);
    let sh = shuffle(three.map((v, i) => i)); if (sh.join() === "0,1,2") sh = [2, 0, 1];
    return {k: "order", p, items: sh.map(i => ({i, t: excerpt(three[i].t, 7)}))};
  }
  function qTF(p, i){
    const L = LEARN()[p]; if (!L || !L.q || !L.q[i]) return null;
    const [q, opts, right] = L.q[i], truth = Math.random() < 0.5;
    const wrong = opts.map((o, j) => j).filter(j => j !== right);
    const shown = truth ? opts[right] : opts[wrong[Math.floor(Math.random() * wrong.length)]];
    return {k: "tf", p, q, a: shown, truth, correct: opts[right]};
  }
  function qWhich(p, pages){
    const vs = pageVerses(p), tt = TITLES()[p]; if (!vs.length || !tt) return null;
    const others = pick(pages.filter(x => x !== p && TITLES()[x]), 2); if (others.length < 2) return null;
    const v = vs[Math.floor(Math.random() * vs.length)], ps = shuffle([p, ...others]);
    return {k: "mc", p, head: T("من أي حلقة هذه الآية؟"), verse: {before: excerpt(v.t, 12), after: "", ref: "", whole: true},
      opts: ps.map(x => T("صفحة {n}", {n: num(x)}) + ": " + TITLES()[x][0]), right: ps.indexOf(p)};
  }
  function pageGame(p){
    const out = [], used = new Set();
    const m = qMatch(p); if (m) out.push(m);
    for (let i = 0; i < 2; i++) { const f = qFill(p, used); if (f) out.push(f); }
    const o = qOrder(p); if (o) out.push(o); else { const f = qFill(p, used); if (f) out.push(f); }
    const L = LEARN()[p];
    if (L && L.q) shuffle(L.q.map((x, i) => i)).forEach(i => { const t = qTF(p, i); if (t) out.push(t); });
    return out;
  }
  function surahGame(pages, want){
    const ok = pages.filter(p => LEARN()[p]); if (!ok.length) return [];
    want = want || Math.max(12, Math.min(30, ok.length * 5));
    const pool = []; ok.forEach(p => (LEARN()[p].w || []).forEach(w => pool.push(w)));
    const used = new Set(), seen = new Set(), out = [], kinds = ["which", "fill", "mean", "tf", "order"];
    const fresh = (q, key) => { if (!q || seen.has(key)) return null; seen.add(key); return q; };
    let tries = 0;
    while (out.length < want && tries++ < want * 12) {
      const p = ok[Math.floor(Math.random() * ok.length)], k = kinds[out.length % kinds.length];
      let q = null;
      if (k === "which" && ok.length >= 3) { q = qWhich(p, ok); q = q && fresh(q, "w" + q.verse.before); }
      else if (k === "fill") q = qFill(p, used);
      else if (k === "mean") { q = qMean(p, pool); q = q && fresh(q, "m" + q.big); }
      else if (k === "tf") { const L = LEARN()[p]; const i = L && L.q ? Math.floor(Math.random() * L.q.length) : -1; q = i >= 0 ? fresh(qTF(p, i), "t" + p + ":" + i) : null; }
      else if (k === "order") { q = qOrder(p); q = q && fresh(q, "o" + q.items.map(x => x.t).sort().join("|")); }
      if (!q) q = qFill(p, used);
      if (q) out.push(q);
    }
    return shuffle(out);
  }
  // ---------- the game screen ----------
  const box = document.createElement("div");
  box.className = "game"; box.id = "game"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "gmT");
  box.innerHTML = `<div class="gtop"><button class="gx" id="gmX">${T("إغلاق")}</button><b id="gmT"></b><span class="gpts" id="gmP"></span></div>`
    + `<div class="gbar"><div id="gmB"></div></div><div class="gbody" id="gmBody"></div>`;
  document.body.appendChild(box);

  let G = null;   // {title, kind:"page"|"surah", id, qs, i, pts, missed:[], first:[]}
  function start(title, kind, id, qs, extra){
    if (!qs.length) return;
    const keep = G && G.id === id ? {pages: G.pages, want: G.want} : {};
    G = Object.assign({title, kind, id, qs, i: 0, pts: 0, right: 0, missed: [], retry: false}, keep, extra || {});
    R = null; box.classList.remove("self");
    box.hidden = false; document.documentElement.classList.add("gopen");
    $("gmT").textContent = title;
    show();
    $("gmX").focus();
  }
  function close(){ box.hidden = true; G = null; R = null; box.classList.remove("self"); document.documentElement.classList.remove("gopen"); }
  $("gmX").addEventListener("click", close);
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !box.hidden) close(); });

  function head(){
    $("gmB").style.width = Math.round(100 * G.i / G.qs.length) + "%";
    $("gmP").textContent = T("النقاط {n}", {n: num(G.pts)});
  }
  function show(){
    head();
    const q = G.qs[G.i], b = $("gmBody");
    const count = `<p class="gcount">${T("سؤال {i} من {n}", {i: num(G.i + 1), n: num(G.qs.length)})}</p>`;
    q.done = false; q.bad = 0;
    if (q.k === "match") {
      const ms = shuffle(q.pairs.map((x, i) => i));
      b.innerHTML = count + `<h3>${T("صِل كل كلمة بمعناها")}</h3><div class="gmatch" ${TA(q.p)}><div>`
        + q.pairs.map((x, i) => `<button class="gw" data-w="${i}" lang="ar" dir="rtl">${esc(x[0])}</button>`).join("") + `</div><div>`
        + ms.map(i => `<button class="gm" data-m="${i}" dir="auto">${TQ(esc(q.pairs[i][1]))}</button>`).join("") + `</div></div><div class="gnext" id="gmN"></div>`;
      q.sel = null; q.got = 0;
    } else if (q.k === "mc") {
      const v = q.verse;
      b.innerHTML = count + `<h3>${esc(q.head)}</h3>`
        + (q.big ? `<p class="gbig" lang="ar" dir="rtl">${esc(q.big)}</p>` : "")
        + (v ? `<p class="gverse" lang="ar" dir="rtl">${esc(v.before)}${v.whole ? "" : ` <span class="gblank">______</span> ${esc(v.after)}`}${v.ref ? ` <small>(${esc(v.ref)})</small>` : ""}</p>` : "")
        + `<div class="gopts" ${TA(q.p)}>` + q.opts.map((o, j) => `<button class="go" data-j="${j}" dir="auto">${TQ(esc(o))}</button>`).join("") + `</div><div class="gnext" id="gmN"></div>`;
    } else if (q.k === "order") {
      b.innerHTML = count + `<h3>${T("رتّب الآيات كما في المصحف")}</h3><p class="gsub">${T("اضغط على الآية الأولى ثم التي بعدها")}</p><div class="gord" lang="ar" dir="rtl">`
        + q.items.map((x, j) => `<button class="gi" data-j="${j}"><span class="gn"></span>${esc(x.t)}</button>`).join("") + `</div><div class="gnext" id="gmN"></div>`;
      q.next = 0;
    } else if (q.k === "tf") {
      b.innerHTML = count + `<h3>${T("صح أم خطأ؟")}</h3><div class="gtf" ${TA(q.p)}><p>${TQ(esc(q.q))}</p><p class="gans" dir="auto">${TQ(esc(q.a))}</p></div>`
        + `<div class="gopts two"><button class="gt" data-t="1">${T("صح")}</button><button class="gt" data-t="0">${T("خطأ")}</button></div><div class="gnext" id="gmN"></div>`;
    }
  }
  function finishQ(ok, note, own){
    const q = G.qs[G.i]; if (q.done) return; q.done = true;
    if (ok) { G.pts += 10; G.right++; } else G.missed.push(q);
    head();
    const last = G.i + 1 >= G.qs.length;
    $("gmN").innerHTML = `<p class="${ok ? "gok" : "gno"}">${own && note ? note : (ok ? T("أحسنت!") : T("ليست هذه")) + (note ? " " + note : "")}</p>`
      + `<button class="gbtn" id="gmGo">${last ? T("النتيجة") : T("التالي")}</button>`;
    $("gmGo").focus();
  }
  function result(){
    $("gmB").style.width = "100%";
    const n = G.qs.length, r = G.right, ratio = r / n;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
    const g = load();
    if (!G.retry) {
      const bag = G.kind === "page" ? g.pages : g.surah, old = obj(bag[G.id]);
      bag[G.id] = {s: Math.max(Number(old.s) || 0, stars), b: Math.max(Number(old.b) || 0, G.pts), n: (Number(old.n) || 0) + 1};
    }
    bumpStreak(g); save(g);
    const st = liveStreak(g);
    const msg = stars === 3 ? T("ممتاز! أتقنت هذه الحلقة") : stars === 2 ? T("جيد جدًا، بقي القليل") : stars === 1 ? T("بداية طيبة، راجع الحلقة وحاول مرة أخرى") : T("شاهد الحلقة مرة أخرى ثم حاول");
    const b = $("gmBody");
    b.innerHTML = `<div class="gres"><div class="gstars" aria-label="${T("{n} من 3 نجوم", {n: num(stars)})}">${"★".repeat(stars)}<span>${"★".repeat(3 - stars)}</span></div>`
      + `<h3>${msg}</h3><p>${T("أصبت {r} من {n}", {r: num(r), n: num(n)})} · ${T("النقاط {n}", {n: num(G.pts)})}</p>`
      + `<p class="gstreak">${T("أيام متتالية: {n}", {n: num(st)})}</p>`
      + (G.missed.length ? `<button class="gbtn" id="gmR">${T("أعد ما أخطأت فيه ({n})", {n: num(G.missed.length)})}</button>` : "")
      + `<button class="gbtn alt" id="gmA">${T("العب من جديد")}</button><button class="gbtn alt" id="gmC">${T("إغلاق")}</button></div>`;
    (G.missed.length ? $("gmR") : $("gmA")).focus();
    document.dispatchEvent(new CustomEvent("asrar-game"));
  }

  box.addEventListener("click", ev => {
    if (!G) return;
    const t = ev.target.closest("button"); if (!t) return;
    const q = G.qs[G.i];
    if (t.id === "gmGo") { G.i++; if (G.i >= G.qs.length) result(); else show(); return; }
    if (t.id === "gmC") { close(); return; }
    if (t.id === "gmA") { const k = G.kind, id = G.id, title = G.title; start(title, k, id, k === "page" ? pageGame(id) : surahGame(G.pages || surahPages(id), G.want)); return; }
    if (t.id === "gmR") { const m = G.missed.map(x => G.kind === "page" || x.k !== "match" ? x : x); const title = G.title, k = G.kind, id = G.id; start(title, k, id, shuffle(m)); G.retry = true; return; }
    if (!q || q.done) return;
    if (q.k === "mc" && t.classList.contains("go")) {
      const j = Number(t.dataset.j), ok = j === q.right;
      box.querySelectorAll(".go").forEach(x => { x.disabled = true; const k = Number(x.dataset.j); if (k === q.right) x.classList.add("ok"); else if (k === j) x.classList.add("no"); });
      finishQ(ok);
    } else if (q.k === "tf" && t.classList.contains("gt")) {
      const said = t.dataset.t === "1", ok = said === q.truth;
      box.querySelectorAll(".gt").forEach(x => { x.disabled = true; if ((x.dataset.t === "1") === q.truth) x.classList.add("ok"); else x.classList.add("no2"); });
      finishQ(ok, q.truth ? "" : T("الصواب: {a}", {a: q.correct}));
    } else if (q.k === "order" && t.classList.contains("gi")) {
      if (t.classList.contains("ok")) return;
      const it = q.items[Number(t.dataset.j)];
      if (it.i === q.next) {
        t.classList.add("ok"); t.disabled = true; t.querySelector(".gn").textContent = num(q.next + 1);
        q.next++;
        if (q.next === 3) finishQ(q.bad === 0);
      } else { q.bad++; t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake"); }
    } else if (q.k === "match") {
      if (t.classList.contains("gw") && !t.disabled) {
        box.querySelectorAll(".gw").forEach(x => x.classList.remove("sel")); t.classList.add("sel"); q.sel = Number(t.dataset.w); return;
      }
      if (t.classList.contains("gm") && !t.disabled) {
        if (q.sel == null) { t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake"); return; }
        const w = box.querySelector(`.gw[data-w="${q.sel}"]`);
        if (Number(t.dataset.m) === q.sel) {
          [w, t].forEach(x => { x.classList.remove("sel"); x.classList.add("ok"); x.disabled = true; });
          q.sel = null; q.got++;
          if (q.got === q.pairs.length) finishQ(q.bad === 0, q.bad ? T("أكملت الربط، وأخطأت {n} مرة", {n: num(q.bad)}) : "", true);
        } else { q.bad++; t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake"); }
      }
    }
  });

  // ---------- «حاسب نفسك»: private self-review, no score ----------
  const REFLECT_KEY = "asrar-reflect", CH = ["غالبًا", "أحيانًا", "نادرًا"];
  const rload = () => { try { return obj(JSON.parse(localStorage.getItem(REFLECT_KEY) || "null")); } catch(e){ return {}; } };
  let R = null;   // {p, qs, a}
  function startSelf(p){
    const qs = (window.REFLECT || {})[p]; if (!qs) return;
    const old = obj(rload()[p]);
    R = {p, qs, a: Array.isArray(old.a) && old.a.length === qs.length ? old.a.slice() : qs.map(() => null)};
    G = null; box.hidden = false; box.classList.add("self"); document.documentElement.classList.add("gopen");
    $("gmT").textContent = T("حاسب نفسك: صفحة {n}", {n: num(p)});
    $("gmP").textContent = ""; $("gmB").style.width = "0";
    selfShow(); $("gmX").focus();
  }
  function selfShow(){
    const n = R.a.filter(x => x != null).length;
    $("gmB").style.width = Math.round(100 * n / R.qs.length) + "%";
    $("gmBody").innerHTML = `<p class="gsub2">${T("أسئلة صادقة بينك وبين نفسك من دروس هذه الصفحة. لا نقاط ولا حكم، وإجاباتك تبقى معك.")}</p>`
      + `<ol class="gself" ${TA(R.p)}>` + R.qs.map((q, i) => `<li><p>${TQ(esc(q[0]))}</p><div class="gch">`
        + CH.map((c, j) => `<button class="gc${R.a[i] === j ? " on" : ""}" data-i="${i}" data-j="${j}" aria-pressed="${R.a[i] === j}">${T(c)}</button>`).join("") + `</div></li>`).join("") + `</ol>`
      + `<button class="gbtn" id="gmS"${n < R.qs.length ? " disabled" : ""}>${T("اعرض اقتراحاتي")}</button>`;
  }
  function selfResult(){
    const all = rload(); all[R.p] = {a: R.a, t: Date.now()};
    try { localStorage.setItem(REFLECT_KEY, JSON.stringify(all)); } catch(e){}
    const order = R.a.map((x, i) => [x, i]).filter(x => x[0] > 0).sort((x, y) => y[0] - x[0] || x[1] - y[1]).slice(0, 2);
    const L = LEARN()[R.p] || {};
    let h = `<div class="gres self">`;
    if (order.length) {
      h += `<h3>${T("خطوتك القادمة")}</h3><p class="gsub">${T("اخترنا لك من إجاباتك ما يستحق أن تبدأ به:")}</p>`
        + order.map(([, i]) => `<div class="gtip" ${TA(R.p)}><b>${TQ(esc(R.qs[i][0]))}</b><p>${TQ(esc(R.qs[i][1]))}</p></div>`).join("");
    } else {
      h += `<h3>${T("ما شاء الله، ثبّتك الله")}</h3>` + (L.a ? `<div class="gtip" ${TA(R.p)}><b>${T("فكرة تزيدك قربًا")}</b><p>${TQ(esc(L.a))}</p></div>` : "");
    }
    h += `<p class="gsub">${T("ارجع إلى هذه الأسئلة بعد أسبوع وانظر كيف تغيّرت.")}</p>`
      + `<button class="gbtn alt" id="gmE">${T("عدّل إجاباتي")}</button><button class="gbtn alt" id="gmC">${T("إغلاق")}</button></div>`;
    $("gmB").style.width = "100%";
    $("gmBody").innerHTML = h;
    $("gmE").focus();
  }
  box.addEventListener("click", ev => {
    if (!R || G) return;
    const t = ev.target.closest("button"); if (!t) return;
    if (t.classList.contains("gc")) {
      const i = Number(t.dataset.i), j = Number(t.dataset.j); R.a[i] = j;
      t.parentNode.querySelectorAll(".gc").forEach(x => { const on = Number(x.dataset.j) === j; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      const n = R.a.filter(x => x != null).length;
      $("gmB").style.width = Math.round(100 * n / R.qs.length) + "%"; $("gmS").disabled = n < R.qs.length;
      return;
    }
    if (t.id === "gmC") close();
    else if (t.id === "gmS") selfResult();
    else if (t.id === "gmE") selfShow();
  });

  // ---------- where the game starts ----------
  function surahPages(name){ return Object.keys(A.byPage).map(Number).filter(p => A.byPage[p].s === name).sort((a, b) => a - b); }
  function ready(){ return A.loadQuran().then(() => true, () => false); }
  function startPage(p){
    if (!LEARN()[p]) return;
    ready().then(() => start(T("اختبر نفسك: صفحة {n}", {n: num(p)}), "page", p, pageGame(p)));
  }
  function startSurah(name){
    ready().then(() => { const ps = surahPages(name), qs = surahGame(ps); start(T("تحدي سورة {s}", {s: name}), "surah", name, qs, {pages: ps, want: qs.length}); });
  }
  function startPart(name, a, b){
    const ps = surahPages(name).filter(p => p >= a && p <= b);
    ready().then(() => { const qs = surahGame(ps, 20); start(T("تحدي الصفحات {a} إلى {b}", {a: num(a), b: num(b)}), "surah", name + ":" + a + "-" + b, qs, {pages: ps, want: qs.length}); });
  }
  window.ASRAR_GAME = {startPage, startSurah, load, stars: p => Number(obj(load().pages[p]).s) || 0,
    surahStars: s => Number(obj(load().surah[s]).s) || 0, has: p => !!LEARN()[p], surahHas: s => surahPages(s).some(p => LEARN()[p])};

  document.addEventListener("click", ev => {
    const b = ev.target.closest("#play, #self, .chal"); if (!b) return;
    if (b.id === "self") { const p = A.cur(); if (p != null) startSelf(p); return; }
    if (b.id === "play") { const p = A.cur(); if (p != null) startPage(p); }
    else if (b.dataset.a) startPart(b.dataset.s, Number(b.dataset.a), Number(b.dataset.b));
    else startSurah(b.dataset.s);
  });
})();
