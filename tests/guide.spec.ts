import { expect, test, type Page } from "@playwright/test";
import { openHome } from "./helpers";

const guide = (page: Page) => page.getByRole("complementary", { name: "Portfolio guide" });
async function openGuide(page: Page) {
  await page.addInitScript(() => localStorage.setItem("hk-guide-seen", "1"));
  await openHome(page, { reduced: true });
  await guide(page).getByRole("button", { name: /Open Gab/ }).click();
}

test("welcome appears once without stealing focus and can be dismissed", async ({ page }) => {
  await openHome(page, { reduced: true });
  const g = guide(page);
  await expect(g.getByText(/First time here/)).toBeVisible();
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await g.getByLabel("Close Gab").click();
  await page.reload();
  await page.waitForTimeout(1800);
  await expect(g.getByRole("button", { name: /Open Gab/ })).toBeVisible();
});

test("mobile tour is opt-in, navigable and cleans up highlights", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openGuide(page);
  const g = guide(page);
  await g.getByText("Take a quick tour").click();
  await g.getByLabel("Play tour").click();
  await g.getByLabel("Pause tour").click();
  for (const id of ["about", "skills", "render-farm", "suol", "blendflow", "gab", "experience", "contact"]) {
    await expect(page.locator(".guide-highlight")).toHaveId(id);
    await expect(page.locator("#" + id)).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    if (id !== "contact") await g.getByText("Next").click();
  }
  await expect(g.getByRole("link")).toHaveAttribute("download", "Hemanth-K-Resume.pdf");
  await g.getByText("Finish").click();
  await expect(page.locator(".guide-highlight")).toHaveCount(0);
});

test("recruiter chat finds public information and declines unknowns without a model", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "LanguageModel", { value: undefined }));
  await openGuide(page);
  const g = guide(page);
  await g.getByText("I’m a recruiter").click();
  await expect(g.getByText("Resume PDF")).toBeVisible();
  for (const [q, answer] of [
    ["How many systems has he managed?", "200+"],
    ["Does he have experience with virtualization?", "Proxmox"],
    ["What automation tools has he built?", "n8n"],
    ["What is his salary?", "couldn’t find"],
  ]) {
    await g.getByRole("textbox").fill(q);
    await g.getByRole("textbox").press("Enter");
    await expect(g.locator(".guide-reply").last()).toContainText(answer);
  }
  await page.keyboard.press("Escape");
  await expect(g.getByRole("button", { name: /Open Gab/ })).toBeFocused();
});

test("on-device model selects only published facts", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "LanguageModel", { value: {
    availability: async () => "available",
    create: async () => ({ prompt: async (q: string) => q.includes("unknown") ? "<b>made up</b>" : "1", destroy() {} }),
  }}));
  await openGuide(page);
  const g = guide(page);
  await g.getByText("Ask about Hemanth").click();
  await g.getByRole("textbox").fill("Tell me about the fleet");
  await g.getByRole("textbox").press("Enter");
  await expect(g.getByText("Matched by on-device AI")).toBeVisible();
  await expect(g.getByText("Systems managed")).toBeVisible();
  await g.getByRole("textbox").fill("unknown");
  await g.getByRole("textbox").press("Enter");
  await expect(g.locator(".guide-reply").last()).toContainText("couldn’t find");
  await expect(g).not.toContainText("made up");
});

test("short screens keep hero actions clear and project answers open the right archive item", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 660 });
  await page.addInitScript(() => Object.defineProperty(window, "LanguageModel", { value: {
    availability: async () => "downloadable",
    create: () => { document.body.dataset.download = "requested"; },
  }}));
  await openHome(page, { reduced: true });
  const g = guide(page);
  await expect(g.getByText("Take a tour")).toBeVisible();
  const resume = await page.getByTestId("button-download-resume").boundingBox();
  expect((await g.boundingBox())!.y).toBeGreaterThan(resume!.y + resume!.height);
  await g.getByText("Ask Gab").click();
  await g.getByText("Ask about Hemanth").click();
  await g.getByRole("textbox").fill("Tell me about Studio Copy");
  await g.getByRole("textbox").press("Enter");
  await g.getByText("Show on page").click();
  await expect(page.locator("#project-archive article").filter({ hasText: "Studio Copy" })).toBeInViewport();
  await expect(page.locator("body")).not.toHaveAttribute("data-download", "requested");
});

test("Gab responds to hover and restores launcher focus after Escape", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("hk-guide-seen", "1"));
  await openHome(page);
  const g = guide(page);
  const launch = g.getByRole("button", { name: /Open Gab/ });
  await launch.hover();
  await expect.poll(() => launch.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42)).toBeLessThan(-1);
  await launch.click();
  await expect(g.getByRole("region", { name: "Gab" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(launch).toBeFocused();
});

test("Gab keeps the orb and panel still with reduced motion", async ({ page }) => {
  await openGuide(page);
  const g = guide(page);
  await expect(g.locator(".guide-panel")).toHaveCSS("animation-name", "none");
  expect(await g.locator(".gab-orb").evaluate(el => getComputedStyle(el, "::before").animationName)).toBe("none");
});
