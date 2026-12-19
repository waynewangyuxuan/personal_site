import { projectAsset } from "@/lib/utils";

export const goOnAssets = projectAsset("go-on");

const tagline = {
  en: "Watch YouTube and Bilibili at your own pace.",
  zh: "按自己的节奏看 B 站和 YouTube。",
};

export const goOnProject = {
  slug: "go-on",
  name: "Go On",
  nameZh: "下文",
  icon: { src: `${goOnAssets}/logo.svg` },
  url: "/go-on/",
  place: "Mac",
  tagline,
  line: {
    en: `${tagline.en} Take notes on your Mac and jump back to any moment you’ve saved.`,
    zh: `${tagline.zh}在 Mac 上读文稿、记笔记，点一张截图就能回到那一秒。`,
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
