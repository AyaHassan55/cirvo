
import { z } from "zod";
import { isSupportedCountry, type CountryCode } from "libphonenumber-js";

import { isValidPhoneForCountry } from "../utils/phone";

export interface SignUpValidationMessages {
    companyNameRequired: string;
    fullNameRequired: string;
    countryRequired: string;
    phoneRequired: string;
    phoneInvalid: string;
    passwordMinLength: string;
    confirmPasswordRequired: string;
    studentCountRequired: string;
    termsRequired: string;
    passwordsDontMatch: string;
}

export function createSignUpSchema(messages: SignUpValidationMessages) {
    return z
        .object({
            companyName: z.string().trim().min(2, messages.companyNameRequired),

            fullName: z.string().trim().min(2, messages.fullNameRequired),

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
                .min(8, messages.passwordMinLength),

            confirmPassword: z
                .string()
                .min(1, messages.confirmPasswordRequired),

            studentCount: z.string().min(1, messages.studentCountRequired),

            acceptTerms: z.boolean().refine((value) => value, {
                message: messages.termsRequired,
            }),
        })
        .refine(
            (data) => isValidPhoneForCountry(data.phone, data.countryCode),
            {
                message: messages.phoneInvalid,
                path: ["phone"],
            },
        )
        .refine((data) => data.password === data.confirmPassword, {
            message: messages.passwordsDontMatch,
            path: ["confirmPassword"],
        });
}

export const signUpSchema = createSignUpSchema({
    companyNameRequired: "Company name is required",
    fullNameRequired: "Full name is required",
    countryRequired: "Select a valid country",
    phoneRequired: "Phone number is required",
    phoneInvalid: "Enter a valid phone number",
    passwordMinLength: "Password must be at least 8 characters",
    confirmPasswordRequired: "Please confirm your password",
    studentCountRequired: "Select number of students",
    termsRequired: "You must agree to the Terms and Privacy Policy",
    passwordsDontMatch: "Passwords do not match",
});

export type SignUpFormValues = z.infer<typeof signUpSchema>;
