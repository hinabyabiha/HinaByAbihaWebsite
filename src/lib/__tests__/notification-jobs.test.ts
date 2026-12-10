import { describe, expect, it } from "vitest";
import { settleNotificationJobs } from "../notification-jobs";

describe("notification jobs", () => {
  it("settles every channel even when one channel rejects", async () => {
    let emailSent = false;
    const results = await settleNotificationJobs([
      Promise.reject(new Error("WhatsApp unavailable")),
      Promise.resolve().then(() => {
        emailSent = true;
      }),
    ]);
    expect(emailSent).toBe(true);
    expect(results.map((r) => r.status)).toEqual(["rejected", "fulfilled"]);
  });
});
