/* ==========================================================================
   PORTE — storefront behaviour
   Vanilla JS. No build step, no dependencies.
   ========================================================================== */

(() => {
  "use strict";

  /* ----------------------------------------------------------------------
     Data
     ---------------------------------------------------------------------- */

  const FINISH_SWATCHES = {
    "Natural Oak": ["#d3ae77", "#a97b47"],
    "Smoked Walnut": ["#8a5c3e", "#4a3123"],
    "Blackened Oak": ["#4a443b", "#1c1a18"],
    "Blackened Steel": ["#57524b", "#161514"],
    "Bone Lacquer": ["#f4eee2", "#cfc2ae"],
    "Terra Clay": ["#d18a6b", "#a75439"],
    "Patinated Bronze": ["#c2a273", "#5d4930"],
    "Pale Ash": ["#ecdbbd", "#c2a77f"],
  };

  const PRODUCTS = [
    {
      slug: "arco",
      name: "Arco",
      type: "Interior",
      finish: "Natural Oak",
      material: "White oak · Reeded glass",
      price: 372000,
      rating: 4.9,
      reviews: 128,
      tag: "New",
      isNew: true,
      standardSize: "Double — 1500 × 2400 mm",
      hardware: "Brass",
      finishes: [
        { name: "Natural Oak", pool: "Oak" },
        { name: "Smoked Walnut", pool: "Walnut" },
        { name: "Bone Lacquer", pool: "Bone" },
      ],
      desc: "An arched double door in solid white oak, with hand-reeded glass that softens the light between rooms. A slim brass pull runs the height of each leaf.",
    },
    {
      slug: "linea",
      name: "Linea",
      type: "Interior",
      finish: "Smoked Walnut",
      material: "Smoked walnut · Solid core",
      price: 292500,
      rating: 4.8,
      reviews: 214,
      tag: "Bestseller",
      isNew: false,
      standardSize: "Standard — 900 × 2100 mm",
      hardware: "Brass",
      finishes: [
        { name: "Smoked Walnut", pool: "Walnut" },
        { name: "Blackened Oak", pool: "Blackened" },
        { name: "Natural Oak", pool: "Oak" },
      ],
      desc: "A flush walnut door with two vertical shadow gaps and a full-height brass pull. Quietly precise, with a solid core that gives it a satisfying weight.",
    },
    {
      slug: "vela",
      name: "Vela",
      type: "Pivot",
      finish: "Patinated Bronze",
      material: "Fluted glass · Patinated bronze",
      price: 579000,
      rating: 5.0,
      reviews: 64,
      tag: "Atelier",
      isNew: false,
      standardSize: "Pivot — 1000 × 2400 mm",
      hardware: "Bronze",
      finishes: [
        { name: "Patinated Bronze", pool: "Bronze" },
        { name: "Blackened Oak", pool: "Blackened" },
        { name: "Bone Lacquer", pool: "Bone" },
      ],
      desc: "A floor-to-ceiling pivot in patinated bronze and fluted glass. The pivot is offset so the door opens wide with one finger, then settles exactly where you leave it.",
    },
    {
      slug: "nera",
      name: "Nera",
      type: "Entry",
      finish: "Blackened Oak",
      material: "Blackened oak · Frosted sidelight",
      price: 636000,
      rating: 4.9,
      reviews: 96,
      tag: "New",
      isNew: true,
      standardSize: "Entry — 1000 × 2200 mm",
      hardware: "Brass",
      finishes: [
        { name: "Blackened Oak", pool: "Blackened" },
        { name: "Smoked Walnut", pool: "Walnut" },
        { name: "Terra Clay", pool: "Clay" },
      ],
      desc: "A blackened oak entry door with a horizontal slat face and a slim sidelight. Deeply textured, sealed against weather, and finished with unlacquered brass.",
    },
    {
      slug: "lume",
      name: "Lume",
      type: "Sliding",
      finish: "Blackened Steel",
      material: "Frosted glass · Blackened steel",
      price: 433500,
      rating: 4.8,
      reviews: 143,
      tag: "Bestseller",
      isNew: false,
      standardSize: "Sliding — 1200 × 2400 mm",
      hardware: "Blackened steel",
      finishes: [
        { name: "Blackened Steel", pool: "Blackened" },
        { name: "Patinated Bronze", pool: "Bronze" },
        { name: "Bone Lacquer", pool: "Bone" },
      ],
      desc: "A sliding partition in slim blackened steel with softly frosted glass. The track disappears into the ceiling line; the light stays.",
    },
    {
      slug: "terra",
      name: "Terra",
      type: "Entry",
      finish: "Terra Clay",
      material: "Terra clay · Reeded glass",
      price: 472500,
      rating: 4.7,
      reviews: 38,
      tag: "Limited",
      isNew: false,
      standardSize: "Arched — 950 × 2200 mm",
      hardware: "Brass",
      finishes: [
        { name: "Terra Clay", pool: "Clay" },
        { name: "Bone Lacquer", pool: "Bone" },
        { name: "Natural Oak", pool: "Oak" },
      ],
      desc: "Hand-troweled clay plaster over a solid core, arched and finished with a circular reeded window. Every door takes the variation of the trowel.",
    },
    {
      slug: "onda",
      name: "Onda",
      type: "Interior",
      finish: "Pale Ash",
      material: "Pale ash · Carved relief",
      price: 336000,
      rating: 4.8,
      reviews: 77,
      tag: "",
      isNew: false,
      standardSize: "Standard — 900 × 2100 mm",
      hardware: "Blackened steel",
      finishes: [
        { name: "Pale Ash", pool: "Ash" },
        { name: "Natural Oak", pool: "Oak" },
        { name: "Bone Lacquer", pool: "Bone" },
      ],
      desc: "Pale ash, carved with a slow horizontal wave that catches the light as you pass. A recessed pull keeps the face uninterrupted.",
    },
    {
      slug: "mesa",
      name: "Mesa",
      type: "Interior",
      finish: "Bone Lacquer",
      material: "Bone lacquer · Brass",
      price: 252000,
      rating: 4.9,
      reviews: 181,
      tag: "",
      isNew: false,
      standardSize: "Standard — 900 × 2100 mm",
      hardware: "Brass",
      finishes: [
        { name: "Bone Lacquer", pool: "Bone" },
        { name: "Pale Ash", pool: "Ash" },
        { name: "Terra Clay", pool: "Clay" },
      ],
      desc: "A classically panelled door in bone lacquer, with a solid brass lever and a hand-set keyhole. Familiar, but drawn with a sharper eye.",
    },
  ];

  const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));
  const FINISH_POOLS = ["Oak", "Walnut", "Blackened", "Bone", "Clay", "Bronze", "Ash"];

  const POOL_SWATCHES = {
    Oak: ["#d3ae77", "#a97b47"],
    Walnut: ["#8a5c3e", "#4a3123"],
    Blackened: ["#4a443b", "#1c1a18"],
    Bone: ["#f4eee2", "#cfc2ae"],
    Clay: ["#d18a6b", "#a75439"],
    Bronze: ["#c2a273", "#5d4930"],
    Ash: ["#ecdbbd", "#c2a77f"],
  };

  const CUSTOM_FINISHES = [
    { name: "Natural Oak", s1: "#d3ae77", s2: "#a97b47", add: 0 },
    { name: "Smoked Walnut", s1: "#8a5c3e", s2: "#4a3123", add: 18000 },
    { name: "Blackened Oak", s1: "#4a443b", s2: "#1c1a18", add: 27000 },
    { name: "Bone Lacquer", s1: "#f4eee2", s2: "#cfc2ae", add: 13500 },
    { name: "Terra Clay", s1: "#d18a6b", s2: "#a75439", add: 21000 },
    { name: "Pale Ash", s1: "#ecdbbd", s2: "#c2a77f", add: 9000 },
  ];

  const CUSTOM_HANDLES = [
    { id: "bar", name: "Bar", add: 0 },
    { id: "lever", name: "Lever", add: 12000 },
    { id: "knob", name: "Knob", add: 9000 },
    { id: "edge", name: "Edge pull", add: 18000 },
  ];

  const CUSTOM_DETAILS = [
    { id: "kick", name: "Brass kickplate", add: 13500 },
    { id: "smart", name: "Smart lock", add: 51000 },
    { id: "soft", name: "Soft-close hinges", add: 18000 },
  ];

  const MODEL_STYLES = {
    arco: { label: "Arched double", arch: true, glass: "reeded", double: true },
    linea: { label: "Flush walnut", flush: true },
    vela: { label: "Fluted pivot", arch: false, glass: "fluted" },
    nera: { label: "Slatted entry", slats: true, sidelight: true },
    lume: { label: "Sliding glass", glass: "frosted", slider: true },
    terra: { label: "Arched clay", arch: true, round: true },
    onda: { label: "Carved wave", waves: true },
    mesa: { label: "Panelled", panels: true },
  };

  /* ----------------------------------------------------------------------
     Helpers
     ---------------------------------------------------------------------- */

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const money = (n) => "ETB\u00a0" + Math.round(n).toLocaleString("en-US");
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const formatK = (n) => {
    if (n < 1000) return String(n);
    const v = n / 1000;
    return (Number.isInteger(v) ? v.toFixed(0) : v.toFixed(1)) + "k";
  };
  const isMobile = () => window.matchMedia("(max-width: 860px)").matches;

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* private mode / file protocol — state still works for the session */
      }
    },
  };

  /* ----------------------------------------------------------------------
     State
     ---------------------------------------------------------------------- */

  const state = {
    filter: "all",
    query: "",
    finish: null,
    sort: "featured",
    feedType: "all",
    feedFinish: null,
    feedSort: "featured",
    quick: null,
    samples: new Set(["Natural Oak"]),
  };

  const customize = {
    slug: "arco",
    finish: "Natural Oak",
    handle: "bar",
    details: new Set(),
    size: "standard",
  };

  const pendingFilter = {
    type: "all",
    finish: null,
  };

  let saved = new Set(store.get("porte.saved.v1", []));
  let liked = new Set(store.get("porte.liked.v1", []));
  let cart = store.get("porte.cart.v2", []).filter((item) => BY_SLUG.has(item.slug));
  let currentDrawer = null;

  const els = {
    site: $("#site"),
    header: $("#header"),
    grid: $("#productGrid"),
    resultCount: $("[data-result-count]"),
    empty: $("[data-empty]"),
    activeFilters: $("[data-active-filters]"),
    catalogSearch: $("#catalogSearch"),
    sort: $("[data-sort-wrap]"),
    sortToggle: $("#sortToggle"),
    sortLabel: $("[data-sort-label]"),
    searchOverlay: $("#searchOverlay"),
    globalSearch: $("#globalSearch"),
    searchResults: $("#searchResults"),
    searchEmpty: $("[data-search-empty]"),
    quickOverlay: $("#quickOverlay"),
    quick: $("#quickOverlay .quick"),
    cartDrawer: $("#cartDrawer"),
    cartBody: $("#cartBody"),
    cartFoot: $("[data-cart-foot]"),
    savedDrawer: $("#savedDrawer"),
    savedBody: $("#savedBody"),
    scrim: $("#scrim"),
    consultOverlay: $("#consultOverlay"),
    consultForm: $("[data-consult-form]"),
    contactOverlay: $("#contactOverlay"),
    contactForm: $("[data-contact-form]"),
    filterOverlay: $("#filterOverlay"),
    filterTypes: $("#filterTypes"),
    filterFinishes: $("#filterFinishes"),
    customizeOverlay: $("#customizeOverlay"),
    customizerStage: $("#customizerStage"),
    customizerModels: $("#customizerModels"),
    customizerFinishes: $("#customizerFinishes"),
    customizerHandles: $("#customizerHandles"),
    customizerDetails: $("#customizerDetails"),
    customizerSizes: $("#customizerSizes"),
    samplesPop: $("#samplesPop"),
    toastWrap: $("#toastWrap"),
    feedScroller: $("#feedScroller"),
    feedHeroes: $("#feedHeroes"),
    feedList: $("#feedList"),
    feedGrid: $("#feedGrid"),
    feedCount: $("[data-feed-count]"),
    feedEmpty: $("[data-feed-empty]"),
    feedSort: $("[data-feed-sort]"),
    playScroller: $("#playScroller"),
    playEmpty: $("[data-play-empty]"),
    playIndex: $("[data-play-index]"),
    playTotal: $("[data-play-total]"),
    app: $("#mobileApp"),
    mSavedGrid: $("#mSavedGrid"),
    mSavedEmpty: $("[data-m-saved-empty]"),
    mBagList: $("#mBagList"),
    mBagEmpty: $("[data-m-bag-empty]"),
    mBagSummary: $("[data-m-bag-summary]"),
  };

  /* ----------------------------------------------------------------------
     Local storage writers
     ---------------------------------------------------------------------- */

  const persistSaved = () => store.set("porte.saved.v1", [...saved]);
  const persistLiked = () => store.set("porte.liked.v1", [...liked]);
  const persistCart = () => store.set("porte.cart.v2", cart);

  /* ----------------------------------------------------------------------
     Product formatting
     ---------------------------------------------------------------------- */

  function productIndex(slug) {
    return pad(PRODUCTS.findIndex((p) => p.slug === slug) + 1);
  }

  function priceFor(product, size) {
    if (size && size.startsWith("Made to measure")) {
      return Math.round((product.price * 115) / 10000) * 100;
    }
    return product.price;
  }

  function swatchMarkup(product, size = 8) {
    return product.finishes
      .map(
        (f) =>
          `<span class="card__swatch" title="${esc(f.name)}" style="--s:linear-gradient(135deg, ${
            FINISH_SWATCHES[f.name]?.[0] || "#ccc"
          }, ${FINISH_SWATCHES[f.name]?.[1] || "#999"})"></span>`
      )
      .join("");
  }

  function matchesQuery(product, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      product.name,
      product.type,
      product.finish,
      product.material,
      product.desc,
      product.hardware,
      product.tag,
      ...product.finishes.map((f) => `${f.name} ${f.pool}`),
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((term) => haystack.includes(term));
  }

  function filteredProducts({ type = "all", query = "", finish = null, sort = "featured", onlyNew = false } = {}) {
    let list = PRODUCTS.filter((p) => (type === "all" ? true : p.type === type))
      .filter((p) => (finish ? p.finishes.some((f) => f.pool === finish) : true))
      .filter((p) => (onlyNew ? p.isNew : true))
      .filter((p) => matchesQuery(p, query));

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "reviews") list = [...list].sort((a, b) => b.reviews - a.reviews);
    return list;
  }

  /* ----------------------------------------------------------------------
     Catalogue
     ---------------------------------------------------------------------- */

  function cardMarkup(product) {
    const isSaved = saved.has(product.slug);
    return `
      <article class="card" data-product="${product.slug}">
        <div class="card__media" data-quickview="${product.slug}" role="button" tabindex="0" aria-label="Quick view ${esc(product.name)}">
          <img src="assets/doors/${product.slug}.svg" alt="${esc(product.name)} door in ${esc(product.finish)}" loading="lazy" width="1080" height="1920">
          <div class="card__tags">
            ${product.tag ? `<span class="card__tag${product.tag === "New" ? " card__tag--ink" : ""}">${esc(product.tag)}</span>` : ""}
          </div>
          <button class="card__wish${isSaved ? " is-saved" : ""}" data-wish="${product.slug}" aria-label="${isSaved ? "Remove" : "Save"} ${esc(product.name)}" aria-pressed="${isSaved}">
            <svg class="icon"><use href="#i-heart"/></svg>
          </button>
          <div class="card__quick">
            <button class="card__quick-view" data-quickview="${product.slug}">Quick view</button>
            <button class="card__quick-add" data-add="${product.slug}" aria-label="Add ${esc(product.name)} to bag">
              <svg class="icon"><use href="#i-plus"/></svg>
            </button>
          </div>
        </div>
        <div class="card__info">
          <div class="card__row">
            <button class="card__name" data-quickview="${product.slug}">${esc(product.name)}</button>
            <span class="card__price">${money(product.price)}</span>
          </div>
          <div class="card__bottom">
            <span class="card__type">${esc(product.type)}</span>
            <div class="card__swatches">${swatchMarkup(product)}</div>
          </div>
        </div>
      </article>`;
  }

  function renderCatalog() {
    const list = filteredProducts({
      type: state.filter,
      query: state.query,
      finish: state.finish,
      sort: state.sort,
    });

    els.grid.innerHTML = list
      .map(
        (product, i) =>
          cardMarkup(product).replace(
            '<article class="card"',
            `<article class="card is-entering" style="transition-delay:${i * 35}ms"`
          )
      )
      .join("");

    requestAnimationFrame(() => {
      $$(".card.is-entering", els.grid).forEach((card) => card.classList.remove("is-entering"));
    });

    const count = pad(list.length);
    els.resultCount.textContent = count;
    els.empty.hidden = list.length !== 0;
    els.grid.hidden = list.length === 0;

    const clearBtn = $("[data-clear-catalog]", els.catalogSearch.parentElement);
    if (clearBtn) clearBtn.hidden = !els.catalogSearch.value;

    renderActiveFilters();
  }

  function renderActiveFilters() {
    const pills = [];
    if (state.finish) {
      pills.push(
        `<button data-clear-finish>Finish: ${esc(state.finish)} <svg class="icon"><use href="#i-close"/></svg></button>`
      );
    }
    if (state.query) {
      pills.push(
        `<button data-clear-query>“${esc(state.query)}” <svg class="icon"><use href="#i-close"/></svg></button>`
      );
    }
    if (pills.length > 1) {
      pills.push(`<button data-reset-filters>Clear all <svg class="icon"><use href="#i-close"/></svg></button>`);
    }
    els.activeFilters.innerHTML = pills.join("");
    els.activeFilters.hidden = pills.length === 0;
  }

  function resetFilters() {
    state.filter = "all";
    state.query = "";
    state.finish = null;
    els.catalogSearch.value = "";
    els.catalogSearch.parentElement.querySelector("[data-clear-catalog]").hidden = true;
    $$(".filters .chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.filter === "all");
    });
    $$(".material").forEach((m) => m.classList.remove("is-active"));
    renderCatalog();
  }

  function setDesktopFilter(value) {
    state.filter = value;
    $$(".filters .chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.filter === value);
    });
    renderCatalog();
  }

  function setFinishFilter(value) {
    state.finish = state.finish === value ? null : value;
    $$(".material").forEach((m) => {
      m.classList.toggle("is-active", m.dataset.filterFinish === state.finish);
    });
    renderCatalog();
    document.querySelector("#collection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function sortList(value) {
    state.sort = value;
    els.sortLabel.textContent = {
      featured: "Featured",
      "price-asc": "Price — low to high",
      "price-desc": "Price — high to low",
      reviews: "Most loved",
    }[value];
    $$(".sort__menu button").forEach((btn) => btn.setAttribute("aria-selected", String(btn.dataset.sort === value)));
    els.sort.classList.remove("is-open");
    els.sortToggle.setAttribute("aria-expanded", "false");
    renderCatalog();
  }

  /* ----------------------------------------------------------------------
     Search overlay
     ---------------------------------------------------------------------- */

  function searchResultMarkup(product) {
    return `
      <button class="search-result" data-quickview="${product.slug}">
        <span class="search-result__media"><img src="assets/doors/${product.slug}.svg" alt="${esc(product.name)} door" loading="lazy"></span>
        <span class="search-result__name">${esc(product.name)} <span>${money(product.price)}</span></span>
        <span class="search-result__meta">${esc(product.type)}</span>
      </button>`;
  }

  function renderSearch(rawQuery) {
    const q = rawQuery.trim();
    const list = q ? PRODUCTS.filter((p) => matchesQuery(p, q)) : PRODUCTS;
    els.searchResults.innerHTML = list.map(searchResultMarkup).join("");
    els.searchEmpty.hidden = list.length !== 0;
    els.searchResults.hidden = list.length === 0;
  }

  function openSearch() {
    closeEverything();
    els.searchOverlay.hidden = false;
    els.globalSearch.value = "";
    renderSearch("");
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => els.globalSearch.focus({ preventScroll: true }));
  }

  function closeSearch() {
    els.searchOverlay.hidden = true;
    syncBodyLock();
  }

  /* ----------------------------------------------------------------------
     Quick view
     ---------------------------------------------------------------------- */

  function openQuick(slug, opts = {}) {
    const product = BY_SLUG.get(slug);
    if (!product) return;

    closeEverything();

    state.quick = {
      slug,
      product,
      finishIndex: 0,
      size: product.standardSize,
      qty: 1,
    };

    els.quickOverlay.hidden = false;
    document.body.classList.add("is-locked");
    renderQuick();
    $(".quick__body", els.quickOverlay)?.scrollTo({ top: 0 });
  }

  function renderQuick() {
    const { product } = state.quick;
    const finish = product.finishes[state.quick.finishIndex] || product.finishes[0];
    const price = priceFor(product, state.quick.size);

    $("#quickImage").src = `assets/doors/${product.slug}.svg`;
    $("#quickImage").alt = `${product.name} door in ${finish.name}`;
    $("#quickTitle").textContent = product.name;
    $("#quickTag").textContent = product.tag || "";
    $("#quickTag").hidden = !product.tag;
    $("#quickPrice").textContent = money(price);
    $("#quickRating").textContent = product.rating.toFixed(1);
    $("#quickReviews").textContent = product.reviews;
    $("#quickDesc").textContent = product.material;
    $("#quickFinishName").textContent = finish.name;
    $("#quickAddPrice").textContent = money(price);
    $("#quickQty").textContent = state.quick.qty;
    $("#quickSizeName").textContent =
      state.quick.size === "Made to measure" ? "Custom · +15%" : state.quick.size.replace(/^Standard\s*—\s*/, "");
    $("#quickPrice").textContent = state.quick.size === "Made to measure" ? money(price) : money(product.price);

    $("#quickSwatches").innerHTML = product.finishes
      .map((f, i) => {
        const [a, b] = FINISH_SWATCHES[f.name] || ["#ccc", "#999"];
        return `<button class="swatch-btn${i === state.quick.finishIndex ? " is-active" : ""}" data-swatch-index="${i}" aria-label="${esc(
          f.name
        )}" aria-pressed="${i === state.quick.finishIndex}"><span style="--s1:${a};--s2:${b}"></span></button>`;
      })
      .join("");

    $("#quickSizes").innerHTML = `
      <button class="size-btn${state.quick.size !== "Made to measure" ? " is-active" : ""}" data-size="${esc(product.standardSize)}">${esc(
      product.standardSize.split(" — ")[0] || "Standard"
    )}</button>
      <button class="size-btn${state.quick.size === "Made to measure" ? " is-active" : ""}" data-size="Made to measure">Made to measure</button>`;

    const savedNow = saved.has(product.slug);
    const saveBtn = $("[data-quick-save]");
    saveBtn.classList.toggle("is-saved", savedNow);
    saveBtn.setAttribute("aria-label", savedNow ? "Remove from saved" : "Save this door");
    saveBtn.setAttribute("aria-pressed", String(savedNow));
  }

  function closeQuick() {
    els.quickOverlay.hidden = true;
    state.quick = null;
    syncBodyLock();
  }

  function placeQuickBuy() {
    const buy = $(".quick__buy");
    const quick = $(".quick");
    const body = $(".quick__body");
    if (!buy || !quick || !body) return;
    if (isMobile()) {
      if (buy.parentElement !== quick) quick.appendChild(buy);
    } else {
      const anchor = $(".quick__assurance");
      if (buy.parentElement !== body) body.insertBefore(buy, anchor);
    }
  }

  /* ----------------------------------------------------------------------
     Cart
     ---------------------------------------------------------------------- */

  const cartCount = () => cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartKey = (item) => `${item.slug}|${item.finish}|${item.size}|${item.variant || ""}`;

  function addToBag(slug, opts = {}) {
    const product = BY_SLUG.get(slug);
    if (!product) return;

    const finish = opts.finish || product.finish;
    const size = opts.size || product.standardSize;
    const qty = Math.max(1, Number(opts.qty) || 1);
    const variant = opts.variant || "";
    const price = Number.isFinite(opts.price) ? opts.price : priceFor(product, size);
    const key = `${slug}|${finish}|${size}|${variant}`;
    const existing = cart.find((item) => cartKey(item) === key);

    if (existing) {
      existing.qty = Math.min(9, existing.qty + qty);
      if (opts.image) existing.image = opts.image;
    } else {
      cart.push({
        slug,
        finish,
        size,
        price,
        qty,
        variant,
        custom: Boolean(opts.custom),
        image: opts.image || "",
      });
    }

    persistCart();
    syncCartUI();
    showToast(`${product.name} added to your bag`);
    if (opts.openCart !== false && !isMobile()) {
      window.setTimeout(() => openCartDrawer(), 220);
    }
  }

  function updateQty(key, delta) {
    const item = cart.find((i) => cartKey(i) === key);
    if (!item) return;
    item.qty = Math.min(9, Math.max(1, item.qty + delta));
    persistCart();
    syncCartUI();
  }

  function removeFromCart(key) {
    const item = cart.find((i) => cartKey(i) === key);
    cart = cart.filter((i) => cartKey(i) !== key);
    persistCart();
    syncCartUI();
    if (item) showToast(`${BY_SLUG.get(item.slug)?.name || "Door"} removed`, "i-close");
  }

  function cartLineMarkup(item, mobile = false) {
    const product = BY_SLUG.get(item.slug);
    if (!product) return "";
    const key = encodeURIComponent(cartKey(item));
    const imageSrc = item.image || `assets/doors/${product.slug}.svg`;
    if (mobile) {
      return `
        <div class="m-bag-item">
          <div class="m-bag-item__media"><img src="${imageSrc}" alt="${esc(product.name)}"></div>
          <div>
            <p class="m-bag-item__name">${esc(product.name)}</p>
            <p class="m-bag-item__meta">${item.custom ? '<span class="custom-tag">Custom</span> ' : ""}${esc(item.finish)} · ${esc(item.size)}</p>
            <p class="m-bag-item__price">${money(item.price)}</p>
            <div class="m-bag-item__row">
              <div class="m-bag-item__qty">
                <button data-cart-move="${key}" data-delta="-1" aria-label="Decrease quantity"><svg class="icon"><use href="#i-minus"/></svg></button>
                <span>${item.qty}</span>
                <button data-cart-move="${key}" data-delta="1" aria-label="Increase quantity"><svg class="icon"><use href="#i-plus"/></svg></button>
              </div>
              <button class="m-bag-item__remove" data-cart-remove="${key}">Remove</button>
            </div>
          </div>
        </div>`;
    }
    return `
      <div class="line-item">
        <div class="line-item__media"><img src="${imageSrc}" alt="${esc(product.name)}"></div>
        <div class="line-item__body">
          <div class="line-item__top">
            <p class="line-item__name">${esc(product.name)}</p>
            <p class="line-item__price">${money(item.price * item.qty)}</p>
          </div>
          <p class="line-item__meta">${item.custom ? '<span class="custom-tag">Custom</span> ' : ""}${esc(item.finish)}<br>${esc(item.size)}</p>
          <div class="line-item__bottom">
            <div class="line-item__qty">
              <button data-cart-move="${key}" data-delta="-1" aria-label="Decrease quantity"><svg class="icon"><use href="#i-minus"/></svg></button>
              <span>${item.qty}</span>
              <button data-cart-move="${key}" data-delta="1" aria-label="Increase quantity"><svg class="icon"><use href="#i-plus"/></svg></button>
            </div>
            <button class="line-item__remove" data-cart-remove="${key}">Remove</button>
          </div>
        </div>
      </div>`;
  }

  const cartEmptyMarkup = `
    <div class="drawer-empty">
      <svg class="drawer-empty__icon"><use href="#i-bag"/></svg>
      <h3>Your bag is empty</h3>
      <button class="btn btn--ink" data-close-cart>Browse doors</button>
    </div>`;

  function syncCartUI() {
    const n = cartCount();
    const subtotal = cartSubtotal();
    const hasItems = cart.length > 0;

    $$("[data-cart-count]").forEach((el) => {
      el.textContent = String(n);
      el.hidden = n === 0;
    });

    $("[data-cart-drawer-count]").textContent = `(${n})`;
    $("[data-m-bag-count]").textContent = String(n);
    const bagLabel = $("[data-m-bag-label]");
    if (bagLabel) bagLabel.textContent = n === 1 ? "item" : "items";

    els.cartBody.innerHTML = hasItems ? cart.map((item) => cartLineMarkup(item)).join("") : cartEmptyMarkup;
    els.cartFoot.hidden = !hasItems;

    $$("[data-subtotal]").forEach((el) => (el.textContent = money(subtotal)));
    $("[data-m-subtotal]").textContent = money(subtotal);

    els.mBagList.innerHTML = hasItems ? cart.map((item) => cartLineMarkup(item, true)).join("") : "";
    els.mBagEmpty.hidden = hasItems;
    els.mBagSummary.hidden = !hasItems;
    els.mBagList.hidden = !hasItems;
  }

  function openCartDrawer() {
    closeEverything();
    closeDrawer(true);
    currentDrawer = els.cartDrawer;
    els.cartDrawer.hidden = false;
    requestAnimationFrame(() => {
      els.cartDrawer.classList.add("is-open");
      els.scrim.hidden = false;
      requestAnimationFrame(() => els.scrim.classList.add("is-open"));
    });
    document.body.classList.add("is-locked");
  }

  function closeCartDrawer() {
    closeDrawer();
  }

  function closeDrawer(immediate = false) {
    if (!currentDrawer) {
      els.scrim.classList.remove("is-open");
      els.scrim.hidden = true;
      return;
    }
    const drawer = currentDrawer;
    currentDrawer = null;
    drawer.classList.remove("is-open");
    if (immediate) {
      drawer.hidden = true;
      els.scrim.classList.remove("is-open");
      els.scrim.hidden = true;
      syncBodyLock();
      return;
    }
    els.scrim.classList.remove("is-open");
    window.setTimeout(() => {
      drawer.hidden = true;
      els.scrim.hidden = true;
      syncBodyLock();
    }, 460);
  }

  /* ----------------------------------------------------------------------
     Saved
     ---------------------------------------------------------------------- */

  function toggleSaved(slug, silent = false) {
    const product = BY_SLUG.get(slug);
    if (!product) return;
    if (saved.has(slug)) {
      saved.delete(slug);
      if (!silent) showToast(`${product.name} removed from saved`, "i-heart");
    } else {
      saved.add(slug);
      if (!silent) showToast(`${product.name} saved to your edit`);
    }
    persistSaved();
    syncSavedUI();
  }

  function syncSavedUI() {
    const n = saved.size;
    $$("[data-wish]").forEach((btn) => {
      const isSaved = saved.has(btn.dataset.wish);
      btn.classList.toggle("is-saved", isSaved);
      btn.setAttribute("aria-pressed", String(isSaved));
      btn.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${BY_SLUG.get(btn.dataset.wish)?.name || "door"}`);
    });

    $$("[data-saved-count]").forEach((el) => {
      el.textContent = String(n);
      el.hidden = n === 0;
    });
    $("[data-saved-drawer-count]").textContent = `(${n})`;
    $("[data-m-saved-count]").textContent = String(n);
    const savedLabel = $("[data-m-saved-label]");
    if (savedLabel) savedLabel.textContent = n === 1 ? "door" : "doors";

    const savedProducts = PRODUCTS.filter((p) => saved.has(p.slug));

    els.savedBody.innerHTML = savedProducts.length
      ? savedProducts
          .map(
            (p) => `
        <div class="line-item">
          <div class="line-item__media"><img src="assets/doors/${p.slug}.svg" alt="${esc(p.name)}"></div>
          <div class="line-item__body">
            <div class="line-item__top">
              <p class="line-item__name">${esc(p.name)}</p>
              <p class="line-item__price">${money(p.price)}</p>
            </div>
            <p class="line-item__meta">${esc(p.type)} · ${esc(p.finish)}</p>
            <div class="line-item__bottom">
              <button class="line-item__remove" data-saved-remove="${p.slug}">Remove</button>
              <button class="link-btn" data-saved-add="${p.slug}" style="font-size:8px">Add to bag</button>
            </div>
          </div>
        </div>`
          )
          .join("")
      : `<div class="drawer-empty">
          <svg class="drawer-empty__icon"><use href="#i-heart"/></svg>
          <h3>Nothing saved yet</h3>
          <button class="btn btn--ink" data-close-saved>Browse doors</button>
        </div>`;

    els.mSavedGrid.innerHTML = savedProducts.map((p) => mobileCardMarkup(p)).join("");
    els.mSavedGrid.hidden = savedProducts.length === 0;
    els.mSavedEmpty.hidden = savedProducts.length > 0;

    // quick view save state
    if (state.quick) {
      const saveBtn = $("[data-quick-save]");
      if (saveBtn) {
        const isSaved = saved.has(state.quick.slug);
        saveBtn.classList.toggle("is-saved", isSaved);
        saveBtn.setAttribute("aria-pressed", String(isSaved));
      }
    }
  }

  function openSavedDrawer() {
    if (isMobile()) {
      setView("saved");
      return;
    }
    closeEverything();
    closeDrawer(true);
    currentDrawer = els.savedDrawer;
    els.savedDrawer.hidden = false;
    requestAnimationFrame(() => {
      els.savedDrawer.classList.add("is-open");
      els.scrim.hidden = false;
      requestAnimationFrame(() => els.scrim.classList.add("is-open"));
    });
    document.body.classList.add("is-locked");
  }

  /* ----------------------------------------------------------------------
     Mobile catalogue
     ---------------------------------------------------------------------- */

  function mobileCardMarkup(product) {
    const isSaved = saved.has(product.slug);
    return `
      <article class="m-card">
        <div class="m-card__media" data-quickview="${product.slug}">
          <img src="assets/doors/${product.slug}.svg" alt="${esc(product.name)} door in ${esc(product.finish)}" loading="lazy">
          ${product.tag ? `<span class="m-card__tag">${esc(product.tag)}</span>` : ""}
          <button class="m-card__wish${isSaved ? " is-saved" : ""}" data-wish="${product.slug}" aria-label="Save ${esc(
      product.name
    )}" aria-pressed="${isSaved}"><svg class="icon"><use href="#i-heart"/></svg></button>
        </div>
        <div class="m-card__info">
          <button class="m-card__name" data-quickview="${product.slug}">${esc(product.name)}</button>
          <span class="m-card__price">${money(product.price)}</span>
        </div>
      </article>`;
  }

  function setView(view) {
    if (!["feed", "play", "saved", "bag", "you"].includes(view)) return;
    const previous = els.app.dataset.view;
    els.app.dataset.view = view;
    $$(".m-view").forEach((panel) => {
      const active = panel.dataset.viewPanel === view;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
      if (active) panel.scrollTop = 0;
    });
    $$(".m-tab").forEach((tab) => {
      const active = tab.dataset.mView === view;
      tab.classList.toggle("is-active", active);
      if (active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });

    if (view === "saved") syncSavedUI();
    if (view === "bag") syncCartUI();
    if (view === "feed") {
      // Home always (re)opens on the "Doors, made simple." intro
      els.feedScroller.scrollTo({ top: 0, behavior: previous === "feed" ? "smooth" : "auto" });
      syncFeedHead();
      activateFirstFeedItem();
    }
    if (view === "play") activateFirstPlayItem();
  }

  function openCart() {
    if (isMobile()) {
      closeEverything();
      setView("bag");
    } else {
      openCartDrawer();
    }
  }

  /* ----------------------------------------------------------------------
     Mobile home — two full-screen hero slides, then the product list
     ---------------------------------------------------------------------- */


  function feedProducts() {
    return filteredProducts({
      type: state.feedType,
      finish: state.feedFinish,
      sort: state.feedSort,
    });
  }

  function feedFiltersActive() {
    return state.feedType !== "all" || Boolean(state.feedFinish);
  }

  function feedRailMarkup(product) {
    return `
          <aside class="feed-rail">
            <button class="feed-rail-btn" data-contact aria-label="Contact the studio">
              <svg class="icon"><use href="#i-mail"/></svg>
              <small>Contact</small>
            </button>
            <button class="feed-rail-btn${saved.has(product.slug) ? " is-saved" : ""}" data-wish="${product.slug}" aria-pressed="${saved.has(product.slug)}" aria-label="Save ${esc(product.name)}">
              <svg class="icon"><use href="#i-heart"/></svg>
              <small>Save</small>
            </button>
            <button class="feed-rail-btn" data-open-filter="${product.slug}" aria-label="Customize or filter">
              <svg class="icon"><use href="#i-settings"/></svg>
              <small>Customize</small>
              <span class="rail-dot" data-filter-dot${feedFiltersActive() ? "" : " hidden"}></span>
            </button>
            <button class="feed-rail-btn" data-share="${product.slug}" aria-label="Share ${esc(product.name)}">
              <svg class="icon"><use href="#i-share"/></svg>
              <small>Share</small>
            </button>
          </aside>`;
  }

  function introHeroMarkup() {
    const product = PRODUCTS[0];
    return `
      <article class="feed-item feed-item--intro" data-feed-index="0">
        <img class="feed-media" src="assets/doors/${product.slug}.svg" alt="${esc(product.name)} door in ${esc(product.finish)}" loading="eager">
        <div class="feed-shade"></div>
        <div class="feed-content">
          <div class="feed-info">
            <h1 class="feed-name feed-name--hero">Doors,<br>made simple.</h1>
            <p class="feed-hero-copy">Solid timber, brass and glass. Made to measure.</p>
            <div class="feed-actions">
              <button class="feed-add" data-feed-jump>Shop all doors <b><svg class="icon"><use href="#i-chevron"/></svg></b></button>
            </div>
          </div>
        </div>
      </article>`;
  }

  function productHeroMarkup(product, index = 1) {
    return `
      <article class="feed-item" data-slug="${product.slug}" data-feed-index="${index}">
        <img class="feed-media" src="assets/doors/${product.slug}.svg" alt="${esc(product.name)} door in ${esc(product.finish)}" loading="${index < 2 ? "eager" : "lazy"}">
        <div class="feed-shade"></div>
        <div class="feed-content">
          <div class="feed-info">
            <h2 class="feed-name">${esc(product.name)}</h2>
            <div class="feed-rating">
              <span>${esc(product.type)}</span>
              <span><svg class="icon"><use href="#i-star"/></svg>${product.rating.toFixed(1)}</span>
            </div>
            <div class="feed-actions">
              <button class="feed-add" data-quickview="${product.slug}" aria-label="Continue with ${esc(product.name)}: choose finish, size and customize, then add to bag">Continue <b>${money(product.price)}</b></button>
            </div>
          </div>
          ${feedRailMarkup(product)}
        </div>
      </article>`;
  }

  // Home opens with one simple intro slide; the swipe-through product slides live in Play.
  function renderFeedHeroes() {
    els.feedHeroes.innerHTML = introHeroMarkup();
    requestAnimationFrame(activateFirstFeedItem);
  }

  function buildFeed() {
    const list = feedProducts();
    els.feedCount.textContent = list.length;
    els.feedGrid.innerHTML = list.map((p) => mobileCardMarkup(p)).join("");
    els.feedGrid.hidden = list.length === 0;
    els.feedEmpty.hidden = list.length > 0;
    const active = feedFiltersActive();
    $$("[data-filter-dot]").forEach((dot) => (dot.hidden = !active));
    $$("#mFeedChips .m-chip, #mPlayChips .m-chip").forEach((chip) =>
      chip.classList.toggle("is-active", chip.dataset.filter === state.feedType)
    );
    buildPlay();
  }

  /* Play: the full-screen, one-door-at-a-time feed */
  let playObserver = null;

  function buildPlay() {
    const list = feedProducts();
    els.playTotal.textContent = pad(list.length);
    els.playIndex.textContent = pad(list.length ? 1 : 0);
    els.playEmpty.hidden = list.length > 0;
    els.playScroller.innerHTML = list.map((p, i) => productHeroMarkup(p, i)).join("");
    els.playScroller.scrollTop = 0;

    if (playObserver) playObserver.disconnect();
    playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.6) return;
          $$(".feed-item", els.playScroller).forEach((item) => item.classList.remove("is-active", "feed-active"));
          entry.target.classList.add("is-active", "feed-active");
          els.playIndex.textContent = pad(Number(entry.target.dataset.feedIndex) + 1);
        });
      },
      { root: els.playScroller, threshold: [0.65] }
    );
    $$(".feed-item", els.playScroller).forEach((item) => playObserver.observe(item));
  }

  function activateFirstPlayItem() {
    const first = $(".feed-item", els.playScroller);
    if (first && !$(".feed-item.is-active", els.playScroller)) first.classList.add("is-active", "feed-active");
  }

  function activateFirstFeedItem() {
    const active = $(".feed-item.is-active", els.feedHeroes);
    const first = $(".feed-item", els.feedHeroes);
    if (!active && first) first.classList.add("is-active", "feed-active");
  }

  function scrollFeedToList(smooth = true) {
    const top = els.feedList.offsetTop;
    els.feedScroller.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
  }

  function syncFeedHead() {
    const solid = els.feedScroller.scrollTop >= els.feedList.offsetTop - 80;
    els.app.classList.toggle("is-feed-solid", solid);
  }

  function setFeedType(value) {
    state.feedType = value;
    buildFeed();
    if (els.app.dataset.view === "play") activateFirstPlayItem();
    else if (els.feedScroller.scrollTop > els.feedList.offsetTop) scrollFeedToList(false);
  }

  /* ----------------------------------------------------------------------
     Feed filter sheet
     ---------------------------------------------------------------------- */

  function countFeedMatches(type, finish) {
    return PRODUCTS.filter((p) => (type === "all" ? true : p.type === type))
      .filter((p) => (finish ? p.finishes.some((f) => f.pool === finish) : true)).length;
  }

  function renderFilterSheet() {
    const types = [
      { value: "all", label: "All" },
      { value: "Interior", label: "Interior" },
      { value: "Entry", label: "Entry" },
      { value: "Pivot", label: "Pivot" },
      { value: "Sliding", label: "Sliding" },
    ];

    els.filterTypes.innerHTML = types
      .map(
        (t) =>
          `<button class="filter-option${pendingFilter.type === t.value ? " is-active" : ""}" data-filter-type="${t.value}">${t.label}</button>`
      )
      .join("");

    els.filterFinishes.innerHTML = [
      `<button class="filter-option${pendingFilter.finish === null ? " is-active" : ""}" data-filter-finish="">All finishes</button>`,
      ...FINISH_POOLS.map((name) => {
        const [a, b] = POOL_SWATCHES[name] || ["#ccc", "#999"];
        return `<button class="filter-option${pendingFilter.finish === name ? " is-active" : ""}" data-filter-finish="${name}"><i style="--s1:${a};--s2:${b}"></i>${name === "Blackened" ? "Blackened oak" : name}</button>`;
      }),
    ].join("");

    $("[data-filter-type-label]").textContent = types.find((t) => t.value === pendingFilter.type)?.label || "All";
    $("[data-filter-finish-label]").textContent = pendingFilter.finish || "All finishes";
    $("#filterCount").textContent = String(countFeedMatches(pendingFilter.type, pendingFilter.finish));
  }

  function openFilterSheet(slug = "") {
    closeEverything();
    pendingFilter.type = state.feedType;
    pendingFilter.finish = state.feedFinish;
    renderFilterSheet();

    // Opened from a slide: the sheet leads with "Customize this door"
    const product = BY_SLUG.get(slug);
    const card = $("[data-filter-customize]");
    card.hidden = !product;
    if (product) {
      card.dataset.filterCustomize = product.slug;
      $("[data-filter-customize-name]", card).textContent = `Customize ${product.name}`;
      $("img", card).src = `assets/doors/${product.slug}.svg`;
    }
    $("#filterTitle").textContent = product ? "Customize" : "Filter";
    els.filterOverlay.hidden = false;
    document.body.classList.add("is-locked");
  }

  function closeFilterSheet() {
    els.filterOverlay.hidden = true;
    syncBodyLock();
  }

  function applyFeedFilters() {
    state.feedType = pendingFilter.type;
    state.feedFinish = pendingFilter.finish;
    buildFeed();
    closeFilterSheet();
    if (isMobile()) {
      if (els.app.dataset.view === "play") {
        activateFirstPlayItem();
      } else {
        setView("feed");
        scrollFeedToList(false);
      }
    }
  }

  function clearFeedFilters() {
    pendingFilter.type = "all";
    pendingFilter.finish = null;
    renderFilterSheet();
  }

  /* ----------------------------------------------------------------------
     Contact
     ---------------------------------------------------------------------- */

  function openContact() {
    closeEverything();
    els.contactOverlay.hidden = false;
    const form = els.contactForm;
    form.reset();
    $("[data-contact-success]", form).hidden = true;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = false;
    submit.textContent = "Send";
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => $("#contactName")?.focus({ preventScroll: true }));
  }

  function closeContact() {
    els.contactOverlay.hidden = true;
    syncBodyLock();
  }

  function submitContact(form) {
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const success = $("[data-contact-success]", form);
    success.hidden = false;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Message sent";
    showToast("Message received — we'll reply within one day", "i-check");
    window.setTimeout(() => {
      if (!els.contactOverlay.hidden) closeContact();
    }, 1900);
  }

  /* ----------------------------------------------------------------------
     Door configurator
     ---------------------------------------------------------------------- */

  function customFinish() {
    return CUSTOM_FINISHES.find((f) => f.name === customize.finish) || CUSTOM_FINISHES[0];
  }

  function customHandle() {
    return CUSTOM_HANDLES.find((h) => h.id === customize.handle) || CUSTOM_HANDLES[0];
  }

  function customDetailList() {
    return CUSTOM_DETAILS.filter((d) => customize.details.has(d.id));
  }

  function customPriceValue() {
    const product = BY_SLUG.get(customize.slug) || PRODUCTS[0];
    const finish = customFinish();
    const handle = customHandle();
    const detailTotal = customDetailList().reduce((sum, d) => sum + d.add, 0);
    let total = product.price + finish.add + handle.add + detailTotal;
    if (customize.size === "measure") total = Math.round((total * 115) / 10000) * 100;
    return total;
  }

  function buildCustomizerOptions() {
    els.customizerModels.innerHTML = PRODUCTS.map((p) => {
      const style = MODEL_STYLES[p.slug] || { label: "Door" };
      return `<button class="model-btn" data-custom-model="${p.slug}" aria-label="${esc(p.name)}, ${esc(style.label)}"><img src="assets/doors/${p.slug}.svg" alt="" loading="lazy"><b>${p.name}</b></button>`;
    }).join("");

    els.customizerFinishes.innerHTML = CUSTOM_FINISHES.map(
      (f) =>
        `<button class="finish-btn" data-custom-finish="${f.name}" aria-pressed="false" aria-label="${f.name}" title="${f.name}"><span style="--s1:${f.s1};--s2:${f.s2}"></span></button>`
    ).join("");

    els.customizerHandles.innerHTML = CUSTOM_HANDLES.map(
      (h) => `<button class="handle-btn" data-custom-handle="${h.id}" aria-pressed="false">${h.name}</button>`
    ).join("");

    els.customizerDetails.innerHTML = CUSTOM_DETAILS.map(
      (d) =>
        `<button class="detail-btn" data-custom-detail="${d.id}" aria-pressed="false"><span><span class="detail-check"><svg class="icon"><use href="#i-check"/></svg></span>${d.name}</span><em>+${money(d.add)}</em></button>`
    ).join("");
  }

  function customizerDoorSvg() {
    const product = BY_SLUG.get(customize.slug) || PRODUCTS[0];
    const style = MODEL_STYLES[product.slug] || MODEL_STYLES.arco;
    const finish = customFinish();
    const handle = customHandle();
    const details = new Set(customize.details);
    const arch = Boolean(style.arch);
    const doorPath = arch ? "M136 640 V292 A144 144 0 0 1 424 292 V640 Z" : "M136 84 H424 V640 H136 Z";
    const framePath = arch ? "M100 640 V288 A180 180 0 0 1 460 288 V640 Z" : "M100 52 H460 V640 H100 Z";
    const glass = style.glass || product.slug === "arco";
    const glassPanel = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cz-flute)"/>`;

    let panels = "";
    if (product.slug === "arco") {
      panels = `
        ${glassPanel(136, 292, 288, 242)}
        <rect x="136" y="522" width="288" height="16" fill="url(#cz-finish)"/>
        <rect x="136" y="522" width="288" height="3" fill="#ffffff" opacity=".25"/>
        <path d="M280 292 V640" stroke="${finish.s2}" stroke-width="4" opacity=".65"/>
        <path d="M276 292 V640" stroke="#fff" stroke-width="1" opacity=".18"/>`;
    } else if (product.slug === "linea") {
      panels = `
        <path d="M232 84 V640 M340 84 V640" stroke="${finish.s2}" stroke-width="3" opacity=".45"/>
        <path d="M235 84 V640 M343 84 V640" stroke="#fff" stroke-width="1" opacity=".18"/>`;
    } else if (product.slug === "vela") {
      panels = `
        ${glassPanel(136, 84, 288, 556)}
        <rect x="136" y="84" width="288" height="556" fill="none" stroke="${finish.s2}" stroke-width="16"/>
        <path d="M280 84 V640" stroke="${finish.s2}" stroke-width="12"/>
        <path d="M280 84 V640" stroke="#ffffff" stroke-width="2" opacity=".2"/>`;
    } else if (product.slug === "nera") {
      panels = `
        ${Array.from({ length: 23 }, (_, i) => `<rect x="136" y="${112 + i * 23}" width="244" height="17" fill="${finish.s2}" opacity=".55"/><rect x="136" y="${112 + i * 23}" width="244" height="2" fill="#d9c5a2" opacity=".28"/>`).join("")}
        <rect x="380" y="84" width="44" height="556" fill="url(#cz-flute)"/>
        <rect x="376" y="84" width="5" height="556" fill="${finish.s2}"/>`;
    } else if (product.slug === "lume") {
      panels = `
        ${glassPanel(136, 84, 288, 556)}
        <rect x="136" y="84" width="288" height="556" fill="none" stroke="#252b31" stroke-width="10"/>
        <rect x="276" y="84" width="10" height="556" fill="#252b31"/>
        <rect x="128" y="78" width="304" height="10" fill="#252b31"/>`;
    } else if (product.slug === "terra") {
      panels = `
        <circle cx="280" cy="320" r="62" fill="url(#cz-flute)" stroke="${finish.s2}" stroke-width="10"/>`;
    } else if (product.slug === "onda") {
      panels = `${Array.from({ length: 9 }, (_, i) => {
        const y = 190 + i * 46;
        return `<path d="M146 ${y} Q 213 ${y - 11} 280 ${y} T 414 ${y}" stroke="${finish.s2}" stroke-width="5" opacity=".38" fill="none"/><path d="M146 ${y + 5} Q 213 ${y - 6} 280 ${y + 5} T 414 ${y + 5}" stroke="#fff" stroke-width="1.5" opacity=".18" fill="none"/>`;
      }).join("")}`;
    } else if (product.slug === "mesa") {
      panels = `
        <rect x="188" y="192" width="184" height="176" fill="${finish.s1}" stroke="${finish.s2}" stroke-width="7"/>
        <rect x="196" y="200" width="168" height="160" fill="none" stroke="#ffffff" stroke-width="2" opacity=".3"/>
        <rect x="188" y="456" width="184" height="104" fill="${finish.s1}" stroke="${finish.s2}" stroke-width="7"/>`;
    }

    let hardware = "";
    const bar = (x, y, len = 150) => `
      <rect x="${x}" y="${y}" width="13" height="${len}" rx="6.5" fill="url(#cz-brass)"/>
      <rect x="${x + 3}" y="${y + 7}" width="3" height="${len - 14}" rx="1.5" fill="#f5dfb5" opacity=".65"/>
      <circle cx="${x + 6.5}" cy="${y + 12}" r="6" fill="#7b5a2e" opacity=".5"/>
      <circle cx="${x + 6.5}" cy="${y + len - 12}" r="6" fill="#7b5a2e" opacity=".5"/>`;
    const lever = (x, y) => `
      <circle cx="${x}" cy="${y}" r="16" fill="url(#cz-brass)"/>
      <circle cx="${x}" cy="${y}" r="8" fill="${finish.s2}" opacity=".45"/>
      <rect x="${x - 82}" y="${y - 6}" width="84" height="12" rx="6" fill="url(#cz-brass)"/>
      <rect x="${x - 78}" y="${y - 4}" width="55" height="3" rx="1.5" fill="#f5dfb5" opacity=".55"/>`;
    const knob = (x, y) => `
      <circle cx="${x}" cy="${y}" r="21" fill="url(#cz-brass)"/>
      <circle cx="${x - 5}" cy="${y - 6}" r="8" fill="#f5dfb5" opacity=".5"/>`;
    const edge = (x, y) => `
      <rect x="${x - 8}" y="${y}" width="12" height="140" rx="3" fill="#1d2024" opacity=".78"/>
      <rect x="${x - 16}" y="${y + 44}" width="18" height="52" rx="4" fill="#252b31"/>
      <rect x="${x - 13}" y="${y + 48}" width="5" height="44" rx="2" fill="#9a8a70" opacity=".35"/>`;

    if (product.slug === "arco") {
      if (handle.id === "bar") hardware = `${bar(240, 382, 146)}${bar(307, 382, 146)}`;
      else if (handle.id === "lever") hardware = `${lever(244, 450)}${lever(316, 450)}`;
      else if (handle.id === "knob") hardware = `${knob(244, 452)}${knob(316, 452)}`;
      else hardware = `${edge(250, 356)}${edge(318, 356)}`;
    } else if (handle.id === "bar") {
      hardware = bar(382, 378, 154);
    } else if (handle.id === "lever") {
      hardware = lever(382, 450);
    } else if (handle.id === "knob") {
      hardware = knob(382, 452);
    } else {
      hardware = edge(392, 356);
    }

    if (details.has("kick")) {
      hardware += `<rect x="136" y="608" width="288" height="24" fill="url(#cz-brass)"/><rect x="136" y="608" width="288" height="3" fill="#f5dfb5" opacity=".55"/>`;
    }
    if (details.has("smart")) {
      hardware += `<rect x="326" y="334" width="28" height="74" rx="5" fill="#1c2329"/><circle cx="340" cy="348" r="4" fill="${finish.s1}" opacity=".7"/><path d="M333 362h16M333 370h16M333 378h16" stroke="#b9c5cc" stroke-width="2" opacity=".55"/>`;
    }
    if (details.has("soft")) {
      hardware += `<rect x="104" y="318" width="10" height="52" rx="4" fill="url(#cz-brass)" opacity=".85"/><rect x="104" y="474" width="10" height="52" rx="4" fill="url(#cz-brass)" opacity=".85"/>`;
    }

    return `<svg viewBox="0 0 560 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(
      product.name
    )} door configured in ${esc(customize.finish)} with a ${esc(handle.name.toLowerCase())} handle">
      <defs>
        <linearGradient id="cz-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f3f7fd"/>
          <stop offset="58%" stop-color="#e5edf8"/>
          <stop offset="100%" stop-color="#d5e1f0"/>
        </linearGradient>
        <linearGradient id="cz-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b8c9e0"/>
          <stop offset="100%" stop-color="#8aa2c4"/>
        </linearGradient>
        <linearGradient id="cz-finish" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${finish.s1}"/>
          <stop offset="100%" stop-color="${finish.s2}"/>
        </linearGradient>
        <linearGradient id="cz-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity=".32"/>
          <stop offset="42%" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity=".1"/>
        </linearGradient>
        <linearGradient id="cz-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#896532"/>
          <stop offset="38%" stop-color="#d9b678"/>
          <stop offset="66%" stop-color="#f0d8a3"/>
          <stop offset="100%" stop-color="#a37c43"/>
        </linearGradient>
        <pattern id="cz-flute" width="9" height="10" patternUnits="userSpaceOnUse">
          <rect width="9" height="10" fill="#c8d9df"/>
          <rect width="3" height="10" fill="#ffffff" opacity=".3"/>
          <rect x="7" width="1" height="10" fill="#5c7480" opacity=".18"/>
        </pattern>
        <filter id="cz-shadow" x="-40%" y="-30%" width="180%" height="180%">
          <feDropShadow dx="14" dy="20" stdDeviation="16" flood-color="#1a2740" flood-opacity=".28"/>
        </filter>
        <clipPath id="cz-door-clip"><path d="${doorPath}"/></clipPath>
      </defs>
      <rect width="560" height="720" fill="url(#cz-wall)"/>
      <path d="M0 0 H420 L180 480 H0 Z" fill="#ffffff" opacity=".2"/>
      <rect y="616" width="560" height="12" fill="#f8fafd"/>
      <rect y="628" width="560" height="92" fill="url(#cz-floor)"/>
      <rect y="628" width="560" height="5" fill="#0a2044" opacity=".22"/>
      <ellipse cx="280" cy="646" rx="185" ry="24" fill="#0a1b33" opacity=".25" filter="url(#cz-shadow)"/>
      <g filter="url(#cz-shadow)">
        <path d="${framePath}" fill="#eef3fa" stroke="${finish.s2}" stroke-opacity=".35" stroke-width="2"/>
        <path d="${doorPath}" fill="url(#cz-finish)"/>
        <g clip-path="url(#cz-door-clip)">
          <path d="${doorPath}" fill="url(#cz-sheen)" opacity=".7"/>
          ${Array.from({ length: 14 }, (_, i) => `<path d="M${146 + i * 21} 84 C ${154 + i * 20} 260, ${138 + i * 22} 470, ${150 + i * 21} 640" stroke="${finish.s2}" stroke-opacity=".07" stroke-width="2" fill="none"/>`).join("")}
          ${panels}
          ${hardware}
        </g>
        ${details.has("soft") ? `<rect x="108" y="306" width="11" height="54" rx="4" fill="url(#cz-brass)" opacity=".9"/><rect x="108" y="466" width="11" height="54" rx="4" fill="url(#cz-brass)" opacity=".9"/>` : ""}
        <path d="${doorPath}" fill="none" stroke="${finish.s2}" stroke-width="3" opacity=".45"/>
      </g>
      <circle cx="486" cy="602" r="18" fill="#dfe8f5" opacity=".9"/>
      <path d="M486 602 C 476 570, 500 552, 486 520" stroke="#6f7a5d" stroke-width="3" fill="none"/>
      <path d="M486 602 C 466 580, 450 590, 442 570" stroke="#6f7a5d" stroke-width="2" fill="none"/>
      <ellipse cx="486" cy="640" rx="26" ry="6" fill="#0a1b33" opacity=".18"/>
    </svg>`;
  }

  function syncCustomizer() {
    const product = BY_SLUG.get(customize.slug) || PRODUCTS[0];
    const finish = customFinish();
    const handle = customHandle();
    const price = customPriceValue();
    const detailNames = customDetailList().map((d) => d.name.replace(" hinges", ""));

    $$("[data-custom-model]", els.customizerModels).forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.customModel === customize.slug);
    });
    $$("[data-custom-finish]", els.customizerFinishes).forEach((btn) => {
      const active = btn.dataset.customFinish === finish.name;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    $$("[data-custom-handle]", els.customizerHandles).forEach((btn) => {
      const active = btn.dataset.customHandle === handle.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    $$("[data-custom-detail]", els.customizerDetails).forEach((btn) => {
      const active = customize.details.has(btn.dataset.customDetail);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    $$("[data-custom-size]", els.customizerSizes).forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.customSize === customize.size);
    });

    $("#customizerStyleLabel").textContent = product.name;
    $("#customizerFinishLabel").textContent = finish.name;
    $("#customizerHandleLabel").textContent = handle.name;
    $("#customizerDetailLabel").textContent = detailNames.length ? detailNames.join(" · ") : "None";
    $("#customizerSizeLabel").textContent =
      customize.size === "measure" ? "Made to measure · +15%" : `${product.standardSize.replace(" — ", " · ")}`;
    $("#customizerPrice").textContent = money(price);
    $("#customizerAddPrice").textContent = money(price);
    els.customizerStage.innerHTML = customizerDoorSvg();
  }

  function openCustomize(slug = "arco") {
    const product = BY_SLUG.get(slug) || PRODUCTS[0];
    closeEverything();
    customize.slug = product.slug;
    const match = CUSTOM_FINISHES.find((f) => f.name === product.finish);
    customize.finish = match
      ? match.name
      : ["vela", "lume", "nera"].includes(product.slug)
      ? "Blackened Oak"
      : "Natural Oak";
    customize.handle = product.slug === "mesa" ? "lever" : product.slug === "lume" ? "edge" : "bar";
    customize.details = new Set();
    customize.size = "standard";
    buildCustomizerOptions();
    syncCustomizer();
    els.customizeOverlay.hidden = false;
    document.body.classList.add("is-locked");
    $(".customizer__panel")?.scrollTo({ top: 0 });
  }

  function closeCustomize() {
    els.customizeOverlay.hidden = true;
    syncBodyLock();
  }

  function addCustomizedDoor() {
    const product = BY_SLUG.get(customize.slug) || PRODUCTS[0];
    const finish = customFinish();
    const handle = customHandle();
    const price = customPriceValue();
    const details = customDetailList();
    const finishLabel = `${finish.name} · ${handle.name}${details.length ? " · " + details.map((d) => d.name).join(", ") : ""}`;
    const sizeLabel =
      customize.size === "measure" ? "Made to measure — 900 × 2100 mm" : product.standardSize;
    const variant = [customize.slug, finish.name, customize.handle, [...customize.details].sort().join("+"), customize.size].join("|");
    const openCart = !isMobile();
    const previewImage = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(customizerDoorSvg());
    closeCustomize();
    addToBag(product.slug, {
      finish: finishLabel,
      size: sizeLabel,
      price,
      variant,
      custom: true,
      image: previewImage,
      qty: 1,
      openCart,
    });
  }

  /* ----------------------------------------------------------------------
     Drawers / overlays plumbing
     ---------------------------------------------------------------------- */

  function syncBodyLock() {
    const anyOpen =
      !els.searchOverlay.hidden ||
      !els.quickOverlay.hidden ||
      !els.consultOverlay.hidden ||
      !els.contactOverlay.hidden ||
      !els.filterOverlay.hidden ||
      !els.customizeOverlay.hidden ||
      !els.cartDrawer.hidden ||
      !els.savedDrawer.hidden ||
      !els.samplesPop.hidden;
    document.body.classList.toggle("is-locked", anyOpen);
  }

  function closeEverything() {
    els.searchOverlay.hidden = true;
    els.quickOverlay.hidden = true;
    els.consultOverlay.hidden = true;
    els.contactOverlay.hidden = true;
    els.filterOverlay.hidden = true;
    els.customizeOverlay.hidden = true;
    state.quick = null;
    els.samplesPop.hidden = true;
    closeDrawer(true);
    syncBodyLock();
  }

  function openConsult() {
    closeEverything();
    els.consultOverlay.hidden = false;
    document.body.classList.add("is-locked");
    const form = els.consultForm;
    form.reset();
    $("[data-consult-success]", form).hidden = true;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = false;
    submit.textContent = "Request visit";
    requestAnimationFrame(() => $("#consultName")?.focus({ preventScroll: true }));
  }

  function closeConsult() {
    els.consultOverlay.hidden = true;
    syncBodyLock();
  }

  function openSamples() {
    els.samplesPop.hidden = false;
    syncBodyLock();
  }

  function closeSamples() {
    els.samplesPop.hidden = true;
    syncBodyLock();
  }

  /* ----------------------------------------------------------------------
     Toasts
     ---------------------------------------------------------------------- */

  function showToast(message, icon = "i-check") {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<svg class="icon"><use href="#${icon}"/></svg><span>${esc(message)}</span>`;
    els.toastWrap.appendChild(toast);

    while (els.toastWrap.children.length > 3) els.toastWrap.removeChild(els.toastWrap.firstElementChild);

    window.setTimeout(() => {
      toast.classList.add("is-out");
      window.setTimeout(() => toast.remove(), 320);
    }, 2800);
  }

  /* ----------------------------------------------------------------------
     Like / share
     ---------------------------------------------------------------------- */

  function toggleLike(slug) {
    const product = BY_SLUG.get(slug);
    if (!product) return;
    if (liked.has(slug)) liked.delete(slug);
    else liked.add(slug);
    persistLiked();

    $$(`[data-like="${slug}"]`).forEach((btn) => {
      const isLiked = liked.has(slug);
      btn.classList.toggle("is-liked", isLiked);
      btn.setAttribute("aria-pressed", String(isLiked));
      const count = btn.querySelector("[data-like-count]");
      if (count) count.textContent = formatK(Math.max(240, product.reviews * 9) + (isLiked ? 1 : 0));
    });
  }

  async function shareProduct(slug) {
    const product = BY_SLUG.get(slug);
    if (!product) return;
    const base = window.location.href.split("#")[0];
    const url = `${base}#${slug}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `PORTE — ${product.name}`, text: `${product.name}, ${product.material}`, url });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied to clipboard", "i-share");
    } catch {
      showToast(`PORTE — ${product.name}`, "i-share");
    }
  }

  /* ----------------------------------------------------------------------
     Newsletter / consultation / samples
     ---------------------------------------------------------------------- */

  function submitNewsletter(form) {
    const input = $("#newsletterEmail", form);
    const success = $("[data-newsletter-success]", form);
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    if (!valid) {
      input.focus();
      input.closest(".newsletter__field")?.classList.add("is-invalid");
      showToast("Please enter a valid email address", "i-close");
      return;
    }
    success.hidden = false;
    input.value = "";
    input.disabled = true;
    form.querySelector("button[type=submit]").disabled = true;
    showToast("Welcome to the letter", "i-check");
  }

  function submitConsult(form) {
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const success = $("[data-consult-success]", form);
    success.hidden = false;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Request received";
    showToast("Appointment requested — we'll be in touch", "i-check");
    window.setTimeout(() => {
      if (!els.consultOverlay.hidden) closeConsult();
    }, 1800);
  }

  function submitSamples() {
    if (state.samples.size === 0) {
      showToast("Choose at least one finish", "i-close");
      return;
    }
    showToast(`Sample box requested — ${state.samples.size} finish${state.samples.size > 1 ? "es" : ""}`, "i-check");
    closeSamples();
  }

  /* ----------------------------------------------------------------------
     Bindings
     ---------------------------------------------------------------------- */

  function bindEvents() {
    /* header */
    window.addEventListener(
      "scroll",
      () => {
        els.header.classList.toggle("is-scrolled", window.scrollY > 8);
      },
      { passive: true }
    );

    /* catalogue filters */
    $(".filters").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-filter]");
      if (chip) setDesktopFilter(chip.dataset.filter);
    });

    els.catalogSearch.addEventListener("input", () => {
      state.query = els.catalogSearch.value;
      els.catalogSearch.parentElement.querySelector("[data-clear-catalog]").hidden = !els.catalogSearch.value;
      renderCatalog();
    });

    $("[data-clear-catalog]").addEventListener("click", () => {
      els.catalogSearch.value = "";
      state.query = "";
      els.catalogSearch.parentElement.querySelector("[data-clear-catalog]").hidden = true;
      renderCatalog();
      els.catalogSearch.focus();
    });

    els.sortToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !els.sort.classList.contains("is-open");
      els.sort.classList.toggle("is-open", open);
      els.sortToggle.setAttribute("aria-expanded", String(open));
    });

    $(".sort__menu").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sort]");
      if (btn) sortList(btn.dataset.sort);
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-sort-wrap]")) {
        els.sort.classList.remove("is-open");
        els.sortToggle.setAttribute("aria-expanded", "false");
      }
    });

    els.activeFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.hasAttribute("data-clear-finish")) {
        state.finish = null;
        $$(".material").forEach((m) => m.classList.remove("is-active"));
        renderCatalog();
      }
      if (btn.hasAttribute("data-clear-query")) {
        state.query = "";
        els.catalogSearch.value = "";
        els.catalogSearch.parentElement.querySelector("[data-clear-catalog]").hidden = true;
        renderCatalog();
      }
      if (btn.hasAttribute("data-reset-filters")) resetFilters();
    });

    $("[data-reset-filters]")?.addEventListener("click", resetFilters);

    $$(".material").forEach((btn) => {
      btn.addEventListener("click", () => setFinishFilter(btn.dataset.filterFinish));
    });

    /* global delegated clicks */
    document.addEventListener("click", (e) => {
      const closeCartBtn = e.target.closest("[data-close-cart]");
      if (closeCartBtn) {
        e.preventDefault();
        closeCartDrawer();
        return;
      }

      const closeSavedBtn = e.target.closest("[data-close-saved]");
      if (closeSavedBtn) {
        e.preventDefault();
        closeDrawer();
        return;
      }

      const closeFilterBtn = e.target.closest("[data-close-filter]");
      if (closeFilterBtn) {
        e.preventDefault();
        closeFilterSheet();
        return;
      }

      const closeContactBtn = e.target.closest("[data-close-contact]");
      if (closeContactBtn) {
        e.preventDefault();
        closeContact();
        return;
      }

      const closeCustomizeBtn = e.target.closest("[data-close-customize]");
      if (closeCustomizeBtn) {
        e.preventDefault();
        closeCustomize();
        return;
      }

      const searchBtn = e.target.closest("[data-open-search]");
      if (searchBtn) {
        e.preventDefault();
        openSearch();
        return;
      }

      const filterBtn = e.target.closest("[data-open-filter]");
      if (filterBtn) {
        e.preventDefault();
        openFilterSheet(filterBtn.dataset.openFilter);
        return;
      }

      const filterCustomize = e.target.closest("[data-filter-customize]");
      if (filterCustomize) {
        e.preventDefault();
        closeFilterSheet();
        openCustomize(filterCustomize.dataset.filterCustomize);
        return;
      }

      const contactBtn = e.target.closest("[data-contact]");
      if (contactBtn) {
        e.preventDefault();
        openContact();
        return;
      }

      const customizeBtn = e.target.closest("[data-customize]");
      if (customizeBtn) {
        e.preventDefault();
        openCustomize(customizeBtn.dataset.customize || "arco");
        return;
      }

      const toastBtn = e.target.closest("[data-toast]");
      if (toastBtn) {
        e.preventDefault();
        showToast(toastBtn.dataset.toast, "i-arrow-up-right");
        return;
      }

      const wish = e.target.closest("[data-wish]");
      if (wish) {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(wish.dataset.wish);
        return;
      }

      const add = e.target.closest("[data-add]");
      if (add) {
        e.preventDefault();
        const p = BY_SLUG.get(add.dataset.add);
        if (p) addToBag(p.slug, { finish: p.finish, size: p.standardSize, qty: 1 });
        return;
      }

      const qv = e.target.closest("[data-quickview]");
      if (qv) {
        e.preventDefault();
        openQuick(qv.dataset.quickview);
        return;
      }

      const like = e.target.closest("[data-like]");
      if (like) {
        toggleLike(like.dataset.like);
        return;
      }

      const share = e.target.closest("[data-share]");
      if (share) {
        shareProduct(share.dataset.share);
        return;
      }

      if (e.target.closest("[data-feed-jump]")) {
        scrollFeedToList();
        return;
      }

      const savedRemove = e.target.closest("[data-saved-remove]");
      if (savedRemove) {
        toggleSaved(savedRemove.dataset.savedRemove);
        return;
      }

      const savedAdd = e.target.closest("[data-saved-add]");
      if (savedAdd) {
        const p = BY_SLUG.get(savedAdd.dataset.savedAdd);
        if (p) addToBag(p.slug, { finish: p.finish, size: p.standardSize, qty: 1, openCart: false });
        return;
      }

      const cartMove = e.target.closest("[data-cart-move]");
      if (cartMove) {
        updateQty(decodeURIComponent(cartMove.dataset.cartMove), Number(cartMove.dataset.delta));
        return;
      }

      const cartRemove = e.target.closest("[data-cart-remove]");
      if (cartRemove) {
        removeFromCart(decodeURIComponent(cartRemove.dataset.cartRemove));
        return;
      }
    });

    /* keyboard activation for card media */
    document.addEventListener("keydown", (e) => {
      const target = e.target.closest('[data-quickview][role="button"]');
      if (target && e.target === target && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openQuick(target.dataset.quickview);
      }
    });

    /* search */
    $("[data-close-search]").addEventListener("click", closeSearch);
    els.globalSearch.addEventListener("input", () => renderSearch(els.globalSearch.value));
    $$(".search-panel__popular [data-search-term]").forEach((btn) => {
      btn.addEventListener("click", () => {
        els.globalSearch.value = btn.dataset.searchTerm;
        renderSearch(btn.dataset.searchTerm);
        els.globalSearch.focus();
      });
    });

    /* feed filter sheet */
    els.filterTypes.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-type]");
      if (!btn) return;
      pendingFilter.type = btn.dataset.filterType;
      renderFilterSheet();
    });
    els.filterFinishes.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-finish]");
      if (!btn) return;
      pendingFilter.finish = btn.dataset.filterFinish || null;
      renderFilterSheet();
    });
    $("[data-clear-feed-filters]").addEventListener("click", clearFeedFilters);
    $("[data-apply-feed-filters]").addEventListener("click", applyFeedFilters);

    /* contact */
    els.contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitContact(els.contactForm);
    });

    /* configurator */
    els.customizerModels.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-custom-model]");
      if (!btn) return;
      customize.slug = btn.dataset.customModel;
      syncCustomizer();
    });
    els.customizerFinishes.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-custom-finish]");
      if (!btn) return;
      customize.finish = btn.dataset.customFinish;
      syncCustomizer();
    });
    els.customizerHandles.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-custom-handle]");
      if (!btn) return;
      customize.handle = btn.dataset.customHandle;
      syncCustomizer();
    });
    els.customizerDetails.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-custom-detail]");
      if (!btn) return;
      const id = btn.dataset.customDetail;
      if (customize.details.has(id)) customize.details.delete(id);
      else customize.details.add(id);
      syncCustomizer();
    });
    els.customizerSizes.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-custom-size]");
      if (!btn) return;
      customize.size = btn.dataset.customSize;
      syncCustomizer();
    });
    $("[data-custom-add]").addEventListener("click", addCustomizedDoor);
    $("[data-custom-order]")?.addEventListener("click", () => {
      const colorIds = { "Natural Oak": "oak", "Smoked Walnut": "walnut", "Blackened Oak": "black", "Bone Lacquer": "bone", "Terra Clay": "clay", "Pale Ash": "ash" };
      const params = new URLSearchParams({ product: customize.slug, mode: "predefined", color: colorIds[customize.finish] || "oak" });
      window.location.href = "order.html?" + params.toString();
    });
    $("[data-quick-customize]").addEventListener("click", () => {
      const slug = state.quick?.slug || "arco";
      closeQuick();
      openCustomize(slug);
    });

    /* quick view */
    $("[data-close-quick]").addEventListener("click", closeQuick);
    $("#quickSwatches").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-swatch-index]");
      if (!btn || !state.quick) return;
      state.quick.finishIndex = Number(btn.dataset.swatchIndex);
      renderQuick();
    });
    $("#quickSizes").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-size]");
      if (!btn || !state.quick) return;
      state.quick.size = btn.dataset.size;
      renderQuick();
    });
    $$("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.quick) return;
        state.quick.qty = Math.min(9, Math.max(1, state.quick.qty + Number(btn.dataset.qty)));
        renderQuick();
      });
    });
    $("[data-quick-add]").addEventListener("click", () => {
      if (!state.quick) return;
      const { product, finishIndex, size, qty } = state.quick;
      const finish = product.finishes[finishIndex]?.name || product.finish;
      const mobile = isMobile();
      closeQuick();
      addToBag(product.slug, { finish, size, qty, openCart: !mobile });
    });
    $("[data-quick-save]").addEventListener("click", () => {
      if (state.quick) toggleSaved(state.quick.slug, true);
    });

    /* cart / saved drawers */
    $$("[data-open-cart]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openCart();
      })
    );
    $$("[data-open-saved]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openSavedDrawer();
      })
    );
    els.scrim.addEventListener("click", () => closeDrawer());

    $$("[data-checkout]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (!cart.length) {
          showToast("Your bag is empty", "i-bag");
          return;
        }
        window.location.href = "order.html?from=bag";
      })
    );

    /* consultation */
    $$("[data-consult]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openConsult();
      })
    );
    $("[data-close-consult]").addEventListener("click", closeConsult);
    els.consultForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitConsult(els.consultForm);
    });

    /* samples */
    $$("[data-samples]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openSamples();
      })
    );
    $$("[data-close-samples]").forEach((btn) => btn.addEventListener("click", closeSamples));
    $$(".sample-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const name = chip.dataset.sample;
        if (state.samples.has(name)) {
          state.samples.delete(name);
          chip.classList.remove("is-active");
        } else {
          if (state.samples.size >= 5) {
            showToast("Up to five samples per request", "i-close");
            return;
          }
          state.samples.add(name);
          chip.classList.add("is-active");
        }
      });
    });
    $("[data-samples-submit]").addEventListener("click", submitSamples);

    /* newsletter */
    $$("[data-newsletter]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        submitNewsletter(form);
      });
    });

    /* mobile navigation */
    $$(".m-tab").forEach((tab) => {
      tab.addEventListener("click", () => setView(tab.dataset.mView));
    });
    els.app.addEventListener("click", (e) => {
      const viewLink = e.target.closest("[data-m-view]");
      if (viewLink && !e.target.closest(".m-tab")) {
        e.preventDefault();
        setView(viewLink.dataset.mView);
      }
    });

    $$("#mFeedChips, #mPlayChips").forEach((row) =>
      row.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-filter]");
        if (chip) setFeedType(chip.dataset.filter);
      })
    );

    $$("[data-feed-reset]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.feedType = "all";
        state.feedFinish = null;
        pendingFilter.type = "all";
        pendingFilter.finish = null;
        buildFeed();
        activateFirstPlayItem();
      })
    );

    els.feedSort.addEventListener("change", () => {
      state.feedSort = els.feedSort.value;
      buildFeed();
    });

    els.feedScroller.addEventListener("scroll", syncFeedHead, { passive: true });

    /* overlay backdrops */
    els.searchOverlay.addEventListener("click", (e) => {
      if (e.target === els.searchOverlay) closeSearch();
    });
    els.quickOverlay.addEventListener("click", (e) => {
      if (e.target === els.quickOverlay) closeQuick();
    });
    els.consultOverlay.addEventListener("click", (e) => {
      if (e.target === els.consultOverlay) closeConsult();
    });
    els.filterOverlay.addEventListener("click", (e) => {
      if (e.target === els.filterOverlay) closeFilterSheet();
    });
    els.contactOverlay.addEventListener("click", (e) => {
      if (e.target === els.contactOverlay) closeContact();
    });
    els.customizeOverlay.addEventListener("click", (e) => {
      if (e.target === els.customizeOverlay) closeCustomize();
    });

    /* escape */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!els.samplesPop.hidden) return closeSamples();
      if (!els.customizeOverlay.hidden) return closeCustomize();
      if (!els.filterOverlay.hidden) return closeFilterSheet();
      if (!els.contactOverlay.hidden) return closeContact();
      if (!els.quickOverlay.hidden) return closeQuick();
      if (!els.searchOverlay.hidden) return closeSearch();
      if (!els.consultOverlay.hidden) return closeConsult();
      if (!els.cartDrawer.hidden || !els.savedDrawer.hidden) return closeDrawer();
    });

    /* responsive change */
    window.matchMedia("(max-width: 860px)").addEventListener("change", () => {
      closeEverything();
      placeQuickBuy();
      if (isMobile()) setView("feed");
    });
  }

  /* ----------------------------------------------------------------------
     Reveal + nav
     ---------------------------------------------------------------------- */

  function initReveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const selectors = [".catalog__intro", ".bespoke__content > *", ".newsletter__form"];

    const targets = selectors.flatMap((sel) => $$(sel));
    targets.forEach((el) => el.classList.add("reveal"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    targets.forEach((el) => io.observe(el));
  }

  function initNavSpy() {
    const sections = [
      { id: "collection", link: 0 },
      { id: "materials", link: 1 },
    ];
    const links = $$(".nav__link");
    if (!links.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const found = sections.find((s) => s.id === entry.target.id);
          if (!found) return;
          links.forEach((l, i) => l.classList.toggle("nav__link--active", i === found.link));
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     Init
     ---------------------------------------------------------------------- */

  function resetHomeScroll() {
    if (els.app.dataset.view !== "feed") return;
    els.feedScroller.scrollTop = 0;
    syncFeedHead();
  }

  function init() {
    // Don't let the browser reopen Home scrolled down to the list
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.addEventListener("pageshow", resetHomeScroll);
    window.addEventListener("load", resetHomeScroll);

    renderCatalog();
    syncSavedUI();
    syncCartUI();
    renderFeedHeroes();
    buildFeed();
    bindEvents();
    placeQuickBuy();
    initReveal();
    initNavSpy();
    setView("feed");

    if (window.location.hash) {
      const slug = window.location.hash.slice(1);
      if (BY_SLUG.has(slug)) {
        window.setTimeout(() => openQuick(slug), 500);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
