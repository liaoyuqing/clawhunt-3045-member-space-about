import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrandStory } from "@/components/brand-story";
import { mockAbout } from "@/lib/mock-api";

describe("BrandStory 浏览器端二次清洗", () => {
  it("挂载后 DOM 中没有 script 节点", async () => {
    render(<BrandStory html={mockAbout.brandStoryHtml} />);
    const story = screen.getByTestId("brand-story");
    await waitFor(() => {
      expect(story.querySelector("script")).toBeNull();
    });
    expect(story.querySelectorAll("script")).toHaveLength(0);
  });

  it("挂载后 DOM 中没有 img、onerror 与 javascript: 链接", async () => {
    render(<BrandStory html={mockAbout.brandStoryHtml} />);
    const story = screen.getByTestId("brand-story");
    await waitFor(() => {
      expect(story.querySelector("img")).toBeNull();
    });
    expect(story.innerHTML).not.toContain("javascript:");
    expect(story.innerHTML.toLowerCase()).not.toContain("onerror");
    expect(story.innerHTML).not.toContain("__brandStoryInjected");
  });

  it("清洗后仍保留品牌故事的正文结构", async () => {
    render(<BrandStory html={mockAbout.brandStoryHtml} />);
    const story = screen.getByTestId("brand-story");
    await waitFor(() => {
      expect(story.querySelector("h3")).not.toBeNull();
    });
    expect(story.textContent).toContain("合序空间");
    expect(story.querySelectorAll("ul li").length).toBeGreaterThanOrEqual(3);
    expect(story.querySelector("blockquote")).not.toBeNull();
  });
});