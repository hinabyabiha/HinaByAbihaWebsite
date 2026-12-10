import { z } from "zod";
export const resources = {
  designs: {
    table: "designs",
    tag: "designs",
    fields: [
      "title",
      "slug",
      "short_description",
      "description",
      "category_id",
      "tags",
      "thumbnail_url",
      "thumbnail_storage_path",
      "status",
      "is_featured",
      "sort_order",
    ] as const,
    schema: z.object({
      title: z.string().min(2).max(120),
      slug: z
        .string()
        .min(2)
        .max(140)
        .regex(/^[a-z0-9-]+$/),
      short_description: z.string().max(300).optional(),
      description: z.string().max(5000).optional(),
      category_id: z.string().uuid().nullable().optional(),
      tags: z.array(z.string().max(40)).max(20).optional(),
      thumbnail_url: z.string().url().nullable().optional(),
      thumbnail_storage_path: z.string().max(500).nullable().optional(),
      status: z.enum(["draft", "published"]).optional(),
      is_featured: z.boolean().optional(),
      sort_order: z.coerce.number().int().optional(),
    }),
  },
  packages: {
    table: "packages",
    tag: "packages",
    fields: [
      "name",
      "short_description",
      "price_type",
      "price",
      "duration",
      "includes",
      "badge",
      "image_url",
      "is_visible",
      "show_on_home",
      "sort_order",
    ] as const,
    schema: z.object({
      name: z.string().min(2).max(120),
      short_description: z.string().max(500).optional(),
      price_type: z.enum(["from", "fixed", "quote"]),
      price: z.coerce.number().min(0).nullable().optional(),
      duration: z.string().max(80).nullable().optional(),
      includes: z.array(z.string().max(160)).max(30).optional(),
      badge: z.string().max(80).nullable().optional(),
      image_url: z.string().url().nullable().optional(),
      is_visible: z.boolean().optional(),
      show_on_home: z.boolean().optional(),
      sort_order: z.coerce.number().int().optional(),
    }),
  },
  categories: {
    table: "categories",
    tag: "categories",
    fields: ["name", "slug", "sort_order"] as const,
    schema: z.object({
      name: z.string().min(2).max(80),
      slug: z
        .string()
        .min(2)
        .max(100)
        .regex(/^[a-z0-9-]+$/),
      sort_order: z.coerce.number().int().optional(),
    }),
  },
  package_addons: {
    table: "package_addons",
    tag: "packages",
    fields: [
      "name",
      "price",
      "price_note",
      "sort_order",
      "is_visible",
    ] as const,
    schema: z.object({
      name: z.string().min(2).max(100),
      price: z.coerce.number().min(0).nullable().optional(),
      price_note: z.string().max(200).nullable().optional(),
      sort_order: z.coerce.number().int().optional(),
      is_visible: z.boolean().optional(),
    }),
  },
  testimonials: {
    table: "testimonials",
    tag: "testimonials",
    fields: [
      "name",
      "text",
      "photo_url",
      "rating",
      "is_visible",
      "sort_order",
    ] as const,
    schema: z.object({
      name: z.string().min(2).max(120),
      text: z.string().min(4).max(2000),
      photo_url: z.string().url().nullable().optional(),
      rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
      is_visible: z.boolean().optional(),
      sort_order: z.coerce.number().int().optional(),
    }),
  },
  faqs: {
    table: "faqs",
    tag: "faqs",
    fields: ["question", "answer", "is_visible", "sort_order"] as const,
    schema: z.object({
      question: z.string().min(5).max(300),
      answer: z.string().min(5).max(3000),
      is_visible: z.boolean().optional(),
      sort_order: z.coerce.number().int().optional(),
    }),
  },
  blocked_dates: {
    table: "blocked_dates",
    tag: "availability",
    fields: ["date", "reason"] as const,
    schema: z.object({
      date: z.string().date(),
      reason: z.string().max(200).nullable().optional(),
    }),
  },
} as const;
export type AdminResource = keyof typeof resources;
export function isResource(value: string): value is AdminResource {
  return value in resources;
}
export function pickResourceFields(
  resource: AdminResource,
  input: Record<string, unknown>,
) {
  const allowed = resources[resource].fields;
  return Object.fromEntries(
    Object.entries(input).filter(([key]) =>
      (allowed as readonly string[]).includes(key),
    ),
  );
}
