import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { clockOffset, countdownParts, justCrossed, nextNewYear, pad2, thisNewYear } from "../src/core/countdown.js";

const at = (...args) => new Date(...args);

describe("the year-end clock", () => {
  it("points at the midnight that starts the next year, locally", () => {
    const target = nextNewYear(at(2026, 11, 28, 15, 30));
    assert.equal(target.getFullYear(), 2027);
    assert.equal(target.getMonth(), 0);
    assert.equal(target.getDate(), 1);
    assert.equal(target.getHours(), 0);
    assert.equal(target.getMinutes(), 0);
    assert.equal(target.getSeconds(), 0);
    assert.equal(target.getMilliseconds(), 0);
  });

  it("keeps counting to the following year once the year has turned", () => {
    // A second past midnight the party is on, but the countdown already belongs to 2028.
    assert.equal(nextNewYear(at(2027, 0, 1, 0, 0, 1)).getFullYear(), 2028);
    assert.equal(thisNewYear(at(2027, 0, 1, 0, 0, 1)).getFullYear(), 2027);
  });

  it("knows the first quarter of an hour of January as 'just crossed'", () => {
    assert.equal(justCrossed(at(2027, 0, 1, 0, 0, 5)), true);
    assert.equal(justCrossed(at(2027, 0, 1, 0, 14, 59)), true);
    assert.equal(justCrossed(at(2027, 0, 1, 0, 15, 1)), false);
    assert.equal(justCrossed(at(2026, 11, 31, 23, 59, 59)), false);
  });

  it("splits a span into days, hours, minutes and seconds", () => {
    const parts = countdownParts(((3 * 24 + 5) * 60 + 7) * 60 * 1000 + 9000);
    assert.deepEqual(parts, { total: 277629, days: 3, hours: 5, minutes: 7, seconds: 9 });
  });

  it("rounds up, so the clock never shows 00 while time is left", () => {
    assert.equal(countdownParts(1).seconds, 1);
    assert.equal(countdownParts(1200).seconds, 2);
    assert.equal(countdownParts(0).total, 0);
    assert.equal(countdownParts(-5000).total, 0);
  });

  it("pads to two digits and never shows a negative", () => {
    assert.equal(pad2(7), "07");
    assert.equal(pad2(42), "42");
    assert.equal(pad2(-3), "00");
    assert.equal(pad2(123), "123");
  });
});

describe("the ?nye= demo clock", () => {
  const now = at(2026, 5, 10, 12, 0, 0);

  it("is off unless asked for", () => {
    assert.equal(clockOffset(null, now), 0);
    assert.equal(clockOffset("", now), 0);
    assert.equal(clockOffset("soon", now), 0);
  });

  it("stands a given number of seconds before midnight", () => {
    const shifted = new Date(now.getTime() + clockOffset("20", now));
    assert.equal(nextNewYear(now).getTime() - shifted.getTime(), 20_000);
  });

  it("accepts an exact moment", () => {
    const moment = at(2026, 11, 31, 23, 59, 30);
    const shifted = new Date(now.getTime() + clockOffset(moment.toISOString(), now));
    assert.equal(shifted.getTime(), moment.getTime());
  });
});
