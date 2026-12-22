"use client";

import { useEffect, useRef } from "react";
import { REDUCED_QUERY } from "@/lib/motion";

// Swoops in glass-relative units (0..1): cubic beziers, drawn one after another.
type Swoop = { p: number[]; from: number; to: number; size: number };
const SWOOPS: Swoop[] = [
  { p: [-0.05, 0.36, 0.25, 0.08, 0.62, 0.52, 1.05, 0.22], from: 0.0, to: 0.42, size: 0.36 },
  { p: [1.05, 0.46, 0.72, 0.72, 0.34, 0.32, -0.05, 0.62], from: 0.3, to: 0.72, size: 0.38 },
  { p: [-0.02, 0.86, 0.3, 0.62, 0.62, 1.0, 1.04, 0.66], from: 0.6, to: 1.0, size: 0.38 },
];
const START_DELAY = 600;
const DURATION = 1800;
const MAX_DPR = 1.5;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Seeded so every page load (and every screen recording) looks the same.
function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function sprite(size: number, stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([at, color]) => grad.addColorStop(at, color));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export default function MirrorFog({ surface }: { surface: React.RefObject<HTMLElement> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    const host = surface.current;
    const done = () => root.setAttribute("data-hero-ready", "true");
    const unveil = () => root.classList.remove("fog-pending");
    const ctx = canvas?.getContext("2d");

    if (!canvas || !host || !ctx || window.matchMedia(REDUCED_QUERY).matches) {
      unveil();
      done();
      return;
    }

    let width = 0;
    let height = 0;
    let frame = 0;
    let finished = false;
    let start = 0;
    let stamped = SWOOPS.map(() => 0); // distance already wiped, per swoop
    const brush = sprite(128, [[0, "rgba(0,0,0,1)"], [0.35, "rgba(0,0,0,.7)"], [0.7, "rgba(0,0,0,.25)"], [1, "rgba(0,0,0,0)"]]);

    const paintFog = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(178,194,206,0.86)";
      ctx.fillRect(0, 0, width, height);

      const rnd = random(7);
      const soft = sprite(128, [[0, "rgba(232,240,246,.5)"], [1, "rgba(232,240,246,0)"]]);
      const dim = sprite(128, [[0, "rgba(120,140,158,.3)"], [1, "rgba(120,140,158,0)"]]);
      for (let i = 0; i < 70; i++) {
        const r = 40 + rnd() * Math.max(width, height) * 0.18;
        ctx.drawImage(i % 3 ? soft : dim, rnd() * width - r, rnd() * height - r, r * 2, r * 2);
      }
      // fine condensation grain
      const grains = Math.min(9000, Math.round((width * height) / 90));
      for (let i = 0; i < grains; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.08 + rnd() * 0.28})`;
        ctx.beginPath();
        ctx.arc(rnd() * width, rnd() * height, 0.4 + rnd() * rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const wipe = (x: number, y: number, r: number, alpha = 1) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = alpha;
      ctx.drawImage(brush, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    };

    const point = (s: Swoop, t: number) => {
      const u = 1 - t;
      const [x0, y0, x1, y1, x2, y2, x3, y3] = s.p;
      const at = (a: number, b: number, c: number, d: number) =>
        u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
      return [at(x0, x1, x2, x3) * width, at(y0, y1, y2, y3) * height];
    };

    // Stamps are placed by curve position, not by frame, so the result does not
    // depend on the frame rate.
    const drawSwoops = (progress: number) => {
      SWOOPS.forEach((s, i) => {
        const local = Math.min(1, Math.max(0, (progress - s.from) / (s.to - s.from)));
        const target = Math.floor(ease(local) * 140);
        const r = s.size * Math.min(Math.max(width, height * 0.6), height) * 0.55;
        for (; stamped[i] < target; stamped[i]++) {
          const [x, y] = point(s, stamped[i] / 139);
          wipe(x, y, r * 1.15, 0.3);
        }
      });
    };

    // Droplets run down after the wipe, leaving thin clear trails.
    const drops = [[0.16, 0.12, 0.2], [0.83, 0.07, 0.34], [0.9, 0.4, 0.22], [0.08, 0.55, 0.18]];
    const runDrops = (from: number) => {
      const last = drops.map(() => 0);
      const tick = (now: number) => {
        const t = Math.min(1, (now - from) / 5000);
        drops.forEach(([x, y, len], i) => {
          const target = Math.floor(ease(t) * len * height);
          for (; last[i] < target; last[i] += 2) {
            const dx = Math.sin(last[i] / 23 + i) * 2;
            wipe(x * width + dx, y * height + last[i], 4.5, 0.75);
          }
        });
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, Math.max(0, (now - start - START_DELAY) / DURATION));
      drawSwoops(progress);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      finished = true;
      done();
      runDrops(now);
    };

    paintFog();
    unveil();
    frame = requestAnimationFrame(tick);

    // ── Visitor wiping: mouse movement or touch drag ────────────────────────
    let prev: { x: number; y: number } | null = null;
    const move = (e: PointerEvent) => {
      if (!finished) return;
      const box = canvas.getBoundingClientRect();
      const next = { x: e.clientX - box.left, y: e.clientY - box.top };
      const from = prev ?? next;
      const r = Math.max(34, Math.min(width, height) * 0.09);
      const steps = Math.max(1, Math.ceil(Math.hypot(next.x - from.x, next.y - from.y) / (r / 5)));
      for (let i = 1; i <= steps; i++) {
        wipe(from.x + ((next.x - from.x) * i) / steps, from.y + ((next.y - from.y) * i) / steps, r, 0.55);
      }
      prev = next;
    };
    const lift = () => { prev = null; };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    host.addEventListener("pointerup", lift);
    host.addEventListener("pointercancel", lift);
    host.addEventListener("pointerleave", lift);

    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return;
      paintFog();
      stamped = SWOOPS.map(() => 0);
      if (finished) drawSwoops(1);
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerup", lift);
      host.removeEventListener("pointercancel", lift);
      host.removeEventListener("pointerleave", lift);
      root.removeAttribute("data-hero-ready");
    };
  }, [surface]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fog-canvas" />;
}
