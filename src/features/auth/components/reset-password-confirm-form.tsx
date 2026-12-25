"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { useResetPassword } from "@/features/auth/hooks/use-password-reset";
import { readPasswordResetContext } from "@/features/auth/utils/password-reset-context";

import { resetPasswordConfirmSchema } from "../schemas/reset-password-confirm.schema";
import { AuthFormField } from "./auth-form-field";
import { authInputClass } from "./auth-styles";

export function ResetPasswordConfirmForm() {
  const t = useTranslations("auth.resetPasswordConfirm");
  const router = useRouter();
  const { resetPassword, isPending, error: requestError } = useResetPassword();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = resetPasswordConfirmSchema.safeParse({
      password,
      confirmPassword,
    });

    if (!result.success) {
      const hasPasswordLengthError = result.error.issues.some(
        (issue) => issue.path[0] === "password",
      );
      setError(
        hasPasswordLengthError
          ? t("passwordTooShort")
          : t("passwordsDontMatch"),
      );
      return;
    }

    const context = readPasswordResetContext();
    if (!context?.code) {
      setError(t("codeExpired"));
      router.replace("/forgot-password");
      return;
    }

    setError(null);
    await resetPassword({
      code: context.code,
      password: result.data.password,
      passwordConfirmation: result.data.confirmPassword,
    });
  };

  return (
    <>
      {(error || requestError) && (
        <p role="alert" className="mb-6 text-sm text-destructive">
          {error || requestError}
        </p>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <AuthFormField id="newPassword" label={t("newPassword")}>
          <input
            id="newPassword"
            type="password"
            placeholder={t("newPasswordPlaceholder")}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isPending}
            className={authInputClass}
            autoComplete="new-password"
          />
        </AuthFormField>

        <AuthFormField id="confirmPassword" label={t("confirmPassword")}>
          <input
            id="confirmPassword"
            type="password"
            placeholder={t("confirmPasswordPlaceholder")}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={isPending}
            className={authInputClass}
            autoComplete="new-password"
          />
        </AuthFormField>

        <Button
          type="submit"
          variant="gradient"
          size="xl"
          className="h-11 w-full rounded-lg text-sm font-medium"
          disabled={isPending}
        >
          {isPending ? t("updating") : t("resetPassword")}
        </Button>
      </form>
    </>
  );
}
