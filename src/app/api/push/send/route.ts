import { NextResponse } from "next/server";
import webpush from "web-push";
import { sendReminders } from "@/lib/reminders/send";
import { reminderStore } from "@/lib/reminders/store";
import { fetchAllExams } from "@/lib/sheets/fetch-exams";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PUSH_TIMEOUT_MS = 5_000;
/** An undelivered message is dropped after this, so "today" never arrives tomorrow. */
const MESSAGE_LIFETIME_SECONDS = 12 * 60 * 60;

/**
 * GET /api/push/send: sends the morning exam reminders.
 * Called once a day by the Vercel cron job, which sends CRON_SECRET.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) {
    console.error("[reminders] VAPID keys are not set");
    return NextResponse.json({ error: "Not configured" }, { status: 500 });
  }

  let step = "Reading exams";
  try {
    // Read the sheets again instead of the cache: exams can move overnight.
    const exams = await fetchAllExams();
    step = "Sending";
    const result = await sendReminders({
      exams,
      store: reminderStore,
      now: new Date(),
      push: async (device, digest) => {
        await webpush.sendNotification(
          { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } },
          JSON.stringify(digest),
          {
            vapidDetails: { subject, publicKey, privateKey },
            TTL: MESSAGE_LIFETIME_SECONDS,
            timeout: PUSH_TIMEOUT_MS,
          }
        );
      },
    });
    // The last exam date shows if an old semester's sheet was read by mistake.
    console.log("[reminders]", JSON.stringify({ ...result, lastExam: exams.at(-1)?.date }));
    return NextResponse.json(result, { status: result.failed > 0 ? 500 : 200 });
  } catch (error) {
    console.error(`[reminders] ${step} failed:`, error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Run failed" }, { status: 500 });
  }
}
