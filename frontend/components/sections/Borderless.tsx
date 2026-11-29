"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Github, Globe, KeyRound, SlidersHorizontal, ChevronDown } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { PageTranslation, Tr, usePageLang, type Lang } from "@/components/borderless/PageTranslation";
import { RealPages } from "@/components/borderless/RealPages";
import { ReadingRace } from "@/components/borderless/ReadingRace";

type Text = Record<Lang, ReactNode>;

const REPO_URL = "https://github.com/waynewangyuxuan/borderless";
// Set once the Chrome Web Store listing is live; until then the button says it is coming.
const STORE_URL: string | null = null;

const sourceLabel: Record<Lang, string> = { en: "Source on GitHub", zh: "GitHub 上的源码" };

const code = (text: string) => <code className="mono rounded bg-[var(--gray-200)] px-1 py-px text-[0.85em]">{text}</code>;

const copy = {
  back: { en: "Projects", zh: "项目" },
  name: { en: "Borderless", zh: "无界" },
  idea: {
    en: <>Translates the page you are reading into your language, <strong className="font-semibold text-[var(--foreground)]">in place</strong>. Links, bold text and {code("code")} stay where they were.</>,
    zh: <>把你正在读的网页，<strong className="font-semibold text-[var(--foreground)]">原地</strong>翻译成你的母语。链接、加粗和 {code("code")} 都留在原处。</>,
  },
  hint: {
    en: <>This page is the demo: click the button in the corner, or press {code("Alt+A")}.</>,
    zh: <>这一页就是演示。再点一下右下角的按钮，或者按 {code("Alt+A")}，就回到原文。</>,
  },
  store: { en: "Chrome Web Store", zh: "Chrome 应用商店" },
  storeSoon: { en: "Chrome Web Store · coming soon", zh: "Chrome 应用商店 · 即将上架" },

  whyTitle: { en: "Why", zh: "为什么做" },
  why1: {
    en: "On long articles, I still read Chinese much faster than English. But much of the best writing is in neither language.",
    zh: "读长文章时，我读中文还是比读英文快得多。可是很多好内容，既不是中文写的，也不是英文写的。",
  },
  why2: {
    en: "I read a great many books growing up, and those years made me a fast reader of Chinese. My English may never reach that speed, so most of the time I would rather read Chinese.",
    zh: "我从小读了非常多的书，中文阅读速度是这么多年练出来的，非常快。英文可能这辈子都到不了那个速度，所以很多时候，我更愿意读中文。",
  },
  raceTitle: { en: "Which language do you read faster?", zh: "你读哪种语言更快？" },
  philosophy: {
    en: "My view is this: unless you work in linguistics, philosophy or translation, knowing where words come from matters little today. What matters more is excellent translation, which can turn every language into your mother tongue.",
    zh: "我的想法是：如今，除非你做语言学、哲学或翻译，否则探究词源没那么重要。更重要的，是借助优秀的翻译，把所有语言都变成你的母语。",
  },
  soWe: { en: "So we built this extension.", zh: "所以我们做了这个插件。" },

  shotsTitle: { en: "On real pages", zh: "在真实网页上" },

  numbersTitle: { en: "In numbers", zh: "数字" },
  numbersNote: {
    en: "Measured on 28 November 2026 over 26 real pages, translated into Simplified Chinese with DeepSeek flash.",
    zh: "2026 年 11 月 28 日在 26 个真实网页上实测，用 DeepSeek flash 翻成简体中文。",
  },

  howTitle: { en: "How to use it", zh: "怎么用" },
  settings: { en: "Settings", zh: "设置" },
  key: { en: "DeepSeek API key", zh: "DeepSeek API key" },
  into: { en: "Translate into", zh: "翻译成" },
  others: { en: "Also 繁體中文, 日本語, 한국어, English", zh: "也可以选 繁體中文、日本語、한국어、English" },
  advanced: { en: "Advanced: model, Claude, a second model that checks the translation", zh: "高级：翻译模型、Claude、再用一个模型校对" },

  getTitle: { en: "Get it", zh: "下载" },
} satisfies Record<string, Text>;

const numbers: { value: string; label: Text }[] = [
  { value: "≈ $0.015", label: { en: "per page, on average", zh: "平均每页成本" } },
  { value: "1.5 s", label: { en: "until the first screen is translated (median)", zh: "首屏变成译文的时间（中位数）" } },
  { value: "15.6 s", label: { en: "until the whole page is done (median)", zh: "整页翻完的时间（中位数）" } },
  { value: "$0", label: { en: "to read a translated page again", zh: "已翻过的页面，再读一遍" } },
  { value: "9,165 / 9,165", label: { en: "links kept, across the 26 pages", zh: "26 页里的链接，全部保留" } },
  { value: "2,719 / 2,719", label: { en: "pieces of code left exactly as they were", zh: "代码原样保留，一处没翻" } },
];

const steps: { title: Text; body?: Text }[] = [
  {
    title: { en: "Click the icon, or press Alt+A", zh: "点图标，或按 Alt+A" },
    body: { en: "The screen you are on comes first.", zh: "正在看的那一屏先翻好。" },
  },
  { title: { en: "Click again for the original", zh: "再点一下，回到原文" } },
  { title: { en: "Let sites you read often translate themselves", zh: "常读的网站，设成自动翻译" } },
];

function StoreButton() {
  if (!STORE_URL) {
    return (
      <Tr
        t={copy.storeSoon}
        className="inline-flex items-center rounded-full border border-[var(--gray-400)] px-6 py-3 text-sm font-medium text-[var(--gray-600)]"
      />
    );
  }
  return (
    <a
      href={STORE_URL}
      className="inline-flex items-center rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80"
    >
      <Tr t={copy.store} /> ↗
    </a>
  );
}

