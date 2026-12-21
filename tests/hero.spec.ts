import { test, expect } from "@playwright/test";
import { HOME, openHome } from "./helpers";

test("introduces the engineering role and operating scale", async ({ page }) => {
  await openHome(page);
  await expect(page.locator("#home")).toContainText("IT Infrastructure & Automation Engineer");
  await expect(page.locator("#home .hero-lede")).toContainText("200+ systems");
});

test.describe("hero entrance", () => {
  // Break: the entrance playing unseen behind the boot screen on a first visit
  test("stays hidden until the boot screen lifts, then fades in", async ({ page }) => {
    await page.goto(HOME); // no skipBoot: a real first visit
    const copy = page.locator("#home h1").locator("xpath=ancestor::div[contains(@class,'text-center')][1]");
    const opacity = () => copy.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    await expect(page.locator("#boot")).toBeVisible();
    await copy.waitFor({ state: "attached" });
    expect(await page.evaluate(() => (window as Window & { __hkBootDone?: boolean }).__hkBootDone === true)).toBe(false);
    expect(await opacity()).toBe(0);
    await expect.poll(opacity, { timeout: 8000 }).toBeGreaterThan(0.95);
    expect(await page.evaluate(() => (window as Window & { __hkBootDone?: boolean }).__hkBootDone)).toBe(true);
  });
});

test.describe("hero stats", () => {
  // Break: stats peeking above the fold stay at "0+" until the visitor scrolls
  test("count up when only their top edge is on screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHome(page);
    const first = page.locator("[data-stat-value]").first();
    const top = await first.evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeLessThan(900); // peeking, not fully in view
    await expect.poll(() => first.textContent(), { timeout: 5000 }).not.toMatch(/^0\D*$/);
  });
});

test("photos travel upright, pause offscreen and settle with reduced motion", async ({ page }) => {
  await openHome(page);
  const field = page.locator(".hero-orbit");
  const slot = field.locator(".orbit-slot").last();
  await expect(field).toHaveAttribute("data-paused", "false");
  const transform = () => slot.evaluate(el => el.style.transform);
  await expect.poll(transform).toContain("translate3d");
  const initial = await transform();
  await expect.poll(transform).not.toBe(initial);
  expect(await slot.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).b)).toBe(0);
  await page.evaluate(() => window.scrollTo(0, innerHeight * 2));
  await expect(field).toHaveAttribute("data-paused", "true");
  await page.evaluate(() => scrollTo(0, 0));
  await expect(field).toHaveAttribute("data-paused", "false");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const still = await transform();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await transform()).toBe(still);
  await expect(page.locator(".name-mask > span")).toHaveCSS("transform", "none");
});
