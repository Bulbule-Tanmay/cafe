import { z } from "zod";
import { isValidRestaurantSlug } from "@/lib/slug";

export const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  returnUrl: z.string().optional().or(z.literal("")),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const SignupSchema = z.object({
  restaurantName: z.string().trim().min(2, "Restaurant name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters")
    .max(50)
    .optional()
    .refine((val) => !val || isValidRestaurantSlug(val).valid, {
      message: "Slug format is invalid or contains reserved keywords",
    }),
});

export type SignupInput = z.infer<typeof SignupSchema>;

export const ResetPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
