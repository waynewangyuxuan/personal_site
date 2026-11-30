"use client";

import type { ReactNode } from "react";
import { Languages, Lock, type LucideIcon } from "lucide-react";
import { Flow, U } from "@/components/borderless/Territory";

// A small page with every kind of content on it, written the way the extension would leave it.
// The rules come from the extension itself (lib/segment.ts, lib/typography.ts, lib/translate.ts):
//   translated: the text of headings, paragraphs, list items, table cells, captions, buttons;
//   left alone: code, <pre>, <kbd>, math, images, SVG and its words, form fields, monospace text,
//               and text that is already in the reader's language;
//   in Chinese: full-width punctuation, a space between Chinese and Latin text or code, names
//               and the jargon engineers leave in English kept as written.

const title = { en: "Everything on a page", zh: "网页上的每一种内容" };
const legend = {
  changed: { en: "translated", zh: "翻译" },
  kept: { en: "left as it was", zh: "原样保留" },
};

const link = "underline decoration-1 underline-offset-[3px]";
const code = "bl-chip mono rounded px-1 py-px text-[0.88em]";
const key = "bl-outline mono rounded px-1.5 py-px text-[0.85em]";

// A row, marked by whether the extension translates it or leaves it alone.
function Row({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <Icon size={16} strokeWidth={1.75} className="bl-soft mt-[0.4em] shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

// A chart drawn as SVG. The extension skips SVG, so the words in it stay as they are.
function Chart() {
  return (
    <svg viewBox="0 0 320 90" className="block w-full max-w-[320px]" role="img" aria-label="First screen 1.5 s, whole page 15.6 s">
      <g fill="currentColor" fontSize="15" fontFamily="var(--font-mono)">
        <text x="0" y="14">first screen</text>
        <rect x="0" y="22" width="26" height="12" rx="2" />
        <text x="34" y="34">1.5 s</text>
        <text x="0" y="62">whole page</text>
        <rect x="0" y="70" width="250" height="12" rx="2" opacity="0.6" />
        <text x="258" y="82">15.6 s</text>
      </g>
    </svg>
  );
}

export function Specimen() {
  return (
    <div className="bl-x page-container py-24 md:py-32">
      <U as="p" className="section-label mb-4" t={title} />
      <p className="bl-soft mb-10 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
        <span className="flex items-center gap-2">
          <Languages size={15} strokeWidth={1.75} /> <U t={legend.changed} />
        </span>
        <span className="flex items-center gap-2">
          <Lock size={15} strokeWidth={1.75} /> <U t={legend.kept} />
        </span>
      </p>

      <article className="max-w-3xl space-y-7 text-lg leading-[1.8]">
        <Row icon={Languages}>
          <U as="h2" className="block text-3xl font-medium leading-tight tracking-tight md:text-4xl" t={{ en: "How a page is read", zh: "一张网页是怎么读的" }} />
        </Row>

        <Row icon={Languages}>
          <p>
            <Flow
              parts={[
                [<>A <a href="#bl-hero" className={link}>link</a> still goes where it went. </>, <><a href="#bl-hero" className={link}>链接</a>还是通向原来的地方。</>],
                [<><strong className="font-semibold">Bold stays bold</strong>, </>, <><strong className="font-semibold">加粗还是加粗</strong>，</>],
                [<>and <code className={code}>fetch()</code> stays code. </>, <><code className={code}>fetch()</code> 还是代码。</>],
                [<>Press <kbd className={key}>Alt</kbd> + <kbd className={key}>A</kbd> to switch.</>, <>按 <kbd className={key}>Alt</kbd> + <kbd className={key}>A</kbd> 切换。</>],
              ]}
            />
          </p>
        </Row>

        <Row icon={Languages}>
          <ul className="list-disc space-y-1 pl-5">
            <U as="li" t={{ en: "An agent reads the prompt one token at a time.", zh: "agent 一次读 prompt 的一个 token。" }} />
            <U as="li" t={{ en: "Paul Graham published the essay in July 2023.", zh: "Paul Graham 在 2023 年 7 月发表了这篇文章。" }} />
            <U as="li" t={{ en: "Version 1.0.0 came out on 28 November 2026.", zh: "1.0.0 版在 2026 年 11 月 28 日发布。" }} />
          </ul>
        </Row>

        <Row icon={Lock}>
          <pre className="bl-chip mono overflow-x-auto rounded-lg p-4 text-sm leading-relaxed" lang="en">
            {`// Count the links on a page.
const html = await (await fetch(url)).text();
const links = html.match(/<a /g).length;`}
          </pre>
        </Row>

        <Row icon={Languages}>
          <table className="w-full max-w-md text-left text-base">
            <thead>
              <tr className="bl-rule border-b">
                <U as="th" className="py-1.5 font-medium" t={{ en: "On 26 pages", zh: "26 个网页" }} />
                <U as="th" className="py-1.5 font-medium" t={{ en: "Found", zh: "找到" }} />
                <U as="th" className="py-1.5 font-medium" t={{ en: "Kept", zh: "保留" }} />
              </tr>
            </thead>
            <tbody>
              <tr className="bl-rule border-b">
                <U as="td" className="py-1.5" t={{ en: "Links", zh: "链接" }} />
                <td className="mono text-sm">9,165</td>
                <td className="mono text-sm">9,165</td>
              </tr>
              <tr>
                <U as="td" className="py-1.5" t={{ en: "Pieces of code", zh: "代码" }} />
                <td className="mono text-sm">2,719</td>
                <td className="mono text-sm">2,719</td>
              </tr>
            </tbody>
          </table>
        </Row>

        <Row icon={Lock}>
          <Chart />
        </Row>
        <Row icon={Languages}>
          <U
            as="p"
            className="bl-soft block text-base"
            t={{ en: "Figure 1. The screen you are on is ready long before the rest.", zh: "图 1. 你正在看的这一屏，比其余部分早得多翻好。" }}
          />
        </Row>

        <Row icon={Languages}>
          <p>
            <Flow
              parts={[
                [<>Euler wrote <span className="mono text-[0.9em]">e<sup>iπ</sup> + 1 = 0</span>, </>, <>Euler 写下了 <span className="mono text-[0.9em]">e<sup>iπ</sup> + 1 = 0</span>，</>],
                ["and the formula needs no translator.", "这个公式不需要翻译。"],
              ]}
            />
          </p>
        </Row>

        <div className="flex gap-4">
          <Lock size={16} strokeWidth={1.75} className="bl-soft mt-[0.6em] shrink-0" aria-hidden />
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
            <input
              readOnly
              tabIndex={-1}
              placeholder="Search the docs…"
              aria-label="A search field, left as it was"
              className="bl-outline w-48 rounded-lg bg-transparent px-3 py-1.5 text-base placeholder:text-[#a8a39c]"
            />
            <span className="flex items-center gap-2">
              <Languages size={16} strokeWidth={1.75} className="bl-soft" aria-hidden />
              <U className="bl-solid rounded-lg px-3 py-1.5 text-base" t={{ en: "Subscribe", zh: "订阅" }} />
            </span>
          </div>
        </div>

        <Row icon={Lock}>
          <p lang="zh">这一句本来就是中文，所以不会再翻一遍。</p>
        </Row>
      </article>
    </div>
  );
}
