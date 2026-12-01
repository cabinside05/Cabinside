/* Minimal Supabase REST client (no dependencies): auth, PostgREST, Storage. */
(function (w) {
  "use strict";
  var C = w.CAB_MARKET_CONFIG;
  var SKEY = "cabm.session";
  var session = null;
  try { session = JSON.parse(localStorage.getItem(SKEY) || "null"); } catch (e) {}

  function save(s) {
    session = s;
    try { s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY); } catch (e) {}
    listeners.forEach(function (f) { try { f(s); } catch (e) {} });
  }
  var listeners = [];

  function normSession(d) {
    if (!d || !d.access_token) return null;
    return { access_token: d.access_token, refresh_token: d.refresh_token, user: d.user,
             expires_at: d.expires_at || (Math.floor(Date.now() / 1000) + (d.expires_in || 3600)) };
  }

  function baseHeaders(extra) {
    var h = { apikey: C.key };
    h.Authorization = "Bearer " + (session ? session.access_token : C.key);
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function parseErr(status, body) {
    var msg = (body && (body.message || body.msg || body.error_description || body.error)) || ("HTTP " + status);
    var e = new Error(msg); e.status = status; e.code = body && body.code; return e;
  }

  var refreshing = null;
  function ensureFresh() {
    if (!session || !session.refresh_token) return Promise.resolve();
    if (session.expires_at - 30 > Date.now() / 1000) return Promise.resolve();
    if (!refreshing) {
      refreshing = fetch(C.url + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (x) { save(x.ok ? normSession(x.d) : null); })
        .catch(function () {})
        .then(function () { refreshing = null; });
    }
    return refreshing;
  }

  function request(url, opts) {
    return ensureFresh().then(function () {
      opts = opts || {};
      opts.headers = baseHeaders(opts.headers);
      return fetch(url, opts);
    });
  }

  function json(r) {
    return r.text().then(function (t) {
      var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
      if (!r.ok) throw parseErr(r.status, d);
      return { data: d, res: r };
    });
  }

  var api = {
    cfg: C,
    get user() { return session ? session.user : null; },
    onAuth: function (f) { listeners.push(f); },

    signUp: function (email, password, name) {
      return fetch(C.url + "/auth/v1/signup", {
        method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password, data: { display_name: name } })
      }).then(json).then(function (x) {
        var s = normSession(x.data);
        if (s) { save(s); return { signedIn: true }; }
        return { signedIn: false };
      });
    },
    signIn: function (email, password) {
      return fetch(C.url + "/auth/v1/token?grant_type=password", {
        method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      }).then(json).then(function (x) { save(normSession(x.data)); });
    },
    signOut: function () {
      var p = session ? request(C.url + "/auth/v1/logout", { method: "POST" }).catch(function () {}) : Promise.resolve();
      return p.then(function () { save(null); });
    },

    /* GET /rest/v1/<table>?<query>; opts: {count:true, from, to, single} */
    select: function (table, query, opts) {
      opts = opts || {};
      var h = {};
      if (opts.count) h.Prefer = "count=exact";
      if (opts.to != null) { h.Range = (opts.from || 0) + "-" + opts.to; h["Range-Unit"] = "items"; }
      return request(C.url + "/rest/v1/" + table + "?" + (query || ""), { headers: h }).then(json).then(function (x) {
        var total = null, cr = x.res.headers.get("Content-Range");
        if (cr && cr.indexOf("/") > -1) { var t = cr.split("/")[1]; if (t !== "*") total = parseInt(t, 10); }
        return { data: x.data || [], total: total };
      });
    },
    insert: function (table, row, returning) {
      return request(C.url + "/rest/v1/" + table + (returning ? "?select=" + returning : ""), {
        method: "POST",
        headers: { "Content-Type": "application/json", Prefer: returning ? "return=representation" : "return=minimal" },
        body: JSON.stringify(row)
      }).then(json).then(function (x) { return x.data; });
    },
    update: function (table, filter, patch) {
      return request(C.url + "/rest/v1/" + table + "?" + filter, {
        method: "PATCH", headers: { "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify(patch)
      }).then(json).then(function (x) { return x.data; });
    },
    remove: function (table, filter) {
      return request(C.url + "/rest/v1/" + table + "?" + filter, { method: "DELETE", headers: { Prefer: "return=representation" } })
        .then(json).then(function (x) { return x.data; });
    },
    rpc: function (name, args) {
      return request(C.url + "/rest/v1/rpc/" + name, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(args || {})
      }).then(json).then(function (x) { return x.data; });
    },

    /* Storage */
    publicUrl: function (path) {
      return C.url + "/storage/v1/object/public/" + encodeURIComponent(C.bucket) + "/" + path.split("/").map(encodeURIComponent).join("/");
    },
    upload: function (path, blob, onProgress) {
      return ensureFresh().then(function () {
        return new Promise(function (resolve, reject) {
          var x = new XMLHttpRequest();
          x.open("POST", C.url + "/storage/v1/object/" + encodeURIComponent(C.bucket) + "/" + path.split("/").map(encodeURIComponent).join("/"));
          x.setRequestHeader("apikey", C.key);
          x.setRequestHeader("Authorization", "Bearer " + (session ? session.access_token : C.key));
          x.setRequestHeader("Content-Type", blob.type);
          x.setRequestHeader("x-upsert", "false");
          x.setRequestHeader("cache-control", "max-age=31536000");
          x.upload.onprogress = function (e) { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
          x.onload = function () {
            if (x.status >= 200 && x.status < 300) return resolve(path);
            var d = null; try { d = JSON.parse(x.responseText); } catch (e) {}
            reject(parseErr(x.status, d));
          };
          x.onerror = function () { reject(new Error("network")); };
          x.send(blob);
        });
      });
    },
    removeFiles: function (paths) {
      if (!paths.length) return Promise.resolve();
      return request(C.url + "/storage/v1/object/" + encodeURIComponent(C.bucket), {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: paths })
      }).then(json);
    }
  };

  /* ---------- helpers ---------- */
  api.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  api.price = function (n) { return "\u2066" + Number(n).toLocaleString("en-US") + "\u2069 \u062f\u062c"; };
  api.ago = function (iso) {
    var s = Math.max(1, Math.floor((Date.now() - Date.parse(iso)) / 1000));
    if (s < 60) return "الآن";
    var m = Math.floor(s / 60); if (m < 60) return "منذ " + m + " د";
    var h = Math.floor(m / 60); if (h < 24) return "منذ " + h + " س";
    var d = Math.floor(h / 24); if (d < 30) return "منذ " + d + " يوم";
    return new Date(iso).toLocaleDateString("fr-FR");
  };
  /* Algerian phone -> "0XXXXXXXXX" or null (mirrors the database function) */
  api.normPhone = function (p) {
    var d = String(p || "").replace(/[^0-9+]/g, "");
    d = d.replace(/^(\+|00)?213(?=[0-9]{8,9}$)/, "").replace(/^\+/, "");
    if (/^[2-7][0-9]{7,8}$/.test(d)) d = "0" + d;
    return (/^0[567][0-9]{8}$/.test(d) || /^0[234][0-9]{7,8}$/.test(d)) ? d : null;
  };
  api.waLink = function (whatsapp, title) {
    var n = api.normPhone(whatsapp); if (!n || !/^0[567]/.test(n)) return null;
    var msg = "السلام عليكم، أنا مهتم بإعلانك «" + title + "» على CAB Market";
    return "https://wa.me/213" + n.slice(1) + "?text=" + encodeURIComponent(msg);
  };
  api.WILAYAS = ["أدرار","الشلف","الأغواط","أم البواقي","باتنة","بجاية","بسكرة","بشار","البليدة","البويرة","تمنراست","تبسة","تلمسان","تيارت","تيزي وزو","الجزائر","الجلفة","جيجل","سطيف","سعيدة","سكيكدة","سيدي بلعباس","عنابة","قالمة","قسنطينة","المدية","مستغانم","المسيلة","معسكر","ورقلة","وهران","البيض","إليزي","برج بوعريريج","بومرداس","الطارف","تندوف","تيسمسيلت","الوادي","خنشلة","سوق أهراس","تيبازة","ميلة","عين الدفلى","النعامة","عين تموشنت","غرداية","غليزان","تيميمون","برج باجي مختار","أولاد جلال","بني عباس","عين صالح","عين قزام","تقرت","جانت","المغير","المنيعة"];
  api.wilayaName = function (c) { return c + " - " + (api.WILAYAS[c - 1] || ""); };
  api.REASONS = { spam: "إعلان مزعج / سبام", fraud: "احتيال أو نصب", inappropriate: "محتوى غير لائق", wrong_info: "معلومات خاطئة أو مضللة", other: "سبب آخر" };

  /* Resize/compress an image File -> Blob (webp, max 1600px). Falls back to the original file. */
  api.compress = function (file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var max = 1600, r = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (b) {
            URL.revokeObjectURL(url);
            if (b && b.type === "image/webp" && b.size < file.size) return resolve(b);
            if (b && b.type === "image/webp") return resolve(b.size <= C.maxImageBytes ? b : file);
            resolve(file);
          }, "image/webp", 0.85);
        } catch (e) { resolve(file); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  };
  api.uuid = function () {
    if (w.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); });
  };

  w.CabApi = api;
})(window);
