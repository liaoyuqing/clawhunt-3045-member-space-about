import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

const YEARS = ["2017", "2018", "2020", "2022", "2024", "2026"];

async function measureTrack(track: Locator) {
  return track.evaluate((element: HTMLElement) => {
    const style = window.getComputedStyle(element);
    const boxes = Array.from(element.querySelectorAll("[data-testid^='timeline-node-']")).map((node) => {
      const rect = (node as HTMLElement).getBoundingClientRect();
      return { top: rect.top, left: rect.left };
    });
    const spread = (values: number[]) => (values.length ? Math.max(...values) - Math.min(...values) : 0);
    const ascending = (values: number[]) => values.every((value, index) => index === 0 || value >= values[index - 1] - 0.5);
    return {
      count: boxes.length,
      sameTop: spread(boxes.map((box) => box.top)) < 2,
      sameLeft: spread(boxes.map((box) => box.left)) < 2,
      leftAscending: ascending(boxes.map((box) => box.left)),
      topAscending: ascending(boxes.map((box) => box.top)),
      flow: style.gridAutoFlow,
      overflowX: style.overflowX,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    };
  });
}

test.describe("/about 验收对照", () => {
  test("AC1 时间线 1280 横向同排可滚动、375 纵向堆叠", async ({ page }) => {
    // 几何口径：直接量节点实际排布，不依赖对 CSS 属性名的解读。
    // 宽屏 column = 横向同排（验收标准「1280 横向」）；窄屏 row = 纵向堆叠（「375 纵向」）。
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/about");
    const track = page.getByTestId("timeline-track");
    await expect(track).toBeVisible();

    const wide = await measureTrack(track);
    expect(wide.count).toBe(YEARS.length);
    expect(wide.sameTop).toBe(true);          // 各节点 top 差值 < 2px：同一排
    expect(wide.leftAscending).toBe(true);    // left 递增：自左向右展开
    expect(wide.scrollWidth).toBeGreaterThan(wide.clientWidth + 16);
    expect(wide.flow).toBe("column");         // 补充：lg 媒体查询给的是 column，与同排一致
    expect(["auto", "scroll"]).toContain(wide.overflowX);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    const narrow = await measureTrack(track);
    expect(narrow.count).toBe(YEARS.length);
    expect(narrow.sameLeft).toBe(true);       // 各节点 left 差值 < 2px：同一列
    expect(narrow.topAscending).toBe(true);   // top 逐条递增：自上而下堆叠
    expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth + 1);
    expect(narrow.flow).toBe("row");          // 补充：基础规则给的是 row，与纵向堆叠一致
    expect(narrow.overflowX).toBe("visible");
    expect(narrow.sameTop).toBe(false);       // 反向对照：窄屏不是同排
  });
  test("AC2 Tab 键依次聚焦每个时间线节点并读出年份与标题", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/about");
    const nodes = page.locator('[data-testid^="timeline-node-"]');
    await expect(nodes).toHaveCount(YEARS.length);

    const focused: string[] = [];
    const labels: string[] = [];
    for (let step = 0; step < 40 && focused.length < YEARS.length; step += 1) {
      await page.keyboard.press("Tab");
      const snapshot = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null;
        return {
          testId: element?.getAttribute("data-testid") ?? "",
          label: element?.getAttribute("aria-label") ?? "",
        };
      });
      if (snapshot.testId.startsWith("timeline-node-")) {
        focused.push(snapshot.testId.replace("timeline-node-", ""));
        labels.push(snapshot.label);
      }
    }

    expect(focused).toEqual(YEARS);
    labels.forEach((label, index) => {
      expect(label).toContain(YEARS[index]);
      expect(label.length).toBeGreaterThan(6);
    });

    const visible = await page.getByTestId("timeline-node-2026").evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const track = document.querySelector('[data-testid="timeline-track"]')!.getBoundingClientRect();
      return rect.left >= track.left - 2 && rect.right <= track.right + 2;
    });
    expect(visible).toBe(true);
  });

  test("AC3 富文本注入的 script 不进入渲染后的 DOM", async ({ page }) => {
    await page.goto("/about");
    const story = page.getByTestId("brand-story");
    await expect(story).toBeVisible();
    await expect(story.locator("script")).toHaveCount(0);
    await expect(story.locator("img")).toHaveCount(0);

    const html = await story.evaluate((element) => element.innerHTML);
    expect(html).not.toContain("__brandStoryInjected");
    expect(html.toLowerCase()).not.toContain("onerror");
    expect(html).not.toContain("javascript:");

    const scriptInStory = await page.evaluate(
      () => document.querySelectorAll('[data-testid="brand-story"] script').length,
    );
    expect(scriptInStory).toBe(0);
    await expect(story).toContainText("合序空间");
  });

  test("SC1 价值观卡片三档列数 3/2/1", async ({ page }) => {
    const columns = async (width: number) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/about");
      return page.getByTestId("values-grid").evaluate((element) => {
        const template = window.getComputedStyle(element).gridTemplateColumns;
        return template.trim().split(/\s+/).length;
      });
    };
    expect(await columns(1280)).toBe(3);
    expect(await columns(768)).toBe(2);
    expect(await columns(375)).toBe(1);
  });

  test("SC2 伙伴 logo 默认灰度、悬停恢复彩色，无链接不可点击", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/about");
    const linkedLogo = page.getByTestId("partner-link-yunhe").locator("img");
    const before = await linkedLogo.evaluate((element) => window.getComputedStyle(element).filter);
    expect(before).toContain("grayscale(1)");
    await page.getByTestId("partner-link-yunhe").hover();
    await expect
      .poll(async () => linkedLogo.evaluate((element) => window.getComputedStyle(element).filter))
      .not.toContain("grayscale(1)");

    const plain = page.getByTestId("partner-plain-muxi");
    const tag = await plain.evaluate((element) => element.tagName);
    expect(tag).toBe("SPAN");
    expect(await plain.evaluate((element) => window.getComputedStyle(element).cursor)).toBe("default");
    const urlBefore = page.url();
    await plain.click();
    expect(page.url()).toBe(urlBefore);
  });

  test("SC3 底部预约按钮可展开表单并提交出确认文案", async ({ page }) => {
    await page.goto("/about");
    await page.getByTestId("visit-open").click();
    await expect(page.getByTestId("visit-form")).toBeVisible();
    await expect(page.getByTestId("visit-submit")).toHaveClass(/t-is-disabled/);
    await page.getByTestId("visit-name").locator("input").fill("林一");
    await page.getByTestId("visit-company").locator("input").fill("示例科技");
    await page.getByTestId("visit-date").locator("input").fill("12 月 18 日下午");
    await expect(page.getByTestId("visit-submit")).not.toHaveClass(/t-is-disabled/);
    await page.getByTestId("visit-submit").click();
    await expect(page.getByTestId("visit-done")).toBeVisible();
  });
});
