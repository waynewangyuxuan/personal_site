"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

// The Borderless page is its own demo: it opens in English and translates itself into Chinese
// the way the extension translates a page. What is on screen changes first, nearest the middle
// first, then the rest of the page; going back to the original is instant.

export type Lang = "en" | "zh";

type Setter = (lang: Lang) => void;

const PageLang = createContext<{
  lang: Lang;
  register: (el: HTMLElement, set: Setter) => () => void;
} | null>(null);

function usePage() {
  const page = useContext(PageLang);
  if (!page) throw new Error("Borderless text must sit inside <PageTranslation>");
  return page;
}

// The language the page is in, or heading to while it translates.
export function usePageLang() {
  return usePage().lang;
}

const copy = {
  translate: { en: "Translate this page", zh: "翻译这一页" },
  original: { en: "Show the original", zh: "显示原文" },
};

// Timing of the wave: on-screen blocks one after another, then the rest of the page faster.
const FIRST_MS = 120;
const VISIBLE_STEP_MS = 70;
const REST_GAP_MS = 250;
const REST_STEP_MS = 20;

export function PageTranslation({ children }: { children: ReactNode }) {
  const blocks = useRef(new Map<HTMLElement, Setter>());
  const timers = useRef<number[]>([]);
  const [lang, setLang] = useState<Lang>("en");
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const register = useCallback((el: HTMLElement, set: Setter) => {
    blocks.current.set(el, set);
    return () => {
      blocks.current.delete(el);
    };
  }, []);

  const toggle = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const next: Lang = lang === "en" ? "zh" : "en";
    setLang(next);

    const all = [...blocks.current.entries()];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (next === "en" || reduced) {
      all.forEach(([, set]) => set(next));
      setProgress({ done: all.length, total: all.length });
      return;
    }

    const height = window.innerHeight;
    const placed = all.map(([el, set]) => {
      const box = el.getBoundingClientRect();
      return {
        set,
        top: box.top,
        visible: box.bottom > 0 && box.top < height,
        fromMiddle: Math.abs((box.top + box.bottom) / 2 - height / 2),
      };
    });
    const onScreen = placed.filter((b) => b.visible).sort((a, b) => a.fromMiddle - b.fromMiddle);
    const rest = placed.filter((b) => !b.visible).sort((a, b) => a.top - b.top);
    const order = [...onScreen, ...rest];

    setProgress({ done: 0, total: order.length });
    order.forEach((block, i) => {
      const delay =
        i < onScreen.length
          ? FIRST_MS + i * VISIBLE_STEP_MS
          : FIRST_MS + onScreen.length * VISIBLE_STEP_MS + REST_GAP_MS + (i - onScreen.length) * REST_STEP_MS;
      timers.current.push(
        window.setTimeout(() => {
          block.set(next);
          setProgress((old) => ({ ...old, done: old.done + 1 }));
        }, delay)
      );
    });
  }, [lang]);

  // Alt+A, like the extension. On a Mac, Option+A types "å", so match the physical key.
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && !event.metaKey && !event.ctrlKey && event.code === "KeyA") {
        event.preventDefault();
        toggleRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const running = lang === "zh" && progress.done < progress.total;

  return (
    <PageLang.Provider value={{ lang, register }}>
      {children}

      {/* The extension's pill, as the page's own control. */}
      <button
        type="button"
        onClick={toggle}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-[#2e2e38] py-2 pl-2 pr-4 text-[13px] text-[#f9f9fb] transition-transform hover:scale-[1.03] active:scale-100 md:bottom-8 md:right-8"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/projects/borderless-icon.svg" alt="" width={26} height={26} className="rounded-md bg-[#f9f9fb] p-0.5" />
        {running ? (
          <span className="flex items-center gap-2" aria-live="polite">
            <span className="relative h-1 w-16 overflow-hidden rounded-full bg-[#5f5f75]">
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-[#f9f9fb] transition-[width] duration-150"
                style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }}
              />
            </span>
            <span className="mono text-[11px]">
              {progress.done}/{progress.total}
            </span>
          </span>
        ) : (
          <>
            <span lang={lang}>{lang === "en" ? copy.translate.en : copy.original.zh}</span>
            <kbd className="mono hidden rounded border border-[#5f5f75] px-1.5 text-[11px] sm:inline">Alt+A</kbd>
          </>
        )}
      </button>
    </PageLang.Provider>
  );
}

// A piece of page text in both languages. It changes when the wave reaches it.
export function Tr({
  t,
  as: Tag = "span",
  className,
}: {
  t: Record<Lang, ReactNode>;
  as?: ElementType;
  className?: string;
}) {
  const { lang, register } = usePage();
  const ref = useRef<HTMLElement>(null);
  // Text that appears later, like a button that swaps in, starts in the page's language.
  const [shown, setShown] = useState<Lang>(lang);

  useEffect(() => (ref.current ? register(ref.current, setShown) : undefined), [register]);

  return (
    <Tag ref={ref} lang={shown} className={className}>
      {/* A new key restarts the fade each time the text changes into Chinese. */}
      <span key={shown} className={cn(shown === "zh" && "bl-swap")}>
        {t[shown]}
      </span>
    </Tag>
  );
}
