import { ECDH } from "node:crypto";
import { decodeGroupCode } from "@/lib/group-decoder";
import type { Device } from "./send";

/** Push services of Chrome, Firefox, Edge and Safari. Our server calls these addresses. */
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "notify.windows.com",
  "push.apple.com",
];

const MAX_ENDPOINT_LENGTH = 2000;
const BASE64URL = /^[\w-]+=*$/;

function isPushAddress(value: unknown): value is string {
  if (typeof value !== "string" || value.length > MAX_ENDPOINT_LENGTH) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return (
    url.protocol === "https:" &&
    url.port === "" &&
    url.username === "" &&
    PUSH_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
  );
}

const isKey = (value: unknown, bytes: number): value is string =>
  typeof value === "string" &&
  BASE64URL.test(value) &&
  Buffer.from(value, "base64url").length === bytes;

/** A key of the right length can still be unusable, and would fail on every send. */
function isPublicKey(value: unknown): value is string {
  if (!isKey(value, 65)) return false;
  try {
    ECDH.convertKey(Buffer.from(value, "base64url"), "prime256v1");
    return true;
  } catch {
    return false;
  }
}

/** Checks a sign-up request. Returns null if any part is not usable. */
export function parseDevice(body: unknown): Device | null {
  const { subscription, group } = (body ?? {}) as {
    subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
    group?: unknown;
  };
  const endpoint = subscription?.endpoint;
  const { p256dh, auth } = subscription?.keys ?? {};

  if (!isPushAddress(endpoint) || !isPublicKey(p256dh) || !isKey(auth, 16)) return null;
  if (typeof group !== "string" || !decodeGroupCode(group)) return null;

  return { endpoint, p256dh, auth, groupCode: group.trim() };
}
