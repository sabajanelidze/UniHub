import type { ErrorEvent } from "@sentry/nextjs";
import { describe, expect, it } from "vitest";
import { redact, scrubEvent } from "./scrub-event";

describe("redact", () => {
  it.each([
    ["Failed for ana@agruni.edu.ge", "Failed for [email]"],
    ["Bad token eyJhbGciOiJIUzI1NiJ9.eyJpZCI6MX0.c2lnbmF0dXJl", "Bad token [key]"],
    ["GET https://emis.campus.edu.ge/x?studentId=123", "GET [url]"],
    ["Unexpected token 'G', \"GPA 3.7\" is not valid JSON", "Unexpected token [text], [text] is not valid JSON"],
    ["Balance 1,250.50 is wrong", "Balance [number] is wrong"],
    ["ვერ მოიძებნა ანა ბერიძე", "[text]"],
    ["Cannot read properties of undefined (reading 'map')", "Cannot read properties of undefined (reading [text])"],
  ])("cleans %j", (input, expected) => {
    expect(redact(input)).toBe(expected);
  });
});

describe("scrubEvent", () => {
  it("keeps what helps to find the bug and drops everything private", () => {
    const event = {
      event_id: "abc",
      type: undefined,
      transaction: "/dashboard/grades?studentId=777",
      user: { email: "ana@agruni.edu.ge", ip_address: "10.0.0.1" },
      request: { cookies: { emis_token: "SECRET" }, data: "grade 91", url: "https://x/?SECRET" },
      breadcrumbs: [{ message: "SECRET" }],
      extra: { grades: "SECRET" },
      contexts: { state: { SECRET: 1 } },
      tags: { student: "SECRET" },
      exception: {
        values: [
          {
            type: "TypeError",
            value: "Bad grade 91 for ana@agruni.edu.ge",
            stacktrace: {
              frames: [
                {
                  filename: "app:///grades.js?SECRET",
                  function: "render",
                  lineno: 12,
                  vars: { gpa: "SECRET" },
                  context_line: "SECRET",
                },
              ],
            },
          },
        ],
      },
    } as unknown as ErrorEvent;

    const clean = scrubEvent(event);
    const sent = JSON.stringify(clean);

    expect(clean.transaction).toBe("/dashboard/grades");
    expect(clean.sdk?.settings?.infer_ip).toBe("never");
    expect(clean.exception?.values?.[0]).toMatchObject({
      type: "TypeError",
      value: "Bad grade [number] for [email]",
      stacktrace: { frames: [{ filename: "app:///grades.js", function: "render", lineno: 12 }] },
    });
    for (const secret of ["SECRET", "ana@", "10.0.0.1", "777", "91"]) {
      expect(sent).not.toContain(secret);
    }
  });
});
