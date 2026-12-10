import { unstable_cache } from "next/cache";
import { getAdminSupabase } from "@/lib/supabase-admin";

export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};
export type Design = {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  tags: string[];
  thumbnail_url: string | null;
  status: string;
  is_featured: boolean;
  created_at: string;
  category_id: string | null;
  categories?: { name: string; slug: string } | null;
};
export type Package = {
  id: string;
  name: string;
  short_description: string;
  price_type: "from" | "fixed" | "quote";
  price: number | null;
  duration: string | null;
  includes: string[];
  badge: string | null;
  image_url: string | null;
  is_visible: boolean;
  show_on_home: boolean;
  sort_order: number;
};
export type Faq = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
};
export type Testimonial = {
  id: string;
  name: string;
  text: string;
  photo_url: string | null;
  rating: number | null;
  sort_order: number;
};
export type DesignImage = {
  id: string;
  url: string;
  alt_text: string;
  sort_order: number;
};
const designsCached = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return [];
    const { data, error } = await db
      .from("designs")
      .select("*,categories(name,slug)")
      .eq("status", "published")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("public designs query failed", error);
      return [];
    }
    return (data || []) as Design[];
  },
  ["published-designs"],
  { tags: ["designs", "categories"], revalidate: 300 },
);
const categoriesCached = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return [];
    const { data, error } = await db
      .from("categories")
      .select("*")
      .order("sort_order");
    if (error) {
      console.error("categories query failed", error);
      return [];
    }
    return (data || []) as Category[];
  },
  ["public-categories"],
  { tags: ["categories"], revalidate: 3600 },
);
const packagesCached = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return [];
    const { data, error } = await db
      .from("packages")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order");
    if (error) {
      console.error("packages query failed", error);
      return [];
    }
    return (data || []) as Package[];
  },
  ["visible-packages"],
  { tags: ["packages"], revalidate: 3600 },
);
const addonsCached = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return [];
    const { data, error } = await db
      .from("package_addons")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order");
    if (error) {
      console.error("addons query failed", error);
      return [];
    }
    return data || [];
  },
  ["visible-addons"],
  { tags: ["packages"], revalidate: 3600 },
);
const faqsCached = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return [];
    const { data, error } = await db
      .from("faqs")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order");
    if (error) {
      console.error("FAQ query failed", error);
      return [];
    }
    return (data || []) as Faq[];
  },
  ["visible-faqs"],
  { tags: ["faqs"], revalidate: 3600 },
);
const reviewsCached = unstable_cache(
  async () => {
    const db = getAdminSupabase();
    if (!db) return [];
    const { data, error } = await db
      .from("testimonials")
      .select("*")
      .eq("is_visible", true)
      .eq("is_sample", false)
      .order("sort_order");
    if (error) {
      console.error("testimonials query failed", error);
      return [];
    }
    return (data || []) as Testimonial[];
  },
  ["visible-testimonials"],
  { tags: ["testimonials"], revalidate: 3600 },
);
export const getPublicDesigns = () => designsCached();
export const getPublicCategories = () => categoriesCached();
export const getPublicPackages = () => packagesCached();
export const getPublicAddons = () => addonsCached();
export const getPublicFaqs = () => faqsCached();
export const getPublicTestimonials = () => reviewsCached();
export async function getDesignImages(
  designId: string,
): Promise<DesignImage[]> {
  const db = getAdminSupabase();
  if (!db) return [];
  const { data, error } = await db
    .from("design_images")
    .select("id,url,alt_text,sort_order")
    .eq("design_id", designId)
    .order("sort_order");
  if (error) {
    console.error("design images query failed", error);
    return [];
  }
  return (data || []) as DesignImage[];
}
