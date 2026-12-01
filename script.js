(function () {
  var FREE = 5000, SHIP = 150, PROMO = { WELCOME10: 0.1 };
  var P = [
    [1, "Wireless Headphones", "Electronics", 3200, 4000, "🎧", "#dbe4ff", 4.7, 312, "Sale", "Over-ear Bluetooth headphones with deep bass, noise isolation and a 30-hour battery."],
    [2, "Smart Watch", "Electronics", 4800, 0, "⌚", "#d6f0ff", 4.5, 187, "New", "Tracks steps, heart rate and sleep. Water resistant with a bright always-on display."],
    [3, "Power Bank 20,000 mAh", "Electronics", 1900, 0, "🔋", "#e0e7ff", 4.6, 428, "", "Fast-charging power bank with two USB ports. Charges a phone about five times."],
    [4, "Running Sneakers", "Fashion", 3600, 4500, "👟", "#ffe2dc", 4.4, 256, "Sale", "Lightweight cushioned sneakers with a breathable mesh upper for daily runs."],
    [5, "Canvas Backpack", "Fashion", 2100, 0, "🎒", "#ffeccf", 4.8, 203, "Top rated", "Roomy water-resistant backpack with a padded 15-inch laptop sleeve."],
    [6, "Cotton T-Shirt", "Fashion", 650, 0, "👕", "#e4f5dc", 4.2, 511, "", "Soft 100% cotton tee with a relaxed fit. Machine washable."],
    [7, "Desk Lamp", "Home", 1250, 0, "💡", "#fff4c7", 4.5, 144, "New", "LED lamp with three brightness levels and a flexible neck for study or work."],
    [8, "Steel Water Bottle", "Home", 780, 0, "🧴", "#d9f3ee", 4.7, 339, "", "Insulated bottle keeps drinks cold for 24 hours or hot for 12."],
    [9, "Ceramic Mug Set", "Home", 920, 1150, "☕", "#f2e2ff", 4.3, 98, "Sale", "Set of four glazed mugs, dishwasher and microwave safe."],
    [10, "Jimma Coffee Beans 1 kg", "Food", 1100, 0, "🫘", "#eadcd0", 4.9, 602, "Top rated", "Freshly roasted Ethiopian beans with a fruity, floral aroma."],
    [11, "Wild Honey 500 g", "Food", 540, 0, "🍯", "#ffe9b5", 4.8, 275, "", "Raw forest honey, unfiltered and collected by local beekeepers."],
    [12, "Spice Mix Gift Box", "Food", 480, 0, "🌶️", "#ffd9d6", 4.6, 164, "New", "Three hand-blended Ethiopian spice mixes in a gift-ready box."]
  ].map(function (a) { return { id: a[0], name: a[1], cat: a[2], price: a[3], was: a[4], icon: a[5], bg: a[6], rating: a[7], n: a[8], tag: a[9], desc: a[10] }; });

  var $ = function (s) { return document.querySelector(s); };
  var money = function (n) { return Math.round(n).toLocaleString("en-US") + " Birr"; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var get = function (id) { return P.filter(function (p) { return p.id === +id; })[0]; };
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  var cart = read("am.cart", {}), wish = read("am.wish", []), cat = "All", onlyWish = false, promo = "", viewing = null, tt;
  Object.keys(cart).forEach(function (k) { if (!get(k) || !(cart[k] > 0)) delete cart[k]; });

  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("show"); }, 1800); }
  var stars = function (p) { return "<b>★</b> " + p.rating + " (" + p.n + ")"; };

  $("#chips").innerHTML = ["All", "Electronics", "Fashion", "Home", "Food"].map(function (c) {
    return "<button type='button' data-cat='" + c + "' aria-pressed='" + (c === "All") + "'>" + c + "</button>";
  }).join("");

  function grid() {
    var q = $("#search").value.trim().toLowerCase(), s = $("#sort").value;
    var l = P.filter(function (p) {
      return (cat === "All" || p.cat === cat) && (!onlyWish || wish.indexOf(p.id) > -1) && (!q || (p.name + " " + p.cat).toLowerCase().indexOf(q) > -1);
    });
    if (s === "low") l.sort(function (a, b) { return a.price - b.price; });
    if (s === "high") l.sort(function (a, b) { return b.price - a.price; });
    if (s === "rating") l.sort(function (a, b) { return b.rating - a.rating; });
    $("#grid").innerHTML = l.map(function (p) {
      var w = wish.indexOf(p.id) > -1;
      return "<article class='card'>" + (p.tag ? "<span class='tag'>" + p.tag + "</span>" : "") +
        "<button type='button' class='heart' data-wish='" + p.id + "' aria-pressed='" + w + "' aria-label='Save " + esc(p.name) + "'>" + (w ? "♥" : "♡") + "</button>" +
        "<button type='button' class='thumb' data-view='" + p.id + "' style='background:" + p.bg + "' aria-label='View " + esc(p.name) + "'>" + p.icon + "</button>" +
        "<div class='info'><p class='cat'>" + p.cat + "</p><button type='button' class='name' data-view='" + p.id + "'>" + esc(p.name) + "</button>" +
        "<p class='rate'>" + stars(p) + "</p><p class='price'>" + money(p.price) + (p.was ? "<s>" + money(p.was) + "</s>" : "") + "</p></div>" +
        "<button type='button' class='primary' data-add='" + p.id + "' aria-label='Add " + esc(p.name) + " to cart'>Add to cart</button></article>";
    }).join("");
    $("#empty").hidden = l.length > 0;
    $("#result").textContent = l.length + (l.length === 1 ? " product" : " products");
    $("#wishCount").textContent = wish.length;
  }

  function sums() {
    var sub = Object.keys(cart).reduce(function (t, id) { return t + get(id).price * cart[id]; }, 0);
    var disc = sub * (PROMO[promo] || 0), after = sub - disc;
    var ship = sub === 0 || after >= FREE ? 0 : SHIP;
    return { sub: sub, disc: disc, after: after, ship: ship, total: after + ship };
  }

  function drawCart() {
    var ids = Object.keys(cart), t = sums(), n = ids.reduce(function (a, id) { return a + cart[id]; }, 0);
    $("#count").textContent = n;
    $("#openCart").setAttribute("aria-label", "Open cart, " + n + " items");
    $("#items").innerHTML = ids.map(function (id) {
      var p = get(id);
      return "<li class='item'><div class='mini' aria-hidden='true'>" + p.icon + "</div><div><div class='t'>" + esc(p.name) + "</div><div class='p'>" + money(p.price) + "</div></div>" +
        "<div class='qty'><button type='button' data-dec='" + id + "' aria-label='Decrease quantity'>−</button><span>" + cart[id] + "</span>" +
        "<button type='button' data-inc='" + id + "' aria-label='Increase quantity'>+</button><button type='button' class='rm' data-rm='" + id + "'>Remove</button></div></li>";
    }).join("");
    $("#cartEmpty").hidden = n > 0; $("#cartFoot").hidden = n === 0; $(".ship").hidden = n === 0;
    $("#sub").textContent = money(t.sub); $("#disc").textContent = "−" + money(t.disc);
    $("#discRow").hidden = !t.disc; $("#ship").textContent = t.ship ? money(t.ship) : "Free"; $("#total").textContent = money(t.total);
    $("#bar").style.width = Math.min(100, t.after / FREE * 100) + "%";
    $("#shipMsg").textContent = t.after >= FREE ? "You’ve unlocked free delivery 🎉" : "Add " + money(FREE - t.after) + " more for free delivery";
  }

  function add(id, q) { cart[id] = (cart[id] || 0) + q; if (cart[id] <= 0) delete cart[id]; write("am.cart", cart); drawCart(); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
    if (d.add) { add(+d.add, 1); toast(get(d.add).name + " added to cart"); }
    else if (d.inc) add(+d.inc, 1);
    else if (d.dec) add(+d.dec, -1);
    else if (d.rm) add(+d.rm, -cart[d.rm]);
    else if (d.wish) { var id = +d.wish, i = wish.indexOf(id); i > -1 ? wish.splice(i, 1) : wish.push(id); write("am.wish", wish); grid(); }
    else if (d.view) openView(get(d.view));
    else if (d.cat) { cat = d.cat; document.querySelectorAll("#chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); grid(); }
  });

  function openView(p) {
    viewing = p; var th = $("#vThumb"); th.style.background = p.bg; th.textContent = p.icon;
    $("#vCat").textContent = p.cat; $("#vName").textContent = p.name; $("#vRate").innerHTML = stars(p);
    $("#vDesc").textContent = p.desc; $("#vPrice").innerHTML = money(p.price) + (p.was ? "<s>" + money(p.was) + "</s>" : "");
    $("#view").showModal();
  }
  $("#vClose").onclick = function () { $("#view").close(); };
  $("#vAdd").onclick = function () { add(viewing.id, 1); toast(viewing.name + " added to cart"); $("#view").close(); };

  $("#search").oninput = grid; $("#sort").oninput = grid;
  $("#wishBtn").onclick = function () { onlyWish = !onlyWish; this.setAttribute("aria-pressed", onlyWish); grid(); };
  $("#openCart").onclick = function () { $("#cart").showModal(); };
  $("#closeCart").onclick = function () { $("#cart").close(); };
  ["cart", "view"].forEach(function (id) { $("#" + id).addEventListener("click", function (e) { if (e.target === this) this.close(); }); });

  $("#promoForm").onsubmit = function (e) {
    e.preventDefault(); var c = $("#promo").value.trim().toUpperCase();
    if (PROMO[c]) { promo = c; $("#promoMsg").textContent = c + " applied: " + PROMO[c] * 100 + "% off."; }
    else { promo = ""; $("#promoMsg").textContent = c ? "That code isn’t valid." : ""; }
    drawCart();
  };

  var order = $("#order"), form = $("#orderForm");
  $("#checkout").onclick = function () {
    $("#cart").close(); form.hidden = false; $("#done").hidden = true; $("#orderError").textContent = "";
    $("#orderTotal").textContent = "Order total: " + money(sums().total); order.showModal();
  };
  $("#orderCancel").onclick = function () { order.close(); $("#cart").showModal(); };
  $("#doneClose").onclick = function () { order.close(); };
  form.onsubmit = function (e) {
    e.preventDefault(); var f = form.elements;
    if (!f.name.value.trim() || !f.address.value.trim()) { $("#orderError").textContent = "Enter your name and delivery address."; return; }
    if (f.phone.value.replace(/\D/g, "").length < 9) { $("#orderError").textContent = "Enter a valid phone number."; return; }
    var t = sums(), no = "AM-" + Date.now().toString(36).toUpperCase().slice(-6);
    $("#doneText").textContent = "Thank you, " + f.name.value.trim() + ". Order " + no + " (" + money(t.total) + ", " + f.pay.value.toLowerCase() + ") will be delivered to " + f.address.value.trim() + ".";
    cart = {}; promo = ""; $("#promo").value = ""; $("#promoMsg").textContent = ""; write("am.cart", cart); drawCart(); form.reset(); form.hidden = true; $("#done").hidden = false;
  };

  $("#theme").onclick = function () {
    var r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    r.dataset.theme = dark ? "light" : "dark"; try { localStorage.setItem("am.theme", r.dataset.theme); } catch (e) {}
  };
  try { var th = localStorage.getItem("am.theme"); if (th) document.documentElement.dataset.theme = th; } catch (e) {}

  $("#year").textContent = new Date().getFullYear();
  grid(); drawCart();
})();
