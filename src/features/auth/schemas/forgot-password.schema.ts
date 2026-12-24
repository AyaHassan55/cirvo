
import { z } from "zod";
import { isSupportedCountry, type CountryCode } from "libphonenumber-js";

import { isValidPhoneForCountry } from "../utils/phone";

export interface ForgotPasswordValidationMessages {
    countryRequired: string;
    phoneRequired: string;
    phoneInvalid: string;
}

export function createForgotPasswordSchema(
    messages: ForgotPasswordValidationMessages,
) {
    return z.object({
        countryCode: z.string().refine(
            (val) => isSupportedCountry(val as CountryCode),
            messages.countryRequired,
        ),

        phone: z
            .string()
            .trim()
            .min(1, messages.phoneRequired)
            .max(30, messages.phoneInvalid),
    }).refine(
        (values) => isValidPhoneForCountry(values.phone, values.countryCode),
        {
            message: messages.phoneInvalid,
            path: ["phone"],
        },
    );
}

export const forgotPasswordSchema = createForgotPasswordSchema({
    countryRequired: "Select a valid country",
    phoneRequired: "Phone number is required",
    phoneInvalid: "Enter a valid phone number",
});

export type ForgotPasswordFormValues = z.infer<
    typeof forgotPasswordSchema
>;
