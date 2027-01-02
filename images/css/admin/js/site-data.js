// Shared data. Saved in THIS browser only.
(function () {
const KEY = "maame-admin-data";
function loadData() {
  const blank = { orders: [], items: [], prices: {}, notice: "", cover: "" };
  try { return Object.assign(blank, JSON.parse(localStorage.getItem(KEY))); } catch (e) { return blank; }
}
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

window.MaameData = { KEY: KEY, loadData: loadData, el: el };

// Apply the admin's changes to the home and menu pages
(function () {
  const data = loadData();
  const banner = document.getElementById("announcement-banner");
  if (banner && data.notice) { banner.textContent = data.notice; banner.hidden = false; }
  const cover = document.getElementById("cover-image");
  if (cover && data.cover) cover.src = data.cover;

  document.querySelectorAll(".dish, .menu-item").forEach(function (dish) {
    const price = data.prices[dish.querySelector("h3").textContent];
    if (price !== undefined) dish.querySelector(".price").textContent = "GH₵ " + price;
  });

  const list = document.getElementById("admin-managed-menu");
  if (list && data.items.length) {
    list.replaceChildren(...data.items.map(function (item) {
      const li = el("li");
      const link = el("a", "", "menu-item");
      link.href = "https://wa.me/233556633773?text=" + encodeURIComponent("Hello Maame's Kitchen, I would like to order " + item.name + ".");
      link.append(el("h3", item.name), el("p", item.desc), el("p", "GH₵ " + (data.prices[item.name] ?? item.price), "price"));
      li.append(link);
      return li;
    }));
    document.getElementById("admin-menu-section").hidden = false;
  }
})();
})();
