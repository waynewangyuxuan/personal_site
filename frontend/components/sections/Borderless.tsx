"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ProjectImages, type ProjectImage } from "@/components/sections/Projects";
import { InPlaceDemo } from "@/components/borderless/InPlaceDemo";
import { ReadingRace } from "@/components/borderless/ReadingRace";

type Lang = "en" | "zh";
type Text = Record<Lang, string>;

const REPO_URL = "https://github.com/waynewangyuxuan/borderless";
// Set once the Chrome Web Store listing is live; until then the button says it is coming.
const STORE_URL: string | null = null;

const copy = {
  back: { en: "Projects", zh: "项目" },
  name: { en: "Borderless", zh: "无界" },
  idea: {
    en: "Translates the page you are reading into your own language, in place. Layout, links, bold text and code stay where they were, so the page reads as if it had been written in your language.",
    zh: "把你正在读的网页，原地翻译成你的母语。排版、链接、加粗和代码都留在原处，读起来就像这页本来就是用你的语言写的。",
  },
  store: { en: "Chrome Web Store", zh: "Chrome 应用商店" },
  storeSoon: { en: "Chrome Web Store · coming soon", zh: "Chrome 应用商店 · 即将上架" },
  source: { en: "Source on GitHub", zh: "GitHub 源码" },
  requirements: { en: "Chrome extension · Free · Your own API key", zh: "Chrome 插件 · 免费 · 用你自己的 API key" },

  tryTitle: { en: "Try it", zh: "试一下" },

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
    en: "Measured on 28 November 2026 by translating 26 real pages (MDN, the React docs, Wikipedia, Paul Graham's essays and others) into Simplified Chinese with DeepSeek flash. Cost is the tokens each page used, times DeepSeek's listed peak price; off-peak hours cost half. Reading a page again is free because its translation is kept on your device.",
    zh: "2026 年 11 月 28 日实测：用 DeepSeek flash 把 26 个真实网页（MDN、React 文档、Wikipedia、Paul Graham 的文章等）翻成简体中文。成本按每页实际用掉的 token 和 DeepSeek 公布的高峰价计算，非高峰时段减半。译文存在你自己的设备上，所以再读一遍不花钱。",
  },

  howTitle: { en: "How to use it", zh: "怎么用" },
  languages: {
    en: "It translates from any language into Simplified Chinese, Traditional Chinese, Japanese, Korean or English.",
    zh: "能把任何语言翻成简体中文、繁体中文、日语、韩语或英语。",
  },

  getTitle: { en: "Get it", zh: "下载" },
  unpacked: {
    en: "Until the store listing is live, you can build it from source. Clone the repository, then run npm install and npm run build. Open chrome://extensions, turn on Developer mode, choose Load unpacked and pick the .output/chrome-mv3 folder.",
    zh: "上架之前，可以从源码装。先克隆仓库，运行 npm install 和 npm run build。再打开 chrome://extensions，开启「开发者模式」，点「加载已解压的扩展程序」，选 .output/chrome-mv3 文件夹。",
  },
  privacy: {
    en: "No account, no server of ours, no analytics. Page text goes from your browser straight to the translation service you chose, and only for pages you translate.",
    zh: "没有账号，没有我们自己的服务器，没有统计。只有你翻译某一页时，这一页的文字才会从你的浏览器直接发给你选的翻译服务。",
  },
} satisfies Record<string, Text>;

const shots: ProjectImage[] = [
  { src: "/projects/borderless-paulgraham-zh.jpg", alt: "A Paul Graham essay translated into Chinese, in the essay's own layout", label: { en: "Essay", zh: "长文" } },
  { src: "/projects/borderless-paulgraham-en.jpg", alt: "The same Paul Graham essay in the original English", label: { en: "Original", zh: "原文" } },
  { src: "/projects/borderless-anthropic-agents-zh.jpg", alt: "An Anthropic engineering article translated into Chinese, with headings and links in place", label: { en: "Article", zh: "技术文章" } },
  { src: "/projects/borderless-react-zh.jpg", alt: "The React documentation translated into Chinese, with code blocks untouched", label: { en: "Docs", zh: "文档" } },
  { src: "/projects/borderless-wikipedia-zh.jpg", alt: "A Wikipedia article translated into Chinese, with its tables and references", label: { en: "Wikipedia", zh: "Wikipedia" } },
];

