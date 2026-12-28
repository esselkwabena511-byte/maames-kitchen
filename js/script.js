// WhatsApp number in international form (233, then drop the first 0)
const WHATSAPP = "233556633773";

// Build every WhatsApp link from the number and each button's message
document.querySelectorAll("[data-msg]").forEach(function (link) {
  link.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(link.dataset.msg);
});

// Highlight today and show open or closed (Ghana time is UTC)
const now = new Date();
const row = document.querySelector('tr[data-day="' + now.getUTCDay() + '"]');
if (row) {
  row.classList.add("today");
  const time = now.toISOString().slice(11, 16);
  const isOpen = row.dataset.open && time >= row.dataset.open && time < row.dataset.close;
  document.getElementById("status").textContent = isOpen ? "We are open now." : "We are closed now.";
}

// Footer year
document.getElementById("year").textContent = now.getUTCFullYear();

// Left slide-out navigation.
const nav = document.getElementById("main-navigation");
const navToggle = document.querySelector(".nav-toggle");
const navClose = document.querySelector(".nav-close");
const navOverlay = document.querySelector(".nav-overlay");

function setNavOpen(isOpen) {
  nav.classList.toggle("is-open", isOpen);
  navOverlay.classList.toggle("is-visible", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("nav-open", isOpen);
  if (isOpen) navClose.focus();
}

if (nav && navToggle && navClose && navOverlay) {
  navToggle.addEventListener("click", function () { setNavOpen(true); });
  navClose.addEventListener("click", function () { setNavOpen(false); navToggle.focus(); });
  navOverlay.addEventListener("click", function () { setNavOpen(false); navToggle.focus(); });
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setNavOpen(false); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setNavOpen(false);
      navToggle.focus();
    }
  });
}

// Add restrained entrance motion to content as it enters the viewport.
const revealTargets = document.querySelectorAll("main section, .dish, .menu-item");
revealTargets.forEach(function (target) {
  target.classList.add("reveal");
});

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(function (target) { observer.observe(target); });
} else {
  revealTargets.forEach(function (target) { target.classList.add("is-visible"); });
}

// Menu cart and combined WhatsApp checkout.
const cartItems = document.querySelector(".cart-items");
if (cartItems) {
  let cart = {};

  function getStoredCart() {
    try { cart = JSON.parse(localStorage.getItem("maames-cart")) || {}; } catch (error) { cart = {}; }
  }

  function saveCart() {
    localStorage.setItem("maames-cart", JSON.stringify(cart));
  }

  function renderCart() {
    cartItems.innerHTML = "";
    let itemCount = 0;
    let total = 0;

    Object.keys(cart).forEach(function (name) {
      const item = cart[name];
      itemCount += item.quantity;
      total += item.price * item.quantity;
      const row = document.createElement("div");
      row.className = "cart-row";
      row.innerHTML = '<div><strong>' + name + '</strong><span>GH₵ ' + item.price + '</span></div>' +
        '<div class="cart-qty"><button type="button" data-action="decrease" data-name="' + name + '" aria-label="Decrease ' + name + '">−</button>' +
        '<span>' + item.quantity + '</span><button type="button" data-action="increase" data-name="' + name + '" aria-label="Increase ' + name + '">+</button></div>';
      cartItems.appendChild(row);
    });

    document.querySelector(".cart-count").textContent = itemCount;
    document.querySelector(".cart-total strong").textContent = "GH₵ " + total;
    document.querySelector(".cart-empty").hidden = itemCount > 0;
  }

  function setCartOpen(isOpen) {
    document.querySelector(".cart-panel").classList.toggle("is-open", isOpen);
    document.querySelector(".cart-overlay").classList.toggle("is-visible", isOpen);
    document.querySelector(".cart-toggle").setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("cart-open", isOpen);
  }

  getStoredCart();

  let adminItems = [];
  try { adminItems = JSON.parse(localStorage.getItem("maames-admin-items")) || []; } catch (error) { adminItems = []; }
  adminItems.forEach(function (adminItem) {
    let matched = false;
    document.querySelectorAll(".menu-item").forEach(function (item) {
      const heading = item.querySelector("h3");
      if (heading && heading.textContent.trim().toLowerCase() === adminItem.name.toLowerCase()) {
        const price = item.querySelector(".price");
        if (price) price.textContent = "GH₵ " + adminItem.price;
        matched = true;
      }
    });
    if (!matched) {
      const section = document.getElementById("admin-menu-section");
      const list = document.getElementById("admin-managed-menu");
      section.hidden = false;
      const li = document.createElement("li");
      li.innerHTML = '<a class="menu-item" href="#"><h3>' + adminItem.name.replace(/[<>&]/g, "") + '</h3><p>Available to order.</p><p class="price">GH₵ ' + adminItem.price + '</p></a>';
      list.appendChild(li);
    }
  });

  document.querySelectorAll(".menu-item").forEach(function (item) {
    item.removeAttribute("href");
    const name = item.querySelector("h3").textContent.trim();
    const price = Number((item.querySelector(".price").textContent.match(/\d+(?:\.\d+)?/) || [0])[0]);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "add-cart";
    button.textContent = "Add to cart";
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      if (!cart[name]) cart[name] = { price: price, quantity: 0 };
      cart[name].quantity += 1;
      saveCart();
      renderCart();
    });
    item.appendChild(button);
  });

  cartItems.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const name = button.dataset.name;
    if (button.dataset.action === "increase") cart[name].quantity += 1;
    if (button.dataset.action === "decrease") cart[name].quantity -= 1;
    if (cart[name].quantity <= 0) delete cart[name];
    saveCart();
    renderCart();
  });

  document.querySelector(".cart-toggle").addEventListener("click", function () { setCartOpen(true); });
  document.querySelector(".cart-close").addEventListener("click", function () { setCartOpen(false); });
  document.querySelector(".cart-overlay").addEventListener("click", function () { setCartOpen(false); });

  document.querySelector(".checkout-form").addEventListener("submit", function (event) {
    event.preventDefault();
    if (Object.keys(cart).length === 0) {
      alert("Please add at least one item to your cart.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const lines = Object.keys(cart).map(function (name) {
      return "- " + name + " x " + cart[name].quantity + " (GH₵ " + (cart[name].price * cart[name].quantity) + ")";
    });
    const total = Object.keys(cart).reduce(function (sum, name) { return sum + cart[name].price * cart[name].quantity; }, 0);
    const message = "Hello Maame's Kitchen, I would like to place an order.\n\n" +
      lines.join("\n") + "\n\nTotal: GH₵ " + total +
      "\n\nName: " + form.get("name") +
      "\nEmail: " + form.get("email") +
      "\nLocation: " + form.get("location") +
      "\nActive phone: " + form.get("phone");
    const orders = JSON.parse(localStorage.getItem("maames-orders") || "[]");
    orders.push({
      id: "MK-" + Date.now(),
      createdAt: new Date().toISOString(),
      customer: { name: form.get("name"), email: form.get("email"), location: form.get("location"), phone: form.get("phone") },
      items: Object.keys(cart).map(function (name) { return { name: name, quantity: cart[name].quantity, price: cart[name].price }; }),
      total: total,
      payment: "pending",
      status: "new"
    });
    localStorage.setItem("maames-orders", JSON.stringify(orders));
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(message), "_blank", "noopener");
  });

  renderCart();
}
