"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";
import { goOnAssets } from "@/lib/go-on";
import { useI18n } from "@/lib/i18n";
import styles from "./GoOnDemo.module.css";

const films = {
  en: {
    id: "O_zcc6Xl12g",
    file: "lauren",
    title: "All Code Is Slop (Except Mine)",
    credit: "Lauren Tan · AI Engineer",
    platform: "YouTube",
    notes: [
      {
        at: 129,
        quote: "The first two layers are deterministic.",
        thought: "Third time I’ve flagged a stray timer.",
        frame: "Lauren’s diagram puts the codebase and static analysis at the top of an inverted pyramid.",
      },
      {
        at: 521,
        quote: "And the worst part about comments, though, is that they’re not enforceable.",
        thought: "Turn the timer warning into a lint rule.",
        frame: "Lauren compares the number of comments in the codebase before and after the change.",
      },
    ],
  },
  zh: {
    id: "BV1KP4y1678m",
    file: "lin",
    title: "【硬核】一口气了解通货膨胀",
    credit: "小Lin说 · 2023",
    platform: "哔哩哔哩",
    notes: [
      {
        at: 153,
        quote: "现在美国的物价大概是美国60年前的10倍。",
        thought: "29 → 296，平均每年涨多少？",
        frame: "小Lin说在美国 CPI 曲线上标出 29 和 296 两个数。",
      },
      {
        at: 221,
        quote: "太多的钱呢，就追逐太少的商品。",
        thought: "如果只是鸡蛋减产，也算通胀吗？",
        frame: "小Lin说讲解货币量和商品供应的关系。",
      },
    ],
  },
};

function clock(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

const youtube = "https://www.youtube-nocookie.com";

// Use the same widget messages as the Mac reader. A frame load alone does not mean the film can play.
function watchYouTube(frame: HTMLIFrameElement, onFailure: () => void) {
  const send = (message: object) => frame.contentWindow?.postMessage(
    JSON.stringify({ ...message, channel: "widget", id: 1 }), youtube,
  );
  const hello = window.setInterval(() => send({ event: "listening" }), 250);
  const timeout = window.setTimeout(onFailure, 8000);

  function receive(event: MessageEvent) {
    if (event.source !== frame.contentWindow || event.origin !== youtube) return;
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    if (message?.event === "onError") return onFailure();
    if (message?.event === "onReady") {
      window.clearInterval(hello);
      send({ event: "command", func: "addEventListener", args: ["onError"] });
    }
    const state = message?.info?.playerState;
    if (state === 1 || state === 2 || message?.event === "onAutoplayBlocked") {
      window.clearInterval(hello);
      window.clearTimeout(timeout);
    }
  }

  window.addEventListener("message", receive);
  return () => {
    window.clearTimeout(timeout);
    window.clearInterval(hello);
    window.removeEventListener("message", receive);
  };
}

export function GoOnDemo() {
  const { lang } = useI18n();
  const film = films[lang];
  const zh = lang === "zh";
  const player = useRef<HTMLIFrameElement>(null);
  const cover = useRef<HTMLAnchorElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [mode, setMode] = useState<"still" | "player" | "external">("still");
  const playing = mode === "player";
  const current = film.notes[selected ?? 0];
  const time = clock(current.at);
  const watch = zh ? `去 B 站看 · ${time}` : `Watch on YouTube · ${time}`;
  const source = zh
    ? `https://www.bilibili.com/video/${film.id}/?t=${current.at}`
    : `https://www.youtube.com/watch?v=${film.id}&t=${current.at}s`;
  const embed = zh
    ? `https://player.bilibili.com/player.html?bvid=${film.id}&t=${current.at}&autoplay=1&danmaku=0`
    : `${youtube}/embed/${film.id}?start=${current.at}&autoplay=1&playsinline=1&enablejsapi=1`;
  const title = `${film.credit} · ${film.title}`;
  const poster = `${goOnAssets}/${film.file}${selected === null ? "" : "-" + current.at}.webp`;

  // Only an explicit play request connects to a video platform. Leave the still in place on scroll.
  useEffect(() => {
    const frame = player.current;
    if (!frame) {
      if (mode === "external" && document.activeElement === document.body) cover.current?.focus({ preventScroll: true });
      return;
    }
    if (document.activeElement === document.body) frame.focus({ preventScroll: true });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setMode("still");
    });
    observer.observe(frame);
    const stop = zh ? undefined : watchYouTube(frame, () => setMode("external"));
    return () => {
      stop?.();
      observer.disconnect();
    };
  }, [mode, current.at, zh]);

  function play(event: MouseEvent<HTMLAnchorElement>) {
    // Local files lack the HTTP referrer required by the player. Keep the timed link usable there.
    if (mode === "external" || location.protocol === "file:") return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setSelected(selected ?? 0);
    setMode("player");
  }

  function showMoment(index: number) {
    if (selected === index) {
      if (playing) setMode("still");
      setSelected(null);
    } else {
      setSelected(index);
    }
  }

  return (
    <figure className={styles.demo} aria-label={zh ? "试试这两条视频笔记" : "Explore two video notes"}>
      <div className={styles.film} id="demo-video">
        {playing ? (
          <iframe
            key={current.at}
            ref={player}
            title={`${title} · ${time}`}
            src={zh ? embed : `${embed}&origin=${encodeURIComponent(location.origin)}`}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <a
            ref={cover}
            className={styles.play}
            href={source}
            title={title}
            target="_blank"
            rel="noopener noreferrer"
            onClick={play}
          >
            <Image src={poster} alt={selected === null ? title : current.frame} fill priority />
            <span className={styles.control}>
              {mode === "external" ? <ArrowUpRight size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              <span className="sr-only">{mode === "external" ? "Watch on YouTube at " : zh ? "从这里播放 " : "Play from "}{time}</span>
              <span aria-hidden="true">{time}</span>
            </span>
          </a>
        )}
      </div>
      <figcaption>
        <div className={styles.credit}>
          {mode === "external" && <span className="sr-only" role="status">Inline playback unavailable. Open YouTube at {time}.</span>}
          {playing ? (
            <button type="button" onClick={() => setMode("still")}>
              <ArrowLeft size={14} aria-hidden="true" />{zh ? "回到画面" : "Back to frame"}
            </button>
          ) : (
            <span title={film.title}>{film.credit}</span>
          )}
          <a href={source} target="_blank" rel="noopener noreferrer" title={title}>
            {mode === "still" ? film.platform : watch}
            <ArrowUpRight size={15} aria-hidden="true" />
            <span className="sr-only"> · {film.title}{mode === "still" && ` · ${time}`}</span>
          </a>
        </div>
        {film.notes.map((note, index) => (
          <button
            type="button"
            key={note.at}
            className={styles.note}
            aria-pressed={selected === index}
            aria-controls="demo-video"
            onClick={() => showMoment(index)}
          >
            <span className={styles.stamp}>
              <span className="sr-only">{zh ? "查看画面 " : "View frame at "}</span>
              {clock(note.at)}
            </span>
            <span>
              <span className={styles.quote}>{note.quote}</span>
              <span className={styles.thought}>
                <span className="sr-only">{zh ? "示例笔记 " : "Sample note "}</span>
                {note.thought}
              </span>
            </span>
          </button>
        ))}
      </figcaption>
    </figure>
  );
}
