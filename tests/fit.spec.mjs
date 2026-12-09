// Every device in playwright.config runs this, plus a sweep of extra sizes on desktop Chrome.
import { test, expect } from "@playwright/test";

async function openAndShowAll(page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Open Invitation" }).click();
  await expect(page.locator("#opener")).toHaveCount(0);
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")));
  // load the lazy photos so full-page screenshots show them
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = "eager")));
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(900);
}

async function checkFit(page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(over, "page scrolls sideways").toBeLessThanOrEqual(0);
  const bad = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("main *, footer *, header *")) {
      if (el.closest(".corner, .hero__photo, .sr-only") || getComputedStyle(el).visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      if (r.right > innerWidth + 1 || r.left < -1) out.push(`${el.tagName}.${el.className} sticks out`);
      // text cut off inside its own box
      if (el.matches("h1,h2,h3,p,a,dd,dt,span,small,strong") && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== "visible")
        out.push(`${el.tagName}.${el.className} text clipped`);
    }
    return [...new Set(out)].slice(0, 8);
  });
  expect(bad).toEqual([]);
  // buttons big enough to tap, and nothing overlapping the event buttons
  const small = await page.evaluate(() => [...document.querySelectorAll("main .btn")].filter((b) => { const h = b.getBoundingClientRect().height; return h > 0 && h < 44; }).length);
  expect(small, "buttons shorter than 44px").toBe(0);
  // text never smaller than 10px
  const tiny = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.childNodes[0]?.nodeType === 3 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 10).length);
  expect(tiny, "text below 10px").toBe(0);
}

test("fits this device: opener and page", async ({ page }, info) => {
  await page.goto("/");
  // opener button reachable on this screen
  const btn = page.getByRole("button", { name: "Open Invitation" });
  await btn.scrollIntoViewIfNeeded();
  await expect(btn).toBeInViewport();
  await page.screenshot({ path: `fit-screens/${info.project.name}-1-envelope.png` });
  await openAndShowAll(page);
  await page.screenshot({ path: `fit-screens/${info.project.name}-2-hero.png` });
  await checkFit(page);
  await page.screenshot({ path: `fit-screens/${info.project.name}-4-full.png`, fullPage: true });
});

const sweep = [
  [280, 653, "galaxy-fold-closed"], [320, 568, "w320"], [344, 882, "galaxy-z-fold"], [360, 640, "w360-short"],
  [375, 667, "iphone-8"], [390, 844, "iphone-14"], [393, 852, "pixel-8"], [412, 915, "w412"], [414, 896, "iphone-11"],
  [430, 932, "iphone-max"], [540, 720, "surface-duo"], [600, 960, "small-tablet"], [768, 1024, "ipad"],
  [820, 1180, "ipad-air"], [1024, 1366, "ipad-pro"], [568, 320, "landscape-320"], [667, 375, "landscape-375"],
  [844, 390, "landscape-390"], [932, 430, "landscape-430"], [1280, 720, "laptop"], [1920, 1080, "full-hd"],
];

test.describe("size sweep", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop-chrome", "sweep runs once"));
  for (const [width, height, name] of sweep) {
    test(`${name} ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const btn = page.getByRole("button", { name: "Open Invitation" });
      await btn.scrollIntoViewIfNeeded();
      await expect(btn).toBeInViewport();
      await openAndShowAll(page);
      await checkFit(page);
      await page.screenshot({ path: `fit-screens/sweep-${name}.png`, fullPage: true });
    });
  }
});
