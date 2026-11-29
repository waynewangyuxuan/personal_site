"use client";

import Link from "next/link";
import {
  Code2, Coins, Eye, FileText, Github, KeyRound, Languages, Link2, MousePointerClick, Repeat, RotateCcw,
  SlidersHorizontal, Undo2, type LucideIcon,
} from "lucide-react";
import { PageTranslation, T, TranslateButton, usePage, useSide, type Lang, type Text } from "@/components/borderless/PageTranslation";
import { Territory } from "@/components/borderless/Territory";
import { RealPages } from "@/components/borderless/RealPages";
import { Specimen } from "@/components/borderless/Specimen";
import { ReadingRace } from "@/components/borderless/ReadingRace";

const REPO_URL = "https://github.com/waynewangyuxuan/borderless";
// Set once the Chrome Web Store listing is live; until then the button says it is coming.
const STORE_URL: string | null = null;

const sourceLabel: Record<Lang, string> = { en: "Source on GitHub", zh: "GitHub 上的源码" };

const code = (text: string) => <code className="mono rounded bg-[var(--gray-200)] px-1 py-px text-[0.85em]">{text}</code>;

const copy = {
  back: { en: "Projects", zh: "项目" },
  name: { en: "Borderless", zh: "无界" },
  idea: {
    en: <>Translates the page you are reading into your language, <strong className="font-semibold">in place</strong>. Links, bold text and {code("code")} stay where they were.</>,
    zh: <>把你正在读的网页，<strong className="font-semibold">原地</strong>翻译成你的母语。链接、加粗和 {code("code")} 都留在原处。</>,
  },
  drag: { en: "drag", zh: "拖动" },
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
    en: "Unless you work in linguistics, philosophy or translation, knowing where words come from matters little today. What matters more is excellent translation, which can turn every language into your mother tongue.",
    zh: "如今，除非你做语言学、哲学或翻译，否则探究词源没那么重要。更重要的，是借助优秀的翻译，把所有语言都变成你的母语。",
  },
  soWe: { en: "So we built this extension.", zh: "所以我们做了这个插件。" },

  numbersTitle: { en: "In numbers", zh: "数字" },
  numbersNote: {
    en: "26 real pages · 28 Nov 2026 · times are medians · DeepSeek flash → 简体中文",
    zh: "26 个真实网页 · 2026 年 11 月 28 日 · 时间取中位数 · DeepSeek flash → 简体中文",
  },

  getTitle: { en: "Get it", zh: "下载" },
 } satisfies Record<string, Text>;

const numbers: { icon: LucideIcon; value: string; label: Text }[] = [
  { icon: Eye, value: "1.5 s", label: { en: "first screen", zh: "首屏" } },
  { icon: FileText, value: "15.6 s", label: { en: "whole page", zh: "整页" } },
  { icon: Coins, value: "≈ $0.015", label: { en: "per page", zh: "每页" } },
  { icon: RotateCcw, value: "$0", label: { en: "to read it again", zh: "再读一遍" } },
  { icon: Link2, value: "9,165 / 9,165", label: { en: "links kept", zh: "链接保留" } },
  { icon: Code2, value: "2,719 / 2,719", label: { en: "pieces of code untouched", zh: "代码原样没动" } },
];

const how: { icon: LucideIcon; text: Text }[] = [
  { icon: MousePointerClick, text: { en: "Click the icon, or press Alt+A", zh: "点图标，或按 Alt+A" } },
  { icon: Undo2, text: { en: "Again for the original", zh: "再点一下，回到原文" } },
  { icon: Repeat, text: { en: "Automatic on sites you read often", zh: "常读的网站自动翻译" } },
];

const settings: { icon: LucideIcon; text: Text }[] = [
  { icon: KeyRound, text: { en: "Your own DeepSeek API key", zh: "你自己的 DeepSeek API key" } },
  { icon: Languages, text: { en: "简体中文 · 繁體中文 · 日本語 · 한국어 · English", zh: "简体中文 · 繁體中文 · 日本語 · 한국어 · English" } },
  { icon: SlidersHorizontal, text: { en: "Other models, Claude, a second check", zh: "换模型、用 Claude、再校对一遍" } },
];

function StoreButton() {
  if (!STORE_URL) {
    return (
      <span className="inline-flex items-center rounded-full border border-[var(--gray-400)] px-6 py-3 text-sm font-medium text-[var(--gray-600)]">
        <T t={copy.storeSoon} />
      </span>
    );
  }
  return (
    <a
      href={STORE_URL}
      className="inline-flex items-center rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80"
    >
      <T t={copy.store} /> ↗
    </a>
  );
}

// The repository, as the GitHub mark alone; the words are only for screen readers and the tooltip.
function GithubLink() {
  const side = useSide();
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={sourceLabel[side]}
      title={sourceLabel[side]}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--gray-400)] transition-opacity hover:opacity-70"
    >
      <Github size={20} strokeWidth={1.6} />
    </a>
  );
}

