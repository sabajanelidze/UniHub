import { and, eq, isNull, lt, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { pushSubscriptions as table } from "@/lib/db/schema";
import type { Device, ReminderStore } from "./send";

const notSentOn = (day: string) => or(isNull(table.lastSentOn), lt(table.lastSentOn, day));

export const reminderStore: ReminderStore = {
  listDue(day) {
    return db
      .select({
        endpoint: table.endpoint,
        p256dh: table.p256dh,
        auth: table.auth,
        groupCode: table.groupCode,
      })
      .from(table)
      .where(notSentOn(day));
  },

  async claim(endpoint, day) {
    const claimed = await db
      .update(table)
      .set({ lastSentOn: day })
      .where(and(eq(table.endpoint, endpoint), notSentOn(day)))
      .returning({ endpoint: table.endpoint });
    return claimed.length > 0;
  },

  async release(endpoint) {
    await db.update(table).set({ lastSentOn: null }).where(eq(table.endpoint, endpoint));
  },

  async remove(endpoint) {
    await db.delete(table).where(eq(table.endpoint, endpoint));
  },
};

export async function saveDevice({ endpoint, ...device }: Device): Promise<void> {
  const values = { ...device, updatedAt: new Date() };
  await db
    .insert(table)
    .values({ endpoint, ...values })
    .onConflictDoUpdate({ target: table.endpoint, set: values });
}

/** Needs no owner check: only the device itself knows its long, random address. */
export async function deleteDevice(endpoint: string): Promise<void> {
  await db.delete(table).where(eq(table.endpoint, endpoint));
}
