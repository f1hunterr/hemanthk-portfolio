import { test, expect } from "@playwright/test";
import { HOME, openHome } from "./helpers";

// Downloadable PDF resume for HR. Each test names the break it catches.
const PDF = "Hemanth-K-Resume.pdf";

test.describe("resume pdf", () => {
  // Break: the PDF missing, or the host serving it as something else
  test("is served as a real PDF", async ({ request }) => {
    const res = await request.get(`${HOME}${PDF}`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
    expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });

  // Break: a committed PDF that grew past the two pages HR expects
  test("is at most two A4 pages", async ({ request }) => {
    const pdf = (await (await request.get(`${HOME}${PDF}`)).body()).toString("latin1");
    const pages = pdf.match(/\/Type\s*\/Page(?!s)/g) ?? [];
    expect(pages.length).toBeGreaterThan(0);
    expect(pages.length).toBeLessThanOrEqual(2);
    // A4 is 595.28 x 841.89pt; Chromium writes it as 594.96 x 841.92
    expect(pdf).toMatch(/\/MediaBox\s*\[\s*0 0 59[45]\.\d+ 841\.\d+\s*\]/);
  });

  // Break: HR clicking "Download resume" and landing on a web page instead of a file
  test("downloads from the hero and the navbar", async ({ page }) => {
    await openHome(page);
    for (const id of ["button-download-resume", "button-download-resume-nav"]) {
      const link = page.getByTestId(id);
      expect(await link.evaluate((a: HTMLAnchorElement) => a.href)).toMatch(new RegExp(`/hemanthk-portfolio/${PDF}$`));
      await expect(link).toHaveAttribute("download", PDF);
    }
  });

  // Break: the footer still pointing at the old web page
  test("is the footer's resume link", async ({ page }) => {
    await openHome(page);
    const link = page.locator("footer").getByRole("link", { name: /Resume/ });
    expect(await link.evaluate((a: HTMLAnchorElement) => a.href)).toMatch(new RegExp(`${PDF}$`));
  });

  // Break: a headline number HR can misread ("~0 manual ticketing" read as "handles no tickets")
  test("headlines the projects count, not a zero", async ({ page }) => {
    await page.goto(`${HOME}resume.html`);
    const stats = page.locator(".stats");
    await expect(stats).toContainText("10+");
    await expect(stats).toContainText(/Projects delivered/i);
    await expect(stats).not.toContainText(/Manual ticketing/i);
  });

  // Break: someone opening the web version with no way to get the file
  test("is offered from the web version of the resume", async ({ page }) => {
    await page.goto(`${HOME}resume.html`);
    const link = page.getByRole("link", { name: /Download PDF/ });
    await expect(link).toHaveAttribute("href", PDF);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Hemanth K/);
  });

  // Break: a printed resume with no quick way to reach the portfolio
  test("has a QR code to the portfolio beside the key numbers, on screen and in print", async ({ page }) => {
    await page.goto(`${HOME}resume.html`);
    for (const media of ["screen", "print"] as const) {
      await page.emulateMedia({ media });
      const qr = page.locator(".stats a.qr");
      await expect(qr).toBeVisible();
      await expect(qr).toHaveAttribute("href", "https://f1hunterr.github.io/hemanthk-portfolio/");
      await expect(qr.locator("svg path")).toHaveCount(1);
    }
  });

  // Break: the current job shown with no start date (every other job has dates; HR reads it as a gap)
  test("gives the HOBB years their start date and both titles, on the resume and the site", async ({ page }) => {
    await page.goto(`${HOME}resume.html`);
    const job = page.locator(".job").first();
    await expect(job.locator(".when")).toHaveText("Oct 2024 – Present");
    // Two titles at HOBB: desktop support on an Aapteknous contract, then Manager on HOBB's payroll
    await expect(job).toContainText("Desktop Support via Aapteknous (contract), Oct 2024 – Apr 2026 · Manager since Apr 2026");
    await openHome(page, { reduced: true });
    const exp = page.locator("#experience");
    await expect(exp).toContainText("Oct 2024 – Present");
    await expect(exp).toContainText("Desktop Support via Aapteknous (contract), Oct 2024 – Apr 2026 · Manager since Apr 2026");
  });
});
