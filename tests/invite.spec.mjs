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

test("menu button opens the section links on phones", async ({ page, isMobile }) => {
  await openInvite(page);
  const toggle = page.locator("#navToggle");
  if (!(await toggle.isVisible())) {
    await expect(page.locator("#navLinks")).toBeVisible();
    return;
  }
  await expect(page.locator("#navLinks")).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.locator("#navLinks").getByRole("link", { name: "Events" }).click();
  await expect(page.locator("#navLinks")).toBeHidden();
  await expect(page.locator("#events")).toBeInViewport();
});

test("gallery photos open in a viewer and can be stepped through", async ({ page, isMobile }) => {
  await openInvite(page);
  const items = page.locator("[data-full]");
  test.skip((await items.count()) < 2, "no gallery photos");
  await items.first().scrollIntoViewIfNeeded();
  await items.first().click();
  const lb = page.locator("#lightbox");
  await expect(lb).toBeVisible();
  await expect(lb.locator(".lb__count")).toHaveText(`1 / ${await items.count()}`);
  const first = await lb.locator(".lb__img").getAttribute("src");
  await page.keyboard.press("ArrowRight");
  expect(await lb.locator(".lb__img").getAttribute("src")).not.toBe(first);
  await expect(lb.locator(".lb__count")).toHaveText(`2 / ${await items.count()}`);
  if (w.hashtag) await expect(lb.locator(".lb__tag")).toHaveText(w.hashtag);
  if (!isMobile) { // keyboard focus stays inside the viewer
    for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("#lightbox"))).toBe(true);
  }
  await page.getByRole("button", { name: "Close photo" }).click();
  await expect(lb).toBeHidden();
});

test("love a photo: heart stays after reload", async ({ page }) => {
  await openInvite(page);
  const items = page.locator("[data-full]");
  test.skip((await items.count()) < 1, "no gallery photos");
  await items.nth(1).scrollIntoViewIfNeeded();
  await items.nth(1).click();
  const like = page.locator('#lightbox [data-act="like"]');
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await like.click();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Close photo" }).click();
  await expect(items.nth(1)).toHaveClass(/is-liked/);
  await page.reload();
  await expect(page.locator("[data-full]").nth(1)).toHaveClass(/is-liked/);
});

test("photo viewer: save and story buttons make the right images", async ({ page, isMobile }) => {
  test.skip(isMobile, "share sheet on phones; downloads checked on desktop");
  await openInvite(page);
  const items = page.locator("[data-full]");
  test.skip((await items.count()) < 1, "no gallery photos");
  await items.first().scrollIntoViewIfNeeded();
  await items.first().click();
  await page.evaluate(() => { navigator.canShare = () => false; });
  for (const [act, name] of [["save", /-01\.jpg$/], ["insta", /-story\.jpg$/], ["wa", /-story\.jpg$/]]) {
    const dl = page.waitForEvent("download");
    await page.locator(`#lightbox [data-act="${act}"]`).click();
    const d = await dl;
    expect(d.suggestedFilename()).toMatch(name);
    if (act === "insta") {
      const size = await page.evaluate(async (u) => {
        const r = await fetch(u); const b = await createImageBitmap(await r.blob()); return [b.width, b.height];
      }, d.url()).catch(() => null);
      if (size) expect(size).toEqual([1080, 1920]);
    }
  }
  await expect(page.locator("#toast")).toContainText("WhatsApp");
});

test("Save the Date card shows the days left and can be saved", async ({ page, isMobile }) => {
  await openInvite(page);
  const std = page.locator("#saveDate");
  await std.scrollIntoViewIfNeeded();
  const days = Math.floor((new Date(w.dateISO) - Date.now()) / 864e5);
  if (days > 1) await expect(std.locator(".std__n")).toHaveText(String(days));
  test.skip(isMobile, "download checked on desktop");
  const dl = page.waitForEvent("download");
  await std.getByRole("button", { name: "Save Card" }).click();
  expect((await dl).suggestedFilename()).toMatch(/save-the-date\.jpg$/);
});

