import { z } from "zod";

export const verifyOtpSchema = z.object({
  otpCode: z.string().length(6, "otpLengthError"),
});

export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>;