const numbers: { value: string; label: Text }[] = [
  { value: "≈ $0.015", label: { en: "per page, on average", zh: "平均每页成本" } },
  { value: "1.5 s", label: { en: "until the first screen is translated (median)", zh: "首屏变成译文的时间（中位数）" } },
  { value: "15.6 s", label: { en: "until the whole page is done (median)", zh: "整页翻完的时间（中位数）" } },
  { value: "$0", label: { en: "to read a translated page again", zh: "已翻过的页面，再读一遍" } },
  { value: "9,165 / 9,165", label: { en: "links kept, across the 26 pages", zh: "26 页里的链接，全部保留" } },
  { value: "2,719 / 2,719", label: { en: "pieces of code left exactly as they were", zh: "代码原样保留，一处没翻" } },
];

const steps: { title: Text; body: Text }[] = [
  {
    title: { en: "Add an API key once", zh: "填一次 API key" },
    body: {
      en: "DeepSeek is the default translator. You can switch to Claude from Anthropic, and turn on a review pass where a stronger model checks the translation. The key stays in your browser.",
      zh: "默认用 DeepSeek 翻译。也可以换成 Anthropic 的 Claude，还能打开一道校对，让更强的模型再检查一遍译文。key 只存在你的浏览器里。",
    },
  },
  {
    title: { en: "Click the icon, or press Alt+A", zh: "点图标，或者按 Alt+A" },
    body: {
      en: "The screen you are looking at is translated first, then the rest of the page. Content the page adds later, like new items in a feed, gets translated too.",
      zh: "你正在看的那一屏最先翻好，然后是其余部分。页面之后新出现的内容，比如信息流里的新条目，也会接着翻。",
    },
  },
  {
    title: { en: "Click again for the original", zh: "再点一下回到原文" },
    body: {
      en: "You get the page as it is now, not as it was when you started translating.",
      zh: "回来的是页面此刻的样子，不是你开始翻译时的旧样子。",
    },
  },
  {
    title: { en: "Always translate a site", zh: "让常读的网站自动翻译" },
    body: {
      en: "Turn this on for a site you read often, and its pages open already translated.",
      zh: "给一个网站打开这个开关，以后这个网站的页面一打开就是译文。",
    },
  },
];

function StoreButton({ lang }: { lang: Lang }) {
  if (!STORE_URL) {
    return (
      <span className="inline-flex items-center rounded-full border border-[var(--gray-400)] px-6 py-3 text-sm font-medium text-[var(--gray-600)]">
        {copy.storeSoon[lang]}
      </span>
    );
  }
  return (
    <a
      href={STORE_URL}
      className="inline-flex items-center rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80"
    >
      {copy.store[lang]} ↗
    </a>
  );
}

// The wordmark: the name runs out of its box, like the extension's icon.
function Mark({ children }: { children: string }) {
  return (
    <span className="bl-mark">
      <b>{children}</b>
    </span>
  );
}

