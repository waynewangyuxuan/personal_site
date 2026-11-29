"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { T, useSide, type Lang } from "@/components/borderless/PageTranslation";
import { Territory } from "@/components/borderless/Territory";

// Real pages, each captured twice at 1280x800: as it loads, and translated in place by the
// extension at the same scroll position. The two captures lie on top of each other, so the
// border shows exactly what changed and what stayed where it was.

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

const title = { en: "On real pages", zh: "在真实网页上" };
const state = { en: "as written", zh: "译成中文" };

const file = (example: Example, side: Lang) =>
  `/projects/borderless/${example.slug}-${side === "en" ? "original" : "translated"}.jpg`;

// One capture, for the side of the border it is on.
function Shot({ example }: { example: Example }) {
  const side = useSide();
  return (
    <div className="page-container py-10 md:py-14">
      <div className="mx-auto max-w-[1100px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={file(example, side)}
          alt={`${example.site}, ${state[side]}`}
          className="block aspect-[16/10] w-full rounded-lg border border-[var(--gray-300)] bg-white object-cover object-top"
        />
        <div className="mono mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs">
          <span className="min-w-0 truncate">{example.url}</span>
          <span className="shrink-0 opacity-70">
            {example.kind[side]} · {side === "en" ? example.from : `${example.from} → 中文`}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RealPages() {
  const [index, setIndex] = useState(0);
  const example = examples[index];

  // Fetch the next page's two captures ahead of the click.
  useEffect(() => {
    const next = examples[(index + 1) % examples.length];
    for (const side of ["en", "zh"] as Lang[]) new Image().src = file(next, side);
  }, [index]);

  return (
    <>
      <div className="page-container pb-6 pt-24">
        <p className="section-label mb-6">
          <T t={title} />
        </p>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {examples.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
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
      </div>
      <Territory mode={{ kind: "fixed", angle: 8 }} teaser={[0.5, 0.5]}>
        <Shot example={example} />
      </Territory>
    </>
  );
}
