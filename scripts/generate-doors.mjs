/**
 * PORTE — original door scene generator.
 * Produces tall 9:16 vignettes used by both the desktop catalogue and mobile feed.
 * Run: node scripts/generate-doors.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "assets", "doors");
mkdirSync(OUT, { recursive: true });

const W = 1080;
const H = 1920;

const PALETTE = {
  brass: ["#8a6636", "#c9a568", "#f1ddb2", "#b0884f"],
  blackSteel: ["#161514", "#3a3733", "#57524b"],
  glass: ["#aebdb4", "#e8eee7", "#7f948c"],
  bone: ["#d8cfc0", "#f4eee2", "#c8bca9"],
  clay: ["#a75439", "#c67b5c", "#e0a888"],
  oak: ["#a97b47", "#d1a870", "#e7c795"],
  walnut: ["#4a3123", "#7a5238", "#9c7050"],
  ash: ["#c2a77f", "#e0cda9", "#f0e2c8"],
  blackOak: ["#1c1a18", "#37322c", "#4d463d"],
};

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/* ------------------------------------------------------------------ */
/* primitives                                                          */
/* ------------------------------------------------------------------ */

function defs({ wall = "#E9E0D2", floor = "#B89468" } = {}) {
  const brassStops = PALETTE.brass
    .map((c, i) => `<stop offset="${(i / (PALETTE.brass.length - 1)) * 100}%" stop-color="${c}"/>`)
    .join("");

  return `
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${wall}"/>
      <stop offset="58%" stop-color="${wall}"/>
      <stop offset="100%" stop-color="#b9a78f"/>
    </linearGradient>
    <radialGradient id="wallGlow" cx="30%" cy="20%" r="75%">
      <stop offset="0%" stop-color="#fff8e9" stop-opacity=".9"/>
      <stop offset="55%" stop-color="#fff3dd" stop-opacity=".18"/>
      <stop offset="100%" stop-color="#3d2d1d" stop-opacity=".28"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${floor}"/>
      <stop offset="60%" stop-color="#9d7a51"/>
      <stop offset="100%" stop-color="#80603e"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0">${brassStops}</linearGradient>
    <linearGradient id="brassV" x1="0" y1="0" x2="0" y2="1">${brassStops}</linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dbe6df" stop-opacity=".92"/>
      <stop offset="42%" stop-color="#9fb5ab" stop-opacity=".78"/>
      <stop offset="68%" stop-color="#e9eee6" stop-opacity=".9"/>
      <stop offset="100%" stop-color="#7f978d" stop-opacity=".82"/>
    </linearGradient>
    <linearGradient id="glassDeep" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f3efe2" stop-opacity=".7"/>
      <stop offset="55%" stop-color="#8e9e92" stop-opacity=".42"/>
      <stop offset="100%" stop-color="#5b6a60" stop-opacity=".62"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".55"/>
      <stop offset="18%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="66%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="84%" stop-color="#ffffff" stop-opacity=".22"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="46%" r="72%">
      <stop offset="60%" stop-color="#241a12" stop-opacity="0"/>
      <stop offset="100%" stop-color="#241a12" stop-opacity=".34"/>
    </radialGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="22"/>
    </filter>
    <filter id="softSmall" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
    <filter id="drop" x="-30%" y="-30%" width="170%" height="170%">
      <feDropShadow dx="16" dy="22" stdDeviation="18" flood-color="#2b1c0f" flood-opacity=".32"/>
    </filter>
    <filter id="shadowOnly" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="20" dy="16" stdDeviation="20" flood-color="#2b1c0f" flood-opacity=".38"/>
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" seed="11"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer>
    </filter>
    <filter id="plaster" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="21"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope=".34"/></feComponentTransfer>
      <feBlend in="SourceGraphic" mode="multiply"/>
    </filter>
    <pattern id="planks" width="1080" height="88" patternUnits="userSpaceOnUse">
      <rect width="1080" height="88" fill="none"/>
      <line x1="0" y1="87.5" x2="1080" y2="87.5" stroke="#4e3823" stroke-opacity=".22" stroke-width="1.5"/>
      <line x1="180" y1="0" x2="180" y2="88" stroke="#4e3823" stroke-opacity=".12" stroke-width="1"/>
      <line x1="710" y1="0" x2="710" y2="88" stroke="#4e3823" stroke-opacity=".1" stroke-width="1"/>
    </pattern>
  </defs>`;
}

function grainLayer(opacity = 0.16) {
  return `<rect width="${W}" height="${H}" fill="#8c7f6a" filter="url(#grain)" opacity="${opacity}" style="mix-blend-mode:overlay"/>`;
}

