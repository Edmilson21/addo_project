(function () {
  "use strict";

  /* ---------------- data ---------------- */
  var PRODUCTS = {
    restock: [
      { id: "r1", name: "Cross tank top mujer", price: 25, img: "images/addo-97.jpg", alt: "images/addo-81.jpg", colors: ["#3f5c86"] },
      { id: "r2", name: "Cross tank top de canelé y algodón", price: 25, img: "images/addo-39.jpg", alt: "images/addo-75.jpg", colors: ["#c8a883", "#8a5c3b", "#4b3323"] },
      { id: "r3", name: "Tank top mujer de canelé y algodón", price: 23, img: "images/addo-195.jpg", alt: "images/addo-198.jpg", colors: ["#2f4570"] },
      { id: "r4", name: "Tank top y Slim fit canelé de algodón", price: 23, img: "images/addo-20.jpg", alt: "images/addo-9.jpg", colors: ["#c8a883", "#8a5c3b"] }
    ],
    issue: [
      { id: "i1", name: "!!!", price: 0, img: "images/addo-213.jpg", alt: "images/addo-220.jpg", colors: ["#7c9c6b"] },
      { id: "i2", name: "!!!", price: 0, img: "images/addo-181.jpg", alt: "images/addo-185.jpg", colors: ["#b8563c"] },
      { id: "i3", name: "!!!", price: 0, img: "images/addo.jpg", alt: "images/addo-7.jpg", colors: ["#c2367f"], soldOut: true },
      { id: "i4", name: "!!!", price: 0, img: "images/addo-136.jpg", alt: "images/addo-119.jpg", colors: ["#e3c34a", "#3f5c86"], soldOut: true },
      { id: "i5", name: "!!!", price: 0, img: "images/addo-191.jpg", alt: "images/addo-192.jpg", colors: ["#171717", "#a9987f", "#3f5c86"] },
      { id: "i6", name: "!!!", price: 0, img: "images/addo-57.jpg", alt: "images/addo-5.jpg", colors: ["#d4af37"] }
    ]
  };

  var money = function (n) { return "€" + n.toFixed(2) + " EUROS"; };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }; 

  /* ---------------- render products ---------------- */
  function cardHtml(p) {
    var swatches = p.colors.map(function (c) { return '<span class="swatch" style="background:' + c + '"></span>'; }).join("");
    return (
      '<article class="card" data-id="' + p.id + '">' +
        '<div class="card__media">' +
          '<img class="main" src="' + p.img + '" alt="' + p.name + '" loading="lazy" />' +
          '<img class="alt" src="' + p.alt + '" alt="" loading="lazy" />' +
          (p.soldOut ? '<span class="card__badge">Sold out</span>' : "") +
        "</div>" +
        "<h3>" + p.name + "</h3>" +
        '<div class="price">' + money(p.price) + "</div>" +
        '<div class="swatches">' + swatches + "</div>" +
        '<button class="add"' + (p.soldOut ? " disabled" : "") + ">" + (p.soldOut ? "Notify me" : "Add to cart") + "</button>" +
      "</article>"
    );
  }

  $$("[data-grid]").forEach(function (rail) {
    rail.innerHTML = PRODUCTS[rail.getAttribute("data-grid")].map(cardHtml).join("");
  });

  /* ---------------- announcement rotator ---------------- */
  var items = $$(".announce__item");
  var idx = 0;
  function showAnnounce(n) {
    items[idx].classList.remove("is-active");
    idx = (n + items.length) % items.length;
    items[idx].classList.add("is-active");
  }
  var timer = setInterval(function () { showAnnounce(idx + 1); }, 4500);
  $$("[data-announce]").forEach(function (b) {
    b.addEventListener("click", function () {
      clearInterval(timer);
      showAnnounce(idx + (b.dataset.announce === "next" ? 1 : -1));
    });
  });

  /* ---------------- drawers / overlay / search ---------------- */
  var overlay = $("#overlay");
  var menu = $("#menuDrawer");
  var cart = $("#cartDrawer");
  var search = $("#search");

  function closeAll() {
    [menu, cart].forEach(function (d) { d.classList.remove("is-open"); d.setAttribute("aria-hidden", "true"); });
    search.classList.remove("is-open");
    search.setAttribute("aria-hidden", "true");
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
  }
  function open(drawer) {
    closeAll();
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  $("#menuOpen").addEventListener("click", function () { open(menu); });
  $("#cartOpen").addEventListener("click", function () { open(cart); });
  $("#searchOpen").addEventListener("click", function () {
    closeAll();
    search.classList.add("is-open");
    search.setAttribute("aria-hidden", "false");
    overlay.classList.add("is-open");
    $("#searchInput").focus();
  });
  $("#searchClose").addEventListener("click", closeAll);
  overlay.addEventListener("click", closeAll);
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", closeAll); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  $$(".drawer__nav a").forEach(function (a) { a.addEventListener("click", closeAll); });

  /* ---------------- search ---------------- */
  var all = PRODUCTS.restock.concat(PRODUCTS.issue);
  $("#searchInput").addEventListener("input", function (e) {
    var q = e.target.value.trim().toLowerCase();
    var hits = q ? all.filter(function (p) { return p.name.toLowerCase().indexOf(q) > -1; }) : [];
    $("#searchResults").innerHTML = q && !hits.length
      ? "<li><span>No results</span></li>"
      : hits.map(function (p) { return "<li><span>" + p.name + "</span><span>" + money(p.price) + "</span></li>"; }).join("");
  });

  /* ---------------- carousels ---------------- */
  $$("[data-slide]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var rail = document.getElementById(btn.dataset.slide);
      var step = rail.querySelector(".card").getBoundingClientRect().width + 18;
      rail.scrollBy({ left: step * Number(btn.dataset.dir), behavior: "smooth" });
    });
  });

  /* ---------------- cart ---------------- */
  var lines = [];
  function renderCart() {
    var body = $("#cartBody");
    if (!lines.length) {
      body.innerHTML = '<p class="cart__empty">Your cart is empty</p>';
    } else {
      body.innerHTML = lines.map(function (l, i) {
        return (
          '<div class="cart-line"><img src="' + l.img + '" alt="' + l.name + '" />' +
          "<div><strong>" + l.name + "</strong><br><small>" + money(l.price) + " × " + l.qty + "</small></div>" +
          '<button data-remove="' + i + '" aria-label="Remove">&times;</button></div>'
        );
      }).join("");
    }
    var total = lines.reduce(function (s, l) { return s + l.price * l.qty; }, 0);
    $("#cartTotal").textContent = money(total);
    $("#cartCount").textContent = lines.reduce(function (s, l) { return s + l.qty; }, 0);
    $$("[data-remove]", body).forEach(function (b) {
      b.addEventListener("click", function () { lines.splice(Number(b.dataset.remove), 1); renderCart(); });
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".add");
    if (!btn || btn.disabled) return;
    var id = btn.closest(".card").dataset.id;
    var p = all.filter(function (x) { return x.id === id; })[0];
    var found = lines.filter(function (l) { return l.id === id; })[0];
    if (found) found.qty += 1; else lines.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 });
    renderCart();
    open(cart);
  });
  renderCart();

  /* ---------------- newsletter ---------------- */
  $("#newsletterForm").addEventListener("submit", function (e) {
    e.preventDefault();
    $("#newsletterMsg").textContent = "Thanks — you're on the list.";
    e.target.reset();
  });

  /*
  $("#chat").addEventListener("click", function () {
    alert("Our team replies within one business day.");
  });*/

  $("#year").textContent = new Date().getFullYear();
})();
