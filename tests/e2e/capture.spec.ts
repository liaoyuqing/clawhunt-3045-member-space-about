import fs from "node:fs";
import path from "node:path";
import { test } from "@playwright/test";

const WIDTHS = [375, 768, 1024, 1280];
const evidenceDir = path.join(process.cwd(), "docs", "evidence");
const checkDir = path.join(process.cwd(), "docs", "checks");

for (const width of WIDTHS) {
  test(`画面证据 ${width}x900`, async ({ page }) => {
    fs.mkdirSync(evidenceDir, { recursive: true });
    fs.mkdirSync(checkDir, { recursive: true });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/about");
    await page.getByTestId("timeline-track").waitFor();

    const metrics = await page.evaluate(() => {
      const track = document.querySelector('[data-testid="timeline-track"]') as HTMLElement;
      const grid = document.querySelector('[data-testid="values-grid"]') as HTMLElement;
      const trackStyle = window.getComputedStyle(track);
      const gridStyle = window.getComputedStyle(grid);
      return {
        timelineFlow: trackStyle.gridAutoFlow,
        timelineOverflowX: trackStyle.overflowX,
        timelineScrollWidth: track.scrollWidth,
        timelineClientWidth: track.clientWidth,
        valueColumns: gridStyle.gridTemplateColumns.trim().split(/\s+/).length,
        bodyScrollWidth: document.body.scrollWidth,
        viewportWidth: window.innerWidth,
      };
    });

    fs.writeFileSync(
      path.join(checkDir, `layout-${width}.json`),
      JSON.stringify({ width, ...metrics }, null, 2) + "\n",
    );

    await page.screenshot({
      path: path.join(evidenceDir, `capture-${width}.png`),
      fullPage: true,
      animations: "disabled",
    });
  });
}