function sceneShell({ wall, floor, body, props = "", accent = "warm", overlay = "" }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img">
${defs({ wall, floor })}
  <!-- room -->
  <rect width="${W}" height="${H}" fill="url(#wall)"/>
  <rect width="${W}" height="${H}" fill="url(#wallGlow)"/>
  <rect width="${W}" height="${H}" fill="#b6a48d" filter="url(#plaster)" opacity=".22" style="mix-blend-mode:multiply"/>
  <path d="M0 0 L660 0 L300 1180 L0 1260 Z" fill="#fff6e2" opacity=".2" filter="url(#soft)"/>
  <path d="M840 0 L1080 0 L1080 900 L940 980 Z" fill="#2e2116" opacity=".1" filter="url(#soft)"/>

  <!-- skirting / floor -->
  <rect y="1612" width="${W}" height="22" fill="#eee5d5"/>
  <rect y="1632" width="${W}" height="10" fill="#6d5132" opacity=".22"/>
  <rect y="1638" width="${W}" height="${H - 1638}" fill="url(#floor)"/>
  <rect y="1638" width="${W}" height="${H - 1638}" fill="url(#planks)" opacity=".8"/>
  <path d="M0 1648 L1080 1648 L1080 1920 L0 1920 Z" fill="#f6e7ce" opacity=".08"/>

  ${props}
  ${body}
  ${overlay}

  <!-- atmosphere -->
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
  <path d="M0 0 L1080 0 L1080 300 L0 520 Z" fill="#fff4de" opacity=".1"/>
  ${grainLayer()}
</svg>`;
}

function woodTexture({ x, y, w, h, base, dark, seed = 1, vertical = true }) {
  const lines = [];
  const count = Math.round((vertical ? w : h) / 26);
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const jitter = Math.sin(i * 12.9898 + seed) * 5;
    if (vertical) {
      const lx = x + t * w + jitter;
      lines.push(
        `<path d="M${lx.toFixed(1)} ${y} C ${(lx + 4).toFixed(1)} ${y + h * 0.28}, ${(lx - 5).toFixed(1)} ${y + h * 0.62}, ${(lx + 2).toFixed(1)} ${y + h}" stroke="${dark}" stroke-opacity="${(0.05 + (i % 4) * 0.012).toFixed(3)}" stroke-width="${i % 5 === 0 ? 2.2 : 1}" fill="none"/>`
      );
    } else {
      const ly = y + t * h + jitter;
      lines.push(
        `<path d="M${x} ${ly.toFixed(1)} C ${x + w * 0.3} ${(ly + 5).toFixed(1)}, ${x + w * 0.68} ${(ly - 5).toFixed(1)}, ${x + w} ${(ly + 2).toFixed(1)}" stroke="${dark}" stroke-opacity=".07" stroke-width="1.2" fill="none"/>`
      );
    }
  }
  return `<g>${lines.join("")}</g>`;
}

function brassPull({ x, y, w = 16, h = 320, vertical = true, tone = "brass" }) {
  if (!vertical) return "";
  return `<g>
    <rect x="${x + 5}" y="${y + 8}" width="${w}" height="${h}" rx="${w / 2}" fill="#2a1b0c" opacity=".28" filter="url(#softSmall)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="url(#brassV)"/>
    <rect x="${x + w * 0.28}" y="${y + 10}" width="${w * 0.18}" height="${h - 20}" rx="${w * 0.09}" fill="#fff4d6" opacity=".55"/>
    <circle cx="${x + w / 2}" cy="${y + 26}" r="${w * 0.42}" fill="#6e4d24" opacity=".5"/>
    <circle cx="${x + w / 2}" cy="${y + h - 26}" r="${w * 0.42}" fill="#6e4d24" opacity=".5"/>
  </g>`;
}

function lever({ x, y, flip = 1, metal = "#2c2a26" }) {
  return `<g transform="translate(${x} ${y}) scale(${flip} 1)">
    <circle r="19" fill="${metal}"/>
    <circle r="12" fill="#8e8a80" opacity=".55"/>
    <rect x="-2" y="-7" width="112" height="14" rx="7" fill="${metal}"/>
    <rect x="84" y="-7" width="34" height="14" rx="7" fill="#6e6960"/>
    <path d="M-6 -10 A 20 20 0 0 1 -6 10" stroke="#f1e6cf" stroke-opacity=".5" stroke-width="2" fill="none"/>
  </g>`;
}

function knob({ x, y, r = 20, metal = "#b08a4f" }) {
  return `<g>
    <circle cx="${x + 4}" cy="${y + 5}" r="${r}" fill="#2a1b0c" opacity=".3" filter="url(#softSmall)"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#brass)"/>
    <circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.45}" fill="#fff1ce" opacity=".55"/>
    <circle cx="${x}" cy="${y}" r="${r * 1.55}" fill="none" stroke="${metal}" stroke-opacity=".35" stroke-width="2"/>
  </g>`;
}

function flutedGlass({ clip, x, y, w, h, tone = "glass", opacity = 1 }) {
  const step = 13;
  const flutes = [];
  for (let fx = x; fx < x + w; fx += step) {
    flutes.push(
      `<rect x="${fx}" y="${y}" width="${step - 2}" height="${h}" fill="#ffffff" opacity="${(0.03 + ((fx / step) % 3) * 0.02).toFixed(3)}"/>`
    );
    flutes.push(
      `<rect x="${fx + 1}" y="${y}" width="2" height="${h}" fill="#33463d" opacity=".1"/>`
    );
  }
  return `<g clip-path="url(#${clip})" opacity="${opacity}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${tone})"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#glassDeep)" opacity=".35"/>
    ${flutes.join("")}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sheen)" opacity=".8"/>
  </g>`;
}

function floorShadow({ cx = 540, cy = 1650, rx = 360, ry = 46, opacity = 0.32 }) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2e1f10" opacity="${opacity}" filter="url(#soft)"/>`;
}

