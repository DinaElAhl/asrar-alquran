// The whole Quran, page by page (1 – 604), with a button to open the episode of the page you're on.
(function(){
  "use strict";
  const A = window.ASRAR;
  if (!A) return;
  const {T, AR, TOTAL} = A;
  const KEY = "asrar-readp";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const num = n => A.LANG === "ar" ? AR(n) : String(n);
  let page = 1;
  try { const v = Number(localStorage.getItem(KEY)); if (v >= 1 && v <= TOTAL) page = v; } catch(e){}

  const rd = document.createElement("div");
  rd.className = "rd"; rd.id = "rd"; rd.hidden = true;
  rd.setAttribute("role", "dialog"); rd.setAttribute("aria-modal", "true"); rd.setAttribute("aria-labelledby", "rdT");
  rd.innerHTML = `
    <div class="rdtop">
      <button class="rdb" id="rdX" type="button">${T("إغلاق")}</button>
      <div class="rdtt"><b id="rdT"></b><small id="rdS"></small></div>
      <button class="rdb" id="rdL" type="button" aria-expanded="false" aria-controls="rdList">${T("السور")}</button>
    </div>
    <div class="rdbody" id="rdBody">
      <article class="rdpage" id="rdPage"><div class="mtext" id="rdText" lang="ar"></div><div class="rdno" id="rdNo"></div></article>
    </div>
    <div class="rdep" id="rdEp"></div>
    <div class="rdnav">
      <button class="rdb" id="rdPrev" type="button">${T("السابقة")}</button>
      <label class="rdrange"><input type="range" id="rdR" min="1" max="${TOTAL}" step="1" dir="rtl" aria-label="${T("انتقل إلى صفحة")}"><span id="rdRN"></span></label>
      <button class="rdb" id="rdNext" type="button">${T("التالية")}</button>
    </div>
    <div class="rdlist" id="rdList" hidden></div>`;
  document.body.appendChild(rd);

  function card(){
    const n = $("mcN"), s = $("mcS");
    if (n) n.textContent = num(page);
    if (s && page > 1) s.textContent = T("تابع القراءة من صفحة {n}", {n: page});
  }

  function show(p){
    page = Math.max(1, Math.min(TOTAL, p));
    try { localStorage.setItem(KEY, String(page)); } catch(e){}
    card();
    $("rdR").value = page; $("rdRN").textContent = num(page);
    $("rdPrev").disabled = page <= 1; $("rdNext").disabled = page >= TOTAL;
    $("rdNo").textContent = num(page);
    $("rdS").textContent = T("الجزء {j} · صفحة {n}", {j: num(A.juzOf(page)), n: num(page)});
    const e = A.byPage[page];
    if (e) {
      const pc = A.pctOf(page), b = A.band(pc);
      const badge = pc ? `<span class="rdpc" style="background:${b.c};color:${b.ink}">${T("شاهدت {n}%", {n: pc})}</span>` : "";
      $("rdEp").innerHTML = `<button class="rdwatch" id="rdW" type="button"><span><b>${T("شاهد حلقة هذه الصفحة")}</b><small>${T("سورة {s}", {s: esc(e.s)})}${A.verses(e) ? " · " + A.verses(e) : ""}</small></span>${badge}</button>`;
    } else {
      $("rdEp").innerHTML = `<p class="rdnone">${T("لا توجد حلقة لهذه الصفحة بعد")}</p>`;
    }
    const box = $("rdText");
    const Q = A.getQ();
    if (!Q) {
      $("rdT").textContent = T("المصحف");
      box.innerHTML = `<span class="wait">${T("جارٍ تحميل نص الصفحة…")}</span>`;
      A.loadQuran().then(() => { if (page === p) show(p); })
        .catch(() => { box.innerHTML = `<span class="wait">${T("تعذّر تحميل نص الصفحة الآن. تأكد من الاتصال وحاول مرة أخرى.")}</span>`; });
      return;
    }
    const names = [...new Set(A.versesOn(page).map(v => Q.nameOf(v.s)))];
    $("rdT").textContent = names.map(n => "سورة " + n).join(" · ");
    box.textContent = ""; box.appendChild(A.pageFrag(page, true));
    $("rdBody").scrollTop = 0;
  }

  let back = null;
  function openReader(p){
    if (p) page = p;
    back = document.activeElement;
    rd.hidden = false;
    document.body.classList.add("rd-open");
    show(page);
    $("rdX").focus({preventScroll: true});
  }
  function closeReader(){
    rd.hidden = true; $("rdList").hidden = true; $("rdL").setAttribute("aria-expanded", "false");
    document.body.classList.remove("rd-open");
    if (back && back.focus && document.contains(back)) back.focus({preventScroll: true});
  }
  window.openReader = openReader;

  // the list of surahs, to jump to where each one starts
  function surahList(){
    const Q = A.getQ(), box = $("rdList");
    if (!Q) { box.innerHTML = `<p class="wait">${T("جارٍ تحميل نص الصفحة…")}</p>`; A.loadQuran().then(surahList).catch(() => {}); return; }
    let h = "";
    for (let s = 1; s <= 114; s++) {
      const v = Q.v[Q.first[s]];
      h += `<button type="button" data-go="${v.p}"><i>${num(s)}</i><b>${esc(Q.nameOf(s))}</b><small>${T("صفحة {n}", {n: num(v.p)})}</small></button>`;
    }
    box.innerHTML = h;
  }
  $("rdL").addEventListener("click", () => {
    const on = $("rdList").hidden;
    $("rdList").hidden = !on; $("rdL").setAttribute("aria-expanded", String(on));
    if (on) surahList();
  });
  $("rdList").addEventListener("click", ev => {
    const b = ev.target.closest("[data-go]"); if (!b) return;
    $("rdList").hidden = true; $("rdL").setAttribute("aria-expanded", "false");
    show(Number(b.dataset.go));
  });

  $("rdX").addEventListener("click", closeReader);
  $("rdPrev").addEventListener("click", () => show(page - 1));
  $("rdNext").addEventListener("click", () => show(page + 1));
  $("rdR").addEventListener("input", () => { $("rdRN").textContent = num($("rdR").value); });
  $("rdR").addEventListener("change", () => show(Number($("rdR").value)));
  $("rdEp").addEventListener("click", ev => { if (ev.target.closest("#rdW")) A.open(page); });
  const mc = $("mcard"); if (mc) mc.addEventListener("click", () => openReader());

  // swipe like turning a page: finger to the right for the next page, to the left for the one before
  let sx = 0, sy = 0, st = 0;
  $("rdBody").addEventListener("touchstart", ev => { const t = ev.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, {passive: true});
  $("rdBody").addEventListener("touchend", ev => {
    const t = ev.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 800 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    show(page + (dx > 0 ? 1 : -1));
  }, {passive: true});

  document.addEventListener("keydown", ev => {
    if (rd.hidden || document.querySelector(".sheet.on")) return;
    if (ev.target && /^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName) && ev.target.id !== "rdR") return;
    if (ev.key === "Escape") { closeReader(); return; }
    if (ev.target && ev.target.id === "rdR") return;
    if (ev.key === "ArrowLeft") show(page + 1);
    else if (ev.key === "ArrowRight") show(page - 1);
  }, true);

  // a watched percentage changed while the reader is open
  document.addEventListener("asrar:changed", () => { if (!rd.hidden) setTimeout(() => show(page), 0); });

  card();
  // link to a page of the reader: #r=255
  function fromLink(){
    const m = /^#r=(\d{1,3})$/.exec(location.hash);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= TOTAL) openReader(Number(m[1]));
  }
  window.addEventListener("hashchange", fromLink); fromLink();
})();
