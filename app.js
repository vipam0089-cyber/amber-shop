/* الواجهة العامة — بتقرا من DataLayer بس */
(function () {
  var grid = document.getElementById("grid");
  var state = { settings: { whatsapp: "201015633099", showPrices: true, note: "" } };

  function waLink(msg) {
    return "https://wa.me/" + state.settings.whatsapp + "?text=" + encodeURIComponent(msg);
  }

  var toneCache = {}, toneSeq = 0;
  function toneOf(p) {
    var k = String(p.id || p.name || "");
    if (toneCache[k]) return toneCache[k];
    toneSeq++;
    toneCache[k] = "b" + ((toneSeq % 5) + 1);
    return toneCache[k];
  }

  function art(p) {
    if (p.image) {
      return '<img class="card-img" src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">';
    }
    var t = p.bottle && /^b[1-5]$/.test(p.bottle) ? p.bottle : toneOf(p);
    return '<div class="art-ph">' +
      '<img class="art-bg" src="img/brand/' + t + '.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">' +
      '<div class="art-veil"></div>' +
      '<img class="art-mark" src="img/logo-ra.webp" alt="" aria-hidden="true" loading="lazy">' +
      '</div>';
  }

  function card(p) {
    var el = document.createElement("article");
    el.className = "card";
    el.dataset.cat = p.cat;
    el.dataset.search = [p.name, p.desc, p.tag, p.cat].join(" ").toLowerCase();
    var sizes = (p.sizes || []).filter(function (s) { return s.from !== null && s.from !== undefined && s.from !== ""; });
    var sizesHtml = sizes.map(function (s) {
      var price = s.sale ? '<b>من ' + s.sale + " ج.م <s>" + s.from + "</s></b>" : "<b>من " + s.from + " ج.م</b>";
      var out = s.stock === false ? '<em class="sold">نفد</em>' : "";
      return '<div class="size' + (s.stock === false ? " is-out" : "") + '"><span>' + (s.ml ? s.ml + " مل" : "الحجم المتاح") + "</span>" + price + out + "</div>";
    }).join("");
    var firstIn = sizes.filter(function (s) { return s.stock !== false; })[0];
    el.querySelector; 
    el.innerHTML =
      '<div class="card-art' + (p.image ? ' has-photo' : '') + '"><div class="glow"></div>' + art(p) + '</div>' +
      '<div class="card-body">' +
      (p.tag ? '<span class="tag">' + esc(p.tag) + "</span>" : "") +
      "<h3>" + esc(p.name) + "</h3>" +
      "<p>" + esc(p.desc || "") + "</p>" +
      (p.notes && p.notes.length ? '<div class="notes">' + p.notes.map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("") + "</div>" : "") +
      '<div class="price-block">' +
      '<div class="sizes">' + sizesHtml + "</div>" +
      '<p class="price-note">السعر النهائي حسب العطر</p>' +
      '<span class="price-hidden">السعر على واتساب</span>' +
      "</div>" +
      '<div class="card-actions">' +
      (firstIn ? '<button class="btn btn-cart" type="button" data-add="' + esc(p.id) + '" data-ml="' + firstIn.ml + '">أضف للسلة</button>' : '<button class="btn btn-cart" type="button" disabled>نفد</button>') +
      '<a class="btn btn-ghost" href="p/' + esc(p.id) + '.html">التفاصيل</a>' +
      "</div>" +
      '<a class="btn btn-order" target="_blank" rel="noopener" href="' +
      waLink("السلام عليكم، عايز أطلب " + p.name + " من عطور العنبر الملكي") + '">اطلب على واتساب</a>' +
      "</div>";
    el.addEventListener("click", function (ev) {
      var addBtn = ev.target.closest("[data-add]");
      if (addBtn && window.Cart) {
        window.Cart.add(addBtn.getAttribute("data-add"), Number(addBtn.getAttribute("data-ml")), 1);
        addBtn.textContent = "تمت الإضافة ✓";
        addBtn.classList.add("is-added");
        setTimeout(function () { addBtn.textContent = "أضف للسلة"; addBtn.classList.remove("is-added"); }, 1600);
        return;
      }
      if (ev.target.closest("a")) return;
      openModal(p);
    });
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openModal(p); }
    });
    return el;
  }

  function openModal(p) {
    var m = document.getElementById("modal");
    if (!m) return;
    document.getElementById("modalName").textContent = p.name;
    document.getElementById("modalDesc").textContent = p.desc || "";
    var tagEl = document.getElementById("modalTag");
    tagEl.textContent = p.tag || "";
    tagEl.hidden = !p.tag;
    document.getElementById("modalArt").innerHTML = art(p);
    var sizes = (p.sizes || []).filter(function (s) { return s.from !== null && s.from !== undefined && s.from !== ""; });
    var order = document.getElementById("modalOrder");
    var chosen = sizes.length ? sizes[0] : null;
    function paint() {
      document.querySelectorAll("#modalSizes .msize").forEach(function (b) {
        b.classList.toggle("is-on", chosen && b.dataset.ml === String(chosen.ml));
      });
      var label = chosen && chosen.ml ? p.name + " — " + chosen.ml + " مل" : p.name;
      order.setAttribute("href", waLink("السلام عليكم، عايز أطلب " + label + " من عطور العنبر الملكي"));
      order.textContent = chosen && chosen.ml ? "اطلب " + chosen.ml + " مل على واتساب" : "اطلب على واتساب";
    }
    var box = document.getElementById("modalSizes");
    box.innerHTML = "";
    sizes.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "msize";
      b.dataset.ml = String(s.ml);
      b.innerHTML = '<span>' + (s.ml ? s.ml + " مل" : "الحجم المتاح") + "</span><b>من " + s.from + " ج.م</b>";
      b.addEventListener("click", function () { chosen = s; paint(); });
      box.appendChild(b);
    });
    box.hidden = !sizes.length;
    paint();
    m.hidden = false;
    document.body.style.overflow = "hidden";
    m.querySelector(".modal-x").focus();
  }

  function closeModal() {
    var m = document.getElementById("modal");
    if (m) m.hidden = true;
    document.body.style.overflow = "";
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  var ui = { cat: "all", q: "" };

  function applyFilter() {
    var shown = 0;
    document.querySelectorAll(".card").forEach(function (c) {
      var okCat = ui.cat === "all" || c.dataset.cat === ui.cat;
      var okQ = !ui.q || (c.dataset.search || "").indexOf(ui.q) !== -1;
      var on = okCat && okQ;
      c.hidden = !on;
      if (on) shown++;
    });
    var fc = document.getElementById("findCount");
    if (fc) fc.textContent = shown ? shown + " عطر" : "";
    var nr = document.getElementById("noResults");
    if (nr) nr.hidden = shown !== 0;
  }

  function bindFilters() {
    var chips = document.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("is-on"); c.setAttribute("aria-selected", "false"); });
        chip.classList.add("is-on");
        chip.setAttribute("aria-selected", "true");
        ui.cat = chip.getAttribute("data-filter");
        applyFilter();
      });
    });
    var s = document.getElementById("search");
    if (s) {
      s.addEventListener("input", function () {
        ui.q = s.value.trim().toLowerCase();
        applyFilter();
      });
    }
    applyFilter();
  }

  async function render() {
    var products = await window.DataLayer.getProducts();
    var sc = document.getElementById("statCount");
    if (sc) sc.textContent = String(products.filter(function (p) { return p.visible !== false; }).length);
    var settings = await window.DataLayer.getSettings();
    state.settings = settings;

    document.body.classList.toggle("prices-off", settings.showPrices === false);

    var note = document.getElementById("gridNote");
    if (note) note.textContent = settings.note || "";

    if (grid) {
      grid.innerHTML = "";
      products.filter(function (p) { return p.visible !== false; }).forEach(function (p) {
        grid.appendChild(card(p));
      });
    }

    document.querySelectorAll("[data-wa]").forEach(function (a) {
      var msg = a.getAttribute("data-msg") || "السلام عليكم، عايز أستفسر عن عطور العنبر الملكي";
      a.setAttribute("href", waLink(msg));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });

    initHeroVideo();
    renderFullList();
    bindFilters();
  }


  function initHeroVideo() {
    var v = document.getElementById("heroVideo");
    if (!v) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;                       /* صورة الپوستر بس */
    var src = v.querySelector("source");
    if (!src) return;
    var url = (window.matchMedia("(max-width:760px)").matches && src.dataset.srcMobile) || src.dataset.src;
    if (!url) return;
    var loaded = false;
    function load() {
      if (loaded) return;
      loaded = true;
      src.src = url;
      v.load();
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () { /* المتصفح رفض التشغيل التلقائي: الپوستر بيفضل */ });
    }
    if (!("IntersectionObserver" in window)) { load(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { load(); }
        else if (!v.paused) { v.pause(); }
      });
    }, { rootMargin: "240px" });
    io.observe(v);
  }

  async function renderFullList() {
    var box = document.getElementById("listGrid");
    if (!box || !window.DataLayer.getFullList) return;
    var list = await window.DataLayer.getFullList();
    box.innerHTML = list.map(function (g) {
      return '<div class="list-col"><div class="list-head"><h3>' + esc(g.title) + '</h3><span class="list-sub">' + esc(g.sub) + '</span></div><ul>' +
        g.items.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
  }

  document.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-close]")) closeModal();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closeModal();
  });

  function boot() {
    if (!window.DataLayer) { document.addEventListener("data:ready", boot, { once: true }); return; }
    render();
  }
  document.addEventListener("DOMContentLoaded", boot);
  if (document.readyState !== "loading" && window.DataLayer) boot();
})();
