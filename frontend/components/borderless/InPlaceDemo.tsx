"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Lang = "en" | "zh";
type Source = "en" | "zh" | "ja" | "de";

// One sentence is a list of runs. A link, bold text and code keep their kind in every language,
// which is the point of the demo: the words change, the structure does not.
type Run = string | { b: string } | { a: string } | { code: string };
type Sentence = Run[];

const paragraph: Record<Source, Sentence[]> = {
  en: [
    ["Most of what is worth reading online was not written in your language."],
    ["Borderless translates the page ", { b: "in place" }, ": links, bold text and ", { code: "code" }, " stay where they were."],
    ["Click the icon or press ", { code: "Alt+A" }, ", and the part you are looking at comes first."],
    ["Click again and the ", { a: "original" }, " comes back."],
  ],
  zh: [
    ["网上值得读的东西，大多不是用你的语言写的。"],
    ["无界把网页", { b: "原地" }, "翻译：链接、加粗和 ", { code: "code" }, " 都留在原处。"],
    ["点一下图标或按 ", { code: "Alt+A" }, "，你正在看的部分最先翻好。"],
    ["再点一下，", { a: "原文" }, "就回来了。"],
  ],
  ja: [
    ["ネットで読む価値のあるものの多くは、あなたの言語で書かれていません。"],
    ["Borderless はページを", { b: "その場で" }, "翻訳します。リンクも太字も ", { code: "code" }, " も元の場所に残ります。"],
    ["アイコンをクリックするか ", { code: "Alt+A" }, " を押すと、いま見ている部分から先に訳されます。"],
    ["もう一度クリックすれば、", { a: "原文" }, "に戻ります。"],
  ],
  de: [
    ["Das meiste, was sich online zu lesen lohnt, wurde nicht in deiner Sprache geschrieben."],
    ["Borderless übersetzt die Seite ", { b: "an Ort und Stelle" }, ": Links, fetter Text und ", { code: "code" }, " bleiben, wo sie waren."],
    ["Klick auf das Symbol oder drück ", { code: "Alt+A" }, ", und was du gerade siehst, kommt zuerst."],
    ["Noch ein Klick, und das ", { a: "Original" }, " ist zurück."],
  ],
};

const sourceName: Record<Source, string> = { en: "English", zh: "中文", ja: "日本語", de: "Deutsch" };

const copy = {
  from: { en: "Page in", zh: "原文" },
  translate: { en: "Translate", zh: "翻译" },
  original: { en: "Show original", zh: "看原文" },
  or: { en: "or press", zh: "或者按" },
  done: { en: "Translated", zh: "已翻译" },
};

// Sentences swap one after another, the way the extension fills a page batch by batch.
const STEP_MS = 260;

function RunView({ run }: { run: Run }) {
  if (typeof run === "string") return <>{run}</>;
  if ("b" in run) return <strong className="font-semibold">{run.b}</strong>;
  if ("code" in run)
    return <code className="mono rounded bg-[var(--gray-200)] px-1 py-px text-[0.85em]">{run.code}</code>;
  return (
    <a href="#borderless-demo" className="underline decoration-1 underline-offset-[3px]">
      {run.a}
    </a>
  );
}

