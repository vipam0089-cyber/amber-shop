/* ============================================================
   لوحة إدارة المتجر — عطور العنبر الملكي
   بتعدّل data.js والصور على ريبو GitHub مباشرة.
   المفتاح (token) بيتحفظ في متصفح الأدمن بس.
   ============================================================ */
(function () {
  "use strict";

  var CFG = { owner: "vipam0089-cyber", repo: "amber-shop", branch: "main" };
  var TKEY = "ra_admin_token";
  var DKEY = "ra_admin_draft";
  var API = "https://api.github.com";

  var state = { token: localStorage.getItem(TKEY) || "", sha: null, products: [], dirty: false, busy: false };

  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- أدوات ---------- */
  function b64ToText(b64) {
    var bin = atob(String(b64).replace(/\s/g, ""));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }
  function textToB64(txt) {
    var bytes = new TextEncoder().encode(txt);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function blobToB64(blob) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(String(fr.result).split(",")[1]); };
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
  }

  function toast(msg, bad) {
    var t = $("#toast");
    t.textContent = msg;
    t.className = "adm-toast" + (bad ? " is-bad" : "");
    t.hidden = false;
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.hidden = true; }, 3200);
  }

  function gh(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({
      Authorization: "Bearer " + state.token,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    }, opts.headers || {});
    return fetch(API + path, opts).then(function (r) {
      if (r.status === 401 || r.status === 403) throw new Error("المفتاح مرفوض أو مالوش صلاحية على الريبو");
      if (r.status === 404) throw new Error("مش لاقي الملف أو الريبو");
      if (!r.ok) return r.text().then(function (t) { throw new Error("GitHub: " + r.status + " " + t.slice(0, 120)); });
      return r.json();
    });
  }

  /* ---------- قراءة وكتابة data.js ---------- */
  var START = "/* ADMIN:DATA:START */";
  var END = "/* ADMIN:DATA:END */";

  function parseProducts(text) {
    var a = text.indexOf(START), b = text.indexOf(END);
    if (a < 0 || b < 0) throw new Error("الملف مش متجهز للتعديل من الصفحة (مفيش علامات)");
    var seg = text.slice(a + START.length, b);
    var k = seg.indexOf("var SEED_PRODUCTS");
    var from = seg.indexOf("[", k), to = seg.lastIndexOf("]");
    if (k < 0 || from < 0 || to < 0) throw new Error("مفيش بيانات عطور في الملف");
    return JSON.parse(seg.slice(from, to + 1));
  }

  function serializeProducts(text, products) {
    var a = text.indexOf(START), b = text.indexOf(END);
    var ver = new Date().toISOString().replace(/\.\d+Z$/, "");
    return text.slice(0, a + START.length) +
      "\nvar DATA_VERSION = " + JSON.stringify(ver) + ";" +
      "\nvar SEED_PRODUCTS = " + JSON.stringify(products, null, 2) + ";\n" + text.slice(b);
  }

  function loadData() {
    return gh("/repos/" + CFG.owner + "/" + CFG.repo + "/contents/data.js?ref=" + CFG.branch).then(function (r) {
      state.sha = r.sha;
      state.raw = b64ToText(r.content);
      state.products = parseProducts(state.raw);
      state.dirty = false;
      render();
    });
  }

  function saveData() {
    var next = serializeProducts(state.raw, state.products);
    return gh("/repos/" + CFG.owner + "/" + CFG.repo + "/contents/data.js", {
      method: "PUT",
      body: JSON.stringify({
        message: "admin: تعديل الأسعار والعرض (" + new Date().toISOString().slice(0, 16).replace("T", " ") + ")",
        content: textToB64(next),
        sha: state.sha,
        branch: CFG.branch
      })
    }).then(function (r) {
      state.sha = r.content.sha;
      state.raw = next;
    });
  }

  /* ---------- الصور ---------- */
  function resizeImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1200;
        var w = img.naturalWidth, h = img.naturalHeight;
        var k = Math.min(1, max / Math.max(w, h));
        var cw = Math.round(w * k), ch = Math.round(h * k);
        var cv = document.createElement("canvas");
        cv.width = cw; cv.height = ch;
        cv.getContext("2d").drawImage(img, 0, 0, cw, ch);
        URL.revokeObjectURL(url);
        var type = "image/webp";
        cv.toBlob(function (blob) {
          if (!blob) { type = "image/jpeg"; cv.toBlob(function (b2) { resolve({ blob: b2, type: type, w: cw, h: ch }); }, type, 0.82); return; }
          resolve({ blob: blob, type: type, w: cw, h: ch });
        }, type, 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("الصورة مش مقروءة")); };
      img.src = url;
    });
  }

  function uploadImage(prod, file) {
    return resizeImage(file).then(function (out) {
      var ext = out.type === "image/png" ? "png" : (out.type === "image/jpeg" ? "jpg" : "webp");
      var path = "img/products/" + prod.id + "." + ext;
      return blobToB64(out.blob).then(function (b64) {
        return gh("/repos/" + CFG.owner + "/" + CFG.repo + "/contents/" + path, {
          method: "GET"
        }).then(function (r) { return r.sha; }).catch(function () { return null; }).then(function (sha) {
          var body = { message: "admin: صورة " + prod.name, content: b64, branch: CFG.branch };
          if (sha) body.sha = sha;
          return gh("/repos/" + CFG.owner + "/" + CFG.repo + "/contents/" + path, {
            method: "PUT",
            body: JSON.stringify(body)
          });
        });
      }).then(function () { return { path: path, kb: Math.round(out.blob.size / 1024), w: out.w, h: out.h }; });
    });
  }

  /* ---------- الرسم ---------- */
  function money(n) { return Number(n || 0).toLocaleString("en-US"); }

  function cardHTML(p) {
    var h = 0; for (var i = 0; i < p.id.length; i++) h = (h * 31 + p.id.charCodeAt(i)) % 5;
    var thumb = p.image ? p.image : "img/brand/b" + (h + 1) + ".webp";
    var sizes = (p.sizes || []).map(function (s, i) {
      return '<div class="adm-size" data-i="' + i + '">' +
        '<span class="adm-ml">' + esc(s.ml) + " مل</span>" +
        '<label class="adm-mini">السعر<input class="adm-input adm-price" type="number" inputmode="numeric" value="' + esc(s.from) + '"></label>' +
        '<label class="adm-mini">قبل الخصم<input class="adm-input adm-sale" type="number" inputmode="numeric" value="' + (s.sale == null ? "" : esc(s.sale)) + '" placeholder="—"></label>' +
        '<label class="adm-check"><input type="checkbox" class="adm-stock"' + (s.stock === false ? "" : " checked") + "> متوفر</label>" +
        "</div>";
    }).join("");

    return '<article class="adm-card' + (p.visible === false ? " is-hidden" : "") + '" data-id="' + esc(p.id) + '">' +
      '<div class="adm-card-top">' +
        '<img class="adm-thumb" src="' + esc(thumb) + '" alt="" onerror="this.src=&quot;img/logo-ra.webp&quot;">' +
        "<div class=\"adm-card-id\">" +
          "<h3>" + esc(p.name) + "</h3>" +
          "<span>" + esc(p.cat) + " · " + esc(p.id) + "</span>" +
        "</div>" +
        '<label class="adm-check adm-vis"><input type="checkbox" class="adm-visible"' + (p.visible === false ? "" : " checked") + "> ظاهر</label>" +
      "</div>" +
      '<div class="adm-sizes">' + sizes + "</div>" +
      '<div class="adm-card-actions">' +
        '<label class="btn btn-ghost adm-small adm-file">صورة جديدة<input type="file" accept="image/*" capture="environment" hidden></label>' +
        '<button class="adm-del" type="button">حذف</button>' +
      "</div>" +
      "</article>";
  }

  function render() {
    var q = ($("#search").value || "").trim();
    var list = state.products.filter(function (p) { return !q || p.name.indexOf(q) >= 0 || p.id.indexOf(q) >= 0; });
    $("#list").innerHTML = list.map(cardHTML).join("") || '<p class="adm-empty">مفيش نتائج</p>';
    $("#savebar").hidden = !state.dirty;
  }

  function markDirty() {
    state.dirty = true;
    $("#savebar").hidden = false;
    $("#saveMsg").textContent = "فيه تعديلات مش محفوظة";
  }

  function prod(id) {
    for (var i = 0; i < state.products.length; i++) if (state.products[i].id === id) return state.products[i];
    return null;
  }

  /* ---------- الأحداث ---------- */
  function bindPanel() {
    $("#search").addEventListener("input", render);

    $("#list").addEventListener("input", function (e) {
      var card = e.target.closest(".adm-card"); if (!card) return;
      var p = prod(card.getAttribute("data-id")); if (!p) return;
      var row = e.target.closest(".adm-size");
      if (row) {
        var s = p.sizes[Number(row.getAttribute("data-i"))];
        if (e.target.classList.contains("adm-price")) s.from = Number(e.target.value || 0);
        if (e.target.classList.contains("adm-sale")) s.sale = e.target.value === "" ? null : Number(e.target.value);
        if (e.target.classList.contains("adm-stock")) s.stock = e.target.checked;
        markDirty();
        return;
      }
      if (e.target.classList.contains("adm-visible")) {
        p.visible = e.target.checked;
        card.classList.toggle("is-hidden", !e.target.checked);
        markDirty();
      }
    });

    $("#list").addEventListener("change", function (e) {
      if (!e.target.matches('input[type="file"]')) return;
      var card = e.target.closest(".adm-card"); if (!card) return;
      var p = prod(card.getAttribute("data-id"));
      var f = e.target.files && e.target.files[0];
      if (!p || !f) return;
      toast("بصغّر الصورة وبرفعها…");
      uploadImage(p, f).then(function (r) {
        p.image = r.path;
        card.querySelector(".adm-thumb").src = r.path + "?v=" + Date.now();
        markDirty();
        toast("الصورة اترفعت (" + r.kb + " كيلو، " + r.w + "×" + r.h + ")");
      }).catch(function (err) { toast(err.message, true); });
      e.target.value = "";
    });

    $("#list").addEventListener("click", function (e) {
      if (!e.target.classList.contains("adm-del")) return;
      var card = e.target.closest(".adm-card");
      var p = prod(card.getAttribute("data-id"));
      if (!p) return;
      if (!confirm("تحذف " + p.name + " نهائي من الكتالوج؟")) return;
      state.products = state.products.filter(function (x) { return x.id !== p.id; });
      markDirty();
      render();
    });

    $("#saveBtn").addEventListener("click", function () {
      if (state.busy) return;
      state.busy = true;
      $("#saveMsg").textContent = "بيحفظ…";
      saveData().then(function () {
        state.dirty = false;
        $("#savebar").hidden = true;
        toast("اتحفظ. الموقع بيتحدّث في أقل من دقيقتين");
      }).catch(function (err) { $("#saveMsg").textContent = "فشل الحفظ"; toast(err.message, true); })
        .then(function () { state.busy = false; });
    });

    /* عطر جديد */
    $("#addBtn").addEventListener("click", function () { $("#newForm").hidden = false; $("#nName").focus(); });
    $("#cancelNew").addEventListener("click", function () { $("#newForm").hidden = true; });
    $("#createBtn").addEventListener("click", function () {
      var name = $("#nName").value.trim();
      var err = $("#newErr");
      if (!name) { err.textContent = "اكتب اسم العطر"; err.hidden = false; return; }
      var id = "p" + Date.now().toString(36);
      var sizes = [["n30", 30], ["n50", 50], ["n100", 100]].map(function (pair) {
        return { ml: pair[1], from: Number($("#" + pair[0]).value || 0), stock: true, sale: null };
      });
      state.products.unshift({
        id: id, name: name, cat: $("#nCat").value, tag: $("#nCat").value,
        desc: $("#nDesc").value.trim(), visible: true, sizes: sizes
      });
      err.hidden = true;
      $("#newForm").hidden = true;
      ["#nName", "#nDesc", "#n30", "#n50", "#n100"].forEach(function (s) { $(s).value = ""; });
      markDirty();
      render();
      toast("العطر اتضاف — دوس حفظ عشان يظهر على الموقع");
    });
  }

  /* ---------- القفل ---------- */
  function unlock() {
    var t = $("#tokenInput").value.trim();
    if (!t) return;
    var err = $("#gateErr");
    err.hidden = true;
    $("#unlockBtn").disabled = true;
    state.token = t;
    gh("/repos/" + CFG.owner + "/" + CFG.repo).then(function (r) {
      if (!r.permissions || !r.permissions.push) throw new Error("المفتاح مالوش صلاحية كتابة على الريبو");
      localStorage.setItem(TKEY, t);
      showPanel();
      return loadData();
    }).catch(function (e) {
      state.token = "";
      err.textContent = e.message;
      err.hidden = false;
    }).then(function () { $("#unlockBtn").disabled = false; });
  }

  function showPanel() {
    $("#gate").hidden = true;
    $("#panel").hidden = false;
    $("#logoutBtn").hidden = false;
    $("#status").textContent = "متصل بـ " + CFG.repo;
    $("#status").classList.add("is-on");
  }

  function lock() {
    localStorage.removeItem(TKEY);
    state.token = ""; state.products = []; state.sha = null; state.dirty = false;
    $("#panel").hidden = true; $("#gate").hidden = false;
    $("#logoutBtn").hidden = true;
    $("#status").textContent = "مقفول";
    $("#status").classList.remove("is-on");
    $("#tokenInput").value = "";
  }

  document.addEventListener("DOMContentLoaded", function () {
    $("#repoName").textContent = CFG.owner + "/" + CFG.repo;
    bindPanel();
    $("#unlockBtn").addEventListener("click", unlock);
    $("#tokenInput").addEventListener("keydown", function (e) { if (e.key === "Enter") unlock(); });
    $("#logoutBtn").addEventListener("click", lock);
    if (state.token) { $("#tokenInput").value = state.token; unlock(); }
    window.addEventListener("beforeunload", function (e) { if (state.dirty) { e.preventDefault(); e.returnValue = ""; } });
  });
})();
