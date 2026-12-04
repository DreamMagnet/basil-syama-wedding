import { test, expect } from "@playwright/test";
import { wedding as w } from "../src/config/wedding.js";

const errorsOf = (page) => {
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  return errs;
};

async function openInvite(page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Open Invitation" }).click();
  await expect(page.locator("#opener")).toHaveCount(0, { timeout: 5000 });
}

test("loads with no errors and correct title", async ({ page }) => {
  const errs = errorsOf(page);
  await page.goto("/");
  await expect(page).toHaveTitle(w.site.title);
  await page.waitForLoadState("networkidle");
  expect(errs).toEqual([]);
});

test("envelope opens and unlocks scrolling", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#opener")).toBeVisible();
  await expect(page.locator(".opener__names")).toHaveText(`${w.groom} & ${w.brideName}`);
  await openInvite(page);
  await expect(page.locator("html")).not.toHaveClass(/locked/);
});

test("envelope stays closed after it was opened once in the session", async ({ page }) => {
  await openInvite(page);
  await page.reload();
  await expect(page.locator("#opener")).toHaveCount(0);
});

test("hero card opens and closes by tapping it", async ({ page }) => {
  await openInvite(page);
  const card = page.locator("#card3d");
  const toggle = page.locator("#cardToggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await card.click({ position: { x: 30, y: 160 } });
  await expect(card).toHaveClass(/is-open/);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#cardInside")).toContainText(w.events[0].name);
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Close card" }).click();
  await expect(card).not.toHaveClass(/is-open/);
});

test("View Event Details inside the card jumps to the events", async ({ page }) => {
  await openInvite(page);
  await page.getByRole("button", { name: "Tap to open" }).click();
  await page.waitForTimeout(1500);
  await page.getByRole("link", { name: "View Event Details" }).click();
  await expect(page.locator("#events")).toBeInViewport();
});

test("hero card works with keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard only on desktop");
  await openInvite(page);
  await page.locator("#cardToggle").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#card3d")).toHaveClass(/is-open/);
  await expect(page.getByRole("link", { name: "View Event Details" })).toBeFocused();
});

test("names, date, verse and place are shown", async ({ page }) => {
  await openInvite(page);
  const names = page.locator("h1.names");
  await expect(names).toContainText(w.groom);
  await expect(names).toContainText(w.bride);
  if (w.brideTitle) await expect(names).toContainText(w.brideTitle);
  await expect(page.locator(".hero__date")).toHaveText(w.dateDisplay);
  await expect(page.locator(".hero__place")).toHaveText(w.place);
  await expect(page.locator(".invite .verse")).toContainText(w.verse.ref);
});

test("countdown is running", async ({ page }) => {
  await openInvite(page);
  const sec = page.locator('#countdown [data-u="s"]');
  await expect(sec).not.toHaveText("--");
  const a = await sec.textContent();
  await page.waitForTimeout(1300);
  expect(await sec.textContent()).not.toBe(a);
  const days = Number(await page.locator('#countdown [data-u="d"]').textContent());
  const expected = Math.floor((new Date(w.dateISO) - Date.now()) / 864e5);
  expect(days).toBe(Math.max(0, expected));
});

test("event cards: details, map and calendar links", async ({ page }) => {
  await openInvite(page);
  const cards = page.locator("article.event");
  await expect(cards).toHaveCount(w.events.length);
  for (const [i, ev] of w.events.entries()) {
    const c = cards.nth(i);
    await expect(c).toContainText(ev.name);
    await expect(c).toContainText(ev.time);
    await expect(c).toContainText(ev.venue);
    await expect(c).toContainText(ev.address);
    await expect(c.getByRole("link", { name: "View on Map" })).toHaveAttribute("href", ev.mapUrl);
    const cal = await c.getByRole("link", { name: "Add to Calendar" }).getAttribute("href");
    const u = new URL(cal);
    expect(u.hostname).toBe("calendar.google.com");
    const start = new Date(ev.start).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    expect(u.searchParams.get("dates")).toContain(start);
  }
  await expect(page.getByText("Download both events")).toHaveCount(0);
});

test("WhatsApp share link is valid and carries the invite", async ({ page }) => {
  await openInvite(page);
  const href = await page.locator("#shareWa").getAttribute("href");
  const u = new URL(href);
  expect(u.hostname).toBe("api.whatsapp.com");
  expect(u.pathname).toBe("/send");
  const text = u.searchParams.get("text");
  expect(text).toContain(`${w.groom} & ${w.brideName}`);
  expect(text).toContain(w.dateDisplay);
  for (const ev of w.events) expect(text).toContain(ev.venue);
  expect(text).toMatch(/https:\/\/\S+/);
});

test("all external links open safely in a new tab", async ({ page }) => {
  await page.goto("/");
  const ext = page.locator('a[href^="http"]');
  const n = await ext.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    await expect(ext.nth(i)).toHaveAttribute("target", "_blank");
    await expect(ext.nth(i)).toHaveAttribute("rel", /noopener/);
    await expect(ext.nth(i)).toHaveAttribute("rel", /noreferrer/);
  }
});

test("loads nothing from other websites (no trackers, fonts self-hosted)", async ({ page, baseURL }) => {
  const outside = [];
  page.on("request", (r) => { if (!r.url().startsWith(baseURL) && !r.url().startsWith("data:")) outside.push(r.url()); });
  await openInvite(page);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForLoadState("networkidle");
  expect(outside).toEqual([]);
});

test("hidden from search engines", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \//);
});

test("no sideways scrolling and everything fits", async ({ page }) => {
  await openInvite(page);
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")));
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over).toBeLessThanOrEqual(0);
  // no element sticks out past the right edge
  const offenders = await page.evaluate(() =>
    [...document.querySelectorAll("main *, footer *")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !el.closest(".corner"); })
      .map((el) => el.className || el.tagName).slice(0, 5));
  expect(offenders).toEqual([]);
  // tap targets are at least 44px tall
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main .btn")].filter((b) => b.getBoundingClientRect().height < 44).length);
  expect(small).toBe(0);
});

test("content still shows with JavaScript off", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("#opener")).toBeHidden();
  await expect(page.locator("article.event").first()).toBeVisible();
  await ctx.close();
});

test("reduced motion shows content without animation", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: "Open Invitation" }).click();
  await expect(page.locator("#opener")).toHaveCount(0);
  await expect(page.locator(".invite .verse")).toHaveCSS("opacity", "1");
  await ctx.close();
});
