(function () {
// TEMPORARY login: change these. It only hides the screen; it is not real security.
const USER = "maame-admin";
const PASS = "Jollof-Temp-2026";

const { KEY, loadData, el } = window.MaameData;
const $ = (id) => document.getElementById(id);
const data = loadData();
const STATUSES = ["New", "Preparing", "Ready", "Delivered", "Cancelled"];
// Dishes already on the menu page, with their starting prices
const BASE = { "Jollof": 35, "Waakye": 30, "Plain rice and stew": 28, "Fried rice": 40, "Fufu with light soup": 50,
  "Banku and tilapia": 70, "Omo tuo with groundnut soup": 45, "Sobolo": 8, "Asaana": 8, "Bottled water": 3 };

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); $("msg").textContent = "Saved on this device."; }
  catch (e) { $("msg").textContent = "Could not save. Try a smaller photo."; }
}
function show(loggedIn) { $("login").hidden = loggedIn; $("dash").hidden = !loggedIn; }
function button(text, action) { const b = el("button", text); b.type = "button"; b.onclick = action; return b; }

// Orders
function drawOrders() {
  const filter = $("filter").value;
  const cards = data.orders.filter((o) => filter === "All" || o.status === filter).map(function (o) {
    const card = el("article", "", "order");
    const select = el("select");
    select.setAttribute("aria-label", "Order status");
    STATUSES.forEach((s) => select.add(new Option(s, s, false, s === o.status)));
    select.onchange = () => { o.status = select.value; save(); drawOrders(); };
    const paid = button(o.paid ? "Paid ✓" : "Payment pending", () => { o.paid = !o.paid; save(); drawOrders(); });
    card.append(el("h3", o.name + " · GH₵ " + o.total), el("p", o.phone + " · " + o.time), el("p", o.items), select, paid);
    return card;
  });
  $("orders").replaceChildren(...(cards.length ? cards : [el("p", "No orders to show.")]));
}

// Prices and new items
function drawPrices() {
  const all = Object.assign({}, BASE);
  data.items.forEach((i) => (all[i.name] = i.price));
  $("prices").replaceChildren(...Object.keys(all).map(function (name) {
    const label = el("label", name);
    const input = el("input");
    input.type = "number"; input.min = 0; input.step = 0.5;
    input.value = data.prices[name] ?? all[name];
    input.onchange = () => { if (input.value !== "") { data.prices[name] = Number(input.value); save(); } };
    label.append(input);
    return label;
  }));
}

$("login").onsubmit = function (e) {
  e.preventDefault();
  const f = e.target.elements;
  if (f.user.value.trim().toLowerCase() === USER && f.pass.value.trim() === PASS) { show(true); e.target.reset(); }
  else $("login-error").textContent = "Wrong username or password.";
};
$("logout").onclick = () => show(false);
$("filter").onchange = drawOrders;

$("order-form").onsubmit = function (e) {
  e.preventDefault();
  const order = Object.fromEntries(new FormData(e.target));
  data.orders.unshift(Object.assign(order, { status: "New", paid: false, time: new Date().toLocaleString("en-GB") }));
  save(); drawOrders(); e.target.reset();
};
$("item-form").onsubmit = function (e) {
  e.preventDefault();
  const item = Object.fromEntries(new FormData(e.target));
  if (item.name in BASE || data.items.some((i) => i.name === item.name)) { $("msg").textContent = "That item already exists."; return; }
  data.items.push(item);
  save(); drawPrices(); e.target.reset();
};
$("notice-form").elements.notice.value = data.notice;
$("notice-form").onsubmit = (e) => { e.preventDefault(); data.notice = e.target.elements.notice.value.trim(); save(); };

// Cover photo: shrink it before saving
$("cover").onchange = function (e) {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = function () {
    const c = document.createElement("canvas");
    c.width = Math.min(1200, img.width);
    c.height = img.height * (c.width / img.width);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    data.cover = c.toDataURL("image/jpeg", 0.75);
    URL.revokeObjectURL(img.src);
    save();
  };
  img.src = URL.createObjectURL(file);
};
$("cover-reset").onclick = () => { data.cover = ""; save(); };

drawOrders(); drawPrices();
})();
