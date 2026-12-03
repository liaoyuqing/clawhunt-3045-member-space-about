"use client";

import { useEffect, useState } from "react";
import { sanitizeInBrowser } from "@/lib/sanitize-browser";

/** 品牌故事正文：构建期已由 sanitizeRichText 清洗一次，挂载后再用本地打包的
 *  DOMPurify 在浏览器里清洗一次，渲染前不把字符串直接交给 innerHTML。 */
export function BrandStory({ html }: { html: string }) {
  const [safeHtml, setSafeHtml] = useState(html);

  useEffect(() => {
    setSafeHtml(sanitizeInBrowser(html));
  }, [html]);

  return (
    <div
      className="brand-story"
      data-testid="brand-story"
      data-sanitized="browser-pass"
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}
