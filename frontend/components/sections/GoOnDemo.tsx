"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { goOnAssets } from "@/lib/go-on";
import { useI18n } from "@/lib/i18n";
import styles from "./GoOnDemo.module.css";

// These are the same silent sample films and notes as in the Mac screenshots.
const films = {
  en: {
    file: "room",
    title: "A Little Room to Read",
    author: "Studio Letters",
    duration: 110,
    notes: [
      { at: 58, quote: "Now I always leave one book open.", thought: "Leave a place to begin tomorrow." },
      { at: 88, quote: "The rest can wait on the shelf", thought: "What can I put away today?" },
    ],
  },
  zh: {
    file: "workshop",
    title: "做小工具的第二年",
    author: "小满的工作间",
    duration: 114,
    notes: [
      { at: 28, quote: "一个月以后，我还会打开它吗？", thought: "先把这句话贴在屏幕边上。" },
      { at: 58, quote: "最后留下来的只有一颗星", thought: "哪些收藏，我真的回来读过？" },
    ],
  },
};

function clock(seconds: number) {
  const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return `${pad(seconds / 60)}:${pad(seconds % 60)}`;
}

export function GoOnDemo() {
  const { lang } = useI18n();
  const film = films[lang];
  const zh = lang === "zh";
  const video = useRef<HTMLVideoElement>(null);
  const pendingSeek = useRef<number | null>(null);
  const [time, setTime] = useState(film.notes[0].at);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const selected = film.notes.findLastIndex((note) => time >= note.at);
  const src = `${goOnAssets}/${film.file}`;

  useEffect(() => {
    const player = video.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, []);

  function seek(at: number) {
    const player = video.current!;
    setTime(at);
    if (player.readyState >= HTMLMediaElement.HAVE_METADATA && !player.error) {
      player.currentTime = at;
      return;
    }

    // A first scrub should show a frame even if the film has never played.
    pendingSeek.current = at;
    if (failed || player.networkState !== HTMLMediaElement.NETWORK_LOADING) {
      setFailed(false);
      player.preload = "auto";
      if (failed) player.load();
    }
  }

  function play(at: number) {
    const player = video.current!;
    seek(at);
    player.play().catch((error) => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  const resumeAt = time >= film.duration ? 0 : time;
  const playLabel = zh ? `从 ${clock(resumeAt)} 播放无声样片` : `Play silent sample from ${clock(resumeAt)}`;
  return (
    <figure className={styles.demo} aria-label={zh ? "试试这两条视频笔记" : "Try these two video notes"}>
      <div className={styles.film}>
        <video
          ref={video}
          src={`${src}.mp4`}
          poster={`${src}.webp`}
          preload="none"
          playsInline
          muted
          aria-hidden="true"
          onLoadedMetadata={(e) => {
            if (pendingSeek.current === null) return;
            e.currentTarget.currentTime = pendingSeek.current;
            pendingSeek.current = null;
          }}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            if (pendingSeek.current === null) setTime(e.currentTarget.currentTime);
          }}
          onError={() => setFailed(true)}
        />
        <button
          type="button"
          className={styles.overlay}
          data-playing={playing}
          onClick={() => playing ? video.current?.pause() : play(resumeAt)}
        >
          <span className="sr-only">{playing ? (zh ? "暂停" : "Pause") : playLabel} · </span>
          <span className={styles.control}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </span>
          <span className={styles.title}>{film.author} · {film.title}</span>
        </button>
      </div>
      <div className={styles.transport}>
        <span>{clock(time)}</span>
        <div className={styles.track}>
          <div className={styles.line}>
            <span style={{ width: `${time / film.duration * 100}%` }} />
            {film.notes.map(({ at }) => (
              <i key={at} style={{ left: `${at / film.duration * 100}%` }} />
            ))}
          </div>
          <input
            aria-label={zh ? "视频进度" : "Seek in sample"}
            aria-valuetext={clock(time)}
            type="range"
            min={0}
            max={film.duration}
            value={Math.floor(time)}
            onChange={(e) => seek(e.currentTarget.valueAsNumber)}
          />
        </div>
        <span>{clock(film.duration)}</span>
      </div>
      <figcaption>
        {film.notes.map((note, index) => (
          <button
            type="button"
            key={note.at}
            className={styles.note}
            aria-current={index === selected}
            onClick={() => play(note.at)}
          >
            <span className="sr-only">{zh ? "回看 " : "Replay at "}</span>
            <span className={styles.stamp}><Play size={11} aria-hidden="true" />{clock(note.at)}</span>
            <span>
              <span className={styles.quote}>{note.quote}</span>
              <span className={styles.thought}>{note.thought}</span>
            </span>
          </button>
        ))}
      </figcaption>
      {failed && (
        <p role="status" className={styles.error}>
          {zh ? "样片未能播放。点时间重试，或往下看应用截图。" : "Couldn’t play the sample. Select a time to retry or see the screenshots below."}
        </p>
      )}
    </figure>
  );
}
