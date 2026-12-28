/**
 * The New Year's Eve backdrop, drawn as SVG strings: a field of stars and a sleeping town
 * with a clock tower standing a couple of minutes short of midnight. Pure and seeded — no
 * DOM and no image files, so the same seed always draws the same town, and the shapes can
 * be checked in a test.
 */

import { mulberry32 } from "../core/rng.js";

const W = 1200;
const SKY_H = 600;
const H = 320; // town strip, anchored to the bottom of the page
const GROUND = 300;

const round = (n) => Math.round(n * 10) / 10;

/** A drifting field of stars, three sizes so the twinkle reads as depth. */
export function starsSvg(seed = 7, count = 110) {
  const rng = mulberry32(seed);
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const x = round(rng() * W);
    // Crowded at the top, thinning out towards the rooftops.
    const y = round(rng() ** 1.6 * SKY_H * 0.92);
    const r = round(0.7 + rng() * 1.5);
    const band = i % 3;
    out += `<circle class="st s${band}" cx="${x}" cy="${y}" r="${r}" style="--d:${round(rng() * 4)}s"/>`;
  }
  // Four slow shooting stars, spread around the sky.
  for (let i = 0; i < 4; i += 1) {
    const x = round(60 + rng() * (W - 220));
    const y = round(40 + rng() * 220);
    out += `<path class="shoot" d="M${x} ${y} l54 26" style="--d:${round(i * 7 + rng() * 5)}s"/>`;
  }
  return `<svg class="stars" viewBox="0 0 ${W} ${SKY_H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${out}</svg>`;
}

const WINDOW_LIGHTS = ["#ffd98a", "#ffc24d", "#ffeec2", "#ffb061"];

/** Rows of lit windows across one wall, a few left dark because someone is already out. */
function windows(rng, x, y, w, h) {
  const cols = Math.max(1, Math.round((w - 10) / 13));
  const rows = Math.max(1, Math.round((h - 14) / 15));
  const gapX = (w - 10) / cols;
  const gapY = (h - 14) / rows;
  let out = "";
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const lit = rng() < 0.62;
      const wx = round(x + 5 + c * gapX + gapX * 0.18);
      const wy = round(y + 8 + r * gapY + gapY * 0.16);
      const ww = round(gapX * 0.58);
      const wh = round(gapY * 0.6);
      if (!lit) {
        out += `<rect class="win off" x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="1"/>`;
        continue;
      }
      const color = WINDOW_LIGHTS[Math.floor(rng() * WINDOW_LIGHTS.length)];
      out += `<rect class="win" x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="1" fill="${color}" style="--d:${round(rng() * 6)}s"/>`;
    }
  }
  return out;
}