function rug() {
  return `<g opacity=".9">
    <path d="M170 1680 L910 1680 L980 1850 L110 1850 Z" fill="#d9c8ae"/>
    <path d="M170 1680 L910 1680 L980 1850 L110 1850 Z" fill="none" stroke="#b59c7c" stroke-width="6"/>
    <path d="M205 1700 L875 1700 L925 1828 L152 1828 Z" fill="none" stroke="#c3ad8f" stroke-width="2" stroke-dasharray="10 8"/>
    ${Array.from({ length: 20 }, (_, i) => `<line x1="${190 + i * 38}" y1="1850" x2="${190 + i * 38}" y2="1885" stroke="#e6d7c0" stroke-width="3" opacity=".7"/>`).join("")}
  </g>`;
}

/* props */
function consoleWithVase({ x = 872, y = 1050, tone = "#6d4b32" }) {
  return `<g>
    <ellipse cx="${x + 88}" cy="1640" rx="120" ry="18" fill="#2e1f10" opacity=".2" filter="url(#soft)"/>
    <rect x="${x}" y="${y}" width="178" height="15" rx="3" fill="${tone}"/>
    <rect x="${x + 4}" y="${y + 15}" width="170" height="8" fill="#000" opacity=".14"/>
    <rect x="${x + 18}" y="${y + 22}" width="10" height="${1620 - y - 22}" fill="${tone}"/>
    <rect x="${x + 150}" y="${y + 22}" width="10" height="${1620 - y - 22}" fill="${tone}"/>
    <path d="M${x + 88} ${y + 4} c -6 -48 22 -78 22 -118 c 18 44 20 88 -4 118 Z" fill="#6f7a5d" opacity=".9"/>
    <path d="M${x + 88} ${y + 4} c -30 -34 -54 -32 -66 -60 c 34 4 56 24 66 60 Z" fill="#7d896a" opacity=".9"/>
    <path d="M${x + 78} ${y} h 22 l -4 44 h -14 Z" fill="#d8cbb8"/>
    <ellipse cx="${x + 89}" cy="${y + 50}" rx="21" ry="8" fill="#b9a88f"/>
    <rect x="${x + 58}" y="${y - 58}" width="58" height="34" rx="2" fill="#c9b79c"/>
    <rect x="${x + 58}" y="${y - 58}" width="58" height="6" fill="#e7dccb"/>
    <ellipse cx="${x + 120}" cy="${y - 26}" rx="26" ry="9" fill="#bfae96"/>
    <path d="M${x + 120} ${y - 28} l -2 -60" stroke="#8d7b62" stroke-width="2"/>
    <circle cx="${x + 116}" cy="${y - 92}" r="10" fill="#e4d8c5"/>
  </g>`;
}

function oliveTree({ x = 108, base = 1620, scale = 1 }) {
  return `<g transform="translate(${x} ${base}) scale(${scale})">
    <ellipse cx="0" cy="4" rx="100" ry="16" fill="#2e1f10" opacity=".25" filter="url(#soft)"/>
    <path d="M-46 0 h92 l-12 -150 h-68 Z" fill="#b9a082"/>
    <path d="M-46 0 h92 l-4 -22 h-84 Z" fill="#9c8064"/>
    <path d="M0 -140 C -8 -260 24 -320 6 -430" stroke="#5b4a35" stroke-width="10" fill="none"/>
    <path d="M0 -220 C -40 -250 -56 -300 -90 -318" stroke="#5b4a35" stroke-width="6" fill="none"/>
    <path d="M4 -300 C 44 -318 58 -360 88 -378" stroke="#5b4a35" stroke-width="5" fill="none"/>
    ${[
      [-90, -318, 48, -28],
      [-58, -268, 42, -12],
      [-16, -390, 52, -34],
      [26, -342, 48, 18],
      [74, -378, 54, 28],
      [48, -240, 40, 12],
      [-22, -214, 46, -8],
      [8, -470, 40, -8],
    ]
      .map(
        ([lx, ly, lw, rot]) =>
          `<ellipse cx="${lx}" cy="${ly}" rx="${lw / 2}" ry="9" fill="#6f7a5c" opacity=".9" transform="rotate(${rot} ${lx} ${ly})"/>`
      )
      .join("")}
  </g>`;
}

function stool({ x = 886, y = 1480 }) {
  return `<g>
    <ellipse cx="${x + 60}" cy="1642" rx="86" ry="14" fill="#2e1f10" opacity=".22" filter="url(#soft)"/>
    <rect x="${x}" y="${y}" width="132" height="12" rx="6" fill="#9a744c"/>
    <path d="M${x + 14} ${y + 12} l 12 140 M${x + 116} ${y + 12} l -12 140" stroke="#84613e" stroke-width="8"/>
    <path d="M${x + 40} ${y - 3} h 44 l 14 12 h -60 Z" fill="#e7ddcb"/>
    <rect x="${x + 48}" y="${y - 16}" width="30" height="14" fill="#c9b48f"/>
  </g>`;
}