export function InPlaceDemo({ lang }: { lang: Lang }) {
  // The page is never already in the reader's language.
  const sources = (["en", "zh", "ja", "de"] as Source[]).filter((source) => source !== lang);
  const [source, setSource] = useState<Source>(sources[0]);
  // How many sentences show the translation; 0 is the original page.
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = paragraph[source].length;

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setRunning(false);
  };

  const toggle = () => {
    if (running || shown > 0) {
      stop();
      setShown(0);
      return;
    }
    setRunning(true);
    setShown(1);
    let next = 1;
    timer.current = setInterval(() => {
      next += 1;
      setShown(next);
      if (next >= total) stop();
    }, STEP_MS);
  };

  // Alt+A, like the extension. On a Mac, Option+A types "å", so match the physical key.
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && !event.metaKey && !event.ctrlKey && event.code === "KeyA") {
        event.preventDefault();
        toggleRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => stop, []);

  // A new site language can remove the chosen source.
  useEffect(() => {
    if (source === lang) setSource(sources[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const pick = (next: Source) => {
    stop();
    setShown(0);
    setSource(next);
  };

  const translated = shown > 0;
  const target: Source = lang;

  return (
    <div id="borderless-demo" className="scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1">
        <span className="mono text-xs text-[var(--gray-600)]">{copy.from[lang]}</span>
        {sources.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === source}
            onClick={() => pick(item)}
            className={cn(
              "text-sm transition-colors",
              item === source
                ? "text-[var(--foreground)] underline underline-offset-4 decoration-1"
                : "text-[var(--gray-600)] hover:text-[var(--foreground)]"
            )}
          >
            {sourceName[item]}
          </button>
        ))}
      </div>

      {/* A page in a browser: a bar with the address, the text, and the extension's status pill. */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--gray-300)] bg-[var(--paper)]">
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gray-300)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gray-300)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gray-300)]" />
          </span>
          <span className="mono min-w-0 flex-1 truncate rounded-full bg-[var(--gray-100)] px-3 py-1 text-[11px] text-[var(--gray-600)]">
            example.{source === "en" ? "com" : source === "zh" ? "cn" : source}/essay
          </span>
          <button
            type="button"
            onClick={toggle}
            aria-label={translated ? copy.original[lang] : copy.translate[lang]}
            className={cn(
              "shrink-0 rounded-md p-0.5 transition-opacity hover:opacity-80",
              translated && "ring-1 ring-[var(--gray-400)]"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/projects/borderless-icon.svg" alt="" width={22} height={22} className="bl-icon block" />
          </button>
        </div>

        <p
          lang={translated ? target : source}
          className="min-h-[10.5rem] px-5 pb-14 pt-6 text-[17px] leading-[1.8] text-[var(--foreground)] md:px-8 md:pb-14 md:pt-8 md:text-lg"
        >
          {paragraph[source].map((sentence, index) => {
            const done = index < shown;
            return (
              <span
                key={`${source}-${index}`}
                className={cn("transition-colors duration-700", done && running && index === shown - 1 && "bg-[var(--gray-200)]")}
              >
                {(done ? paragraph[target][index] : sentence).map((run, i) => (
                  <RunView key={i} run={run} />
                ))}
                {/* Chinese and Japanese sentences run on without a space. */}
                {index < total - 1 && !["zh", "ja"].includes(done ? target : source) && " "}
              </span>
            );
          })}
        </p>

        {/* The extension's pill: progress while it works, a dot when done. */}
        <div
          aria-hidden={!translated}
          className={cn(
            "pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-[#2e2e38] px-3 py-1.5 text-[11px] text-[#f9f9fb] transition-opacity duration-300",
            translated ? "opacity-100" : "opacity-0"
          )}
        >
          <span className="relative h-1 w-12 overflow-hidden rounded-full bg-[#5f5f75]">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-[#f9f9fb] transition-[width] duration-200"
              style={{ width: `${(shown / total) * 100}%` }}
            />
          </span>
          <span className="mono">{shown}/{total}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          onClick={toggle}
          className="inline-flex items-center rounded-full bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80"
        >
          {translated ? copy.original[lang] : copy.translate[lang]}
        </button>
        <span className="text-sm text-[var(--gray-600)]">
          {copy.or[lang]}{" "}
          <kbd className="mono rounded border border-[var(--gray-300)] px-1.5 py-px text-xs">Alt</kbd>
          {" + "}
          <kbd className="mono rounded border border-[var(--gray-300)] px-1.5 py-px text-xs">A</kbd>
        </span>
      </div>
    </div>
  );
}
