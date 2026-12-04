// Checks on the built files: security headers and no secrets.
import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

test.describe("built files", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop-chrome", "run once"));

  test("security headers are configured", () => {
    const h = readFileSync("dist/_headers", "utf8");
    for (const k of ["Content-Security-Policy", "Strict-Transport-Security", "X-Content-Type-Options: nosniff",
      "X-Frame-Options: DENY", "Referrer-Policy", "Permissions-Policy", "X-Robots-Tag: noindex"]) expect(h).toContain(k);
    expect(h).toContain("script-src 'self'");
    expect(h).toContain("frame-ancestors 'none'");
    expect(h).toContain("upgrade-insecure-requests");
  });

  test("no inline scripts (so the strict CSP works)", () => {
    const html = readFileSync("dist/index.html", "utf8");
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
    for (const [, attrs, body] of scripts) {
      expect(attrs).toContain("src=");
      expect(body.trim()).toBe("");
    }
  });

  test("no secrets or private keys in the output", () => {
    const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
    const bad = /(api[_-]?key|secret|password|BEGIN (RSA|PRIVATE)|ghp_[A-Za-z0-9]{20}|AKIA[0-9A-Z]{16})/i;
    for (const f of walk("dist").filter((f) => /\.(html|js|css|txt|json)$|_headers$/.test(f))) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(bad);
    }
  });
});
