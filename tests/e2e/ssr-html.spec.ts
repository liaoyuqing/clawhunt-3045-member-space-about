import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { mockAbout } from "../../src/lib/mock-api";

/** 构建期静态页产物：next build 预渲染 /about 时写出的服务端初始 HTML。
 *  这是客户端 hydration 之前浏览器真正收到的标记，必须与构建产物、
 *  客户端渲染后 DOM 三处同时干净。 */
const SERVER_HTML = path.join(process.cwd(), ".next", "server", "app", "about.html");
const CHECK_DIR = path.join(process.cwd(), "docs", "checks");

function readServerHtml(): string {
  expect(fs.existsSync(SERVER_HTML), `缺少构建产物: ${SERVER_HTML}，请先执行 npm run build`).toBe(true);
  return fs.readFileSync(SERVER_HTML, "utf8");
}

/** 从服务端 HTML 里截出品牌故事富文本所在的那一段，避免把框架脚本算进来。 */
function brandStoryRegion(html: string): string {
  const marker = 'data-testid="brand-story"';
  const start = html.indexOf(marker);
  expect(start, "服务端初始 HTML 中找不到品牌故事容器").toBeGreaterThan(-1);
  const end = html.indexOf("</section>", start);
  expect(end, "品牌故事容器缺少闭合的 section").toBeGreaterThan(start);
  return html.slice(start, end);
}

test.describe("SSR 初始 HTML 的二次清洗校验", () => {
  test("服务端初始 HTML 的富文本区 script 计数为 0 且不含注入片段", () => {
    const html = readServerHtml();
    const region = brandStoryRegion(html);
    const regionScripts = (region.match(/<script/gi) ?? []).length;
    const documentScripts = (html.match(/<script/gi) ?? []).length;

    expect(region.length).toBeGreaterThan(300);
    expect(regionScripts).toBe(0);
    expect(region).not.toContain("__brandStoryInjected");
    expect(region.toLowerCase()).not.toContain("onerror");
    expect(region).not.toContain("javascript:");
    expect(region).not.toContain("<img");
    expect(region).toContain("合序空间");
    expect(html).not.toContain("__brandStoryInjected");

    fs.mkdirSync(CHECK_DIR, { recursive: true });
    fs.writeFileSync(
      path.join(CHECK_DIR, "ssr-html.json"),
      JSON.stringify(
        {
          source: path.relative(process.cwd(), SERVER_HTML).replace(/\\/g, "/"),
          htmlBytes: Buffer.byteLength(html, "utf8"),
          documentScriptCount: documentScripts,
          storyRegionScriptCount: regionScripts,
          storyRegionLength: region.length,
          injectedMarkerHits: (html.match(/__brandStoryInjected/g) ?? []).length,
          onerrorHits: (region.match(/onerror/gi) ?? []).length,
          javascriptUrlHits: (region.match(/javascript:/g) ?? []).length,
        },
        null,
        2,
      ) + "\n",
    );
  });

  test("反向对照：同一份 mock 原文确实带注入片段", () => {
    const raw = mockAbout.brandStoryHtml;
    expect((raw.match(/<script/gi) ?? []).length).toBe(1);
    expect((raw.match(/onerror/gi) ?? []).length).toBe(1);
    expect((raw.match(/javascript:/g) ?? []).length).toBe(1);
  });
});
