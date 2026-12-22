"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  disableReminders,
  enableReminders,
  getReminderState,
  syncReminders,
  type ReminderState,
} from "@/lib/reminders/device";

const HINTS: Partial<Record<ReminderState, string>> = {
  denied: "შეტყობინებები დაბლოკილია. ბრაუზერის პარამეტრებში დაუშვით შეტყობინებები ამ საიტისთვის.",
  unsupported: "ეს ბრაუზერი შეტყობინებებს მხარს არ უჭერს.",
  "ios-install":
    "iPhone-ზე ჯერ დაამატეთ UniHub მთავარ ეკრანზე (Share → Add to Home Screen), შემდეგ კი იქიდან გახსენით.",
  "not-ready": "შეხსენებები ჯერ მიუწვდომელია.",
};

export function ExamReminders({ groupCode }: { groupCode?: string }) {
  const [state, setState] = useState<ReminderState | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getReminderState().then(setState, () => setState("unsupported"));
  }, []);

  // Settings can correct the group from EMIS without leaving the page.
  useEffect(() => {
    if (groupCode) syncReminders(groupCode).catch(() => {});
  }, [groupCode]);

  async function change(action: () => Promise<ReminderState>) {
    setBusy(true);
    setFailed(false);
    try {
      setState(await action());
    } catch (error) {
      console.error("Reminder change failed:", error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  async function turnOff(): Promise<ReminderState> {
    await disableReminders();
    return "off";
  }

  const isOn = state === "on";
  const hint = state && (HINTS[state] ?? (!groupCode && !isOn ? "ჯერ აირჩიეთ ჯგუფი." : null));
  const Icon = isOn ? BellRing : Bell;

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <Icon className={isOn ? "size-5 shrink-0 text-primary" : "size-5 shrink-0 text-muted-foreground"} />
        <div className="min-w-0 flex-1 space-y-2 text-sm">
          <h2 className="font-medium text-foreground">გამოცდების შეხსენებები</h2>
          <p className="text-muted-foreground">
            შეტყობინებას ამ მოწყობილობაზე დილით ვაგზავნით: გამოცდამდე 7, 3 და 1 დღით ადრე და
            გამოცდის დღეს.
          </p>
          {groupCode && !hint && (
            <p className="text-xs text-muted-foreground">
              შეხსენებებს იღებთ {groupCode} ჯგუფის გამოცდებზე. გამოცდები, რომლებიც თქვენს ჯგუფზე არ
              არის მითითებული (მაგალითად, ზოგიერთი აღდგენა), აქ არ შედის, ამიტომ გამოცდების გვერდიც
              შეამოწმეთ.
            </p>
          )}
          {isOn && (
            <p className="font-medium text-primary">შეხსენებები ამ მოწყობილობაზე ჩართულია</p>
          )}
          {hint && <p className="text-foreground">{hint}</p>}
          {failed && (
            <p role="alert" className="text-destructive">
              შენახვა ვერ მოხერხდა. სცადეთ თავიდან.
            </p>
          )}
          {isOn && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => change(turnOff)}>
              გამორთვა
            </Button>
          )}
          {state === "off" && groupCode && (
            <Button size="sm" disabled={busy} onClick={() => change(() => enableReminders(groupCode))}>
              ჩართვა
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
