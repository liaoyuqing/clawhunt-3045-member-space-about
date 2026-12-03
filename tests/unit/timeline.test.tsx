import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Timeline } from "@/components/timeline";
import { mockAbout } from "@/lib/mock-api";

const nodes = mockAbout.timeline;

describe("Timeline 键盘可达性", () => {
  it("每个节点都有 tabIndex=0 且 aria-label 包含年份与标题", () => {
    render(<Timeline nodes={nodes} />);
    for (const node of nodes) {
      const element = screen.getByTestId(`timeline-node-${node.year}`);
      expect(element.getAttribute("tabindex")).toBe("0");
      const label = element.getAttribute("aria-label") ?? "";
      expect(label).toContain(node.year);
      expect(label).toContain(node.title);
    }
  });

  it("按 Tab 依次把焦点交给每个节点", async () => {
    const user = userEvent.setup();
    render(<Timeline nodes={nodes} />);
    const elements = nodes.map((node) => screen.getByTestId(`timeline-node-${node.year}`));

    for (let index = 0; index < elements.length; index += 1) {
      await user.tab();
      expect(document.activeElement).toBe(elements[index]);
      expect(document.activeElement?.getAttribute("aria-label")).toContain(nodes[index].year);
      expect(document.activeElement?.getAttribute("aria-label")).toContain(nodes[index].title);
    }
  });

  it("左右方向键在节点之间移动焦点并循环", async () => {
    const user = userEvent.setup();
    render(<Timeline nodes={nodes} />);
    const first = screen.getByTestId(`timeline-node-${nodes[0].year}`);
    const second = screen.getByTestId(`timeline-node-${nodes[1].year}`);
    const last = screen.getByTestId(`timeline-node-${nodes[nodes.length - 1].year}`);

    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(second);

    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(first);

    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(last);
  });
});
