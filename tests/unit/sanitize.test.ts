import { describe, expect, it } from "vitest";
import { sanitizeRichText } from "@/lib/sanitize";
import { mockAbout } from "@/lib/mock-api";

describe("品牌故事富文本清洗", () => {
  it("移除 script 标签及其内容", () => {
    const dirty = "<p>正常段落</p><script>window.leak = 1;</script>";
    const clean = sanitizeRichText(dirty);
    expect(clean).toContain("正常段落");
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("window.leak");
  });

  it("移除 img 与事件处理属性", () => {
    const dirty = '<p>图</p><img src="/a.svg" onerror="window.leak = 1">';
    const clean = sanitizeRichText(dirty);
    expect(clean).not.toContain("<img");
    expect(clean.toLowerCase()).not.toContain("onerror");
  });

  it("剥离 javascript: 伪协议，保留可读文字", () => {
    const dirty = '<p><a href="javascript:window.leak = 1">会员权益</a></p>';
    const clean = sanitizeRichText(dirty);
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("会员权益");
  });

  it("保留标题、列表与引用等排版标签", () => {
    const dirty = "<h3>标题</h3><ul><li>条目</li></ul><blockquote>引用</blockquote>";
    const clean = sanitizeRichText(dirty);
    expect(clean).toContain("<h3>标题</h3>");
    expect(clean).toContain("<li>条目</li>");
    expect(clean).toContain("<blockquote>引用</blockquote>");
  });

  it("反向对照：未清洗的原文确实带注入片段", () => {
    expect(mockAbout.brandStoryHtml).toContain("<script");
    expect(mockAbout.brandStoryHtml.toLowerCase()).toContain("onerror");
    expect(mockAbout.brandStoryHtml).toContain("javascript:");
  });

  it("mock 数据清洗后不含任何注入痕迹", () => {
    const clean = sanitizeRichText(mockAbout.brandStoryHtml);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("<img");
    expect(clean.toLowerCase()).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("__brandStoryInjected");
    expect(clean).toContain("合序空间");
  });

  it("带 target 的链接强制补 rel=noopener noreferrer", () => {
    const clean = sanitizeRichText('<p><a href="https://example.com/x" target="_blank">外链</a></p>');
    expect(clean).toContain('target="_blank"');
    expect(clean).toContain('rel="noopener noreferrer"');
  });

  it("不带 target 的链接不被强加 rel", () => {
    const clean = sanitizeRichText('<p><a href="/visit">站内</a></p>');
    expect(clean).not.toContain("noopener");
    expect(clean).not.toContain("noreferrer");
  });
});
