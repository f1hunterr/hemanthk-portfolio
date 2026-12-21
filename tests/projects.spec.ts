import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test("the archive expands and collapses without losing the four case studies", async ({ page }) => {
  await openHome(page, { reduced: true });
  const cards = page.locator("#projects article");
  await expect(cards).toHaveCount(4);
  await page.getByRole("button", { name: "View all 18 projects" }).click();
  await expect(cards).toHaveCount(18);
  await expect(page.getByRole("button", { name: "Play game" })).toBeVisible();
  await page.getByRole("button", { name: "Show selected projects" }).click();
  await expect(cards).toHaveCount(4);
});

test("case studies open directly on mobile and return to Projects", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openHome(page, { reduced: true });
  const links = page.getByRole("link", { name: /^Read case study/ });
  await expect(links).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    const name = await page.locator("#projects article h3").nth(i).innerText();
    await links.nth(i).click();
    await page.reload();
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator("ol li")).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    if (i === 0) await expect.poll(() => page.locator("figure img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole("link", { name: "All projects" }).click();
    await expect.poll(() => page.locator("#projects").evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(48);
  }
});
