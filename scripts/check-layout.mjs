#!/usr/bin/env node
/** 离线排版契约校验：只读源码文本，不启动浏览器、不联网。
 *  目的：给 AC1 的「1280 横向 / 375 纵向」一个确定性的、零依赖的复现入口。 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cssPath = join(root, "src", "app", "about", "about.css");
const storyPath = join(root, "src", "components", "brand-story.tsx");
const pagePath = join(root, "src", "app", "about", "page.tsx");

const css = readFileSync(cssPath, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const story = readFileSync(storyPath, "utf8");
const page = readFileSync(pagePath, "utf8");

/** 把 css 拆成 { media, selector, body } 列表，用大括号配对，够用且确定。 */
function parseRules(source) {
  const rules = [];
  const stack = [];
  let buffer = "";
  for (const char of source) {
    if (char === "{") {
      const head = buffer.trim();
      stack.push(head);
      buffer = "";
      continue;
    }
    if (char === "}") {
      const head = stack.pop() ?? "";
      const media = stack.find((item) => item.startsWith("@media")) ?? null;
      if (head && !head.startsWith("@")) {
        rules.push({ media, selector: head.replace(/\s+/g, " "), body: buffer });
      }
      buffer = "";
      continue;
    }
    buffer += char;
  }
  return rules;
}

const rules = parseRules(css);
const bySelector = (selector) => rules.filter((rule) => rule.selector === selector);
const minWidth = (media) => {
  const match = /min-width:\s*(\d+)px/.exec(media ?? "");
  return match ? Number(match[1]) : null;
};
const maxWidth = (media) => {
  const match = /max-width:\s*(\d+)px/.exec(media ?? "");
  return match ? Number(match[1]) : null;
};

const trackRules = bySelector(".timeline__track");
const baseTrack = trackRules.filter((rule) => rule.media === null);
const wideTrack = trackRules.filter((rule) => (minWidth(rule.media) ?? 0) >= 1024);
const narrowTrack = trackRules.filter((rule) => {
  const max = maxWidth(rule.media);
  const min = minWidth(rule.media);
  return (max !== null && max <= 1023) || (min !== null && min < 1024);
});

const has = (list, pattern) => list.some((rule) => pattern.test(rule.body));

const checks = [
  ["基础 .timeline__track 为行流向（窄屏纵向）", baseTrack.length > 0 && has(baseTrack, /grid-auto-flow:\s*row/)],
  ["基础 .timeline__track 不是列流向", baseTrack.length > 0 && !has(baseTrack, /grid-auto-flow:\s*column/)],
  ["lg 断点 .timeline__track 改为列流向（宽屏横向同排）", wideTrack.length > 0 && has(wideTrack, /grid-auto-flow:\s*column/)],
  ["lg 断点声明列宽 minmax(240px, 1fr)", wideTrack.length > 0 && /grid-auto-columns:\s*minmax\(240px,\s*1fr\)/.test(wideTrack.map((rule) => rule.body).join("\n"))],
  ["lg 断点允许横向滚动 overflow-x: auto", wideTrack.length > 0 && has(wideTrack, /overflow-x:\s*auto/)],
  ["窄屏断点没有把时间线改成列流向（无反向写法）", !has(narrowTrack, /grid-auto-flow:\s*column/)],
  ["lg 断点没有把时间线改回行流向（无反向写法）", !has(wideTrack, /grid-auto-flow:\s*row/)],
  ["价值观栅格基础为单列", has(bySelector(".values__grid").filter((rule) => rule.media === null), /grid-template-columns:\s*repeat\(1,/)],
  ["价值观栅格 768px 起为两列", has(bySelector(".values__grid").filter((rule) => minWidth(rule.media) === 768), /grid-template-columns:\s*repeat\(2,/)],
  ["价值观栅格 1024px 起为三列", has(bySelector(".values__grid").filter((rule) => minWidth(rule.media) === 1024), /grid-template-columns:\s*repeat\(3,/)],
  ["品牌故事区块存在且带 data-testid", /data-testid="brand-story"/.test(story)],
  ["品牌故事在页面里经 sanitizeRichText 清洗后渲染", /sanitizeRichText\(content\.brandStoryHtml\)/.test(page) && /<BrandStory html=\{brandStoryHtml\} \/>/.test(page)],
];

let failed = 0;
checks.forEach(([name, ok], index) => {
  const label = ok ? "PASS" : "FAIL";
  if (!ok) failed += 1;
  console.log(`[${label}] ${String(index + 1).padStart(2, "0")} ${name}`);
});

if (failed > 0) {
  console.error(`RESULT: layout contract FAILED (${failed}/${checks.length})`);
  process.exit(1);
}
console.log(`RESULT: layout contract OK (${checks.length}/${checks.length})`);
