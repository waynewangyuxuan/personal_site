"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { cn } from "@/lib/utils";

type Lang = "en" | "zh";

export interface ProjectImage {
  src: string;
  alt: string;
  label: Record<Lang, string>;
}

interface Project {
  slug: string;
  name: string;
  // Shown in Chinese when the name differs, e.g. Pianke / 片刻.
  nameZh?: string;
  line: Record<Lang, string>;
  // The project's own logo. A bare mark (no rounded square of its own) gets a light tile behind it.
  icon: { src: string; tile?: boolean };
  url: string;
  place: string;
  images?: ProjectImage[];
}

const projectsData: Project[] = [
  {
    slug: "borderless",
    icon: { src: "/projects/borderless-icon.svg" },
    name: "Borderless",
    nameZh: "无界",
    line: {
      en: "Translate the page you are reading into your own language, in place.",
      zh: "把你正在读的网页，原地翻译成你的母语。",
    },
    // A page on this site, with an interactive demo.
    url: "/borderless/",
    place: "Chrome",
    images: [
      {
        src: "/projects/borderless-paulgraham-zh.jpg",
        alt: "A Paul Graham essay translated into Chinese, in the essay's own layout",
        label: { en: "Translated", zh: "译文" },
      },
      {
        src: "/projects/borderless-paulgraham-en.jpg",
        alt: "The same Paul Graham essay in the original English",
        label: { en: "Original", zh: "原文" },
      },
    ],
  },
  {
    slug: "pianke",
    icon: { src: "/projects/pianke-icon.png" },
    name: "Pianke",
    nameZh: "片刻",
    line: {
      en: "Turn Bilibili videos into text you can read, question and play back.",
      zh: "把 B 站视频变成能读、能问、能回看的文字。",
    },
    // A page on this site, with the download.
    url: "/pianke/",
    place: "Mac App",
    images: [
      {
        src: "/projects/pianke-read.jpg",
        alt: "Pianke reading a video about the Mac Studio: a summary in sections with key frames",
        label: { en: "Read", zh: "阅读" },
      },
      {
        src: "/projects/pianke-watch.jpg",
        alt: "Pianke answering a question beside the player, with the summary on the right",
        label: { en: "Watch and ask", zh: "边看边问" },
      },
    ],
  },
  {
    slug: "peel",
    icon: { src: "/projects/peel-icon.svg" },
    name: "Peel",
    line: {
      en: "Peel a thought off the current Codex conversation.",
      zh: "从当前的 Codex 对话里，剥下一支想法。",
    },
    url: "https://github.com/waynewangyuxuan/Peel",
    place: "GitHub",
    images: [
      {
        src: "/projects/peel-overview.png",
        alt: "Peel Overview, the branches of one conversation",
        label: { en: "Overview · the branches", zh: "Overview · 分支" },
      },
      {
        src: "/projects/peel-focus.png",
        alt: "Peel Focus, the current Codex conversation",
        label: { en: "Focus · the conversation", zh: "Focus · 对话" },
      },
    ],
  },
  {
    slug: "nomi",
    icon: { src: "/projects/nomi-icon.png" },
    name: "Nomi",
    line: {
      en: "Capture anything, at any time.",
      zh: "随时捕捉任何东西。",
    },
    url: "https://getnomi.net",
    place: "getnomi.net",
    images: [
      {
        src: "/projects/nomi.png",
        alt: "Nomi window with quick capture, the next event, and a running agent",
        label: { en: "Nomi", zh: "Nomi" },
      },
    ],
  },
  {
    slug: "vibehub",
    icon: { src: "/projects/vibehub-icon.svg", tile: true },
    name: "VibeHub",
    line: {
      en: "Keep teams aligned when everyone moves faster.",
      zh: "当每个人都更快时，让团队保持同步。",
    },
    url: "https://vibehub.team",
    place: "vibehub.team",
    images: [
      {
        src: "/projects/vibehub.png",
        alt: "VibeHub Ticket Workbench, a graph of tickets and the one that is ready",
        label: { en: "VibeHub", zh: "VibeHub" },
      },
    ],
  },
  {
    slug: "where2meet",
    icon: { src: "/projects/where2meet-icon.svg", tile: true },
    name: "Where2Meet",
    line: {
      en: "Meet in the middle — fair by travel time.",
      zh: "在正中间见面——按路程时间公平选点。",
    },
    url: "https://www.where2meet.org/",
    place: "where2meet.org",
    images: [
      {
        src: "/projects/where2meet.png",
        alt: "Where2Meet landing, meeting form beside a map of everyone's locations",
        label: { en: "Where2Meet", zh: "Where2Meet" },
      },
    ],
  },
];

