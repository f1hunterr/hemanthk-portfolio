import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.addInitScript(() => localStorage.setItem("hk-guide-seen", "1"));
});

test("letters turn progressively, read upward and return to the same positions", async ({ page }) => {
  await openHome(page);
  const about = page.getByRole("navigation", { name: "Section index" }).getByRole("button", { name: "About" });
  const sample = async (offset: number) => {
    await page.evaluate(y => {
      const el = document.getElementById("about")!;
      window.scrollTo(0, el.getBoundingClientRect().top + scrollY - y);
    }, offset);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    return about.locator("i").evaluateAll(els => els.map(el => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      return { angle: Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI), y: el.getBoundingClientRect().top };
    }));
  };
  await expect(about).toHaveAttribute("data-phase", "queued");
  const turn = await sample(528);
  expect(new Set(turn.map(ch => ch.angle)).size).toBeGreaterThan(1);
  const transit = await sample(356);
  expect(transit.map(ch => ch.angle)).toEqual([-90, -90, -90, -90, -90]);
  expect(transit[0].y).toBeGreaterThan(transit[4].y);
  const top = await sample(60);
  expect(top.every(ch => ch.angle === 0)).toBe(true);
  await expect(about).toHaveAttribute("aria-current", "location");
  expect(await sample(356)).toEqual(transit);
});

test("tick track moves with the page and preview matches click, drag and keys", async ({ page }) => {
  await openHome(page);
  const area = page.getByRole("slider", { name: "Page position" });
  const box = (await area.boundingBox())!;
  const track = page.locator(".ruler-track");
  const origin = (await track.boundingBox())!.y;
  await page.evaluate(() => window.scrollTo(0, 430));
  await expect.poll(async () => Math.round((await track.boundingBox())!.y - origin)).toBe(-430);
  const x = box.x + 35;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await expect(page.locator(".ruler-preview")).toHaveText("050%");
  await expect.poll(async () => (await track.boundingBox())!.height).toBeCloseTo(box.height, 0);
  await page.mouse.click(x, y);
  await expect(area).toHaveAttribute("aria-valuenow", "50");
  await expect.poll(() => page.evaluate(() => Math.abs(scrollY - (document.documentElement.scrollHeight - innerHeight) / 2))).toBeLessThan(1);
  await page.mouse.down();
  await page.mouse.move(x, box.y + box.height * .75, { steps: 5 });
  await page.mouse.up();
  await expect(area).toHaveAttribute("aria-valuenow", "75");
  await page.mouse.move(700, 600);
  await expect(page.locator(".ruler-preview")).toBeHidden();
  await area.press("Home");
  await expect(area).toHaveAttribute("aria-valuenow", "0");
  await area.press("End");
  await expect(area).toHaveAttribute("aria-valuenow", "100");
});

test("reduced motion keeps ticks still and text horizontal", async ({ page }) => {
  await openHome(page, { reduced: true });
  const track = page.locator(".ruler-track");
  const start = await track.boundingBox();
  await page.evaluate(() => scrollTo(0, 500));
  await expect(page.getByRole("slider")).not.toHaveAttribute("aria-valuenow", "0");
  expect(await track.boundingBox()).toEqual(start);
  expect(await page.locator(".section-index i").evaluateAll(els => els.every(el =>
    new DOMMatrix(getComputedStyle(el).transform).b === 0))).toBe(true);
  expect(await page.locator(".scroll-ruler-marker").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("the name flies into Home, reverses and restores on smaller screens", async ({ page }) => {
  await openHome(page);
  const title = page.locator(".hero-wordmark");
  const home = page.locator(".section-index-item").first();
  await expect(home).toHaveAttribute("data-title", "hero");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => scrollTo(0, 105));
  await expect(home).toHaveAttribute("data-title", "moving");
  await expect(title).toHaveCSS("opacity", "0");
  const scales = () => home.locator("i").evaluateAll(els =>
    els.map(el => new DOMMatrix(getComputedStyle(el).transform).a));
  const mid = await scales();
  const centers = await home.locator("i").evaluateAll(letters => letters.map(el => {
    const box = el.getBoundingClientRect();
    return box.x + box.width / 2;
  }));
  expect(centers).toHaveLength(9);
  expect(centers.every((x, i) => x > 0 && (!i || x > centers[i - 1]))).toBe(true);
  expect(mid.at(-1)!).toBeLessThan(mid[0]);
  await page.evaluate(() => scrollTo(0, 450));
  await expect(home).toHaveAttribute("data-title", "docked");
  await expect(home).toHaveText("Hemanth K");
  expect(new Set(await scales()).size).toBe(1);
  await page.evaluate(() => scrollTo(0, 105));
  await expect(home).toHaveAttribute("data-title", "moving");
  expect(await scales()).toEqual(mid);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(title).toHaveCSS("opacity", "1");
  await expect(home).toBeHidden();
});
