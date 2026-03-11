// Structured tourism data for destinations.
const destinationListingsRaw = [
  {
    name: "Lucky 9 Resort",
    rating: 3.9,
    reviews: 85,
    category: "Resort Hotel",
    address: "JX8W+2QQ, Dangcagan, Bukidnon",
    contact: "0948 570 9870",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "Dangcagan Discovery Hotel",
    rating: 4.6,
    reviews: 9,
    category: "Hotel",
    address: "J284+27X, Dangcagan, Bukidnon",
    image:
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "Bugwak Spring Resort",
    rating: 4.8,
    reviews: 5,
    category: "Tourist Attraction",
    address: "JX54+VG4, Bugwak, Dangcagan, Bukidnon",
    amenities: ["Restroom", "Good for kids", "Good for kids birthday"],
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "BA'AN TALAE",
    rating: 3.9,
    reviews: 11,
    category: "Resort Hotel",
    address: "Purok 3-B Brgy. New Visayas, Dangcagan Valencia, 8719 Bukidnon",
    additionalLocation: "HXRQ+HJ Dangcagan, Bukidnon",
    contactLink: "Facebook available",
    checkInTime: "2:00 PM",
    image:
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80"
  }
];

// Structured tourism data for food and coffee spots.
const foodListingsRaw = [
  {
    name: "TimeOut Coffee Dangcagan",
    rating: 4.5,
    reviews: 4,
    priceRange: "\u20B11\u2013500",
    category: "Coffee Shop",
    address: "J264+F42, Sayre Hwy, Dangcagan, Bukidnon",
    schedule: "Closes soon \u00B7 9 PM \u00B7 Opens 8 AM Wed",
    highlights: ["Great coffee", "Great dessert"],
    popularFor: ["Solo dining"],
    offerings: ["Coffee", "Quick bite"],
    diningOptions: ["Dessert"],
    atmosphere: ["Casual", "Cozy", "Trendy"],
    crowd: ["Groups", "Tourists"],
    children: ["Good for kids"],
    parking: "Free street parking",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "Tara Kape?",
    rating: 5.0,
    reviews: 1,
    category: "Coffee Shop",
    address: "J253+M6X, Poblacion, Dangcagan, Bukidnon",
    serviceOptions: ["Takeout", "Dine-in"],
    highlights: ["Great coffee", "Great dessert"],
    popularFor: ["Solo dining"],
    offerings: ["Coffee", "Quick bite", "Small plates"],
    diningOptions: ["Brunch", "Lunch", "Dinner", "Dessert"],
    amenities: ["Restroom"],
    atmosphere: ["Casual", "Cozy", "Trendy"],
    crowd: ["Groups", "Tourists"],
    planning: ["Accepts reservations"],
    children: ["Good for kids"],
    parking: "Free street parking",
    image:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=80"
  },
  {
    name: "Tito Bogz Sizzlers and Comfort Foods",
    rating: 5.0,
    reviews: 1,
    category: "Restaurant",
    address:
      "P-5, Poblacion Beside RD Pawnshop and Savers King Grocery, Poblacion, Dangcagan, 8719 Bukidnon",
    serviceOptions: ["Delivery", "Takeout", "Dine-in"],
    popularFor: ["Lunch", "Dinner", "Solo dining"],
    offerings: ["Quick bite", "Small plates"],
    diningOptions: ["Lunch", "Dinner"],
    amenities: ["Restroom"],
    atmosphere: ["Casual"],
    crowd: ["Groups", "Tourists"],
    children: ["Good for kids"],
    parking: "Free street parking",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
  }
];

