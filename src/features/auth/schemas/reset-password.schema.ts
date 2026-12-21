
import { z } from "zod";

export const resetPasswordOtpSchema = z.object({
    otp: z
        .string()
        .length(4, "Enter the 4-digit verification code")
        .regex(/^[0-9]{4}$/, "Invalid verification code"),
});

export const resetPasswordSchema = z.object({
    otp: resetPasswordOtpSchema.shape.otp,

    newPassword: z
        .string()
        .min(8, "Password must be at least 8 characters"),
});

export type ResetPasswordOtpValues = z.infer<typeof resetPasswordOtpSchema>;
export type ResetPasswordFormValues = z.infer<
    typeof resetPasswordSchema
>;
