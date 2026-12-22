import { afterEach, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

vi.mock("@/lib/auth", () => ({ auth: async () => ({ user: { id: "u" } }) }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "a.b.c" }) }) }));

import { POST } from "./route";

const call = (body: object) =>
  POST(new Request("http://localhost/api/emis/proxy", { method: "POST", body: JSON.stringify(body) }) as NextRequest);

afterEach(() => vi.unstubAllGlobals());

it("does not follow a redirect from EMIS", async () => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 307, headers: { location: "/student/login" } }));
  vi.stubGlobal("fetch", fetchMock);
  expect((await call({ endpoint: "/student/result/get" })).status).toBe(502);
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(fetchMock).toHaveBeenCalledWith(
    "https://emis.campus.edu.ge/student/result/get",
    expect.objectContaining({ redirect: "manual" }),
  );
});

it("passes on normal data and never calls EMIS for a refused request", async () => {
  const fetchMock = vi.fn(async () => Response.json({ ok: 1 }));
  vi.stubGlobal("fetch", fetchMock);
  expect(await (await call({ endpoint: "/student/result/get" })).json()).toEqual({ ok: 1 });
  expect((await call({ endpoint: "/student/login" })).status).toBe(403);
  expect((await call({ endpoint: "/student/result/get", method: "DELETE" })).status).toBe(405);
  expect(fetchMock).toHaveBeenCalledOnce();
});
