/**
 * Background pictures revealed behind the tiles, one per level (cycling). Each is an
 * original landscape drawn as an SVG string, so there are no image files. Pure: no DOM,
 * and seeded so the same level always draws the same picture.
 */

import { mulberry32 } from "../core/rng.js";

const W = 320;
const H = 180;

const round = (n) => Math.round(n * 10) / 10;

function scatter(seed, count, draw) {
  const rng = mulberry32(seed);
  let out = "";
  for (let i = 0; i < count; i += 1) out += draw(rng, i);
  return out;
}

function sky(id, top, bottom) {
  return (
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#${id})"/>`
  );
}

const cloud = (x, y, s, color = "#ffffff") =>
  `<g fill="${color}" opacity="0.9"><ellipse cx="${x}" cy="${y}" rx="${18 * s}" ry="${7 * s}"/>` +
  `<ellipse cx="${x - 9 * s}" cy="${y - 4 * s}" rx="${9 * s}" ry="${7 * s}"/>` +
  `<ellipse cx="${x + 7 * s}" cy="${y - 6 * s}" rx="${10 * s}" ry="${8 * s}"/></g>`;

const pine = (x, base, h, color) =>
  `<path d="M${x} ${base - h} L${x - h * 0.32} ${base - h * 0.15} L${x + h * 0.32} ${base - h * 0.15} Z" fill="${color}"/>` +
  `<rect x="${x - 1.5}" y="${base - h * 0.16}" width="3" height="${h * 0.16}" fill="#4a3424"/>`;

/** Soft light: a radial fade from `color` to nothing. */
const glow = (id, x, y, r, color, strength = 0.9) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${strength}"/>` +
  `<stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;

/** A vertical two-stop fill over any path, so slopes and water are lit from above. */
const shaded = (id, d, top, bottom) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/>` +
  `<stop offset="1" stop-color="${bottom}"/></linearGradient><path d="${d}" fill="url(#${id})"/>`;

const slope = (y, amp, phase) => {
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W; x += 20) d += ` L${x} ${round(y - amp * Math.sin((x / W) * Math.PI * 2 + phase))}`;
  return `${d} L${W} ${H} Z`;
};

/** A low band of haze that separates one distance from the next. */
const mist = (id, y, h, color, strength) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="0"/>` +
  `<stop offset="0.6" stop-color="${color}" stop-opacity="${strength}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>` +
  `<rect y="${y}" width="${W}" height="${h}" fill="url(#${id})"/>`;

/** Broken streaks of light on water under a sun or moon at `x`. */
const glints = (seed, x, top, rows, color) =>
  scatter(seed, rows, (r, i) => {
    const w = 6 + r() * 14 + i * 3;
    return `<rect x="${round(x - w / 2 + (r() - 0.5) * (8 + i * 3))}" y="${top + i * 4}" width="${round(w)}" height="1.4" rx="0.7" fill="${color}" opacity="${round(0.85 - i * 0.04)}"/>`;
  });

const roundTree = (x, base, h, dark, light) =>
  `<rect x="${x - 1.4}" y="${base - h * 0.45}" width="2.8" height="${h * 0.45}" fill="#5a3f2a"/>` +
  `<circle cx="${x}" cy="${base - h * 0.62}" r="${h * 0.34}" fill="${dark}"/>` +
  `<circle cx="${x - h * 0.09}" cy="${base - h * 0.7}" r="${h * 0.22}" fill="${light}"/>`;

const birds = (x, y, color) =>
  [[0, 0, 1], [14, 6, 0.8], [-11, 9, 0.7]]
    .map(([dx, dy, k]) => `<path d="M${x + dx - 5 * k} ${y + dy} q${2.5 * k} ${-3 * k} ${5 * k} 0 q${2.5 * k} ${-3 * k} ${5 * k} 0" fill="none" stroke="${color}" stroke-width="0.9"/>`)
    .join("");

