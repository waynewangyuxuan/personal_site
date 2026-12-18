"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, BookOpen, Download, MessageCircle, Play, ZoomIn, ZoomOut } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { goOnAssets, goOnProject } from "@/lib/go-on";
import { GoOnDemo } from "./GoOnDemo";
import styles from "./GoOn.module.css";

// The rolling Pianke.dmg URL can change under an older description.
const previousRelease = "https://download.waynewangyuxuan.com/pianke/Pianke-0.24.0.dmg";

const screens = [
  {
    id: "read",
    name: { en: "Read", zh: "划线" },
    icon: BookOpen,
    caption: {
      en: "Highlight a sentence in the transcript. Save the frame beside it and leave yourself a note.",
      zh: "在文稿里划下一句话，存下那一帧，圈出日历上的细节。蓝色的字是你写的想法。",
    },
    image: goOnProject.preview,
  },
  {
    id: "replay",
    name: { en: "Replay", zh: "回看" },
    icon: Play,
    caption: {
      en: "Click the picture to play from 00:58. Ask about that moment and check the answer against the transcript.",
      zh: "点笔记里的画面，回到 00:28。想知道小满为什么只留了一颗星，就在播放器下方接着问。",
    },
    image: {
      en: { src: `${goOnAssets}/watch-en.webp`, alt: "The open book at 00:58, with a question and its source below the player." },
      zh: { src: `${goOnAssets}/watch-zh.webp`, alt: "播放器回到 00:28 的日历画面，下面的回答带着可核对的时间出处。" },
    },
  },
  {
    id: "ask",
    name: { en: "Ask", zh: "追问" },
    icon: MessageCircle,
    caption: {
      en: "Did she keep leaving a book open? Ask across the creator’s videos. The answer links to the next episode at 01:05.",
      zh: "小满后来怎么判断一个功能有没有用？下文查了两期视频，点回答里的 00:58，就能读到下一期的原话。",
    },
    image: {
      en: { src: `${goOnAssets}/ask-en.webp`, alt: "Two Studio Letters videos, with the answer about a pencil and an unfinished question beside the cited transcript." },
      zh: { src: `${goOnAssets}/ask-zh.webp`, alt: "跨两期视频追问小满的收藏习惯，右侧是她讲到为什么会重新读收藏的原话。" },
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
      en: { src: `${goOnAssets}/export-en.webp`, alt: "Markdown export preview with the frame, quote, thought and a link to 00:58." },
      zh: { src: `${goOnAssets}/export-zh.webp`, alt: "导出前预览两条笔记，第一条保留了框选的日历、原话、想法和 00:28 的链接。" },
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
          <span>{zh ? "下文开发版 · 视频和问答均为虚构示例" : "Go On preview · Sample videos and conversations are fictional."}</span>
          {large && <span>{zh ? "左右滑动查看全图" : "Scroll sideways to explore"}</span>}
        </figcaption>
      </figure>
    </section>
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
              {zh ? <>从那一句，<br /><em>接着读</em>下去。</> : <>Pick up where<br />you <em>paused.</em></>}
            </span>
          </h1>
          <p className={styles.lede}>
            {zh
              ? "在 Mac 上读 B 站和 YouTube 视频。划下一句话，记住当时的画面。下次点一下笔记，就能回到那一秒。"
              : "Read Bilibili and YouTube videos on your Mac. Save a line and the frame that goes with it. One click takes you back to that moment."}
          </p>
          <div className={styles.actions}>
            <a href="#inside" className={styles.primary}>
              {zh ? "看看怎么用" : "See how it works"}<ArrowDown size={17} aria-hidden="true" />
            </a>
            <a href="#mac" className={styles.textLink}>{zh ? "版本说明" : "Release status"}</a>
          </div>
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
          <p>{zh ? "新版尚未开放下载。下方的旧版「片刻」界面和功能与上图不同。" : "Go On is still in preview. The older app, Pianke, is available below. Its features and interface differ from the screenshots."}</p>
          <span>{zh ? "Apple 芯片 · macOS 26.2 或更新版本" : "Apple silicon · macOS 26.2 or later"}</span>
          <a href={previousRelease} className={styles.legacy}>
            {zh ? "下载旧版「片刻」 0.24.0" : "Download Pianke 0.24.0 (legacy)"}<ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
      <Link className={styles.back} href="/projects/"><ArrowLeft size={16} aria-hidden="true" />{zh ? "全部项目" : "All projects"}</Link>
    </article>
  );
}
