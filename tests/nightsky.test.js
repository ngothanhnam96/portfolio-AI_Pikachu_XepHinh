import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TOWER_W, TOWER_X, skylineSvg, starsSvg } from "../src/ui/nightsky.js";

const clean = (svg) => {
  assert.ok(svg.startsWith("<svg "), "is an svg element");
  assert.ok(svg.endsWith("</svg>"));
  assert.ok(!/NaN|undefined|Infinity/.test(svg), "has no bad numbers");
  assert.ok(!/href=|<image|url\(/.test(svg), "pulls in no external file");
};

describe("the night sky", () => {
  it("draws a field of stars that is the same for the same seed", () => {
    const svg = starsSvg(7, 120);
    clean(svg);
    assert.equal(svg, starsSvg(7, 120));
    assert.notEqual(svg, starsSvg(8, 120));
    assert.equal((svg.match(/class="st /g) || []).length, 120);
    assert.equal((svg.match(/class="shoot"/g) || []).length, 4);
  });

  it("keeps every star inside the sky", () => {
    for (const [, x, y] of starsSvg(3, 60).matchAll(/class="st [^"]*" cx="([\d.]+)" cy="([\d.]+)"/g)) {
      assert.ok(Number(x) >= 0 && Number(x) <= 1200);
      assert.ok(Number(y) >= 0 && Number(y) <= 600);
    }
  });
});

describe("the town", () => {
  const svg = skylineSvg(31);

  it("is a self-contained drawing, the same for the same seed", () => {
    clean(svg);
    assert.equal(svg, skylineSvg(31));
    assert.notEqual(svg, skylineSvg(32));
  });

  it("has houses with lit windows, strings of bulbs and trees", () => {
    assert.ok((svg.match(/class="wall"/g) || []).length > 10, "a run of houses");
    assert.ok((svg.match(/class="win"/g) || []).length > 80, "plenty of lit windows");
    assert.ok((svg.match(/class="bulb"/g) || []).length > 8, "festival lights");
    assert.equal((svg.match(/class="tree"/g) || []).length, 9);
  });

  it("stands one clock tower, lit, with both hands", () => {
    assert.equal((svg.match(/class="clock-face"/g) || []).length, 1);
    assert.equal((svg.match(/class="clock-hand"/g) || []).length, 1);
    assert.equal((svg.match(/class="clock-hand thin"/g) || []).length, 1);
    assert.equal((svg.match(/class="clock-glow"/g) || []).length, 1);
  });

  it("leaves the tower a clear gap in the row of houses", () => {
    const walls = [...svg.matchAll(/class="wall" x="([\d.-]+)" y="[\d.-]+" width="([\d.]+)"/g)]
      .map(([, x, w]) => [Number(x), Number(w)]);
    const tower = walls.filter(([x, w]) => x === TOWER_X && w === TOWER_W);
    assert.equal(tower.length, 1, "the tower itself");
    const others = walls.filter(([x, w]) => x + w > TOWER_X && x < TOWER_X + TOWER_W && !(x === TOWER_X && w === TOWER_W));
    assert.equal(others.length, 0, "no house is drawn where the tower stands");
  });
});
