import { createECDH } from "node:crypto";
import { describe, expect, it } from "vitest";
import { parseDevice } from "./subscription";

const P256DH = createECDH("prime256v1").generateKeys("base64url");
const NOT_ON_CURVE = Buffer.alloc(65, 4).toString("base64url");
const AUTH = Buffer.alloc(16, 1).toString("base64url");
const CHROME = "https://fcm.googleapis.com/fcm/send/abc:123";

const body = (endpoint: unknown = CHROME, keys: object = { p256dh: P256DH, auth: AUTH }, group: unknown = "con24-01") => ({
  subscription: { endpoint, keys },
  group,
});

describe("parseDevice", () => {
  it.each([
    CHROME,
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://db5p.notify.windows.com/w/?token=abc",
    "https://web.push.apple.com/abc",
  ])("accepts %s", (endpoint) => {
    expect(parseDevice(body(endpoint))).toEqual({
      endpoint,
      p256dh: P256DH,
      auth: AUTH,
      groupCode: "con24-01",
    });
  });

  it.each([
    "http://fcm.googleapis.com/x",
    "https://example.com/x",
    "https://fcm.googleapis.com.example.com/x",
    "https://evilfcm.googleapis.com.ge/x",
    "https://notfcm-push.apple.com.evil.ge/x",
    "https://user@fcm.googleapis.com/x",
    "https://fcm.googleapis.com:8443/x",
    "https://localhost/x",
    "http://169.254.169.254/latest",
    `${CHROME}${"a".repeat(2000)}`,
    "not an address",
    "",
    42,
    null,
  ])("rejects the address %j", (endpoint) => {
    expect(parseDevice(body(endpoint))).toBeNull();
  });

  it.each([
    {},
    { p256dh: P256DH },
    { p256dh: P256DH, auth: "short" },
    { p256dh: NOT_ON_CURVE, auth: AUTH },
    { p256dh: "bad key!", auth: AUTH },
    { p256dh: 1, auth: 2 },
  ])("rejects the keys %j", (keys) => {
    expect(parseDevice(body(CHROME, keys))).toBeNull();
  });

  it.each(["", "abc", "con24-01, elec24-01", null, 5])("rejects the group %j", (group) => {
    expect(parseDevice(body(CHROME, undefined, group))).toBeNull();
  });

  it.each([null, undefined, "text", [], {}])("rejects the body %j", (value) => {
    expect(parseDevice(value)).toBeNull();
  });
});
