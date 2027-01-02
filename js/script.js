// WhatsApp number in international form (233, then drop the first 0)
const WHATSAPP = "233556633773";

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

// Single-card selection with clear visual feedback.
const selectableCards = document.querySelectorAll(".dish, .menu-item");
selectableCards.forEach(function (card) {
  card.setAttribute("tabindex", "0");
  card.setAttribute("aria-pressed", "false");
  card.addEventListener("click", function (event) {
    if (event.target.closest("button")) return;
    const group = card.closest(".dishes, .menu");
    if (group) group.querySelectorAll(".dish, .menu-item").forEach(function (item) {
      item.classList.remove("is-selected");
      item.setAttribute("aria-pressed", "false");
    });
    card.classList.add("is-selected");
    card.setAttribute("aria-pressed", "true");
  });
  card.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    card.click();
  });
});

// Menu cart and payment checkout.
const cartItems = document.querySelector(".cart-items");
if (cartItems) {
  let cart = {};
  let checkoutCustomer = null;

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

  document.querySelectorAll(".menu-item").forEach(function (item) {
    item.removeAttribute("href");
    const name = item.querySelector("h3").textContent.trim();
    if (item.querySelector(".add-cart")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "add-cart";
    button.textContent = "Add to cart";
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      const priceElement = item.querySelector(".price");
      const price = Number((priceElement.textContent.match(/\d+(?:\.\d+)?/) || [0])[0]);
      if (!cart[name]) cart[name] = { price: price, quantity: 0 };
      cart[name].price = price;
      cart[name].quantity += 1;
      saveCart();
      renderCart();
      button.classList.add("added");
      button.textContent = "Added ✓";
      window.setTimeout(function () {
        button.classList.remove("added");
        button.textContent = "Add to cart";
      }, 1200);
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
    checkoutCustomer = Object.fromEntries(new FormData(event.currentTarget));
    const total = Object.keys(cart).reduce(function (sum, name) { return sum + cart[name].price * cart[name].quantity; }, 0);
    document.querySelector(".payment-total strong").textContent = "GH₵ " + total;
    document.querySelector(".payment-success").hidden = true;
    document.querySelector(".payment-form").hidden = false;
    document.getElementById("payment-dialog").hidden = false;
  });

  document.querySelector(".payment-close").addEventListener("click", function () {
    document.getElementById("payment-dialog").hidden = true;
  });

  document.querySelector(".payment-form").addEventListener("submit", function (event) {
    event.preventDefault();
    if (Object.keys(cart).length === 0) return;
    const payment = Object.fromEntries(new FormData(event.currentTarget));
    const lines = Object.keys(cart).map(function (name) {
      return "- " + name + " x " + cart[name].quantity + " (GH₵ " + (cart[name].price * cart[name].quantity) + ")";
    });
    const total = Object.keys(cart).reduce(function (sum, name) { return sum + cart[name].price * cart[name].quantity; }, 0);
    let adminData;
    try { adminData = JSON.parse(localStorage.getItem("maame-admin-data")); } catch (error) { adminData = null; }
    adminData = Object.assign({ orders: [], items: [], prices: {}, itemImages: {}, notice: "", noticeEnabled: true, noticeType: "promo", cover: "", covers: [] }, adminData || {});
    adminData.orders.unshift({
      name: checkoutCustomer.name,
      phone: checkoutCustomer.phone,
      items: lines.join("\n"),
      total: total,
      status: "New",
      paid: true,
      time: new Date().toLocaleString("en-GB"),
      email: checkoutCustomer.email,
      location: checkoutCustomer.location,
      paymentMethod: payment.method,
      paymentReference: payment.reference
    });
    localStorage.setItem("maame-admin-data", JSON.stringify(adminData));
    cart = {};
    saveCart();
    renderCart();

    const message = "Hello Maame's Kitchen, I have paid and placed an order.\n\n" +
      lines.join("\n") + "\n\nTotal: GH₵ " + total +
      "\nPayment method: " + payment.method +
      "\nPayment reference: " + payment.reference +
      "\n\nName: " + checkoutCustomer.name +
      "\nEmail: " + checkoutCustomer.email +
      "\nLocation: " + checkoutCustomer.location +
      "\nActive phone: " + checkoutCustomer.phone;
    document.querySelector(".whatsapp-confirmation").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(message);
    document.querySelector(".payment-form").hidden = true;
    document.querySelector(".payment-success").hidden = false;
  });

  window.addEventListener("storage", function (event) {
    if (event.key !== "maame-admin-data") return;
    document.querySelectorAll(".menu-item").forEach(function (item) {
      item.removeAttribute("href");
      const name = item.querySelector("h3").textContent.trim();
      const priceElement = item.querySelector(".price");
      if (!priceElement) return;
      const price = Number((priceElement.textContent.match(/\d+(?:\.\d+)?/) || [0])[0]);
      if (cart[name]) cart[name].price = price;
      if (item.querySelector(".add-cart")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "add-cart";
      button.textContent = "Add to cart";
      button.addEventListener("click", function (clickEvent) {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        const livePrice = Number((priceElement.textContent.match(/\d+(?:\.\d+)?/) || [0])[0]);
        if (!cart[name]) cart[name] = { price: livePrice, quantity: 0 };
        cart[name].price = livePrice;
        cart[name].quantity += 1;
        saveCart();
        renderCart();
      });
      item.appendChild(button);
    });
    saveCart();
    renderCart();
  });

  renderCart();
}
