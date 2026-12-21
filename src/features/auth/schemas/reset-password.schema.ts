
import { z } from "zod";

export const resetPasswordOtpSchema = z.object({
    otp: z
        .string()
        .length(4, "Enter the 4-digit verification code")
        .regex(/^[0-9]{4}$/, "Invalid verification code"),
});

export interface ResetPasswordValidationMessages {
    otpLength: string;
    otpInvalid: string;
    passwordMinLength: string;
}

export function createResetPasswordSchema(
    messages: ResetPasswordValidationMessages,
) {
    return z.object({
        otp: z
            .string()
            .length(4, messages.otpLength)
            .regex(/^[0-9]{4}$/, messages.otpInvalid),

        newPassword: z
            .string()
            .min(8, messages.passwordMinLength),
    });
}

export const resetPasswordSchema = createResetPasswordSchema({
    otpLength: "Enter the 4-digit verification code",
    otpInvalid: "Invalid verification code",
    passwordMinLength: "Password must be at least 8 characters",
});

export type ResetPasswordOtpValues = z.infer<typeof resetPasswordOtpSchema>;
export type ResetPasswordFormValues = z.infer<
    typeof resetPasswordSchema
>;
