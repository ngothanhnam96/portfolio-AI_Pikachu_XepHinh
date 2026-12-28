/**
 * The year-end skin behind the game: a starry sky and a sleeping town, a countdown to
 * midnight along the bottom of the page, and a fireworks show the moment the year turns.
 *
 * All of it lives outside the board — the puzzle, the rules and the tiles are untouched.
 * Add `?nye=20` to the address to stand twenty seconds before midnight and watch it happen.
 */

import { clockOffset, countdownParts, justCrossed, nextNewYear, pad2, thisNewYear } from "../core/countdown.js";
import { isMuted, sfx } from "./audio.js";
import { createFireworks } from "./fireworks.js";
import { skylineSvg, starsSvg } from "./nightsky.js";

const FINALE_SECONDS = 36;
const FINAL_COUNT = 10; // when the big numerals take over

export function startYearEnd({ root = document } = {}) {
  const sky = root.getElementById("nightsky");
  const canvas = root.getElementById("sky-fx");
  const band = root.getElementById("nye");
  if (!sky || !canvas || !band) return null;

  const fields = {
    days: root.getElementById("nye-d"),
    hours: root.getElementById("nye-h"),
    minutes: root.getElementById("nye-m"),
    seconds: root.getElementById("nye-s"),
    year: root.getElementById("nye-year"),
    note: root.getElementById("nye-note"),
    big: root.getElementById("nye-big"),
    banner: root.getElementById("nye-banner"),
  };

  sky.innerHTML = starsSvg(7, 120) + skylineSvg(31);

  // Browsers block audio until the player has touched the page, so the shells stay silent
  // until then rather than opening an audio context nobody asked for.
  let touched = false;
  const onTouch = () => {
    touched = true;
  };
  window.addEventListener("pointerdown", onTouch, { once: true });
  window.addEventListener("keydown", onTouch, { once: true });

  let lastBoom = 0;
  const fireworks = createFireworks(canvas, {
    onBoom(power) {
      const now = performance.now();
      if (!touched || isMuted() || now - lastBoom < 340) return;
      lastBoom = now;
      sfx.firework(power);
    },
  });

  const offset = clockOffset(new URLSearchParams(location.search).get("nye"));
  const now = () => new Date(Date.now() + offset);

  let target = nextNewYear(now());
  let celebrating = false;
  let celebrateUntil = 0;
  let shown = -1;
  let lastSecondShell = -1;

  fireworks.setAmbient(true);

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  /** Replays a CSS animation that is attached to a class, by taking the class off first. */
  function replay(node, className) {
    if (!node) return;
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  function celebrate(seconds = FINALE_SECONDS, year = target.getFullYear()) {
    if (celebrating) return;
    celebrating = true;
    celebrateUntil = Date.now() + seconds * 1000;
    band.classList.remove("final", "soon");
    band.classList.add("party");
    setText(fields.big, "");
    setText(fields.banner, `Chúc mừng năm mới ${year}`);
    setText(fields.note, `Chúc mừng năm mới ${year} — chơi tiếp thôi!`);
    fireworks.finale(seconds);
  }

  function endCelebration() {
    celebrating = false;
    band.classList.remove("party");
    setText(fields.banner, "");
    target = nextNewYear(now());
    setText(fields.note, "Đếm ngược tới Giao thừa");
    shown = -1;
  }

  function tick() {
    const stamp = now();
    if (celebrating) {
      if (Date.now() >= celebrateUntil) endCelebration();
      return;
    }

    const remaining = target.getTime() - stamp.getTime();
    if (remaining <= 0) {
      celebrate();
      return;
    }

    const parts = countdownParts(remaining);
    if (parts.total !== shown) {
      shown = parts.total;
      setText(fields.days, pad2(parts.days));
      setText(fields.hours, pad2(parts.hours));
      setText(fields.minutes, pad2(parts.minutes));
      setText(fields.seconds, pad2(parts.seconds));
      setText(fields.year, String(target.getFullYear()));
      band.classList.toggle("soon", parts.total <= 60);
      const final = parts.total <= FINAL_COUNT;
      band.classList.toggle("final", final);
      setText(fields.big, final ? String(parts.total) : "");
      if (final) replay(fields.big, "pop");
      if (final && parts.total !== lastSecondShell) {
        lastSecondShell = parts.total;
        // One shell a second over the last ten, climbing in size.
        fireworks.launch({ power: 0.8 + (FINAL_COUNT - parts.total) * 0.06 });
      }
      // A seconds digit that ticks, so the clock feels alive at a glance.
      replay(fields.seconds, "beat");
    }
  }

  // Opened a few minutes after midnight: the party is already under way.
  if (justCrossed(now())) celebrate(20, thisNewYear(now()).getFullYear());
  tick();
  const timer = setInterval(tick, 200);

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => fireworks.resize(), 150);
  };
  window.addEventListener("resize", onResize);

  const onVisibility = () => {
    fireworks.setAmbient(!document.hidden);
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    /** Lets the game set off a shell of its own — used when a board is cleared. */
    cheer(power = 1.1) {
      fireworks.launch({ power });
    },
    stop() {
      clearInterval(timer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      fireworks.stop();
    },
  };
}
