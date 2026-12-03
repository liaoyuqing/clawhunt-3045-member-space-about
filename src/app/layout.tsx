import type { Metadata } from "next";
import type { ReactNode } from "react";
import "tdesign-react/es/style/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "合序空间 · 会员空间平台",
    template: "%s | 合序空间",
  },
  description: "合序空间把会员企业、资源和商机连成一张网，为 100 家会员企业提供会员空间平台的线上入口。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