function Label({ t }: { t: Text }) {
  return (
    <p className="section-label mb-8">
      <T t={t} />
    </p>
  );
}

// Each block below is written once and laid out on both sides of its border.

function Hero() {
  return (
    <div className="page-container flex min-h-[calc(100svh-4rem)] flex-col pb-16 pt-20 md:pb-20 md:pt-12">
      <Link href="/projects/" className="mono text-xs text-[var(--gray-600)] transition-colors hover:text-[var(--foreground)]">
        ← <T t={copy.back} />
      </Link>
      <div className="mt-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/projects/borderless-icon.svg" alt="" width={56} height={56} className="bl-icon" />
        <h1 className="bl-name mt-6 font-medium">
          <T t={copy.name} />
        </h1>
        <p className="bl-lead mt-8 max-w-3xl">
          <T t={copy.idea} />
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <TranslateButton />
          <StoreButton />
          <GithubLink />
        </div>
      </div>
    </div>
  );
}

function Why() {
  return (
    <div className="page-container py-24 md:py-32">
      <Label t={copy.whyTitle} />
      <div className="bl-lead max-w-4xl space-y-8">
        <p>
          <T t={copy.why1} />
        </p>
        <p>
          <T t={copy.why2} />
        </p>
      </div>
    </div>
  );
}

function Belief() {
  return (
    <div className="page-container py-24 md:py-36">
      <blockquote className="bl-quote max-w-5xl">
        <T t={copy.philosophy} />
      </blockquote>
      <p className="bl-lead mt-12">
        <T t={copy.soWe} />
      </p>
    </div>
  );
}

function Numbers() {
  return (
    <div className="page-container py-24 md:py-32">
      <Label t={copy.numbersTitle} />
      <dl className="grid gap-x-16 md:grid-cols-2">
        {numbers.map((item) => (
          <div key={item.value} className="border-t py-5" style={{ borderColor: "color-mix(in srgb, currentColor 22%, transparent)" }}>
            <dt className="bl-figure font-medium">{item.value}</dt>
            <dd className="mt-2 flex items-center gap-2 text-sm text-[var(--gray-600)]">
              <item.icon size={15} strokeWidth={1.75} />
              <T t={item.label} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="mono mt-6 text-[11px] text-[var(--gray-600)]">
        <T t={copy.numbersNote} />
      </p>
    </div>
  );
}

function Get() {
  const rule = { borderColor: "color-mix(in srgb, currentColor 22%, transparent)" };
  return (
    <div className="page-container py-24 md:py-32">
      <Label t={copy.getTitle} />
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <StoreButton />
            <GithubLink />
          </div>
          <ul className="mt-10 space-y-4">
            {how.map((line, index) => (
              <li key={index} className="flex items-center gap-4 text-base">
                <line.icon size={18} strokeWidth={1.6} className="shrink-0" />
                <span>
                  <T t={line.text} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="text-sm">
          {settings.map((line, index) => (
            <li key={index} className="flex items-center gap-4 border-t py-4" style={rule}>
              <line.icon size={16} strokeWidth={1.6} className="shrink-0 text-[var(--gray-600)]" />
              <span>
                <T t={line.text} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Race() {
  const { lang } = usePage();
  return (
    <div className="page-container py-24" lang={lang}>
      <h2 className="mb-10 text-2xl font-medium tracking-tight md:text-3xl">
        <T t={copy.raceTitle} />
      </h2>
      <ReadingRace />
    </div>
  );
}

export function Borderless() {
  return (
    <PageTranslation>
      <div className="bl-page">
        {/* The border is pulled out of the top left corner, in any direction. */}
        <Territory id="bl-hero" mode={{ kind: "free", origin: [0, 0] }} teaser={[0.42, 0.62]} hint={copy.drag}>
          <Hero />
        </Territory>
        {/* Every kind of content, with a border straight down the middle. */}
        <Territory mode={{ kind: "fixed", angle: 174 }} teaser={[0.46, 0.5]}>
          <Specimen />
        </Territory>
        {/* Left and right. */}
        <Territory mode={{ kind: "fixed", angle: 168 }} teaser={[0.4, 0.5]}>
          <Why />
        </Territory>
        <Race />
        {/* Above and below. */}
        <Territory mode={{ kind: "fixed", angle: -82 }} teaser={[0.5, 0.46]}>
          <Belief />
        </Territory>
        <RealPages />
        {/* Out of the bottom left corner. */}
        <Territory mode={{ kind: "free", origin: [0, 1] }} teaser={[0.42, 0.5]}>
          <Numbers />
        </Territory>
        {/* Out of the bottom right corner. */}
        <Territory mode={{ kind: "free", origin: [1, 1] }} teaser={[0.62, 0.45]}>
          <Get />
        </Territory>
      </div>
    </PageTranslation>
  );
}