function clayUrn({ cx = 940, base = 1620, h = 240 }) {
  return `<g>
    <ellipse cx="${cx}" cy="${base + 4}" rx="72" ry="14" fill="#2e1f10" opacity=".24" filter="url(#soft)"/>
    <path d="M${cx - 46} ${base - h} C ${cx - 84} ${base - h * 0.62}, ${cx - 70} ${base - 34}, ${cx - 30} ${base} H ${cx + 30} C ${cx + 70} ${base - 34}, ${cx + 84} ${base - h * 0.62}, ${cx + 46} ${base - h} Z" fill="url(#brass)" opacity=".55"/>
    <path d="M${cx - 46} ${base - h} C ${cx - 84} ${base - h * 0.62}, ${cx - 70} ${base - 34}, ${cx - 30} ${base} H ${cx + 30} C ${cx + 70} ${base - 34}, ${cx + 84} ${base - h * 0.62}, ${cx + 46} ${base - h} Z" fill="#a85f43" opacity=".5"/>
    <ellipse cx="${cx}" cy="${base - h}" rx="46" ry="10" fill="#7d422e"/>
    <path d="M${cx} ${base - h} C ${cx - 10} ${base - h - 90}, ${cx + 46} ${base - h - 120}, ${cx + 30} ${base - h - 210}" stroke="#6c5c43" stroke-width="3" fill="none"/>
    <path d="M${cx - 8} ${base - h} C ${cx - 60} ${base - h - 80}, ${cx - 50} ${base - h - 150}, ${cx - 70} ${base - h - 210}" stroke="#6c5c43" stroke-width="2" fill="none"/>
  </g>`;
}

/* ------------------------------------------------------------------ */
/* doors                                                               */
/* ------------------------------------------------------------------ */

function arco() {
  const shell = (inner) => `<g>${inner}</g>`;
  return `<g filter="url(#shadowOnly)">
    <path d="M250 1620 V520 A290 290 0 0 1 830 520 V1620" fill="#d6c6b0"/>
  </g>
  <path d="M250 1620 V520 A290 290 0 0 1 830 520 V1620" fill="none" stroke="#dbcbb5" stroke-width="42"/>
  <path d="M250 1620 V520 A290 290 0 0 1 830 520 V1620" fill="none" stroke="#a98f72" stroke-width="4" opacity=".5"/>
  <path d="M277 1620 V523 A263 263 0 0 1 803 523 V1620" fill="none" stroke="#6b5238" stroke-width="7" opacity=".55"/>
  <path d="M288 1620 V526 A252 252 0 0 1 792 526 V1620" fill="none" stroke="#4a3624" stroke-width="3" opacity=".35"/>
  <clipPath id="arcoLeafL"><path d="M294 1620 V526 A246 246 0 0 1 540 280 L540 1620 Z"/></clipPath>
  <clipPath id="arcoLeafR"><path d="M540 280 A246 246 0 0 1 786 526 L786 1620 L540 1620 Z"/></clipPath>
  <clipPath id="arcoGlassL"><path d="M294 1620 V526 A246 246 0 0 1 540 280 L540 1620 Z"/></clipPath>
  <clipPath id="arcoGlassR"><path d="M540 280 A246 246 0 0 1 786 526 L786 1620 L540 1620 Z"/></clipPath>
  <g filter="url(#drop)">
    <g clip-path="url(#arcoLeafL)">
      <rect x="294" y="280" width="246" height="1340" fill="#c49a65"/>
      <rect x="294" y="280" width="246" height="1340" fill="url(#sheen)" opacity=".28"/>
      ${woodTexture({ x: 294, y: 280, w: 246, h: 1340, base: "#c49a65", dark: "#7d5a33", seed: 4 })}
      <rect x="294" y="1090" width="246" height="530" fill="url(#brassV)" opacity="0" />
    </g>
    <g clip-path="url(#arcoLeafR)">
      <rect x="540" y="280" width="246" height="1340" fill="#bd9260"/>
      <rect x="540" y="280" width="246" height="1340" fill="url(#sheen)" opacity=".22"/>
      ${woodTexture({ x: 540, y: 280, w: 246, h: 1340, base: "#bd9260", dark: "#7d5a33", seed: 9 })}
    </g>
    ${flutedGlass({ clip: "arcoGlassL", x: 294, y: 500, w: 246, h: 560, opacity: 0.92 })}
    ${flutedGlass({ clip: "arcoGlassR", x: 540, y: 500, w: 246, h: 560, opacity: 0.92 })}
    <!-- rails -->
    <rect x="294" y="1048" width="492" height="17" fill="#a97c4a"/>
    <rect x="294" y="1065" width="492" height="5" fill="#6b4b2a" opacity=".5"/>
    <rect x="530" y="280" width="8" height="1340" fill="#5d4328" opacity=".6"/>
    <rect x="294" y="1570" width="492" height="50" fill="#b48754"/>
    <rect x="294" y="1570" width="492" height="6" fill="#dfb982"/>
    <!-- pulls -->
    ${brassPull({ x: 488, y: 1170, w: 15, h: 300 })}
    ${brassPull({ x: 573, y: 1170, w: 15, h: 300 })}
  </g>
  <rect x="286" y="1608" width="516" height="12" fill="url(#brass)" opacity=".8"/>
  <g opacity=".55" filter="url(#softSmall)">
    <path d="M294 526 A246 246 0 0 1 540 280 L540 292 A234 234 0 0 0 306 526 Z" fill="#fff3d8"/>
  </g>`;
}