export const SCENES = [
  {
    name: "Đồng cỏ buổi sáng",
    draw: () =>
      sky("s0", "#5fb4ee", "#e3f6ff") +
      glow("s0g", 262, 38, 74, "#fff3b0") +
      `<circle cx="262" cy="38" r="18" fill="#ffe885"/>` +
      cloud(70, 36, 1.2) + cloud(170, 24, 0.9) + cloud(122, 58, 0.55) +
      birds(204, 56, "#3d6480") +
      shaded("s0a", slope(108, 13, 4), "#a9d9b8", "#86c59a") +
      mist("s0m", 96, 34, "#ffffff", 0.55) +
      shaded("s0b", slope(122, 10, 0.6), "#a5df8e", "#62b362") +
      roundTree(52, 126, 30, "#3f8f4c", "#6dbb62") + roundTree(70, 130, 20, "#3f8f4c", "#6dbb62") + roundTree(286, 124, 24, "#377f45", "#62ad5a") +
      shaded("s0c", slope(142, 8, 2.2), "#74c65f", "#3e8e48") +
      `<path d="M150 180 Q190 160 158 148 Q142 142 176 134" fill="none" stroke="#efd9a2" stroke-width="7" stroke-linecap="round"/>` +
      scatter(11, 56, (r) => {
        const colors = ["#ff7aa2", "#ffd34d", "#ffffff", "#b48cff"];
        const y = 142 + r() * 36;
        return `<circle cx="${round(r() * W)}" cy="${round(y)}" r="${round(0.8 + ((y - 142) / 36) * 1.9)}" fill="${colors[Math.floor(r() * 4)]}"/>`;
      }),
  },
  {
    name: "Hoàng hôn trên biển",
    draw: () =>
      sky("s1", "#6d4b8f", "#ffb27a") +
      glow("s1g", 160, 106, 110, "#ffe0a0") +
      `<circle cx="160" cy="108" r="30" fill="#fff1b8"/>` +
      scatter(18, 7, (r) => `<rect x="${round(r() * 260)}" y="${round(28 + r() * 58)}" width="${round(34 + r() * 60)}" height="${round(2 + r() * 3)}" rx="2.5" fill="#ffd3a8" opacity="0.6"/>`) +
      birds(86, 58, "#4a2b52") +
      `<path d="M0 110 Q22 92 48 104 Q62 98 78 110 Z M232 110 Q262 86 292 102 L320 96 L320 110 Z" fill="#6b4470"/>` +
      shaded("s1s", `M0 110 H${W} V${H} H0 Z`, "#c9788a", "#2b3f6e") +
      glints(12, 160, 113, 15, "#ffe9b0") +
      `<path d="M226 134 L254 134 L248 141 L232 141 Z M241 134 L241 112 L255 130 Z M238 134 L238 117 L228 131 Z" fill="#3a2342"/>` +
      `<path d="M0 180 L0 162 Q60 148 136 180 Z" fill="#4a2c3e"/>` +
      `<path d="M38 162 Q42 122 58 92" stroke="#2c1a2a" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      `<g fill="#2c1a2a"><ellipse cx="44" cy="93" rx="20" ry="4.5" transform="rotate(-18 44 93)"/>` +
      `<ellipse cx="73" cy="95" rx="20" ry="4.5" transform="rotate(24 73 95)"/>` +
      `<ellipse cx="55" cy="83" rx="17" ry="4" transform="rotate(-68 55 83)"/>` +
      `<ellipse cx="69" cy="84" rx="16" ry="4" transform="rotate(-28 69 84)"/></g>`,
  },
  {
    name: "Rừng thông",
    draw: () =>
      sky("s2", "#79c4bd", "#f2fbf0") +
      glow("s2g", 92, 34, 90, "#fffbe0") +
      shaded("s2m", "M0 120 L60 60 L110 110 L170 46 L240 112 L280 74 L320 110 L320 180 L0 180 Z", "#6f9d9a", "#a9cbb8") +
      `<path d="M170 46 L188 64 L177 61 L167 68 L157 61 L151 64 Z M60 60 L74 74 L63 71 L52 76 L47 72 Z" fill="#ffffff"/>` +
      mist("s2h", 82, 50, "#ffffff", 0.75) +
      scatter(19, 34, (r) => pine(round(r() * W), round(134 + r() * 8), round(16 + r() * 14), "#6da584")) +
      mist("s2i", 108, 38, "#eaf7ee", 0.6) +
      shaded("s2f", slope(146, 6, 1), "#5a9a68", "#2c5c42") +
      scatter(13, 24, (r) => pine(round(r() * W), round(154 + r() * 26), round(30 + r() * 28), r() < 0.5 ? "#245a3c" : "#327048")) +
      `<g fill="#fffbe0" opacity="0.14"><path d="M70 0 L104 0 L52 180 L4 180 Z"/><path d="M128 0 L142 0 L112 180 L88 180 Z"/></g>`,
  },
  {
    name: "Đêm đầy sao",
    draw: () =>
      sky("s3", "#0a1233", "#4a4486") +
      `<path d="M-20 108 Q120 62 340 8" stroke="#a9a4ff" stroke-width="26" stroke-linecap="round" opacity="0.09" fill="none"/>` +
      scatter(14, 110, (r) => `<circle cx="${round(r() * W)}" cy="${round(r() * 122)}" r="${round(0.3 + r() * 0.9)}" fill="#ffffff" opacity="${round(0.45 + r() * 0.55)}"/>`) +
      glow("s3g", 70, 44, 50, "#fff0c0", 0.55) +
      `<circle cx="70" cy="44" r="16" fill="#fff6d6"/><circle cx="78" cy="38" r="14" fill="#1d2551"/>` +
      `<path d="M214 22 L252 36" stroke="#ffffff" stroke-width="0.9" opacity="0.7" stroke-linecap="round"/>` +
      shaded("s3a", slope(130, 12, 2.5), "#333a72", "#1c2450") +
      shaded("s3b", slope(152, 8, 0.4), "#1b2348", "#0b1026") +
      `<g fill="#0e1430"><path d="M232 146 V128 L248 116 L264 128 V146 Z"/>` +
      scatter(20, 9, (r) => pine(round(270 + r() * 46), round(148 + r() * 10), round(18 + r() * 14), "#0e1430")) + `</g>` +
      glow("s3w", 248, 137, 20, "#ffcf6a", 0.8) +
      `<rect x="241" y="132" width="5" height="6" fill="#ffd97a"/><rect x="251" y="132" width="5" height="6" fill="#ffd97a"/>` +
      scatter(15, 18, (r) => {
        const x = round(r() * W);
        const y = round(142 + r() * 34);
        return `<circle cx="${x}" cy="${y}" r="3.6" fill="#d9ff7a" opacity="0.18"/><circle cx="${x}" cy="${y}" r="1.2" fill="#eaffa0"/>`;
      }),
  },
  {
    name: "Hồ núi tuyết",
    draw: () =>
      sky("s4", "#4f8fdc", "#eaf5ff") +
      glow("s4g", 250, 30, 70, "#ffffff") +
      shaded("s4m", "M0 116 L70 40 L120 92 L180 30 L250 104 L290 70 L320 96 L320 116 Z", "#6d7fa8", "#a7b8d2") +
      `<path d="M70 40 L88 60 L77 56 L68 64 L62 55 L53 58 Z M180 30 L203 55 L190 50 L181 60 L174 49 L161 51 Z M290 70 L303 82 L293 80 L285 84 L279 79 Z" fill="#ffffff"/>` +
      `<path d="M70 40 L120 92 L104 90 Z M180 30 L250 104 L220 96 Z" fill="#3f4f7a" opacity="0.25"/>` +
      cloud(250, 30, 0.8) + cloud(120, 24, 0.5) +
      shaded("s4w", `M0 116 H${W} V${H} H0 Z`, "#a9d3f0", "#2f6da6") +
      `<path d="M0 116 L70 172 L120 134 L180 180 L250 126 L290 152 L320 132 L320 116 Z" fill="#5d76a8" opacity="0.4"/>` +
      `<path d="M70 172 L81 158 L60 161 Z M180 180 L196 165 L166 166 Z" fill="#ffffff" opacity="0.45"/>` +
      glints(21, 196, 120, 12, "#ffffff") +
      scatter(22, 26, (r) => pine(round(r() * W), 118, round(6 + r() * 8), "#3d6b63")) +
      `<path d="M0 180 L0 148 Q40 138 92 160 L104 180 Z" fill="#4f8256"/>` +
      pine(18, 160, 58, "#27573c") + pine(40, 166, 42, "#316848") +
      `<path d="M128 150 Q143 158 162 150 Z" fill="#8a4a2c"/><path d="M145 149 V136 L156 148 Z" fill="#ffffff"/>`,
  },
  {
    name: "Vườn hoa anh đào",
    draw: () =>
      sky("s5", "#ffbfd6", "#fff6f2") +
      glow("s5g", 66, 52, 80, "#fff6d8") +
      shaded("s5m", "M14 140 L92 66 Q100 60 108 66 L190 140 Z", "#9c8fc0", "#d9c6de") +
      `<path d="M92 66 Q100 60 108 66 L126 82 L114 79 L106 87 L98 78 L88 85 L75 82 Z" fill="#ffffff"/>` +
      mist("s5h", 112, 36, "#fff0f4", 0.9) +
      shaded("s5a", slope(146, 6, 1.4), "#bfe39c", "#76b368") +
      `<g fill="#c8453a"><rect x="42" y="122" width="4" height="34"/><rect x="70" y="122" width="4" height="34"/>` +
      `<path d="M32 118 Q58 124 84 118 L82 124 Q58 130 34 124 Z"/><rect x="39" y="130" width="38" height="3.5"/></g>` +
      `<path d="M212 180 Q204 130 222 94 M216 120 Q240 108 266 92 M214 136 Q186 124 164 106 M222 96 Q214 76 198 68" stroke="#5b382b" stroke-width="5.5" fill="none" stroke-linecap="round"/>` +
      scatter(16, 96, (r) => {
        const a = r() * Math.PI * 2;
        const d = Math.sqrt(r());
        const tone = ["#ff93ba", "#ffaecb", "#ffcadd"][Math.floor(r() * 3)];
        return `<circle cx="${round(230 + Math.cos(a) * d * 84)}" cy="${round(84 + Math.sin(a) * d * 40)}" r="${round(4 + r() * 8)}" fill="${tone}" opacity="0.88"/>`;
      }) +
      scatter(17, 46, (r) => {
        const x = round(r() * W);
        const y = round(r() * H);
        return `<ellipse cx="${x}" cy="${y}" rx="${round(1.4 + r() * 1.4)}" ry="1.2" fill="#ff8fb6" transform="rotate(${Math.floor(r() * 180)} ${x} ${y})" opacity="0.85"/>`;
      }),
  },
];

/** The picture shown behind level `level` (1-based, cycles through the scenes). */
export function sceneFor(level) {
  const index = (((level - 1) % SCENES.length) + SCENES.length) % SCENES.length;
  const scene = SCENES[index];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `${scene.draw()}</svg>`;
  return { index, name: scene.name, svg };
}
