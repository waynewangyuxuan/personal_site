"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { usePage, type Lang } from "@/components/borderless/PageTranslation";

// Two different passages of about the same length (both near 100 words in English), so the
// second reading is not a re-read of the first. They stay in their own languages whatever the
// page is in: the point is to feel the difference between the two.
const passages = [
  {
    lang: "en" as const,
    text: "Before radio, a lighthouse was the only voice a ship could hear at night. Each light had its own rhythm, a pattern of flashes that told sailors exactly where they were. A captain who knew the coast could read these signals the way we read street signs, without thinking. Keepers lived in small rooms at the top of the tower, trimming wicks and winding the clockwork that turned the lens. When electric lamps and automatic timers arrived, most keepers left. The lights still turn every night, but now nobody climbs the stairs to make sure they do.",
  },
  {
    lang: "zh" as const,
    text: "茶最早是作为药传到欧洲的，后来才成了习惯。商人一点一点地卖，医生们争论它到底是安神还是伤神。不到一百年，茶就便宜到工人一天能喝好几杯。围绕茶长出了一整片产业：人们造更快的船来运茶，仿照中国茶杯烧瓷器，还开辟甘蔗种植园，供应欧洲人加进茶里的那点糖。这种植物当初装在医生的药箱里来到欧洲，最后却改变了贸易航线和帝国，也改变了普通人一天的作息。",
  },
];

const name = { en: { en: "English", zh: "英文" }, zh: { en: "Chinese", zh: "中文" } };

const copy = {
  start: { en: "tap to start", zh: "点一下开始" },
  stop: { en: "tap when you finish", zh: "读完再点一下" },
  wait: { en: "finish the other one first", zh: "先读完另一段" },
  again: { en: "Try again", zh: "再来一次" },
  note: {
    en: "Different passages, about the same length. Not a controlled test.",
    zh: "两段内容不同，长度相近，不算严格实验。",
  },
};

export function ReadingRace() {
  const { lang } = usePage();
  // times[i] is how long passage i took; reading is the passage being read now.
  const [times, setTimes] = useState<(number | null)[]>([null, null]);
  const [reading, setReading] = useState<number | null>(null);
  const [clock, setClock] = useState(0);
  const startedAt = useRef(0);

  // A running clock while a passage is being read.
  useEffect(() => {
    if (reading === null) return;
    const timer = window.setInterval(() => setClock(performance.now() - startedAt.current), 100);
    return () => clearInterval(timer);
  }, [reading]);

  const tap = (index: number) => {
    if (reading === index) {
      const took = performance.now() - startedAt.current;
      setTimes((old) => old.map((value, i) => (i === index ? took : value)));
      setReading(null);
    } else if (reading === null && times[index] === null) {
      startedAt.current = performance.now();
      setClock(0);
      setReading(index);
    }
  };

  const [en, zh] = times;
  const verdict = () => {
    if (en === null || zh === null) return null;
    const faster: Lang = zh < en ? "zh" : "en";
    const slower: Lang = faster === "zh" ? "en" : "zh";
    const ratio = Math.max(en, zh) / Math.min(en, zh);
    if (ratio < 1.1) return lang === "zh" ? "两种语言你读得差不多快。" : "You read both at about the same speed.";
    const multiple = ratio.toFixed(1);
    // "快 N 倍" reads two ways in Chinese, so say it as a multiple of the slower speed.
    return lang === "zh"
      ? `你读${name[faster].zh}的速度，是读${name[slower].zh}的 ${multiple} 倍。`
      : `You read ${name[faster].en} ${multiple} times as fast as ${name[slower].en}.`;
  };
  const result = verdict();

  return (
    <div lang={lang}>
      <div className="relative grid gap-x-24 gap-y-12 md:grid-cols-2">
        {/* The slash between the two languages. */}
        <span aria-hidden className="absolute bottom-0 left-1/2 top-0 hidden w-px rotate-[7deg] bg-[var(--gray-400)] md:block" />
        {passages.map((passage, index) => {
          const time = times[index];
          const active = reading === index;
          const open = active || time !== null;
          const status = active ? copy.stop[lang] : time !== null ? null : reading !== null ? copy.wait[lang] : copy.start[lang];
          return (
            <div
              key={passage.lang}
              role="button"
              tabIndex={0}
              aria-label={`${name[passage.lang][lang]}: ${status ?? ""}`}
              onClick={() => tap(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  tap(index);
                }
              }}
              className={cn("group text-left", time === null && (reading === null || active) ? "cursor-pointer" : "cursor-default")}
            >
              <div className="mono flex items-baseline justify-between text-xs">
                <span>{name[passage.lang][lang]}</span>
                <span className={active ? "text-[var(--foreground)]" : "text-[var(--gray-500)]"}>
                  {open ? `${((active ? clock : time!) / 1000).toFixed(1)} s` : status}
                  {active && ` · ${status}`}
                </span>
              </div>
              <p
                lang={passage.lang}
                aria-hidden={!open}
                className={cn(
                  "mt-3 text-[17px] leading-[1.8] transition-[filter,opacity] duration-300",
                  !open && "select-none opacity-40 blur-[6px] group-hover:opacity-60"
                )}
              >
                {passage.text}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 min-h-[3.5rem]" aria-live="polite">
        {result ? (
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <p className="text-2xl font-medium tracking-tight md:text-3xl">{result}</p>
            <button
              type="button"
              onClick={() => {
                setTimes([null, null]);
                setReading(null);
              }}
              className="text-sm text-[var(--gray-600)] underline decoration-1 underline-offset-4 hover:text-[var(--foreground)]"
            >
              {copy.again[lang]}
            </button>
          </div>
        ) : null}
        <p className="mt-2 text-xs text-[var(--gray-500)]">{copy.note[lang]}</p>
      </div>
    </div>
  );
}
