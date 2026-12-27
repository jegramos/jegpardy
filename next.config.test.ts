import { expect, test } from "vitest";
import nextConfig from "./next.config";

test("every route gets a production-safe content security policy", async () => {
  const rules = await nextConfig.headers!();
  const csp = rules
    .find((rule) => rule.source === "/(.*)")
    ?.headers.find((header) => header.key === "Content-Security-Policy")?.value;

  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain("unsafe-eval");
});
