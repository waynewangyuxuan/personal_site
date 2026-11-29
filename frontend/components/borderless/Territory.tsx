"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Move, MoveHorizontal, MoveVertical } from "lucide-react";
import { Side, usePage, type Lang } from "@/components/borderless/PageTranslation";

// One block of the page with a border through it. The content is laid out twice in the same
// place: as written (English, on the page's paper) and in your language (Chinese, on ink).
// The translated copy is clipped to one side of the border, and the visitor drags the border.

type Pt = [number, number];

// "fixed": the border keeps one direction. `angle` is where the translated side lies, in degrees:
//   0 = to the right, 90 = below, 180 = to the left, -90 = above.
// "free": the border turns as it is dragged. The translated side always holds `origin`, a corner
//   given in 0..1, so the border can be pulled out of that corner in any direction.
type Mode = { kind: "fixed"; angle: number } | { kind: "free"; origin: Pt };

// Where a border is heading: its opening position, or all the way to one language.
type Wanted = "teaser" | Lang;

const SWEEP_MS = 900;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// The part of a w×h box on the side of the line through `at` that `normal` points to.
function halfBox(w: number, h: number, at: Pt, normal: Pt): Pt[] {
  const corners: Pt[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const depth = (p: Pt) => (p[0] - at[0]) * normal[0] + (p[1] - at[1]) * normal[1];
  const out: Pt[] = [];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4];
    const da = depth(a);
    const db = depth(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}

function area(points: Pt[]) {
  let sum = 0;
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    sum += a[0] * b[1] - b[0] * a[1];
  });
  return Math.abs(sum) / 2;
}

const gripLabel: Record<Lang, string> = { en: "Drag the border between the original and the translation", zh: "拖动原文和译文之间的分界线" };

