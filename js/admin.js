// TEMPORARY login: change these. It only hides the screen; it is not real security.
const USER = "maame-admin";
const PASS = "Jollof-Temp-2026";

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

document.querySelectorAll(".admin-section-link").forEach(function (link) {
  link.addEventListener("click", function () {
    document.querySelectorAll(".admin-section-link").forEach(function (item) { item.classList.remove("active"); });
    document.querySelectorAll(".admin-section").forEach(function (section) { section.classList.remove("active"); });
    link.classList.add("active");
    document.getElementById(link.dataset.section).classList.add("active");
  });
});

function csvEscape(value) {
  return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
}
$("download-csv").onclick = function () {
  const header = ["Customer", "Phone", "Order", "Total", "Status", "Paid", "Time"];
  const rows = data.orders.map(function (order) {
    return [order.name || "", order.phone || "", order.items || "", order.total || "", order.status || "", order.paid ? "Paid" : "Pending", order.time || ""];
  });
  const csv = [header].concat(rows).map(function (row) { return row.map(csvEscape).join(","); }).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "maames-orders.csv";
  link.click();
  URL.revokeObjectURL(link.href);
};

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
    const row = el("div", "", "menu-admin-row");
    const image = el("img");
    image.src = data.itemImages[name] || "";
    image.alt = name;
    const label = el("label", name);
    const input = el("input");
    input.type = "number"; input.min = 0; input.step = 0.5;
    input.value = data.prices[name] ?? all[name];
    input.onchange = () => { if (input.value !== "") { data.prices[name] = Number(input.value); save(); } };
    const file = el("input");
    file.type = "file"; file.accept = "image/*";
    file.setAttribute("aria-label", "Change image for " + name);
    file.onchange = function () { resizeImage(file.files[0], function (result) { data.itemImages[name] = result; image.src = result; save(); }); };
    row.append(image, label, input, file);
    return row;
  }));
}

function resizeImage(file, callback) {
  if (!file) { callback(""); return; }
  const img = new Image();
  img.onload = function () {
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(800, img.width);
    canvas.height = img.height * (canvas.width / img.width);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    callback(canvas.toDataURL("image/jpeg", 0.78));
  };
  img.src = URL.createObjectURL(file);
}

$("login").onsubmit = function (e) {
  e.preventDefault();
  const f = e.target.elements;
  if (f.user.value === USER && f.pass.value === PASS) { show(true); e.target.reset(); }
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
  const formData = new FormData(e.target);
  const item = { name: formData.get("name").trim(), desc: formData.get("desc").trim(), price: Number(formData.get("price")) };
  if (item.name in BASE || data.items.some((i) => i.name === item.name)) { $("msg").textContent = "That item already exists."; return; }
  resizeImage(e.target.elements.image.files[0], function (image) {
    if (image) data.itemImages[item.name] = image;
    data.items.push(item);
    save(); drawPrices(); e.target.reset();
  });
};
$("notice-form").elements.notice.value = data.notice;
$("notice-form").elements.noticeType.value = data.noticeType || "promo";
$("notice-form").elements.noticeEnabled.checked = data.noticeEnabled !== false;
$("notice-form").onsubmit = (e) => {
  e.preventDefault();
  data.notice = e.target.elements.notice.value.trim();
  data.noticeType = e.target.elements.noticeType.value;
  data.noticeEnabled = e.target.elements.noticeEnabled.checked;
  save();
};

// Cover photo: shrink it before saving
$("cover").onchange = function (e) {
  const files = Array.from(e.target.files);
  if (!files.length) return;
  data.covers = [];
  let remaining = files.length;
  files.forEach(function (file) {
    resizeImage(file, function (image) {
      if (image) data.covers.push(image);
      remaining -= 1;
      if (remaining === 0) { data.cover = data.covers[0] || ""; save(); }
    });
  });
};
$("cover-reset").onclick = () => { data.cover = ""; data.covers = []; save(); };

drawOrders(); drawPrices();

window.addEventListener("storage", function (event) {
  if (event.key !== KEY || !event.newValue) return;
  try {
    Object.assign(data, JSON.parse(event.newValue));
    drawOrders();
  } catch (error) {
    $("msg").textContent = "Could not refresh dashboard data.";
  }
});
