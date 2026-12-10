import { describe, expect, it } from "vitest";
import { defaults } from "../settings-defaults";
import { mergeSettings } from "../settings";

describe("settings fallbacks", () => {
  it("uses the seed defaults when the settings row is missing or malformed", () => {
    expect(mergeSettings(null)).toEqual(defaults);
    expect(mergeSettings("invalid")).toEqual(defaults);
  });

  it("fills omitted values and filters malformed list fields", () => {
    expect(
      mergeSettings({
        businessName: "New Studio",
        serviceAreas: ["Lahore", 42],
      }),
    ).toMatchObject({
      businessName: "New Studio",
      tagline: defaults.tagline,
      serviceAreas: ["Lahore"],
    });
  });
});