const ease = [0.16, 1, 0.3, 1] as [number, number, number, number];

export function ProjectImages({ images, lang }: { images: ProjectImage[]; lang: Lang }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const image = images[active];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="mt-6">
      {images.length > 1 && (
        <div className="flex flex-wrap gap-x-5 gap-y-1 mb-3">
          {images.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "text-sm transition-colors",
                index === active
                  ? "text-[var(--foreground)] underline underline-offset-4 decoration-1"
                  : "text-[var(--gray-600)] hover:text-[var(--foreground)]"
              )}
              style={lang === "zh" ? { fontFamily: "var(--font-cn-body)" } : {}}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group block w-full cursor-zoom-in rounded-xl border border-[var(--gray-300)] bg-[var(--paper)] p-3 md:p-4"
        aria-label={lang === "en" ? `Enlarge ${image.label.en}` : `放大${image.label.zh}`}
      >
        <span className="relative block overflow-hidden rounded-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.src}
            alt={image.alt}
            className="relative z-0 block w-full"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 bg-[var(--ink)] opacity-[0.14] transition-opacity duration-300 ease-out group-hover:opacity-0"
          />
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 md:p-12"
          style={{ backgroundColor: "var(--paper)" }}
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={image.label[lang]}
        >
          <div className="max-h-full max-w-full overflow-hidden rounded-xl border border-[var(--gray-300)] bg-[var(--paper)] p-3 md:p-4 cursor-zoom-out">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              className="block max-h-[calc(100vh-6rem)] max-w-full rounded-md md:max-h-[calc(100vh-8rem)]"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectIcon({ icon }: { icon: Project["icon"] }) {
  const size = "h-11 w-11 shrink-0 md:h-12 md:w-12";
  /* eslint-disable @next/next/no-img-element */
  if (!icon.tile) return <img src={icon.src} alt="" className={size} />;
  return (
    <span className={cn(size, "flex items-center justify-center rounded-[22%] border border-[#e2ddd3] bg-white p-2")}>
      <img src={icon.src} alt="" className="h-full w-full object-contain" />
    </span>
  );
  /* eslint-enable @next/next/no-img-element */
}

export function Projects() {
  const { t, lang } = useI18n();

  return (
    <section id="work" className="section page-container">
      <ScrollReveal>
        <p className="section-label mb-12">{t("projects.title")}</p>
      </ScrollReveal>

      <div className="max-w-[var(--content-max-width)]">
        {projectsData.map((project, index) => {
          // A page on this site opens in place; anything else opens in a new tab.
          const internal = project.url.startsWith("/");
          const heading = (
            <>
              <div className="flex items-center gap-4 mb-3">
                <ProjectIcon icon={project.icon} />
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5">
                  <h3 className="text-2xl font-medium tracking-tight group-hover:opacity-70 transition-opacity">
                    {lang === "zh" && project.nameZh ? project.nameZh : project.name}
                  </h3>
                  <span className="mono text-xs text-[var(--gray-600)] shrink-0">
                    {project.place} {internal ? "→" : "↗"}
                  </span>
                </div>
              </div>
              <p
                className="text-base text-[var(--muted)] leading-relaxed max-w-xl"
                style={lang === "zh" ? { fontFamily: "var(--font-cn-body)" } : {}}
              >
                {project.line[lang]}
              </p>
            </>
          );
          return (
            <motion.article
              key={project.slug}
              className="py-8 border-t border-[var(--border)] last:border-b"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: 0.05 * index, ease }}
            >
              {internal ? (
                <Link href={project.url} className="group block">{heading}</Link>
              ) : (
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="group block">{heading}</a>
              )}
              {project.images && <ProjectImages images={project.images} lang={lang} />}
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
