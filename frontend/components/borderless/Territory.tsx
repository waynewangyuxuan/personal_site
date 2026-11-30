"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ElementType, type ReactNode } from "react";
import { Move, MoveHorizontal, MoveVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePage, type Lang, type Text } from "@/components/borderless/PageTranslation";

// One block of the page with a border through it. On one side of the border the ground is ink
// and the text is in your language; on the other the page is as it was written.
//
// The text is laid out once. Each unit of it (a clause, a heading, a label) is whole in one
// language: it turns when the border passes the place where it starts, and the lines around it
// reflow, because the two languages take different room. Nothing is sliced through a letter.
// Text takes its color from the ground under it, so a line that crosses the border stays
// readable on both sides.

type Pt = [number, number];

// "fixed": the border keeps one direction. `angle` is where the translated side lies, in degrees:
//   0 = to the right, 90 = below, 180 = to the left, -90 = above.
// "free": the border turns as it is dragged. The translated side always holds `origin`, a corner
//   given in 0..1, so the border can be pulled out of that corner in any direction.
type Mode = { kind: "fixed"; angle: number } | { kind: "free"; origin: Pt };

// Where a border is heading: its opening position, or all the way to one language.
type Wanted = "teaser" | Lang;

const SWEEP_MS = 1100;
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

const polygon = (shape: Pt[], dx = 0, dy = 0) =>
  shape.length > 2 ? `polygon(${shape.map((p) => `${(p[0] - dx).toFixed(1)}px ${(p[1] - dy).toFixed(1)}px`).join(",")})` : "inset(0 0 0 100%)";

// What a territory keeps track of for the content inside it.
const Ground = createContext<{
  unit: (el: HTMLElement) => () => void;
  cut: (el: HTMLElement) => () => void;
} | null>(null);

function show(unit: HTMLElement, zh: boolean) {
  (unit.children[0] as HTMLElement).hidden = zh;
  (unit.children[1] as HTMLElement).hidden = !zh;
  unit.dataset.shown = zh ? "zh" : "en";
}

// A unit of text in both languages. Inside a territory it turns when the border passes the place
// where it starts; outside one it follows the page's switch.
export function U({ t, as: Tag = "span", className }: { t: Text; as?: ElementType; className?: string }) {
  const ground = useContext(Ground);
  const { lang } = usePage();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ground && ref.current ? ground.unit(ref.current) : undefined), [ground]);
  // Inside a territory these stay as rendered and the territory flips them itself.
  const zh = !ground && lang === "zh";
  return (
    <Tag ref={ref} className={className}>
      <span lang="en" hidden={zh}>
        {t.en}
      </span>
      <span lang="zh" hidden={!zh}>
        {t.zh}
      </span>
    </Tag>
  );
}

// Clauses of one paragraph, each a unit, so the paragraph turns a clause at a time.
export function Flow({ parts }: { parts: [ReactNode, ReactNode][] }) {
  return (
    <>
      {parts.map(([en, zh], index) => (
        <U key={index} t={{ en, zh }} />
      ))}
    </>
  );
}

