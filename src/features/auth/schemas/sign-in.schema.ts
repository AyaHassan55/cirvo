
import { z } from "zod";
import { isSupportedCountry, type CountryCode } from "libphonenumber-js";

import { isValidPhoneForCountry } from "../utils/phone";

export interface SignInValidationMessages {
    countryRequired: string;
    phoneRequired: string;
    phoneInvalid: string;
    passwordRequired: string;
    passwordMinLength: string;
}

export function createSignInSchema(messages: SignInValidationMessages) {
    return z.object({
        countryCode: z
            .string()
            .refine(
                (val) => isSupportedCountry(val as CountryCode),
                messages.countryRequired,
            ),

        phone: z
            .string()
            .trim()
            .min(1, messages.phoneRequired)
            .max(30, messages.phoneInvalid),

        password: z
            .string()
            .min(1, messages.passwordRequired)
            .min(8, messages.passwordMinLength),
    }).refine(
        (values) => isValidPhoneForCountry(values.phone, values.countryCode),
        {
            message: messages.phoneInvalid,
            path: ["phone"],
        },
    );
}

export const signInSchema = createSignInSchema({
    countryRequired: "Select a valid country",
    phoneRequired: "Phone number is required",
    phoneInvalid: "Enter a valid phone number",
    passwordRequired: "Password is required",
    passwordMinLength: "Password must be at least 8 characters",
});

export type SignInFormInput = z.input<typeof signInSchema>;
export type SignInFormValues = z.output<typeof signInSchema>;
