import { z } from "zod";
export const inquirySchema = z.object({
  type: z.enum(["booking", "quote"]),
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,22}$/),
  email: z.union([z.literal(""), z.string().email().max(254)]).optional(),
  occasion: z.string().max(80).optional(),
  preferred_date: z.string().optional(),
  location: z.string().max(240).optional(),
  service_mode: z.string().max(40).optional(),
  people_count: z.preprocess(
    (v) => (v === "" || v === undefined ? undefined : Number(v)),
    z.number().int().min(1).max(100).optional(),
  ),
  coverage: z.string().max(80).optional(),
  budget: z.string().max(100).optional(),
  reference_images: z
    .array(
      z.string().regex(/^\d{4}-\d{2}-\d{2}\/[0-9a-f-]+\.(?:jpg|png|webp)$/i),
    )
    .max(3)
    .optional(),
  package: z.string().max(120).optional(),
  design: z.string().max(160).optional(),
  message: z.string().max(3000).optional(),
  consent: z.union([z.literal("on"), z.literal("true"), z.boolean()]),
  website: z.string().optional(),
  turnstileToken: z.string().optional(),
});
export type InquiryInput = z.infer<typeof inquirySchema>;
