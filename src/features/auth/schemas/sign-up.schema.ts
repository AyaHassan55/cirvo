
import { z } from "zod";

export const signUpSchema = z
    .object({
        companyName: z.string().trim().min(2, "Company name is required"),

        fullName: z.string().trim().min(2, "Full name is required"),

        countryCode: z.string().min(1, "Select a country code"),

        phone: z
            .string()
            .min(1, "Phone number is required")
            .regex(/^[0-9]+$/, "Enter a valid phone number")
            .min(8, "Phone number must be at least 8 digits"),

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
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type SignUpFormValues = z.infer<typeof signUpSchema>;