export function Territory({
  mode,
  teaser,
  children,
  id,
  hint,
}: {
  mode: Mode;
  // Where the border's handle rests when the page opens, in 0..1 of the block.
  teaser: Pt;
  children: ReactNode;
  id?: string;
  // A word beside the handle until it has been dragged once.
  hint?: Record<Lang, string>;
}) {
  const page = usePage();
  const box = useRef<HTMLDivElement>(null);
  const original = useRef<HTMLDivElement>(null);
  const translated = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const [touched, setTouched] = useState(false);

  // The handle's place in 0..1 of the block; it starts where nothing is translated yet.
  const state = useRef({
    w: 0,
    h: 0,
    x: 0,
    y: 0,
    placed: false,
    raf: 0,
    timer: 0,
    inView: false,
    wanted: "teaser" as Wanted,
    // What the border last settled on; "manual" once the visitor has dragged it.
    at: "en" as Wanted | "manual",
    dragging: false,
  });

  useEffect(() => {
    const s = state.current;
    const el = box.current;
    if (!el) return;

    const normal = (at: Pt): Pt | null => {
      if (mode.kind === "fixed") {
        const rad = (mode.angle * Math.PI) / 180;
        return [Math.cos(rad), Math.sin(rad)];
      }
      const dx = mode.origin[0] * s.w - at[0];
      const dy = mode.origin[1] * s.h - at[1];
      const length = Math.hypot(dx, dy);
      return length < 1 ? null : [dx / length, dy / length];
    };

    const draw = () => {
      if (!s.w || !translated.current || !original.current || !grip.current) return;
      const at: Pt = [s.x * s.w, s.y * s.h];
      const n = normal(at);
      const shape = n ? halfBox(s.w, s.h, at, n) : [];
      const share = shape.length > 2 ? area(shape) / (s.w * s.h) : 0;
      const none = share < 0.002;
      const all = share > 0.998;
      translated.current.style.clipPath = none
        ? "inset(0 0 0 100%)"
        : all
          ? "none"
          : `polygon(${shape.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})`;
      // A copy that is fully covered is taken away from the keyboard and screen readers.
      translated.current.inert = none;
      original.current.inert = all;
      grip.current.style.transform = `translate(${clamp(at[0], 30, s.w - 30)}px, ${clamp(at[1], 30, s.h - 30)}px) translate(-50%, -50%)`;
      grip.current.style.opacity = "1";
    };

    const target = (wanted: Wanted): Pt => {
      if (wanted === "teaser") return teaser;
      if (mode.kind === "free") {
        // Out of the corner it grows from, or past the opposite one.
        return wanted === "en" ? mode.origin : [1.1 - mode.origin[0] * 1.2, 1.1 - mode.origin[1] * 1.2];
      }
      // Slide along the border's own direction until the box is all on one side.
      const n = normal([0, 0])!;
      const along = (p: Pt) => p[0] * n[0] + p[1] * n[1];
      const reach = [[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]].map((p) => along(p as Pt));
      const centre: Pt = [s.w / 2, s.h / 2];
      const to = wanted === "en" ? Math.max(...reach) + 2 : Math.min(...reach) - 2;
      const step = to - along(centre);
      return [(centre[0] + n[0] * step) / s.w, (centre[1] + n[1] * step) / s.h];
    };

    const stop = () => {
      cancelAnimationFrame(s.raf);
      clearTimeout(s.timer);
    };

    const sweep = (wanted: Wanted, delay: number) => {
      stop();
      s.at = wanted;
      const [toX, toY] = target(wanted);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.x = toX;
        s.y = toY;
        return draw();
      }
      const fromX = s.x;
      const fromY = s.y;
      s.timer = window.setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / SWEEP_MS, 1);
          s.x = fromX + (toX - fromX) * ease(t);
          s.y = fromY + (toY - fromY) * ease(t);
          draw();
          if (t < 1) s.raf = requestAnimationFrame(tick);
        };
        s.raf = requestAnimationFrame(tick);
      }, delay);
    };

    const measure = () => {
      s.w = el.offsetWidth;
      s.h = el.offsetHeight;
      if (!s.placed && s.w) {
        [s.x, s.y] = target("en");
        s.placed = true;
      }
      draw();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    measure();

    // A border moves when its block is on screen. One that is waiting moves as the block arrives,
    // the way the extension translates what you are looking at first.
    const watch = new IntersectionObserver(
      ([entry]) => {
        s.inView = entry.isIntersecting;
        if (s.inView && s.at !== s.wanted && s.at !== "manual") sweep(s.wanted, 250);
      },
      { rootMargin: "-18% 0px -18% 0px" }
    );
    watch.observe(el);

    const unregister = page.register({
      want: (lang) => {
        s.wanted = lang;
        s.at = "teaser";
        if (s.inView) sweep(lang, clamp(el.getBoundingClientRect().top / window.innerHeight, 0, 1) * 300);
      },
    });

    const handle = grip.current!;
    const follow = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      s.x = clamp((event.clientX - rect.left) / rect.width, -0.25, 1.25);
      s.y = clamp((event.clientY - rect.top) / rect.height, -0.25, 1.25);
      draw();
    };
    const down = (event: PointerEvent) => {
      stop();
      s.dragging = true;
      s.at = "manual";
      handle.setPointerCapture(event.pointerId);
      setTouched(true);
    };
    const move = (event: PointerEvent) => s.dragging && follow(event);
    const up = () => (s.dragging = false);
    const key = (event: KeyboardEvent) => {
      const step: Record<string, Pt> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] };
      const by = step[event.key];
      if (!by) return;
      event.preventDefault();
      stop();
      s.at = "manual";
      s.x = clamp(s.x + by[0], -0.25, 1.25);
      s.y = clamp(s.y + by[1], -0.25, 1.25);
      draw();
      setTouched(true);
    };
    handle.addEventListener("pointerdown", down);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
    handle.addEventListener("keydown", key);

    return () => {
      stop();
      resize.disconnect();
      watch.disconnect();
      unregister();
      handle.removeEventListener("pointerdown", down);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      handle.removeEventListener("keydown", key);
    };
    // The mode and opening position are fixed for the life of a territory.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Icon = mode.kind === "free" ? Move : Math.abs(Math.cos((mode.angle * Math.PI) / 180)) > 0.7 ? MoveHorizontal : MoveVertical;

  return (
    <div ref={box} id={id} className="bl-territory relative grid">
      <div ref={original} lang="en" className="min-w-0 [grid-area:1/1]">
        <Side.Provider value="en">{children}</Side.Provider>
      </div>
      <div ref={translated} lang="zh" className="bl-ink min-w-0 [grid-area:1/1]" style={{ clipPath: "inset(0 0 0 100%)" }}>
        <Side.Provider value="zh">{children}</Side.Provider>
      </div>
      <button
        ref={grip}
        type="button"
        aria-label={gripLabel[page.lang]}
        className="bl-grip absolute left-0 top-0 z-10 flex h-12 w-12 cursor-grab touch-none items-center justify-center rounded-full opacity-0 transition-opacity active:cursor-grabbing"
      >
        <Icon size={18} strokeWidth={1.75} />
        {hint && !touched && (
          <span className="mono pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-full bg-[var(--ink)] px-2 py-0.5 text-[11px] text-[var(--paper)]" lang={page.lang}>
            {hint[page.lang]}
          </span>
        )}
      </button>
    </div>
  );
}
