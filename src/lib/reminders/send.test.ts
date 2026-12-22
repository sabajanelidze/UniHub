import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ExamType, type Exam } from "@/types";
import { sendReminders, type Device, type ReminderStore } from "./send";

const NOW = new Date("2026-12-28T04:20:00Z");

const EXAM: Exam = {
  id: "1",
  date: "2026-12-29",
  startTime: "10:00",
  endTime: "12:00",
  subject: "ფიზიკა 2",
  subjectClean: "ფიზიკა 2",
  examType: ExamType.Final,
  examTypeLabel: "",
  lecturers: [],
  groups: ["con24-01"],
  university: "agruni",
  studentCount: 0,
  tabName: "",
};

const device = (endpoint: string, groupCode = "con24-01"): Device => ({
  endpoint,
  groupCode,
  p256dh: "p",
  auth: "a",
});

function memoryStore(devices: Device[]) {
  const sentOn = new Map<string, string | null>(devices.map((d) => [d.endpoint, null]));
  const store: ReminderStore = {
    listDue: async (day) => devices.filter((d) => sentOn.has(d.endpoint) && sentOn.get(d.endpoint) !== day),
    claim: async (endpoint, day) => {
      if (sentOn.get(endpoint) === day) return false;
      sentOn.set(endpoint, day);
      return true;
    },
    release: async (endpoint) => void sentOn.set(endpoint, null),
    remove: async (endpoint) => void sentOn.delete(endpoint),
  };
  return { store, sentOn };
}

const pushError = (statusCode?: number) => Object.assign(new Error("secret-address"), { statusCode });

describe("sendReminders", () => {
  const log = vi.spyOn(console, "error");
  beforeEach(() => {
    log.mockReset();
  });
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("sends only to devices whose group has an exam", async () => {
    const { store, sentOn } = memoryStore([device("con"), device("chem", "chem24-01")]);
    const push = vi.fn().mockResolvedValue(undefined);
    const result = await sendReminders({ exams: [EXAM], store, push, now: NOW });

    expect(result).toEqual({ devices: 2, sent: 1, removed: 0, failed: 0 });
    expect(push.mock.calls.map(([d]) => d.endpoint)).toEqual(["con"]);
    expect(sentOn.get("con")).toBe("2026-12-28");
    expect(sentOn.get("chem")).toBeNull();
  });

  it("sends nothing the second time on the same day", async () => {
    const { store } = memoryStore([device("a")]);
    const push = vi.fn().mockResolvedValue(undefined);
    await sendReminders({ exams: [EXAM], store, push, now: NOW });
    await sendReminders({ exams: [EXAM], store, push, now: NOW });
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("sends once when two runs overlap", async () => {
    const { store } = memoryStore([device("a")]);
    const push = vi.fn().mockResolvedValue(undefined);
    const run = () => sendReminders({ exams: [EXAM], store, push, now: NOW });
    await Promise.all([run(), run()]);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it.each([404, 410])("removes a device that is gone (%i)", async (status) => {
    const { store, sentOn } = memoryStore([device("gone")]);
    const push = vi.fn().mockRejectedValue(pushError(status));
    const result = await sendReminders({ exams: [EXAM], store, push, now: NOW });
    expect(result).toMatchObject({ sent: 0, removed: 1, failed: 0 });
    expect(sentOn.has("gone")).toBe(false);
  });

  it("keeps a device after a passing error, so a new run can try again", async () => {
    const { store } = memoryStore([device("bad"), device("good")]);
    const push = vi.fn(async (d: Device) => {
      if (d.endpoint === "bad") throw pushError(503);
    });
    const first = await sendReminders({ exams: [EXAM], store, push, now: NOW });
    expect(first).toMatchObject({ sent: 1, failed: 1 });

    push.mockResolvedValue(undefined);
    const second = await sendReminders({ exams: [EXAM], store, push, now: NOW });
    expect(second).toMatchObject({ devices: 1, sent: 1, failed: 0 });
  });

  it("does not log the push address", async () => {
    const { store } = memoryStore([device("secret-address")]);
    await sendReminders({ exams: [EXAM], store, push: vi.fn().mockRejectedValue(pushError()), now: NOW });
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret-address");
  });

  it("reaches every device when there are many", async () => {
    const { store } = memoryStore(Array.from({ length: 25 }, (_, i) => device(`d${i}`)));
    const push = vi.fn().mockResolvedValue(undefined);
    const result = await sendReminders({ exams: [EXAM], store, push, now: NOW });
    expect(result.sent).toBe(25);
  });
});
