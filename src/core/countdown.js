/**
 * The year-end countdown clock: when the next New Year falls, how far away it is, and how
 * to fake "now" for a demo. Pure — no DOM, no timers — so the whole thing is testable.
 */

/** Midnight that starts the next year, in the player's own time zone. */
export function nextNewYear(now = new Date()) {
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
}

/** Midnight that started the current year. */
export function thisNewYear(now = new Date()) {
  return new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
}

/** True for the first `windowMs` of January: the party is still on when the page loads. */
export function justCrossed(now = new Date(), windowMs = 15 * 60 * 1000) {
  return now.getTime() - thisNewYear(now).getTime() < windowMs;
}

export const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

/** Splits a span in milliseconds into the four fields the clock shows. */
export function countdownParts(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return {
    total,
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

/**
 * `?nye=` moves the clock so the countdown can be shown on any day.
 *
 *   ?nye=20                    → stand 20 seconds before midnight
 *   ?nye=2026-12-31T23:59:30   → stand at that moment
 *
 * Returns the offset in milliseconds to add to the real clock; 0 when the value is missing
 * or unreadable, so a typo simply leaves the real date alone.
 */
export function clockOffset(value, now = new Date()) {
  if (value === null || value === undefined || value === "") return 0;
  const text = String(value).trim();
  if (/^-?\d+(\.\d+)?$/.test(text)) {
    const target = nextNewYear(now).getTime() - Number(text) * 1000;
    return target - now.getTime();
  }
  const parsed = Date.parse(text);
  return Number.isNaN(parsed) ? 0 : parsed - now.getTime();
}
