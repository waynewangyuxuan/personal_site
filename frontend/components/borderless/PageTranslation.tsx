"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Languages } from "lucide-react";

// The Borderless page is cut into territories. In each one a border line divides the page as it
// was written (English) from the page in your language (Chinese), and the visitor drags the
// border. This file holds the one switch that sends every border all the way across.

export type Lang = "en" | "zh";
export type Text = Record<Lang, ReactNode>;

// What a territory lets the page ask of it.
export type Panel = { want: (lang: Lang) => void };

const Page = createContext<{
  lang: Lang;
  go: (lang: Lang) => void;
  register: (panel: Panel) => () => void;
} | null>(null);

export function usePage() {
  const page = useContext(Page);
  if (!page) throw new Error("Borderless parts must sit inside <PageTranslation>");
  return page;
}

const label: Record<Lang, string> = { en: "Translate this page", zh: "显示原文" };

export function PageTranslation({ children }: { children: ReactNode }) {
  const panels = useRef(new Set<Panel>());
  const [lang, setLang] = useState<Lang>("en");

  const register = useCallback((panel: Panel) => {
    panels.current.add(panel);
    return () => {
      panels.current.delete(panel);
    };
  }, []);

  const go = useCallback((next: Lang) => {
    setLang(next);
    panels.current.forEach((panel) => panel.want(next));
  }, []);

  // Alt+A, like the extension. On a Mac, Option+A types "å", so match the physical key.
  const langRef = useRef(lang);
  langRef.current = lang;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && !event.metaKey && !event.ctrlKey && event.code === "KeyA") {
        event.preventDefault();
        go(langRef.current === "en" ? "zh" : "en");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <Page.Provider value={{ lang, go, register }}>
      {children}
      <Pill />
    </Page.Provider>
  );
}

// The switch as it sits in the hero.
export function TranslateButton() {
  const { lang, go } = usePage();
  return (
    <button
      type="button"
      onClick={() => go(lang === "en" ? "zh" : "en")}
      className="bl-solid inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-[15px] font-medium transition-opacity hover:opacity-80"
    >
      <Languages size={18} strokeWidth={1.75} />
      <span lang={lang}>{label[lang]}</span>
      <kbd className="mono hidden rounded border border-current px-1.5 text-xs opacity-70 sm:inline">Alt+A</kbd>
    </button>
  );
}

// The same switch, kept at the thumb once the hero has scrolled away.
function Pill() {
  const { lang, go } = usePage();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("bl-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting), { threshold: 0.15 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <button
      type="button"
      onClick={() => go(lang === "en" ? "zh" : "en")}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-[#2e2e38] py-2 pl-2 pr-4 text-sm text-[#f9f9fb] transition-[opacity,transform] duration-300 md:bottom-8 md:right-8 ${
        show ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/projects/borderless-icon.svg" alt="" width={26} height={26} className="rounded-md bg-[#f9f9fb] p-0.5" />
      <span lang={lang}>{label[lang]}</span>
    </button>
  );
}
