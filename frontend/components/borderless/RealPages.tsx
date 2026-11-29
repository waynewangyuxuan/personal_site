"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { Tr, usePageLang, type Lang } from "@/components/borderless/PageTranslation";

// Real pages, each captured twice at 1280x800: as it loads, and translated in place by the
// extension, at the same scroll position. Switching shows what changed and what stayed put.

type Example = { slug: string; site: string; from: string; url: string; kind: Record<Lang, string> };

const examples: Example[] = [
  { slug: "paulgraham", site: "Paul Graham", from: "EN", url: "paulgraham.com/greatwork.html", kind: { en: "Essay", zh: "长文" } },
  { slug: "anthropic-agents", site: "Anthropic", from: "EN", url: "anthropic.com/engineering/building-effective-agents", kind: { en: "Engineering blog", zh: "技术博客" } },
  { slug: "react", site: "React", from: "EN", url: "react.dev/learn/thinking-in-react", kind: { en: "Docs with code", zh: "带代码的文档" } },
  { slug: "rust-book", site: "The Rust Book", from: "EN", url: "doc.rust-lang.org/book/ch04-01-what-is-ownership.html", kind: { en: "Book", zh: "书" } },
  { slug: "lilianweng", site: "Lil'Log", from: "EN", url: "lilianweng.github.io/posts/2023-06-23-agent", kind: { en: "Research blog", zh: "研究博客" } },
  { slug: "wikipedia", site: "Wikipedia", from: "EN", url: "en.wikipedia.org/wiki/Transformer_(deep_learning_architecture)", kind: { en: "Encyclopedia", zh: "百科" } },
  { slug: "hn", site: "Hacker News", from: "EN", url: "news.ycombinator.com", kind: { en: "A list of links", zh: "链接列表" } },
  { slug: "de-wikipedia", site: "Wikipedia", from: "DE", url: "de.wikipedia.org/wiki/Bauhaus", kind: { en: "Encyclopedia, in German", zh: "德文百科" } },
];

const copy = {
  original: { en: "Original", zh: "原文" },
  translated: { en: "Translated", zh: "译文" },
  toggle: { en: "Switch between original and translation", zh: "切换原文和译文" },
};

const WIPE_MS = 700;

export function RealPages() {
  const lang = usePageLang();
  const [index, setIndex] = useState(0);
  const [translated, setTranslated] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const seen = useInView(frame, { once: true, amount: 0.6 });
  const example = examples[index];

  // Which example's translated image has loaded, so the wipe never uncovers a blank frame.
  const [loaded, setLoaded] = useState<string | null>(null);
  const translatedImg = useRef<HTMLImageElement>(null);
  // The page is pre-rendered, so the image can finish loading before React listens for it.
  useEffect(() => {
    if (translatedImg.current?.complete && translatedImg.current.naturalWidth) setLoaded(example.slug);
  }, [example.slug]);

  // Each page opens as it loads, then translates by itself, so the change shows without a click.
  useEffect(() => {
    if (!seen || loaded !== example.slug) return;
    const timer = window.setTimeout(() => setTranslated(true), 700);
    return () => clearTimeout(timer);
  }, [seen, loaded, example.slug]);

  // Fetch the next example's pair ahead of the click.
  useEffect(() => {
    if (!seen) return;
    const next = examples[(index + 1) % examples.length].slug;
    for (const state of ["original", "translated"]) new Image().src = `/projects/borderless/${next}-${state}.jpg`;
  }, [seen, index]);

  const src = (state: "original" | "translated") => `/projects/borderless/${example.slug}-${state}.jpg`;

  return (
    <div>
      <div className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {examples.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setTranslated(false);
              setIndex(i);
            }}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
              i === index
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                : "border-[var(--gray-300)] text-[var(--gray-700)] hover:border-[var(--gray-500)]"
            )}
          >
            {item.site}
            <span className="mono text-[10px] opacity-60">{item.from}</span>
          </button>
        ))}
      </div>

      {/* A browser window: the toolbar's Borderless icon switches, like the real one. */}
      <div ref={frame} className="overflow-hidden rounded-xl border border-[var(--gray-300)] bg-[var(--paper)]">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-3 py-2 md:px-4">
          <span className="hidden gap-1.5 sm:flex" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gray-300)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gray-300)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gray-300)]" />
          </span>
          <span className="mono min-w-0 flex-1 truncate rounded-full bg-[var(--gray-100)] px-3 py-1 text-[11px] text-[var(--gray-600)]">
            {example.url}
          </span>
          <button
            type="button"
            onClick={() => setTranslated((on) => !on)}
            aria-pressed={translated}
            aria-label={copy.toggle[lang]}
            title={copy.toggle[lang]}
            className={cn(
              "shrink-0 rounded-md p-0.5 transition-[box-shadow,opacity] hover:opacity-80",
              translated && "ring-1 ring-[var(--gray-500)]"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/projects/borderless-icon.svg" alt="" width={24} height={24} className="bl-icon block" />
          </button>
        </div>

        <div className="relative aspect-[16/10] w-full bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src("original")} alt={`${example.site}, ${copy.original[lang]}`} className="absolute inset-0 h-full w-full object-cover object-top" loading="lazy" />
          {/* The translation is uncovered from the top down, the way the page changes. Back is instant. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={example.slug}
            ref={translatedImg}
            src={src("translated")}
            alt={`${example.site}, ${copy.translated[lang]}`}
            aria-hidden={!translated}
            className="absolute inset-0 h-full w-full object-cover object-top"
            style={{
              clipPath: translated ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
              transition: translated ? `clip-path ${WIPE_MS}ms cubic-bezier(0.3, 0, 0.2, 1)` : "none",
            }}
            onLoad={() => setLoaded(example.slug)}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <span className="text-[var(--gray-600)]">{example.kind[lang]}</span>
        <span className="mono text-xs">
          <span className={translated ? "text-[var(--gray-500)]" : "text-[var(--foreground)]"}>
            <Tr t={copy.original} />
          </span>
          <span className="text-[var(--gray-500)]"> {example.from} → 中文 </span>
          <span className={translated ? "text-[var(--foreground)]" : "text-[var(--gray-500)]"}>
            <Tr t={copy.translated} />
          </span>
        </span>
      </div>
    </div>
  );
}
