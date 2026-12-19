"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, BookOpen, Download, MessageCircle, Play, ZoomIn, ZoomOut } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { goOnAssets, goOnProject } from "@/lib/go-on";
import { GoOnDemo } from "./GoOnDemo";
import styles from "./GoOn.module.css";

// The main link follows new releases. A numbered download must keep serving the exact build.
const macDownload = "https://download.waynewangyuxuan.com/pianke/Pianke.dmg";
const macVersion = "0.25.1";
const versionedDownload = `https://download.waynewangyuxuan.com/pianke/Pianke-${macVersion}.dmg`;

const screens = [
  {
    id: "read",
    name: { en: "Read", zh: "划线" },
    icon: BookOpen,
    caption: {
      en: "Skim the transcript until Lauren mentions “the first two layers.” Mark them on the slide and jot down the bug you keep catching.",
      zh: "读到「10 倍」，停下来看看那张图。圈出 29 和 296，在旁边写下「平均每年涨多少？」",
    },
    image: goOnProject.preview,
  },
  {
    id: "replay",
    name: { en: "Replay", zh: "回看" },
    icon: Play,
    caption: {
      en: "The next day, click the frame in your note to hear Lauren explain the diagram again at 02:09. Ask which checks belong in CI.",
      zh: "第二天，点笔记里的图就能回到 02:33。再听一遍小Lin的解释，接着问那两个数字该怎么看。",
    },
    image: {
      en: { src: `${goOnAssets}/watch-en.webp`, alt: "Playback at 02:09 with the inverted pyramid, two notes and a question about automated checks." },
      zh: { src: `${goOnAssets}/watch-zh.webp`, alt: "播放器回到 02:33 的美国 CPI 曲线，下方的回答附上了原话出处。" },
    },
  },
  {
    id: "ask",
    name: { en: "Ask", zh: "追问" },
    icon: MessageCircle,
    caption: {
      en: "When should a review comment become a lint rule? Click the citation at 08:41 to check Lauren’s words alongside the answer.",
      zh: "六十年涨到原来的十倍，平均每年涨多少？点回答中的 02:33，边看估算，边核对小Lin说的原话。",
    },
    image: {
      en: { src: `${goOnAssets}/ask-en.webp`, alt: "A question about lint rules with Lauren’s words about code comments at 08:41 highlighted beside the answer." },
      zh: { src: `${goOnAssets}/ask-zh.webp`, alt: "对话里的年均涨幅估算和 02:33 的视频原话并排显示。" },
    },
  },
  {
    id: "export",
    name: { en: "Export", zh: "导出" },
    icon: Download,
    caption: {
      en: "Save the quote, still and video link as Markdown or in Obsidian. Send the text and links to Notion.",
      zh: "导出 Markdown 或存到 Obsidian，原话、截图和时点链接都在。也可以把文字和链接发到 Notion。",
    },
    image: {
      en: { src: `${goOnAssets}/export-en.webp`, alt: "Markdown preview with Lauren’s diagram, a highlighted detail, a personal note and the link to 02:09." },
      zh: { src: `${goOnAssets}/export-zh.webp`, alt: "导出前预览两条笔记，第一条保留了框选的 CPI 图、原话、想法和 02:33 的链接。" },
    },
  },
];

function ReaderTour() {
  const { lang } = useI18n();
  const zh = lang === "zh";
  const [index, setIndex] = useState(0);
  const [large, setLarge] = useState(false);
  const screen = screens[index];
  const zoom = large ? (zh ? "查看全图" : "Fit to width") : (zh ? "放大细看" : "Zoom in");
  const Zoom = large ? ZoomOut : ZoomIn;

  function toggleZoom() {
    setLarge(!large);
    // Keep the view controls in reach when collapsing a tall screenshot.
    const tour = document.getElementById("inside");
    if (tour && tour.getBoundingClientRect().top < 0) {
      tour.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  return (
    <section id="inside" className={styles.tour} aria-labelledby="inside-title">
      <div className={styles.tourHead}>
        <h2 id="inside-title">{zh ? "一条笔记的下文" : "Inside Go On"}</h2>
        <div className={styles.tabs} role="group" aria-label={zh ? "查看应用截图" : "App screenshots"}>
          {screens.map(({ id, name, icon: Icon }, i) => (
            <button
              type="button"
              key={id}
              aria-pressed={index === i}
              aria-controls="screenshot"
              onClick={() => setIndex(i)}
            >
              <Icon size={16} aria-hidden="true" />{name[lang]}
            </button>
          ))}
        </div>
        <button className={styles.zoom} type="button" onClick={toggleZoom} aria-controls="screenshot" aria-pressed={large}>
          <Zoom size={16} aria-hidden="true" />{zoom}
        </button>
      </div>
      <p className={styles.caption} aria-live="polite">{screen.caption[lang]}</p>
      <figure id="screenshot">
        {/* Start on the notes at the right edge. Native scrolling still reaches the entire image. */}
        <div className={styles.viewport} data-large={large} data-view={screen.id}>
          <button type="button" onClick={toggleZoom} aria-pressed={large}>
            <span className="sr-only">{zoom}. </span>
            <Image
              src={screen.image[lang].src}
              alt={screen.image[lang].alt}
              width={2720}
              height={1640}
              draggable={false}
            />
          </button>
        </div>
        <figcaption>
          <span>{zh ? "原片节选，笔记和问答为示例" : "Original excerpts with sample notes and answers."}</span>
          {large && <span>{zh ? "左右滑动查看全图" : "Scroll sideways to explore"}</span>}
        </figcaption>
      </figure>
    </section>
  );
}

function DownloadLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className={styles.primary}>
      <Download size={17} aria-hidden="true" />{children}
    </a>
  );
}

