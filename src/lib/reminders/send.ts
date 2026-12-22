import type { Exam } from "@/types";
import { buildDigest, tbilisiClock, type Digest } from "./digest";

export interface Device {
  endpoint: string;
  p256dh: string;
  auth: string;
  groupCode: string;
}

export interface ReminderStore {
  /** Devices that got no message on this day yet. */
  listDue(day: string): Promise<Device[]>;
  /** Takes the day for a device. False if another run already took it. */
  claim(endpoint: string, day: string): Promise<boolean>;
  /** Gives the day back after a failed send. */
  release(endpoint: string): Promise<void>;
  remove(endpoint: string): Promise<void>;
}

export interface SendResult {
  devices: number;
  sent: number;
  removed: number;
  failed: number;
}

interface SendOptions {
  exams: Exam[];
  store: ReminderStore;
  push: (device: Device, digest: Digest) => Promise<void>;
  now: Date;
}

const BATCH_SIZE = 10;

function statusCode(error: unknown): number | undefined {
  return (error as { statusCode?: number } | null)?.statusCode;
}

/** Sends today's reminders. Safe to run again on the same day. */
export async function sendReminders({ exams, store, push, now }: SendOptions): Promise<SendResult> {
  const day = tbilisiClock(now).date;
  const devices = await store.listDue(day);
  const result: SendResult = { devices: devices.length, sent: 0, removed: 0, failed: 0 };

  async function sendTo(device: Device) {
    const digest = buildDigest(exams, device.groupCode, now);
    if (!digest || !(await store.claim(device.endpoint, day))) return;

    try {
      await push(device, digest);
      result.sent++;
    } catch (error) {
      const status = statusCode(error);
      if (status === 404 || status === 410) {
        await store.remove(device.endpoint);
        result.removed++;
        return;
      }
      await store.release(device.endpoint);
      throw error;
    }
  }

  for (let i = 0; i < devices.length; i += BATCH_SIZE) {
    const outcomes = await Promise.allSettled(devices.slice(i, i + BATCH_SIZE).map(sendTo));
    for (const outcome of outcomes) {
      if (outcome.status === "fulfilled") continue;
      result.failed++;
      // Never log the error itself: it holds the device's push address.
      console.error("[reminders] Send failed, status:", statusCode(outcome.reason) ?? "none");
    }
  }

  return result;
}
