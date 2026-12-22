import { describe, expect, it } from "vitest";
import { ALLOWED_ENDPOINTS, resolveEmisUrl } from "./emis-endpoints";

const BASE = "https://emis.campus.edu.ge";

describe("resolveEmisUrl", () => {
  it.each(ALLOWED_ENDPOINTS)("allows %s, also with a slash and a query", (path) => {
    expect(resolveEmisUrl(path)).toBe(BASE + path);
    expect(resolveEmisUrl(`${path}/?page=1&limit=10`)).toBe(`${BASE}${path}/?page=1&limit=10`);
  });

  it.each([
    "/student/card/../../admin",
    "/student/card/%2e%2e/login",
    "/student/card\\..\\login",
    "/student/card/..%2flogin",
    "/student/cardOther",
    "/student/card/extra",
    "/student/login",
    "//evil.example/student/card",
    "https://evil.example/student/card",
    "@evil.example/student/card",
    "https://user:pass@emis.campus.edu.ge/student/card",
    "http://emis.campus.edu.ge/student/card",
    "https://",
    "",
  ])("rejects %s", (endpoint) => {
    expect(resolveEmisUrl(endpoint)).toBeNull();
  });
});