// Remove duplicate entries by normalized place name.
function dedupeByName(listings) {
  const seen = new Set();
  return listings.filter((item) => {
    const key = item.name.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const destinationListings = dedupeByName(destinationListingsRaw);
const foodListings = dedupeByName(foodListingsRaw);
const allListings = dedupeByName([...destinationListings, ...foodListings]);

const destinationsGrid = document.getElementById("destinationsGrid");
const foodGrid = document.getElementById("foodGrid");
const filteredGrid = document.getElementById("filteredGrid");
const filterButtonsWrap = document.getElementById("filterButtons");
const searchInput = document.getElementById("searchInput");
const resultCount = document.getElementById("resultCount");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

const pictureMotion = (() => {
  const trackedBlocks = new Set();
  let visibilityObserver = null;
  let parallaxRaf = null;

  function scheduleParallax() {
    if (prefersReducedMotion.matches || parallaxRaf !== null) return;

    parallaxRaf = requestAnimationFrame(() => {
      parallaxRaf = null;
      const viewportHeight = window.innerHeight || 1;

      trackedBlocks.forEach((block) => {
        if (!block.isConnected) {
          trackedBlocks.delete(block);
          return;
        }

        if (!block.classList.contains("media-inview")) return;

        const rect = block.getBoundingClientRect();
        if (rect.bottom < -40 || rect.top > viewportHeight + 40) return;

        const center = rect.top + rect.height / 2;
        const distanceRatio = (center - viewportHeight / 2) / (viewportHeight / 2);
        const strength = Number(block.dataset.mediaSpeed || 12);
        const offset = Math.max(-strength, Math.min(strength, -distanceRatio * strength));

        block.style.setProperty("--media-parallax", `${offset.toFixed(2)}px`);
      });
    });
  }

  function ensureObserver() {
    if (visibilityObserver) return visibilityObserver;

    visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("media-inview");
            scheduleParallax();
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
    );

    return visibilityObserver;
  }

  function addPointerTilt(block) {
    if (prefersReducedMotion.matches || !hasFinePointer.matches) return;

    block.addEventListener("pointermove", (event) => {
      const rect = block.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const tiltX = (0.5 - y) * 4;
      const tiltY = (x - 0.5) * 4;

      block.style.setProperty("--media-tilt-x", `${tiltX.toFixed(2)}deg`);
      block.style.setProperty("--media-tilt-y", `${tiltY.toFixed(2)}deg`);
    });

    block.addEventListener("pointerleave", () => {
      block.style.setProperty("--media-tilt-x", "0deg");
      block.style.setProperty("--media-tilt-y", "0deg");
    });
  }

  function watchImageLoad(block, image) {
    if (!image) return;

    const markLoaded = () => block.classList.add("media-loaded");

    if (image.complete) {
      markLoaded();
      return;
    }

    image.addEventListener("load", markLoaded, { once: true });
  }

  function register(root = document) {
    const blocks = root.querySelectorAll(".hero-shot, .card-media, .highlight-photo");

    blocks.forEach((block, index) => {
      if (block.dataset.motionReady === "true") return;

      block.dataset.motionReady = "true";
      block.classList.add("media-reveal");
      block.style.setProperty("--media-delay", `${Math.min(index * 60, 360)}ms`);
      block.dataset.mediaSpeed = String(10 + (index % 5) * 2);

      const image = block.querySelector("img");
      if (image) {
        image.classList.add("media-image");
        watchImageLoad(block, image);
      }

      trackedBlocks.add(block);
      ensureObserver().observe(block);
      addPointerTilt(block);
    });

    scheduleParallax();
  }

  function initialize() {
    register(document);

    window.addEventListener("scroll", scheduleParallax, { passive: true });
    window.addEventListener("resize", scheduleParallax);

    prefersReducedMotion.addEventListener("change", (event) => {
      if (event.matches) {
        trackedBlocks.forEach((block) => {
          block.style.setProperty("--media-parallax", "0px");
          block.style.setProperty("--media-tilt-x", "0deg");
          block.style.setProperty("--media-tilt-y", "0deg");
        });
        return;
      }
      scheduleParallax();
    });
  }

  return { register, initialize };
})();

const destinationRealtimeMotion = (() => {
  const pointer = { x: 0, y: 0, active: false };
  let cards = [];
  let rafId = null;
  let startTime = 0;
  let reducedMotionListenerBound = false;
  let visibilityListenerBound = false;

  function resetCardMotion() {
    cards.forEach((card) => {
      card.style.setProperty("--rt-x", "0px");
      card.style.setProperty("--rt-y", "0px");
      card.style.setProperty("--rt-rotate", "0deg");
    });
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    resetCardMotion();
  }

  function animateFrame(timestamp) {
    if (prefersReducedMotion.matches || cards.length === 0) {
      stopLoop();
      return;
    }

    const elapsed = (timestamp - startTime) / 1000;

    cards = cards.filter((card) => card.isConnected);
    cards.forEach((card, index) => {
      const waveX = Math.cos(elapsed * 0.95 + index * 0.58) * 2.4;
      const waveY = Math.sin(elapsed * 1.2 + index * 0.78) * 4.2;

      let pointerX = 0;
      let pointerY = 0;
      let rotate = 0;
      if (pointer.active) {
        const depth = (index + 1) / Math.max(cards.length, 1);
        pointerX = pointer.x * (5 + depth * 7);
        pointerY = pointer.y * (4 + depth * 6);
        rotate = pointer.x * (1.2 + depth * 0.8);
      }

      card.style.setProperty("--rt-x", `${(waveX + pointerX).toFixed(2)}px`);
      card.style.setProperty("--rt-y", `${(waveY + pointerY).toFixed(2)}px`);
      card.style.setProperty("--rt-rotate", `${rotate.toFixed(2)}deg`);
    });

    rafId = requestAnimationFrame(animateFrame);
  }

  function startLoop() {
    if (prefersReducedMotion.matches || cards.length === 0 || rafId !== null) return;

    startTime = performance.now();
    rafId = requestAnimationFrame(animateFrame);
  }

  function bindShowcaseEvents(showcase) {
    if (showcase.dataset.rtBound === "true") return;

    showcase.dataset.rtBound = "true";
    showcase.addEventListener("pointermove", (event) => {
      const rect = showcase.getBoundingClientRect();
      const normalizedX = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const normalizedY = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      pointer.x = Math.max(-1, Math.min(1, normalizedX));
      pointer.y = Math.max(-1, Math.min(1, normalizedY));
      pointer.active = true;
    });

    showcase.addEventListener("pointerleave", () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
    });
  }

  function bindGlobalEvents() {
    if (!reducedMotionListenerBound) {
      prefersReducedMotion.addEventListener("change", (event) => {
        if (event.matches) {
          stopLoop();
          return;
        }
        startLoop();
      });
      reducedMotionListenerBound = true;
    }

    if (!visibilityListenerBound) {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopLoop();
          return;
        }
        startLoop();
      });
      visibilityListenerBound = true;
    }
  }

  function register(container) {
    if (container !== destinationsGrid || !container.classList.contains("destination-showcase")) return;

    cards = Array.from(container.querySelectorAll(".destination-showcase-card"));
    if (cards.length === 0) {
      stopLoop();
      return;
    }

    bindShowcaseEvents(container);
    bindGlobalEvents();
    startLoop();
  }

  return { register };
})();

