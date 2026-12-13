/**
 * The payoff for a match, on a canvas over the board: a spark that runs the connecting line,
 * stars bursting from both animals, the points floating up, and fireworks when the picture
 * is uncovered. Silent and empty for players who ask for reduced motion.
 */

const TAU = Math.PI * 2;
const COLORS = ["#ffd34d", "#ff7aa2", "#7ad7ff", "#9be36b", "#ffffff", "#ff9a4d"];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);

export function createBurst(canvas) {
  const ctx = canvas.getContext("2d");
  let parts = [];
  let width = 0;
  let height = 0;
  let running = false;
  let last = 0;

  function resize(w, h) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = w;
    height = h;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function wake() {
    if (running || !parts.length) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  function stars(x, y, size, count) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + rnd(-0.3, 0.3);
      const speed = rnd(1.6, 4.4) * size;
      parts.push({ k: "star", x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - size, g: size * 9, r: rnd(0.08, 0.19) * size, spin: rnd(-9, 9), c: COLORS[i % COLORS.length], t: 0, life: rnd(0.45, 0.8) });
    }
    parts.push({ k: "ring", x, y, r: size * 0.3, grow: size * 3.2, t: 0, life: 0.34 });
  }

  /** `path` is the core's list of {r, c}; `size` is one cell in pixels. */
  function match(path, size, { points, combo }) {
    if (still()) return;
    const line = path.map((p) => ({ x: p.c * size + size / 2, y: p.r * size + size / 2 }));
    const a = line[0];
    const b = line[line.length - 1];
    const count = Math.min(18, 8 + combo * 2);
    stars(a.x, a.y, size, count);
    stars(b.x, b.y, size, count);
    parts.push({ k: "runner", line, size, t: 0, life: 0.3 });
    const mid = line[Math.floor((line.length - 1) / 2)];
    const next = line[Math.floor((line.length - 1) / 2) + 1] ?? mid;
    parts.push({ k: "score", x: (mid.x + next.x) / 2, y: Math.max(size * 1.9, (mid.y + next.y) / 2), text: `+${points}`, size: size * (combo > 2 ? 0.56 : 0.44), t: 0, life: 0.85 });
    wake();
  }

  /** Six fireworks over the uncovered picture. */
  function finale(size) {
    if (still()) return;
    for (let i = 0; i < 6; i++) parts.push({ k: "rocket", x: rnd(0.15, 0.85) * width, y: rnd(0.15, 0.6) * height, size, t: -i * 0.28, life: 0.01 });
    wake();
  }

  function along(line, k) {
    const lengths = line.slice(1).map((p, i) => Math.hypot(p.x - line[i].x, p.y - line[i].y));
    let left = lengths.reduce((s, n) => s + n, 0) * k;
    for (let i = 0; i < lengths.length; i++) {
      if (left <= lengths[i]) {
        const f = lengths[i] ? left / lengths[i] : 0;
        return { x: line[i].x + (line[i + 1].x - line[i].x) * f, y: line[i].y + (line[i + 1].y - line[i].y) * f };
      }
      left -= lengths[i];
    }
    return line[line.length - 1];
  }

  function star(x, y, r, angle) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = angle + (i / 10) * TAU;
      const d = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
  }

  function draw(p, dt) {
    const k = Math.min(1, p.t / p.life);
    if (p.k === "star") {
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = p.c;
      ctx.strokeStyle = "rgba(120,60,0,.45)";
      ctx.lineWidth = 1;
      star(p.x, p.y, p.r * (1 - k * 0.4), p.spin * p.t);
      ctx.fill();
      ctx.stroke();
    } else if (p.k === "ring") {
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = "#fff6c8";
      ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + p.grow * k * (1 - k / 2), 0, TAU);
      ctx.stroke();
    } else if (p.k === "runner") {
      for (let i = 0; i < 9; i++) {
        const at = along(p.line, Math.max(0, k - i * 0.035));
        ctx.globalAlpha = 1 - i / 9;
        ctx.fillStyle = i ? "#ffd34d" : "#ffffff";
        ctx.beginPath();
        ctx.arc(at.x, at.y, p.size * 0.16 * (1 - i / 11), 0, TAU);
        ctx.fill();
      }
    } else if (p.k === "score") {
      const pop = 1 + Math.max(0, 0.16 - p.t) * 3;
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      ctx.font = `900 ${Math.round(p.size * pop)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(96,44,0,.9)";
      ctx.fillStyle = "#fff1a8";
      const y = p.y - p.size * 1.6 * k;
      ctx.strokeText(p.text, p.x, y);
      ctx.fillText(p.text, p.x, y);
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    ctx.clearRect(0, 0, width, height);
    const alive = [];
    const spawned = parts;
    parts = [];
    for (const p of spawned) {
      p.t += dt;
      if (p.t < 0) {
        alive.push(p);
        continue;
      }
      if (p.k === "rocket") {
        stars(p.x, p.y, p.size, 22); // lands in `parts`, drawn from the next frame
        continue;
      }
      if (p.t >= p.life) continue;
      ctx.save();
      draw(p, dt);
      ctx.restore();
      alive.push(p);
    }
    parts = alive.concat(parts);
    running = parts.length > 0;
    if (running) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, width, height);
  }

  function reset() {
    parts = [];
    ctx.clearRect(0, 0, width, height);
  }

  return { resize, match, finale, reset };
}
