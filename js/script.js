// WhatsApp number in international form (233, then drop the first 0)
const WHATSAPP = "233556932597";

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