const destinationShowcaseRoll = (() => {
  let showcase = null;
  let rafId = null;
  let lastTimestamp = 0;
  let direction = 1;
  let paused = false;
  let virtualShift = 0;
  let reducedMotionListenerBound = false;
  let visibilityListenerBound = false;
  let resizeListenerBound = false;

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = 0;
    virtualShift = 0;
    if (showcase) showcase.style.setProperty("--roll-shift", "0px");
  }

  function maxScrollableWidth() {
    if (!showcase) return 0;
    return Math.max(0, showcase.scrollWidth - showcase.clientWidth);
  }

  function tick(timestamp) {
    if (!showcase || prefersReducedMotion.matches) {
      stop();
      return;
    }

    const maxScroll = maxScrollableWidth();
    if (paused) {
      lastTimestamp = timestamp;
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (lastTimestamp === 0) {
      lastTimestamp = timestamp;
    }

    const delta = Math.min(34, timestamp - lastTimestamp);
    lastTimestamp = timestamp;

    if (maxScroll <= 8) {
      const virtualRange = Math.max(12, Math.min(showcase.clientWidth * 0.05, 30));
      const virtualPixelsPerMs = 0.018;
      const nextShift = virtualShift + direction * virtualPixelsPerMs * delta;

      if (nextShift >= virtualRange) {
        virtualShift = virtualRange;
        direction = -1;
      } else if (nextShift <= -virtualRange) {
        virtualShift = -virtualRange;
        direction = 1;
      } else {
        virtualShift = nextShift;
      }

      showcase.scrollLeft = 0;
      showcase.style.setProperty("--roll-shift", `${virtualShift.toFixed(2)}px`);
    } else {
      showcase.style.setProperty("--roll-shift", "0px");

      const pixelsPerMs = 0.06;
      const nextPosition = showcase.scrollLeft + direction * pixelsPerMs * delta;

      if (nextPosition >= maxScroll) {
        showcase.scrollLeft = maxScroll;
        direction = -1;
      } else if (nextPosition <= 0) {
        showcase.scrollLeft = 0;
        direction = 1;
      } else {
        showcase.scrollLeft = nextPosition;
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (!showcase || prefersReducedMotion.matches || rafId !== null) return;
    rafId = requestAnimationFrame(tick);
  }

  function bindShowcaseEvents(container) {
    if (container.dataset.rollBound === "true") return;

    container.dataset.rollBound = "true";
    container.addEventListener("mouseenter", () => {
      paused = true;
    });
    container.addEventListener("mouseleave", () => {
      paused = false;
    });
    container.addEventListener("focusin", () => {
      paused = true;
    });
    container.addEventListener("focusout", (event) => {
      if (event.relatedTarget && container.contains(event.relatedTarget)) return;
      paused = false;
    });
    container.addEventListener("pointerdown", () => {
      paused = true;
    });
    container.addEventListener("pointerup", () => {
      paused = false;
    });
    container.addEventListener("pointercancel", () => {
      paused = false;
    });
  }

  function bindGlobalEvents() {
    if (!reducedMotionListenerBound) {
      prefersReducedMotion.addEventListener("change", (event) => {
        if (event.matches) {
          stop();
          if (showcase) showcase.scrollLeft = 0;
          return;
        }
        start();
      });
      reducedMotionListenerBound = true;
    }

    if (!visibilityListenerBound) {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stop();
          return;
        }
        start();
      });
      visibilityListenerBound = true;
    }

    if (!resizeListenerBound) {
      window.addEventListener("resize", () => {
        if (!showcase) return;
        const maxScroll = maxScrollableWidth();
        if (showcase.scrollLeft > maxScroll) {
          showcase.scrollLeft = maxScroll;
        }
        if (rafId === null) {
          start();
        }
      });
      resizeListenerBound = true;
    }
  }

  function register(container) {
    if (container !== destinationsGrid || !container.classList.contains("destination-showcase")) return;

    showcase = container;
    bindShowcaseEvents(showcase);
    bindGlobalEvents();
    start();
  }

  return { register };
})();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatStars(rating) {
  const full = Math.round(rating);
  const empty = 5 - full;
  return `${"\u2605".repeat(full)}${"\u2606".repeat(empty)}`;
}

