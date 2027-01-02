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
  updateStats();
}
function show(loggedIn) { $("login").hidden = loggedIn; $("dash").hidden = !loggedIn; }
function button(text, action) { const b = el("button", text); b.type = "button"; b.onclick = action; return b; }
function updateStats() {
  if (!$("stat-orders")) return;
  const deleted = data.deletedItems || [];
  const visibleMenu = Object.keys(Object.assign({}, BASE, data.prices)).filter((name) => !deleted.includes(name)).length;
  $("stat-orders").textContent = data.orders.length;
  $("stat-new").textContent = data.orders.filter((order) => order.status === "New").length;
  $("stat-paid").textContent = data.orders.filter((order) => order.paid).length;
  $("stat-menu").textContent = visibleMenu;
}

document.querySelectorAll(".admin-section-link").forEach(function (link) {
  link.addEventListener("click", function () {
    if (!link.dataset.section) return;
    document.querySelectorAll(".admin-section-link").forEach(function (item) { item.classList.remove("active"); });
    document.querySelectorAll(".admin-section").forEach(function (section) { section.classList.remove("active"); });
    link.classList.add("active");
    document.getElementById(link.dataset.section).classList.add("active");
  });
});

const adminSidebar = $("admin-sidebar");
const adminSidebarToggle = $("admin-sidebar-toggle");
const adminSidebarOverlay = $("admin-sidebar-overlay");

function setAdminSidebarOpen(isOpen) {
  if (!adminSidebar || !adminSidebarToggle) return;
  adminSidebar.classList.toggle("is-open", isOpen);
  adminSidebarToggle.setAttribute("aria-expanded", String(isOpen));
  adminSidebarToggle.setAttribute("aria-label", isOpen ? "Close admin sidebar" : "Open admin sidebar");
  if (adminSidebarOverlay) adminSidebarOverlay.classList.toggle("is-visible", isOpen);
  document.body.classList.toggle("admin-sidebar-open", isOpen);
}

if (adminSidebarToggle) {
  adminSidebarToggle.addEventListener("click", function () {
    setAdminSidebarOpen(!adminSidebar.classList.contains("is-open"));
  });
}
if (adminSidebarOverlay) {
  adminSidebarOverlay.addEventListener("click", function () { setAdminSidebarOpen(false); });
}
document.querySelectorAll(".admin-section-link").forEach(function (link) {
  link.addEventListener("click", function () {
    if (window.matchMedia("(max-width: 46rem)").matches) setAdminSidebarOpen(false);
  });
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && adminSidebar && adminSidebar.classList.contains("is-open")) {
    setAdminSidebarOpen(false);
    if (adminSidebarToggle) adminSidebarToggle.focus();
  }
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
  const search = ($("order-search") ? $("order-search").value : "").trim().toLowerCase();
  const cards = data.orders.filter((o) =>
    (filter === "All" || o.status === filter) &&
    (!search || (o.name + " " + o.items + " " + o.phone).toLowerCase().includes(search))
  ).map(function (o) {
    const card = el("article", "", "order-table-row");
    const customer = el("div", "", "order-customer");
    customer.append(el("strong", o.name), el("small", o.phone));
    const details = el("div", "", "order-details");
    details.append(el("strong", o.items), el("small", "GH₵ " + o.total + " · " + o.time));
    const select = el("select");
    select.setAttribute("aria-label", "Order status");
    STATUSES.forEach((s) => select.add(new Option(s, s, false, s === o.status)));
    select.onchange = () => { o.status = select.value; save(); drawOrders(); updateStats(); };
    const paid = button(o.paid ? "Paid ✓" : "Payment pending", () => { o.paid = !o.paid; save(); drawOrders(); });
    const status = el("div", "", "order-status");
    status.append(select);
    const payment = el("div", "", "order-payment");
    payment.append(paid);
    card.append(customer, details, status, payment, el("button", "•••", "order-actions"));
    return card;
  });
  $("orders").replaceChildren(...(cards.length ? cards : [el("p", "No orders to show.")]));
  updateStats();
}

