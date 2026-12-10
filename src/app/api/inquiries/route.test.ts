import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  inserted: [] as Record<string, unknown>[],
  updates: [] as Record<string, unknown>[],
  afterTasks: [] as Promise<void>[],
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    after: (callback: () => Promise<void>) => {
      state.afterTasks.push(callback());
    },
  };
});

vi.mock("@/lib/supabase-admin", () => ({
  getAdminSupabase: () => ({
    from: () => ({
      insert: (row: Record<string, unknown>) => {
        state.inserted.push(row);
        return {
          select: () => ({
            single: async () => ({
              data: { id: "inquiry-1", created_at: new Date().toISOString() },
              error: null,
            }),
          }),
        };
      },
      update: (row: Record<string, unknown>) => {
        state.updates.push(row);
        return { eq: async () => ({ error: null }) };
      },
    }),
    storage: { from: () => ({ createSignedUrls: async () => ({ data: [] }) }) },
  }),
}));

vi.mock("@/lib/settings", () => ({
  getSettings: async () => ({
    acceptingBookings: true,
    minimumNoticeDays: 0,
    notifyWhatsApp: true,
    notifyOwnerEmail: true,
    customerConfirmationEmail: false,
    notificationEmail: "owner@example.com",
    email: "owner@example.com",
    whatsapp: "923431154881",
    businessName: "Hina by Abiha",
    workingHours: "10 AM to 8 PM",
  }),
}));

import { NextRequest } from "next/server";
import { POST } from "./route";

describe("POST /api/inquiries", () => {
  beforeEach(() => {
    state.inserted = [];
    state.updates = [];
    state.afterTasks = [];
    process.env.CALLMEBOT_PHONE = "923431154881";
    process.env.CALLMEBOT_API_KEY = "test-key";
    process.env.RESEND_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes("callmebot")
          ? new Response("failed", { status: 503 })
          : new Response("{}", { status: 200 }),
      ),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.CALLMEBOT_PHONE;
    delete process.env.CALLMEBOT_API_KEY;
    delete process.env.RESEND_API_KEY;
  });

  it("saves the inquiry and runs email even if WhatsApp notification fails", async () => {
    const request = new NextRequest("http://localhost/api/inquiries", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "192.0.2.10",
      },
      body: JSON.stringify({
        type: "booking",
        name: "Ayesha Khan",
        phone: "+923001234567",
        consent: true,
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(state.inserted).toHaveLength(1);
    await Promise.all(state.afterTasks);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(state.updates).toHaveLength(1);
    expect(state.updates[0].notification_status).toMatchObject({
      whatsapp: "failed",
      email_owner: "sent",
    });
  });
});