function collectTags(item) {
  const pool = [
    ...(item.amenities || []),
    ...(item.highlights || []),
    ...(item.serviceOptions || []),
    ...(item.offerings || []),
    ...(item.atmosphere || []),
    ...(item.popularFor || []),
    ...(item.children || [])
  ];
  return [...new Set(pool)].slice(0, 5);
}

function buildDetailRows(item) {
  const rows = [];

  if (item.additionalLocation) rows.push(["Additional Location", item.additionalLocation]);
  if (item.contactLink) rows.push(["Contact/Link", item.contactLink]);
  if (item.checkInTime) rows.push(["Check-in Time", item.checkInTime]);
  if (item.schedule) rows.push(["Schedule", item.schedule]);
  if (item.priceRange) rows.push(["Price Range", item.priceRange]);
  if (item.contact) rows.push(["Contact", item.contact]);
  if (item.parking) rows.push(["Parking", item.parking]);

  const arrayFields = [
    ["Amenities", item.amenities],
    ["Highlights", item.highlights],
    ["Popular For", item.popularFor],
    ["Offerings", item.offerings],
    ["Dining Options", item.diningOptions],
    ["Service Options", item.serviceOptions],
    ["Atmosphere", item.atmosphere],
    ["Crowd", item.crowd],
    ["Planning", item.planning],
    ["Children", item.children]
  ];

  arrayFields.forEach(([label, values]) => {
    if (Array.isArray(values) && values.length > 0) {
      rows.push([label, values.join(", ")]);
    }
  });

  return rows;
}

