"use client";

import type { ReactNode } from "react";
import { Languages, Lock, type LucideIcon } from "lucide-react";
import { T, useSide, type Lang } from "@/components/borderless/PageTranslation";

// A small page with every kind of content on it, written the way the extension would leave it.
// The rules come from the extension itself (lib/segment.ts, lib/typography.ts, lib/translate.ts):
//   translated: the text of headings, paragraphs, list items, table cells, captions, buttons;
//   left alone: code, <pre>, <kbd>, math, images, SVG and its words, form fields, monospace text,
//               and text that is already in the reader's language;
//   in Chinese: full-width punctuation, a space between Chinese and Latin text or code, names
//               and the jargon engineers leave in English kept as written.
// Every row keeps one height on both sides of the border, so what is left alone lines up across it.

const other: Record<Lang, Lang> = { en: "zh", zh: "en" };

const title = { en: "Everything on a page", zh: "网页上的每一种内容" };
const legend = {
  changed: { en: "translated", zh: "翻译" },
  kept: { en: "left as it was", zh: "原样保留" },
};

const link = "underline decoration-1 underline-offset-[3px]";
const code = "mono rounded bg-[var(--gray-200)] px-1 py-px text-[0.85em]";
const key = "mono rounded border border-[var(--gray-400)] px-1.5 py-px text-[0.8em]";