function linea() {
  return `<g>
  <g filter="url(#shadowOnly)"><rect x="272" y="250" width="556" height="1378" fill="#3a281c"/></g>
  <rect x="258" y="226" width="576" height="1402" fill="#221a14"/>
  <rect x="272" y="240" width="548" height="1380" fill="#2f241b"/>
  ${woodTexture({ x: 292, y: 264, w: 508, h: 1332, base: "#6b4730", dark: "#2f1d12", seed: 14 })}
  <g filter="url(#drop)">
    <rect x="292" y="264" width="508" height="1332" rx="2" fill="#6f4a31"/>
    <rect x="292" y="264" width="508" height="1332" rx="2" fill="url(#sheen)" opacity=".22"/>
    ${woodTexture({ x: 292, y: 264, w: 508, h: 1332, base: "#6f4a31", dark: "#33200f", seed: 22 })}
    <rect x="427" y="264" width="4" height="1332" fill="#24160d" opacity=".65"/>
    <rect x="431" y="264" width="2" height="1332" fill="#b98e63" opacity=".25"/>
    <rect x="656" y="264" width="3" height="1332" fill="#24160d" opacity=".55"/>
    <rect x="659" y="264" width="2" height="1332" fill="#b98e63" opacity=".2"/>
    <rect x="292" y="1516" width="508" height="4" fill="#2a1a0f" opacity=".5"/>
    ${brassPull({ x: 738, y: 960, w: 17, h: 430 })}
    ${lever({ x: 426, y: 1180, flip: -1, metal: "#1c1b19" })}
  </g>
  <rect x="276" y="1630" width="540" height="9" fill="#2a211a"/>
  <path d="M292 264 h508" stroke="#c49a6f" stroke-width="2" opacity=".35"/>
  <ellipse cx="546" cy="1642" rx="330" ry="30" fill="#2b1c0e" opacity=".28" filter="url(#soft)"/>
</g>`;
}

function vela() {
  return `<g>
  <g filter="url(#shadowOnly)"><rect x="252" y="232" width="576" height="1400" fill="#2b2722"/></g>
  <rect x="236" y="216" width="608" height="1416" fill="#1a1816"/>
  <rect x="252" y="232" width="576" height="1400" fill="#302b25"/>
  <g filter="url(#drop)">
    <rect x="268" y="248" width="544" height="1368" fill="url(#glassDeep)"/>
    <rect x="268" y="248" width="544" height="1368" fill="#8ba095" opacity=".28"/>
    <clipPath id="velaGlass"><rect x="268" y="248" width="544" height="1368"/></clipPath>
    ${flutedGlass({ clip: "velaGlass", x: 268, y: 248, w: 544, h: 1368, opacity: 0.86 })}
    <!-- reflected room behind glass -->
    <g clip-path="url(#velaGlass)" opacity=".3">
      <rect x="300" y="760" width="240" height="620" fill="#e8dcc6"/>
      <rect x="600" y="620" width="160" height="760" fill="#f4e8d1"/>
      <ellipse cx="620" cy="740" rx="70" ry="90" fill="#fff3d0" filter="url(#soft)"/>
      <path d="M320 1380 h 430 v 240 h -430 Z" fill="#a88a62"/>
    </g>
    <!-- bronze frame -->
    <rect x="268" y="248" width="26" height="1368" fill="#5d4930"/>
    <rect x="786" y="248" width="26" height="1368" fill="#5d4930"/>
    <rect x="268" y="248" width="544" height="26" fill="#5d4930"/>
    <rect x="268" y="1590" width="544" height="26" fill="#5d4930"/>
    <rect x="524" y="248" width="14" height="1368" fill="#4b3b27"/>
    <rect x="268" y="248" width="6" height="1368" fill="#a98a5e" opacity=".4"/>
    <rect x="790" y="248" width="6" height="1368" fill="#241d15" opacity=".5"/>
    <!-- pivot hardware -->
    <rect x="744" y="930" width="22" height="460" rx="11" fill="url(#brassV)"/>
    <circle cx="755" cy="940" r="15" fill="#8a6b40"/>
    <circle cx="755" cy="1380" r="15" fill="#8a6b40"/>
  </g>
  <rect x="252" y="1628" width="576" height="12" fill="#3b3128"/>
  <ellipse cx="546" cy="1645" rx="330" ry="34" fill="#2b1c0e" opacity=".3" filter="url(#soft)"/>
</g>`;
}