function createCard(item) {
  const card = document.createElement("article");
  card.className = "listing-card";

  const tags = collectTags(item);
  const detailRows = buildDetailRows(item);

  const detailMarkup =
    detailRows.length > 0
      ? detailRows
          .map(
            ([label, value]) =>
              `<div class="detail-group"><p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p></div>`
          )
          .join("")
      : '<div class="detail-group"><p><strong>Details:</strong> Additional municipal listing details will be updated by the tourism office.</p></div>';

  card.innerHTML = `
    ${
      item.image
        ? `<div class="card-media"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(
            `${item.name} photo`
          )}" loading="lazy" /></div>`
        : ""
    }
    <div class="listing-top">
      <span class="category-pill">${escapeHtml(item.category)}</span>
      <div class="card-rating" aria-label="Rating ${item.rating} out of 5">
        ${item.rating.toFixed(1)} <span>${formatStars(item.rating)}</span>
      </div>
    </div>
    <h3 class="listing-title">${escapeHtml(item.name)}</h3>
    <div class="meta-stack">
      <p class="meta-item"><strong>Reviews:</strong> ${item.reviews}</p>
      ${item.priceRange ? `<p class="meta-item"><strong>Price:</strong> ${escapeHtml(item.priceRange)}</p>` : ""}
      <p class="meta-item"><strong>Address:</strong> ${escapeHtml(item.address)}</p>
      ${item.contact ? `<p class="meta-item"><strong>Contact:</strong> ${escapeHtml(item.contact)}</p>` : ""}
    </div>
    ${
      tags.length
        ? `<div class="tags-wrap">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>`
        : ""
    }
    <div class="card-actions">
      <button type="button" class="action-btn primary js-toggle-details" aria-expanded="false">View Details</button>
    </div>
    <div class="card-details">${detailMarkup}</div>
  `;

  return card;
}

function createDestinationShowcaseCard(item, index) {
  const card = document.createElement("article");
  card.className = "destination-showcase-card";
  card.style.setProperty("--stack-order", String(index));
  const imageSrc =
    item.image ||
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80";

  card.innerHTML = `
    <div class="card-media destination-photo">
      <img
        src="${escapeHtml(imageSrc)}"
        alt="${escapeHtml(`${item.name} scenic photo`)}"
        loading="lazy"
      />
    </div>
    <div class="destination-card-caption">
      <span class="destination-card-category">${escapeHtml(item.category)}</span>
      <h3>${escapeHtml(item.name)}</h3>
      <p>${item.rating.toFixed(1)} rating | ${item.reviews} review${item.reviews === 1 ? "" : "s"}</p>
    </div>
  `;

  return card;
}

function createFoodFeaturetteCard(item, index) {
  const card = document.createElement("article");
  card.className = "food-featurette";
  card.style.setProperty("--featurette-order", String(index));

  const imageSrc =
    item.image ||
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80";
  const intro = item.schedule || item.address;
  const descriptionParts = [];

  if (item.address) descriptionParts.push(item.address);
  if (Array.isArray(item.highlights) && item.highlights.length) {
    descriptionParts.push(`Highlights: ${item.highlights.join(", ")}`);
  }
  if (item.priceRange) descriptionParts.push(`Price range: ${item.priceRange}`);

  card.innerHTML = `
    <div class="food-featurette-copy">
      <p class="food-featurette-kicker">${escapeHtml(item.category)}</p>
      <h3>${escapeHtml(item.name)}</h3>
      <p class="food-featurette-intro">${escapeHtml(intro)}</p>
      <p class="food-featurette-text">${escapeHtml(descriptionParts.join(" | "))}</p>
      <p class="food-featurette-meta">${item.rating.toFixed(1)} rating | ${item.reviews} review${
        item.reviews === 1 ? "" : "s"
      }</p>
    </div>
    <div class="card-media food-featurette-photo">
      <img
        src="${escapeHtml(imageSrc)}"
        alt="${escapeHtml(`${item.name} photo`)}"
        loading="lazy"
      />
    </div>
  `;

  return card;
}

function renderCards(listings, container, emptyMessage) {
  container.innerHTML = "";
  const isDestinationShowcase = container === destinationsGrid;
  const isFoodFeaturette = container === foodGrid;

  container.classList.toggle("destination-showcase", isDestinationShowcase);
  container.classList.toggle("food-featurette-list", isFoodFeaturette);

  if (listings.length === 0) {
    container.innerHTML = `<p class="empty-state">${escapeHtml(emptyMessage)}</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  listings.forEach((item, index) => {
    let card;
    if (isDestinationShowcase) {
      card = createDestinationShowcaseCard(item, index);
    } else if (isFoodFeaturette) {
      card = createFoodFeaturetteCard(item, index);
    } else {
      card = createCard(item);
    }
    fragment.appendChild(card);
  });
  container.appendChild(fragment);
  pictureMotion.register(container);
  destinationRealtimeMotion.register(container);
  destinationShowcaseRoll.register(container);
}