// Something that really is cut by the border: the name, a picture. Its two versions are the same
// size and lie on top of each other, and the border shows one on each side.
export function Cut({ en, zh, className }: { en: ReactNode; zh: ReactNode; className?: string }) {
  const ground = useContext(Ground);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ground && ref.current ? ground.cut(ref.current) : undefined), [ground]);
  return (
    <div className={cn("grid", className)}>
      <div className="[grid-area:1/1]" lang="en">
        {en}
      </div>
      <div ref={ref} className="bl-cut [grid-area:1/1]" lang="zh" aria-hidden style={{ clipPath: "inset(0 0 0 100%)" }}>
        {zh}
      </div>
    </div>
  );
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
  const ink = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const [touched, setTouched] = useState(false);

  const state = useRef({
    units: [] as HTMLElement[],
    sorted: false,
    cuts: new Set<HTMLElement>(),
    settle: () => {},
    // The handle's place in pixels from the block's top left corner.
    x: 0,
    y: 0,
    width: 0,
    placed: false,
    raf: 0,
    timer: 0,
    moving: false,
    inView: false,
    wanted: "teaser" as Wanted,
    // What the border last settled on; "manual" once the visitor has dragged it.
    at: "en" as Wanted | "manual",
  });

  const ground = useMemo(
    () => ({
      unit: (el: HTMLElement) => {
        const s = state.current;
        s.units.push(el);
        s.sorted = false;
        s.settle();
        return () => {
          s.units = s.units.filter((unit) => unit !== el);
        };
      },
      cut: (el: HTMLElement) => {
        const s = state.current;
        s.cuts.add(el);
        s.settle();
        return () => {
          s.cuts.delete(el);
        };
      },
    }),
    []
  );

  useEffect(() => {
    const s = state.current;
    const el = box.current;
    if (!el) return;

    const normal = (at: Pt, w: number, h: number): Pt | null => {
      if (mode.kind === "fixed") {
        const rad = (mode.angle * Math.PI) / 180;
        return [Math.cos(rad), Math.sin(rad)];
      }
      const dx = mode.origin[0] * w - at[0];
      const dy = mode.origin[1] * h - at[1];
      const length = Math.hypot(dx, dy);
      return length < 1 ? null : [dx / length, dy / length];
    };

    // Put every unit in the language of the side it starts on, then draw the border. A unit that
    // turns changes the lines after it, so later units are measured after earlier ones settle,
    // and the pass repeats while the block's own height is still changing.
    const settle = () => {
      if (!el.offsetWidth || !ink.current || !grip.current) return;
      if (!s.sorted) {
        s.units.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        s.sorted = true;
      }
      const at: Pt = [s.x, s.y];
      let w = el.offsetWidth;
      let h = el.offsetHeight;
      let n = normal(at, w, h);
      for (let pass = 0; pass < 4; pass++) {
        const frame = el.getBoundingClientRect();
        let turned = false;
        for (const unit of s.units) {
          const first = unit.getClientRects()[0];
          if (!first) continue;
          const dx = first.left - frame.left + 4 - at[0];
          const dy = first.top - frame.top + first.height / 2 - at[1];
          const inside = !!n && dx * n[0] + dy * n[1] >= 0;
          if (inside !== (unit.dataset.shown === "zh")) {
            show(unit, inside);
            turned = true;
          }
        }
        w = el.offsetWidth;
        h = el.offsetHeight;
        n = normal(at, w, h);
        if (!turned) break;
      }

      const shape = n ? halfBox(w, h, at, n) : [];
      ink.current.style.clipPath = polygon(shape);
      const frame = el.getBoundingClientRect();
      s.cuts.forEach((cut) => {
        const rect = cut.getBoundingClientRect();
        cut.style.clipPath = polygon(shape, rect.left - frame.left, rect.top - frame.top);
      });
      grip.current.style.transform = `translate(${clamp(at[0], 30, w - 30)}px, ${clamp(at[1], 30, h - 30)}px) translate(-50%, -50%)`;
      grip.current.style.opacity = "1";
    };
    s.settle = settle;

    // A resting place for the handle, in pixels, for the block as it is now.
    const target = (wanted: Wanted): Pt => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (wanted === "teaser") return [teaser[0] * w, teaser[1] * h];
      if (mode.kind === "free") {
        // Into the corner it grows from, or past the opposite one.
        const [ox, oy] = mode.origin;
        return wanted === "en" ? [ox * w, oy * h] : [(1.1 - ox * 1.2) * w, (1.1 - oy * 1.2) * h];
      }
      // Slide along the border's own direction until the box is all on one side.
      const n = normal([0, 0], w, h)!;
      const along = (p: Pt) => p[0] * n[0] + p[1] * n[1];
      const reach = [[0, 0], [w, 0], [w, h], [0, h]].map((p) => along(p as Pt));
      const centre: Pt = [w / 2, h / 2];
      const step = (wanted === "en" ? Math.max(...reach) + 2 : Math.min(...reach) - 2) - along(centre);
      return [centre[0] + n[0] * step, centre[1] + n[1] * step];
    };

    const stop = () => {
      cancelAnimationFrame(s.raf);
      clearTimeout(s.timer);
      s.moving = false;
    };

    const sweep = (wanted: Wanted, delay: number) => {
      stop();
      s.at = wanted;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // Units turning change the block's height, so aim twice.
        for (let i = 0; i < 2; i++) {
          [s.x, s.y] = target(wanted);
          settle();
        }
        return;
      }
      const [fromX, fromY] = [s.x, s.y];
      s.moving = true;
      s.timer = window.setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / SWEEP_MS, 1);
          // The block changes height as its text turns, so the aim is taken again each frame.
          const [toX, toY] = target(wanted);
          s.x = fromX + (toX - fromX) * ease(t);
          s.y = fromY + (toY - fromY) * ease(t);
          settle();
          if (t < 1) s.raf = requestAnimationFrame(tick);
          else s.moving = false;
        };
        s.raf = requestAnimationFrame(tick);
      }, delay);
    };

    const resize = new ResizeObserver(() => {
      const width = el.offsetWidth;
      if (!s.placed && width) {
        [s.x, s.y] = target("en");
        s.placed = true;
      } else if (width !== s.width && !s.moving && s.at !== "manual") {
        // A new width moves everything; a border at rest goes back to its resting place.
        [s.x, s.y] = target(s.at);
      }
      s.width = width;
      if (!s.moving) settle();
    });
    resize.observe(el);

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
    let dragging = false;
    const down = (event: PointerEvent) => {
      stop();
      dragging = true;
      s.at = "manual";
      handle.setPointerCapture(event.pointerId);
      setTouched(true);
    };
    const move = (event: PointerEvent) => {
      if (!dragging) return;
      const frame = el.getBoundingClientRect();
      s.x = clamp(event.clientX - frame.left, -0.25 * frame.width, 1.25 * frame.width);
      s.y = clamp(event.clientY - frame.top, -0.25 * frame.height, 1.25 * frame.height);
      settle();
    };
    const up = () => (dragging = false);
    const key = (event: KeyboardEvent) => {
      const step: Record<string, Pt> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] };
      const by = step[event.key];
      if (!by) return;
      event.preventDefault();
      stop();
      s.at = "manual";
      s.x = clamp(s.x + by[0] * el.offsetWidth, -0.25 * el.offsetWidth, 1.25 * el.offsetWidth);
      s.y = clamp(s.y + by[1] * el.offsetHeight, -0.25 * el.offsetHeight, 1.25 * el.offsetHeight);
      settle();
      setTouched(true);
    };
    handle.addEventListener("pointerdown", down);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
    handle.addEventListener("keydown", key);

    return () => {
      stop();
      s.settle = () => {};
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
      {/* The ground: the page's paper, and ink on the translated side of the border. */}
      <div className="bl-paper [grid-area:1/1]" aria-hidden>
        <div ref={ink} className="bl-ink h-full w-full" style={{ clipPath: "inset(0 0 0 100%)" }} />
      </div>
      <div className="min-w-0 [grid-area:1/1]">
        <Ground.Provider value={ground}>{children}</Ground.Provider>
      </div>
      <button
        ref={grip}
        type="button"
        aria-label={gripLabel[page.lang]}
        className="bl-grip absolute left-0 top-0 z-10 flex h-12 w-12 cursor-grab touch-none items-center justify-center rounded-full opacity-0 transition-opacity active:cursor-grabbing"
      >
        <Icon size={18} strokeWidth={1.75} />
        {hint && !touched && (
          <span className="mono pointer-events-none absolute left-full ml-2 whitespace-nowrap rounded-full bg-[var(--ink)] px-2.5 py-0.5 text-xs text-[var(--paper)]" lang={page.lang}>
            {hint[page.lang]}
          </span>
        )}
      </button>
    </div>
  );
}
