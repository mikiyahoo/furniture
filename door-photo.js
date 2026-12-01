/* ==========================================================================
   Door photo with a colour tint.
   Each door has one photo (assets/doors/<slug>.jpg, 9:16). To preview another
   colour, a layer in that colour is laid over the door leaf only and blended
   with mix-blend-mode: multiply, so the wood grain, shadows and hardware show
   through. Walls, floor and props stay untouched.
   Used by the storefront (app.js) and the order wizard / portal (ui.js).
   ========================================================================== */

(() => {
  "use strict";

  // Door leaf position in each photo, in % of the image, measured from the photos.
  //   box:  [left, top, width, height]
  //   arch: vertical radius of a semicircular top, in % of the box height
  //   poly: clip-path polygon for doors shot at an angle (replaces box)
  const BOX = {
    arco: { box: [26.5, 10.5, 54, 69.5], arch: 21.8 },
    linea: { box: [30.5, 8.5, 42, 71.5] },
    vela: { poly: "26.5% 3.8%, 69% 3.8%, 66% 84%, 26.5% 81.5%" },
    nera: { box: [22, 16, 39, 56.5] },
    lume: { box: [20.5, 9.5, 41, 65.5] },
    terra: { box: [28, 15, 43, 63], arch: 19 },
    onda: { box: [26.5, 11.2, 45.5, 69.3] },
    mesa: { box: [29.5, 12.5, 41.5, 61.5] },
  };

  // Base colour of each photo, so picking the photo's own colour shows it untinted.
  const NATIVE = { arco: "oak", linea: "walnut", vela: "bronze", nera: "black", lume: "graphite", terra: "clay", onda: "ash", mesa: "bone" };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /**
   * @param {string} slug     door photo to use
   * @param {object} [o]
   * @param {string} [o.tint] CSS colour to multiply over the door leaf
   * @param {string} [o.colorId] colour id; no tint when it is the photo's own colour
   * @param {string} [o.alt]
   * @param {boolean} [o.eager]
   * @param {string} [o.extra] extra HTML placed inside (labels, badges)
   * @param {string} [o.cls]
   */
  function html(slug, o = {}) {
    const shape = BOX[slug] || BOX.linea;
    const native = o.colorId && NATIVE[slug] === o.colorId;
    let style;
    if (shape.poly) {
      style = `inset:0;clip-path:polygon(${shape.poly})`;
    } else {
      const [l, t, w, h] = shape.box;
      style = `left:${l}%;top:${t}%;width:${w}%;height:${h}%`;
      if (shape.arch) style += `;border-radius:50% 50% 2px 2px / ${shape.arch}% ${shape.arch}% 2px 2px`;
    }
    const tint = o.tint && !native ? `<i class="dp-tint" style="${style};--tint:${o.tint}"></i>` : "";
    return `<span class="door-photo ${o.cls || ""}"><span class="dp-frame"><img src="assets/doors/${esc(slug)}.jpg" alt="${esc(o.alt || "")}" loading="${o.eager ? "eager" : "lazy"}">${tint}</span>${o.extra || ""}</span>`;
  }

  window.DoorPhoto = { BOX, NATIVE, html };
})();
