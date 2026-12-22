"use client";

import { useEffect } from "react";
import { useUserGroup } from "@/hooks/use-user-group";
import { syncReminders } from "@/lib/reminders/device";

/** Keeps the saved group right after a student changes it. Shows nothing. */
export function ReminderSync() {
  const { group } = useUserGroup();
  const groupCode = group?.groupCode;

  useEffect(() => {
    if (!groupCode) return;
    syncReminders(groupCode).catch((error) => {
      console.warn("Reminder sync failed, next visit tries again:", error);
    });
  }, [groupCode]);

  return null;
}
