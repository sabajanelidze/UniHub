/**
 * Read-only health check of the live site and the repo. Changes nothing.
 * Usage: node scripts/watch.mjs
 */
import { exec } from "node:child_process";
import { promisify } from "node:util";

const SITE = "https://unihub-edu.vercel.app";
const REPO = "sabajanelidze/UniHub";
const run = promisify(exec);

async function page(path) {
  const started = Date.now();
  const res = await fetch(SITE + path, { signal: AbortSignal.timeout(60_000) });
  return { res, line: `${res.status} in ${Date.now() - started} ms` };
}

const checks = {
  "Home page": async () => {
    const { res, line } = await page("/");
    return [res.ok, line];
  },
  "Exam data": async () => {
    const { res, line } = await page("/api/sheets/exams?university=agruni");
    if (!res.ok) return [false, line];
    const { exams } = await res.json();
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tbilisi" }).format(new Date());
    const ahead = exams.filter((exam) => exam.date >= today).length;
    return [exams.length > 0, `${line}, ${exams.length} exams, ${ahead} from today on`];
  },
  "Lecture data": async () => {
    const { res, line } = await page("/api/sheets/lectures");
    if (!res.ok) return [false, line];
    const { total } = await res.json();
    return [total > 0, `${line}, ${total} lectures`];
  },
  "GitHub checks on master": async () => {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/actions/runs?branch=master&per_page=1`,
      { signal: AbortSignal.timeout(20_000) }
    );
    if (!res.ok) return [false, `GitHub answered ${res.status}`];
    const [last] = (await res.json()).workflow_runs;
    if (!last) return [true, "no runs yet"];
    return [last.conclusion !== "failure", `${last.conclusion ?? last.status} (${last.created_at.slice(0, 10)})`];
  },
  "Security warnings": async () => {
    // npm audit exits with 1 when it finds something, but still prints the JSON.
    const { stdout } = await run("npm audit --omit=dev --json").catch((error) => error);
    const { critical, high, moderate } = JSON.parse(stdout).metadata.vulnerabilities;
    return [critical === 0, `${critical} critical, ${high} high, ${moderate} moderate`];
  },
};

const results = await Promise.all(
  Object.entries(checks).map(async ([name, check]) => {
    try {
      return [name, ...(await check())];
    } catch (error) {
      return [name, false, `check failed: ${error.message}`];
    }
  })
);

console.log(`UniHub watch, ${new Date().toISOString()}`);
for (const [name, ok, detail] of results) {
  console.log(`${ok ? "OK  " : "LOOK"} ${name}: ${detail}`);
}
