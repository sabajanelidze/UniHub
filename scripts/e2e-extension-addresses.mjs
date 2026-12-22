#!/usr/bin/env node
// Checks the unchanged extension on every public UniHub address.
// Both sites are faked inside the browser: nothing is sent to UniHub or EMIS.
// For each address: ask the extension to come back, "log in" to EMIS,
// land back on the same address, and see the token arrive at its API.
// An address the extension does not know must get no access.
// CHROMIUM_PATH (optional): use this Chromium instead of Playwright's own.

import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EXT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "extension");
const ADDRESSES = ["https://unihub.ge", "https://unihub-edu.vercel.app"];
const UNKNOWN = "https://not-unihub.example";
const EMIS = "https://emis.campus.edu.ge";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const token = `${b64({ alg: "HS256" })}.${b64({ id: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.fake`;
const html = (body) => ({ contentType: "text/html", body: `<!doctype html><title>fake</title>${body}` });

async function checkAddress(origin) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "unihub-ext-"));
  const context = await chromium.launchPersistentContext(profile, {
    headless: false,
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chromium" }),
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, "--no-first-run"],
  });
  try {
    const received = [];
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === EMIS) {
        return route.fulfill(html(`<script>localStorage.setItem("Student-Token", "${token}")</script>`));
      }
      if (url.pathname === "/api/emis/token") {
        received.push(`${url.origin} ${route.request().postDataJSON()?.token === token}`);
        return route.fulfill({ json: { ok: true } });
      }
      return route.fulfill(html("UniHub"));
    });

    const sw = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker", { timeout: 10000 }));
    const id = new URL(sw.url()).host;
    const page = await context.newPage();
    const ask = (returnUrl) =>
      page.evaluate(
        ([extId, url]) =>
          new Promise((resolve) => {
            if (!globalThis.chrome?.runtime?.sendMessage) return resolve(false);
            chrome.runtime.sendMessage(extId, { type: "SET_RETURN_URL", returnUrl: url }, (r) =>
              resolve(!chrome.runtime.lastError && !!r?.ok));
          }),
        [id, returnUrl]);

    await page.goto(`${UNKNOWN}/`);
    if (await ask(`${UNKNOWN}/`)) throw new Error("an unknown address could talk to the extension");

    await page.goto(`${origin}/setup`);
    if (!(await ask(`${origin}/setup?returned=1`))) throw new Error("the extension did not answer");
    await page.goto(EMIS);
    await page.waitForURL(`${origin}/setup?returned=1`, { timeout: 15000 });
    for (let i = 0; i < 50 && !received.length; i++) await page.waitForTimeout(100);
    if (received[0] !== `${origin} true`) throw new Error(`token did not arrive: ${received[0]}`);

    // Now that a token is stored, the unknown address must still get nothing.
    await page.goto(`${UNKNOWN}/`);
    await page.waitForTimeout(1500);
    const leaked = await page.evaluate(() => localStorage.getItem("emis_token"));
    if (leaked || received.some((r) => r.startsWith(UNKNOWN))) throw new Error("an unknown address got the token");
  } finally {
    await context.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

let failed = false;
for (const origin of ADDRESSES) {
  try {
    await checkAddress(origin);
    console.log(`PASS ${origin}`);
  } catch (err) {
    failed = true;
    console.log(`FAIL ${origin}: ${err.message}`);
  }
}
process.exit(failed ? 1 : 0);
