"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Tr, usePageLang } from "@/components/borderless/PageTranslation";

// Two different passages of about the same length (both near 100 words in English), so the
// second reading is not a re-read of the first. One is shown in English, the other in Chinese.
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

const label = { en: { en: "English", zh: "英文" }, zh: { en: "Chinese", zh: "中文" } };

const copy = {
  start: { en: "Start reading", zh: "开始读" },
  done: { en: "Done", zh: "读完了" },
  again: { en: "Try again", zh: "再来一次" },
  hidden: { en: "The text appears when you start. Read it the way you normally would.", zh: "点开始后文字才出现。按你平时的速度读就好。" },
  note: {
    en: "The two passages differ but are about the same length. This is not a controlled experiment.",
    zh: "两段内容不同，长度相近。这不是严格的实验。",
  },
};

function seconds(ms: number) {
  return (ms / 1000).toFixed(1);
}

export function ReadingRace() {
  const lang = usePageLang();
  // times[i] is how long passage i took; reading is the passage being read now.
  const [times, setTimes] = useState<(number | null)[]>([null, null]);
  const [reading, setReading] = useState<number | null>(null);
  const startedAt = useRef(0);

  const start = (index: number) => {
    startedAt.current = performance.now();
    setReading(index);
  };
  const finish = (index: number) => {
    const took = performance.now() - startedAt.current;
    setTimes((old) => old.map((value, i) => (i === index ? took : value)));
    setReading(null);
  };
  const reset = () => {
    setTimes([null, null]);
    setReading(null);
  };

  const [en, zh] = times;
  const both = en !== null && zh !== null;

  const verdict = () => {
    if (!both) return null;
    const faster = zh < en ? "zh" : "en";
    const ratio = Math.max(en, zh) / Math.min(en, zh);
    if (ratio < 1.1) {
      return lang === "zh" ? "两种语言你读得差不多快。" : "You read both at about the same speed.";
    }
    const slower = faster === "zh" ? "en" : "zh";
    const multiple = ratio.toFixed(1);
    // "快 N 倍" reads two ways in Chinese, so say it as a multiple of the slower speed.
    return lang === "zh"
      ? `你读${label[faster].zh}的速度，是读${label[slower].zh}的 ${multiple} 倍。`
      : `You read ${label[faster].en} ${multiple} times as fast as ${label[slower].en}.`;
  };

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {passages.map((passage, index) => {
          const time = times[index];
          const active = reading === index;
          // One passage at a time, and each only once until reset.
          const canStart = reading === null && time === null;
          return (
            <div
              key={passage.lang}
              className={cn(
                "flex flex-col rounded-xl border bg-[var(--paper)] p-5 transition-colors",
                active ? "border-[var(--gray-500)]" : "border-[var(--gray-300)]"
              )}
            >
              <div className="flex items-baseline justify-between">
                <Tr className="mono text-xs text-[var(--gray-600)]" t={label[passage.lang]} />
                {time !== null && <span className="mono text-xs text-[var(--foreground)]">{seconds(time)} s</span>}
              </div>
              <p
                lang={passage.lang}
                className={cn(
                  "mt-3 flex-1 text-[15px] leading-[1.8] transition-[filter,opacity] duration-300",
                  active || time !== null ? "" : "select-none opacity-40 blur-[5px]"
                )}
                aria-hidden={!active && time === null}
              >
                {passage.text}
              </p>
              <div className="mt-4">
                {active ? (
                  <button
                    type="button"
                    onClick={() => finish(index)}
                    className="rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80"
                  >
                    <Tr t={copy.done} />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canStart}
                    onClick={() => start(index)}
                    className="rounded-full border border-[var(--gray-400)] px-5 py-2 text-sm font-medium transition-opacity hover:opacity-70 disabled:opacity-30 disabled:hover:opacity-30"
                  >
                    <Tr t={copy.start} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 min-h-[3rem]" aria-live="polite">
        {both ? (
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <p className="text-xl font-medium tracking-tight">{verdict()}</p>
            <button type="button" onClick={reset} className="text-sm text-[var(--gray-600)] underline underline-offset-4 decoration-1 hover:text-[var(--foreground)]">
              <Tr t={copy.again} />
            </button>
          </div>
        ) : (
          <Tr as="p" className="text-sm text-[var(--gray-600)]" t={copy.hidden} />
        )}
        <Tr as="p" className="mt-2 text-xs text-[var(--gray-600)]" t={copy.note} />
      </div>
    </div>
  );
}
