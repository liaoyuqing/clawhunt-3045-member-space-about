import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { ValuesGrid } from "@/components/values-grid";
import { mockAbout } from "@/lib/mock-api";

describe("价值观卡片栅格", () => {
  it("渲染 6 张卡片，序号与标题齐全", () => {
    render(<ValuesGrid values={mockAbout.values} />);
    const grid = screen.getByTestId("values-grid");
    expect(grid.querySelectorAll("li")).toHaveLength(6);
    expect(screen.getByText("会员价值优先")).toBeInTheDocument();
    expect(screen.getByText("服务可度量")).toBeInTheDocument();
  });

  it("样式表声明了 xs 一列、sm 两列、lg 三列的断点", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/about/about.css"), "utf8");
    expect(css).toContain("grid-template-columns: repeat(1, minmax(0, 1fr))");
    expect(css).toMatch(/@media \(min-width: 768px\) \{[\s\S]*?repeat\(2, minmax\(0, 1fr\)\)/);
    expect(css).toMatch(/@media \(min-width: 1024px\) \{[\s\S]*?repeat\(3, minmax\(0, 1fr\)\)/);
  });
});
