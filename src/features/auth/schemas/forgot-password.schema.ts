
import { z } from "zod";

export const forgotPasswordSchema = z.object({
    countryCode: z.string().min(1, "Select a country code"),

    phone: z
        .string()
        .min(1, "Phone number is required")
        .regex(/^[0-9]+$/, "Enter a valid phone number")
        .min(8, "Phone number must be at least 8 digits"),
});

export type ForgotPasswordFormValues = z.infer<
    typeof forgotPasswordSchema
>;
