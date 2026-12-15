// Optional online saving for أسرار القرآن, by a personal sync code (no account, no email).
// The app works fully without it. When config.js holds a Supabase address and public key, a sync
// button appears: a person makes a code on one device and types it on another; their watch %,
// bookmarks, notes and last position are kept online under that code and merged across devices.
(function(){
  // interface language (i18n.js); plain Arabic if that file is missing
  const T = window.T || ((s, v) => v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s);
  const LANG = window.LANG || "ar", LOCALE = window.LOCALE || "ar-EG";
  const CFG = window.ASRAR_SYNC || {};
  const URL0 = String(CFG.url || "").replace(/\/+$/, ""), KEY = String(CFG.key || "");
    const DONE_KEY = "asrar-progress-v1", NOTES_KEY = "asrar-notes", LAST_KEY = "asrar-last", CODE_KEY = "asrar-sync-code", QUIZ_KEY = "asrar-quiz", GAME_KEY = "asrar-game", REFLECT_KEY = "asrar-reflect";
  const $ = id => document.getElementById(id);

  // ---------- merging (kept pure so it can be tested on its own) ----------
  const obj = v => (v && typeof v === "object" && !Array.isArray(v)) ? v : {};
  function merge(a, b){
    a = obj(a); b = obj(b);
    const progress = {}, pa = obj(a.progress), pb = obj(b.progress);
    for (const k of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
      const v = Math.max(Number(pa[k]) || 0, Number(pb[k]) || 0);
      if (v > 0) progress[k] = Math.min(100, v);
    }
    const notes = {}, na = obj(a.notes), nb = obj(b.notes);
    for (const k of new Set([...Object.keys(na), ...Object.keys(nb)])) {
      const x = na[k], y = nb[k];
      if (!x) { notes[k] = y; continue; }
      if (!y) { notes[k] = x; continue; }
      notes[k] = (Number(y.t) || 0) > (Number(x.t) || 0) ? y : x;
    }
    const la = a.last && typeof a.last === "object" ? a.last : null, lb = b.last && typeof b.last === "object" ? b.last : null;
    const last = !la ? lb : !lb ? la : ((Number(lb.at) || 0) > (Number(la.at) || 0) ? lb : la);
    const quiz = {}, qa = obj(a.quiz), qb = obj(b.quiz);
    for (const k of new Set([...Object.keys(qa), ...Object.keys(qb)])) {
      const x = Number(qa[k]), y = Number(qb[k]);
      const v = Math.max(Number.isFinite(x) ? x : -1, Number.isFinite(y) ? y : -1);
      if (v >= 0) quiz[k] = Math.min(10, v);
    }
    // the self-test game: best stars and points per page and surah, and the days-in-a-row count
    const ga = obj(a.game), gb = obj(b.game), game = {pages: {}, surah: {}, streak: {}};
    for (const part of ["pages", "surah"]) {
      const x = obj(ga[part]), y = obj(gb[part]);
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
        const u = obj(x[k]), w = obj(y[k]);
        const s = Math.min(3, Math.max(Number(u.s) || 0, Number(w.s) || 0)), bp = Math.max(Number(u.b) || 0, Number(w.b) || 0), n = Math.max(Number(u.n) || 0, Number(w.n) || 0);
        if (n > 0 || s > 0) game[part][k] = {s, b: bp, n};
      }
    }
    const sa = obj(ga.streak), sb = obj(gb.streak), dateOk = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
    const sl = !dateOk(sa.last) ? sb : !dateOk(sb.last) ? sa : (sb.last > sa.last || (sb.last === sa.last && (Number(sb.n) || 0) > (Number(sa.n) || 0)) ? sb : sa);
    if (dateOk(sl.last)) game.streak = {last: sl.last, n: Number(sl.n) || 0, best: Math.max(Number(sa.best) || 0, Number(sb.best) || 0, Number(sl.n) || 0)};
    // private self-review answers: the newest answers for each page win
    const reflect = {}, ra = obj(a.reflect), rb = obj(b.reflect);
    for (const k of new Set([...Object.keys(ra), ...Object.keys(rb)])) {
      const x = obj(ra[k]), y = obj(rb[k]), w = (Number(y.t) || 0) > (Number(x.t) || 0) ? y : x;
      if (Array.isArray(w.a)) reflect[k] = {a: w.a.slice(0, 10).map(v => (v === 0 || v === 1 || v === 2) ? v : null), t: Number(w.t) || 0};
    }
    return {v: 1, progress, notes, last: last || null, quiz, game, reflect};
  }

  const read = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch(e){ return null; } };
  const localData = () => ({v: 1, progress: obj(read(DONE_KEY)), notes: obj(read(NOTES_KEY)), last: read(LAST_KEY), quiz: obj(read(QUIZ_KEY)), game: obj(read(GAME_KEY)), reflect: obj(read(REFLECT_KEY))});
  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);

  // write merged data back on this device and let the app redraw (it listens for storage events)
  function applyLocal(d){
    const pairs = [[DONE_KEY, d.progress], [NOTES_KEY, d.notes], [LAST_KEY, d.last], [QUIZ_KEY, d.quiz], [GAME_KEY, d.game], [REFLECT_KEY, d.reflect]];
    for (const [k, v] of pairs) {
      const nv = JSON.stringify(v), ov = localStorage.getItem(k);
      if (nv === ov || (v == null && ov == null)) continue;
      try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, nv); } catch(e){ continue; }
      try { window.dispatchEvent(new StorageEvent("storage", {key: k, newValue: v == null ? null : nv, oldValue: ov})); } catch(e){}
    }
  }

  window.asrarSyncMerge = merge;   // for tests

  // ---------- the code ----------
  const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // no I, O, 0, 1
  const clean = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const valid = c => /^[A-HJ-NP-Z2-9]{16}$/.test(c);
  const pretty = c => c.replace(/(.{4})(?=.)/g, "$1-");
  function newCode(){
    const b = new Uint8Array(16); crypto.getRandomValues(b);
    let c = ""; for (const x of b) c += ABC[x & 31];
    return c;
  }
  window.asrarSyncCode = {clean, valid, pretty, newCode};   // for tests
  if (!URL0 || !KEY || window.PREVIEW_MODE === true) return;

  let code = (() => { try { const c = clean(localStorage.getItem(CODE_KEY)); return valid(c) ? c : null; } catch(e){ return null; } })();
  const saveCode = c => { code = c; try { c ? localStorage.setItem(CODE_KEY, c) : localStorage.removeItem(CODE_KEY); } catch(e){} };
  try { localStorage.removeItem("asrar-session"); } catch(e){}

  // ---------- talking to Supabase (no library needed) ----------
  async function rpc(fn, args, keepalive){
    const res = await fetch(URL0 + "/rest/v1/rpc/" + fn, {method: "POST", keepalive: !!keepalive,
      headers: {"apikey": KEY, "Content-Type": "application/json"}, body: JSON.stringify(args)});
    let body = null; try { body = await res.json(); } catch(e){}
    if (!res.ok) { const err = new Error((body && (body.message || body.error)) || ("HTTP " + res.status)); err.status = res.status; throw err; }
    return body;
  }
  const pull = c => rpc("asrar_sync_get", {p_code: c});
  const push = (c, data, keepalive) => rpc("asrar_sync_put", {p_code: c, p_data: data}, keepalive);

  // ---------- one sync: fetch what's online, merge with this device, save both ----------
  let busy = null, again = false, dirty = false, lastOk = 0, lastErr = "";
  function syncNow(){
    if (!code) return Promise.resolve();
    if (busy) { again = true; return busy; }
    busy = (async () => {
      try {
        if (!navigator.onLine) throw Object.assign(new Error("offline"), {offline: true});
        dirty = false;
        const remote = await pull(code);
        const local = localData();
        const merged = merge(local, remote);
        if (!same(merged, local)) applyLocal(merged);
        if (!remote || !same(merge(remote, {}), merged)) await push(code, merged);
        lastOk = Date.now(); lastErr = "";
      } catch(e) {
        lastErr = e.offline || !navigator.onLine ? T("لا يوجد اتصال الآن؛ سيُحفظ عند عودة الاتصال.") : T("تعذّر الحفظ الآن، سنحاول مرة أخرى.");
        dirty = true;
      } finally {
        busy = null;
        draw();
        if (again) { again = false; setTimeout(syncNow, 0); }
      }
    })();
    return busy;
  }
  let pushT = null;
  document.addEventListener("asrar:changed", () => {
    if (!code) return;
    dirty = true;
    clearTimeout(pushT); pushT = setTimeout(syncNow, 4000);
  });
  document.addEventListener("visibilitychange", () => {
    if (!code) return;
    if (!document.hidden) syncNow();
    else if (dirty) { clearTimeout(pushT); syncNow(); }
  });
  window.addEventListener("pagehide", () => {
    if (!code || !dirty) return;
    try { push(code, localData(), true).catch(() => {}); } catch(e){}
  });
  window.addEventListener("online", () => { if (code) syncNow(); });

  // ---------- the panel ----------
  const btn = $("acct"), panel = $("acctP");
  if (!btn || !panel) return;
  btn.hidden = false;
  const when = ms => { const s = Math.round((Date.now() - ms) / 1000); return s < 60 ? T("الآن") : s < 3600 ? T("قبل {n} دقيقة", {n: Math.round(s / 60)}) : new Date(ms).toLocaleTimeString(LOCALE, {hour: "numeric", minute: "2-digit"}); };
  let note = "";
  function draw(){
    const on = !!code;
    btn.textContent = on ? T("حسابي") : T("تسجيل الدخول");
    btn.setAttribute("aria-pressed", String(on));
    $("acctOut").hidden = on; $("acctIn").hidden = !on;
    if (on) {
      $("acctWho").textContent = pretty(code);
      $("acctSt").textContent = note || lastErr || (busy ? T("جارٍ الحفظ…") : lastOk ? T("آخر حفظ: {w}", {w: when(lastOk)}) : "");
      $("acctSt").classList.toggle("err", !note && !!lastErr);
    }
  }
  const msg = (id, t, err) => { $(id).textContent = t || ""; $(id).classList.toggle("err", !!err); };
  function openP(){ panel.hidden = false; note = ""; draw(); setTimeout(() => { const f = code ? $("acctCopy") : $("acctNew"); f && f.focus(); }, 30); }
  function closeP(){ panel.hidden = true; btn.focus(); }
  btn.addEventListener("click", () => panel.hidden ? openP() : closeP());
  $("acctX").addEventListener("click", closeP);
  panel.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.stopPropagation(); closeP(); } });

  $("acctNew").addEventListener("click", async () => {
    const b = $("acctNew"); b.disabled = true; msg("acctCm", "");
    try {
      if (!navigator.onLine) throw Object.assign(new Error("offline"), {offline: true});
      const c = newCode();
      await push(c, localData());
      saveCode(c); lastOk = Date.now(); lastErr = ""; note = "";
      draw(); $("acctCopy").focus();
    } catch(e) {
      msg("acctCm", e.offline || !navigator.onLine ? T("لا يوجد اتصال بالإنترنت.") : T("تعذّر الحفظ الآن، سنحاول مرة أخرى."), true);
    } finally { b.disabled = false; }
  });
  $("acctC").addEventListener("submit", async ev => {
    ev.preventDefault();
    const c = clean($("acctCode").value);
    if (!valid(c)) { msg("acctCm", T("اكتب الرمز كاملًا كما يظهر على جهازك الآخر."), true); return; }
    const b = $("acctOk"); b.disabled = true; msg("acctCm", T("جارٍ التأكيد…"));
    try {
      if (!navigator.onLine) throw Object.assign(new Error("offline"), {offline: true});
      const remote = await pull(c);
      if (!remote) { msg("acctCm", T("لم نجد هذا الرمز. تأكد منه وحاول مرة أخرى."), true); return; }
      saveCode(c); msg("acctCm", ""); $("acctCode").value = ""; lastErr = ""; note = "";
      draw(); await syncNow();
    } catch(e) {
      msg("acctCm", e.offline || !navigator.onLine ? T("لا يوجد اتصال بالإنترنت.") : T("تعذّر الحفظ الآن، سنحاول مرة أخرى."), true);
    } finally { b.disabled = false; }
  });
  $("acctCopy").addEventListener("click", async () => {
    if (!code) return;
    try { await navigator.clipboard.writeText(pretty(code)); note = T("نُسخ الرمز."); }
    catch(e) {
      const r = document.createRange(); r.selectNodeContents($("acctWho"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      note = T("الرمز محدد؛ انسخه من القائمة.");
    }
    draw(); setTimeout(() => { note = ""; draw(); }, 2500);
  });
  $("acctNow").addEventListener("click", () => syncNow());
  $("acctOutB").addEventListener("click", async () => {
    if (dirty) { try { await syncNow(); } catch(e){} }
    saveCode(null); lastOk = 0; lastErr = ""; note = ""; draw();
  });

  draw();
  if (code) syncNow();
})();
