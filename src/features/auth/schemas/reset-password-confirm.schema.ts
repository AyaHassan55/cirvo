import { z } from "zod";

export const resetPasswordConfirmSchema = z
  .object({
    password: z.string().min(8, "passwordTooShort"),
    confirmPassword: z.string(),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    message: "passwordsDontMatch",
    path: ["confirmPassword"],
  });

export type ResetPasswordConfirmFormValues = z.infer<
  typeof resetPasswordConfirmSchema
>;