function nera() {
  const slats = [];
  for (let y = 300; y < 1560; y += 64) {
    slats.push(`<rect x="212" y="${y}" width="600" height="54" fill="#2f2b25"/>
      <rect x="212" y="${y}" width="600" height="4" fill="#786c5b" opacity=".52"/>
      <rect x="212" y="${y + 50}" width="600" height="4" fill="#0c0b0a" opacity=".8"/>`);
  }
  return `<g>
  <g filter="url(#shadowOnly)"><rect x="170" y="214" width="800" height="1420" fill="#271f17"/></g>
  <rect x="156" y="200" width="828" height="1432" fill="#171512"/>
  <rect x="176" y="220" width="792" height="1406" fill="#2a2621"/>
  <g filter="url(#drop)">
    <rect x="196" y="244" width="626" height="1372" fill="#211e1a"/>
    ${slats.join("")}
    <rect x="196" y="244" width="626" height="1372" fill="url(#sheen)" opacity=".3"/>
    <path d="M196 244 L540 244 L196 980 Z" fill="#f8e6c6" opacity=".07"/>
    <rect x="196" y="244" width="626" height="1372" fill="none" stroke="#5b5245" stroke-width="3"/>
    <rect x="196" y="244" width="4" height="1372" fill="#9d8d75" opacity=".35"/>
    <rect x="790" y="244" width="158" height="1372" fill="#1a1815"/>
    <rect x="810" y="276" width="118" height="1300" fill="#465046" opacity=".65"/>
    <g opacity=".55">${Array.from({ length: 40 }, (_, i) => `<rect x="810" y="${276 + i * 32}" width="118" height="2" fill="#20251f"/>`).join("")}</g>
    <rect x="810" y="276" width="118" height="1300" fill="url(#sheen)" opacity=".5"/>
    <rect x="790" y="244" width="18" height="1372" fill="#0e0d0b"/>
    <rect x="196" y="244" width="626" height="15" fill="#0f0e0c"/>
    <!-- brass hardware -->
    <rect x="720" y="860" width="20" height="520" rx="10" fill="url(#brassV)"/>
    <rect x="706" y="850" width="48" height="28" rx="8" fill="#8f6c3d"/>
    <rect x="706" y="1358" width="48" height="28" rx="8" fill="#8f6c3d"/>
    <circle cx="730" cy="1195" r="28" fill="#8f6c3d"/>
    <circle cx="730" cy="1195" r="15" fill="#d8b77d"/>
    <rect x="196" y="1570" width="752" height="18" fill="#12110f"/>
    <rect x="196" y="1588" width="752" height="10" fill="#4a3f30"/>
  </g>
  <rect x="176" y="1624" width="792" height="16" fill="#3d342b"/>
  <ellipse cx="546" cy="1648" rx="400" ry="36" fill="#23170c" opacity=".32" filter="url(#soft)"/>
</g>`;
}

function lume() {
  return `<g>
  <g filter="url(#shadowOnly)"><rect x="206" y="222" width="700" height="1410" fill="#2a2926"/></g>
  <rect x="190" y="206" width="732" height="1424" fill="#191817"/>
  <rect x="210" y="226" width="692" height="1404" fill="#302e2a"/>
  <g filter="url(#drop)">
    <!-- fixed panel -->
    <rect x="228" y="252" width="344" height="1354" fill="url(#glassDeep)"/>
    <rect x="228" y="252" width="344" height="1354" fill="#9eada4" opacity=".55"/>
    <clipPath id="lumeGlassL"><rect x="228" y="252" width="344" height="1354"/></clipPath>
    <g clip-path="url(#lumeGlassL)" opacity=".55">
      <rect x="250" y="700" width="300" height="900" fill="#e9ded0"/>
      <path d="M260 900 h 290 v 30 h -290 Z" fill="#b7a58c"/>
      <path d="M260 1200 h 60 v 400 h -60 Z" fill="#c3b49d"/>
      <path d="M420 1050 h 130 v 550 h -130 Z" fill="#d7c7b1"/>
      <ellipse cx="400" cy="820" rx="90" ry="100" fill="#fff2cf" filter="url(#soft)"/>
    </g>
    <rect x="228" y="252" width="344" height="1354" fill="url(#sheen)" opacity=".7"/>
    <!-- sliding panel -->
    <rect x="566" y="252" width="320" height="1354" fill="url(#glassDeep)"/>
    <rect x="566" y="252" width="320" height="1354" fill="#91a59b" opacity=".5"/>
    <clipPath id="lumeGlassR"><rect x="566" y="252" width="320" height="1354"/></clipPath>
    ${flutedGlass({ clip: "lumeGlassR", x: 566, y: 252, w: 320, h: 1354, opacity: 0.55 })}
    <rect x="566" y="252" width="320" height="1354" fill="url(#sheen)" opacity=".55"/>
    <!-- frames -->
    <rect x="210" y="226" width="692" height="26" fill="#1b1a18"/>
    <rect x="210" y="1604" width="692" height="26" fill="#1b1a18"/>
    <rect x="228" y="252" width="22" height="1354" fill="#23211f"/>
    <rect x="554" y="252" width="24" height="1354" fill="#23211f"/>
    <rect x="852" y="252" width="24" height="1354" fill="#23211f"/>
    <rect x="228" y="252" width="344" height="12" fill="#3b3833"/>
    <rect x="566" y="252" width="320" height="12" fill="#3b3833"/>
    <!-- handle -->
    <rect x="790" y="920" width="18" height="380" rx="9" fill="#161514"/>
    <rect x="784" y="910" width="30" height="22" rx="7" fill="#3e3b36"/>
    <rect x="784" y="1288" width="30" height="22" rx="7" fill="#3e3b36"/>
    <!-- track shadow -->
    <rect x="210" y="238" width="692" height="5" fill="#000" opacity=".5"/>
  </g>
  <rect x="190" y="1620" width="732" height="18" fill="#3b3833"/>
  <rect x="228" y="1630" width="648" height="5" fill="#0d0c0b"/>
  <ellipse cx="560" cy="1648" rx="380" ry="34" fill="#23170c" opacity=".3" filter="url(#soft)"/>
</g>`;
}

