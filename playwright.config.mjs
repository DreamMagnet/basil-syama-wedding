import { defineConfig, devices } from "@playwright/test";

// Locally you can point Chromium at an installed Chrome: LOCAL_CHROME=/usr/bin/google-chrome
const local = process.env.LOCAL_CHROME ? { launchOptions: { executablePath: process.env.LOCAL_CHROME } } : {};
// ONLY=chromium skips WebKit (e.g. where the WebKit browser can't be downloaded).
const only = process.env.ONLY;

const android = (name, device, extra = {}) => ({ name, use: { ...devices[device], ...local, ...extra } });
const ios = (name, device) => ({ name, use: { ...devices[device] } }); // WebKit = Safari's engine

const projects = [
  // Android phones (Chrome engine)
  android("android-small-320", "Galaxy S9+"),
  android("android-pixel-7", "Pixel 7"),
  android("android-galaxy-s24", "Galaxy S24"),
  android("android-galaxy-tab", "Galaxy Tab S4"),
  // iPhones and iPads (Safari engine)
  ios("ios-iphone-se", "iPhone SE"),
  ios("ios-iphone-13-mini", "iPhone 13 Mini"),
  ios("ios-iphone-15", "iPhone 15"),
  ios("ios-iphone-15-pro-max", "iPhone 15 Pro Max"),
  ios("ios-iphone-15-landscape", "iPhone 15 landscape"),
  ios("ios-ipad-mini", "iPad Mini"),
  // Desktop
  { name: "desktop-chrome", use: { ...devices["Desktop Chrome"], ...local, viewport: { width: 1366, height: 800 } } },
  { name: "desktop-safari", use: { ...devices["Desktop Safari"] } },
].filter((p) => !only || (only === "chromium" ? !p.name.startsWith("ios") && p.name !== "desktop-safari" : true));

export default defineConfig({
  testDir: "tests",
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"], ["html", { open: "never", outputFolder: "test-report" }]],
  use: { baseURL: "http://127.0.0.1:4321" },
  webServer: {
    command: "node tests/server.mjs",
    url: "http://127.0.0.1:4321",
    reuseExistingServer: !process.env.CI,
  },
  projects,
});