function Mark({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon size={14} strokeWidth={1.75} className="mt-[0.45em] shrink-0 text-[var(--gray-500)]" aria-hidden />;
}

// Content that changes: the copy for this side, over a hidden copy of the other side that
// holds the row at the taller of the two heights.
function Changed({ en, zh }: { en: ReactNode; zh: ReactNode }) {
  const side = useSide();
  const copy = { en, zh };
  return (
    <div className="flex gap-4">
      <Mark icon={Languages} />
      <div className="grid min-w-0 flex-1">
        <div className="[grid-area:1/1]">{copy[side]}</div>
        <div className="invisible [grid-area:1/1]" lang={other[side]} aria-hidden>
          {copy[other[side]]}
        </div>
      </div>
    </div>
  );
}

// Content the extension does not touch: the same on both sides.
function Kept({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <Mark icon={Lock} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

// A chart drawn as SVG. The extension skips SVG, so the words in it stay as they are.
function Chart() {
  return (
    <svg viewBox="0 0 360 96" className="block w-full max-w-md" role="img" aria-label="First screen 1.5 s, whole page 15.6 s">
      <g fill="currentColor" fontSize="11" fontFamily="var(--font-mono)">
        <text x="0" y="22">first screen</text>
        <rect x="96" y="12" width="24" height="14" rx="2" />
        <text x="128" y="23">1.5 s</text>
        <text x="0" y="62">whole page</text>
        <rect x="96" y="52" width="250" height="14" rx="2" opacity="0.55" />
        <text x="296" y="86" opacity="0.8">15.6 s</text>
      </g>
    </svg>
  );
}

export function Specimen() {
  const side = useSide();
  return (
    <div className="page-container py-24 md:py-32">
      <p className="section-label mb-4">
        <T t={title} />
      </p>
      <p className="mono mb-10 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-[var(--gray-600)]">
        <span className="flex items-center gap-1.5">
          <Languages size={13} strokeWidth={1.75} /> <T t={legend.changed} />
        </span>
        <span className="flex items-center gap-1.5">
          <Lock size={13} strokeWidth={1.75} /> <T t={legend.kept} />
        </span>
      </p>

      <article className="max-w-3xl space-y-7 text-[17px] leading-[1.8]">
        <Changed
          en={<h2 className="text-3xl font-medium leading-tight tracking-tight md:text-4xl">How a page is read</h2>}
          zh={<h2 className="text-3xl font-medium leading-tight tracking-tight md:text-4xl">一张网页是怎么读的</h2>}
        />

        <Changed
          en={
            <p>
              A <a href="#bl-hero" className={link}>link</a> still goes where it went. <strong className="font-semibold">Bold stays bold</strong>, and{" "}
              <code className={code}>fetch()</code> stays code. Press <kbd className={key}>Alt</kbd> + <kbd className={key}>A</kbd> to switch.
            </p>
          }
          zh={
            <p>
              <a href="#bl-hero" className={link}>链接</a>还是通向原来的地方。<strong className="font-semibold">加粗还是加粗</strong>，
              <code className={code}>fetch()</code> 还是代码。按 <kbd className={key}>Alt</kbd> + <kbd className={key}>A</kbd> 切换。
            </p>
          }
        />

        <Changed
          en={
            <ul className="list-disc space-y-1 pl-5">
              <li>An agent reads the prompt one token at a time.</li>
              <li>Paul Graham published the essay in July 2023.</li>
              <li>Version 1.0.0 came out on 28 November 2026.</li>
            </ul>
          }
          zh={
            <ul className="list-disc space-y-1 pl-5">
              <li>agent 一次读 prompt 的一个 token。</li>
              <li>Paul Graham 在 2023 年 7 月发表了这篇文章。</li>
              <li>1.0.0 版在 2026 年 11 月 28 日发布。</li>
            </ul>
          }
        />

        <Kept>
          <pre className="mono overflow-x-auto rounded-lg bg-[var(--gray-200)] p-4 text-[13px] leading-relaxed" lang="en">
            {`// Count the links on a page.
const html = await (await fetch(url)).text();
const links = html.match(/<a /g).length;`}
          </pre>
        </Kept>

        <Changed
          en={
            <table className="w-full max-w-md text-left text-[15px]">
              <thead>
                <tr className="border-b border-[var(--gray-400)]">
                  <th className="py-1.5 font-medium">On 26 pages</th>
                  <th className="py-1.5 font-medium">Found</th>
                  <th className="py-1.5 font-medium">Kept</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--gray-300)]">
                  <td className="py-1.5">Links</td>
                  <td className="mono text-[13px]">9,165</td>
                  <td className="mono text-[13px]">9,165</td>
                </tr>
                <tr>
                  <td className="py-1.5">Pieces of code</td>
                  <td className="mono text-[13px]">2,719</td>
                  <td className="mono text-[13px]">2,719</td>
                </tr>
              </tbody>
            </table>
          }
          zh={
            <table className="w-full max-w-md text-left text-[15px]">
              <thead>
                <tr className="border-b border-[var(--gray-400)]">
                  <th className="py-1.5 font-medium">26 个网页</th>
                  <th className="py-1.5 font-medium">找到</th>
                  <th className="py-1.5 font-medium">保留</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--gray-300)]">
                  <td className="py-1.5">链接</td>
                  <td className="mono text-[13px]">9,165</td>
                  <td className="mono text-[13px]">9,165</td>
                </tr>
                <tr>
                  <td className="py-1.5">代码</td>
                  <td className="mono text-[13px]">2,719</td>
                  <td className="mono text-[13px]">2,719</td>
                </tr>
              </tbody>
            </table>
          }
        />

        <Kept>
          <Chart />
        </Kept>
        <Changed
          en={<p className="text-sm text-[var(--gray-600)]">Figure 1. The screen you are on is ready long before the rest.</p>}
          zh={<p className="text-sm text-[var(--gray-600)]">图 1. 你正在看的这一屏，比其余部分早得多翻好。</p>}
        />

        <Changed
          en={
            <p>
              Euler wrote <span className="mono text-[0.9em]">e<sup>iπ</sup> + 1 = 0</span>, and the formula needs no translator.
            </p>
          }
          zh={
            <p>
              Euler 写下了 <span className="mono text-[0.9em]">e<sup>iπ</sup> + 1 = 0</span>，这个公式不需要翻译。
            </p>
          }
        />

        <div className="flex gap-4">
          <Mark icon={Lock} />
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
            <input
              readOnly
              tabIndex={-1}
              placeholder="Search the docs…"
              aria-label="A search field, left as it was"
              className="w-48 rounded-lg border border-[var(--gray-400)] bg-transparent px-3 py-1.5 text-sm placeholder:text-[var(--gray-500)]"
            />
            <span className="flex items-center gap-2">
              <Languages size={14} strokeWidth={1.75} className="text-[var(--gray-500)]" aria-hidden />
              {/* Both labels share one cell, so the button is as wide on either side of the border. */}
              <span className="inline-grid rounded-lg bg-[var(--ink)] px-3 py-1.5 text-center text-sm text-[var(--paper)]">
                <span className="[grid-area:1/1]">{side === "en" ? "Subscribe" : "订阅"}</span>
                <span className="invisible [grid-area:1/1]" aria-hidden>
                  {side === "en" ? "订阅" : "Subscribe"}
                </span>
              </span>
            </span>
          </div>
        </div>

        <Kept>
          <p lang="zh">这一句本来就是中文，所以不会再翻一遍。</p>
        </Kept>
      </article>
    </div>
  );
}