function terra() {
  return `<g>
  <g filter="url(#shadowOnly)"><path d="M210 1620 V540 A330 330 0 0 1 870 540 V1620 Z" fill="#8b4530"/></g>
  <path d="M210 1620 V540 A330 330 0 0 1 870 540 V1620 Z" fill="none" stroke="#c17f62" stroke-width="46"/>
  <path d="M210 1620 V540 A330 330 0 0 1 870 540 V1620 Z" fill="none" stroke="#8f513a" stroke-width="4" opacity=".6"/>
  <path d="M240 1620 V542 A300 300 0 0 1 840 542 V1620 Z" fill="none" stroke="#6f3a29" stroke-width="7" opacity=".5"/>
  <clipPath id="terraDoor"><path d="M258 1620 V544 A282 282 0 0 1 822 544 V1620 Z"/></clipPath>
  <g filter="url(#drop)">
    <g clip-path="url(#terraDoor)">
      <rect x="258" y="262" width="564" height="1358" fill="#b36145"/>
      <rect x="258" y="262" width="564" height="1358" fill="url(#sheen)" opacity=".2"/>
      <rect x="258" y="262" width="564" height="1358" fill="#c77a5c" filter="url(#plaster)" opacity=".4"/>
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${270 + i * 64} 262 C ${300 + i * 62} 600, ${250 + i * 68} 1100, ${290 + i * 60} 1620" stroke="#83432d" stroke-opacity=".12" stroke-width="2" fill="none"/>`).join("")}
      <!-- circular window -->
      <circle cx="540" cy="800" r="150" fill="#2b2118"/>
      <circle cx="540" cy="800" r="142" fill="url(#glassDeep)"/>
      <clipPath id="terraGlass"><circle cx="540" cy="800" r="142"/></clipPath>
      ${flutedGlass({ clip: "terraGlass", x: 398, y: 658, w: 284, h: 284, opacity: 0.9 })}
      <circle cx="540" cy="800" r="150" fill="none" stroke="#6f3a29" stroke-width="12"/>
      <circle cx="540" cy="800" r="162" fill="none" stroke="#d49a7d" stroke-width="3" opacity=".55"/>
      <!-- panel seams -->
      <path d="M540 262 V1620" stroke="#8a4631" stroke-width="4" opacity=".4"/>
      <path d="M258 1280 H822" stroke="#8a4631" stroke-width="3" opacity=".28"/>
      <!-- handle -->
      ${brassPull({ x: 690, y: 1120, w: 18, h: 330 })}
      <rect x="660" y="1090" width="76" height="9" rx="4" fill="#6f3a29"/>
      <rect x="660" y="1450" width="76" height="9" rx="4" fill="#6f3a29"/>
    </g>
    <rect x="258" y="1570" width="564" height="50" fill="#9a5038"/>
    <rect x="258" y="1570" width="564" height="6" fill="#d18d6d" opacity=".55"/>
  </g>
  <rect x="250" y="1612" width="580" height="10" fill="#6f3a29"/>
  <ellipse cx="540" cy="1648" rx="365" ry="36" fill="#2b1c0e" opacity=".3" filter="url(#soft)"/>
</g>`;
}

function onda() {
  const waves = [];
  for (let i = 0; i < 17; i++) {
    const y = 360 + i * 72;
    const amp = 10 + (i % 3) * 3;
    let d = `M282 ${y}`;
    for (let x = 282; x <= 798; x += 86) {
      d += ` Q ${x + 43} ${y - amp}, ${x + 86} ${y}`;
    }
    waves.push(
      `<path d="${d}" stroke="#8d7049" stroke-opacity="${0.32 - i * 0.008}" stroke-width="4" fill="none"/>`,
      `<path d="${d}" transform="translate(0 6)" stroke="#f4e3c4" stroke-opacity=".3" stroke-width="2" fill="none"/>`
    );
  }
  return `<g>
  <g filter="url(#shadowOnly)"><rect x="244" y="238" width="600" height="1392" fill="#b19772"/></g>
  <rect x="228" y="222" width="632" height="1408" fill="#cdbb9e"/>
  <rect x="244" y="238" width="600" height="1392" fill="#c7b08d"/>
  <g filter="url(#drop)">
    <rect x="272" y="262" width="544" height="1358" fill="#dbc7a4"/>
    <rect x="272" y="262" width="544" height="1358" fill="url(#sheen)" opacity=".25"/>
    ${woodTexture({ x: 272, y: 262, w: 544, h: 1358, base: "#dbc7a4", dark: "#9e8259", seed: 6 })}
    ${waves.join("")}
    <rect x="272" y="262" width="544" height="12" fill="#efe0c5" opacity=".6"/>
    <rect x="272" y="1608" width="544" height="12" fill="#9c8058" opacity=".5"/>
    <rect x="748" y="1060" width="26" height="220" rx="13" fill="#322b22"/>
    <rect x="754" y="1066" width="6" height="208" rx="3" fill="#7c6d58" opacity=".5"/>
    <rect x="272" y="360" width="544" height="4" fill="#a3855c" opacity=".3"/>
  </g>
  <rect x="260" y="1628" width="568" height="10" fill="#8d7049"/>
  <ellipse cx="544" cy="1646" rx="340" ry="32" fill="#2b1c0e" opacity=".28" filter="url(#soft)"/>
