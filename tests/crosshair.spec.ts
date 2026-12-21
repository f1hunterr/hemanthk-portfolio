import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test("crosshair paints, locks on links, and releases the native cursor", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("hk-guide-seen", "1"));
  await openHome(page);
  const canvas = page.locator("canvas.portfolio-crosshair");
  await expect(canvas).toHaveCSS("pointer-events", "none");
  const alpha = (x: number, y: number) => canvas.evaluate((el: HTMLCanvasElement, point) => {
    const dpr = el.width / innerWidth;
    return el.getContext("2d")!.getImageData(point.x * dpr, point.y * dpr, 1, 1).data[3];
  }, { x, y });
  await page.mouse.move(400, 300);
  await expect.poll(() => alpha(400, 300)).toBeGreaterThan(100);
  await expect.poll(() => alpha(400, 210)).toBeGreaterThan(50);
  const button = page.getByRole("button", { name: /Open Gab/ });
  await button.hover();
  await expect.poll(async () => {
    const box = (await button.boundingBox())!;
    return alpha(Math.round(box.x), Math.round(box.y - 6));
  }).toBeGreaterThan(30);
  await button.click();
  await page.getByText("I’m a recruiter").click();
  const input = page.getByRole("textbox", { name: "Ask Gab" });
  await input.hover();
  await expect(input).toHaveCSS("cursor", "text");
  await expect(page.locator("html")).not.toHaveClass(/crosshair-cursor-hidden/);
  await page.mouse.move(400, 300);
  await expect(page.locator("html")).toHaveClass(/crosshair-cursor-hidden/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/crosshair-cursor-hidden/);
});

test("touch navigation uses no crosshair", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await openHome(page);
  await expect(page.locator("#home")).toBeVisible();
  await expect(page.locator(".portfolio-crosshair")).toHaveCount(0);
  await page.close();
});
