import { describe, expect, it } from "vitest";
import { inquirySchema } from "../inquiry-schema";
import { defaults } from "../settings-defaults";

describe("inquiry schema", () => {
  it("accepts a basic consented booking request", () => {
    expect(
      inquirySchema.safeParse({
        type: "booking",
        name: "Ayesha Khan",
        phone: "+923001234567",
        consent: "on",
      }).success,
    ).toBe(true);
  });
  it("rejects malformed phones and missing consent", () => {
    expect(
      inquirySchema.safeParse({
        type: "quote",
        name: "Ayesha",
        phone: "call me",
        consent: "on",
      }).success,
    ).toBe(false);
    expect(
      inquirySchema.safeParse({
        type: "booking",
        name: "Ayesha",
        phone: "03001234567",
      }).success,
    ).toBe(false);
  });
  it("accepts an empty optional group size and rejects invalid uploaded paths", () => {
    expect(
      inquirySchema.safeParse({
        type: "booking",
        name: "Ayesha Khan",
        phone: "03001234567",
        people_count: "",
        consent: "on",
      }).success,
    ).toBe(true);
    expect(
      inquirySchema.safeParse({
        type: "quote",
        name: "Ayesha Khan",
        phone: "03001234567",
        reference_images: ["../private.jpg"],
        consent: "on",
      }).success,
    ).toBe(false);
  });
  it("includes the brief's safe owner defaults", () => {
    const settings = defaults;
    expect(settings.whatsapp).toBe("923431154881");
    expect(settings.email).toBe("hinabyabiha@gmail.com");
    expect(settings.serviceAreas).toContain("Sahiwal");
  });
});
