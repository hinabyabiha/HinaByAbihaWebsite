import { defaults } from "@/lib/settings-defaults";
import type { SiteSettings } from "@/lib/settings-defaults";
export type { SiteSettings } from "@/lib/settings-defaults";
import { unstable_cache } from "next/cache";
import { getAdminSupabase } from "@/lib/supabase-admin";

const cachedSettings = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return defaults;
    const { data, error } = await db
      .from("site_settings")
      .select("settings")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data?.settings) return defaults;
    return mergeSettings(data.settings);
  },
  ["site-settings"],
  { tags: ["settings"], revalidate: 3600 },
);

export async function getSettings(): Promise<SiteSettings> {
  try {
    return await cachedSettings();
  } catch {
    return defaults;
  }
}

export function mergeSettings(value: unknown): SiteSettings {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return defaults;
  const saved = value as Partial<SiteSettings>;
  return {
    ...defaults,
    ...saved,
    serviceAreas: Array.isArray(saved.serviceAreas)
      ? saved.serviceAreas.filter(
          (area): area is string => typeof area === "string",
        )
      : defaults.serviceAreas,
    highlights: Array.isArray(saved.highlights)
      ? saved.highlights.filter(
          (highlight): highlight is string => typeof highlight === "string",
        )
      : defaults.highlights,
  };
}

export function getDefaults() {
  return defaults;
}
