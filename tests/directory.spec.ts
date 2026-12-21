import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test("index follows scroll in both directions without overlaps", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.addInitScript(() => localStorage.setItem("hk-guide-seen", "1"));
  await openHome(page);
  const rail = page.getByRole("navigation", { name: "Section index" });
  const about = rail.getByRole("button", { name: "About" });
  const sample = async (y: number) => {
    await page.evaluate(top => window.scrollTo(0, top), y);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const rects = await rail.locator("button").evaluateAll(els => els.map(e => e.getBoundingClientRect().toJSON()));
    expect(rects).toHaveLength(6);
    for (let i = 1; i < rects.length; i++) expect(rects[i].top).toBeGreaterThanOrEqual(rects[i - 1].bottom - 1);
    return rects[1].top;
  };
  const initial = await sample(0);
  const middle = await sample(480);
  const end = await sample(1050);
  expect(initial).toBeGreaterThan(middle);
  expect(middle).toBeGreaterThan(end);
  expect(await sample(480)).toBe(middle);
  await about.click();
  await expect(rail.locator("[aria-current]")).toHaveText("About");
});

test("directory reveals archived work and keeps the rail still under reduced motion", async ({ page }) => {
  await openHome(page, { reduced: true });
  const index = page.locator(".section-index-item").last();
  const initial = await index.boundingBox();
  const directory = page.getByRole("navigation", { name: "Project directory" });
  await expect(directory.locator(".project-mark")).toHaveCount(18);
  await directory.getByRole("button", { name: "Jump to Studio Copy" }).click();
  await expect(page.locator("#archive-copy")).toBeFocused();
  await expect(page.locator("#archive-copy")).toBeInViewport();
  expect((await index.boundingBox())!.y).toBe(initial!.y);
  await expect(page.locator(".ambient-dust")).toBeHidden();
  await expect(page.locator(".project-card")).toHaveCount(18);
  await expect(page.locator(".project-plate img")).toHaveCount(3);
});

test("phone directory scrolls independently and reaches the game", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await openHome(page, { reduced: true });
  await expect(page.locator(".section-index")).toBeHidden();
  await page.getByRole("button", { name: "More projects" }).click();
  expect(await page.locator(".directory-list").evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Jump to Network Defense Game" }).click();
  await expect(page.locator("#archive-game")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
