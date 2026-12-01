/* CAB Market admin dashboard. Authorization is enforced by the database (is_admin() + RLS);
 * this UI only reflects it. No credentials or roles are stored in this file. */
(function () {
  "use strict";
  var A = window.CabApi, esc = A.esc, app = document.getElementById("app"), who = document.getElementById("who");
  var COND = { "new": "جديد", used: "مستعمل" }, ST = { pending: "قيد المراجعة", approved: "منشور", rejected: "مرفوض" };
  var tab = "pending", q = "", cats = [];

  function msg(cls, t) { return '<div class="msg ' + cls + '" role="' + (cls === "err" ? "alert" : "status") + '">' + esc(t) + "</div>"; }
  function m(e) { var t = e && e.message || ""; return /[؀-ۿ]/.test(t) ? t : (e && (e.status === 403 || e.status === 401 || e.code === "42501")) ? "غير مصرح لك بهذا الإجراء." : (t || "حدث خطأ"); }

  function init() {
    renderWho();
    if (!A.user) return loginView();
    A.rpc("admin_stats").then(function (s) { dashboard(s); })
      .catch(function (e) {
        if (e.status === 403 || e.code === "42501" || e.status === 401) {
          app.innerHTML = msg("err", "هذا الحساب لا يملك صلاحية الإدارة.") + '<p><button class="btn" id="lo">تسجيل الخروج</button></p>';
          document.getElementById("lo").onclick = function () { A.signOut().then(init); };
        } else app.innerHTML = msg("err", m(e));
      });
  }
  function renderWho() {
    who.innerHTML = A.user ? '<span class="meta">' + esc(A.user.email || "") + '</span> <button class="btn" id="out">خروج</button> <a class="btn" href="index.html#market">السوق</a>' : "";
    var o = document.getElementById("out"); if (o) o.onclick = function () { A.signOut().then(init); };
  }
  function loginView() {
    app.innerHTML = '<form class="login" id="lf"><h2>دخول الإدارة</h2><div><label for="e">البريد الإلكتروني</label><input id="e" type="email" dir="ltr" autocomplete="username" required></div><div><label for="p">كلمة السر</label><input id="p" type="password" dir="ltr" autocomplete="current-password" required></div><div id="le"></div><button class="btn blue" type="submit">دخول</button></form>';
    document.getElementById("lf").onsubmit = function (ev) {
      ev.preventDefault();
      A.signIn(document.getElementById("e").value.trim(), document.getElementById("p").value).then(init)
        .catch(function (e) { document.getElementById("le").innerHTML = msg("err", /Invalid/i.test(e.message) ? "بيانات الدخول غير صحيحة." : m(e)); });
    };
  }

  function dashboard(s) {
    app.innerHTML = '<div class="stats">' +
      [["total", "كل الإعلانات"], ["pending", "قيد المراجعة"], ["approved", "منشورة"], ["rejected", "مرفوضة"], ["reported", "إعلانات عليها بلاغات"]].map(function (x) { return '<div class="stat"><b>' + esc(s[x[0]]) + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>" +
      '<div class="tabs" role="tablist">' + [["pending", "قيد المراجعة"], ["approved", "منشورة"], ["rejected", "مرفوضة"], ["reports", "البلاغات"], ["cats", "التصنيفات"]].map(function (t) { return '<button role="tab" data-t="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div>' +
      '<form class="bar" id="sf" role="search"><label class="sr" for="sq">بحث</label><input id="sq" type="search" placeholder="ابحث في العنوان أو الوصف أو الهاتف" value="' + esc(q) + '"><button class="btn blue" type="submit">بحث</button></form><div id="list"></div>';
    app.querySelectorAll(".tabs button").forEach(function (b) { b.onclick = function () { tab = b.getAttribute("data-t"); app.querySelectorAll(".tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); load(); }; });
    document.getElementById("sf").onsubmit = function (e) { e.preventDefault(); q = document.getElementById("sq").value.trim().replace(/[%,()*\\]/g, " "); load(); };
    A.select("categories", "select=id,slug,name_ar,is_active,sort_order&order=sort_order").then(function (r) { cats = r.data; load(); });
  }
  function refresh() { A.rpc("admin_stats").then(function (s) { var keys = ["total", "pending", "approved", "rejected", "reported"]; app.querySelectorAll(".stat b").forEach(function (b, i) { b.textContent = s[keys[i]]; }); }); load(); }
  function catName(id) { for (var i = 0; i < cats.length; i++) if (cats[i].id === id) return cats[i].name_ar; return ""; }

  function load() {
    var list = document.getElementById("list"); list.innerHTML = '<p class="meta">جارٍ التحميل...</p>';
    if (tab === "reports") return loadReports(list);
    if (tab === "cats") return loadCats(list);
    A.rpc("admin_advertisements", { p_status: tab, p_q: q || null }).then(function (rows) {
      if (!rows.length) return list.innerHTML = '<p class="meta">لا توجد إعلانات.</p>';
      var ids = rows.map(function (r) { return r.id; });
      return A.select("advertisement_images", "select=advertisement_id,storage_path,display_order&advertisement_id=in.(" + ids.join(",") + ")&order=display_order").then(function (ir) {
        var by = {}; ir.data.forEach(function (i) { (by[i.advertisement_id] = by[i.advertisement_id] || []).push(A.publicUrl(i.storage_path)); });
        list.innerHTML = rows.map(function (a) { return adCard(a, by[a.id] || []); }).join("");
        list.querySelectorAll("[data-act]").forEach(function (b) { b.onclick = function () { act(b.getAttribute("data-act"), b.getAttribute("data-id"), b); }; });
      });
    }).catch(function (e) { list.innerHTML = msg("err", m(e)); });
  }
  function adCard(a, imgs) {
    return '<article class="card"><h3>' + esc(a.title) + ' <span class="st ' + esc(a.status) + '">' + esc(ST[a.status]) + "</span>" + (a.report_count > 0 ? ' <span class="st rejected">⚑ ' + esc(a.report_count) + " بلاغ</span>" : "") + "</h3>" +
      '<div class="meta">' + esc(A.price(a.price)) + " · " + esc(COND[a.condition]) + " · " + esc(A.WILAYAS[a.wilaya - 1]) + " - " + esc(a.city) + " · " + esc(catName(a.category_id)) + " · البائع: " + esc(a.seller_name) + " · " + esc(A.ago(a.created_at)) + "</div>" +
      '<div class="meta" dir="ltr" style="text-align:right">☎ ' + esc(a.phone) + " · WhatsApp " + esc(a.whatsapp) + "</div>" +
      (imgs.length ? '<div class="imgs">' + imgs.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" alt="صورة الإعلان" loading="lazy"></a>'; }).join("") + "</div>" : '<div class="meta">بدون صور</div>') +
      '<p class="desc">' + esc(a.description) + "</p>" + (a.moderation_note ? '<div class="meta">ملاحظة: ' + esc(a.moderation_note) + "</div>" : "") +
      '<div class="acts">' + (a.status !== "approved" ? '<button class="btn ok" data-act="approve" data-id="' + esc(a.id) + '">موافقة ونشر</button>' : "") +
      (a.status !== "rejected" ? '<button class="btn no" data-act="reject" data-id="' + esc(a.id) + '">رفض</button>' : "") +
      '<button class="btn" data-act="feature" data-id="' + esc(a.id) + '" data-f="' + (a.is_featured ? 1 : 0) + '">' + (a.is_featured ? "إلغاء التمييز" : "تمييز ★") + '</button>' +
      '<button class="btn no" data-act="delete" data-id="' + esc(a.id) + '">حذف نهائي</button></div></article>';
  }
  function act(a, id, btn) {
    var p;
    if (a === "approve") p = A.update("advertisements", "id=eq." + id, { status: "approved", moderation_note: null });
    else if (a === "reject") { var n = window.prompt("سبب الرفض (يظهر للبائع):", ""); if (n === null) return; p = A.update("advertisements", "id=eq." + id, { status: "rejected", moderation_note: n.trim().slice(0, 300) || null }); }
    else if (a === "feature") p = A.update("advertisements", "id=eq." + id, { is_featured: btn.getAttribute("data-f") !== "1" });
    else if (a === "delete") { if (!window.confirm("حذف الإعلان وصوره نهائيًا؟ لا يمكن التراجع.")) return; p = deleteAd(id); }
    btn.disabled = true;
    p.then(function () { refresh(); }).catch(function (e) { btn.disabled = false; alert(m(e)); });
  }
  function deleteAd(id) {
    return A.select("advertisement_images", "select=storage_path&advertisement_id=eq." + id).then(function (r) {
      return A.removeFiles(r.data.map(function (i) { return i.storage_path; }));
    }).then(function () { return A.remove("advertisements", "id=eq." + id); });
  }

  function loadReports(list) {
    A.select("reports", "select=id,reason,details,status,created_at,advertisement_id,advertisements(title,status),profiles(display_name)&order=status.asc,created_at.desc&limit=100").then(function (r) {
      if (!r.data.length) return list.innerHTML = '<p class="meta">لا توجد بلاغات.</p>';
      list.innerHTML = r.data.map(function (x) {
        return '<article class="card"><h3>' + esc(x.advertisements ? x.advertisements.title : "(إعلان محذوف)") + ' <span class="st ' + (x.status === "open" ? "pending" : "approved") + '">' + (x.status === "open" ? "مفتوح" : x.status === "reviewed" ? "تمت المراجعة" : "متجاهَل") + "</span></h3>" +
          '<div class="meta">' + esc(A.REASONS[x.reason] || x.reason) + " · من: " + esc(x.profiles ? x.profiles.display_name : "") + " · " + esc(A.ago(x.created_at)) + "</div>" + (x.details ? '<p class="desc">' + esc(x.details) + "</p>" : "") +
          '<div class="acts"><button class="btn ok" data-r="reviewed" data-id="' + esc(x.id) + '">تمت المراجعة</button><button class="btn" data-r="dismissed" data-id="' + esc(x.id) + '">تجاهل</button>' +
          '<button class="btn no" data-ra="reject" data-id="' + esc(x.id) + '" data-ad="' + esc(x.advertisement_id) + '">رفض الإعلان</button><button class="btn no" data-ra="delete" data-id="' + esc(x.id) + '" data-ad="' + esc(x.advertisement_id) + '">حذف الإعلان</button></div></article>';
      }).join("");
      list.querySelectorAll("[data-r]").forEach(function (b) { b.onclick = function () { b.disabled = true; A.update("reports", "id=eq." + b.getAttribute("data-id"), { status: b.getAttribute("data-r") }).then(refresh).catch(function (e) { b.disabled = false; alert(m(e)); }); }; });
      list.querySelectorAll("[data-ra]").forEach(function (b) {
        b.onclick = function () {
          var ad = b.getAttribute("data-ad"), rid = b.getAttribute("data-id"), del = b.getAttribute("data-ra") === "delete";
          if (del && !window.confirm("حذف الإعلان وصوره نهائيًا؟")) return;
          b.disabled = true;
          (del ? deleteAd(ad) : A.update("advertisements", "id=eq." + ad, { status: "rejected", moderation_note: "تم رفضه بعد بلاغ" }).then(function () { return A.update("reports", "id=eq." + rid, { status: "reviewed" }); }))
            .then(refresh).catch(function (e) { b.disabled = false; alert(m(e)); });
        };
      });
    }).catch(function (e) { list.innerHTML = msg("err", m(e)); });
  }

  function loadCats(list) {
    A.select("categories", "select=id,slug,name_ar,is_active,sort_order&order=sort_order").then(function (r) {
      cats = r.data;
      list.innerHTML = '<form class="card catrow" id="cf"><label class="sr" for="cs">المعرّف</label><input id="cs" dir="ltr" placeholder="slug (a-z, 0-9, -)" pattern="[a-z0-9-]+" required><label class="sr" for="cn">الاسم</label><input id="cn" placeholder="اسم التصنيف بالعربية" required minlength="2" maxlength="60"><button class="btn blue" type="submit">إضافة تصنيف</button></form><div id="ce"></div>' +
        cats.map(function (c) { return '<div class="card catrow" data-id="' + esc(c.id) + '"><span class="meta" dir="ltr">' + esc(c.slug) + '</span><input value="' + esc(c.name_ar) + '" aria-label="اسم التصنيف" maxlength="60"><button class="btn ok" data-s="save">حفظ</button><button class="btn" data-s="tog">' + (c.is_active ? "إخفاء" : "إظهار") + '</button><button class="btn no" data-s="del">حذف</button></div>'; }).join("");
      function done(p) { p.then(function () { loadCats(list); }).catch(function (e) { document.getElementById("ce").innerHTML = msg("err", /foreign key|violates/i.test(e.message) ? "لا يمكن حذف تصنيف مستعمل. أخفِه بدلًا من ذلك." : m(e)); }); }
      document.getElementById("cf").onsubmit = function (e) { e.preventDefault(); done(A.insert("categories", { slug: document.getElementById("cs").value.trim(), name_ar: document.getElementById("cn").value.trim(), sort_order: cats.length * 10 + 10 })); };
      list.querySelectorAll("[data-s]").forEach(function (b) {
        b.onclick = function () {
          var row = b.closest("[data-id]"), id = row.getAttribute("data-id"), c = cats.filter(function (x) { return x.id === id; })[0], s = b.getAttribute("data-s");
          if (s === "save") done(A.update("categories", "id=eq." + id, { name_ar: row.querySelector("input").value.trim() }));
          else if (s === "tog") done(A.update("categories", "id=eq." + id, { is_active: !c.is_active }));
          else if (window.confirm("حذف التصنيف؟")) done(A.remove("categories", "id=eq." + id));
        };
      });
    }).catch(function (e) { list.innerHTML = msg("err", m(e)); });
  }

  init();
})();
