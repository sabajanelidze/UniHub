import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteDevice, saveDevice } from "@/lib/reminders/store";
import { parseDevice } from "@/lib/reminders/subscription";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const badRequest = () => NextResponse.json({ error: "Invalid request" }, { status: 400 });

function databaseError(action: string, error: unknown) {
  // Only the error name: the message can hold the device's push address.
  console.error(`[reminders] ${action} failed:`, error instanceof Error ? error.name : "unknown");
  return NextResponse.json({ error: "Database error" }, { status: 500 });
}

/** POST /api/push/subscribe: turns exam reminders on for a device. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return unauthorized();

  const device = parseDevice(await request.json().catch(() => null));
  if (!device) return badRequest();

  try {
    await saveDevice(device);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return databaseError("Save", error);
  }
}

/** DELETE /api/push/subscribe: turns them off. */
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user) return unauthorized();

  const body = await request.json().catch(() => null);
  if (typeof body?.endpoint !== "string") return badRequest();

  try {
    await deleteDevice(body.endpoint);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return databaseError("Delete", error);
  }
}
