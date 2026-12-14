/* صفحة العطر بتقرا الأسعار والتوفر من data.js وقت الفتح،
   عشان أي تعديل من لوحة الإدارة يبان فورًا حتى لو الصفحة مبنية من قبل. */
(function () {
  "use strict";
  var money = function (n) { return Number(n).toLocaleString("en-US"); };

  function pid() {
    var b = document.body.getAttribute("data-pid");
    if (b) return b;
    return (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  }

  function absImg(p) {
    if (!p) return null;
    if (/^https?:/.test(p)) return p;
    return "https://vipam0089-cyber.github.io/amber-shop/" + p.replace(/^\.?\//, "");
  }

  function notice() {
    var grid = document.querySelector(".p-grid");
    if (grid) grid.style.display = "none";
    var host = document.querySelector(".p-page") || document.querySelector("main") || document.body;
    var box = document.createElement("div");
    box.className = "p-gone";
    box.innerHTML = '<h2>العطر ده مش معروض حاليًا</h2>' +
      '<p>شوف باقي العطور من <a href="../index.html">الكتالوج</a>، أو كلّمنا على واتساب.</p>';
    host.insertBefore(box, host.firstChild);
  }

  function apply() {
    var DL = window.DataLayer;
    if (!DL || !DL.getProducts) return;
    var id = pid();
    DL.getProducts().then(function (list) {
      var p = null, i;
      for (i = 0; i < list.length; i++) if (list[i].id === id) p = list[i];

      if (!p || p.visible === false) { notice(); return; }

      var byMl = {};
      (p.sizes || []).forEach(function (s) { byMl[Number(s.ml)] = s; });

      Array.prototype.forEach.call(document.querySelectorAll(".p-size"), function (row) {
        var btn = row.querySelector("[data-add]");
        var mlSpan = row.querySelector(".ml");
        var ml = btn ? Number(btn.getAttribute("data-ml"))
          : Number(String(mlSpan ? mlSpan.textContent : "").replace(/[^\d]/g, ""));
        var s = byMl[ml];
        if (!s) return;

        var pr = row.querySelector(".pr");
        if (pr) pr.innerHTML = s.sale
          ? money(s.sale) + " ج.م <s>" + money(s.from) + "</s>"
          : money(s.from) + " ج.م";

        if (s.stock === false) {
          row.classList.add("is-out");
          if (btn) {
            var dead = document.createElement("button");
            dead.type = "button";
            dead.disabled = true;
            dead.textContent = "نفد";
            btn.replaceWith(dead);
          }
        }
      });

      /* JSON-LD */
      var ld = document.querySelector('script[type="application/ld+json"]');
      if (ld) {
        try {
          var o = JSON.parse(ld.textContent);
          var live = (p.sizes || []).filter(function (s) { return s.stock !== false; })
            .map(function (s) { return s.sale || s.from; });
          var all = (p.sizes || []).map(function (s) { return s.sale || s.from; });
          var use = live.length ? live : all;
          if (o.offers) {
            if (use.length) { o.offers.lowPrice = Math.min.apply(null, use); o.offers.highPrice = Math.max.apply(null, use); }
            o.offers.offerCount = (p.sizes || []).length;
            o.offers.availability = live.length ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
          }
          var ai = absImg(p.image);
          if (ai) o.image = [ai];
          ld.textContent = JSON.stringify(o);
        } catch (e) { /* سيب الـ JSON-LD زي ما هو */ }
      }

      /* صورة العطر */
      var img = document.querySelector(".p-media img");
      if (img && p.image && !/^https?:/.test(p.image)) {
        img.src = "../" + p.image.replace(/^\.?\//, "");
      }
    });
  }

  if (window.DataLayer) apply();
  else document.addEventListener("data:ready", apply);
})();
