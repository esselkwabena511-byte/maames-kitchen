// Shared data. Saved in THIS browser only.
const KEY = "maame-admin-data";
function loadData() {
  const blank = { orders: [], items: [], prices: {}, itemImages: {}, notice: "", noticeEnabled: true, noticeType: "promo", cover: "", covers: [] };
  try { return Object.assign(blank, JSON.parse(localStorage.getItem(KEY))); } catch (e) { return blank; }
}
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

// Apply the admin's changes to the home and menu pages
(function () {
  const data = loadData();
  const banner = document.getElementById("announcement-banner");
  if (banner && data.notice && data.noticeEnabled !== false) {
    banner.innerHTML = '<span class="announcement-track"></span>';
    banner.querySelector(".announcement-track").textContent = data.notice;
    banner.classList.toggle("banner-promo", data.noticeType !== "alert");
    banner.classList.toggle("banner-alert", data.noticeType === "alert");
    banner.hidden = false;
  } else if (banner) {
    banner.hidden = true;
  }
  const slideshow = document.getElementById("cover-slideshow");
  const cover = document.getElementById("cover-image");
  const covers = data.covers && data.covers.length ? data.covers : (data.cover ? [data.cover] : []);
  if (slideshow && covers.length) {
    slideshow.replaceChildren();
    covers.forEach(function (src, index) {
      const image = document.createElement("img");
      image.className = "photo wide" + (index === 0 ? " active" : "");
      image.src = src;
      image.alt = "Featured dish";
      slideshow.appendChild(image);
    });
    const images = slideshow.querySelectorAll("img");
    let active = 0;
    if (images.length > 1) {
      setInterval(function () {
        images[active].classList.remove("active");
        active = (active + 1) % images.length;
        images[active].classList.add("active");
      }, 4000);
    }
  } else if (cover && data.cover) {
    cover.src = data.cover;
  }
  data.itemImages && Object.keys(data.itemImages).forEach(function (name) {
    document.querySelectorAll(".dish, .menu-item").forEach(function (card) {
      const heading = card.querySelector("h3");
      if (heading && heading.textContent.trim().toLowerCase() === name.toLowerCase()) {
        const image = card.querySelector("img");
        if (image) image.src = data.itemImages[name];
      }
    });
  });
})();
