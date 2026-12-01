/* ==========================================================================
   Shared UI kit for order.html + portal.html
   Icon sprite, formatting helpers, door preview, modal, toast, OTP.
   ========================================================================== */

(() => {
  "use strict";

  const ICONS = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    back: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
    "arrow-up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 6 6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    home: '<path d="m4 10.5 8-6.5 8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c.7-4 3.4-6 7-6s6.3 2 7 6"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.5 2.9-5.2 6-5.2s5.4 1.7 6 5.2"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.6c2 .6 3.2 2.2 3.5 4.9"/>',
    phone: '<path d="M5.2 3.8h3.1l1.6 4.1-2 1.3a11.2 11.2 0 0 0 6.9 6.9l1.3-2 4.1 1.6v3.1a1.9 1.9 0 0 1-2 1.9A16.4 16.4 0 0 1 3.3 5.8a1.9 1.9 0 0 1 1.9-2Z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.8 7 8.2 6 8.2-6"/>',
    telegram: '<path d="M20.6 4.2 3.4 10.9c-.8.3-.8 1.4 0 1.6l4.3 1.3 1.6 5.1c.2.7 1.1.9 1.6.3l2.5-2.6 4.4 3.2c.6.4 1.4.1 1.5-.6l2.6-14c.2-.8-.6-1.4-1.3-1.2Z"/><path d="m7.7 13.8 9.4-6.3-6.6 7.4"/>',
    pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
    nav: '<path d="m3.5 11 17-7-7 17-2.2-7.8Z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 2.5-2.5L20 18"/>',
    camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.4"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    dashboard: '<rect x="4" y="4" width="7" height="9" rx="1.5"/><rect x="13" y="4" width="7" height="5" rx="1.5"/><rect x="13" y="11" width="7" height="9" rx="1.5"/><rect x="4" y="15" width="7" height="5" rx="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16" height="11" rx="2"/><circle cx="16" cy="13.5" r="1.3"/>',
    receipt: '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    pencil: '<path d="m4 20 4.2-1 10.9-10.9a1.8 1.8 0 0 0 0-2.5l-.7-.7a1.8 1.8 0 0 0-2.5 0L5 15.8Z"/><path d="m13.8 6.2 4 4"/>',
    ruler: '<path d="m4 16 12-12 4 4L8 20Z"/><path d="m8 12 2 2m2-6 2 2m2-6 2 2"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-.9 1.4-1.9-.5-1.2.2-2.4 1.6-2.4H17a3.5 3.5 0 0 0 3.5-3.5c0-5-3.8-9.2-8.5-9.2Z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10" cy="7.5" r="1.1"/><circle cx="14.5" cy="7.5" r="1.1"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 8.5-8.5M16 6l2.5 2.5M14 8l2 2"/>',
    door: '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21"/><path d="M3.5 21h17"/><circle cx="14.6" cy="12.5" r=".9"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L4 17l3 3 5.3-5.3a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4Z"/>',
    factory: '<path d="M3.5 20.5V10l5 3V10l5 3V5h4l1 15.5Z"/><path d="M3 20.5h18"/>',
    truck: '<path d="M3 6.5h10.5v10H3zM13.5 10h4l3 3v3.5h-7z"/><circle cx="7" cy="18.5" r="1.7"/><circle cx="17" cy="18.5" r="1.7"/>',
    send: '<path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4Z"/>',
    refresh: '<path d="M19.5 8A8 8 0 0 0 5 7.5M4.5 16A8 8 0 0 0 19 16.5"/><path d="M19.5 3.5V8H15M4.5 20.5V16H9"/>',
    alert: '<path d="M12 3.5 21.5 20h-19Z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>',
    "check-circle": '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.6 2.6 5-5.3"/>',
    "x-circle": '<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
    shield: '<path d="M12 3.5 19.5 6v5.5c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6Z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5Z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
    settings: '<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.6"/><circle cx="15" cy="16" r="2.6"/>',
    logout: '<path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14"/><path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5"/>',
    more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
    filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    message: '<path d="M20 11.4a7.6 7.6 0 0 1-8 7.5 8.7 8.7 0 0 1-2.8-.4L4 20l1.3-4a7.2 7.2 0 0 1-.8-3.4 7.6 7.6 0 0 1 8-7.5 7.6 7.6 0 0 1 7.5 6.3Z"/>',
    bag: '<path d="M5.5 8.5h13l-.9 11.2a1.5 1.5 0 0 1-1.5 1.3H7.9a1.5 1.5 0 0 1-1.5-1.3Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.7"/>',
    trash: '<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5"/>',
    sparkle: '<path d="M12 3.5 13.8 10 20.5 12l-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2Z"/>',
    glass: '<rect x="6" y="3.5" width="12" height="17" rx="1"/><path d="m9 8 3-3M9 13l6-6M12 16l3-3"/>',
    star: '<path d="m12 3.4 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.6l5.9-.9Z"/>',
    cart: '<path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  };

  function injectSprite() {
    if (document.getElementById("fh-sprite")) return;
    const sym = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("");
    const div = document.createElement("div");
    div.innerHTML = `<svg id="fh-sprite" class="svg-sprite" aria-hidden="true" focusable="false">${sym}</svg>`;
    document.body.prepend(div.firstChild);
  }

  /* ---------------------------------------------------------------- helpers */

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "ETB " + Math.round(Number(n) || 0).toLocaleString("en-US");
  const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function date(iso, withTime = false) {
    if (!iso) return "—";
    const d = new Date(iso);
    const s = `${MONTHS[d.getMonth()]} ${d.getDate()}`;
    if (!withTime) return s;
    return `${s}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  function ago(iso) {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 0) {
      const days = Math.round(-diff / 86400);
      return days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
    }
    if (diff < 60) return "just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    const d = Math.floor(diff / 86400);
    return d === 1 ? "yesterday" : d < 30 ? d + "d ago" : date(iso);
  }

  function badge(statusId) {
    const s = window.FH.STATUS[statusId];
    if (!s) return "";
    return `<span class="badge-s badge-s--${s.tone}"><i></i>${esc(s.label)}</span>`;
  }
  function payBadge(o) {
    const st = window.FH.payState(o);
    const map = { unpaid: ["Unpaid", "neutral"], processing: ["Processing", "info"], partial: ["Partially paid", "warn"], paid: ["Fully paid", "success"] };
    const [l, t] = map[st];
    return `<span class="badge-s badge-s--${t}"><i></i>${l}</span>`;
  }

  /* ---------------------------------------------------------------- door preview */

  let svgSeq = 0;
  function doorSvg(opts = {}) {
    const FH = window.FH;
    const id = "d" + ++svgSeq;
    const tpl = opts.template || "linea";
    const prod = FH.BY_SLUG[tpl] || FH.PRODUCTS[1];
    const c = FH.COLOR[opts.color] || FH.COLORS[0];
    const right = opts.opening !== "left";
    const dims = opts.dims;
    const arch = prod.arch;
    const W = 300, H = 400;
    const dx = 75, dy = 50, dw = 150, dh = 290;
    const top = dy, bottom = dy + dh;
    const doorPath = arch ? `M${dx} ${bottom} V${top + dw / 2} A${dw / 2} ${dw / 2} 0 0 1 ${dx + dw} ${top + dw / 2} V${bottom} Z` : `M${dx} ${top} H${dx + dw} V${bottom} H${dx} Z`;
    const frame = arch ? `M${dx - 10} ${bottom} V${top + dw / 2} A${dw / 2 + 10} ${dw / 2 + 10} 0 0 1 ${dx + dw + 10} ${top + dw / 2} V${bottom} Z` : `M${dx - 10} ${top - 10} H${dx + dw + 10} V${bottom} H${dx - 10} Z`;
    const glassFill = `url(#${id}g)`;
    let deco = "";
    switch (tpl) {
      case "arco": deco = `<rect x="${dx}" y="${top}" width="${dw}" height="130" fill="${glassFill}"/><path d="M150 ${top} V${bottom}" stroke="${c.s2}" stroke-width="3"/>`; break;
      case "linea": deco = `<path d="M118 ${top} V${bottom} M178 ${top} V${bottom}" stroke="${c.s2}" stroke-width="2.5" opacity=".55"/>`; break;
      case "vela": deco = `<rect x="${dx + 10}" y="${top + 10}" width="${dw - 20}" height="${dh - 20}" fill="${glassFill}" stroke="${c.s2}" stroke-width="6"/>`; break;
      case "nera": deco = Array.from({ length: 13 }, (_, i) => `<rect x="${dx}" y="${top + 12 + i * 21}" width="${dw - 28}" height="14" fill="${c.s2}" opacity=".5"/>`).join("") + `<rect x="${dx + dw - 24}" y="${top}" width="24" height="${dh}" fill="${glassFill}"/>`; break;
      case "lume": deco = `<rect x="${dx + 6}" y="${top + 6}" width="${dw - 12}" height="${dh - 12}" fill="${glassFill}"/><path d="M150 ${top} V${bottom}" stroke="#252b31" stroke-width="6"/><rect x="${dx}" y="${top}" width="${dw}" height="${dh}" fill="none" stroke="#252b31" stroke-width="6"/>`; break;
      case "terra": deco = `<circle cx="150" cy="${top + 120}" r="32" fill="${glassFill}" stroke="${c.s2}" stroke-width="6"/>`; break;
      case "onda": deco = Array.from({ length: 7 }, (_, i) => { const y = top + 80 + i * 30; return `<path d="M${dx + 8} ${y} Q ${dx + 45} ${y - 8} 150 ${y} T ${dx + dw - 8} ${y}" stroke="${c.s2}" stroke-width="3" opacity=".45" fill="none"/>`; }).join(""); break;
      default: deco = `<rect x="${dx + 25}" y="${top + 30}" width="${dw - 50}" height="110" fill="none" stroke="${c.s2}" stroke-width="4"/><rect x="${dx + 25}" y="${top + 170}" width="${dw - 50}" height="90" fill="none" stroke="${c.s2}" stroke-width="4"/>`;
    }
    if (opts.glass && !prod.glass) deco += `<rect x="${dx + 30}" y="${top + 24}" width="${dw - 60}" height="70" rx="4" fill="${glassFill}" stroke="${c.s2}" stroke-width="3"/>`;

    // handle on the opening side
    const hx = right ? dx + dw - 22 : dx + 22;
    const hy = top + dh * 0.53;
    let hw = `<rect x="${hx - 3}" y="${hy - 36}" width="6" height="72" rx="3" fill="url(#${id}b)"/>`;
    if (opts.key === "with") {
      const k = opts.keyType || "cylinder";
      const ky = hy + 50;
      if (k === "cylinder") hw += `<circle cx="${hx}" cy="${ky}" r="6" fill="url(#${id}b)"/><rect x="${hx - 1.2}" y="${ky - 2}" width="2.4" height="6" fill="#4a3520"/>`;
      if (k === "security") hw += `<circle cx="${hx}" cy="${ky}" r="6" fill="url(#${id}b)"/><circle cx="${hx}" cy="${hy - 52}" r="6" fill="url(#${id}b)"/><rect x="${hx - 1.2}" y="${ky - 2}" width="2.4" height="6" fill="#4a3520"/><rect x="${hx - 1.2}" y="${hy - 54}" width="2.4" height="6" fill="#4a3520"/>`;
      if (k === "keypad") hw += `<rect x="${hx - 9}" y="${hy - 88}" width="18" height="34" rx="3" fill="#1c2329"/>${[0, 1, 2].map((r) => [0, 1].map((cc) => `<circle cx="${hx - 3.5 + cc * 7}" cy="${hy - 80 + r * 8}" r="1.6" fill="#9fc2ff"/>`).join("")).join("")}`;
      if (k === "finger") hw += `<rect x="${hx - 9}" y="${hy - 88}" width="18" height="34" rx="9" fill="#1c2329"/><circle cx="${hx}" cy="${hy - 71}" r="5.5" fill="none" stroke="#9fc2ff" stroke-width="1.4"/><circle cx="${hx}" cy="${hy - 71}" r="2.6" fill="none" stroke="#9fc2ff" stroke-width="1.2"/>`;
    }
    // hinges on the other side + swing arc
    const hingeX = right ? dx + 1 : dx + dw - 5;
    const hinges = [top + 30, top + dh / 2, bottom - 40].map((y) => `<rect x="${hingeX}" y="${y}" width="4" height="22" rx="1.5" fill="#9a8a70"/>`).join("");
    const swing = right
      ? `<path d="M${dx} ${bottom + 4} A${dw} ${dw * 0.32} 0 0 0 ${dx + dw} ${bottom + 4}" stroke="#1f5fd1" stroke-dasharray="4 5" fill="none" opacity=".45"/>`
      : `<path d="M${dx + dw} ${bottom + 4} A${dw} ${dw * 0.32} 0 0 1 ${dx} ${bottom + 4}" stroke="#1f5fd1" stroke-dasharray="4 5" fill="none" opacity=".45"/>`;

    const dimMarks = dims
      ? `<g font-family="Bahnschrift, Segoe UI, sans-serif" font-size="11" fill="#1a2f50">
          <path d="M${dx} 22 H${dx + dw}" stroke="#1a2f50" stroke-width="1"/><path d="M${dx} 17 V27 M${dx + dw} 17 V27" stroke="#1a2f50"/>
          <rect x="${150 - 30}" y="13" width="60" height="17" rx="8.5" fill="#fff"/><text x="150" y="25" text-anchor="middle">${esc(dims.w)} cm</text>
          <path d="M${dx + dw + 30} ${top} V${bottom}" stroke="#1a2f50" stroke-width="1"/><path d="M${dx + dw + 25} ${top} H${dx + dw + 35} M${dx + dw + 25} ${bottom} H${dx + dw + 35}" stroke="#1a2f50"/>
          <rect x="${dx + dw + 8}" y="${(top + bottom) / 2 - 9}" width="44" height="18" rx="9" fill="#fff"/><text x="${dx + dw + 30}" y="${(top + bottom) / 2 + 4}" text-anchor="middle">${esc(dims.h)}</text>
        </g>`
      : "";

    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(prod.name)} door in ${esc(c.name)}">
      <defs>
        <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.s1}"/><stop offset="1" stop-color="${c.s2}"/></linearGradient>
        <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#896532"/><stop offset=".5" stop-color="#f0d8a3"/><stop offset="1" stop-color="#a37c43"/></linearGradient>
        <pattern id="${id}g" width="6" height="8" patternUnits="userSpaceOnUse"><rect width="6" height="8" fill="#c8d9e4"/><rect width="2" height="8" fill="#fff" opacity=".45"/></pattern>
        <clipPath id="${id}c"><path d="${doorPath}"/></clipPath>
      </defs>
      <rect width="${W}" height="${H}" fill="#eaf0f9"/>
      <rect y="${bottom}" width="${W}" height="${H - bottom}" fill="#c9d7ea"/>
      <path d="${frame}" fill="#f8fafd" stroke="#b8c7dc"/>
      <path d="${doorPath}" fill="url(#${id}f)"/>
      <g clip-path="url(#${id}c)">${deco}<path d="${doorPath}" fill="#fff" opacity=".06"/></g>
      ${hinges}${hw}${swing}${dimMarks}
    </svg>`;
  }

  /* ---------------------------------------------------------------- toast */

  function toast(msg, ic = "check") {
    let wrap = $("#fhToasts");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "fhToasts";
      wrap.className = "toast-wrap";
      wrap.setAttribute("aria-live", "polite");
      document.body.append(wrap);
    }
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`;
    wrap.append(t);
    setTimeout(() => { t.classList.add("is-out"); setTimeout(() => t.remove(), 320); }, 2600);
  }

  /* ---------------------------------------------------------------- modal */

  // fields: [{name, label, type: text|number|textarea|select|date|file|radio|money|static, options, value, required, hint, min, max}]
  function modal({ title, intro = "", fields = [], body = "", submit = "Save", tone = "primary", cancel = "Cancel", wide = false, grid = false, onSubmit, onOpen }) {
    return new Promise((resolve) => {
      const wrap = document.createElement("div");
      wrap.className = "fh-modal";
      wrap.innerHTML = `
        <div class="fh-modal__scrim" data-x></div>
        <form class="fh-modal__panel ${wide ? "is-wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}" novalidate>
          <div class="fh-modal__head"><h3>${esc(title)}</h3><button type="button" class="fh-icon-btn" data-x aria-label="Close">${icon("close")}</button></div>
          <div class="fh-modal__body ${grid ? "is-grid" : ""}">
            ${intro ? `<p class="fh-modal__intro">${intro}</p>` : ""}
            ${body}
            ${fields.map(fieldHtml).join("")}
          </div>
          <div class="fh-modal__foot">
            ${cancel ? `<button type="button" class="btn btn--soft" data-x>${esc(cancel)}</button>` : ""}
            ${submit ? `<button type="submit" class="btn ${tone === "danger" ? "btn--danger" : "btn--ink"}">${esc(submit)}</button>` : ""}
          </div>
        </form>`;
      document.body.append(wrap);
      document.body.classList.add("is-locked");
      const form = $("form", wrap);
      const close = (val) => {
        wrap.classList.add("is-out");
        setTimeout(() => { wrap.remove(); if (!$(".fh-modal")) document.body.classList.remove("is-locked"); }, 180);
        document.removeEventListener("keydown", onKey);
        resolve(val);
      };
      const onKey = (e) => { if (e.key === "Escape") close(null); };
      document.addEventListener("keydown", onKey);
      $$("[data-x]", wrap).forEach((b) => b.addEventListener("click", () => close(null)));
      bindUploads(wrap);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = {};
        let ok = true;
        fields.forEach((f) => {
          if (f.type === "static") return;
          const el = form.elements[f.name];
          if (!el) return;
          let v = f.type === "radio" ? form.querySelector(`[name="${f.name}"]:checked`)?.value : f.type === "file" ? Number(el.dataset.count || 0) : f.type === "checkbox" ? el.checked : el.value.trim();
          if (f.type === "money" || f.type === "number") v = v === "" ? "" : Number(String(v).replace(/[^\d.-]/g, ""));
          const box = el.closest?.(".fh-field") || form.querySelector(`[data-field="${f.name}"]`);
          let err = "";
          if (f.required && (v === "" || v == null || (f.type === "file" && !v))) err = f.type === "file" ? "Please upload at least one file." : "This field is required.";
          else if (f.validate) err = f.validate(v, data) || "";
          if (box) { box.classList.toggle("is-invalid", Boolean(err)); const m = box.querySelector(".fh-field__err"); if (m) m.textContent = err; }
          if (err) ok = false;
          data[f.name] = v;
        });
        if (!ok) { form.querySelector(".is-invalid input, .is-invalid textarea, .is-invalid select")?.focus(); return; }
        const btn = form.querySelector("[type=submit]");
        if (onSubmit) {
          btn.classList.add("is-loading");
          btn.disabled = true;
          const res = await onSubmit(data, form);
          btn.classList.remove("is-loading");
          btn.disabled = false;
          if (res === false) return;
        }
        close(data);
      });
      onOpen?.(wrap, close);
      setTimeout(() => form.querySelector("input:not([type=hidden]), textarea, select")?.focus(), 60);
    });
  }

  function fieldHtml(f) {
    const req = f.required ? "" : f.optional ? ' <span class="fh-opt">(optional)</span>' : "";
    const hint = f.hint ? `<small class="fh-field__hint">${f.hint}</small>` : "";
    const err = `<small class="fh-field__err"></small>`;
    const v = f.value ?? "";
    let control = "";
    switch (f.type) {
      case "static": return `<div class="fh-field fh-field--static"><span class="fh-label">${esc(f.label)}</span><div>${f.value}</div></div>`;
      case "textarea": control = `<textarea name="${f.name}" rows="${f.rows || 3}" placeholder="${esc(f.placeholder || "")}">${esc(v)}</textarea>`; break;
      case "select": control = `<div class="fh-select"><select name="${f.name}">${f.options.map((o) => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? "selected" : ""}>${esc(lab)}</option>`; }).join("")}</select>${icon("chevron")}</div>`; break;
      case "radio": return `<fieldset class="fh-field" data-field="${f.name}"><legend class="fh-label">${esc(f.label)}${req}</legend><div class="fh-radio-cards">${f.options.map((o, i) => { const [val, lab, sub] = Array.isArray(o) ? o : [o, o]; return `<label class="fh-radio-card"><input type="radio" name="${f.name}" value="${esc(val)}" ${String(val) === String(v) || (!v && i === 0) ? "checked" : ""}><span><b>${esc(lab)}</b>${sub ? `<small>${sub}</small>` : ""}</span></label>`; }).join("")}</div>${hint}${err}</fieldset>`;
      case "file": control = `<div class="fh-upload" data-upload data-max="${f.max || 20}"><input type="file" name="${f.name}" accept="${f.accept || "image/*"}" ${f.multiple === false ? "" : "multiple"} hidden><button type="button" class="fh-upload__drop" data-pick>${icon("upload")}<b>${esc(f.cta || "Upload images")}</b><small>${esc(f.sub || "PNG or JPG · up to " + (f.max || 20) + " files")}</small></button><div class="fh-upload__list"></div></div>`; break;
      case "checkbox": return `<label class="fh-check"><input type="checkbox" name="${f.name}" ${v ? "checked" : ""}><span class="fh-check__box">${icon("check")}</span><span>${esc(f.label)}</span></label>`;
      case "money": control = `<div class="fh-input-affix"><span>ETB</span><input name="${f.name}" inputmode="numeric" value="${v === "" ? "" : Number(v).toLocaleString("en-US")}" data-money></div>`; break;
      default: control = `<input name="${f.name}" type="${f.type || "text"}" value="${esc(v)}" placeholder="${esc(f.placeholder || "")}" ${f.min != null ? `min="${f.min}"` : ""} ${f.max != null ? `max="${f.max}"` : ""} ${f.step ? `step="${f.step}"` : ""}>`;
    }
    return `<label class="fh-field" data-field="${f.name}"><span class="fh-label">${esc(f.label)}${req}</span>${control}${hint}${err}</label>`;
  }

  // simulated uploads with local previews + progress
  function bindUploads(root) {
    $$("[data-money]", root).forEach((inp) => inp.addEventListener("input", () => {
      const n = inp.value.replace(/[^\d]/g, "");
      inp.value = n ? Number(n).toLocaleString("en-US") : "";
    }));
    $$("[data-upload]", root).forEach((box) => {
      const input = $("input[type=file]", box);
      const list = $(".fh-upload__list", box);
      const max = Number(box.dataset.max) || 20;
      let count = 0;
      $("[data-pick]", box).addEventListener("click", () => input.click());
      input.addEventListener("change", () => {
        const files = Array.from(input.files || []);
        const room = max - count;
        if (files.length > room) toast(`Only ${max} files allowed — ${files.length - room} skipped`, "alert");
        files.slice(0, room).forEach((file) => {
          count++;
          input.dataset.count = count;
          box.dataset.count = count;
          const item = document.createElement("div");
          item.className = "fh-upload__item is-loading";
          const url = URL.createObjectURL(file);
          item.innerHTML = `<img src="${url}" alt=""><span class="fh-upload__bar"><i></i></span><button type="button" aria-label="Remove">${icon("close")}</button>`;
          list.append(item);
          requestAnimationFrame(() => item.querySelector(".fh-upload__bar i").style.width = "100%");
          setTimeout(() => item.classList.remove("is-loading"), 900);
          item.querySelector("button").addEventListener("click", () => { item.remove(); count--; input.dataset.count = count; box.dataset.count = count; box.dispatchEvent(new Event("uploadchange")); });
          box.dispatchEvent(new Event("uploadchange"));
        });
        input.value = "";
      });
    });
  }

  function confirmDialog({ title, text, ok = "Confirm", tone = "primary" }) {
    return modal({ title, intro: text, submit: ok, tone }).then((r) => r !== null);
  }

  function otp({ amount, phone = "+251 9•• ••• 567", label = "Confirm payment" }) {
    return modal({
      title: label,
      intro: amount ? `Enter the 6-digit code sent to <b>${esc(phone)}</b> to confirm <b>${money(amount)}</b>.` : `Enter the 6-digit code sent to <b>${esc(phone)}</b>.`,
      body: `<div class="fh-otp" data-field="otp">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" ${i === 0 ? 'autocomplete="one-time-code"' : ""} aria-label="Digit ${i + 1}" data-otp="${i}">`).join("")}</div>
             <small class="fh-otp__hint">${icon("info")} Demo code: <b>123456</b> · <button type="button" class="fh-link" data-resend>Resend code</button></small>
             <small class="fh-field__err fh-otp__err"></small>`,
      submit: amount ? "Verify & confirm" : "Verify",
      onOpen(wrap) {
        const boxes = $$("[data-otp]", wrap);
        boxes.forEach((b, i) => {
          b.addEventListener("input", () => {
            const digits = b.value.replace(/\D/g, "");
            if (digits.length > 1) { digits.slice(0, 6 - i).split("").forEach((dg, j) => (boxes[i + j].value = dg)); boxes[Math.min(i + digits.length, 5)].focus(); return; }
            b.value = digits;
            if (b.value && boxes[i + 1]) boxes[i + 1].focus();
          });
          b.addEventListener("keydown", (e) => {
            if (/^\d$/.test(e.key)) { e.preventDefault(); b.value = e.key; $(".fh-otp", wrap).classList.remove("is-invalid"); if (boxes[i + 1]) boxes[i + 1].focus(); return; }
            if (e.key === "Backspace" && !b.value && boxes[i - 1]) { e.preventDefault(); boxes[i - 1].value = ""; boxes[i - 1].focus(); }
            if (e.key === "ArrowLeft" && boxes[i - 1]) boxes[i - 1].focus();
            if (e.key === "ArrowRight" && boxes[i + 1]) boxes[i + 1].focus();
          });
          b.addEventListener("paste", (e) => { const t = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6); if (t.length) { e.preventDefault(); boxes.forEach((x, j) => (x.value = t[j] || "")); boxes[Math.min(t.length, 5)].focus(); } });
        });
        $("[data-resend]", wrap).addEventListener("click", () => toast("New code sent", "send"));
      },
      onSubmit(_, form) {
        const code = $$("[data-otp]", form).map((b) => b.value).join("");
        const err = $(".fh-otp__err", form);
        const box = $(".fh-otp", form);
        if (code !== "123456") {
          err.textContent = code.length < 6 ? "Enter all 6 digits." : "That code is not correct. Try 123456.";
          box.classList.add("is-invalid");
          return false;
        }
        return new Promise((r) => setTimeout(() => r(true), 700));
      },
    }).then((r) => r !== null);
  }

  function initials(name) { return String(name).split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase(); }

  window.UI = { ICONS, injectSprite, $, $$, esc, money, icon, date, ago, badge, payBadge, doorSvg, toast, modal, confirm: confirmDialog, otp, bindUploads, initials, fieldHtml };
  injectSprite();
})();