// Prices and new items
function drawPrices() {
  const all = Object.assign({}, BASE);
  data.items.forEach((i) => (all[i.name] = i.price));
  data.hiddenItems = Array.isArray(data.hiddenItems) ? data.hiddenItems : [];
  if (!Array.isArray(data.deletedItems)) data.deletedItems = [];
  $("prices").replaceChildren(...Object.keys(all).map(function (name) {
    const row = el("div", "", "menu-admin-row");
    const image = el("img");
    image.src = data.itemImages[name] || "";
    image.alt = name;
    const label = el("label", name);
    const input = el("input");
    input.type = "number"; input.min = 0; input.step = 0.5;
    input.value = data.prices[name] ?? all[name];
    const file = el("input");
    file.type = "file"; file.accept = "image/*";
    file.setAttribute("aria-label", "Change image for " + name);
    file.onchange = function () { resizeImage(file.files[0], function (result) { if (result) { data.itemImages[name] = result; image.src = result; } }); };

    const visible = el("button", data.hiddenItems.includes(name) ? "Hidden" : "Visible");
    visible.type = "button";
    visible.onclick = function () {
      if (data.hiddenItems.includes(name)) data.hiddenItems = data.hiddenItems.filter((item) => item !== name);
      else data.hiddenItems.push(name);
      visible.textContent = data.hiddenItems.includes(name) ? "Hidden" : "Visible";
    };

    const saveItem = el("button", "Save");
    saveItem.type = "button";
    saveItem.className = "menu-save-item";
    saveItem.onclick = function () {
      if (input.value !== "") data.prices[name] = Number(input.value);
      save();
      saveItem.textContent = "Saved";
      setTimeout(function () { saveItem.textContent = "Save"; }, 900);
    };

    row.append(image, label, input, file, visible, saveItem);
    const isDeleted = data.deletedItems.includes(name);
    const remove = el("button", isDeleted ? "Restore" : "Delete");
    remove.type = "button";
    remove.onclick = function () {
      if (isDeleted) {
        data.deletedItems = data.deletedItems.filter((item) => item !== name);
      } else {
        if (!window.confirm("Delete " + name + " from the menu?")) return;
        data.deletedItems.push(name);
        data.hiddenItems = data.hiddenItems.filter((item) => item !== name);
        if (data.items.some((item) => item.name === name)) {
          data.items = data.items.filter((item) => item.name !== name);
          delete data.prices[name];
          delete data.itemImages[name];
        }
      }
      save();
      drawPrices();
    };
    row.append(remove);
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
  img.onerror = function () { callback(""); };
  img.src = URL.createObjectURL(file);
}

function drawCoverPreview() {
  const preview = $("cover-preview");
  if (!preview) return;
  const covers = data.covers && data.covers.length ? data.covers : (data.cover ? [data.cover] : []);
  preview.replaceChildren();
  covers.forEach(function (src) {
    const image = el("img");
    image.src = src;
    image.alt = "Current cover photo";
    preview.appendChild(image);
  });
  if (!covers.length) {
    const empty = el("small", "Using the original cover photo.");
    preview.appendChild(empty);
  }
}

$("login").onsubmit = function (e) {
  e.preventDefault();
  const f = e.target.elements;
  if (f.user.value === USER && f.pass.value === PASS) {
    sessionStorage.setItem("maameAdmin", "1");
    show(true);
    e.target.reset();
  }
  else $("login-error").textContent = "Wrong username or password.";
};
$("logout").onclick = function () {
  sessionStorage.removeItem("maameAdmin");
  show(false);
};
if ($("sidebar-logout")) $("sidebar-logout").onclick = $("logout").onclick;
show(sessionStorage.getItem("maameAdmin") === "1");
$("filter").onchange = drawOrders;
if ($("order-search")) $("order-search").oninput = drawOrders;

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
  Promise.all(files.map(function (file) {
    return new Promise(function (resolve) { resizeImage(file, resolve); });
  })).then(function (images) {
    data.covers = images.filter(Boolean);
    data.cover = data.covers[0] || "";
    save();
    drawCoverPreview();
  });
};
$("cover-reset").onclick = () => { data.cover = ""; data.covers = []; save(); drawCoverPreview(); };
if ($("save-menu")) $("save-menu").onclick = function () {
  save();
  const button = $("save-menu");
  button.textContent = "Saved";
  setTimeout(function () { button.textContent = "Save menu"; }, 900);
};

drawOrders(); drawPrices(); drawCoverPreview();

window.addEventListener("storage", function (event) {
  if (event.key !== KEY || !event.newValue) return;
  try {
    Object.assign(data, JSON.parse(event.newValue));
    drawOrders();
    drawPrices();
  } catch (error) {
    $("msg").textContent = "Could not refresh dashboard data.";
  }
});
