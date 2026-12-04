// Screenshots + overflow check on many real screen sizes.
import { test, expect } from "@playwright/test";

const sizes = [
  [320, 568, "iphone-se-1"], [360, 740, "android-small"], [375, 667, "iphone-8"],
  [390, 844, "iphone-14"], [412, 915, "pixel"], [430, 932, "iphone-pro-max"],
  [768, 1024, "ipad"], [1024, 768, "ipad-landscape"], [1440, 900, "laptop"], [740, 360, "phone-landscape"],
];

test.describe("fit", () => {
  for (const [width, height, name] of sizes) {
    test(`${name} ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.getByRole("button", { name: "Open Invitation" }).click();
      await expect(page.locator("#opener")).toHaveCount(0);
      await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")));
      await page.waitForTimeout(900);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(over, "horizontal overflow").toBeLessThanOrEqual(0);
      await page.screenshot({ path: `fit-screens/${name}.png`, fullPage: true });
    });
  }
});
