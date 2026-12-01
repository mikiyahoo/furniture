/* ==========================================================================
   Customer ordering flow — configurator → measurement → options →
   details & location → review → payment → submitted.
   Draft is kept in localStorage so going back/forward never loses values.
   ========================================================================== */

(() => {
  "use strict";
  const FH = window.FH;
  const { $, $$, esc, money, icon, toast, doorSvg, modal, otp, bindUploads } = window.UI;

  const STEPS = [
    { id: "design", label: "Design" },
    { id: "measure", label: "Measure" },
    { id: "options", label: "Options" },
    { id: "details", label: "Details" },
    { id: "review", label: "Review" },
    { id: "pay", label: "Payment" },
  ];

  const DRAFT_KEY = "fh.draft.v1";
  const ME = { name: "Hana Tesfaye", phone: "+251 911 234 567", email: "hana.t@example.com", city: "Addis Ababa", subcity: "Bole", landmark: "Near Edna Mall, Atlas area", pin: [8.9967, 38.7857] };

  const params = new URLSearchParams(location.search);
  const blank = () => ({
    step: 0,
    spec: { product: "linea", mode: "predefined", template: "linea", width: 90, height: 210, thickness: 40, color: "oak", opening: "right", key: "with", keyType: "cylinder", glass: false, quality: "standard", qty: 1, measure: "self", transport: "deliver", visitDate: "" },
    refs: 0,
    notes: "",
    account: "guest",
    customer: { name: "", phone: "", email: "", city: "Addis Ababa", subcity: "Bole", landmark: "", pin: null },
    location: { same: true, city: "Addis Ababa", subcity: "Yeka", landmark: "", pin: null },
    comments: "",
    payChoice: "later",
    method: "Telebirr",
  });

  let d = FH.store.get(DRAFT_KEY, null) || blank();
  // deep-merge in case the draft shape is older
  d = { ...blank(), ...d, spec: { ...blank().spec, ...(d.spec || {}) }, customer: { ...blank().customer, ...(d.customer || {}) }, location: { ...blank().location, ...(d.location || {}) } };

  // entry points from the storefront
  const fromSlug = params.get("product");
  if (params.get("from") === "bag") {
    try {
      const cart = JSON.parse(localStorage.getItem("porte.cart.v2") || "[]");
      if (cart[0]) applyProduct(cart[0].slug, { qty: cart.reduce((s, i) => s + (i.slug === cart[0].slug ? i.qty : 0), 0), mode: cart[0].custom ? "predefined" : "as-is" });
      d.step = 1;
    } catch { /* ignore */ }
  } else if (fromSlug && FH.BY_SLUG[fromSlug]) {
    if (params.get("fresh") !== "0") d = blank();
    applyProduct(fromSlug, { mode: params.get("mode") || "predefined" });
    if (params.get("color") && FH.COLOR[params.get("color")]) d.spec.color = params.get("color");
  }
  if (params.has("product") || params.has("from")) history.replaceState(null, "", "order.html");

  function applyProduct(slug, o = {}) {
    const p = FH.BY_SLUG[slug];
    d.spec.product = slug;
    d.spec.template = slug;
    d.spec.width = p.w;
    d.spec.height = Math.min(p.h, FH.RULES.maxHeight);
    d.spec.glass = false;
    if (o.mode) d.spec.mode = o.mode;
    if (o.qty) d.spec.qty = Math.max(1, o.qty);
    if (p.type === "Entry") d.spec.key = "with";
  }

  const save = () => FH.store.set(DRAFT_KEY, d);
  const cityOf = () => (d.location.same ? d.customer.city : d.location.city) || "Addis Ababa";
  const quote = () => FH.price({ ...d.spec, city: cityOf() });

  const els = { steps: $("#owSteps"), panel: $("#owPanel"), stage: $("#owStage"), tags: $("#owTags"), price: $("#owPrice"), bar: $("#owBar") };
  let submitted = null;
  let errors = {};

  /* ---------------------------------------------------------------- preview + price */

  // Photo vs configured drawing. Auto: photo on the browse/summary steps,
  // drawing while sizes and options are being changed. Custom designs have no photo.
  let previewView = null;
  function currentView() {
    if (d.spec.mode === "custom") return "config";
    if (previewView) return previewView;
    return submitted || ["design", "details", "review", "pay"].includes(STEPS[d.step].id) ? "photo" : "config";
  }

  function renderPreview() {
    const s = d.spec;
    const view = currentView();
    const tpl = FH.BY_SLUG[s.template] || FH.BY_SLUG[s.product];
    const config = doorSvg({ template: s.template, color: s.color, opening: s.opening, key: s.key, keyType: s.keyType, glass: s.glass, dims: { w: s.width || "—", h: s.height ? (s.height / 100).toFixed(2) + " m" : "—" } });
    els.stage.innerHTML = view === "photo"
      ? `<img class="ow-photo" src="assets/doors/${tpl.slug}.jpg" alt="${esc(tpl.name)} door">`
      : config;
    els.stage.dataset.view = view;
    els.stage.parentElement.querySelector(".ow-view")?.remove();
    if (s.mode !== "custom") {
      els.stage.insertAdjacentHTML("afterend", `<div class="ow-view" role="group" aria-label="Preview">
        <button class="${view === "photo" ? "is-active" : ""}" data-view="photo" aria-pressed="${view === "photo"}">${icon("image")}Photo</button>
        <button class="${view === "config" ? "is-active" : ""}" data-view="config" aria-pressed="${view === "config"}">${icon("palette")}Your options</button>
      </div>`);
    }
    const prod = FH.BY_SLUG[s.product];
    const tags = [
      [prod.name, "door"],
      [s.mode === "custom" ? "Custom design" : s.mode === "as-is" ? "As shown" : FH.BY_SLUG[s.template].name + " design", "layers"],
      [FH.COLOR[s.color].name, "palette"],
      [s.key === "with" ? FH.KEY[s.keyType].short : "No key", "key"],
      [`× ${s.qty}`, "bag"],
    ];
    els.tags.innerHTML = tags.map(([t, i]) => `<span class="ow-tag">${icon(i)}${esc(t)}</span>`).join("");
    renderPrice();
  }

  function priceRows(q) {
    const s = d.spec;
    const rows = [
      ["Base price" + (Math.abs(q.sizeFactor - 1) > 0.01 ? ` · size ×${q.sizeFactor.toFixed(2)}` : ""), q.base],
      q.qualityAdd ? [`${FH.QUALITY[s.quality].name} quality`, q.qualityAdd] : null,
      q.colorAdd ? [FH.COLOR[s.color].name, q.colorAdd] : null,
      q.thickAdd ? [`${s.thickness} mm thickness`, q.thickAdd] : null,
      q.keyAdd ? [FH.KEY[s.keyType].name, q.keyAdd] : null,
      q.glassAdd ? ["Custom glass (on request)", q.glassAdd] : null,
    ].filter(Boolean);
    return rows;
  }

  function priceHtml(q, compact = false) {
    const rows = priceRows(q);
    return `
      <div class="price-break">
        <div class="price-break__group">
          ${rows.map(([l, v]) => `<div class="pb-row"><span>${esc(l)}</span><b>${money(v)}</b></div>`).join("")}
          <div class="pb-row pb-row--sub"><span>Per door</span><b>${money(q.unit)}</b></div>
          <div class="pb-row"><span>Quantity</span><b>× ${q.qty}</b></div>
        </div>
        <div class="price-break__group">
          ${q.customFee ? `<div class="pb-row"><span>Custom design fee</span><b>${money(q.customFee)}</b></div>` : ""}
          ${q.visit ? `<div class="pb-row"><span>Measurement visit · transport</span><b>${money(q.visit)}</b></div>` : ""}
          <div class="pb-row"><span>Transport <small>${esc(q.transportNote)}</small></span><b class="${q.transport ? "" : "is-free"}">${q.transport ? money(q.transport) : q.qty > FH.RULES.freeTransportOver ? "Free" : "—"}</b></div>
        </div>
        <div class="pb-total"><span>Estimated total</span><b>${money(q.total)}</b></div>
        ${compact ? "" : `<p class="pb-note">${icon("info")} Final price is confirmed by our designer after measurements. You approve it before paying.</p>`}
      </div>`;
  }

  function renderPrice() {
    const q = quote();
    els.price.innerHTML = `<div class="card__head"><h3>Price</h3><span class="pill-note">${q.qty > FH.RULES.freeTransportOver ? icon("truck") + "Free transport" : `${icon("truck")}Free over 5 units`}</span></div>${priceHtml(q)}`;
    $$("[data-total]").forEach((n) => { n.textContent = money(q.total); n.classList.remove("is-bump"); void n.offsetWidth; n.classList.add("is-bump"); });
  }

  /* ---------------------------------------------------------------- stepper */

  function renderSteps() {
    els.steps.innerHTML = STEPS.map((s, i) => {
      const state = submitted ? "done" : i < d.step ? "done" : i === d.step ? "current" : "todo";
      const can = !submitted && i <= maxReachable();
      return `<li class="ow-step is-${state}"><button ${can ? "" : "disabled"} data-goto="${i}" aria-current="${state === "current" ? "step" : "false"}"><span class="ow-step__n">${state === "done" ? icon("check") : i + 1}</span><span class="ow-step__l">${s.label}</span></button></li>`;
    }).join("");
  }
  function maxReachable() {
    for (let i = 0; i < STEPS.length; i++) if (Object.keys(validate(i)).length) return i;
    return STEPS.length - 1;
  }

  /* ---------------------------------------------------------------- validation */

  const phoneOk = (p) => /^(\+?251|0)?\s?[79]\d{2}\s?\d{3}\s?\d{3}$/.test(String(p).replace(/[\s-]/g, "").replace(/^(\+?251)/, "+251 ").trim()) || /^(\+251|0)[79]\d{8}$/.test(String(p).replace(/[\s-]/g, ""));

  function validate(step) {
    const e = {};
    const s = d.spec;
    if (step === 0) {
      if (s.mode === "custom" && d.refs < 1) e.refs = "Upload at least 1 reference photo (up to 20).";
      if (s.mode === "custom" && !d.notes.trim()) e.notes = "Describe what you want us to design.";
    }
    if (step === 1) {
      const h = Number(s.height), w = Number(s.width);
      if (s.measure === "self" || s.height !== "") {
        if (!h) e.height = "Enter the height.";
        else if (h > FH.RULES.maxHeight) e.height = `Maximum height is ${FH.RULES.maxHeight} cm (2.16 m).`;
        else if (h < FH.RULES.minHeight) e.height = `Minimum height is ${FH.RULES.minHeight} cm.`;
        if (!w) e.width = "Enter the width.";
        else if (w < FH.RULES.minWidth || w > FH.RULES.maxWidth) e.width = `Width must be ${FH.RULES.minWidth}–${FH.RULES.maxWidth} cm.`;
      }
      if (s.measure === "visit" && !s.visitDate) e.visitDate = "Pick a preferred visit day.";
    }
    if (step === 2) {
      if (FH.COLOR[s.color]?.unavailable) e.color = "This color is currently unavailable.";
      if (s.qty < 1) e.qty = "Quantity starts at 1.";
    }
    if (step === 3) {
      const c = d.customer;
      if (!c.name.trim()) e.name = "Enter your full name.";
      if (!c.phone.trim()) e.phone = "Enter your phone number.";
      else if (!phoneOk(c.phone)) e.phone = "Use an Ethiopian number, e.g. +251 911 234 567.";
      if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) e.email = "That email doesn't look right.";
      if (!c.landmark.trim()) e.landmark = "Add a landmark so we can find you.";
      if (!d.location.same && !d.location.landmark.trim()) e.locLandmark = "Add a landmark for the order location.";
    }
    return e;
  }

  /* ---------------------------------------------------------------- step views */

  const field = (name, label, control, opts = {}) => `
    <label class="fh-field ${errors[name] ? "is-invalid" : ""}" data-field="${name}">
      <span class="fh-label">${label}${opts.optional ? ' <span class="fh-opt">(optional)</span>' : ""}</span>
      ${control}
      ${opts.hint ? `<small class="fh-field__hint">${opts.hint}</small>` : ""}
      <small class="fh-field__err">${esc(errors[name] || "")}</small>
    </label>`;

  const section = (title, sub, body, extra = "") => `<section class="ow-sec ${extra}"><div class="ow-sec__head"><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ""}</div>${body}</section>`;

  function viewDesign() {
    const s = d.spec;
    const products = FH.PRODUCTS.map((p) => `
      <button class="prod-card ${s.product === p.slug ? "is-active" : ""}" data-product="${p.slug}" aria-pressed="${s.product === p.slug}">
        <img src="assets/doors/${p.slug}.jpg" alt="" loading="lazy">
        <span><b>${p.name}</b><small>${esc(p.category)}</small><em>from ${money(p.price)}</em></span>
      </button>`).join("");
    const modes = [
      ["as-is", "Buy as shown", "Exactly as in the photos", "bag"],
      ["predefined", "Predefined design", "Pick from our templates", "layers"],
      ["custom", "Custom design", `Upload photos · +${money(FH.RULES.customDesignFee)}`, "sparkle"],
    ].map(([id, t, sub, ic]) => `
      <button class="mode-card ${s.mode === id ? "is-active" : ""}" data-mode="${id}" aria-pressed="${s.mode === id}">
        <span class="mode-card__ic">${icon(ic)}</span><b>${t}</b><small>${sub}</small><span class="mode-card__tick">${icon("check")}</span>
      </button>`).join("");

    let modeBody = "";
    if (s.mode === "predefined") {
      modeBody = section("Choose a template", "The preview updates as you pick.", `<div class="tpl-grid">${FH.PRODUCTS.filter((p) => FH.admin.templates.find((t) => t.slug === p.slug)?.enabled !== false).map((p) => `
        <button class="tpl ${s.template === p.slug ? "is-active" : ""}" data-template="${p.slug}" aria-pressed="${s.template === p.slug}">
          <span class="tpl__img">${doorSvg({ template: p.slug, color: s.color, opening: s.opening })}</span><b>${p.name}</b>
        </button>`).join("")}</div>`);
    } else if (s.mode === "custom") {
      modeBody = section("Your design", `Upload 1–${FH.RULES.maxPhotos} reference photos and tell us what you want. Our designer will send you a draft to approve.`, `
        <div class="fh-field ${errors.refs ? "is-invalid" : ""}" data-field="refs">
          <div class="fh-upload" data-upload data-max="${FH.RULES.maxPhotos}" data-count="${d.refs}">
            <input type="file" accept="image/*" multiple hidden>
            <button type="button" class="fh-upload__drop" data-pick>${icon("camera")}<b>Add reference photos</b><small>PNG or JPG · ${d.refs}/${FH.RULES.maxPhotos} added</small></button>
            <div class="fh-upload__list">${Array.from({ length: d.refs }, (_, i) => `<div class="fh-upload__item fh-upload__item--ph">${icon("image")}<span>Photo ${i + 1}</span></div>`).join("")}</div>
          </div>
          <small class="fh-field__err">${esc(errors.refs || "")}</small>
        </div>
        ${field("notes", "Design notes", `<textarea data-bind="notes" rows="3" placeholder="e.g. Like the photo but with a thinner frame and a frosted glass strip">${esc(d.notes)}</textarea>`)}
      `);
    } else {
      modeBody = `<div class="ow-callout">${icon("info")}<span><b>${FH.BY_SLUG[s.product].name}</b> exactly as shown in our gallery. You can still choose size, color and key on the next steps.</span></div>`;
    }

    return `
      ${head("What are we making?", "Pick a door and how you'd like it designed.")}
      ${section("Product", "", `<div class="prod-row" role="group" aria-label="Products">${products}</div>`)}
      ${section("Design", "", `<div class="mode-row" role="group" aria-label="Design mode">${modes}</div>`)}
      ${modeBody}`;
  }

  function viewMeasure() {
    const s = d.spec;
    const days = Array.from({ length: 8 }, (_, i) => {
      const dt = new Date(Date.now() + (i + 1) * FH.DAY);
      if (dt.getDay() === 0) return null;
      const iso = dt.toISOString().slice(0, 10);
      return `<button class="day ${s.visitDate === iso ? "is-active" : ""}" data-visit="${iso}"><small>${dt.toLocaleDateString("en-US", { weekday: "short" })}</small><b>${dt.getDate()}</b><small>${dt.toLocaleDateString("en-US", { month: "short" })}</small></button>`;
    }).filter(Boolean).join("");
    const outside = cityOf() !== "Addis Ababa";
    return `
      ${head("Measurements", "Enter the opening size, or let us come and measure.")}
      <div class="seg" role="tablist">
        <button class="seg__btn ${s.measure === "self" ? "is-active" : ""}" data-measure="self" role="tab" aria-selected="${s.measure === "self"}">${icon("ruler")}I'll enter sizes</button>
        <button class="seg__btn ${s.measure === "visit" ? "is-active" : ""}" data-measure="visit" role="tab" aria-selected="${s.measure === "visit"}">${icon("calendar")}Request a visit</button>
      </div>
      ${section(s.measure === "visit" ? "Approximate size" : "Door size", s.measure === "visit" ? "Optional — helps us prepare a first estimate." : "Measure the wall opening, not the old door.", `
        <div class="dim-grid">
          ${field("height", "Height", `<div class="fh-input-affix fh-input-affix--end"><input type="number" inputmode="decimal" data-spec="height" value="${esc(s.height)}" min="${FH.RULES.minHeight}" max="${FH.RULES.maxHeight}"><span>cm</span></div>`, { hint: `Max ${FH.RULES.maxHeight} cm (2.16 m)` })}
          ${field("width", "Width", `<div class="fh-input-affix fh-input-affix--end"><input type="number" inputmode="decimal" data-spec="width" value="${esc(s.width)}" min="${FH.RULES.minWidth}" max="${FH.RULES.maxWidth}"><span>cm</span></div>`, { hint: `${FH.RULES.minWidth}–${FH.RULES.maxWidth} cm` })}
          ${field("thickness", "Thickness", `<div class="fh-select"><select data-spec="thickness">${FH.THICKNESS.map((t) => `<option value="${t}" ${Number(s.thickness) === t ? "selected" : ""}>${t} mm${FH.RULES.thicknessAdd[t] ? " · +" + money(FH.RULES.thicknessAdd[t]) : ""}</option>`).join("")}</select>${icon("chevron")}</div>`)}
        </div>`)}
      ${s.measure === "visit" ? section("Preferred visit day", outside ? `Outside Addis Ababa the transport for the visit (${money(FH.RULES.visitFeeOutside)}) is covered by the customer.` : "Free inside Addis Ababa. We'll call to confirm the time.", `
        <div class="day-row ${errors.visitDate ? "is-invalid" : ""}">${days}</div>
        <small class="fh-field__err">${esc(errors.visitDate || "")}</small>`) : ""}
      <div class="ow-callout">${icon("shield")}<span>Final physical measurement is always confirmed by our designer before manufacturing — nothing is cut until you approve.</span></div>
      <details class="ow-help"><summary>${icon("info")}How to measure</summary><ol><li>Measure the opening width at the top, middle and bottom — use the smallest.</li><li>Measure the height on the left and right side — use the smallest.</li><li>Measure the wall thickness for the frame.</li></ol></details>`;
  }

  function viewOptions() {
    const s = d.spec;
    const colors = FH.COLORS.map((c) => `
      <button class="swatch ${s.color === c.id ? "is-active" : ""} ${c.unavailable ? "is-disabled" : ""}" data-color="${c.id}" ${c.unavailable ? 'aria-disabled="true"' : ""} aria-pressed="${s.color === c.id}" title="${esc(c.name)}">
        <span class="swatch__chip" style="--s1:${c.s1};--s2:${c.s2}"></span>
        <b>${esc(c.name)}</b><small>${c.unavailable ? "Unavailable" : c.add ? "+" + money(c.add) : "Included"}</small>
      </button>`).join("");
    const keyTypes = FH.KEY_TYPES.map((k) => `
      <button class="opt-card ${s.keyType === k.id ? "is-active" : ""}" data-keytype="${k.id}" aria-pressed="${s.keyType === k.id}">
        <span class="opt-card__ic">${icon(k.id === "keypad" || k.id === "finger" ? "shield" : "key")}</span><b>${k.name}</b><small>${k.add ? "+" + money(k.add) : "Included"}</small>
      </button>`).join("");
    const qualities = FH.QUALITIES.map((q) => `
      <button class="opt-card ${s.quality === q.id ? "is-active" : ""}" data-quality="${q.id}" aria-pressed="${s.quality === q.id}">
        <b>${q.name}</b><small>${q.note}</small><em>${q.factor > 1 ? "+" + Math.round((q.factor - 1) * 100) + "%" : "Included"}</em>
      </button>`).join("");
    const needed = FH.RULES.freeTransportOver + 1 - s.qty;
    return `
      ${head("Options", "Color, opening, lock and quantity.")}
      ${section(`Color <span class="sec-val">${esc(FH.COLOR[s.color].name)}</span>`, "One color per order line.", `<div class="swatch-grid">${colors}</div><small class="fh-field__err">${esc(errors.color || "")}</small>`)}
      ${section("Opening direction", "Seen from the side the door opens towards.", `
        <div class="seg seg--2">
          <button class="seg__btn ${s.opening === "left" ? "is-active" : ""}" data-opening="left">${icon("back")}Left hand</button>
          <button class="seg__btn ${s.opening === "right" ? "is-active" : ""}" data-opening="right">Right hand${icon("arrow")}</button>
        </div>`)}
      ${section("Key", "", `
        <div class="seg seg--2">
          <button class="seg__btn ${s.key === "with" ? "is-active" : ""}" data-key="with">${icon("key")}With key</button>
          <button class="seg__btn ${s.key === "without" ? "is-active" : ""}" data-key="without">${icon("close")}Without key</button>
        </div>
        ${s.key === "with" ? `<div class="opt-grid opt-grid--4" role="group" aria-label="Key type">${keyTypes}</div>` : ""}`)}
      ${section("Quality", "", `<div class="opt-grid opt-grid--3">${qualities}</div>`)}
      ${section("Custom glass", "", `
        <label class="toggle-row">
          <span><b>Add a custom glass panel</b><small>+${money(FH.RULES.glassAdd)} · availability confirmed by the seller</small></span>
          <input type="checkbox" class="switch" data-glass ${s.glass ? "checked" : ""}>
        </label>`)}
      ${section("Quantity", "", `
        <div class="qty-row">
          <div class="stepper" aria-label="Quantity">
            <button data-qty="-1" aria-label="Decrease" ${s.qty <= 1 ? "disabled" : ""}>${icon("minus")}</button>
            <input type="number" inputmode="numeric" min="1" value="${s.qty}" data-spec="qty" aria-label="Quantity">
            <button data-qty="1" aria-label="Increase">${icon("plus")}</button>
          </div>
          <div class="transport-hint ${needed <= 0 ? "is-free" : ""}">
            ${icon("truck")}
            <span>${needed <= 0 ? "<b>Free transport</b> — more than 5 units." : `Transport is free for more than 5 units. <b>Add ${needed} more</b> to qualify.`}</span>
          </div>
        </div>`)}`;
  }

  function mapHtml(pin, key) {
    const has = Array.isArray(pin);
    // fake map: grid of streets, pin placed by lat/lng offset
    const x = has ? 50 + ((pin[1] * 1000) % 30) : 50;
    const y = has ? 50 - ((pin[0] * 1000) % 30) : 50;
    return `
      <div class="map ${has ? "has-pin" : ""}" data-map="${key}" role="button" tabindex="0" aria-label="Tap to drop a pin">
        <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="400" height="200" fill="#e7eef8"/>
          <path d="M0 140 C 90 120, 160 170, 400 110" stroke="#fff" stroke-width="14" fill="none"/>
          <path d="M120 0 L 150 200 M 280 0 L 250 200 M0 60 H400" stroke="#fff" stroke-width="8" fill="none"/>
          <path d="M0 30 H400 M0 95 H400 M0 175 H400 M60 0 V200 M205 0 V200 M340 0 V200" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
          <rect x="300" y="120" width="70" height="50" rx="8" fill="#cfe3cf"/>
          <rect x="20" y="70" width="60" height="40" rx="8" fill="#cfe3cf"/>
        </svg>
        <span class="map__pin" style="left:${x}%;top:${y}%">${icon("pin")}</span>
        <span class="map__hint">${has ? `${pin[0].toFixed(4)}, ${pin[1].toFixed(4)}` : "Tap the map to drop a pin"}</span>
        <button type="button" class="btn btn--soft btn--sm map__locate" data-locate="${key}">${icon("nav")}Use my location</button>
      </div>`;
  }

  function addressFields(prefix, a, errKey) {
    const isAddis = a.city === "Addis Ababa";
    return `
      <div class="field-grid">
        ${field(prefix + "city", "City", `<div class="fh-select"><select data-addr="${prefix}city">${FH.CITIES.map((c) => `<option ${a.city === c ? "selected" : ""}>${c}</option>`).join("")}</select>${icon("chevron")}</div>`)}
        ${isAddis ? field(prefix + "subcity", "Sub-city", `<div class="fh-select"><select data-addr="${prefix}subcity">${FH.SUBCITIES.map((c) => `<option ${a.subcity === c ? "selected" : ""}>${c}</option>`).join("")}</select>${icon("chevron")}</div>`) : `<div></div>`}
      </div>
      ${field(errKey, "Landmark / directions", `<input data-addr="${prefix}landmark" value="${esc(a.landmark)}" placeholder="e.g. Behind Bole Medhanialem, blue gate">`)}
      ${mapHtml(a.pin, prefix)}`;
  }

  function viewDetails() {
    const c = d.customer;
    const signedIn = d.account === "signed";
    return `
      ${head("Your details", "So the seller can confirm your order.")}
      ${signedIn
        ? `<div class="acct-card">${`<span class="avatar">${window.UI.initials(c.name)}</span>`}<span><b>Signed in as ${esc(c.name)}</b><small>${esc(c.phone)}</small></span><button class="btn btn--soft btn--sm" data-signout>Not you?</button></div>`
        : `<div class="acct-card acct-card--guest">${icon("user")}<span><b>Have an account?</b><small>Sign in with your phone to fill this in.</small></span><button class="btn btn--soft btn--sm" data-signin>Sign in</button></div>`}
      ${section("Contact", signedIn ? "" : "New customers get an account with this phone number.", `
        ${field("name", "Full name", `<input data-cust="name" value="${esc(c.name)}" autocomplete="name" placeholder="e.g. Hana Tesfaye">`)}
        <div class="field-grid">
          ${field("phone", "Phone", `<input data-cust="phone" value="${esc(c.phone)}" inputmode="tel" autocomplete="tel" placeholder="+251 9__ ___ ___">`)}
          ${field("email", "Email", `<input data-cust="email" value="${esc(c.email)}" inputmode="email" autocomplete="email" placeholder="name@example.com">`, { optional: true })}
        </div>`)}
      ${section("Your address", "Where you live — used for contact and invoices.", addressFields("c.", c, "landmark"))}
      ${section("Order location", "Where the door will be measured, delivered and installed.", `
        <label class="toggle-row">
          <span><b>Same as my address</b><small>Turn off if the site is somewhere else</small></span>
          <input type="checkbox" class="switch" data-same ${d.location.same ? "checked" : ""}>
        </label>
        ${d.location.same ? "" : `<div class="ow-sub">${addressFields("l.", d.location, "locLandmark")}</div>`}`)}
      ${section("Delivery", "", `
        <div class="seg seg--2">
          <button class="seg__btn ${d.spec.transport === "deliver" ? "is-active" : ""}" data-transport="deliver">${icon("truck")}Deliver to site</button>
          <button class="seg__btn ${d.spec.transport === "self" ? "is-active" : ""}" data-transport="self">${icon("user")}I'll arrange</button>
        </div>`)}
      ${section("Special requirements", "", field("comments", "Comments", `<textarea data-bind="comments" rows="3" placeholder="Anything the seller or installer should know">${esc(d.comments)}</textarea>`, { optional: true }))}`;
  }

  function viewReview() {
    const s = d.spec;
    const c = d.customer;
    const loc = d.location.same ? c : d.location;
    const q = quote();
    const row = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    const block = (title, step, body) => `<section class="review-block"><div class="review-block__head"><h4>${title}</h4><button class="link-btn" data-goto="${step}">${icon("pencil")}Edit</button></div>${body}</section>`;
    return `
      ${head("Review your order", "Check everything before you submit.")}
      <div class="review-grid">
        ${block("Design", 0, `${row("Product", `${FH.BY_SLUG[s.product].name} · ${FH.BY_SLUG[s.product].category}`)}${row("Design", s.mode === "custom" ? `Custom · ${d.refs} photo${d.refs === 1 ? "" : "s"}` : s.mode === "as-is" ? "As shown" : FH.BY_SLUG[s.template].name + " template")}${s.mode === "custom" ? row("Notes", esc(d.notes)) : ""}`)}
        ${block("Measurements", 1, `${row("Size", s.height && s.width ? `${s.width} × ${s.height} cm` : "To be measured")}${row("Thickness", s.thickness + " mm")}${row("Measurement", s.measure === "visit" ? `Visit on ${s.visitDate ? new Date(s.visitDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "—"}` : "Entered by me")}`)}
        ${block("Options", 2, `${row("Color", `<span class="dot" style="--c:${FH.COLOR[s.color].s1}"></span>${FH.COLOR[s.color].name}`)}${row("Opening", s.opening === "left" ? "Left hand" : "Right hand")}${row("Key", s.key === "with" ? FH.KEY[s.keyType].name : "Without key")}${row("Quality", FH.QUALITY[s.quality].name)}${row("Custom glass", s.glass ? "Requested" : "No")}${row("Quantity", s.qty)}`)}
        ${block("Customer", 3, `${row("Name", esc(c.name))}${row("Phone", esc(c.phone))}${c.email ? row("Email", esc(c.email)) : ""}${row("Address", esc([c.subcity && c.city === "Addis Ababa" ? c.subcity : "", c.city].filter(Boolean).join(", ")) + `<small>${esc(c.landmark)}</small>`)}`)}
        ${block("Order location", 3, `${d.location.same ? row("Location", "Same as customer address") : row("Location", esc([loc.subcity && loc.city === "Addis Ababa" ? loc.subcity : "", loc.city].join(", ")) + `<small>${esc(loc.landmark)}</small>`)}${row("Pin", Array.isArray(loc.pin) ? "Dropped on map" : "Not set")}${row("Transport", esc(q.transportNote))}`)}
        ${d.comments ? block("Comments", 3, `<p class="review-note">${esc(d.comments)}</p>`) : ""}
      </div>
      <div class="review-price card show-sm-block"><div class="card__head"><h3>Price</h3></div>${priceHtml(q, true)}</div>`;
  }

  function viewPay() {
    const q = quote();
    const dep = FH.round100(q.total * 0.5);
    const choices = [
      ["later", "Pay later", "After the seller and designer confirm the final price. Recommended.", ""],
      ["deposit", "Pay 50% deposit now", "Secures your production slot.", money(dep)],
      ["full", "Pay in full now", "We'll adjust if the final price changes.", money(q.total)],
    ];
    return `
      ${head("Payment", "Choose when you'd like to pay.")}
      <div class="pay-list" role="radiogroup">
        ${choices.map(([id, t, sub, amt]) => `
          <button class="pay-card ${d.payChoice === id ? "is-active" : ""}" data-pay="${id}" role="radio" aria-checked="${d.payChoice === id}">
            <span class="radio-dot"></span><span class="pay-card__txt"><b>${t}</b><small>${sub}</small></span>${amt ? `<em>${amt}</em>` : ""}
          </button>`).join("")}
      </div>
      ${d.payChoice !== "later" ? section("Payment method", "", `
        <div class="opt-grid opt-grid--2">
          ${FH.PAY_METHODS.map((m) => `<button class="opt-card opt-card--row ${d.method === m ? "is-active" : ""}" data-method="${m}"><span class="opt-card__ic">${icon(m.includes("Cash") ? "wallet" : m.includes("Bank") ? "receipt" : "phone")}</span><b>${m}</b></button>`).join("")}
        </div>
        <div class="ow-callout">${icon("shield")}<span>You'll confirm the payment with a one-time code. The seller verifies it before production starts.</span></div>`) : `<div class="ow-callout">${icon("info")}<span>No payment now. You'll get an SMS when the final amount is ready to confirm.</span></div>`}
      <div class="ow-final-total"><span>Estimated total</span><b>${money(q.total)}</b></div>`;
  }

  function viewSubmitted() {
    const o = submitted;
    const steps = [
      ["Seller review", "We check your details and prepare the initial price.", "user"],
      ["Design & measurement", "Our designer calls you, confirms sizes and design.", "ruler"],
      ["Final amount", "You confirm the final price and pay.", "wallet"],
      ["Production", "The workshop makes your door.", "factory"],
      ["Installation", "We deliver and install on a date you choose.", "tool"],
    ];
    return `
      <div class="done">
        <span class="done__ic">${icon("check")}</span>
        <h2>Order submitted</h2>
        <p>Your order number is <b class="done__id">${o.id}</b>. A seller will call you to confirm.</p>
        <div class="done__status">${window.UI.badge(o.status)}<span>Seller confirmation pending</span></div>
        <ol class="next-steps">${steps.map(([t, s, ic], i) => `<li class="${i === 0 ? "is-now" : ""}"><span>${icon(ic)}</span><div><b>${t}</b><small>${s}</small></div></li>`).join("")}</ol>
        <div class="done__actions">
          <a class="btn btn--ink" href="portal.html#/customer/order/${o.id}">Track my order ${icon("arrow")}</a>
          <a class="btn btn--soft" href="index.html">Back to the shop</a>
        </div>
      </div>`;
  }

  const head = (t, s) => `<div class="ow-head"><span class="ow-head__step">Step ${d.step + 1} of ${STEPS.length}</span><h2>${t}</h2><p>${s}</p></div>`;

  /* ---------------------------------------------------------------- render */

  function render(scroll = false) {
    renderSteps();
    renderPreview();
    if (submitted) {
      document.body.classList.add("is-submitted");
      els.panel.innerHTML = viewSubmitted();
      return;
    }
    const views = [viewDesign, viewMeasure, viewOptions, viewDetails, viewReview, viewPay];
    els.panel.innerHTML = views[d.step]();
    bindUploads(els.panel);
    $("[data-upload]", els.panel)?.addEventListener("uploadchange", (e) => {
      d.refs = Number(e.currentTarget.dataset.count) || 0;
      delete errors.refs;
      save();
      const small = $(".fh-upload__drop small", els.panel);
      if (small) small.textContent = `PNG or JPG · ${d.refs}/${FH.RULES.maxPhotos} added`;
      $("[data-field=refs]", els.panel)?.classList.remove("is-invalid");
      $$(".fh-upload__item--ph", els.panel).forEach((n) => n.remove());
    });
    const last = d.step === STEPS.length - 1;
    $("[data-next-label]").textContent = last ? "Submit order" : d.step === 4 ? "Continue to payment" : "Continue";
    $("[data-back]").disabled = d.step === 0;
    els.bar.classList.toggle("is-last", last);
    document.body.dataset.step = STEPS[d.step].id;
    if (scroll) { els.panel.scrollTo?.({ top: 0 }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  function go(step) {
    previewView = null;
    if (step > d.step) {
      for (let i = d.step; i < step; i++) {
        const e = validate(i);
        if (Object.keys(e).length) {
          d.step = i;
          errors = e;
          render();
          const first = $(".is-invalid", els.panel);
          first?.scrollIntoView({ behavior: "smooth", block: "center" });
          first?.querySelector("input, textarea, select")?.focus({ preventScroll: true });
          toast(Object.values(e)[0], "alert");
          return;
        }
      }
    }
    errors = {};
    d.step = Math.max(0, Math.min(STEPS.length - 1, step));
    save();
    render(true);
  }

  async function submit() {
    const btn = $("[data-next]");
    const q = quote();
    let payNow = null;
    if (d.payChoice !== "later") {
      const amount = d.payChoice === "full" ? q.total : FH.round100(q.total * 0.5);
      const ok = await otp({ amount, phone: d.customer.phone, label: `Pay with ${d.method}` });
      if (!ok) return;
      payNow = { amount, method: d.method };
    }
    btn.classList.add("is-loading");
    btn.disabled = true;
    await new Promise((r) => setTimeout(r, 650));
    const spec = { ...d.spec, height: Number(d.spec.height) || null, width: Number(d.spec.width) || null, qty: Number(d.spec.qty), thickness: Number(d.spec.thickness), city: cityOf() };
    const order = FH.create({
      spec,
      customer: { ...d.customer },
      location: d.location.same ? { same: true } : { ...d.location, same: false },
      comments: [d.comments, d.spec.mode === "custom" ? "Design notes: " + d.notes : ""].filter(Boolean).join("\n"),
      refs: d.spec.mode === "custom" ? d.refs : 0,
      visitDate: d.spec.visitDate ? new Date(d.spec.visitDate).toISOString() : null,
      payChoice: d.payChoice,
      payNow,
    });
    btn.classList.remove("is-loading");
    btn.disabled = false;
    submitted = order;
    FH.store.set(DRAFT_KEY, null);
    toast("Order " + order.id + " submitted");
    render(true);
  }

  /* ---------------------------------------------------------------- summary sheet (mobile) */

  function openSummary() {
    modal({ title: "Price breakdown", body: priceHtml(quote()), submit: "", cancel: "Close" });
  }

  /* ---------------------------------------------------------------- events */

  function setSpec(k, v, rerender = true) {
    d.spec[k] = v;
    // show the drawing when an option the photo can't show changes
    if (["color", "opening", "key", "keyType", "glass"].includes(k)) previewView = "config";
    delete errors[k];
    save();
    if (rerender) render();
    else renderPreview();
  }

  document.addEventListener("click", async (e) => {
    const t = e.target.closest("button, [data-map]");
    if (!t) return;
    const ds = t.dataset;
    if (ds.view) { previewView = ds.view; return renderPreview(); }
    if (ds.goto != null && !t.disabled) return go(Number(ds.goto));
    if (t.matches("[data-next]")) return d.step === STEPS.length - 1 ? submit() : go(d.step + 1);
    if (t.matches("[data-back]")) return go(d.step - 1);
    if (t.matches("[data-open-summary]")) return openSummary();
    if (ds.product) { applyProduct(ds.product); save(); return render(); }
    if (ds.mode) { d.spec.mode = ds.mode; if (ds.mode !== "predefined") d.spec.template = d.spec.product; errors = {}; save(); return render(); }
    if (ds.template) return setSpec("template", ds.template);
    if (ds.measure) return setSpec("measure", ds.measure);
    if (ds.visit) return setSpec("visitDate", ds.visit);
    if (ds.color) {
      if (FH.COLOR[ds.color].unavailable) return toast(`${FH.COLOR[ds.color].name} is currently unavailable`, "alert");
      return setSpec("color", ds.color);
    }
    if (ds.opening) return setSpec("opening", ds.opening);
    if (ds.key) return setSpec("key", ds.key);
    if (ds.keytype) return setSpec("keyType", ds.keytype);
    if (ds.quality) return setSpec("quality", ds.quality);
    if (ds.transport) return setSpec("transport", ds.transport);
    if (ds.qty) return setSpec("qty", Math.max(1, Number(d.spec.qty) + Number(ds.qty)));
    if (ds.pay) { d.payChoice = ds.pay; save(); return render(); }
    if (ds.method) { d.method = ds.method; save(); return render(); }
    if (ds.locate != null) {
      e.stopPropagation();
      const target = ds.locate === "c." ? d.customer : d.location;
      t.classList.add("is-loading");
      await new Promise((r) => setTimeout(r, 600));
      target.pin = [8.99 + Math.random() * 0.04, 38.74 + Math.random() * 0.08];
      save();
      toast("Location pinned");
      return render();
    }
    if (ds.map != null) {
      const r = t.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      const target = ds.map === "c." ? d.customer : d.location;
      target.pin = [9.0 + (0.5 - py) * 0.06, 38.76 + (px - 0.5) * 0.08];
      save();
      return render();
    }
    if (t.matches("[data-signin]")) {
      const ok = await otp({ amount: 0, phone: ME.phone, label: "Sign in" }).catch(() => false);
      if (!ok) return;
      d.account = "signed";
      d.customer = { ...ME };
      errors = {};
      save();
      toast("Welcome back, Hana");
      return render();
    }
    if (t.matches("[data-signout]")) { d.account = "guest"; d.customer = blank().customer; save(); return render(); }
  });

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.spec) {
      const v = t.value === "" ? "" : Number(t.value);
      d.spec[t.dataset.spec] = t.dataset.spec === "qty" ? Math.max(1, v || 1) : v;
      delete errors[t.dataset.spec];
      t.closest(".fh-field")?.classList.remove("is-invalid");
      save();
      renderPreview();
      if (t.dataset.spec === "qty") {
        const needed = FH.RULES.freeTransportOver + 1 - d.spec.qty;
        const hint = $(".transport-hint", els.panel);
        if (hint) { hint.classList.toggle("is-free", needed <= 0); hint.querySelector("span").innerHTML = needed <= 0 ? "<b>Free transport</b> — more than 5 units." : `Transport is free for more than 5 units. <b>Add ${needed} more</b> to qualify.`; }
      }
      // live validation for height
      if (t.dataset.spec === "height" && Number(t.value) > FH.RULES.maxHeight) {
        const box = t.closest(".fh-field");
        box.classList.add("is-invalid");
        box.querySelector(".fh-field__err").textContent = `Maximum height is ${FH.RULES.maxHeight} cm (2.16 m).`;
      }
    }
    if (t.dataset.bind) { d[t.dataset.bind] = t.value; delete errors[t.dataset.bind]; t.closest(".fh-field")?.classList.remove("is-invalid"); save(); }
    if (t.dataset.cust) { d.customer[t.dataset.cust] = t.value; delete errors[t.dataset.cust]; t.closest(".fh-field")?.classList.remove("is-invalid"); save(); }
    if (t.dataset.addr) {
      const [who, k] = t.dataset.addr.split(".");
      (who === "c" ? d.customer : d.location)[k] = t.value;
      t.closest(".fh-field")?.classList.remove("is-invalid");
      save();
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("[data-glass]")) return setSpec("glass", t.checked);
    if (t.matches("[data-same]")) { d.location.same = t.checked; save(); return render(); }
    if (t.dataset.addr && t.tagName === "SELECT") render(); // city change toggles sub-city + fees
    if (t.dataset.spec === "thickness") renderPreview();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input") && !e.target.closest(".fh-modal")) { e.preventDefault(); $("[data-next]").click(); }
  });

  render();
})();
