import { z } from "zod";

export const CHECKOUT_PLAN_KEYS = ["academy", "institution"] as const;
export const BILLING_INTERVALS = ["month", "year"] as const;

export const checkoutSeatsSchema = z
    .number()
    .int()
    .min(1)
    .max(100_000);

const returnPathSchema = z
    .string()
    .trim()
    .max(200, "Return path must be 200 characters or fewer.")
    .refine(
        (value) => value.startsWith("/") && !value.startsWith("//"),
        "Return path must be a local path.",
    );

export const checkoutBillingPayloadSchema = z.object({
    plan: z.enum(CHECKOUT_PLAN_KEYS),
    interval: z.enum(BILLING_INTERVALS),
    seats: checkoutSeatsSchema,
    returnPath: returnPathSchema.optional(),
});

export const invoiceIdSchema = z.string().trim().min(1).max(120);

export const payInvoicePayloadSchema = z.object({
    invoiceId: invoiceIdSchema,
    returnPath: returnPathSchema.optional(),
});

export const invoicesQuerySchema = z.object({
    page: z.number().int().min(1).max(100_000).default(1),
});

export const plansLocaleSchema = z.enum(["en", "ar"]).default("en");