export function GoOn() {
  const { lang } = useI18n();
  const zh = lang === "zh";

  return (
    <article
      className={styles.page}
      lang={zh ? "zh-Hans" : "en"}
      style={{ "--stroke": `url("${goOnAssets}/marker.svg")` } as CSSProperties}
    >
      <div className={styles.hero}>
        <div className={styles.intro}>
          <h1>
            <span className={styles.brand}>
              <Image src={goOnProject.icon.src} width={52} height={52} alt="" priority />
              {zh ? "下文" : "Go On"}
              <span>{zh ? "Go On" : "下文"}</span>
            </span>
            <span className={styles.headline}>
              {zh ? <>从那一秒，<br /><em>接着想。</em></> : <>Pick up where<br />you <em>paused.</em></>}
            </span>
          </h1>
          <p className={styles.lede}>
            <span>{goOnProject.tagline[lang]}</span>
            {zh
              ? "十分钟的讲解，你可以扫着文稿读完。也可以花十分钟琢磨一张图，记两笔。"
              : "Skim the transcript of a ten‑minute talk or spend ten minutes taking notes on a single slide."}
          </p>
          <div className={styles.actions}>
            <DownloadLink href={macDownload}>{zh ? "下载 Mac 版" : "Download for Mac"}</DownloadLink>
            <a href="#inside" className={styles.textLink}>
              {zh ? "看演示" : "See the app"}<ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <a href="#mac" className={styles.requirements}>
            {zh ? "Apple 芯片 · macOS 26.2 或更新版本" : "Apple silicon · macOS 26.2 or later"}
          </a>
        </div>
        <GoOnDemo key={lang} />
      </div>

      <ReaderTour />

      <section className={styles.details}>
        <div>
          <h2>{zh ? "下次打开，从这里继续" : "Come back to your question"}</h2>
          <p>{zh
            ? "再打开下文，回到上次读的那一期，或和这位作者有关的那段对话。选中的原话、写了一半的问题和旁边的笔记都还在。"
            : "Reopen the video or conversation where you left off. Your highlights, notes and half-written question will be there, even if the next episode is weeks away."}</p>
        </div>
        <div>
          <h2>{zh ? "留在你的 Mac 上" : "A notebook on your Mac"}</h2>
          <p>{zh
            ? "转写、笔记和阅读进度都保存在本机。校对、摘要和提问会把相关文稿或画面发给你选的 AI 服务。可连接 ChatGPT、Claude Code、Grok Build 等，也可以用 API 密钥。"
            : "Transcription runs locally. Notes and reading progress stay on your Mac. Proofreading, summaries and questions send relevant text or frames to a service you choose, such as ChatGPT, Claude Code or Grok Build. API keys work too."}</p>
        </div>
      </section>

      <section id="mac" className={styles.release} aria-labelledby="availability-title">
        <Image src={goOnProject.icon.src} alt="" width={66} height={66} />
        <div>
          <h2 id="availability-title">{zh ? "下文 Mac 版" : "Go On for Mac"}</h2>
          <p>{zh
            ? "安装包沿用 Pianke 这个名字。打开后，把「下文」拖进「应用程序」。"
            : "Open the Pianke disk image and drag Go On to Applications."}</p>
          <DownloadLink href={versionedDownload}>
            {zh ? `下载 ${macVersion}` : `Download ${macVersion}`}
          </DownloadLink>
          <span>{zh
            ? "Apple 芯片 · macOS 26.2 或更新版本 · 已通过 Apple 公证"
            : "Apple silicon · macOS 26.2 or later · Notarized by Apple"}</span>
          <p>{zh
            ? "已经装了「片刻」？先用 ⌘Q 退出多开的副本，再从应用菜单选「检查更新…」。更新后首次打开，「片刻」会自动改名为「下文」，资料库照旧。若你改过名字、同一文件夹已有「下文」，或没有改名权限，应用会保留原名。"
            : "Already using Pianke (片刻)? Quit any extra copies with ⌘Q, then choose “检查更新…” (Check for Updates) from the app menu. On first launch, Finder shows Go On in English or 下文 in Chinese. Your library stays in place. The app keeps its name if you renamed it, the new name is taken, or you lack permission to rename it."}</p>
        </div>
      </section>
      <Link className={styles.back} href="/projects/"><ArrowLeft size={16} aria-hidden="true" />{zh ? "全部项目" : "All projects"}</Link>
    </article>
  );
}