test("names, date, verse and place are shown", async ({ page }) => {
  await openInvite(page);
  const names = page.locator("h1.names");
  await expect(names).toContainText(w.groom);
  await expect(names).toContainText(w.bride);
  if (w.brideTitle) await expect(names).toContainText(w.brideTitle);
  await expect(page.locator(".hero__date")).toHaveText(w.dateDisplay);
  if (w.place) await expect(page.locator(".hero__place")).toHaveText(w.place);
  else await expect(page.locator(".hero__place")).toHaveCount(0);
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
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !el.closest(".corner, .hero__photo"); })
      .map((el) => el.className || el.tagName).slice(0, 5));
  expect(offenders).toEqual([]);
  // tap targets are at least 44px tall
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main .btn")].filter((b) => { const h = b.getBoundingClientRect().height; return h > 0 && h < 44; }).length);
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

/* ── New in this version: directions, timeline, language switch, wedding-day mode, music ── */
import { ml } from "../src/config/malayalam.js";

test("each event has one-tap directions from the guest's location", async ({ page }) => {
  await openInvite(page);
  const cards = page.locator("article.event");
  for (const [i, ev] of w.events.entries()) {
    const href = await cards.nth(i).getByRole("link", { name: "Directions" }).getAttribute("href");
    const u = new URL(href);
    expect(u.hostname).toBe("www.google.com");
    expect(u.pathname).toBe("/maps/dir/");
    expect(u.searchParams.get("destination")).toContain(ev.venue);
    expect(u.searchParams.has("origin")).toBe(false); // Google Maps starts from "my location"
  }
});

test("day plan timeline lists the flow of the day", async ({ page }) => {
  await openInvite(page);
  const items = page.locator(".tl__item");
  await expect(items).toHaveCount(w.timeline.length);
  for (const [i, t] of w.timeline.entries()) {
    await expect(items.nth(i)).toContainText(t.time);
    await expect(items.nth(i)).toContainText(t.title);
  }
});

test("parents are shown; family contacts and RSVP are hidden", async ({ page }) => {
  await openInvite(page);
  await expect(page.locator(".parents")).toContainText(w.groomParents);
  await expect(page.locator(".parents")).toContainText(w.brideParents);
  await expect(page.locator("#rsvp")).toHaveCount(0);
  await expect(page.locator('a[href="#rsvp"]')).toHaveCount(0);
  await expect(page.locator(".contact")).toHaveCount(0);
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test("Malayalam switch translates the page and is remembered", async ({ page }) => {
  await page.goto("/");
  await page.locator(".lang--opener").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ml");
  await expect(page.locator("#openBtn")).toHaveText(ml["opener.open"]);
  await page.locator("#openBtn").click();
  await expect(page.locator("#opener")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator("#ev-title")).toHaveText(ml["events.title"]);
  await expect(page.locator(".hero__date")).toHaveText(ml.dateDisplay);
  await expect(page.locator("article.event").first()).toContainText(ml["ev.0.venue"]);
  // every translatable element has Malayalam text (no key forgotten)
  const missing = await page.evaluate(() => [...document.querySelectorAll("[data-i18n]")]
    .filter((el) => !/[ഀ-ൿ]/.test(el.textContent)).map((el) => el.dataset.i18n));
  expect(missing).toEqual([]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ml");
  await page.locator(".lang--nav").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#ev-title")).toHaveText("Wedding Events");
});

for (const [name, at, show, hidden] of [
  ["before the day: countdown", "2026-12-20T10:00:00+05:30", ".cd-wrap", ['[data-phase-show="today"]', '[data-phase-show="married"]']],
  ["on the day: Today!", "2027-01-09T08:00:00+05:30", '[data-phase-show="today"]', [".cd-wrap", '[data-phase-show="married"]']],
  ["after the reception: Just married", "2027-01-09T18:00:00+05:30", '[data-phase-show="married"]', [".cd-wrap", '[data-phase-show="today"]', "#saveDate"]],
]) {
  test(`wedding-day mode ${name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(at));
    await openInvite(page);
    await expect(page.locator(show)).toBeVisible();
    for (const h of hidden) await expect(page.locator(h)).toBeHidden();
  });
}

test("music button appears after opening and can be paused and played", async ({ page }) => {
  await openInvite(page);
  const btn = page.locator("#musicBtn");
  const canPlay = await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
  if (!canPlay) { await expect(btn).toBeHidden(); return; } // e.g. the Windows test build of WebKit has no Web Audio
  await expect(btn).toBeVisible();
  const before = await btn.getAttribute("aria-pressed");
  await btn.click();
  await expect(btn).not.toHaveAttribute("aria-pressed", before);
  await expect(btn).toHaveAttribute("aria-label", before === "true" ? "Play music" : "Pause music");
});