function matchesFilter(item, filterKey) {
  const category = item.category.toLowerCase();

  if (filterKey === "resorts") return category.includes("resort");
  if (filterKey === "hotels") return category.includes("hotel") && !category.includes("resort");
  if (filterKey === "tourist-attractions") return category.includes("tourist attraction");
  if (filterKey === "coffee-shops") return category.includes("coffee shop");
  if (filterKey === "restaurants") return category.includes("restaurant");
  return true;
}

function getFilteredListings(filterKey, query) {
  const normalizedQuery = query.trim().toLowerCase();

  return allListings.filter((item) => {
    const inFilter = matchesFilter(item, filterKey);
    if (!inFilter) return false;

    if (!normalizedQuery) return true;
    const searchable = `${item.name} ${item.category}`.toLowerCase();
    return searchable.includes(normalizedQuery);
  });
}

let activeFilter = "all";

function renderDirectory() {
  const filtered = getFilteredListings(activeFilter, searchInput.value || "");
  resultCount.textContent = `${filtered.length} listing${filtered.length === 1 ? "" : "s"} found`;
  renderCards(
    filtered,
    filteredGrid,
    "No matching listings found. Try another keyword or category filter."
  );
}

function initializeStaticSections() {
  renderCards(
    destinationListings,
    destinationsGrid,
    "No destination listings are available at the moment."
  );
  renderCards(foodListings, foodGrid, "No food and coffee listings are available at the moment.");
  renderDirectory();
}

