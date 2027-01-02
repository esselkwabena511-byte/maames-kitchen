// Shared data. Saved in localStorage for this website origin.
const KEY = "maame-admin-data";
function loadData() {
  const blank = { orders: [], items: [], prices: {}, itemImages: {}, hiddenItems: [], deletedItems: [], notice: "", noticeEnabled: true, noticeType: "promo", cover: "", covers: [] };
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    return stored ? Object.assign(blank, stored) : blank;
  } catch (e) {
    return blank;
  }
}
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

let coverTimer = null;
const DEFAULT_COVERS = [
  "images/hero-1.jpeg",
  "images/hero-2.jpeg",
  "images/hero-3.jpeg",
  "images/hero-4.jpeg",
  "images/cover-image.jpeg"
];
function applySiteData() {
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
  const covers = data.covers && data.covers.length ? data.covers : (data.cover ? [data.cover] : DEFAULT_COVERS);
  if (slideshow) {
    if (coverTimer) {
      clearInterval(coverTimer);
      coverTimer = null;
    }
    slideshow.replaceChildren();
    if (covers.length) {
      const track = document.createElement("div");
      track.className = "cover-slideshow-track";
      covers.forEach(function (src, index) {
        const image = document.createElement("img");
        image.className = "photo wide" + (index === 0 ? " active" : "");
        image.src = src;
        image.alt = "Featured dish " + (index + 1);
        track.appendChild(image);
      });
      slideshow.appendChild(track);
      const images = slideshow.querySelectorAll("img");
      let active = 0;
      function updateTrack() {
        const activeImage = images[active];
        if (!activeImage) return;
        slideshow.style.setProperty("--cover-bg", "url('" + activeImage.currentSrc + "')");
        images.forEach(function (image, index) {
          image.classList.toggle("active", index === active);
        });
        const viewportCenter = slideshow.clientWidth / 2;
        const imageCenter = activeImage.offsetLeft + activeImage.offsetWidth / 2;
        track.style.transform = "translateX(" + (viewportCenter - imageCenter) + "px)";
      }
      updateTrack();
      window.requestAnimationFrame(updateTrack);
      window.addEventListener("resize", updateTrack);
      if (covers.length > 1) {
        const dots = document.createElement("div");
        dots.className = "cover-slideshow-dots";
        dots.setAttribute("aria-label", "Choose featured image");
        covers.forEach(function (_, index) {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "cover-slideshow-dot" + (index === 0 ? " active" : "");
          dot.setAttribute("aria-label", "Show featured image " + (index + 1));
          dot.onclick = function () {
            active = index;
            updateTrack();
            dots.querySelectorAll(".cover-slideshow-dot").forEach(function (item, dotIndex) {
              item.classList.toggle("active", dotIndex === active);
            });
          };
          dots.appendChild(dot);
        });
        slideshow.appendChild(dots);
      }
      if (images.length > 1) {
        coverTimer = setInterval(function () {
          active = (active + 1) % images.length;
          updateTrack();
          const dots = slideshow.querySelector(".cover-slideshow-dots");
          if (dots) dots.querySelectorAll(".cover-slideshow-dot").forEach(function (dot, dotIndex) {
            dot.classList.toggle("active", dotIndex === active);
          });
        }, 4000);
      }
    } else {
      const track = document.createElement("div");
      track.className = "cover-slideshow-track";
      DEFAULT_COVERS.forEach(function (src) {
        const original = document.createElement("img");
        original.className = "photo wide";
        original.src = src;
        original.alt = "Featured Ghanaian dish";
        track.appendChild(original);
      });
      slideshow.appendChild(track);
    }
  }

  data.items.forEach(function (item) {
    document.querySelectorAll(".dish, .menu-item").forEach(function (card) {
      const heading = card.querySelector("h3");
      if (!heading || heading.textContent.trim().toLowerCase() !== item.name.toLowerCase()) return;
      const desc = card.querySelector(":scope > p:not(.price)");
      if (desc && item.desc) desc.textContent = item.desc;
    });
  });

  document.querySelectorAll(".dish, .menu-item").forEach(function (card) {
    const heading = card.querySelector("h3");
    if (!heading) return;
    const name = heading.textContent.trim();
    const isHidden = data.hiddenItems && data.hiddenItems.includes(name);
    const isDeleted = data.deletedItems && data.deletedItems.includes(name);
    const li = card.closest("li");
    if (isHidden || isDeleted) {
      if (li) li.hidden = true;
      else card.hidden = true;
      return;
    }
    if (li) li.hidden = false;
    else card.hidden = false;
    const price = data.prices[name];
    if (price !== undefined) {
      const priceElement = card.querySelector(".price");
      if (priceElement) priceElement.textContent = "GH₵ " + price;
    }
    if (data.itemImages[name]) {
      let image = card.querySelector("img");
      if (!image && card.matches(".menu-item")) {
        image = document.createElement("img");
        image.className = "menu-item-photo";
        card.prepend(image);
      }
      if (image) image.src = data.itemImages[name];
    }
  });

  const list = document.getElementById("admin-managed-menu");
  if (list) {
    list.replaceChildren();
    data.items.forEach(function (item) {
      if ((data.hiddenItems && data.hiddenItems.includes(item.name)) ||
          (data.deletedItems && data.deletedItems.includes(item.name))) return;
      const li = el("li");
      const link = el("a", "", "menu-item");
      link.href = "https://wa.me/233556633773?text=" + encodeURIComponent("Hello Maame's Kitchen, I would like to order " + item.name + ".");
      if (data.itemImages[item.name]) {
        const image = el("img", "", "menu-item-photo");
        image.src = data.itemImages[item.name];
        image.alt = item.name;
        link.append(image);
      }
      link.append(el("h3", item.name), el("p", item.desc), el("p", "GH₵ " + (data.prices[item.name] ?? item.price), "price"));
      li.append(link);
      list.append(li);
    });
    const section = document.getElementById("admin-menu-section");
    if (section) section.hidden = data.items.length === 0;
  }
}

applySiteData();

window.addEventListener("storage", function (event) {
  if (event.key === KEY) applySiteData();
});

window.MaameData = { KEY: KEY, loadData: loadData, el: el };
