/* CAB Market — marketplace UI for CAB Inside. Vanilla JS, talks to Supabase via CabApi. */
(function () {
  "use strict";
  var A = window.CabApi, esc = A.esc, C = A.cfg;
  var root = document.getElementById("mk-app"), topEl = document.getElementById("mk-top");
  var rv = document.getElementById("v-mk"), hm = document.getElementById("v-home"), sv = document.getElementById("v-st");
  if (!root || !rv) return;

  var descMeta = document.querySelector('meta[name="description"]');
  var ORIG_TITLE = document.title, ORIG_DESC = descMeta ? descMeta.content : "";
  var PAGE = 12, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var COND = { "new": "جديد", used: "مستعمل" };
  var cats = null, after = null, seq = 0;
  var F = { q: "", cat: "", min: "", max: "", wil: "", cond: "", sort: "new" };

  function $(s, r) { return (r || root).querySelector(s); }
  function wil(c) { return A.WILAYAS[c - 1] || ""; }
  function toast(msg) {
    var t = document.createElement("div"); t.className = "mk-toast"; t.setAttribute("role", "status");
    t.innerHTML = "<div>" + esc(msg) + "</div>"; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200);
  }
  function errMsg(e, fallback) {
    var m = e && e.message || "";
    if (/[؀-ۿ]/.test(m)) return m;                      // Arabic message raised by our DB rules
    if (/Failed to fetch|network|NetworkError/i.test(m)) return "تعذّر الاتصال بالخادم. تحقق من الإنترنت وأعد المحاولة.";
    if (e && (e.status === 401 || e.status === 403 || e.code === "42501")) return "ليست لديك صلاحية لهذا الإجراء. سجّل الدخول وأعد المحاولة.";
    return fallback || "حدث خطأ غير متوقع. أعد المحاولة.";
  }
  function setMeta(title, desc) {
    document.title = title || ORIG_TITLE;
    if (descMeta) descMeta.content = desc || ORIG_DESC;
    var ld = document.getElementById("mk-ld"); if (ld) ld.remove();
  }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function needLogin(back) { after = back; go("#market/login"); }
  function loadCats() {
    if (cats) return Promise.resolve(cats);
    return A.select("categories", "select=id,slug,name_ar,icon&is_active=eq.true&order=sort_order").then(function (r) { cats = r.data; return cats; });
  }
  function catName(id) { for (var i = 0; cats && i < cats.length; i++) if (cats[i].id === id) return cats[i].name_ar; return ""; }
  function alertBox(cls, html) { return '<div class="mk-alert ' + cls + '" role="' + (cls === "err" ? "alert" : "status") + '">' + html + "</div>"; }

  /* ---------- top bar ---------- */
  function renderTop() {
    var u = A.user;
    topEl.innerHTML =
      '<div class="mk-top"><h2 class="sec"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1.2 11H5.2z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg><bdi>CAB Market</bdi></h2>' +
      '<div class="mk-acts"><a class="btn wa" href="#market/new">+ انشر إعلانك</a>' +
      (u ? '<a class="btn ghost" href="#market/mine">إعلاناتي</a><button type="button" class="btn ghost" id="mk-out">خروج</button>'
         : '<a class="btn ghost" href="#market/login">دخول / حساب جديد</a>') + "</div></div>" +
      '<p class="mk-lead">سوق مشجعي شباب باتنة: بيع واشتر أقمصة وأوشحة ومستلزمات المناصرين بين أبناء الأوراس.</p>';
    var o = $("#mk-out", topEl); if (o) o.onclick = function () { A.signOut().then(function () { toast("تم تسجيل الخروج"); go("#market"); }); };
  }
  A.onAuth(function () { renderTop(); });

  /* ---------- cards ---------- */
  function card(a) {
    var im = a.advertisement_images && a.advertisement_images[0];
    return '<li><a class="mk-card" href="#market/ad/' + esc(a.id) + '">' +
      '<div class="mk-img">' + (im ? '<img src="' + esc(A.publicUrl(im.storage_path)) + '" alt="' + esc(a.title) + '" loading="lazy" decoding="async" width="400" height="300">' : '<div class="mk-noimg" aria-hidden="true">📷</div>') +
      (a.is_featured ? '<span class="mk-badge">مميز</span>' : "") + "</div>" +
      '<div class="mk-cbody"><span class="mk-price">' + esc(A.price(a.price)) + '</span><span class="mk-ctitle">' + esc(a.title) + "</span>" +
      '<div class="mk-meta"><span>' + esc(wil(a.wilaya)) + "</span><span>" + esc(COND[a.condition] || "") + "</span><span>" + esc(A.ago(a.created_at)) + "</span></div></div></a></li>";
  }
  function skeletons(n) { var s = ""; for (var i = 0; i < n; i++) s += '<li><div class="mk-skel"></div></li>'; return '<ul class="mk-grid" aria-busy="true" aria-label="جارٍ التحميل">' + s + "</ul>"; }
  var CARD_SEL = "select=id,title,price,condition,wilaya,city,created_at,is_featured,advertisement_images(storage_path)&status=eq.approved&advertisement_images.order=display_order.asc&advertisement_images.limit=1";

  /* ---------- home ---------- */
  function renderHome() {
    setMeta("CAB Market | سوق مشجعي شباب باتنة | CAB Inside", "CAB Market: سوق مشجعي شباب باتنة. بيع واشتر أقمصة وأوشحة ومستلزمات المناصرين في الجزائر.");
    root.innerHTML = skeletons(8);
    loadCats().then(function () {
      var wopts = '<option value="">كل الولايات</option>' + A.WILAYAS.map(function (n, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + " - " + esc(n) + "</option>"; }).join("");
      root.innerHTML =
        '<form class="mk-search" id="mk-sf" role="search"><label class="mk-sr" for="mk-q">ابحث في السوق</label><input id="mk-q" type="search" maxlength="60" placeholder="ابحث عن قميص، وشاح، حذاء..." value="' + esc(F.q) + '"><button class="btn send" type="submit">بحث</button></form>' +
        '<div class="mk-chips" role="group" aria-label="التصنيفات"><button type="button" class="mk-chip" data-cat="" aria-pressed="' + (F.cat === "") + '">الكل</button>' +
        cats.map(function (c) { return '<button type="button" class="mk-chip" data-cat="' + esc(c.id) + '" aria-pressed="' + (F.cat === c.id) + '"><span aria-hidden="true">' + esc(c.icon || "") + "</span>" + esc(c.name_ar) + "</button>"; }).join("") + "</div>" +
        '<details class="mk-filters"' + (F.min || F.max || F.wil || F.cond ? " open" : "") + "><summary>تصفية النتائج</summary><div class=\"mk-fgrid\">" +
        '<div><label for="mk-min">أدنى سعر (دج)</label><input id="mk-min" type="number" inputmode="numeric" min="0" value="' + esc(F.min) + '"></div>' +
        '<div><label for="mk-max">أعلى سعر (دج)</label><input id="mk-max" type="number" inputmode="numeric" min="0" value="' + esc(F.max) + '"></div>' +
        '<div><label for="mk-wil">الولاية</label><select id="mk-wil">' + wopts + "</select></div>" +
        '<div><label for="mk-cond">الحالة</label><select id="mk-cond"><option value="">الكل</option><option value="new">جديد</option><option value="used">مستعمل</option></select></div>' +
        '<div class="row"><button class="btn send sm" type="button" id="mk-apply">تطبيق</button><button class="btn ghost sm" type="button" id="mk-reset">إعادة ضبط</button></div></div></details>' +
        '<div id="mk-feat"></div><div class="mk-bar"><div class="mk-count" id="mk-count" aria-live="polite"></div><div><label class="mk-sr" for="mk-sort">الترتيب</label><select id="mk-sort" class="mk-input"><option value="new">الأحدث</option><option value="pa">السعر: الأقل أولاً</option><option value="pd">السعر: الأعلى أولاً</option></select></div></div><div id="mk-res"></div>';
      $("#mk-wil").value = F.wil; $("#mk-cond").value = F.cond; $("#mk-sort").value = F.sort;
      function read() { F.q = $("#mk-q").value.trim(); F.min = $("#mk-min").value; F.max = $("#mk-max").value; F.wil = $("#mk-wil").value; F.cond = $("#mk-cond").value; F.sort = $("#mk-sort").value; }
      $("#mk-sf").onsubmit = function (e) { e.preventDefault(); read(); search(true); };
      $("#mk-apply").onclick = function () { read(); search(true); };
      $("#mk-sort").onchange = $("#mk-wil").onchange = $("#mk-cond").onchange = function () { read(); search(true); };
      $("#mk-reset").onclick = function () { F = { q: "", cat: "", min: "", max: "", wil: "", cond: "", sort: "new" }; renderHome(); };
      root.querySelectorAll(".mk-chip").forEach(function (b) {
        b.onclick = function () { read(); F.cat = b.getAttribute("data-cat"); root.querySelectorAll(".mk-chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); search(true); };
      });
      search(true);
    }).catch(function (e) { root.innerHTML = alertBox("err", esc(errMsg(e, "تعذّر تحميل السوق."))) + '<div class="mk-more"><button class="btn send" onclick="location.reload()">إعادة المحاولة</button></div>'; });
  }

  var shown = 0;
  function filtered() { return !!(F.q || F.cat || F.min || F.max || F.wil || F.cond); }
  function search(reset) {
    var my = ++seq, res = $("#mk-res"), cnt = $("#mk-count");
    if (!res) return;
    if (reset) { shown = 0; res.innerHTML = skeletons(8); cnt.textContent = ""; }
    var p = [CARD_SEL];
    var q = F.q.replace(/[,()*%\\:"'<>]/g, " ").replace(/\s+/g, " ").trim();
    if (q) p.push("or=(title.ilike.*" + encodeURIComponent(q) + "*,description.ilike.*" + encodeURIComponent(q) + "*)");
    if (F.cat) p.push("category_id=eq." + encodeURIComponent(F.cat));
    if (F.wil) p.push("wilaya=eq." + parseInt(F.wil, 10));
    if (F.cond === "new" || F.cond === "used") p.push("condition=eq." + F.cond);
    if (F.min !== "" && !isNaN(+F.min)) p.push("price=gte." + Math.max(0, Math.floor(+F.min)));
    if (F.max !== "" && !isNaN(+F.max)) p.push("price=lte." + Math.max(0, Math.floor(+F.max)));
    p.push("order=" + (F.sort === "pa" ? "price.asc" : F.sort === "pd" ? "price.desc" : "created_at.desc") + ",id.asc");
    var feat = $("#mk-feat");
    if (reset && feat) {
      feat.innerHTML = "";
      if (!filtered()) A.select("advertisements", CARD_SEL + "&is_featured=eq.true&order=created_at.desc", { to: 3 }).then(function (r) {
        if (my === seq && r.data.length && feat) feat.innerHTML = '<section class="mk-feat"><h3>إعلانات مميزة</h3><ul class="mk-grid">' + r.data.map(card).join("") + "</ul></section>";
      }).catch(function () {});
    }
    A.select("advertisements", p.join("&"), { count: true, from: shown, to: shown + PAGE - 1 }).then(function (r) {
      if (my !== seq) return;
      var total = r.total != null ? r.total : shown + r.data.length;
      if (reset) {
        if (!r.data.length) {
          cnt.textContent = "";
          res.innerHTML = '<div class="mk-empty"><b>' + (filtered() ? "لا توجد نتائج مطابقة" : "لا توجد إعلانات بعد") + "</b>" + (filtered() ? "جرّب تغيير كلمات البحث أو إزالة بعض عوامل التصفية." : "كن أول من ينشر إعلانًا في CAB Market.") + '<br><a class="btn wa" href="#market/new">انشر إعلانك</a></div>';
          return;
        }
        res.innerHTML = '<ul class="mk-grid" id="mk-g"></ul><div class="mk-more" id="mk-m"></div>';
      }
      $("#mk-g").insertAdjacentHTML("beforeend", r.data.map(card).join(""));
      shown += r.data.length;
      cnt.textContent = total + " إعلان";
      var m = $("#mk-m");
      m.innerHTML = shown < total ? '<button class="btn ghost" type="button" id="mk-more">عرض المزيد</button>' : "";
      var mb = $("#mk-more"); if (mb) mb.onclick = function () { mb.disabled = true; mb.textContent = "جارٍ التحميل..."; search(false); };
    }).catch(function (e) {
      if (my !== seq) return;
      res.innerHTML = alertBox("err", esc(errMsg(e, "تعذّر جلب الإعلانات."))) + '<div class="mk-more"><button class="btn send" type="button" id="mk-retry">إعادة المحاولة</button></div>';
      $("#mk-retry").onclick = function () { search(true); };
    });
  }

  /* ---------- detail ---------- */
  function renderDetail(id) {
    root.innerHTML = '<a class="mk-back" href="#market">→ العودة إلى السوق</a><div class="mk-detail"><div class="mk-skel"></div><div class="mk-skel"></div></div>';
    if (!UUID.test(id)) { notFound(); return; }
    loadCats().then(function () {
      return A.select("advertisements", "select=id,title,description,price,condition,wilaya,city,whatsapp,status,created_at,category_id,seller_id,advertisement_images(storage_path,display_order),profiles(display_name)&id=eq." + id + "&advertisement_images.order=display_order.asc");
    }).then(function (r) {
      var a = r.data[0]; if (!a) { notFound(); return; }
      var imgs = (a.advertisement_images || []).map(function (i) { return A.publicUrl(i.storage_path); });
      var wa = a.status === "approved" ? A.waLink(a.whatsapp, a.title) : null;
      var cn = catName(a.category_id), ci = 0;
      setMeta(a.title + " - " + A.price(a.price) + " | CAB Market", a.description.replace(/\s+/g, " ").slice(0, 155));
      var ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "mk-ld";
      ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: a.title, description: a.description.slice(0, 300), image: imgs, itemCondition: a.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition", offers: { "@type": "Offer", price: a.price, priceCurrency: "DZD", availability: "https://schema.org/InStock" } }).replace(/</g, "\\u003c");
      document.head.appendChild(ld);
      root.innerHTML =
        '<a class="mk-back" href="#market">→ العودة إلى السوق</a>' +
        (a.status !== "approved" ? alertBox("info", "هذا الإعلان <b>قيد المراجعة</b> ولا يظهر للزوار حتى تتم الموافقة عليه.") : "") +
        '<article class="mk-detail"><div class="mk-gal" aria-roledescription="carousel" aria-label="صور المنتج"><div class="mk-main" id="mk-main" tabindex="0"></div><div class="mk-thumbs" id="mk-th"></div></div>' +
        '<div class="mk-info"><h1>' + esc(a.title) + '</h1><span class="mk-price">' + esc(A.price(a.price)) + "</span>" +
        '<ul class="info"><li>' + esc(COND[a.condition] || "") + "</li><li>" + esc(wil(a.wilaya)) + " - " + esc(a.city) + "</li>" + (cn ? "<li>" + esc(cn) + "</li>" : "") + "<li>" + esc(A.ago(a.created_at)) + "</li></ul>" +
        '<h2 class="mk-sr">الوصف</h2><p class="mk-desc">' + esc(a.description) + "</p>" +
        '<p class="mk-seller">البائع: ' + esc(a.profiles && a.profiles.display_name || "مشجع") + "</p>" +
        (wa ? '<a class="order" href="' + esc(wa) + '" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 9.5c.3 2 2.5 4.200 4.800 4.800l1.200-1.300-1.800-.9-.8.700c-.9-.4-1.700-1.200-2.100-2.100l.7-.8-.9-1.800z"/></svg>تواصل مع البائع عبر واتساب</a>' : "") +
        (a.status === "approved" ? '<button type="button" class="mk-link" id="mk-rep">⚑ الإبلاغ عن هذا الإعلان</button>' : "") + "</div></article>" +
        '<section class="mk-related" id="mk-rel" hidden><h2 class="sec">إعلانات مشابهة</h2><ul class="mk-grid" id="mk-relg"></ul></section>';
      var main = $("#mk-main"), th = $("#mk-th");
      function show(i) {
        ci = (i + imgs.length) % imgs.length;
        main.innerHTML = imgs.length ? '<img src="' + esc(imgs[ci]) + '" alt="' + esc(a.title) + " - صورة " + (ci + 1) + '" decoding="async"' + (ci === 0 ? ' fetchpriority="high"' : "") + ">" +
          (imgs.length > 1 ? '<button class="mk-nav prev" type="button" aria-label="الصورة السابقة">›</button><button class="mk-nav next" type="button" aria-label="الصورة التالية">‹</button>' : "") : '<div class="mk-noimg" aria-hidden="true">📷</div>';
        var pv = $(".prev", main), nx = $(".next", main); if (pv) { pv.onclick = function () { show(ci - 1); }; nx.onclick = function () { show(ci + 1); }; }
        th.querySelectorAll("button").forEach(function (b, k) { b.setAttribute("aria-current", k === ci); });
      }
      if (imgs.length > 1) th.innerHTML = imgs.map(function (u, k) { return '<button type="button" aria-label="عرض الصورة ' + (k + 1) + '"><img src="' + esc(u) + '" alt="" loading="lazy" width="64" height="64"></button>'; }).join("");
      th.querySelectorAll("button").forEach(function (b, k) { b.onclick = function () { show(k); }; });
      main.onkeydown = function (e) { if (e.key === "ArrowLeft") show(ci + 1); else if (e.key === "ArrowRight") show(ci - 1); };
      show(0);
      var rb = $("#mk-rep"); if (rb) rb.onclick = function () { reportDialog(a.id); };
      if (a.status === "approved") A.select("advertisements", CARD_SEL + "&category_id=eq." + a.category_id + "&id=neq." + a.id + "&order=created_at.desc", { to: 3 }).then(function (rr) {
        if (rr.data.length) { $("#mk-relg").innerHTML = rr.data.map(card).join(""); $("#mk-rel").hidden = false; }
      }).catch(function () {});
    }).catch(function (e) { root.innerHTML = '<a class="mk-back" href="#market">→ العودة إلى السوق</a>' + alertBox("err", esc(errMsg(e, "تعذّر تحميل الإعلان."))); });
  }
  function notFound() {
    setMeta();
    root.innerHTML = '<a class="mk-back" href="#market">→ العودة إلى السوق</a><div class="mk-empty"><b>الإعلان غير موجود</b>ربما تم حذفه أو لم تتم الموافقة عليه بعد.<br><a class="btn send" href="#market">تصفح الإعلانات</a></div>';
  }
  function reportDialog(adId) {
    if (!A.user) return needLogin("#market/ad/" + adId);
    var d = document.createElement("dialog"); d.className = "mk-dlg"; d.setAttribute("aria-labelledby", "mk-rt");
    d.innerHTML = '<form method="dialog"><h3 id="mk-rt">الإبلاغ عن إعلان</h3><label class="mk-sr" for="mk-rr">السبب</label><select id="mk-rr">' +
      Object.keys(A.REASONS).map(function (k) { return '<option value="' + k + '">' + esc(A.REASONS[k]) + "</option>"; }).join("") +
      '</select><label class="mk-sr" for="mk-rd">تفاصيل</label><textarea id="mk-rd" maxlength="500" placeholder="تفاصيل إضافية (اختياري)" style="margin-top:10px;min-height:90px"></textarea><div id="mk-re"></div><div class="mk-da"><button class="btn danger" type="button" id="mk-rs">إرسال البلاغ</button><button class="btn ghost" value="cancel">إلغاء</button></div></form>';
    document.body.appendChild(d); d.showModal(); d.addEventListener("close", function () { d.remove(); });
    d.querySelector("#mk-rs").onclick = function () {
      var b = this; b.disabled = true;
      A.insert("reports", { advertisement_id: adId, reporter_id: A.user.id, reason: d.querySelector("#mk-rr").value, details: d.querySelector("#mk-rd").value.trim() || null })
        .then(function () { d.close(); toast("شكرًا، تم إرسال البلاغ إلى الإدارة"); })
        .catch(function (e) { b.disabled = false; d.querySelector("#mk-re").innerHTML = alertBox("err", e.status === 409 ? "سبق أن أبلغت عن هذا الإعلان." : esc(errMsg(e))); });
    };
  }

  /* ---------- auth ---------- */
  function renderLogin() {
    setMeta("تسجيل الدخول | CAB Market");
    var mode = "in";
    function draw(msg) {
      root.innerHTML = '<div class="mk-auth"><div class="mk-seg" role="group" aria-label="نوع العملية"><button type="button" data-m="in" aria-pressed="' + (mode === "in") + '">تسجيل الدخول</button><button type="button" data-m="up" aria-pressed="' + (mode === "up") + '">حساب جديد</button></div>' +
        '<form class="mk-form" id="mk-af" novalidate>' + (msg || "") +
        (mode === "up" ? '<div><label class="l" for="a-name">الاسم الظاهر للبائع</label><input id="a-name" maxlength="40" autocomplete="nickname" required></div>' : "") +
        '<div><label class="l" for="a-mail">البريد الإلكتروني</label><input id="a-mail" type="email" dir="ltr" autocomplete="email" required></div>' +
        '<div><label class="l" for="a-pw">كلمة السر</label><input id="a-pw" type="password" dir="ltr" minlength="8" autocomplete="' + (mode === "up" ? "new-password" : "current-password") + '" required><div class="hint">8 أحرف على الأقل</div></div>' +
        '<div id="a-err"></div><button class="btn wa" type="submit" id="a-go">' + (mode === "up" ? "إنشاء الحساب" : "دخول") + "</button></form></div>";
      root.querySelectorAll(".mk-seg button").forEach(function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); draw(); }; });
      $("#mk-af").onsubmit = function (e) {
        e.preventDefault();
        var mail = $("#a-mail").value.trim(), pw = $("#a-pw").value, name = mode === "up" ? $("#a-name").value.trim() : "", er = $("#a-err");
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return er.innerHTML = alertBox("err", "البريد الإلكتروني غير صالح.");
        if (pw.length < 8) return er.innerHTML = alertBox("err", "كلمة السر يجب ألا تقل عن 8 أحرف.");
        if (mode === "up" && name.length < 2) return er.innerHTML = alertBox("err", "أدخل اسمًا من حرفين على الأقل.");
        var btn = $("#a-go"); btn.disabled = true; btn.innerHTML = '<span class="mk-spin"></span>جارٍ المعالجة';
        (mode === "up" ? A.signUp(mail, pw, name) : A.signIn(mail, pw).then(function () { return { signedIn: true }; })).then(function (r) {
          if (!r.signedIn) { mode = "in"; return draw(alertBox("ok", "تم إنشاء الحساب. افتح بريدك الإلكتروني لتأكيده، ثم سجّل الدخول.")); }
          toast("مرحبًا بك في CAB Market"); var b = after || "#market"; after = null; go(b);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = mode === "up" ? "إنشاء الحساب" : "دخول";
          var m = e.message || "", t = "تعذّر إتمام العملية.";
          if (/Invalid login/i.test(m)) t = "البريد أو كلمة السر غير صحيحة.";
          else if (/already registered|already been registered/i.test(m)) t = "هذا البريد مسجّل مسبقًا. سجّل الدخول.";
          else if (/not confirmed/i.test(m)) t = "لم يتم تأكيد بريدك بعد. افتح رسالة التأكيد.";
          else if (/rate limit|429/i.test(m) || e.status === 429) t = "محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.";
          else if (/password/i.test(m)) t = "كلمة السر ضعيفة. اختر كلمة أقوى.";
          else t = errMsg(e, t);
          er.innerHTML = alertBox("err", esc(t));
        });
      };
    }
    draw();
  }

  /* ---------- my ads ---------- */
  function renderMine() {
    if (!A.user) return needLogin("#market/mine");
    setMeta("إعلاناتي | CAB Market");
    root.innerHTML = '<h2 class="sec">إعلاناتي</h2>' + skeletons(2);
    var ST = { pending: "قيد المراجعة", approved: "منشور", rejected: "مرفوض" };
    A.rpc("my_advertisements").then(function (rows) {
      root.innerHTML = '<h2 class="sec">إعلاناتي</h2>' + (rows.length ? '<ul class="mk-list">' + rows.map(function (a) {
        return '<li class="mk-row"><div><b>' + esc(a.title) + "</b><span class=\"meta\">" + esc(A.price(a.price)) + " · " + esc(A.ago(a.created_at)) + "</span>" +
          (a.status === "rejected" && a.moderation_note ? '<div class="meta">سبب الرفض: ' + esc(a.moderation_note) + "</div>" : "") + '</div><div><span class="mk-st ' + esc(a.status) + '">' + esc(ST[a.status] || a.status) + '</span> <a class="btn ghost sm" href="#market/ad/' + esc(a.id) + '">عرض</a></div></li>';
      }).join("") + "</ul>" : '<div class="mk-empty"><b>لم تنشر أي إعلان بعد</b><a class="btn wa" href="#market/new">انشر إعلانك الأول</a></div>');
    }).catch(function (e) { root.innerHTML = alertBox("err", esc(errMsg(e))); });
  }

  /* ---------- publish ---------- */
  var SNIFF = [["image/jpeg", [0xFF, 0xD8, 0xFF], 0], ["image/png", [0x89, 0x50, 0x4E, 0x47], 0]];
  function sniff(file) {
    return file.slice(0, 12).arrayBuffer().then(function (buf) {
      var b = new Uint8Array(buf);
      for (var i = 0; i < SNIFF.length; i++) { var s = SNIFF[i][1], ok = true; for (var k = 0; k < s.length; k++) if (b[k] !== s[k]) ok = false; if (ok) return SNIFF[i][0]; }
      if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
      return null;
    });
  }
  function renderNew() {
    if (!A.user) return needLogin("#market/new");
    setMeta("انشر إعلانك | CAB Market");
    var files = [], adId = null, t0 = Date.now(), busy = false;
    loadCats().then(function () {
      root.innerHTML = '<a class="mk-back" href="#market">→ العودة إلى السوق</a><h2 class="sec">انشر إعلانك</h2>' +
        '<div class="mk-review"><span aria-hidden="true">🛡️</span><span>كل إعلان جديد يُراجَع من طرف إدارة CAB Inside قبل نشره. سيظهر إعلانك للزوار بعد الموافقة عليه، وتجد حالته في «إعلاناتي».</span></div>' +
        '<form class="mk-form" id="mk-pf" novalidate>' +
        '<div><label class="l" for="f-title">عنوان الإعلان</label><input id="f-title" maxlength="100" placeholder="مثال: قميص شباب باتنة 2026 مقاس L" required><div class="mk-ferr" data-e="title"></div></div>' +
        '<div><label class="l" for="f-desc">الوصف</label><textarea id="f-desc" maxlength="2000" placeholder="اذكر الحالة والمقاس والتفاصيل المهمة (20 حرفًا على الأقل). يمكنك الكتابة بالعربية أو الفرنسية." required></textarea><div class="mk-ferr" data-e="desc"></div></div>' +
        '<div class="two"><div><label class="l" for="f-price">السعر (دج)</label><input id="f-price" type="number" inputmode="numeric" min="1" max="100000000" required><div class="mk-ferr" data-e="price"></div></div>' +
        '<div><label class="l" for="f-cat">التصنيف</label><select id="f-cat" required><option value="">اختر التصنيف</option>' + cats.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name_ar) + "</option>"; }).join("") + '</select><div class="mk-ferr" data-e="cat"></div></div></div>' +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="l" style="font-weight:700;font-size:.92rem;margin-bottom:4px">الحالة</legend><div class="mk-radio"><label><input type="radio" name="cond" value="new"><span>جديد</span></label><label><input type="radio" name="cond" value="used" checked><span>مستعمل</span></label></div></fieldset>' +
        '<div class="two"><div><label class="l" for="f-wil">الولاية</label><select id="f-wil" required><option value="">اختر الولاية</option>' + A.WILAYAS.map(function (n, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + " - " + esc(n) + "</option>"; }).join("") + '</select><div class="mk-ferr" data-e="wil"></div></div>' +
        '<div><label class="l" for="f-city">المدينة / البلدية</label><input id="f-city" maxlength="60" required><div class="mk-ferr" data-e="city"></div></div></div>' +
        '<div class="two"><div><label class="l" for="f-phone">رقم الهاتف</label><input id="f-phone" type="tel" dir="ltr" inputmode="tel" placeholder="05 55 12 34 56" autocomplete="tel" required><div class="mk-ferr" data-e="phone"></div></div>' +
        '<div><label class="l" for="f-wa">رقم واتساب</label><input id="f-wa" type="tel" dir="ltr" inputmode="tel" placeholder="05 55 12 34 56" required><div class="hint">يظهر زر واتساب للمشترين. رقم الهاتف يبقى خاصًا.</div><div class="mk-ferr" data-e="wa"></div></div></div>' +
        '<div><span class="l" id="f-il" style="display:block;font-weight:700;font-size:.92rem;margin-bottom:6px">الصور (حتى ' + C.maxImages + ')</span>' +
        '<div class="hint" style="margin:0 0 8px">صيغ مقبولة: JPEG أو PNG أو WebP، بحد أقصى 5 ميغابايت للصورة الواحدة.</div>' +
        '<label class="mk-drop" id="f-drop" for="f-img">📷 اضغط لاختيار الصور أو اسحبها هنا<input id="f-img" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><div class="mk-ferr" data-e="img"></div><div class="mk-prev" id="f-prev"></div></div>' +
        '<input class="mk-hp" type="text" name="website" id="f-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div id="f-out" aria-live="polite"></div><button class="btn wa" type="submit" id="f-go">إرسال الإعلان للمراجعة</button></form>';
      var wa = $("#f-wa"), waTouched = false; wa.oninput = function () { waTouched = true; }; $("#f-phone").oninput = function () { if (!waTouched) wa.value = this.value; };
      var drop = $("#f-drop"), inp = $("#f-img");
      ["dragover", "dragenter"].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
      drop.addEventListener("drop", function (e) { addFiles(e.dataTransfer.files); });
      inp.onchange = function () { addFiles(inp.files); inp.value = ""; };
      function err(k, m) { var el = $('[data-e="' + k + '"]'); if (el) el.textContent = m || ""; }
      function addFiles(list) {
        err("img", ""); var arr = Array.prototype.slice.call(list), msgs = [];
        (function next(i) {
          if (i >= arr.length) { if (msgs.length) err("img", msgs.join(" ")); return drawPrev(); }
          var f = arr[i];
          if (files.length >= C.maxImages) { msgs.push("الحد الأقصى " + C.maxImages + " صور."); return next(arr.length); }
          if (f.size > C.maxImageBytes) { msgs.push("«" + f.name + "» أكبر من 5 ميغا."); return next(i + 1); }
          sniff(f).then(function (t) {
            if (!t) msgs.push("«" + f.name + "» ليس بصيغة JPEG أو PNG أو WebP.");
            else files.push({ id: A.uuid(), file: f, url: URL.createObjectURL(f), st: "ready", pr: 0 });
            next(i + 1);
          }).catch(function () { next(i + 1); });
        })(0);
      }
      function drawPrev() {
        $("#f-prev").innerHTML = files.map(function (x) {
          return '<div class="mk-pv" data-id="' + x.id + '"><img src="' + x.url + '" alt="معاينة الصورة">' + (x.st === "uploading" || x.st === "done" ? "" : '<button type="button" class="x" aria-label="حذف الصورة">×</button>') +
            (x.st === "uploading" ? '<div class="bar"><i style="width:' + Math.round(x.pr * 100) + '%"></i></div>' : "") + (x.st === "done" ? '<div class="st">✓ تم الرفع</div>' : x.st === "error" ? '<div class="st" style="background:rgba(160,10,30,.7)">فشل الرفع</div>' : "") + "</div>";
        }).join("");
        $("#f-prev").querySelectorAll(".x").forEach(function (b) { b.onclick = function () { var id = b.parentNode.getAttribute("data-id"); files = files.filter(function (x) { if (x.id === id) URL.revokeObjectURL(x.url); return x.id !== id; }); drawPrev(); }; });
      }
      function validate() {
        var ok = true, v = function (k, c, m) { if (!c) { err(k, m); ok = false; } else err(k, ""); };
        var t = $("#f-title").value.trim(), d = $("#f-desc").value.trim(), p = +$("#f-price").value;
        v("title", t.length >= 5 && t.length <= 100, "العنوان من 5 إلى 100 حرف.");
        v("title", !/(https?:\/\/|www\.)/i.test(t), "الروابط غير مسموحة في العنوان.");
        v("desc", d.length >= 20 && d.length <= 2000, "الوصف من 20 إلى 2000 حرف.");
        v("price", Number.isInteger(p) && p >= 1 && p <= 100000000, "أدخل سعرًا صحيحًا بالدينار (عدد صحيح موجب).");
        v("cat", !!$("#f-cat").value, "اختر التصنيف."); v("wil", !!$("#f-wil").value, "اختر الولاية.");
        v("city", $("#f-city").value.trim().length >= 2, "أدخل المدينة.");
        v("phone", !!A.normPhone($("#f-phone").value), "رقم هاتف جزائري غير صالح (مثال: 0555123456).");
        var w = A.normPhone($("#f-wa").value); v("wa", !!w && /^0[567]/.test(w), "رقم واتساب غير صالح (يجب أن يكون رقم موبايل جزائري).");
        v("img", files.length >= 1, "أضف صورة واحدة على الأقل.");
        [["f-title", "title"], ["f-desc", "desc"], ["f-price", "price"], ["f-cat", "cat"], ["f-wil", "wil"], ["f-city", "city"], ["f-phone", "phone"], ["f-wa", "wa"]].forEach(function (x) { var el = $("#" + x[0]), e = $('[data-e="' + x[1] + '"]'); el.setAttribute("aria-invalid", !!(e && e.textContent)); });
        return ok;
      }
      $("#mk-pf").onsubmit = function (e) {
        e.preventDefault(); if (busy) return;
        if ($("#f-hp").value || Date.now() - t0 < 4000) { return $("#f-out").innerHTML = alertBox("err", "يرجى مراجعة البيانات ثم المحاولة بعد ثوانٍ."); }
        if (!validate()) { var bad = root.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); else $("#f-drop").scrollIntoView({ block: "center" }); return; }
        busy = true; var btn = $("#f-go"), out = $("#f-out"); btn.disabled = true; btn.innerHTML = '<span class="mk-spin"></span>جارٍ الإرسال...'; out.innerHTML = "";
        var create = adId ? Promise.resolve() : A.insert("advertisements", {
          seller_id: A.user.id, title: $("#f-title").value.trim(), description: $("#f-desc").value.trim(), price: +$("#f-price").value, category_id: $("#f-cat").value,
          condition: root.querySelector('input[name="cond"]:checked').value, wilaya: +$("#f-wil").value, city: $("#f-city").value.trim(),
          phone: A.normPhone($("#f-phone").value), whatsapp: A.normPhone($("#f-wa").value)
        }, "id").then(function (r) { adId = r[0].id; });
        create.then(function () {
          var order = 0, failed = 0;
          return files.reduce(function (p, x, idx) {
            return p.then(function () {
              if (x.st === "done") return;
              x.st = "uploading"; x.pr = 0; drawPrev();
              return A.compress(x.file).then(function (blob) {
                var ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
                if (blob.size > C.maxImageBytes) throw new Error("حجم الصورة كبير");
                var path = A.user.id + "/" + adId + "/" + A.uuid() + "." + ext;
                return A.upload(path, blob, function (f) { x.pr = f; var bar = root.querySelector('.mk-pv[data-id="' + x.id + '"] .bar i'); if (bar) bar.style.width = Math.round(f * 100) + "%"; })
                  .then(function () { return A.insert("advertisement_images", { advertisement_id: adId, image_url: A.publicUrl(path), storage_path: path, display_order: idx }); });
              }).then(function () { x.st = "done"; drawPrev(); }).catch(function () { x.st = "error"; failed++; drawPrev(); });
            });
          }, Promise.resolve()).then(function () { return failed; });
        }).then(function (failed) {
          busy = false;
          if (failed) {
            btn.disabled = false; btn.textContent = "إعادة محاولة رفع الصور";
            files.forEach(function (x) { if (x.st === "error") x.st = "ready"; });
            out.innerHTML = alertBox("err", "تم حفظ إعلانك لكن فشل رفع " + failed + " صورة. اضغط «إعادة محاولة رفع الصور» (لن يتكرر الإعلان).");
            return;
          }
          root.innerHTML = '<div class="mk-auth"><div class="mk-empty"><b>✅ تم استلام إعلانك</b>إعلانك الآن <b>قيد المراجعة</b> من طرف إدارة CAB Inside، وسيظهر في السوق بعد الموافقة عليه.<br><a class="btn send" href="#market/mine">متابعة حالة إعلاناتي</a> <a class="btn ghost" href="#market">العودة إلى السوق</a></div></div>';
          window.scrollTo(0, 0);
        }).catch(function (e) {
          busy = false; btn.disabled = false; btn.textContent = "إرسال الإعلان للمراجعة";
          out.innerHTML = alertBox("err", esc(errMsg(e, "تعذّر نشر الإعلان.")));
        });
      };
    }).catch(function (e) { root.innerHTML = alertBox("err", esc(errMsg(e))); });
  }

  /* ---------- router ---------- */
  function route() {
    var h = location.hash;
    if (h.indexOf("#market") !== 0) return;
    if (!rv.checked) { rv.checked = true; }
    renderTop();
    var m;
    if ((m = h.match(/^#market\/ad\/([^/?]+)/))) renderDetail(m[1]);
    else if (h.indexOf("#market/new") === 0) renderNew();
    else if (h.indexOf("#market/mine") === 0) renderMine();
    else if (h.indexOf("#market/login") === 0) renderLogin();
    else renderHome();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", function () {
    var h = location.hash;
    if (h.indexOf("#market") === 0) return route();
    if (rv.checked) { setMeta(); (h === "#standings" ? sv : hm).checked = true; }
  });
  rv.addEventListener("change", function () { if (rv.checked && location.hash.indexOf("#market") !== 0) go("#market"); });
  [hm, sv].forEach(function (r) { r.addEventListener("change", function () { if (r.checked) setMeta(); }); });
  if (location.hash.indexOf("#market") === 0) { hm.checked = false; route(); }
  else { try { loadCats().catch(function () {}); } catch (e) {} } /* warm cache so the tab opens fast */
})();
