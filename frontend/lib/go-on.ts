import { projectAsset } from "@/lib/utils";

export const goOnAssets = projectAsset("go-on");

export const goOnProject = {
  slug: "go-on",
  name: "Go On",
  nameZh: "下文",
  icon: { src: `${goOnAssets}/logo.svg` },
  url: "/go-on/",
  place: "Mac",
  line: {
    en: "Read Bilibili and YouTube videos on your Mac. Save a line or a frame and return to the moment you marked.",
    zh: "给 B 站和 YouTube 视频记笔记，点原话或截图就能回到那一秒。",
  },
  preview: {
    en: {
      src: `${goOnAssets}/read-en.webp`,
      alt: "Go On with a transcript and a note at 00:58 that pairs a highlighted line with a frame of an open book.",
    },
    zh: {
      src: `${goOnAssets}/read-zh.webp`,
      alt: "下文的文稿和笔记并排显示，00:28 的原话旁保留着圈出日历的画面和自己的想法。",
    },
  },
};
