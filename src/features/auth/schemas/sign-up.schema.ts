
import { z } from "zod";
import { isSupportedCountry } from "libphonenumber-js";

import { isValidPhoneForCountry } from "../utils/phone";

export const signUpSchema = z
    .object({
        companyName: z.string().trim().min(2, "Company name is required"),

        fullName: z.string().trim().min(2, "Full name is required"),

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
            .min(8, "Password must be at least 8 characters"),

        confirmPassword: z
            .string()
            .min(1, "Please confirm your password"),

        studentCount: z.string().min(1, "Select number of students"),

        acceptTerms: z.boolean().refine((value) => value, {
            message: "You must agree to the Terms and Privacy Policy",
        }),
    })
    .refine(
        (data) => isValidPhoneForCountry(data.phone, data.countryCode),
        {
            message: "Enter a valid phone number",
            path: ["phone"],
        },
    )
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type SignUpFormValues = z.infer<typeof signUpSchema>;
