import { defineConfig, devices } from "@playwright/test";

const useLocalChrome = !!process.env.LOCAL_CHROME;

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "test-report" }]],
  use: {
    baseURL: "http://localhost:4321",
    ...(useLocalChrome ? { launchOptions: { executablePath: process.env.LOCAL_CHROME } } : {}),
  },
  webServer: {
    command: "python3 -m http.server 4321 --bind 127.0.0.1 --directory dist",
    url: "http://localhost:4321",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "android-small", testIgnore: /(fit|static)\.spec/, use: { ...devices["Galaxy S9+"], viewport: { width: 360, height: 740 } } },
    { name: "iphone", testIgnore: /(fit|static)\.spec/, use: { ...devices["iPhone 13"], browserName: "chromium" } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 800 } } },
  ],
});
