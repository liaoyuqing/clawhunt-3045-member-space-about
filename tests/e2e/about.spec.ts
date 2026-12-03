import { expect, test } from "@playwright/test";

const YEARS = ["2017", "2018", "2020", "2022", "2024", "2026"];

test.describe("/about 验收对照", () => {
  test("AC1 时间线 1280 横向可滚动、375 纵向列表", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/about");
    const track = page.getByTestId("timeline-track");
    await expect(track).toBeVisible();

    const wide = await track.evaluate((element) => {
      const style = window.getComputedStyle(element);
      return {
        flow: style.gridAutoFlow,
        overflowX: style.overflowX,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      };
    });
    expect(wide.flow).toBe("column");
    expect(["auto", "scroll"]).toContain(wide.overflowX);
    expect(wide.scrollWidth).toBeGreaterThan(wide.clientWidth + 16);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    const narrow = await track.evaluate((element) => {
      const style = window.getComputedStyle(element);
      return {
        flow: style.gridAutoFlow,
        overflowX: style.overflowX,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      };
    });
    expect(narrow.flow).toBe("row");
    expect(narrow.overflowX).toBe("visible");
    expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth + 1);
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