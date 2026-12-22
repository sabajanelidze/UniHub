import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import webpush from "web-push";
import { fetchAllExams } from "@/lib/sheets/fetch-exams";
import { reminderStore } from "@/lib/reminders/store";
import { GET } from "./route";

vi.mock("@/lib/sheets/fetch-exams", () => ({ fetchAllExams: vi.fn() }));
vi.mock("@/lib/reminders/store", () => ({
  reminderStore: { listDue: vi.fn(), claim: vi.fn(), release: vi.fn(), remove: vi.fn() },
}));

const call = (authorization?: string) =>
  GET(new Request("https://unihub.test/api/push/send", { headers: authorization ? { authorization } : {} }));

describe("GET /api/push/send", () => {
  beforeEach(() => {
    const keys = webpush.generateVAPIDKeys();
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", keys.publicKey);
    vi.stubEnv("VAPID_PRIVATE_KEY", keys.privateKey);
    vi.stubEnv("VAPID_SUBJECT", "mailto:test@unihub.test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.mocked(fetchAllExams).mockResolvedValue([]);
    vi.mocked(reminderStore.listDue).mockResolvedValue([]);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it.each([undefined, "Bearer wrong", "test-secret"])("refuses the header %j", async (header) => {
    expect((await call(header)).status).toBe(401);
    expect(fetchAllExams).not.toHaveBeenCalled();
  });

  it("refuses everyone when the server has no secret", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(401);
    expect((await call("Bearer undefined")).status).toBe(401);
  });

  it("runs with the right secret", async () => {
    const response = await call("Bearer test-secret");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ devices: 0, sent: 0, removed: 0, failed: 0 });
  });

  it("touches no device when the exam sheets can't be read", async () => {
    vi.mocked(fetchAllExams).mockRejectedValue(new Error("sheet down"));
    expect((await call("Bearer test-secret")).status).toBe(500);
    expect(reminderStore.listDue).not.toHaveBeenCalled();
  });

  it("reports missing push keys", async () => {
    vi.stubEnv("VAPID_PRIVATE_KEY", "");
    expect((await call("Bearer test-secret")).status).toBe(500);
    expect(fetchAllExams).not.toHaveBeenCalled();
  });
});
