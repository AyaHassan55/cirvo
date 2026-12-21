
import { z } from "zod";
import { isSupportedCountry } from "libphonenumber-js";

import { isValidPhoneForCountry } from "../utils/phone";

export const forgotPasswordSchema = z.object({
    countryCode: z
        .string()
        .refine(isSupportedCountry, "Select a valid country"),

    phone: z
        .string()
        .trim()
        .min(1, "Phone number is required")
        .max(30, "Enter a valid phone number"),
}).refine(
    (values) => isValidPhoneForCountry(values.phone, values.countryCode),
    {
        message: "Enter a valid phone number",
        path: ["phone"],
    },
);

export type ForgotPasswordFormValues = z.infer<
    typeof forgotPasswordSchema
>;
