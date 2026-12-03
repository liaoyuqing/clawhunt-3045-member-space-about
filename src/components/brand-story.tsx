"use client";

import { useMemo } from "react";
import { sanitizeInBrowser } from "@/lib/sanitize-browser";

/** 品牌故事正文：服务端渲染前已由 sanitizeRichText 清洗，SSR 输出即净化后的 HTML；
 *  浏览器端在首次渲染时做同态清洗（幂等、不在 effect 里替换），因此没有 FOUC，
 *  也不会出现水合前后内容不一致。 */
export function BrandStory({ html }: { html: string }) {
  const safeHtml = useMemo(() => sanitizeInBrowser(html), [html]);

  return (
    <div
      className="brand-story"
      data-testid="brand-story"
      data-sanitized="browser-pass"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}
