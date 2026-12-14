/* سلة الطلبات — بتتخزن في متصفح الزبون بس */
(function () {
  var KEY = "ra_cart_v1";

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function write(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    paint();
    document.dispatchEvent(new CustomEvent("cart:change", { detail: items }));
  }
  function key(id, ml) { return id + "|" + ml; }

  function add(id, ml, qty) {
    var items = read(), k = key(id, ml), found = null;
    for (var i = 0; i < items.length; i++) if (key(items[i].id, items[i].ml) === k) found = items[i];
    if (found) found.qty += (qty || 1);
    else items.push({ id: id, ml: ml, qty: qty || 1 });
    write(items);
  }
  function setQty(id, ml, qty) {
    var items = read(), k = key(id, ml);
    items = items.map(function (it) { return key(it.id, it.ml) === k ? { id: it.id, ml: it.ml, qty: Math.max(0, qty) } : it; })
                 .filter(function (it) { return it.qty > 0; });
    write(items);
  }
  function remove(id, ml) {
    var k = key(id, ml);
    write(read().filter(function (it) { return key(it.id, it.ml) !== k; }));
  }
  function clear() { write([]); }
  function count() { return read().reduce(function (n, it) { return n + it.qty; }, 0); }

  function paint() {
    var n = count();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = n ? String(n) : "";
      el.hidden = n === 0;
    });
  }

  window.Cart = { read: read, add: add, setQty: setQty, remove: remove, clear: clear, count: count, paint: paint };
  if (document.readyState !== "loading") paint();
  else document.addEventListener("DOMContentLoaded", paint);
})();
