
import { z } from "zod";
import { isSupportedCountry } from "libphonenumber-js";

import { isValidPhoneForCountry } from "../utils/phone";

export const signInSchema = z.object({
    countryCode: z
        .string()
        .refine(isSupportedCountry, "Select a valid country"),

    phone: z
        .string()
        .trim()
        .min(1, "Phone number is required")
        .max(30, "Enter a valid phone number"),

    password: z
        .string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters"),
}).refine(
    (values) => isValidPhoneForCountry(values.phone, values.countryCode),
    {
        message: "Enter a valid phone number",
        path: ["phone"],
    },
);

export type SignInFormValues = z.infer<typeof signInSchema>;
