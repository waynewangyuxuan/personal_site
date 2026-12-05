"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Code2, Coins, Eye, FileText, Github, KeyRound, Languages, Link2, MousePointerClick, Repeat, RotateCcw,
  SlidersHorizontal, Undo2, type LucideIcon,
} from "lucide-react";
import { PageTranslation, TranslateButton, usePage, type Lang, type Text } from "@/components/borderless/PageTranslation";
import { Cut, Flow, Territory, U } from "@/components/borderless/Territory";
import { RealPages } from "@/components/borderless/RealPages";
import { ReadingRace } from "@/components/borderless/ReadingRace";
import { Specimen } from "@/components/borderless/Specimen";

const REPO_URL = "https://github.com/waynewangyuxuan/borderless";
// The Chrome Web Store listing; with null the button says it is coming.
const STORE_URL: string | null = "https://chromewebstore.google.com/detail/olnmmnkfpaeplofagjninkmgimfodjde";

const sourceLabel: Record<Lang, string> = { en: "Source on GitHub", zh: "GitHub 上的源码" };

const code = (text: string) => <code className="bl-chip mono rounded px-1 py-px text-[0.85em]">{text}</code>;
const strong = (text: string) => <strong className="font-semibold">{text}</strong>;

// A paragraph is written as clauses, each in both languages, so it can turn a clause at a time.
type Clauses = [ReactNode, ReactNode][];

const idea: Clauses = [
  ["Translates the page you are reading ", "把你正在读的网页，"],
  [<>into your language, {strong("in place")}. </>, <>{strong("原地")}翻译成你的母语。</>],
  ["Links, bold text ", "链接、加粗"],
  [<>and {code("code")} stay where they were.</>, <>和 {code("code")} 都留在原处。</>],
];
const why1: Clauses = [
  ["On long articles, ", "读长文章时，"],
  ["I still read Chinese much faster than English. ", "我读中文还是比读英文快得多。"],
  ["But much of the best writing ", "可是很多好内容，"],
  ["is in neither language.", "既不是中文写的，也不是英文写的。"],
];
const why2: Clauses = [
  ["I read a great many books growing up, ", "我从小读了非常多的书，"],
  ["and those years made me a fast reader of Chinese. ", "中文阅读速度是这么多年练出来的，非常快。"],
  ["My English may never reach that speed, ", "英文可能这辈子都到不了那个速度，"],
  ["so most of the time I would rather read Chinese.", "所以很多时候，我更愿意读中文。"],
];
const belief: Clauses = [
  ["Unless you work in linguistics, philosophy or translation, ", "如今，除非你做语言学、哲学或翻译，"],
  ["knowing where words come from matters little today. ", "否则探究词源没那么重要。"],
  ["What matters more is excellent translation, ", "更重要的，是借助优秀的翻译，"],
  ["which can turn every language into your mother tongue.", "把所有语言都变成你的母语。"],
];

const copy = {
  back: { en: "Projects", zh: "项目" },
  drag: { en: "drag", zh: "拖动" },
  store: { en: "Chrome Web Store", zh: "Chrome 应用商店" },
  storeSoon: { en: "Chrome Web Store · coming soon", zh: "Chrome 应用商店 · 即将上架" },
  whyTitle: { en: "Why", zh: "为什么做" },
  raceTitle: { en: "Which language do you read faster?", zh: "你读哪种语言更快？" },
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
    return <U className="bl-outline bl-soft inline-flex items-center rounded-full px-6 py-3 text-[15px] font-medium" t={copy.storeSoon} />;
  }
  return (
    <a href={STORE_URL} className="bl-solid inline-flex items-center gap-1 rounded-full px-6 py-3 text-[15px] font-medium transition-opacity hover:opacity-80">
      <U t={copy.store} /> ↗
    </a>
  );
}

// The repository, as the GitHub mark alone; the words are only for screen readers and the tooltip.
function GithubLink() {
  const { lang } = usePage();
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={sourceLabel[lang]}
      title={sourceLabel[lang]}
      className="bl-outline inline-flex h-12 w-12 items-center justify-center rounded-full transition-opacity hover:opacity-70"
    >
      <Github size={21} strokeWidth={1.6} />
    </a>
  );
}

