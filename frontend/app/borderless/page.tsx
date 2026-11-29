import type { Metadata } from "next";
import { Borderless } from "@/components/sections";

export const metadata: Metadata = {
  title: "无界 Borderless | Wayne Wang",
  description: "把你正在读的网页原地翻译成你的母语，排版、链接和代码都不动。Translate the page you are reading into your own language, in place.",
  openGraph: {
    title: "无界 Borderless",
    description: "把网页原地翻译成你的母语。Translate the page you are reading into your own language, in place.",
    images: ["/projects/borderless-paulgraham-zh.jpg"],
    type: "website",
  },
};

export default function BorderlessPage() {
  return <Borderless />;
}