function initializeDirectoryControls() {
  filterButtonsWrap.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;

    activeFilter = button.dataset.filter || "all";
    document.querySelectorAll(".filter-btn").forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    renderDirectory();
  });

  searchInput.addEventListener("input", renderDirectory);
}

function initializeCardToggle() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".js-toggle-details");
    if (!button) return;

    const card = button.closest(".listing-card");
    if (!card) return;

    const isOpen = card.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
    button.textContent = isOpen ? "Show Less" : "View Details";
  });
}

function initializeNavigation() {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-menu a");

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navMenu.classList.toggle("open");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      navMenu.classList.remove("open");
    });
  });
}

function initializeRevealAnimation() {
  const revealElements = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((element) => observer.observe(element));
}

function initializeHeroCarousel() {
  const heroSection = document.getElementById("home");
  const carousel = document.getElementById("heroCarousel");
  const dotsWrap = document.getElementById("heroCarouselDots");
  const prevButton = document.getElementById("heroCarouselPrev");
  const nextButton = document.getElementById("heroCarouselNext");

  if (!heroSection || !carousel || !dotsWrap || !prevButton || !nextButton) return;

  const slides = Array.from(carousel.querySelectorAll(".hero-slide"));
  if (slides.length === 0) return;

  let activeIndex = Math.max(
    slides.findIndex((slide) => slide.classList.contains("is-active")),
    0
  );
  let intervalId = null;
  const slideIntervalMs = 6200;

  const dots = slides.map((slide, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hero-carousel-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show slide ${index + 1}`);
    dot.setAttribute("aria-controls", "heroCarousel");
    dot.dataset.index = String(index);
    dotsWrap.appendChild(dot);
    return dot;
  });

  function setActiveSlide(nextIndex) {
    const normalized = (nextIndex + slides.length) % slides.length;
    activeIndex = normalized;

    slides.forEach((slide, index) => {
      const isActive = index === normalized;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    dots.forEach((dot, index) => {
      const isActive = index === normalized;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
      dot.setAttribute("tabindex", isActive ? "0" : "-1");
    });
  }

  function stopAutoplay() {
    if (intervalId === null) return;
    window.clearInterval(intervalId);
    intervalId = null;
  }

  function startAutoplay() {
    if (prefersReducedMotion.matches || slides.length < 2) return;
    stopAutoplay();
    intervalId = window.setInterval(() => {
      setActiveSlide(activeIndex + 1);
    }, slideIntervalMs);
  }

  function move(step) {
    setActiveSlide(activeIndex + step);
    startAutoplay();
  }

  prevButton.addEventListener("click", () => move(-1));
  nextButton.addEventListener("click", () => move(1));

  dotsWrap.addEventListener("click", (event) => {
    const button = event.target.closest(".hero-carousel-dot");
    if (!button) return;
    const index = Number(button.dataset.index);
    if (!Number.isInteger(index)) return;
    setActiveSlide(index);
    startAutoplay();
  });

  heroSection.addEventListener("mouseenter", stopAutoplay);
  heroSection.addEventListener("mouseleave", startAutoplay);
  heroSection.addEventListener("focusin", stopAutoplay);
  heroSection.addEventListener("focusout", (event) => {
    if (event.relatedTarget && heroSection.contains(event.relatedTarget)) return;
    startAutoplay();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoplay();
      return;
    }
    startAutoplay();
  });

  prefersReducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      stopAutoplay();
      return;
    }
    startAutoplay();
  });

  setActiveSlide(activeIndex);
  startAutoplay();
}

function initializeFooterYear() {
  document.getElementById("year").textContent = new Date().getFullYear();
}

initializeStaticSections();
pictureMotion.initialize();
initializeHeroCarousel();
initializeDirectoryControls();
initializeCardToggle();
initializeNavigation();
initializeRevealAnimation();
initializeFooterYear();

