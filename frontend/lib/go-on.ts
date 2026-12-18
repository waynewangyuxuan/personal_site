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
    en: "Take notes on YouTube and Bilibili videos on your Mac. Click a line or a frame to pick up where you paused.",
    zh: "给 B 站和 YouTube 视频记笔记，点原话或截图就能回到那一秒。",
  },
  preview: {
    en: {
      src: `${goOnAssets}/read-en.webp`,
      alt: "Go On with a highlighted line from Lauren Tan’s talk and the top two layers of her diagram marked at 02:09.",
    },
    zh: {
      src: `${goOnAssets}/read-zh.webp`,
      alt: "下文里，左边是小Lin说的通胀视频文稿，右边是 02:33 的 CPI 曲线和自己的问题。",
    },
  },
};