// The repository, as the GitHub mark alone; the words are only for screen readers and the tooltip.
function GithubLink() {
  const lang = usePageLang();
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={sourceLabel[lang]}
      title={sourceLabel[lang]}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--gray-400)] transition-opacity hover:opacity-70"
    >
      <Github size={20} strokeWidth={1.6} />
    </a>
  );
}

// The extension's settings page, drawn small: one key, one language, the rest folded away.
function SettingsCard() {
  const row = "flex items-center gap-1.5 text-xs text-[var(--gray-600)]";
  const field = "mt-1.5 flex items-center rounded-lg border border-[var(--gray-300)] bg-[var(--gray-100)] px-3 py-2 text-sm";
  return (
    <div className="max-w-md rounded-xl border border-[var(--gray-300)] bg-[var(--paper)] p-5">
      <div className={row}>
        <KeyRound size={13} /> <Tr t={copy.key} />
      </div>
      <div className={`${field} mono text-[var(--gray-500)]`}>sk-…</div>
      <div className={`${row} mt-4`}>
        <Globe size={13} /> <Tr t={copy.into} />
      </div>
      <div className={`${field} justify-between`}>
        <span>简体中文</span>
        <ChevronDown size={14} className="shrink-0 text-[var(--gray-500)]" />
      </div>
      <Tr as="p" t={copy.others} className="mt-1.5 block text-xs text-[var(--gray-500)]" />
      <div className={`${row} mt-4`}>
        <SlidersHorizontal size={13} /> <Tr t={copy.advanced} />
      </div>
    </div>
  );
}

// The wordmark: the name runs out of its box, like the extension's icon.
function Mark({ children }: { children: ReactNode }) {
  return (
    <span className="bl-mark">
      <b>{children}</b>
    </span>
  );
}

function Label({ t, className }: { t: Text; className: string }) {
  return <Tr as="p" t={t} className={`section-label ${className}`} />;
}

function Page() {
  const lang = usePageLang();
  const body = lang === "zh" ? { fontFamily: "var(--font-cn-body)" } : {};

  return (
    <section className="section page-container" style={body}>
      <div className="max-w-[var(--content-max-width)]">
        <ScrollReveal>
          <Link href="/projects/" className="mono text-xs text-[var(--gray-600)] hover:text-[var(--foreground)] transition-colors">
            ← <Tr t={copy.back} />
          </Link>
        </ScrollReveal>

        <ScrollReveal>
          <div className="mt-10 flex items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/projects/borderless-icon.svg" alt="" width={64} height={64} className="bl-icon" />
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight">
              <Mark>
                <Tr t={copy.name} />
              </Mark>
            </h1>
          </div>
          <Tr as="p" t={copy.idea} className="mt-8 block max-w-2xl text-lg leading-relaxed text-[var(--muted)]" />
          <Tr as="p" t={copy.hint} className="mt-3 block max-w-2xl text-base text-[var(--gray-600)]" />
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
            <StoreButton />
            <GithubLink />
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <Label t={copy.whyTitle} className="mt-28 mb-10" />
          <div className="space-y-6 max-w-2xl text-lg leading-relaxed">
            <Tr as="p" t={copy.why1} />
            <Tr as="p" t={copy.why2} />
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <Tr as="h2" t={copy.raceTitle} className="mt-14 mb-6 block text-2xl font-medium tracking-tight" />
          <ReadingRace />
        </ScrollReveal>

        <ScrollReveal>
          <Tr
            as="blockquote"
            t={copy.philosophy}
            className="mt-16 block max-w-2xl border-l border-[var(--gray-400)] pl-6 text-xl md:text-2xl leading-relaxed tracking-tight"
          />
          <Tr as="p" t={copy.soWe} className="mt-8 block text-lg" />
        </ScrollReveal>

        <ScrollReveal>
          <Label t={copy.shotsTitle} className="mt-28 mb-8" />
          <RealPages />
        </ScrollReveal>

        <ScrollReveal>
          <Label t={copy.numbersTitle} className="mt-28 mb-10" />
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--gray-300)] bg-[var(--gray-300)] sm:grid-cols-2 md:grid-cols-3">
            {numbers.map((item) => (
              <div key={item.value} className="bg-[var(--paper)] p-5">
                <dt className="text-2xl md:text-3xl font-medium tracking-tight">{item.value}</dt>
                <Tr as="dd" t={item.label} className="mt-2 block text-sm text-[var(--gray-600)] leading-snug" />
              </div>
            ))}
          </dl>
          <Tr as="p" t={copy.numbersNote} className="mt-4 block max-w-2xl text-xs text-[var(--gray-600)] leading-relaxed" />
        </ScrollReveal>

        <ScrollReveal>
          <Label t={copy.howTitle} className="mt-28 mb-10" />
        </ScrollReveal>
        <ol className="space-y-8 max-w-2xl">
          {steps.map((step, index) => (
            <ScrollReveal key={index}>
              <li>
                <span className="mono text-xs text-[var(--gray-600)]">0{index + 1}</span>
                <Tr as="h3" t={step.title} className="mt-2 block text-xl font-medium tracking-tight" />
                {step.body && <Tr as="p" t={step.body} className="mt-1 block text-base text-[var(--muted)]" />}
              </li>
            </ScrollReveal>
          ))}
        </ol>
        <ScrollReveal>
          <Tr as="p" t={copy.settings} className="mono mt-12 mb-3 block text-xs text-[var(--gray-600)]" />
          <SettingsCard />
        </ScrollReveal>

        <ScrollReveal>
          <Label t={copy.getTitle} className="mt-28 mb-8" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <StoreButton />
            <GithubLink />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

export function Borderless() {
  return (
    <PageTranslation>
      <Page />
    </PageTranslation>
  );
}