export function Borderless() {
  const { lang } = useI18n();
  const body = lang === "zh" ? { fontFamily: "var(--font-cn-body)" } : {};

  return (
    <section className="section page-container" style={body}>
      <div className="max-w-[var(--content-max-width)]">
        <ScrollReveal>
          <Link href="/projects/" className="mono text-xs text-[var(--gray-600)] hover:text-[var(--foreground)] transition-colors">
            ← {copy.back[lang]}
          </Link>
        </ScrollReveal>

        <ScrollReveal>
          <div className="mt-10 flex items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/projects/borderless-icon.svg" alt="" width={64} height={64} className="bl-icon" />
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight">
              <Mark>{copy.name[lang]}</Mark>
            </h1>
          </div>
          <p className="mt-8 text-lg text-[var(--muted)] leading-relaxed max-w-2xl">{copy.idea[lang]}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <StoreButton lang={lang} />
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4 decoration-1 hover:opacity-70">
              {copy.source[lang]} ↗
            </a>
            <span className="mono text-xs text-[var(--gray-600)]">{copy.requirements[lang]}</span>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <p className="section-label mt-20 mb-8">{copy.tryTitle[lang]}</p>
          <InPlaceDemo lang={lang} />
        </ScrollReveal>

        <ScrollReveal>
          <p className="section-label mt-28 mb-10">{copy.whyTitle[lang]}</p>
          <div className="space-y-6 max-w-2xl text-lg leading-relaxed">
            <p>{copy.why1[lang]}</p>
            <p>{copy.why2[lang]}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <h2 className="mt-14 mb-6 text-2xl font-medium tracking-tight">{copy.raceTitle[lang]}</h2>
          <ReadingRace lang={lang} />
        </ScrollReveal>

        <ScrollReveal>
          <blockquote className="mt-16 max-w-2xl border-l border-[var(--gray-400)] pl-6 text-xl md:text-2xl leading-relaxed tracking-tight">
            {copy.philosophy[lang]}
          </blockquote>
          <p className="mt-8 text-lg">{copy.soWe[lang]}</p>
        </ScrollReveal>

        <ScrollReveal>
          <p className="section-label mt-28 mb-2">{copy.shotsTitle[lang]}</p>
          <ProjectImages images={shots} lang={lang} />
        </ScrollReveal>

        <ScrollReveal>
          <p className="section-label mt-28 mb-10">{copy.numbersTitle[lang]}</p>
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--gray-300)] bg-[var(--gray-300)] sm:grid-cols-2 md:grid-cols-3">
            {numbers.map((item) => (
              <div key={item.value} className="bg-[var(--paper)] p-5">
                <dt className="text-2xl md:text-3xl font-medium tracking-tight">{item.value}</dt>
                <dd className="mt-2 text-sm text-[var(--gray-600)] leading-snug">{item.label[lang]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 max-w-2xl text-xs text-[var(--gray-600)] leading-relaxed">{copy.numbersNote[lang]}</p>
        </ScrollReveal>

        <ScrollReveal>
          <p className="section-label mt-28 mb-10">{copy.howTitle[lang]}</p>
        </ScrollReveal>
        <ol className="space-y-10 max-w-2xl">
          {steps.map((step, index) => (
            <ScrollReveal key={step.title.en}>
              <li>
                <span className="mono text-xs text-[var(--gray-600)]">0{index + 1}</span>
                <h3 className="mt-2 text-xl font-medium tracking-tight">{step.title[lang]}</h3>
                <p className="mt-2 text-base text-[var(--muted)] leading-relaxed">{step.body[lang]}</p>
              </li>
            </ScrollReveal>
          ))}
        </ol>
        <ScrollReveal>
          <p className="mt-10 max-w-2xl text-base text-[var(--muted)] leading-relaxed">{copy.languages[lang]}</p>
        </ScrollReveal>

        <ScrollReveal>
          <p className="section-label mt-28 mb-8">{copy.getTitle[lang]}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <StoreButton lang={lang} />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-[var(--ink)] px-6 py-3 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80"
            >
              {copy.source[lang]} ↗
            </a>
          </div>
          <p className="mt-6 max-w-2xl text-base text-[var(--muted)] leading-relaxed">{copy.unpacked[lang]}</p>
          <p className="mt-16 max-w-2xl text-sm text-[var(--gray-600)] leading-relaxed">{copy.privacy[lang]}</p>
        </ScrollReveal>
      </div>
    </section>
  );
}
