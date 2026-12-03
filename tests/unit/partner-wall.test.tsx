import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PartnerWall } from "@/components/partner-wall";
import { mockAbout } from "@/lib/mock-api";

const linked = mockAbout.partners.filter((partner) => partner.href);
const plain = mockAbout.partners.filter((partner) => !partner.href);

describe("伙伴 logo 墙", () => {
  it("有链接的伙伴渲染成可聚焦的 a 元素", () => {
    render(<PartnerWall partners={mockAbout.partners} />);
    for (const partner of linked) {
      const link = screen.getByTestId(`partner-link-${partner.slug}`);
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", "#visit");
      expect(link.tabIndex).toBe(0);
      expect(link.getAttribute("aria-label")).toContain(partner.name);
    }
  });

  it("无链接的伙伴不是可点击元素，也不进 Tab 序列", () => {
    render(<PartnerWall partners={mockAbout.partners} />);
    for (const partner of plain) {
      const tile = screen.getByTestId(`partner-plain-${partner.slug}`);
      expect(tile.tagName).toBe("SPAN");
      expect(tile).not.toHaveAttribute("href");
      expect(tile.getAttribute("tabindex")).toBeNull();
      expect(tile.tabIndex).toBe(-1);
      expect(tile.closest("a")).toBeNull();
    }
    expect(screen.getByTestId("partner-wall").querySelectorAll("a")).toHaveLength(linked.length);
  });

  it("每个 logo 都有中文 alt 文案", () => {
    render(<PartnerWall partners={mockAbout.partners} />);
    const images = screen.getByTestId("partner-wall").querySelectorAll("img");
    expect(images).toHaveLength(mockAbout.partners.length);
    images.forEach((image) => {
      expect((image.getAttribute("alt") ?? "").length).toBeGreaterThan(1);
    });
  });
});
