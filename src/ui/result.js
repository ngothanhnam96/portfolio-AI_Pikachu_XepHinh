/** What moves on a result card: a parade of animals, numbers counting up and, on a win, confetti. */

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Five animals in a row; they hop after a cleared level and doze after a lost one. */
export function parade(animals, level, won) {
  const faces = Array.from({ length: 5 }, (_, i) => animals[(level * 5 + i * 7) % animals.length].emoji);
  return `<div class="parade ${won ? "hop" : "doze"}" aria-hidden="true">${faces.map((f, i) => `<span style="--i:${i}">${f}</span>`).join("")}</div>`;
}

function countUp(el, i) {
  const to = Number(el.dataset.count);
  if (still() || !Number.isFinite(to)) return;
  const prefix = el.dataset.prefix ?? "";
  const final = el.textContent;
  const start = performance.now() + 250 + i * 450;
  el.textContent = `${prefix}0`;
  const step = (now) => {
    const k = Math.min(1, Math.max(0, now - start) / 800);
    el.textContent = k < 1 ? `${prefix}${Math.round(to * (1 - (1 - k) ** 3)).toLocaleString("vi-VN")}` : final;
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Start the counting on a freshly opened card, and rain confetti if it is a celebration. */
export function settle(overlay, panel, { party }) {
  overlay.querySelector(".confetti")?.remove();
  panel.querySelectorAll("[data-count]").forEach(countUp);
  if (!party || still()) return;
  const el = document.createElement("div");
  el.className = "confetti";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${Math.random() * 100}%;--drift:${(Math.random() - 0.5) * 140}px;animation-delay:${Math.random() * 1.5}s;animation-duration:${1.6 + Math.random() * 1.4}s"></i>`).join("");
  overlay.append(el);
  setTimeout(() => el.remove(), 4800);
}
