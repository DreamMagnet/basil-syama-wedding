// Security checks against the server, which sends the same headers Cloudflare will.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const once = (info) => test.skip(!["desktop-chrome", "desktop-safari", "ios-iphone-15", "android-pixel-7"].includes(info.project.name), "run on a subset");

test.describe("security", () => {
  test.beforeEach(({}, info) => once(info));

  test("security headers are sent", async ({ request }) => {
    for (const path of ["/", "/favicon.svg"]) {
      const h = (await request.get(path)).headers();
      expect(h["content-security-policy"]).toContain("default-src 'self'");
      expect(h["content-security-policy"]).toContain("script-src 'self'");
      expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
      expect(h["content-security-policy"]).toContain("object-src 'none'");
      expect(h["strict-transport-security"]).toMatch(/max-age=\d{7,}/);
      expect(h["x-content-type-options"]).toBe("nosniff");
      expect(h["x-frame-options"]).toBe("DENY");
      expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(h["permissions-policy"]).toContain("camera=()");
      expect(h["x-robots-tag"]).toContain("noindex");
    }
  });

  test("no Content-Security-Policy violations while using the whole site", async ({ page }) => {
    const problems = [];
    page.on("console", (m) => /Content Security Policy|Refused to/i.test(m.text()) && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    await page.addInitScript(() => {
      window.__csp = [];
      document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Open Invitation" }).click();
    await page.locator("#card3d").click({ position: { x: 30, y: 160 } });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);
    problems.push(...(await page.evaluate(() => window.__csp)));
    expect(problems).toEqual([]);
  });

  test("site cannot be framed by another site (clickjacking)", async ({ page }) => {
    const h = (await page.goto("/")).headers();
    expect(h["x-frame-options"]).toBe("DENY");
  });

  test("path traversal and unknown pages are refused", async ({ request }) => {
    expect((await request.get("/../package.json")).status()).not.toBe(200);
    expect((await request.get("/src/config/wedding.js")).status()).toBe(404);
    expect((await request.get("/.env")).status()).toBe(404);
  });

  test("no forms, inputs or cookies that could leak guest data", async ({ page, context }) => {
    await page.goto("/");
    await expect(page.locator("form, input, textarea")).toHaveCount(0);
    expect(await context.cookies()).toEqual([]);
  });
});

test.describe("accessibility", () => {
  test.beforeEach(({}, info) => once(info));

  test("no serious accessibility problems (WCAG 2.1 AA)", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open Invitation" }).click();
    await expect(page.locator("#opener")).toHaveCount(0);
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")));
    await page.waitForTimeout(1000);
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = res.violations.filter((v) => ["serious", "critical"].includes(v.impact))
      .map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
    expect(serious).toEqual([]);
  });
});