/** One house: a wall, a roof of one of three kinds, and its windows. */
function building(rng, x, w, h) {
  const y = GROUND - h;
  let out = `<rect class="wall" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const kind = rng();
  if (kind < 0.34) {
    // Tiled pitched roof, the tube-house silhouette.
    const eaves = 7;
    const peak = round(10 + rng() * 12);
    out += `<path class="roof" d="M${x - eaves} ${y} L${x + w / 2} ${round(y - peak)} L${x + w + eaves} ${y} Z"/>`;
  } else if (kind < 0.62) {
    // Flat roof with a parapet and a water tank.
    out += `<rect class="roof" x="${x - 3}" y="${round(y - 5)}" width="${w + 6}" height="5"/>`;
    const tx = round(x + w * 0.58);
    out += `<rect class="roof" x="${tx}" y="${round(y - 16)}" width="11" height="11" rx="2"/>`;
  } else {
    // Stepped block with an aerial.
    const step = round(w * 0.42);
    out += `<rect class="wall" x="${round(x + w - step)}" y="${round(y - 16)}" width="${step}" height="18"/>`;
    out += `<path class="wire" d="M${round(x + w - step / 2)} ${round(y - 16)} v-14"/>`;
  }
  out += windows(rng, x, y, w, h);
  return out;
}

export const TOWER_X = 952;
export const TOWER_W = 74;

/** The clock tower: a lit face holding at two minutes to midnight. */
function clockTower(x) {
  const w = TOWER_W;
  const h = 232;
  const y = GROUND - h;
  const cx = x + w / 2;
  const cy = y + 54;
  return (
    `<rect class="wall" x="${x}" y="${y}" width="${w}" height="${h}"/>` +
    `<path class="roof" d="M${x - 12} ${y} L${cx} ${y - 46} L${x + w + 12} ${y} Z"/>` +
    `<path class="roof" d="M${cx} ${y - 46} v-18"/>` +
    `<circle class="spire" cx="${cx}" cy="${y - 68}" r="4"/>` +
    `<circle class="clock-glow" cx="${cx}" cy="${cy}" r="42"/>` +
    `<circle class="clock-face" cx="${cx}" cy="${cy}" r="25"/>` +
    `<circle class="clock-rim" cx="${cx}" cy="${cy}" r="25"/>` +
    [0, 3, 6, 9]
      .map((t) => {
        const a = (t / 12) * Math.PI * 2 - Math.PI / 2;
        return `<circle class="clock-tick" cx="${round(cx + Math.cos(a) * 18)}" cy="${round(cy + Math.sin(a) * 18)}" r="1.6"/>`;
      })
      .join("") +
    // 23:58 — the hands close on twelve but have not met.
    `<path class="clock-hand" d="M${cx} ${cy} L${round(cx - 3)} ${round(cy - 15)}"/>` +
    `<path class="clock-hand thin" d="M${cx} ${cy} L${round(cx + 6)} ${round(cy - 20)}"/>` +
    `<circle class="clock-pin" cx="${cx}" cy="${cy}" r="2.2"/>` +
    `<rect class="win" x="${round(cx - 8)}" y="${round(cy + 52)}" width="16" height="26" rx="8" fill="#ffd98a"/>`
  );
}

/** A string of festival bulbs slung between two roofs. */
function lights(x1, y1, x2, y2, sag, seed) {
  const rng = mulberry32(seed);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag;
  let out = `<path class="wire" d="M${x1} ${y1} Q${round(mx)} ${round(my)} ${x2} ${y2}"/>`;
  const steps = Math.max(4, Math.round((x2 - x1) / 26));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const bx = round((1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t ** 2 * x2);
    const by = round((1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t ** 2 * y2) + 4;
    out += `<circle class="bulb" cx="${bx}" cy="${by}" r="2.6" fill="${WINDOW_LIGHTS[i % WINDOW_LIGHTS.length]}" style="--d:${round(rng() * 3)}s"/>`;
  }
  return out;
}

const tree = (x, base, h) =>
  `<path class="tree" d="M${x} ${base} v${-h * 0.55}"/>` +
  `<path class="tree-top" d="M${round(x - h * 0.3)} ${round(base - h * 0.45)} q${round(h * 0.3)} ${round(-h * 0.5)} ${round(h * 0.6)} 0 q${round(-h * 0.3)} ${round(h * 0.22)} ${round(-h * 0.6)} 0 Z"/>`;

/**
 * The town itself: a far ridge, a run of houses with the clock tower among them, strings of
 * bulbs, and a near ridge of trees in front.
 */
export function skylineSvg(seed = 31) {
  const rng = mulberry32(seed);
  let far = `M0 ${H} L0 196`;
  for (let x = 0; x <= W; x += 60) far += ` L${x} ${round(186 - 26 * Math.sin((x / W) * Math.PI * 2.2 + 0.6))}`;
  far += ` L${W} ${H} Z`;

  let town = "";
  let x = -30;
  const roofs = [];
  while (x < W + 30) {
    const w = round(44 + rng() * 52);
    const h = round(72 + rng() * 108);
    // Leave the tower a clear plot: skip any house that would stand in it.
    if (x + w > TOWER_X - 12 && x < TOWER_X + TOWER_W + 12) {
      x = TOWER_X + TOWER_W + 12;
      continue;
    }
    town += building(rng, round(x), w, h);
    roofs.push([round(x + w / 2), GROUND - h]);
    x += w + round(4 + rng() * 10);
  }
  town += clockTower(TOWER_X);

  let strings = "";
  for (let i = 2; i < roofs.length - 2; i += 4) {
    const [ax, ay] = roofs[i];
    const [bx, by] = roofs[i + 2] || roofs[roofs.length - 1];
    if (bx - ax > 40 && bx - ax < 320) strings += lights(ax, ay, bx, by, 34, seed + i);
  }

  let near = `M0 ${H} L0 268`;
  for (let i = 0; i <= W; i += 50) near += ` L${i} ${round(262 - 10 * Math.sin((i / W) * Math.PI * 3 + 2))}`;
  near += ` L${W} ${H} Z`;

  let trees = "";
  for (let i = 0; i < 9; i += 1) {
    const tx = round(30 + rng() * (W - 60));
    trees += tree(tx, round(268 + rng() * 6), round(34 + rng() * 26));
  }

  return (
    `<svg class="town" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
    `<path class="ridge-far" d="${far}"/>` +
    `<rect class="haze" y="150" width="${W}" height="110"/>` +
    town +
    strings +
    `<path class="ridge-near" d="${near}"/>` +
    trees +
    `</svg>`
  );
}
