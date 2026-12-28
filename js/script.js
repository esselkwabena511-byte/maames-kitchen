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
