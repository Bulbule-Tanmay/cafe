import { z } from "zod";
import { isValidTableSlug } from "@/lib/slug";

export const TableSchema = z.object({
  label: z.string().min(1, "Table label is required").max(50),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(50)
    .refine((val) => isValidTableSlug(val).valid, {
      message: "Slug contains invalid characters or is a reserved keyword (e.g. dashboard)",
    }),
  seats: z.coerce.number().int().min(1, "Minimum 1 seat").max(50, "Maximum 50 seats").default(2),
  section: z.string().max(50).optional().or(z.literal("")).nullable(),
  is_active: z.boolean().default(true),
});

export type TableInput = z.infer<typeof TableSchema>;