function Hero() {
  /* eslint-disable @next/next/no-img-element */
  return (
    <div className="page-container flex min-h-[calc(100svh-4rem)] flex-col pb-16 pt-20 md:pb-20 md:pt-12">
      <div className="bl-x">
        <Link href="/projects/" className="mono text-sm transition-opacity hover:opacity-70">
          ← <U t={copy.back} />
        </Link>
      </div>
      <div className="mt-auto">
        <Cut
          className="w-14"
          en={<img src="/projects/borderless-icon.svg" alt="" width={56} height={56} className="bl-icon block" />}
          zh={<img src="/projects/borderless-icon.svg" alt="" width={56} height={56} className="bl-icon-alt block" />}
        />
        {/* The name is the one piece of text the border really cuts. */}
        <Cut
          className="mt-6"
          en={<h1 className="bl-name font-medium">Borderless</h1>}
          zh={
            <div className="bl-name font-medium">
              <span>无界</span>
            </div>
          }
        />
        <div className="bl-x">
          <p className="bl-lead mt-10 max-w-3xl md:mt-12">
            <Flow parts={idea} />
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
            <TranslateButton />
            <StoreButton />
            <GithubLink />
          </div>
        </div>
      </div>
    </div>
  );
  /* eslint-enable @next/next/no-img-element */
}

function Why() {
  return (
    <div className="bl-x page-container py-24 md:py-32">
      <U as="p" className="section-label mb-8" t={copy.whyTitle} />
      <div className="bl-lead max-w-4xl space-y-8">
        <p>
          <Flow parts={why1} />
        </p>
        <p>
          <Flow parts={why2} />
        </p>
      </div>
    </div>
  );
}

function Belief() {
  return (
    <div className="bl-x page-container py-24 md:py-36">
      <blockquote className="bl-quote max-w-5xl">
        <Flow parts={belief} />
      </blockquote>
      <U as="p" className="bl-lead mt-12 block" t={copy.soWe} />
    </div>
  );
}

function Numbers() {
  return (
    <div className="bl-x page-container py-24 md:py-32">
      <U as="p" className="section-label mb-8" t={copy.numbersTitle} />
      <dl className="grid gap-x-16 md:grid-cols-2">
        {numbers.map((item) => (
          <div key={item.value} className="bl-rule border-t py-5">
            <dt className="bl-figure font-medium">{item.value}</dt>
            <dd className="bl-soft mt-2 flex items-center gap-2.5 text-base">
              <item.icon size={17} strokeWidth={1.75} />
              <U t={item.label} />
            </dd>
          </div>
        ))}
      </dl>
      <U as="p" className="bl-soft mono mt-6 block text-sm" t={copy.numbersNote} />
    </div>
  );
}

function Get() {
  return (
    <div className="bl-x page-container py-24 md:py-32">
      <U as="p" className="section-label mb-8" t={copy.getTitle} />
      <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <StoreButton />
            <GithubLink />
          </div>
          <ul className="mt-10 space-y-4">
            {how.map((line, index) => (
              <li key={index} className="flex items-center gap-4 text-lg">
                <line.icon size={20} strokeWidth={1.6} className="shrink-0" />
                <U t={line.text} />
              </li>
            ))}
          </ul>
        </div>
        <ul className="text-base">
          {settings.map((line, index) => (
            <li key={index} className="bl-rule flex items-center gap-4 border-t py-4">
              <line.icon size={18} strokeWidth={1.6} className="bl-soft shrink-0" />
              <U t={line.text} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Race() {
  return (
    <div className="page-container py-24">
      <U as="h2" className="mb-10 block text-2xl font-medium tracking-tight md:text-3xl" t={copy.raceTitle} />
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
        {/* Every kind of content, with a border coming in from the left. */}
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
        {/* From the left again, leaning the other way. */}
        <Territory mode={{ kind: "fixed", angle: 192 }} teaser={[0.36, 0.5]}>
          <Get />
        </Territory>
      </div>
    </PageTranslation>
  );
}
