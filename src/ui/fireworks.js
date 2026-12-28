/**
 * Fireworks over the night sky, on a canvas behind the game. Shells climb from the rooftops,
 * hang, then open in one of five patterns; the spent sparks fall and fade. Additive drawing,
 * one animation frame loop, and nothing at all for players who ask for reduced motion.
 *
 * Kept deliberately sparse: one shell every ten to twenty seconds through the evening, and a
 * steady rather than frantic finale. This is the background to a puzzle, not the subject.
 */

const TAU = Math.PI * 2;
const MAX_PARTS = 900;
const GRAVITY = 190; // px/s² at a 900 px tall sky, scaled with the canvas

const PALETTE = [
  ["#fff2b8", "#ffd34d", "#ff9a3d"], // gold
  ["#ffe1ec", "#ff7aa2", "#e5366f"], // rose
  ["#dff4ff", "#7ad7ff", "#3b8ddd"], // ice
  ["#e9ffd9", "#9be36b", "#3fa05a"], // leaf
  ["#fff0ff", "#d9a3ff", "#8a4ddc"], // violet
  ["#ffffff", "#ffe9c4", "#ffb061"], // warm white
];

const PATTERNS = ["peony", "willow", "chrysanth", "palm", "ring"];

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createFireworks(canvas, { onBoom = null } = {}) {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let parts = [];
  let shells = [];
  let frame = 0;
  let last = 0;
  let ambient = false;
  let nextShell = 0;
  let finaleUntil = 0;
  let nextFinale = 0;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function add(part) {
    if (parts.length < MAX_PARTS) parts.push(part);
  }

  /** Opens a shell: `count` sparks in the shape of `pattern`. */
  function explode(x, y, colors, pattern, power) {
    const scale = height / 900;
    if (onBoom) onBoom(power);
    // The flash: a short, bright core.
    add({ k: "flash", x, y, r: 8 * power * scale, t: 0, life: 0.2, c: colors[0] });

    if (pattern === "ring") {
      const count = 34;
      const tilt = rnd(0, TAU);
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * TAU;
        const speed = 150 * power * scale * rnd(0.94, 1.06);
        add({
          k: "spark", x, y,
          vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 0.42 + Math.sin(tilt) * 20,
          g: 0.75, drag: 0.55, r: 1.7 * scale, t: 0, life: rnd(1.1, 1.5),
          c: colors[i % colors.length], flick: 0.4,
        });
      }
      return;
    }

    const counts = { peony: 54, willow: 40, chrysanth: 70, palm: 22 };
    const count = counts[pattern] || 90;
    for (let i = 0; i < count; i += 1) {
      const a = rnd(0, TAU);
      const z = Math.acos(rnd(-1, 1)); // even over a sphere, so the ball looks round
      const spread = Math.sin(z);
      let speed = 165 * power * scale;
      let life = rnd(1.1, 1.7);
      let drag = 1.1;
      let g = 1;
      let r = 1.8 * scale;
      let flick = 0.5;
      if (pattern === "willow") {
        speed *= rnd(0.55, 0.8);
        life = rnd(2.1, 3.1);
        drag = 2.1;
        g = 0.72;
        r = 2.1 * scale;
        flick = 0.25;
      } else if (pattern === "chrysanth") {
        speed *= i % 2 === 0 ? 1 : 0.6;
        life = rnd(1.2, 2);
      } else if (pattern === "palm") {
        speed *= rnd(0.9, 1.25);
        life = rnd(1.6, 2.4);
        r = 2.6 * scale;
        drag = 0.9;
        flick = 0.15;
      }
      add({
        k: "spark", x, y,
        vx: Math.cos(a) * spread * speed, vy: Math.sin(a) * spread * speed - rnd(0, 18),
        g, drag, r, t: 0, life, flick,
        c: colors[Math.floor(rnd(0, colors.length))],
        trail: pattern === "palm" || pattern === "willow",
      });
    }
    // A little crackling glitter in the middle of every shell.
    for (let i = 0; i < 7; i += 1) {
      const a = rnd(0, TAU);
      add({
        k: "spark", x, y,
        vx: Math.cos(a) * rnd(10, 70) * scale, vy: Math.sin(a) * rnd(10, 70) * scale,
        g: 0.4, drag: 1.6, r: 1.2 * scale, t: 0, life: rnd(1.4, 2.4),
        c: "#ffffff", flick: 0.95,
      });
    }
  }

  /** Sends one shell up from the rooftops towards `apex`. */
  function launch({ x = rnd(width * 0.1, width * 0.9), apex = rnd(height * 0.12, height * 0.46), power = rnd(0.85, 1.25), pattern = pick(PATTERNS) } = {}) {
    if (still()) return;
    const from = height * rnd(0.82, 0.94);
    const rise = Math.max(60, from - apex);
    const time = Math.sqrt(rise) / 11; // taller shells take longer, as they should
    shells.push({
      x, y: from,
      vx: rnd(-26, 26),
      vy: -rise / time,
      t: 0,
      fuse: time,
      colors: pick(PALETTE),
      pattern,
      power,
    });
    wake();
  }

  function step(dt) {
    for (const s of shells) {
      s.t += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 30 * dt;
      // A thin tail of sparks behind the climbing shell, every other frame or so.
      if (Math.random() < 0.55) {
        add({ k: "spark", x: s.x + rnd(-1, 1), y: s.y, vx: rnd(-10, 10), vy: rnd(10, 36), g: 0.3, drag: 2.4, r: 1.2, t: 0, life: rnd(0.22, 0.42), c: "#ffdca8", flick: 0.6 });
      }
    }
    const popped = shells.filter((s) => s.t >= s.fuse);
    shells = shells.filter((s) => s.t < s.fuse);
    for (const s of popped) explode(s.x, s.y, s.colors, s.pattern, s.power);

    const gScale = height / 900;
    for (const p of parts) {
      p.t += dt;
      if (p.k === "flash") continue;
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += GRAVITY * (p.g ?? 1) * gScale * dt;
      const keep = Math.max(0, 1 - (p.drag ?? 1) * dt);
      p.vx *= keep;
      p.vy *= keep;
    }
    parts = parts.filter((p) => p.t < p.life && p.y < height + 40);
  }

  function draw() {
    // Fade what is already drawn without tinting the sky: punch a hole in the old frame.
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    for (const p of parts) {
      const k = 1 - p.t / p.life;
      if (p.k === "flash") {
        const r = p.r * (1 + (1 - k) * 2.4);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, p.c);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = k * 0.6;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fill();
        continue;
      }
      let alpha = Math.min(0.82, k * 1.3);
      if (p.flick) alpha *= 1 - p.flick * (0.5 + 0.5 * Math.sin(p.t * 40 + p.x));
      if (alpha <= 0.02) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.c;
      if (p.trail && p.px !== undefined) {
        ctx.strokeStyle = p.c;
        ctx.lineWidth = p.r * 1.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + k * 0.6), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function tick(now) {
    // `frame` deliberately keeps the id of the frame now running: a launch during this tick
    // calls wake(), which must not start a second loop. It is cleared only when the loop ends.
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;

    if (now < finaleUntil) {
      if (now >= nextFinale) {
        const salvo = 1 + Math.floor(rnd(0, 2));
        for (let i = 0; i < salvo; i += 1) {
          launch({ apex: rnd(height * 0.08, height * 0.5), power: rnd(0.95, 1.3) });
        }
        nextFinale = now + rnd(420, 900);
      }
    } else if (ambient && now >= nextShell) {
      launch({ power: rnd(0.7, 0.95) });
      nextShell = now + rnd(9000, 20000);
    }

    step(dt);
    draw();

    if (parts.length || shells.length || ambient || now < finaleUntil) {
      frame = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }

  function wake() {
    if (frame || still()) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function setAmbient(on) {
    ambient = Boolean(on) && !still();
    if (ambient) {
      nextShell = performance.now() + rnd(1500, 5000);
      wake();
    }
  }

  /** The midnight show: dense salvos for `seconds`, then back to the ambient trickle. */
  function finale(seconds = 30) {
    if (still()) return;
    finaleUntil = performance.now() + seconds * 1000;
    nextFinale = 0;
    wake();
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    ambient = false;
    finaleUntil = 0;
    parts = [];
    shells = [];
    ctx.clearRect(0, 0, width, height);
  }

  resize();
  return { resize, launch, finale, setAmbient, stop, get busy() { return parts.length + shells.length; } };
}
