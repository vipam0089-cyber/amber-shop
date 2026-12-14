/* ============================================================
   طبقة البيانات (Data Layer) — الملف الوحيد اللي بيتكلم مع التخزين
   ------------------------------------------------------------
   دلوقتي: بيانات محلية في المتصفح (localStorage) — نسخة تجريبية.
   بعدين: نفس الدوال دي بتتنفّذ على السيرفر (Supabase / Firebase / أي API)
   من غير ما الواجهة أو شاشة الإدارة تتغير.

   كل الدوال async وبترجع Promise، عشان الاستبدال يبقى نسخ ولزق.
   ============================================================ */

(function () {
  var KEY_PRODUCTS = "ra_products_v2";
  var KEY_VERSION  = "ra_products_ver";
  var KEY_SETTINGS = "ra_settings_v1";
  var KEY_SESSION  = "ra_session_v1";

  /* ---- بيانات البداية (بتتحط أول مرة بس) ---- */
/* ADMIN:DATA:START */
var DATA_VERSION = "2026-12-14T13:45:00";
  var SEED_PRODUCTS = [
    /* ---- العطور الشرقية / الخليجي ---- */
    { id: "oud-abyad", name: "عود أبيض", cat: "eastern", tag: "شرقي / خليجي", desc: "عود أبيض ناعم، دفء شرقي وثبات يدوم طول اليوم.", visible: true, sizes: [{ml:30,from:250,stock:true,sale:null},{ml:50,from:400,stock:true,sale:null},{ml:100,from:700,stock:true,sale:null}] },
    { id: "sultan", name: "سلطان العطور", cat: "eastern", tag: "شرقي / خليجي", desc: "خلطة سلطانية غنية، للي بيحب العطر الثقيل اللي بيفضل معاه.", visible: true, sizes: [{ml:30,from:280,stock:true,sale:null},{ml:50,from:450,stock:true,sale:null},{ml:100,from:780,stock:true,sale:null}] },
    { id: "black-oud", name: "بلاك عود", cat: "eastern", tag: "شرقي / خليجي", desc: "عود غامق بلمسة دخانية، للسهرات والمناسبات.", visible: true, sizes: [{ml:30,from:260,stock:true,sale:null},{ml:50,from:420,stock:true,sale:null},{ml:100,from:730,stock:true,sale:null}] },
    { id: "imperial", name: "امبريال فالي", cat: "eastern", tag: "شرقي / خليجي", desc: "شرقي كلاسيكي هادي، راقي ومش مزعج.", visible: true, sizes: [{ml:30,from:240,stock:true,sale:null},{ml:50,from:390,stock:true,sale:null},{ml:100,from:680,stock:true,sale:null}] },
    { id: "torab", name: "تراب الذهب", cat: "eastern", tag: "شرقي / خليجي", desc: "عود ومسك دافئ، ثباته عالي على الهدوم.", visible: true, sizes: [{ml:30,from:250,stock:true,sale:null},{ml:50,from:410,stock:true,sale:null},{ml:100,from:720,stock:true,sale:null}] },
    { id: "oud-bouquet", name: "عود بوكيه", cat: "eastern", tag: "شرقي / خليجي", desc: "بوكيه عود متوازن، حلو وخفيف نسبيًا.", visible: true, sizes: [{ml:30,from:240,stock:true,sale:null},{ml:50,from:390,stock:true,sale:null},{ml:100,from:680,stock:true,sale:null}] },

    /* ---- العطور الرجالية ---- */
    { id: "khamra", name: "خمرة", cat: "him", tag: "رجالي", desc: "قرفة وجوزة الطيب وحبوب التونكا والعنبر — دافئ وجاذب.", notes: ["قرفة","جوزة الطيب","حبوب التونكا","عنبر"], visible: true, sizes: [{ml:30,from:220,stock:true,sale:null},{ml:50,from:380,stock:true,sale:null},{ml:100,from:650,stock:true,sale:null}] },
    { id: "sauvage", name: "سوفاج", cat: "him", tag: "رجالي", desc: "منعش وحاد، فوحانه قوي، يصلح لكل يوم.", visible: true, sizes: [{ml:30,from:230,stock:true,sale:null},{ml:50,from:390,stock:true,sale:null},{ml:100,from:660,stock:true,sale:null}] },
    { id: "invictus", name: "إنفكتوس الكسير", cat: "him", tag: "رجالي", desc: "حلو ومنعش، شبابي، مناسب للصيف والجيم.", visible: true, sizes: [{ml:30,from:230,stock:true,sale:null},{ml:50,from:390,stock:true,sale:null},{ml:100,from:660,stock:true,sale:null}] },
    { id: "stronger", name: "سترونجر ويديو", cat: "him", tag: "رجالي", desc: "فانيلا وتوابل، دافئ وثقيل للشتا.", visible: true, sizes: [{ml:30,from:240,stock:true,sale:null},{ml:50,from:400,stock:true,sale:null},{ml:100,from:680,stock:true,sale:null}] },
    { id: "black-xs", name: "بلاك ليكسز", cat: "him", tag: "رجالي", image: "img/products/black-xs.webp", desc: "ليمون ولافندر فوق قلب جرجير ونسمات بحرية، وينتهي بعنبر وبتشولي.", notes: ["ليمون + لافندر","جرجير + نسمات بحرية","عنبر + بتشولي"], pyramid: {top:["ليمون","لافندر"],heart:["جرجير","نسمات بحرية"],base:["عنبر","بتشولي"]}, visible: true, sizes: [{ml:30,from:250,stock:true,sale:null},{ml:50,from:420,stock:true,sale:null},{ml:100,from:700,stock:true,sale:null}] },
    { id: "one-million", name: "ون مليون", cat: "him", tag: "رجالي", desc: "توابل ذهبية وحلاوة خفيفة، كلاسيكي للخروجات.", visible: true, sizes: [{ml:30,from:240,stock:true,sale:null},{ml:50,from:400,stock:true,sale:null},{ml:100,from:680,stock:true,sale:null}] },

    /* ---- العطور النسائية ---- */
    { id: "good-girl", name: "جود جيرل", cat: "her", tag: "نسائي", image: "img/products/good-girl.webp", desc: "لوز وقهوة في الافتتاحية، قلب من الياسمين والورد، وقاعدة تونكا وكاكاو وصندل.", notes: ["برغموت + لوز + قهوة","ياسمين + سوسن + ورد","تونكا + كاكاو + صندل"], pyramid: {top:["برغموت","لوز","قهوة"],heart:["ياسمين","سوسن","ورد"],base:["تونكا","كاكاو","صندل"]}, visible: true, sizes: [{ml:30,from:250,stock:true,sale:null},{ml:50,from:420,stock:true,sale:null},{ml:100,from:700,stock:true,sale:null}] },
    { id: "libre", name: "ليبر", cat: "her", tag: "نسائي", desc: "لافندر وورد، حلو وأنيق وهادي.", visible: true, sizes: [{ml:30,from:240,stock:true,sale:null},{ml:50,from:400,stock:true,sale:null},{ml:100,from:680,stock:true,sale:null}] },
    { id: "si-blanc", name: "سي بيانك", cat: "her", tag: "نسائي", desc: "فانيلا ناعمة ومسك أبيض، نظيف وراقي.", visible: true, sizes: [{ml:30,from:240,stock:true,sale:null},{ml:50,from:400,stock:true,sale:null},{ml:100,from:680,stock:true,sale:null}] },
    { id: "shock", name: "شوك شوجر", cat: "her", tag: "نسائي", desc: "حلو جدًا، فانيليا وكراميل، للبنات اللي بتحب الحلاوة.", visible: true, sizes: [{ml:30,from:230,stock:true,sale:null},{ml:50,from:390,stock:true,sale:null},{ml:100,from:660,stock:true,sale:null}] },
    { id: "mancera-rose", name: "مانسيرا روز فانيلا", cat: "her", tag: "نسائي", desc: "ورد وفانيلا شرقي فخم، ثبات عالي.", visible: true, sizes: [{ml:30,from:280,stock:true,sale:null},{ml:50,from:450,stock:true,sale:null},{ml:100,from:780,stock:true,sale:null}] },
    { id: "black-opium", name: "بلاك أوبيوم", cat: "her", tag: "نسائي", desc: "قهوة وفانيلا، ليلي وجاذب.", visible: true, sizes: [{ml:30,from:260,stock:true,sale:null},{ml:50,from:430,stock:true,sale:null},{ml:100,from:720,stock:true,sale:null}] },

    /* ---- عطور النيش ---- */
    { id: "baccarat", name: "بكرات روج", cat: "niche", tag: "نيش", desc: "حلو زجاجي، فوحانه عالي، والأكثر طلبًا عندنا.", visible: true, sizes: [{ml:30,from:320,stock:true,sale:null},{ml:50,from:520,stock:true,sale:null},{ml:100,from:880,stock:true,sale:null}] },
    { id: "black-afgano", name: "بلاك أفغانو", cat: "niche", tag: "نيش", desc: "تبغ وعود وحشيش، ثقيل ومميز.", visible: true, sizes: [{ml:30,from:320,stock:true,sale:null},{ml:50,from:520,stock:true,sale:null},{ml:100,from:880,stock:true,sale:null}] },
    { id: "tobacco-vanilla", name: "توباكو فانيلا", cat: "niche", tag: "نيش", desc: "تبغ وفانيلا، دافئ وفخم للشتا.", visible: true, sizes: [{ml:30,from:340,stock:true,sale:null},{ml:50,from:540,stock:true,sale:null},{ml:100,from:920,stock:true,sale:null}] },
    { id: "afternoon-swim", name: "أفتر نون سويم", cat: "niche", tag: "نيش", desc: "حمضيات وبحر، صيفي ومنعش.", visible: true, sizes: [{ml:30,from:320,stock:true,sale:null},{ml:50,from:520,stock:true,sale:null},{ml:100,from:880,stock:true,sale:null}] },
    { id: "imagination", name: "إمجيشنس", cat: "niche", tag: "نيش", desc: "شاي وليمون وفانيلا، نضيف ومميز.", visible: true, sizes: [{ml:30,from:340,stock:true,sale:null},{ml:50,from:540,stock:true,sale:null},{ml:100,from:920,stock:true,sale:null}] },
    { id: "black-orchid", name: "بلاك أوركيد", cat: "niche", tag: "نيش", desc: "زهور داكنة وفواكه، غامق وجاذب.", visible: true, sizes: [{ml:30,from:300,stock:true,sale:null},{ml:50,from:500,stock:true,sale:null},{ml:100,from:850,stock:true,sale:null}] }
  ];
/* ADMIN:DATA:END */


  /* ---- القائمة الكاملة للأسماء (زي ما هي في لستة المحل) ---- */
  var FULL_LIST = [
    { title: "العطور الشرقية / الخليجي", sub: "EASTERN / KHALIJI", items: ["عود أبيض","سلطان العطور","بلاك عود","عود بوكيه","امبريال فالي","مضاوي","تراب الذهب","أمير العود","كلمات","إحساس","العريد","وودي العربية للعود","عود وود","عود نورسو","شهرة","جواد الليل","عود فور جيرتينس","عود لينك","الوسام","ألف ليلة وليلة","عود ماركوجا","عود أوباد"] },
    { title: "العطور الرجالية", sub: "FOR HIM", items: ["خمر","خمرة قهوة","خمرة واحدة","سوفاج","إنفكتوس الكسير","سترونجر ويديو","سترونجر إنتس","فوباج","أكواديجو","الترمال","الترارين","حاجز جرين","لومال الدهبي","سيلفر سنت","بي إم ديو","لاكوسيت وايت","هاج سينت","دنهل ريد","دنهل بلو","دنهل لندن","دنهل بريستوت","سكي كيه ون","كريد سيلفر","إسكابشر","إيس مياكي","فيرزاتشي إيروس","شامبين","بلو دي شانيل","بالاتينوم","أرتيزي","يوما جام","بوما جام سبورت","مون بلو جنتش","عمرو ديب","هوجو بوس","ليكويز","بلاك إكس إس","لاكوست إشيل","انستيل سيورت","لاكوست ريد","لاكوست بلاك","لايدوس","دركار","شيروتي","سيجار","أودن","أزارو واتيت","أزارو دا موست","ون مليون","212 سيكس","212 VIP","GK","3G","تومي هيل"] },
    { title: "العطور النسائية", sub: "FOR HER", items: ["بربري هير","بارا كاندي","يارا","كريزي لاف","ويك إند","جادور / تندر","ميد نايت","كوول وتر بلو","اسكادل","أوليمبيا","بريتي","كاريرما","اسكيب","مون سياركل","فيري سيكسي ناو","لافي بي","لافي هيفنلي","بومب شيل","مانسيرا روز فانيلا","آنجل نوا","شوك شوجر","روبرت كفالي","ستوبري باند كيك","سي ريد","سي بيانك","جود جيرل","ليبر","جورجينا","روما","إدول إنتس","ديليا دي ماري","لاييلا","بنك بلوميز","فانيلا باودر","28 فانيلا","بلاك أوبيوم (وشاشا)","سكريت شام","مسك طهارة","مسك فراولة","مسك رمان","مسك بيبي بلو","مسك مارشميلو","مسك كاندي"] },
    { title: "عطور النيش", sub: "NICHE", items: ["بكرات روج","أربا بورا","بلاك أفغانو","توباكو فانيلا","توباكو هاني honey","باسفيك شيل","أفتر نون سويم","إمجيشنس","ميجامار","روسيندو ماتيو 5","هاسيفات نيشان","باراودا","التائر","أكسينتو","أليكسندرا 2","ديسجن","بيروس 50","بلاك أوركيد"] }
  ];

  var SEED_SETTINGS = {
    whatsapp: "201015633099",
    showPrices: true,
    /* رابط جدول الأسعار (CSV). سيبها فاضية وبيشتغل على الأسعار المدمجة. */
    sheetUrl: "",
    note: "الأسعار بتتغير من وقت للتاني. السعر النهائي والشحن بيتأكدوا معاك على واتساب قبل ما نجهز الطلب."
  };

  /* ---- تخزين مؤقت في الذاكرة لو المتصفح مانع localStorage ---- */
  var memory = {};
  function safeGet(k) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }
    catch (e) { return memory[k] || null; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { memory[k] = v; }
  }

  function loadProducts() {
    var p = safeGet(KEY_PRODUCTS);
    var ver = safeGet(KEY_VERSION);
    var fresh = (typeof DATA_VERSION !== "undefined") ? DATA_VERSION : "1";
    /* أي تعديل من لوحة الإدارة بيغيّر DATA_VERSION، فالزائر بياخد الأسعار الجديدة فورًا */
    if (!p || !Array.isArray(p) || !p.length || ver !== fresh) {
      p = SEED_PRODUCTS.slice();
      safeSet(KEY_PRODUCTS, p);
      safeSet(KEY_VERSION, fresh);
    }
    return p;
  }
  function saveProducts(list) { safeSet(KEY_PRODUCTS, list); }

  function loadSettings() {
    var s = safeGet(KEY_SETTINGS);
    if (!s) { s = Object.assign({}, SEED_SETTINGS); safeSet(KEY_SETTINGS, s); }
    return Object.assign({}, SEED_SETTINGS, s);
  }

  function normalizeSizes(sizes) {
    if (!Array.isArray(sizes)) return [];
    return sizes
      .map(function (s) {
        var from = (s && s.from !== "" && s.from !== null && s.from !== undefined) ? Number(s.from) : null;
        return { ml: Number(s && s.ml ? s.ml : 0), from: from };
      })
      .filter(function (s) { return s.from !== null && !isNaN(s.from); });
  }

  function uid() { return "p-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---- حساب المدير (تجريبي) ----
     في النسخة الحقيقية الاستبدال هنا: نداء السيرفر اللي بيتحقق من كلمة السر. */
  var DEMO_USER = { user: "amr", pass: "demo1234", name: "عمرو" };


  /* ============================================================
     مزامنة الأسعار من جدول جوجل (CSV)
     - الجدول بيتقرأ مرة واحدة كل تحميل صفحة.
     - لو الجدول مش متاح أو الشبكة قطعت: بترجع البيانات المدمجة زي ما هي.
     - الجدول ما بيكتبش في localStorage، عشان ما يخزّنش أسعار قديمة عند الزائر.
     ============================================================ */
  var SHEET_COLS = ["id", "name", "cat", "tag", "desc", "s30", "s50", "s100", "visible", "image"];

  function parseCSV(text) {
    var rows = [], row = [], cur = "", q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else { q = false; } }
        else { cur += c; }
      } else if (c === '"') { q = true; }
      else if (c === ',') { row.push(cur); cur = ""; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ""; }
      else if (c === '\r') { /* skip */ }
      else { cur += c; }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  function numOrNull(v) {
    var s = String(v == null ? "" : v).replace(/[^\d.]/g, "");
    if (!s) return null;
    var n = Number(s);
    return isFinite(n) && n > 0 ? Math.round(n) : null;
  }

  function boolOrNull(v) {
    var s = String(v == null ? "" : v).trim().toLowerCase();
    if (!s) return null;
    if (s === "0" || s === "لا" || s === "false" || s === "no" || s === "مخفي") return false;
    return true;
  }

  function mergeSheet(rows) {
    if (!rows || rows.length < 2) return 0;
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
    var idx = {};
    head.forEach(function (h, i) { if (h) idx[h] = i; });
    if (idx.id === undefined) return 0;

    var list = loadProducts();
    var byId = {};
    list.forEach(function (p) { byId[p.id] = p; });
    var changed = 0;

    for (var r = 1; r < rows.length; r++) {
      var cells = rows[r] || [];
      if (!String(cells.join("")).trim()) continue;
      var get = function (k) { return idx[k] === undefined ? "" : String(cells[idx[k]] == null ? "" : cells[idx[k]]).trim(); };
      var id = get("id");
      if (!id) continue;

      var p = byId[id];
      if (!p) {
        p = { id: id, name: get("name") || id, cat: get("cat") || "eastern", tag: get("tag"),
              desc: get("desc"), visible: true,
              sizes: [{ ml: 30, from: null }, { ml: 50, from: null }, { ml: 100, from: null }] };
        list.push(p);
        byId[id] = p;
      }

      if (get("name")) p.name = get("name");
      if (get("cat")) p.cat = get("cat");
      if (get("tag")) p.tag = get("tag");
      if (get("desc")) p.desc = get("desc");
      if (get("image")) p.image = get("image");

      var v = boolOrNull(get("visible"));
      if (v !== null) p.visible = v;

      var map = { 30: numOrNull(get("s30")), 50: numOrNull(get("s50")), 100: numOrNull(get("s100")) };
      var sizes = (p.sizes || []).slice();
      [30, 50, 100].forEach(function (ml) {
        if (map[ml] === null) return;
        var hit = sizes.filter(function (s) { return Number(s.ml) === ml; })[0];
        if (hit) { if (hit.from !== map[ml]) { hit.from = map[ml]; changed++; } }
        else { sizes.push({ ml: ml, from: map[ml] }); changed++; }
      });
      sizes.sort(function (a, b) { return Number(a.ml) - Number(b.ml); });
      p.sizes = sizes;
    }
    sheetList = list;
    return changed;
  }

  var sheetPromise = null;
  var sheetList = null;
  function sheetUrlNow() {
    if (typeof window !== "undefined" && window.SHEET_URL) return String(window.SHEET_URL).trim();
    var s = loadSettings();
    return (s && s.sheetUrl ? String(s.sheetUrl) : "").trim();
  }
  function syncSheet() {
    var url = sheetUrlNow();
    if (!url) return Promise.resolve(0);
    if (sheetPromise) return sheetPromise;
    sheetPromise = (async function () {
      try {
        var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
        var joiner = url.indexOf("?") > -1 ? "&" : "?";
        var res = await fetch(url + joiner + "_=" + Date.now(), {
          signal: ctrl ? ctrl.signal : undefined, cache: "no-store", credentials: "omit"
        });
        if (timer) clearTimeout(timer);
        if (!res.ok) return 0;
        var text = await res.text();
        if (/^\s*</.test(text)) return 0;
        return mergeSheet(parseCSV(text));
      } catch (e) { return 0; }
    })();
    return sheetPromise;
  }

  window.DataLayer = {
    /* --- المنتجات --- */
    getProducts: async function () {
      await syncSheet();
      return (sheetList || loadProducts()).slice();
    },
    syncSheet: syncSheet,
    createProduct: async function (data) {
      var list = loadProducts();
      var item = {
        id: uid(),
        name: (data.name || "").trim(),
        cat: data.cat || "perfume",
        tag: (data.tag || "").trim(),
        sizes: normalizeSizes(data.sizes),
        bottle: data.bottle || "b1",
        desc: (data.desc || "").trim(),
        visible: data.visible !== false
      };
      if (!item.name) throw new Error("الاسم مطلوب");
      list.unshift(item);
      saveProducts(list);
      return item;
    },
    updateProduct: async function (id, patch) {
      var list = loadProducts();
      var i = list.findIndex(function (p) { return p.id === id; });
      if (i < 0) throw new Error("المنتج مش موجود");
      var next = Object.assign({}, list[i], patch);
      if (patch.sizes !== undefined) next.sizes = normalizeSizes(patch.sizes);
      list[i] = next;
      saveProducts(list);
      return next;
    },
    deleteProduct: async function (id) {
      var list = loadProducts().filter(function (p) { return p.id !== id; });
      saveProducts(list);
      return true;
    },

    /* --- الإعدادات --- */
    getFullList: async function () { return FULL_LIST.slice(); },

    /* --- الإعدادات --- */
    getSettings: async function () { return loadSettings(); },
    updateSettings: async function (patch) {
      var s = Object.assign(loadSettings(), patch);
      safeSet(KEY_SETTINGS, s);
      return s;
    },

    /* --- الدخول --- */
    login: async function (user, pass) {
      if (user.trim() !== DEMO_USER.user || pass !== DEMO_USER.pass) {
        throw new Error("اسم المستخدم أو كلمة السر غلط");
      }
      var session = { user: DEMO_USER.user, name: DEMO_USER.name, at: Date.now() };
      safeSet(KEY_SESSION, session);
      return session;
    },
    getSession: async function () {
      var s = safeGet(KEY_SESSION);
      if (!s) return null;
      if (Date.now() - s.at > 12 * 60 * 60 * 1000) { safeSet(KEY_SESSION, null); return null; }
      return s;
    },
    logout: async function () { safeSet(KEY_SESSION, null); return true; },

    /* --- إعادة ضبط النسخة التجريبية --- */
    resetDemo: async function () {
      saveProducts(SEED_PRODUCTS.slice());
      safeSet(KEY_SETTINGS, Object.assign({}, SEED_SETTINGS));
      return true;
    }
  };
})();
