
import { z } from "zod";

export const signInSchema = z.object({
    countryCode: z.string().min(1, "Select a country code"),

    phone: z
        .string()
        .min(1, "Phone number is required")
        .regex(/^[0-9]+$/, "Enter a valid phone number")
        .min(8, "Phone number must be at least 8 digits"),

    password: z
        .string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters"),
});

export type SignInFormValues = z.infer<typeof signInSchema>;
