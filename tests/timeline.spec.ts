import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test("career dates stick and the beam follows scrolling in either direction", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await openHome(page);
  const timeline = page.locator('[data-slot="timeline"]');
  await expect(timeline.locator("ol > li")).toHaveCount(5);
  const label = timeline.locator("li > div").first();
  const beam = timeline.locator(".origin-top");
  const fill = () => beam.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m22);
  const scroll = (y: number) => timeline.evaluate((el, y) =>
    window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - y), y);
  await scroll(30);
  await expect(label).toHaveCSS("position", "sticky");
  await expect.poll(async () => (await label.boundingBox())!.y).toBeCloseTo(136, 0);
  await expect.poll(fill).toBeGreaterThan(.35);
  await scroll(-400);
  await expect.poll(fill).toBeGreaterThan(.8);
  await scroll(600);
  await expect.poll(fill).toBeLessThan(.1);
});

test("reduced motion shows the whole timeline without a moving glow on phones", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openHome(page, { reduced: true });
  const timeline = page.locator('[data-slot="timeline"]');
  await expect(timeline.locator(".origin-top")).toHaveCSS("transform", "none");
  await expect(timeline.locator(":scope > [aria-hidden] > div").last()).toBeHidden();
  expect(await timeline.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});
