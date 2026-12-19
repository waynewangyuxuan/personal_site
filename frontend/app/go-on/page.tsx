import type { Metadata } from "next";
import { siteConfig } from "@/constants/config";
import { GoOn } from "@/components/sections/GoOn";
import { goOnAssets, goOnProject } from "@/lib/go-on";

const origin = "https://waynewangyuxuan.com";
const canonical = origin + goOnProject.url;
const imageOrigin = process.env.NEXT_PUBLIC_BASE_PATH ? new URL(siteConfig.url).origin : origin;
const title = "Go On · 下文";
const description = `${goOnProject.line.en} ${goOnProject.line.zh}`;
const share = {
  url: imageOrigin + goOnAssets + "/share.png",
  width: 1200,
  height: 630,
  alt: "Go On · 下文 with two notes from Lauren Tan’s AI Engineer talk, saved at 02:09 and 08:41.",
};

export const metadata: Metadata = {
  title: `${title} | Wayne Wang`,
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "website", images: [share] },
  twitter: { card: "summary_large_image", title, description, images: [share] },
};

export default function GoOnPage() {
  return <GoOn />;
}