</g>`;
}

function mesa() {
  const casing = `<g>
    <g filter="url(#shadowOnly)"><rect x="222" y="228" width="612" height="1404" fill="#c9bfae"/></g>
    <rect x="236" y="242" width="584" height="1390" fill="#e6dccb"/>
    <rect x="236" y="242" width="584" height="16" fill="#f3ebdc"/>
    <rect x="236" y="242" width="16" height="1390" fill="#f3ebdc"/>
    <rect x="262" y="268" width="532" height="1358" fill="#d8cdba"/>
    <rect x="262" y="268" width="532" height="8" fill="#a99880" opacity=".6"/>
  </g>`;
  return `${casing}
  <g filter="url(#drop)">
    <rect x="288" y="294" width="480" height="1332" fill="#e8dfd0"/>
    <rect x="288" y="294" width="480" height="1332" fill="url(#sheen)" opacity=".28"/>
    <rect x="288" y="294" width="480" height="1332" fill="#e8dfd0" filter="url(#plaster)" opacity=".22"/>
    <!-- upper panel -->
    <rect x="352" y="470" width="352" height="500" fill="#ddd2c1"/>
    <rect x="352" y="470" width="352" height="500" fill="none" stroke="#b5a58d" stroke-width="8"/>
    <rect x="360" y="478" width="336" height="484" fill="none" stroke="#f7f0e4" stroke-width="3"/>
    <!-- lower panel -->
    <rect x="352" y="1120" width="352" height="370" fill="#ddd2c1"/>
    <rect x="352" y="1120" width="352" height="370" fill="none" stroke="#b5a58d" stroke-width="8"/>
    <rect x="360" y="1128" width="336" height="354" fill="none" stroke="#f7f0e4" stroke-width="3"/>
    <!-- molding -->
    <rect x="288" y="294" width="480" height="12" fill="#f5eee1" opacity=".7"/>
    <rect x="288" y="1570" width="480" height="56" fill="#d8cdba"/>
    <rect x="288" y="1570" width="480" height="6" fill="#f4ecde"/>
    ${lever({ x: 700, y: 1080, flip: 1, metal: "#b08a4f" })}
    <circle cx="705" cy="1145" r="7" fill="#6a5738"/>
    <rect x="702" y="1150" width="7" height="26" rx="3" fill="#6a5738"/>
  </g>
  <rect x="262" y="1624" width="532" height="10" fill="#b3a48d"/>`;
}

/* ------------------------------------------------------------------ */
/* assemble                                                            */
/* ------------------------------------------------------------------ */

const products = [
  {
    slug: "arco",
    wall: "#e9dfd0",
    floor: "#b89366",
    body: arco(),
    props: `${rug()}${consoleWithVase({ x: 880, y: 1080 })}`,
  },
  {
    slug: "linea",
    wall: "#ded2c1",
    floor: "#ab865c",
    body: linea(),
    props: `${stool({ x: 890, y: 1470 })}${oliveTree({ x: 100, base: 1620, scale: 0.82 })}`,
  },
  {
    slug: "vela",
    wall: "#d9d2c6",
    floor: "#a78560",
    body: vela(),
    props: `${consoleWithVase({ x: 888, y: 1120, tone: "#4c4034" })}`,
  },
  {
    slug: "nera",
    wall: "#d8c6af",
    floor: "#9d7b52",
    body: nera(),
    props: `${oliveTree({ x: 92, base: 1622, scale: 1.06 })}`,
  },
  {
    slug: "lume",
    wall: "#e4ded2",
    floor: "#b59268",
    body: lume(),
    props: `${stool({ x: 906, y: 1500 })}`,
  },
  {
    slug: "terra",
    wall: "#e6cbb4",
    floor: "#b0865b",
    body: terra(),
    props: `${clayUrn({ cx: 940, base: 1620, h: 220 })}`,
  },
  {
    slug: "onda",
    wall: "#e9e2d5",
    floor: "#b89568",
    body: onda(),
    props: `${stool({ x: 888, y: 1460 })}${oliveTree({ x: 80, base: 1620, scale: 0.7 })}`,
  },
  {
    slug: "mesa",
    wall: "#e5ddd0",
    floor: "#b19067",
    body: mesa(),
    props: `${consoleWithVase({ x: 876, y: 1080, tone: "#7b6650" })}`,
  },
];

for (const p of products) {
  const svg = sceneShell({
    wall: p.wall,
    floor: p.floor,
    body: p.body,
    props: p.props,
  });
  writeFileSync(resolve(OUT, `${p.slug}.svg`), svg, "utf8");
  console.log(`wrote ${p.slug}.svg  ${(svg.length / 1024).toFixed(1)} kB`);
}

/* contact sheet for quick visual review */
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="2160" height="1080" viewBox="0 0 2160 1080">
<rect width="2160" height="1080" fill="#efe9df"/>
${products
  .map(
    (p, i) =>
      `<image href="${p.slug}.svg" x="${(i % 4) * 540}" y="${Math.floor(i / 4) * 540}" width="540" height="540" preserveAspectRatio="xMidYMid slice"/>`
  )
  .join("")}
</svg>`;
writeFileSync(resolve(OUT, "contact-sheet.svg"), sheet, "utf8");
