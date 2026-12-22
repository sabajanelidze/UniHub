import { getItem, removeItem, setItem, STORAGE_KEYS } from "@/lib/storage";

export type ReminderState =
  | "on"
  | "off"
  | "denied"
  | "unsupported"
  | "ios-install"
  | "not-ready";

const API = "/api/push/subscribe";
const VAPID_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

const isSupported = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** iPads can call themselves a Mac, but only they have a touch screen. */
const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

async function getSubscription(): Promise<PushSubscription | null> {
  if (!isSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

/** False if this device signed up with an older push key: its messages would be refused. */
function usesCurrentKey({ options }: PushSubscription): boolean {
  if (!options?.applicationServerKey) return true;
  const bytes = Array.from(new Uint8Array(options.applicationServerKey));
  const key = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_");
  return key.replace(/=+$/, "") === VAPID_KEY;
}

async function callApi(method: "POST" | "DELETE", body: object) {
  const response = await fetch(API, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true, // Lets it finish when the student signs out and the page closes.
  });
  if (!response.ok) throw new Error(`Reminders: HTTP ${response.status}`);
}

/** Holds the day too, so a sign-up the server has lost comes back within a day. */
const syncMark = (subscription: PushSubscription, group: string) =>
  `${new Date().toDateString()}|${group}|${subscription.endpoint}`;

async function save(subscription: PushSubscription, group: string) {
  await callApi("POST", { subscription, group });
  setItem(STORAGE_KEYS.REMINDER_SYNC, syncMark(subscription, group));
}

export async function getReminderState(): Promise<ReminderState> {
  if (!isSupported()) return isAppleMobile() ? "ios-install" : "unsupported";
  if (!VAPID_KEY) return "not-ready";
  if (Notification.permission === "denied") return "denied";
  const subscription = await getSubscription();
  return subscription && usesCurrentKey(subscription) ? "on" : "off";
}

/** Asks for permission and signs this device up. Call it from a button press. */
export async function enableReminders(group: string): Promise<ReminderState> {
  if ((await Notification.requestPermission()) !== "granted") return getReminderState();

  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const old = await registration.pushManager.getSubscription();
  if (old && !usesCurrentKey(old)) await old.unsubscribe();
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: VAPID_KEY,
  });

  try {
    await save(subscription, group);
  } catch (error) {
    // Keep the browser and the server in step: not saved means not on.
    await subscription.unsubscribe();
    throw error;
  }
  return "on";
}

export async function disableReminders(): Promise<void> {
  const subscription = await getSubscription();
  if (!subscription) return;

  // This device first: it must go quiet even if the server can't be reached.
  // The address is then dead, so the next send removes the saved row.
  removeItem(STORAGE_KEYS.REMINDER_SYNC);
  await subscription.unsubscribe();
  await callApi("DELETE", { endpoint: subscription.endpoint }).catch(() => {});
}

/** Saves the sign-up again once a day, or when the group or the push address has changed. */
export async function syncReminders(group: string): Promise<void> {
  const subscription = await getSubscription();
  if (!subscription || !usesCurrentKey(subscription)) return;
  if (getItem(STORAGE_KEYS.REMINDER_SYNC, "") === syncMark(subscription, group)) return;
  await save(subscription, group);
}
