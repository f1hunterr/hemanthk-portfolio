import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test("pointer depth settles on exit and the button releases", async ({ page }) => {
  await openHome(page);
  const outer = page.locator(".orbit-depth").last();
  const button = page.getByTestId("button-view-projects");
  const distance = () => outer.evaluate(el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41));
  await page.mouse.move(110, 175);
  await expect.poll(distance).toBeGreaterThan(8);
  await button.hover({ position: { x: 20, y: 20 } });
  await expect.poll(() => button.evaluate(el => el.style.getPropertyValue("--pull-x"))).toMatch(/^-/);
  await page.mouse.move(400, 10);
  await expect.poll(distance).toBeLessThan(0.2);
  await expect.poll(() => button.evaluate(el => el.style.getPropertyValue("--pull-x"))).toBe("");
});

test("opening a study keeps the document and moves focus, Back restores the homepage", async ({ page }) => {
  await openHome(page);
  test.skip(!await page.evaluate(() => "startViewTransition" in document), "Browser uses regular links");
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  const title = await page.title();
  await page.evaluate(() => document.documentElement.dataset.testVisit = "first");
  const link = page.getByRole("link", { name: /Read case study for Unreal/ });
  // Playwright may scroll again while the reveal settles. Capture the actual click position.
  await link.evaluate(el => el.addEventListener("click", () => {
    document.documentElement.dataset.clickY = String(window.scrollY);
  }, { once: true }));
  await link.click();
  await expect(page.locator(".study-intro h1")).toBeFocused();
  await expect(page.locator("html")).toHaveAttribute("data-test-visit", "first");
  await expect(page).toHaveURL(/project=render-farm/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveTitle(title);
  await expect(link).toBeInViewport();
  const start = await page.evaluate(() => Number(document.documentElement.dataset.clickY));
  expect(await page.evaluate(() => scrollY)).toBe(start);
  expect(errors).toEqual([]);
});

test("reduced motion leaves the orbit and button still", async ({ page }) => {
  await openHome(page, { reduced: true });
  const button = page.getByTestId("button-view-projects");
  await button.hover({ position: { x: 20, y: 20 } });
  await expect(button).toHaveCSS("translate", "none");
  await expect(page.locator(".orbit-depth").last()).toHaveCSS("transform", "none");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});
