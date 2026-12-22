import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isExpiredJwt } from "./emis-token";

const NOW = new Date("2026-12-22T12:00:00Z");

function jwt(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `header.${body}.signature`;
}

describe("isExpiredJwt", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const nowSeconds = NOW.getTime() / 1000;

  it("accepts a token that is still valid", () => {
    expect(isExpiredJwt(jwt({ exp: nowSeconds + 60 }))).toBe(false);
  });

  it("rejects a token that has expired", () => {
    expect(isExpiredJwt(jwt({ exp: nowSeconds - 1 }))).toBe(true);
  });

  it("accepts a token without an expiry", () => {
    expect(isExpiredJwt(jwt({ id: 1 }))).toBe(false);
  });

  it("reads payloads with Georgian text", () => {
    expect(isExpiredJwt(jwt({ name: "სტუდენტი", exp: nowSeconds + 60 }))).toBe(false);
  });

  it.each(["", "abc", "a.b.c", "a..c"])("rejects unreadable token %j", (token) => {
    expect(isExpiredJwt(token)).toBe(true);
  });
});
